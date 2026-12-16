-- Race = mérito no mês: conta pela data do EVENTO (jogo/torneio), não pelo created_at da tx (backfills).
-- Carlos: 30 join_game creditados a 2026-12-15 eram jogos de Abr-Jul/2026; 4 create_game e 3 submit_result eram de Nov.
-- Evento: open_game -> COALESCE(resultado confirmado, scheduled_at); tournament -> end_date (12:00 Lisboa); resto -> created_at.

CREATE OR REPLACE FUNCTION public.reward_event_at(p_reference_id uuid, p_created_at timestamptz)
RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(
    (SELECT COALESCE(
        (SELECT r.confirmed_at FROM public.open_game_results r WHERE r.game_id = og.id AND r.status = 'confirmed' ORDER BY r.confirmed_at LIMIT 1),
        og.scheduled_at)
     FROM public.open_games og WHERE og.id = p_reference_id),
    (SELECT (t.end_date::timestamp + interval '12 hours') AT TIME ZONE 'Europe/Lisbon'
     FROM public.tournaments t WHERE t.id = p_reference_id),
    p_created_at
  );
$$;

CREATE OR REPLACE FUNCTION public.monthly_rewards_race_ranked(
  p_start timestamptz,
  p_end timestamptz,
  p_min_games integer
)
RETURNS TABLE(
  player_account_id uuid, name text, avatar_url text, points integer, games integer,
  email_verified boolean, push_ok boolean, eligible boolean, rank integer, eligible_rank integer
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  WITH ev AS (
    SELECT rt.player_account_id, rt.points, public.reward_event_at(rt.reference_id, rt.created_at) AS event_at
    FROM public.reward_transactions rt
    WHERE rt.points > 0
      AND rt.action_type NOT IN ('redeem', 'redeem_refund')
      AND rt.created_at >= p_start - interval '1 year'
  ),
  pts AS (
    SELECT e.player_account_id, SUM(e.points)::integer AS points, MAX(e.event_at) AS last_credit_at
    FROM ev e
    WHERE e.event_at >= p_start AND e.event_at < p_end
    GROUP BY e.player_account_id
  ),
  gm AS (
    SELECT ogp.player_account_id, COUNT(DISTINCT og.id)::integer AS games
    FROM public.open_games og
    JOIN public.open_game_results ogr ON ogr.game_id = og.id AND ogr.status = 'confirmed'
    JOIN public.open_game_players ogp ON ogp.game_id = og.id AND ogp.status = 'confirmed'
    WHERE og.status = 'completed'
      AND COALESCE(ogr.confirmed_at, og.scheduled_at) >= p_start
      AND COALESCE(ogr.confirmed_at, og.scheduled_at) < p_end
      AND ogp.player_account_id IS NOT NULL
    GROUP BY ogp.player_account_id
  ),
  base AS (
    SELECT
      pa.id AS player_account_id, pa.name, pa.avatar_url, p.points, p.last_credit_at,
      COALESCE(g.games, 0) AS games,
      (pa.email_link_verified_at IS NOT NULL) AS email_verified,
      (COALESCE(pa.push_notifications_enabled, false)
        AND pa.push_token IS NOT NULL AND length(trim(pa.push_token)) > 0) AS push_ok
    FROM pts p
    JOIN public.player_accounts pa ON pa.id = p.player_account_id
    LEFT JOIN gm g ON g.player_account_id = p.player_account_id
  ),
  ranked AS (
    SELECT b.*,
      (b.email_verified AND b.push_ok AND b.games >= p_min_games) AS eligible,
      (ROW_NUMBER() OVER (ORDER BY b.points DESC, b.last_credit_at ASC, b.player_account_id))::integer AS rank
    FROM base b
  )
  SELECT r.player_account_id, r.name, r.avatar_url, r.points, r.games, r.email_verified, r.push_ok, r.eligible, r.rank,
    CASE WHEN r.eligible
      THEN (ROW_NUMBER() OVER (PARTITION BY r.eligible ORDER BY r.rank))::integer
    END AS eligible_rank
  FROM ranked r;
$function$;

-- Guarda: não creditar eventos anteriores ao cutoff (evita novo backfill inflacionar carteira/Race).
CREATE OR REPLACE FUNCTION public.award_reward_points(
  p_player_account_id uuid,
  p_club_id uuid,
  p_action_type text,
  p_reference_id uuid DEFAULT NULL::uuid,
  p_custom_description text DEFAULT NULL::text,
  p_organizer_id uuid DEFAULT NULL::uuid,
  p_points_override integer DEFAULT NULL::integer
) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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

  IF v_points > 0 AND p_reference_id IS NOT NULL
     AND p_action_type NOT IN ('welcome_pack', 'referral_bonus')
     AND EXISTS (SELECT 1 FROM public.open_games og WHERE og.id = p_reference_id)
     AND public.reward_event_at(p_reference_id, now()) < public.reward_credit_cutoff() THEN
    RETURN json_build_object('success', false, 'error', 'Evento anterior ao cutoff de créditos');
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

  v_tier := public.reward_tier_for_points(v_new_total);

  RETURN json_build_object(
    'success', true,
    'points_earned', v_points,
    'new_total', v_new_total,
    'tier', v_tier,
    'expires_at', v_expires
  );
END;
$function$;
