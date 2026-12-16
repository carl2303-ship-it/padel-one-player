-- HUB-200: Tiers de pontos (Silver <400, Gold 400+, Platinum 1000+, Diamond 2000+)
-- + desactivar Alvo/Caçador (bounty). Não altera o ledger (reward_transactions) nem ratings.
-- Projecto Padel1: rqiwnxcexsccguruiteq

-- =============================================================================
-- 1) Tiers
-- =============================================================================
CREATE OR REPLACE FUNCTION public.reward_tier_for_points(p_points integer) RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN COALESCE(p_points, 0) >= 2000 THEN 'diamond'
    WHEN COALESCE(p_points, 0) >= 1000 THEN 'platinum'
    WHEN COALESCE(p_points, 0) >= 400 THEN 'gold'
    ELSE 'silver'
  END;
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
  v_tier := public.reward_tier_for_points(v_total);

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

-- award_reward_points: só o cálculo do tier muda (via reward_tier_for_points)
DO $do$
DECLARE
  v_def text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO v_def
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'award_reward_points'
    AND pg_get_function_identity_arguments(p.oid) LIKE 'p_player_account_id uuid, p_club_id uuid, p_action_type text%';

  v_def := regexp_replace(
    v_def,
    'v_tier := CASE\s+WHEN v_new_total >= 1000 THEN ''diamond''\s+WHEN v_new_total >= 500 THEN ''platinum''\s+WHEN v_new_total >= 200 THEN ''gold''\s+ELSE ''silver''\s+END;',
    'v_tier := public.reward_tier_for_points(v_new_total);'
  );
  IF v_def NOT LIKE '%reward_tier_for_points(v_new_total)%' THEN
    RAISE EXCEPTION 'award_reward_points: padrão de tier não encontrado';
  END IF;
  EXECUTE v_def;
END
$do$;

-- Recalcular só o campo tier a partir dos pontos já guardados (pontos/ledger intactos)
UPDATE public.player_rewards
SET tier = public.reward_tier_for_points(total_points)
WHERE tier IS DISTINCT FROM public.reward_tier_for_points(total_points);

-- =============================================================================
-- 2) Desactivar Alvo / Caçador (bounty)
-- =============================================================================
DROP TRIGGER IF EXISTS tournaments_completed_bounty ON public.tournaments;
DROP TRIGGER IF EXISTS matches_winner_bounty ON public.matches;

CREATE OR REPLACE FUNCTION public.trg_tournament_completed_bounty() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_match_winner_bounty() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.assign_tournament_bounty_targets(p_tournament_id uuid) RETURNS json
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT json_build_object('success', true, 'disabled', true, 'reason', 'bounty_removed');
$$;

CREATE OR REPLACE FUNCTION public.process_tournament_match_bounty(p_match_id uuid) RETURNS json
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT json_build_object('success', true, 'disabled', true, 'reason', 'bounty_removed');
$$;

-- Regras Manager: desligar (ledger histórico mantém action_type bounty_hunt)
UPDATE public.reward_rules
SET is_active = false, updated_at = now()
WHERE action_type = 'bounty_hunt' AND is_active = true;

-- Expirar badges activos (histórico em player_badge_events fica)
UPDATE public.player_badges
SET expires_at = now()
WHERE badge_id IN ('target_bounty', 'bounty_hunter')
  AND (expires_at IS NULL OR expires_at > now());

DELETE FROM public.gamification_config WHERE key = 'bounty_hunt';

-- Jogos abertos: sem bloco bounty (streaks / honor bet mantêm-se)
CREATE OR REPLACE FUNCTION public.process_open_game_gamification(p_game_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_game RECORD;
  v_result RECORD;
  v_sets1 int;
  v_sets2 int;
  v_winner_team int;
  v_draw boolean := false;
  r RECORD;
  v_opp RECORD;
  v_milestones jsonb;
  v_m jsonb;
  v_streak int;
  v_broken int;
BEGIN
  SELECT * INTO v_game FROM open_games WHERE id = p_game_id;
  SELECT * INTO v_result FROM open_game_results WHERE game_id = p_game_id AND status = 'confirmed';
  IF v_result.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Sem resultado confirmado');
  END IF;

  -- Idempotência
  IF EXISTS (
    SELECT 1 FROM reward_transactions
    WHERE reference_id = p_game_id AND action_type IN ('win_streak','streak_break')
    LIMIT 1
  ) AND EXISTS (
    SELECT 1 FROM open_game_players
    WHERE game_id = p_game_id AND honor_bet_status IN ('won','lost','refunded')
    LIMIT 1
  ) THEN
    -- honor já settled e alguma gamification já correu — ainda assim permite partial; usa flag metadata
    NULL;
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

  -- Streaks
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
$function$
;
