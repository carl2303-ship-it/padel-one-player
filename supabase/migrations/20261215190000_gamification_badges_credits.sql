-- HUB-198: Gamificação — badges, honor bet, streaks, bounty hunt, full month
-- + validade de créditos/pontos de reward: 12 meses desde a atribuição
-- Projecto Padel1: rqiwnxcexsccguruiteq
-- Idempotente o possível (IF NOT EXISTS / OR REPLACE / ON CONFLICT).

-- =============================================================================
-- 0) Extensão check reward_rules.action_type
-- =============================================================================
ALTER TABLE public.reward_rules DROP CONSTRAINT IF EXISTS reward_rules_action_type_check;
ALTER TABLE public.reward_rules ADD CONSTRAINT reward_rules_action_type_check CHECK (
  action_type = ANY (ARRAY[
    'create_game'::text,
    'join_game'::text,
    'submit_result'::text,
    'confirm_result'::text,
    'tournament_played'::text,
    'bar_spend'::text,
    'first_game'::text,
    'streak_3'::text,
    'streak_7'::text,
    'custom'::text,
    'bounty_hunt'::text,
    'honor_bet_win'::text,
    'full_month'::text,
    'win_streak'::text,
    'streak_break'::text,
    'redeem'::text,
    'honor_bet_lock'::text,
    'honor_bet_refund'::text,
    'expiry_adjust'::text
  ])
);

-- =============================================================================
-- 1) Ledger: expiração 12 meses + remaining_points (FIFO no gasto)
-- =============================================================================
ALTER TABLE public.reward_transactions
  ADD COLUMN IF NOT EXISTS expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS remaining_points integer;

-- Backfill: créditos positivos já existentes expiram 12 meses após created_at
UPDATE public.reward_transactions
SET
  expires_at = created_at + interval '12 months',
  remaining_points = GREATEST(points, 0)
WHERE points > 0
  AND (expires_at IS NULL OR remaining_points IS NULL);

-- Débitos / locks: sem expiry de “crédito”; remaining_points = 0
UPDATE public.reward_transactions
SET remaining_points = 0
WHERE points <= 0 AND remaining_points IS NULL;

CREATE INDEX IF NOT EXISTS reward_tx_available_idx
  ON public.reward_transactions (player_account_id, club_id, expires_at)
  WHERE points > 0 AND remaining_points > 0;

CREATE INDEX IF NOT EXISTS reward_tx_org_available_idx
  ON public.reward_transactions (player_account_id, organizer_id, expires_at)
  WHERE points > 0 AND remaining_points > 0;

-- Config gamificação (marcos streak, etc.)
CREATE TABLE IF NOT EXISTS public.gamification_config (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.gamification_config (key, value) VALUES
  ('win_streak_milestones', '[{"streak":3,"badge":"unbeaten_streak","points":15,"action_type":"win_streak"}]'::jsonb),
  ('bounty_hunt', '{"points":20,"hunter_badge_days":14}'::jsonb),
  ('honor_bet_amount', '15'::jsonb),
  ('full_month', '{"points":50,"badge":"full_month"}'::jsonb),
  ('credit_validity_months', '12'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- 2) Badges
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.badges (
  id text PRIMARY KEY,
  name_pt text NOT NULL,
  name_en text NOT NULL,
  icon text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.badges (id, name_pt, name_en, icon, description) VALUES
  ('target_bounty', 'Alvo', 'Target', '🎯', 'Campeão do último torneio — caça este jogador'),
  ('bounty_hunter', 'Caçador', 'Hunter', '🏹', 'Venceu um Alvo em jogo aberto ou partida de torneio'),
  ('full_month', '4/4 do Mês', 'Full Month', '📅', 'Participou em 100% dos torneios da categoria no mês civil'),
  ('unbeaten_streak', 'Imbatível', 'Unbeaten', '🔥', 'Série de vitórias consecutivas em jogos abertos')
ON CONFLICT (id) DO UPDATE SET
  name_pt = EXCLUDED.name_pt,
  name_en = EXCLUDED.name_en,
  icon = EXCLUDED.icon,
  description = EXCLUDED.description;

CREATE TABLE IF NOT EXISTS public.player_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_account_id uuid NOT NULL REFERENCES public.player_accounts(id) ON DELETE CASCADE,
  badge_id text NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  source_type text,
  source_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS player_badges_player_idx
  ON public.player_badges (player_account_id, awarded_at DESC);
CREATE INDEX IF NOT EXISTS player_badges_badge_player_idx
  ON public.player_badges (badge_id, player_account_id, expires_at);
-- Sem predicado com now() (não é IMMUTABLE). Dedup na função award_player_badge.

-- Histórico de badges (sempre append; player_badges acima o activo/current)
CREATE TABLE IF NOT EXISTS public.player_badge_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_account_id uuid NOT NULL REFERENCES public.player_accounts(id) ON DELETE CASCADE,
  badge_id text NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN ('awarded','expired','revoked')),
  source_type text,
  source_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS player_badge_events_player_idx
  ON public.player_badge_events (player_account_id, created_at DESC);

-- =============================================================================
-- 3) Honor bet + streak + priority registration
-- =============================================================================
ALTER TABLE public.open_game_players
  ADD COLUMN IF NOT EXISTS honor_bet_credits integer,
  ADD COLUMN IF NOT EXISTS honor_bet_status text,
  ADD COLUMN IF NOT EXISTS honor_bet_locked_at timestamptz;

ALTER TABLE public.open_game_players DROP CONSTRAINT IF EXISTS open_game_players_honor_bet_status_check;
ALTER TABLE public.open_game_players
  ADD CONSTRAINT open_game_players_honor_bet_status_check
  CHECK (
    honor_bet_status IS NULL
    OR honor_bet_status = ANY (ARRAY['none','locked','won','lost','refunded','void'])
  );

ALTER TABLE public.player_accounts
  ADD COLUMN IF NOT EXISTS priority_registration_next_month boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS open_game_win_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS open_game_best_streak integer NOT NULL DEFAULT 0;

-- =============================================================================
-- 4) Helpers: saldo só com créditos NÃO expirados
-- =============================================================================
CREATE OR REPLACE FUNCTION public.reward_available_points(
  p_player_account_id uuid,
  p_club_id uuid DEFAULT NULL,
  p_organizer_id uuid DEFAULT NULL
) RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(SUM(remaining_points), 0)::integer
  FROM public.reward_transactions
  WHERE player_account_id = p_player_account_id
    AND points > 0
    AND remaining_points > 0
    AND (expires_at IS NULL OR expires_at > now())
    AND (
      (p_club_id IS NOT NULL AND club_id = p_club_id)
      OR (p_organizer_id IS NOT NULL AND organizer_id = p_organizer_id)
    );
$$;

CREATE OR REPLACE FUNCTION public.sync_player_reward_balance(
  p_player_account_id uuid,
  p_club_id uuid DEFAULT NULL,
  p_organizer_id uuid DEFAULT NULL
) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_total integer;
  v_tier text;
BEGIN
  v_total := public.reward_available_points(p_player_account_id, p_club_id, p_organizer_id);
  v_tier := CASE
    WHEN v_total >= 1000 THEN 'diamond'
    WHEN v_total >= 500 THEN 'platinum'
    WHEN v_total >= 200 THEN 'gold'
    ELSE 'silver'
  END;

  IF p_club_id IS NOT NULL THEN
    UPDATE public.player_rewards
    SET total_points = v_total, tier = v_tier, updated_at = now()
    WHERE player_account_id = p_player_account_id AND club_id = p_club_id;
    IF NOT FOUND THEN
      INSERT INTO public.player_rewards (player_account_id, club_id, total_points, tier, updated_at)
      VALUES (p_player_account_id, p_club_id, v_total, v_tier, now());
    END IF;
  ELSIF p_organizer_id IS NOT NULL THEN
    UPDATE public.player_rewards
    SET total_points = v_total, tier = v_tier, updated_at = now()
    WHERE player_account_id = p_player_account_id AND organizer_id = p_organizer_id;
    IF NOT FOUND THEN
      INSERT INTO public.player_rewards (player_account_id, organizer_id, total_points, tier, updated_at)
      VALUES (p_player_account_id, p_organizer_id, v_total, v_tier, now());
    END IF;
  END IF;

  UPDATE public.player_accounts pa
  SET total_reward_points = COALESCE((
    SELECT SUM(pr.total_points) FROM public.player_rewards pr
    WHERE pr.player_account_id = p_player_account_id
  ), 0)
  WHERE pa.id = p_player_account_id;

  RETURN v_total;
END;
$$;

-- Consumir créditos FIFO (mais antigos primeiro) entre não expirados
CREATE OR REPLACE FUNCTION public.consume_reward_points(
  p_player_account_id uuid,
  p_amount integer,
  p_club_id uuid DEFAULT NULL,
  p_organizer_id uuid DEFAULT NULL,
  p_action_type text DEFAULT 'redeem',
  p_description text DEFAULT NULL,
  p_reference_id uuid DEFAULT NULL
) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_available integer;
  v_left integer;
  v_row RECORD;
  v_take integer;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN json_build_object('success', false, 'error', 'amount inválido');
  END IF;

  v_available := public.reward_available_points(p_player_account_id, p_club_id, p_organizer_id);
  IF v_available < p_amount THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Pontos insuficientes ou expirados. Tens ' || v_available || ', precisas de ' || p_amount
    );
  END IF;

  v_left := p_amount;
  FOR v_row IN
    SELECT id, remaining_points
    FROM public.reward_transactions
    WHERE player_account_id = p_player_account_id
      AND points > 0
      AND remaining_points > 0
      AND (expires_at IS NULL OR expires_at > now())
      AND (
        (p_club_id IS NOT NULL AND club_id = p_club_id)
        OR (p_organizer_id IS NOT NULL AND organizer_id = p_organizer_id)
      )
    ORDER BY expires_at ASC NULLS LAST, created_at ASC
    FOR UPDATE
  LOOP
    EXIT WHEN v_left <= 0;
    v_take := LEAST(v_row.remaining_points, v_left);
    UPDATE public.reward_transactions
    SET remaining_points = remaining_points - v_take
    WHERE id = v_row.id;
    v_left := v_left - v_take;
  END LOOP;

  INSERT INTO public.reward_transactions (
    player_account_id, club_id, organizer_id, action_type, points,
    description, reference_id, expires_at, remaining_points
  ) VALUES (
    p_player_account_id, p_club_id, p_organizer_id, p_action_type, -p_amount,
    p_description, p_reference_id, NULL, 0
  );

  PERFORM public.sync_player_reward_balance(p_player_account_id, p_club_id, p_organizer_id);

  RETURN json_build_object(
    'success', true,
    'points_spent', p_amount,
    'remaining_points', public.reward_available_points(p_player_account_id, p_club_id, p_organizer_id)
  );
END;
$$;

-- Recalcular saldos de todos (após backfill expiry)
CREATE OR REPLACE FUNCTION public.recalc_all_reward_balances() RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  r RECORD;
  n integer := 0;
BEGIN
  FOR r IN SELECT DISTINCT player_account_id, club_id, organizer_id FROM public.player_rewards
  LOOP
    PERFORM public.sync_player_reward_balance(r.player_account_id, r.club_id, r.organizer_id);
    n := n + 1;
  END LOOP;
  RETURN n;
END;
$$;

-- =============================================================================
-- 5) award_reward_points — com expires_at +12m e fallback organizer
-- =============================================================================
CREATE OR REPLACE FUNCTION public.award_reward_points(
  p_player_account_id uuid,
  p_club_id uuid,
  p_action_type text,
  p_reference_id uuid DEFAULT NULL::uuid,
  p_custom_description text DEFAULT NULL::text,
  p_organizer_id uuid DEFAULT NULL::uuid,
  p_points_override integer DEFAULT NULL
) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_rule RECORD;
  v_points INT;
  v_new_total INT;
  v_tier TEXT;
  v_dup boolean := false;
  v_expires timestamptz;
  v_months int := 12;
BEGIN
  SELECT COALESCE((value #>> '{}')::int, 12) INTO v_months
  FROM public.gamification_config WHERE key = 'credit_validity_months';
  IF v_months IS NULL OR v_months < 1 THEN v_months := 12; END IF;

  IF p_club_id IS NOT NULL THEN
    SELECT * INTO v_rule FROM reward_rules
    WHERE club_id = p_club_id AND action_type = p_action_type AND is_active = TRUE
    LIMIT 1;
  END IF;

  IF v_rule.id IS NULL AND p_organizer_id IS NOT NULL THEN
    SELECT * INTO v_rule FROM reward_rules
    WHERE organizer_id = p_organizer_id AND action_type = p_action_type AND is_active = TRUE
    LIMIT 1;
  END IF;

  -- Fallback: regra activa de organizador para a mesma action (Manager lite)
  IF v_rule.id IS NULL THEN
    SELECT * INTO v_rule FROM reward_rules
    WHERE organizer_id IS NOT NULL AND action_type = p_action_type AND is_active = TRUE
    ORDER BY updated_at DESC NULLS LAST
    LIMIT 1;
  END IF;

  IF v_rule.id IS NULL AND p_points_override IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Sem regra de reward configurada para esta ação');
  END IF;

  v_points := COALESCE(p_points_override, v_rule.points);
  IF v_points IS NULL OR v_points = 0 THEN
    RETURN json_build_object('success', false, 'error', 'Pontos inválidos');
  END IF;

  IF p_reference_id IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM reward_transactions
      WHERE player_account_id = p_player_account_id
        AND action_type = p_action_type
        AND reference_id = p_reference_id
    ) INTO v_dup;
    IF v_dup THEN
      RETURN json_build_object('success', false, 'error', 'Pontos já atribuídos para esta ação');
    END IF;
  END IF;

  v_expires := CASE WHEN v_points > 0 THEN now() + make_interval(months => v_months) ELSE NULL END;

  INSERT INTO reward_transactions (
    player_account_id, club_id, organizer_id, action_type, points,
    description, reference_id, expires_at, remaining_points
  ) VALUES (
    p_player_account_id,
    p_club_id,
    COALESCE(p_organizer_id, v_rule.organizer_id),
    p_action_type,
    v_points,
    COALESCE(p_custom_description, v_rule.description, p_action_type),
    p_reference_id,
    v_expires,
    CASE WHEN v_points > 0 THEN v_points ELSE 0 END
  );

  v_new_total := public.sync_player_reward_balance(
    p_player_account_id,
    p_club_id,
    COALESCE(p_organizer_id, v_rule.organizer_id)
  );

  v_tier := CASE
    WHEN v_new_total >= 1000 THEN 'diamond'
    WHEN v_new_total >= 500 THEN 'platinum'
    WHEN v_new_total >= 200 THEN 'gold'
    ELSE 'silver'
  END;

  RETURN json_build_object(
    'success', true,
    'points_earned', v_points,
    'new_total', v_new_total,
    'tier', v_tier,
    'expires_at', v_expires
  );
END;
$$;

-- =============================================================================
-- 6) redeem_reward — só saldo não expirado + FIFO
-- =============================================================================
CREATE OR REPLACE FUNCTION public.redeem_reward(
  p_catalog_item_id uuid,
  p_player_account_id uuid
) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_item RECORD;
  v_club_id UUID;
  v_redemption_id UUID;
  v_consume json;
BEGIN
  SELECT * INTO v_item FROM reward_catalog WHERE id = p_catalog_item_id AND is_active = TRUE;

  IF v_item.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Recompensa não encontrada ou inativa');
  END IF;

  v_club_id := v_item.club_id;

  IF v_item.stock IS NOT NULL AND v_item.stock <= 0 THEN
    RETURN json_build_object('success', false, 'error', 'Esta recompensa está esgotada');
  END IF;

  INSERT INTO reward_redemptions (catalog_item_id, player_account_id, club_id, points_spent, status)
  VALUES (p_catalog_item_id, p_player_account_id, v_club_id, v_item.cost_points, 'pending')
  RETURNING id INTO v_redemption_id;

  v_consume := public.consume_reward_points(
    p_player_account_id,
    v_item.cost_points,
    v_club_id,
    NULL,
    'redeem',
    'Resgatou: ' || v_item.title,
    v_redemption_id
  );

  IF NOT COALESCE((v_consume->>'success')::boolean, false) THEN
    DELETE FROM reward_redemptions WHERE id = v_redemption_id;
    RETURN v_consume;
  END IF;

  IF v_item.stock IS NOT NULL THEN
    UPDATE reward_catalog SET stock = stock - 1, updated_at = now() WHERE id = p_catalog_item_id;
  END IF;

  RETURN json_build_object(
    'success', true,
    'redemption_id', v_redemption_id,
    'points_spent', v_item.cost_points,
    'remaining_points', (v_consume->>'remaining_points')::int,
    'item_title', v_item.title
  );
END;
$$;

-- =============================================================================
-- 7) Badge helpers
-- =============================================================================
CREATE OR REPLACE FUNCTION public.award_player_badge(
  p_player_account_id uuid,
  p_badge_id text,
  p_expires_at timestamptz DEFAULT NULL,
  p_source_type text DEFAULT NULL,
  p_source_id uuid DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'::jsonb
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_id uuid;
BEGIN
  -- Expirar badge activo do mesmo tipo se for substituir (ex. novo Alvo)
  IF p_badge_id = 'target_bounty' THEN
    UPDATE public.player_badges
    SET expires_at = now()
    WHERE player_account_id = p_player_account_id
      AND badge_id = 'target_bounty'
      AND (expires_at IS NULL OR expires_at > now());
  END IF;

  -- Se já tem o mesmo badge activo com mesma source, não duplicar
  SELECT id INTO v_id
  FROM public.player_badges
  WHERE player_account_id = p_player_account_id
    AND badge_id = p_badge_id
    AND (expires_at IS NULL OR expires_at > now())
    AND (p_source_id IS NULL OR source_id = p_source_id)
  LIMIT 1;

  IF v_id IS NOT NULL AND p_badge_id <> 'target_bounty' THEN
    -- Renovar expires_at se novo for mais longo
    UPDATE public.player_badges
    SET expires_at = CASE
          WHEN p_expires_at IS NULL THEN expires_at
          WHEN expires_at IS NULL THEN NULL
          WHEN p_expires_at > expires_at THEN p_expires_at
          ELSE expires_at
        END,
        metadata = COALESCE(metadata, '{}'::jsonb) || COALESCE(p_metadata, '{}'::jsonb)
    WHERE id = v_id;
    RETURN v_id;
  END IF;

  INSERT INTO public.player_badges (
    player_account_id, badge_id, awarded_at, expires_at, source_type, source_id, metadata
  ) VALUES (
    p_player_account_id, p_badge_id, now(), p_expires_at, p_source_type, p_source_id, COALESCE(p_metadata, '{}'::jsonb)
  )
  RETURNING id INTO v_id;

  INSERT INTO public.player_badge_events (
    player_account_id, badge_id, event_type, source_type, source_id, metadata
  ) VALUES (
    p_player_account_id, p_badge_id, 'awarded', p_source_type, p_source_id, COALESCE(p_metadata, '{}'::jsonb)
  );

  RETURN v_id;
END;
$$;

-- =============================================================================
-- 8) Honor bet place / settle
-- =============================================================================
CREATE OR REPLACE FUNCTION public.place_honor_bet(
  p_game_id uuid,
  p_player_account_id uuid,
  p_enable boolean DEFAULT true
) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_game RECORD;
  v_player RECORD;
  v_amount integer := 15;
  v_consume json;
BEGIN
  SELECT COALESCE((value #>> '{}')::int, 15) INTO v_amount
  FROM public.gamification_config WHERE key = 'honor_bet_amount';

  SELECT * INTO v_game FROM open_games WHERE id = p_game_id;
  IF v_game.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Jogo não encontrado');
  END IF;
  IF v_game.status NOT IN ('open', 'full') THEN
    RETURN json_build_object('success', false, 'error', 'Aposta só antes do início / resultado');
  END IF;
  IF v_game.scheduled_at IS NOT NULL AND v_game.scheduled_at <= now() THEN
    RETURN json_build_object('success', false, 'error', 'Jogo já começou — aposta bloqueada');
  END IF;

  SELECT * INTO v_player
  FROM open_game_players
  WHERE game_id = p_game_id
    AND player_account_id = p_player_account_id
    AND status = 'confirmed';
  IF v_player.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Não estás neste jogo');
  END IF;

  IF NOT p_enable THEN
    IF v_player.honor_bet_status = 'locked' AND COALESCE(v_player.honor_bet_credits, 0) > 0 THEN
      -- Reembolsar
      PERFORM public.award_reward_points(
        p_player_account_id, v_game.club_id, 'honor_bet_refund', p_game_id,
        'Reembolso aposta de honra', NULL, v_player.honor_bet_credits
      );
    END IF;
    UPDATE open_game_players
    SET honor_bet_credits = NULL, honor_bet_status = 'none', honor_bet_locked_at = NULL
    WHERE id = v_player.id;
    RETURN json_build_object('success', true, 'enabled', false);
  END IF;

  IF v_player.honor_bet_status = 'locked' THEN
    RETURN json_build_object('success', true, 'enabled', true, 'already', true);
  END IF;

  v_consume := public.consume_reward_points(
    p_player_account_id, v_amount, v_game.club_id, NULL,
    'honor_bet_lock', 'Aposta de honra bloqueada', p_game_id
  );
  IF NOT COALESCE((v_consume->>'success')::boolean, false) THEN
    RETURN v_consume;
  END IF;

  UPDATE open_game_players
  SET honor_bet_credits = v_amount, honor_bet_status = 'locked', honor_bet_locked_at = now()
  WHERE id = v_player.id;

  RETURN json_build_object('success', true, 'enabled', true, 'amount', v_amount);
END;
$$;

CREATE OR REPLACE FUNCTION public.settle_honor_bets(p_game_id uuid) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_result RECORD;
  v_game RECORD;
  v_sets1 int;
  v_sets2 int;
  v_winner_team int;
  v_losers_pool int := 0;
  v_winner_count int := 0;
  v_share int;
  r RECORD;
BEGIN
  SELECT * INTO v_game FROM open_games WHERE id = p_game_id;
  SELECT * INTO v_result FROM open_game_results WHERE game_id = p_game_id AND status = 'confirmed';
  IF v_result.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Sem resultado confirmado');
  END IF;

  v_sets1 :=
    (CASE WHEN COALESCE(v_result.team1_score_set1,0) > COALESCE(v_result.team2_score_set1,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team1_score_set2,0) > COALESCE(v_result.team2_score_set2,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team1_score_set3,0) > COALESCE(v_result.team2_score_set3,0) THEN 1 ELSE 0 END);
  v_sets2 :=
    (CASE WHEN COALESCE(v_result.team2_score_set1,0) > COALESCE(v_result.team1_score_set1,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team2_score_set2,0) > COALESCE(v_result.team1_score_set2,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team2_score_set3,0) > COALESCE(v_result.team1_score_set3,0) THEN 1 ELSE 0 END);

  IF v_sets1 = v_sets2 THEN
    -- Empate: reembolsar
    FOR r IN
      SELECT * FROM open_game_players
      WHERE game_id = p_game_id AND honor_bet_status = 'locked' AND COALESCE(honor_bet_credits,0) > 0
    LOOP
      PERFORM public.award_reward_points(
        r.player_account_id, v_game.club_id, 'honor_bet_refund', p_game_id,
        'Reembolso aposta (empate)', NULL, r.honor_bet_credits
      );
      UPDATE open_game_players SET honor_bet_status = 'refunded' WHERE id = r.id;
    END LOOP;
    RETURN json_build_object('success', true, 'draw', true);
  END IF;

  v_winner_team := CASE WHEN v_sets1 > v_sets2 THEN 1 ELSE 2 END;

  -- Pool dos perdedores que apostaram
  SELECT COALESCE(SUM(honor_bet_credits), 0) INTO v_losers_pool
  FROM open_game_players
  WHERE game_id = p_game_id
    AND honor_bet_status = 'locked'
    AND COALESCE(honor_bet_credits,0) > 0
    AND (
      (v_winner_team = 1 AND position IN (3,4))
      OR (v_winner_team = 2 AND position IN (1,2))
    );

  SELECT COUNT(*) INTO v_winner_count
  FROM open_game_players
  WHERE game_id = p_game_id
    AND honor_bet_status = 'locked'
    AND COALESCE(honor_bet_credits,0) > 0
    AND (
      (v_winner_team = 1 AND position IN (1,2))
      OR (v_winner_team = 2 AND position IN (3,4))
    );

  -- Marcar perdedores
  UPDATE open_game_players
  SET honor_bet_status = 'lost'
  WHERE game_id = p_game_id
    AND honor_bet_status = 'locked'
    AND (
      (v_winner_team = 1 AND position IN (3,4))
      OR (v_winner_team = 2 AND position IN (1,2))
    );

  IF v_winner_count > 0 AND v_losers_pool > 0 THEN
    v_share := v_losers_pool / v_winner_count;
    FOR r IN
      SELECT * FROM open_game_players
      WHERE game_id = p_game_id
        AND honor_bet_status = 'locked'
        AND (
          (v_winner_team = 1 AND position IN (1,2))
          OR (v_winner_team = 2 AND position IN (3,4))
        )
    LOOP
      -- Devolver a própria aposta + quota do pool
      PERFORM public.award_reward_points(
        r.player_account_id, v_game.club_id, 'honor_bet_win', p_game_id,
        'Ganho aposta de honra (+própria + pool)', NULL,
        COALESCE(r.honor_bet_credits,0) + v_share
      );
      UPDATE open_game_players SET honor_bet_status = 'won' WHERE id = r.id;
    END LOOP;
  ELSE
    -- Vencedores sem adversários a apostar: reembolsar
    FOR r IN
      SELECT * FROM open_game_players
      WHERE game_id = p_game_id AND honor_bet_status = 'locked'
    LOOP
      PERFORM public.award_reward_points(
        r.player_account_id, v_game.club_id, 'honor_bet_refund', p_game_id,
        'Reembolso aposta (sem adversários)', NULL, r.honor_bet_credits
      );
      UPDATE open_game_players SET honor_bet_status = 'refunded' WHERE id = r.id;
    END LOOP;
  END IF;

  RETURN json_build_object(
    'success', true,
    'winner_team', v_winner_team,
    'losers_pool', v_losers_pool,
    'winner_count', v_winner_count
  );
END;
$$;

-- =============================================================================
-- 9) Bounty + streak após jogo aberto confirmado
-- =============================================================================
CREATE OR REPLACE FUNCTION public.process_open_game_gamification(p_game_id uuid) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_game RECORD;
  v_result RECORD;
  v_sets1 int;
  v_sets2 int;
  v_winner_team int;
  v_draw boolean := false;
  r RECORD;
  v_opp RECORD;
  v_bounty_pts int := 20;
  v_hunter_days int := 14;
  v_milestones jsonb;
  v_m jsonb;
  v_streak int;
  v_broken int;
  v_cfg RECORD;
BEGIN
  SELECT * INTO v_game FROM open_games WHERE id = p_game_id;
  SELECT * INTO v_result FROM open_game_results WHERE game_id = p_game_id AND status = 'confirmed';
  IF v_result.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Sem resultado confirmado');
  END IF;

  -- Idempotência
  IF EXISTS (
    SELECT 1 FROM reward_transactions
    WHERE reference_id = p_game_id AND action_type IN ('bounty_hunt','win_streak','streak_break')
    LIMIT 1
  ) AND EXISTS (
    SELECT 1 FROM open_game_players
    WHERE game_id = p_game_id AND honor_bet_status IN ('won','lost','refunded')
    LIMIT 1
  ) THEN
    -- honor já settled e alguma gamification já correu — ainda assim permite partial; usa flag metadata
    NULL;
  END IF;

  SELECT * INTO v_cfg FROM gamification_config WHERE key = 'bounty_hunt';
  IF v_cfg.value IS NOT NULL THEN
    v_bounty_pts := COALESCE((v_cfg.value->>'points')::int, 20);
    v_hunter_days := COALESCE((v_cfg.value->>'hunter_badge_days')::int, 14);
  END IF;
  SELECT value INTO v_milestones FROM gamification_config WHERE key = 'win_streak_milestones';

  v_sets1 :=
    (CASE WHEN COALESCE(v_result.team1_score_set1,0) > COALESCE(v_result.team2_score_set1,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team1_score_set2,0) > COALESCE(v_result.team2_score_set2,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team1_score_set3,0) > COALESCE(v_result.team2_score_set3,0) THEN 1 ELSE 0 END);
  v_sets2 :=
    (CASE WHEN COALESCE(v_result.team2_score_set1,0) > COALESCE(v_result.team1_score_set1,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team2_score_set2,0) > COALESCE(v_result.team1_score_set2,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team2_score_set3,0) > COALESCE(v_result.team1_score_set3,0) THEN 1 ELSE 0 END);

  v_draw := v_sets1 = v_sets2;
  IF NOT v_draw THEN
    v_winner_team := CASE WHEN v_sets1 > v_sets2 THEN 1 ELSE 2 END;
  END IF;

  -- Honor bets
  PERFORM public.settle_honor_bets(p_game_id);

  IF v_draw THEN
    -- Empate não quebra nem aumenta streak
    RETURN json_build_object('success', true, 'draw', true);
  END IF;

  -- Streaks + bounty
  FOR r IN
    SELECT * FROM open_game_players
    WHERE game_id = p_game_id AND status = 'confirmed' AND player_account_id IS NOT NULL
  LOOP
    IF (v_winner_team = 1 AND r.position IN (1,2))
       OR (v_winner_team = 2 AND r.position IN (3,4)) THEN
      -- WIN
      UPDATE player_accounts
      SET open_game_win_streak = open_game_win_streak + 1,
          open_game_best_streak = GREATEST(open_game_best_streak, open_game_win_streak + 1)
      WHERE id = r.player_account_id
      RETURNING open_game_win_streak INTO v_streak;

      -- Marcos configuráveis
      IF v_milestones IS NOT NULL THEN
        FOR v_m IN SELECT * FROM jsonb_array_elements(v_milestones)
        LOOP
          IF v_streak = COALESCE((v_m->>'streak')::int, 0) THEN
            PERFORM public.award_player_badge(
              r.player_account_id,
              COALESCE(v_m->>'badge', 'unbeaten_streak'),
              NULL,
              'open_game_streak',
              p_game_id,
              jsonb_build_object('streak', v_streak)
            );
            PERFORM public.award_reward_points(
              r.player_account_id, v_game.club_id,
              COALESCE(v_m->>'action_type', 'win_streak'),
              p_game_id,
              'Série de ' || v_streak || ' vitórias',
              NULL,
              COALESCE((v_m->>'points')::int, 15)
            );
          END IF;
        END LOOP;
      END IF;

      -- Bounty: venceu alguém com target_bounty activo
      FOR v_opp IN
        SELECT p.* FROM open_game_players p
        WHERE p.game_id = p_game_id
          AND p.status = 'confirmed'
          AND p.player_account_id IS NOT NULL
          AND p.player_account_id <> r.player_account_id
          AND (
            (v_winner_team = 1 AND p.position IN (3,4))
            OR (v_winner_team = 2 AND p.position IN (1,2))
          )
          AND EXISTS (
            SELECT 1 FROM player_badges pb
            WHERE pb.player_account_id = p.player_account_id
              AND pb.badge_id = 'target_bounty'
              AND (pb.expires_at IS NULL OR pb.expires_at > now())
          )
      LOOP
        IF NOT EXISTS (
          SELECT 1 FROM reward_transactions
          WHERE player_account_id = r.player_account_id
            AND action_type = 'bounty_hunt'
            AND reference_id = p_game_id
        ) THEN
          PERFORM public.award_reward_points(
            r.player_account_id, v_game.club_id, 'bounty_hunt', p_game_id,
            'Caçador: venceu Alvo', NULL, v_bounty_pts
          );
        END IF;
        PERFORM public.award_player_badge(
          r.player_account_id, 'bounty_hunter',
          now() + make_interval(days => v_hunter_days),
          'bounty_hunt', p_game_id,
          jsonb_build_object('target_player_account_id', v_opp.player_account_id)
        );
      END LOOP;

    ELSE
      -- LOSS — quem quebra série 3+ do adversário ganha +15
      SELECT open_game_win_streak INTO v_broken
      FROM player_accounts WHERE id = r.player_account_id;

      -- Bónus para vencedores que quebraram série deste perdedor
      IF COALESCE(v_broken, 0) >= 3 THEN
        FOR v_opp IN
          SELECT p.* FROM open_game_players p
          WHERE p.game_id = p_game_id AND p.status = 'confirmed'
            AND p.player_account_id IS NOT NULL
            AND (
              (v_winner_team = 1 AND p.position IN (1,2))
              OR (v_winner_team = 2 AND p.position IN (3,4))
            )
        LOOP
          IF NOT EXISTS (
            SELECT 1 FROM reward_transactions
            WHERE player_account_id = v_opp.player_account_id
              AND action_type = 'streak_break'
              AND reference_id = p_game_id
          ) THEN
            PERFORM public.award_reward_points(
              v_opp.player_account_id, v_game.club_id, 'streak_break', p_game_id,
              'Quebrou série de ' || v_broken || '+', NULL, 15
            );
          END IF;
        END LOOP;
      END IF;

      UPDATE player_accounts
      SET open_game_win_streak = 0
      WHERE id = r.player_account_id;

      -- Expirar unbeaten_streak activo
      UPDATE player_badges
      SET expires_at = now()
      WHERE player_account_id = r.player_account_id
        AND badge_id = 'unbeaten_streak'
        AND (expires_at IS NULL OR expires_at > now());
    END IF;
  END LOOP;

  RETURN json_build_object('success', true, 'winner_team', v_winner_team);
END;
$$;

-- =============================================================================
-- 10) Torneio: campeões → Alvo; partida vs Alvo → Caçador
-- =============================================================================
CREATE OR REPLACE FUNCTION public.assign_tournament_bounty_targets(p_tournament_id uuid) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_t RECORD;
  v_cat text;
  r RECORD;
  v_pa uuid;
  n int := 0;
BEGIN
  SELECT * INTO v_t FROM tournaments WHERE id = p_tournament_id;
  IF v_t.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Torneio não encontrado');
  END IF;
  v_cat := COALESCE(v_t.category, 'unknown');

  -- Expirar Alvos anteriores da mesma categoria (outros torneios)
  UPDATE player_badges pb
  SET expires_at = now()
  WHERE pb.badge_id = 'target_bounty'
    AND (pb.expires_at IS NULL OR pb.expires_at > now())
    AND COALESCE(pb.metadata->>'category', '') = v_cat
    AND COALESCE(pb.metadata->>'tournament_id', '') <> p_tournament_id::text;

  -- Campeões: players.final_position = 1
  FOR r IN
    SELECT DISTINCT p.player_account_id
    FROM players p
    WHERE p.tournament_id = p_tournament_id
      AND p.final_position = 1
      AND p.player_account_id IS NOT NULL
  LOOP
    PERFORM public.award_player_badge(
      r.player_account_id, 'target_bounty', NULL,
      'tournament_champion', p_tournament_id,
      jsonb_build_object('tournament_id', p_tournament_id, 'category', v_cat)
    );
    n := n + 1;
  END LOOP;

  -- Também via teams.final_position = 1 → player1/player2
  FOR r IN
    SELECT t.player1_id, t.player2_id
    FROM teams t
    WHERE t.tournament_id = p_tournament_id AND t.final_position = 1
  LOOP
    FOR v_pa IN
      SELECT player_account_id FROM players
      WHERE id IN (r.player1_id, r.player2_id) AND player_account_id IS NOT NULL
    LOOP
      PERFORM public.award_player_badge(
        v_pa, 'target_bounty', NULL,
        'tournament_champion', p_tournament_id,
        jsonb_build_object('tournament_id', p_tournament_id, 'category', v_cat)
      );
      n := n + 1;
    END LOOP;
  END LOOP;

  RETURN json_build_object('success', true, 'awarded', n, 'category', v_cat);
END;
$$;

CREATE OR REPLACE FUNCTION public.process_tournament_match_bounty(p_match_id uuid) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_m RECORD;
  v_winner uuid;
  v_loser_team uuid;
  v_pa uuid;
  v_target uuid;
  v_bounty_pts int := 20;
  v_hunter_days int := 14;
  v_club uuid;
  v_cfg RECORD;
  v_awarded boolean := false;
BEGIN
  SELECT * INTO v_m FROM matches WHERE id = p_match_id;
  IF v_m.id IS NULL OR v_m.winner_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Match sem vencedor');
  END IF;

  SELECT * INTO v_cfg FROM gamification_config WHERE key = 'bounty_hunt';
  IF v_cfg.value IS NOT NULL THEN
    v_bounty_pts := COALESCE((v_cfg.value->>'points')::int, 20);
    v_hunter_days := COALESCE((v_cfg.value->>'hunter_badge_days')::int, 14);
  END IF;

  SELECT club_id INTO v_club FROM tournaments WHERE id = v_m.tournament_id;
  v_winner := v_m.winner_id;
  v_loser_team := CASE WHEN v_m.team1_id = v_winner THEN v_m.team2_id ELSE v_m.team1_id END;

  -- Algum jogador da equipa perdedora é Alvo?
  FOR v_target IN
    SELECT pl.player_account_id
    FROM teams tm
    JOIN players pl ON pl.id IN (tm.player1_id, tm.player2_id)
    WHERE tm.id = v_loser_team
      AND pl.player_account_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM player_badges pb
        WHERE pb.player_account_id = pl.player_account_id
          AND pb.badge_id = 'target_bounty'
          AND (pb.expires_at IS NULL OR pb.expires_at > now())
      )
  LOOP
    FOR v_pa IN
      SELECT pl.player_account_id
      FROM teams tm
      JOIN players pl ON pl.id IN (tm.player1_id, tm.player2_id)
      WHERE tm.id = v_winner AND pl.player_account_id IS NOT NULL
    LOOP
      IF NOT EXISTS (
        SELECT 1 FROM reward_transactions
        WHERE player_account_id = v_pa AND action_type = 'bounty_hunt' AND reference_id = p_match_id
      ) THEN
        PERFORM public.award_reward_points(
          v_pa, v_club, 'bounty_hunt', p_match_id,
          'Caçador: venceu Alvo (torneio)', NULL, v_bounty_pts
        );
      END IF;
      PERFORM public.award_player_badge(
        v_pa, 'bounty_hunter',
        now() + make_interval(days => v_hunter_days),
        'bounty_hunt_tournament', p_match_id,
        jsonb_build_object('target_player_account_id', v_target)
      );
      v_awarded := true;
    END LOOP;
  END LOOP;

  RETURN json_build_object('success', true, 'awarded', v_awarded);
END;
$$;

-- Trigger: torneio completed → Alvos
CREATE OR REPLACE FUNCTION public.trg_tournament_completed_bounty() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
     AND lower(NEW.status) IN ('completed', 'finished', 'done') THEN
    PERFORM public.assign_tournament_bounty_targets(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tournaments_completed_bounty ON public.tournaments;
CREATE TRIGGER tournaments_completed_bounty
  AFTER UPDATE OF status ON public.tournaments
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_tournament_completed_bounty();

-- Trigger: match com winner → bounty
CREATE OR REPLACE FUNCTION public.trg_match_winner_bounty() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.winner_id IS NOT NULL
     AND (OLD.winner_id IS DISTINCT FROM NEW.winner_id
          OR (NEW.status IS DISTINCT FROM OLD.status AND lower(COALESCE(NEW.status,'')) IN ('completed','finished'))) THEN
    PERFORM public.process_tournament_match_bounty(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS matches_winner_bounty ON public.matches;
CREATE TRIGGER matches_winner_bounty
  AFTER UPDATE OF winner_id, status ON public.matches
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_match_winner_bounty();

-- Trigger: open_game_results confirmed → gamification
CREATE OR REPLACE FUNCTION public.trg_open_game_result_gamification() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status = 'confirmed' AND (OLD.status IS DISTINCT FROM NEW.status OR TG_OP = 'INSERT') THEN
    PERFORM public.process_open_game_gamification(NEW.game_id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS open_game_results_gamification ON public.open_game_results;
CREATE TRIGGER open_game_results_gamification
  AFTER INSERT OR UPDATE OF status ON public.open_game_results
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_open_game_result_gamification();

-- =============================================================================
-- 11) Full month badge — fim do mês civil
-- =============================================================================
CREATE OR REPLACE FUNCTION public.process_full_month_badges(p_year int DEFAULT NULL, p_month int DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_year int := COALESCE(p_year, EXTRACT(YEAR FROM (now() AT TIME ZONE 'Europe/Lisbon'))::int);
  v_month int := COALESCE(p_month, EXTRACT(MONTH FROM (now() AT TIME ZONE 'Europe/Lisbon'))::int);
  v_start date;
  v_end date;
  v_cat text;
  v_total int;
  v_pa uuid;
  v_played int;
  v_points int := 50;
  v_club uuid;
  n int := 0;
BEGIN
  v_start := make_date(v_year, v_month, 1);
  v_end := (v_start + interval '1 month')::date;

  SELECT COALESCE((value->>'points')::int, 50) INTO v_points
  FROM gamification_config WHERE key = 'full_month';

  -- Por categoria: todos os torneios completed no mês
  FOR v_cat IN
    SELECT DISTINCT COALESCE(category, 'unknown')
    FROM tournaments
    WHERE status IN ('completed','finished','done')
      AND COALESCE(end_date, start_date) >= v_start
      AND COALESCE(end_date, start_date) < v_end
  LOOP
    SELECT COUNT(*) INTO v_total
    FROM tournaments
    WHERE status IN ('completed','finished','done')
      AND COALESCE(category, 'unknown') = v_cat
      AND COALESCE(end_date, start_date) >= v_start
      AND COALESCE(end_date, start_date) < v_end;

    IF v_total < 1 THEN CONTINUE; END IF;

    FOR v_pa IN
      SELECT DISTINCT p.player_account_id
      FROM players p
      JOIN tournaments t ON t.id = p.tournament_id
      WHERE p.player_account_id IS NOT NULL
        AND COALESCE(t.category, 'unknown') = v_cat
        AND t.status IN ('completed','finished','done')
        AND COALESCE(t.end_date, t.start_date) >= v_start
        AND COALESCE(t.end_date, t.start_date) < v_end
    LOOP
      SELECT COUNT(DISTINCT p.tournament_id) INTO v_played
      FROM players p
      JOIN tournaments t ON t.id = p.tournament_id
      WHERE p.player_account_id = v_pa
        AND COALESCE(t.category, 'unknown') = v_cat
        AND t.status IN ('completed','finished','done')
        AND COALESCE(t.end_date, t.start_date) >= v_start
        AND COALESCE(t.end_date, t.start_date) < v_end;

      IF v_played >= v_total AND v_total > 0 THEN
        PERFORM public.award_player_badge(
          v_pa, 'full_month',
          (v_end + interval '1 month')::timestamptz,
          'full_month', NULL,
          jsonb_build_object('year', v_year, 'month', v_month, 'category', v_cat, 'played', v_played, 'total', v_total)
        );

        SELECT favorite_club_id INTO v_club FROM player_accounts WHERE id = v_pa;
        PERFORM public.award_reward_points(
          v_pa, v_club, 'full_month', NULL,
          '4/4 do Mês ' || v_month || '/' || v_year || ' (' || v_cat || ')',
          NULL, v_points
        );

        UPDATE player_accounts
        SET priority_registration_next_month = true
        WHERE id = v_pa;

        n := n + 1;
      END IF;
    END LOOP;
  END LOOP;

  RETURN json_build_object('success', true, 'awarded', n, 'year', v_year, 'month', v_month);
END;
$$;

-- Reset priority no início do mês seguinte (chamar junto com full_month do mês anterior)
CREATE OR REPLACE FUNCTION public.reset_priority_registration_flags() RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  n int;
BEGIN
  -- Mantém true só quem ganhou full_month no mês civil anterior
  UPDATE player_accounts
  SET priority_registration_next_month = false
  WHERE priority_registration_next_month = true
    AND id NOT IN (
      SELECT pb.player_account_id
      FROM player_badges pb
      WHERE pb.badge_id = 'full_month'
        AND pb.awarded_at >= date_trunc('month', now() AT TIME ZONE 'Europe/Lisbon') - interval '1 month'
        AND pb.awarded_at < date_trunc('month', now() AT TIME ZONE 'Europe/Lisbon')
    );
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$$;

-- =============================================================================
-- 12) Seed reward_rules (4 mecânicas) — activas no organizer Carlos + APC
-- =============================================================================
-- Organizer Carlos
DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT * FROM (VALUES
      (NULL::uuid, '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid, 'bounty_hunt', 20, 'Vencer um Alvo (campeão do último torneio)'),
      (NULL::uuid, '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid, 'honor_bet_win', 15, 'Ganho de aposta de honra em jogo aberto (variável)'),
      (NULL::uuid, '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid, 'full_month', 50, '100% dos torneios da categoria no mês civil'),
      (NULL::uuid, '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid, 'win_streak', 15, 'Marco de série de vitórias em jogos abertos (3+)'),
      (NULL::uuid, '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid, 'streak_break', 15, 'Quebrar série de 3+ vitórias de um adversário'),
      ('760d8534-0062-48b3-92fc-2421d650260d'::uuid, NULL::uuid, 'bounty_hunt', 20, 'Vencer um Alvo (campeão do último torneio)'),
      ('760d8534-0062-48b3-92fc-2421d650260d'::uuid, NULL::uuid, 'honor_bet_win', 15, 'Ganho de aposta de honra em jogo aberto (variável)'),
      ('760d8534-0062-48b3-92fc-2421d650260d'::uuid, NULL::uuid, 'full_month', 50, '100% dos torneios da categoria no mês civil'),
      ('760d8534-0062-48b3-92fc-2421d650260d'::uuid, NULL::uuid, 'win_streak', 15, 'Marco de série de vitórias em jogos abertos (3+)'),
      ('760d8534-0062-48b3-92fc-2421d650260d'::uuid, NULL::uuid, 'streak_break', 15, 'Quebrar série de 3+ vitórias de um adversário')
    ) AS t(club_id, organizer_id, action_type, points, description)
  LOOP
    IF rec.club_id IS NOT NULL THEN
      UPDATE public.reward_rules
      SET points = rec.points, description = rec.description, is_active = true, updated_at = now()
      WHERE club_id = rec.club_id AND action_type = rec.action_type;
      IF NOT FOUND THEN
        INSERT INTO public.reward_rules (club_id, organizer_id, action_type, points, description, is_active)
        VALUES (rec.club_id, NULL, rec.action_type, rec.points, rec.description, true);
      END IF;
    ELSE
      UPDATE public.reward_rules
      SET points = rec.points, description = rec.description, is_active = true, updated_at = now()
      WHERE organizer_id = rec.organizer_id AND action_type = rec.action_type;
      IF NOT FOUND THEN
        INSERT INTO public.reward_rules (club_id, organizer_id, action_type, points, description, is_active)
        VALUES (NULL, rec.organizer_id, rec.action_type, rec.points, rec.description, true);
      END IF;
    END IF;
  END LOOP;
END $$;

-- Activar streak_3 no organizer (já existia) alinhado com unbeaten
UPDATE public.reward_rules
SET is_active = true, points = 15, description = 'Série de 3 vitórias consecutivas (jogos abertos)', updated_at = now()
WHERE action_type = 'streak_3'
  AND (organizer_id = '2f3df003-1ab6-4a14-b756-08800d95419a'
       OR club_id = '760d8534-0062-48b3-92fc-2421d650260d');

-- Recalc saldos após backfill expires_at
SELECT public.recalc_all_reward_balances();

-- =============================================================================
-- 13) RLS badges (leitura pública autenticada; escrita via SECURITY DEFINER)
-- =============================================================================
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_badge_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamification_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone authenticated read badges" ON public.badges;
CREATE POLICY "Anyone authenticated read badges" ON public.badges
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Public read badges" ON public.badges;
CREATE POLICY "Public read badges" ON public.badges
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Anyone authenticated read player_badges" ON public.player_badges;
CREATE POLICY "Anyone authenticated read player_badges" ON public.player_badges
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Public read player_badges" ON public.player_badges;
CREATE POLICY "Public read player_badges" ON public.player_badges
  FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Read own badge events" ON public.player_badge_events;
CREATE POLICY "Read own badge events" ON public.player_badge_events
  FOR SELECT TO authenticated
  USING (
    player_account_id IN (
      SELECT id FROM player_accounts WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Read gamification config" ON public.gamification_config;
CREATE POLICY "Read gamification config" ON public.gamification_config
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "SA manage gamification config" ON public.gamification_config;
CREATE POLICY "SA manage gamification config" ON public.gamification_config
  FOR ALL TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

GRANT SELECT ON public.badges TO anon, authenticated;
GRANT SELECT ON public.player_badges TO anon, authenticated;
GRANT SELECT ON public.player_badge_events TO authenticated;
GRANT SELECT ON public.gamification_config TO authenticated;

GRANT EXECUTE ON FUNCTION public.place_honor_bet(uuid, uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.process_open_game_gamification(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.process_full_month_badges(int, int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.assign_tournament_bounty_targets(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reward_available_points(uuid, uuid, uuid) TO authenticated;

-- =============================================================================
-- 14) Cron mensal 4/4 do Mês (pg_cron) — dia 1 01:15 Europe/Lisbon
-- =============================================================================
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'full_month_badges_monthly';
SELECT cron.schedule(
  'full_month_badges_monthly',
  '15 1 1 * *',
  $$SELECT public.process_full_month_badges(
      EXTRACT(YEAR FROM ((now() AT TIME ZONE 'Europe/Lisbon') - interval '1 day'))::int,
      EXTRACT(MONTH FROM ((now() AT TIME ZONE 'Europe/Lisbon') - interval '1 day'))::int
    );
    SELECT public.reset_priority_registration_flags();
  $$
);
