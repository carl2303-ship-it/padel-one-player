-- Evento de jogo aberto = data em que o jogo foi jogado (scheduled_at), não a data de confirmação do resultado.
-- Ex.: jogo de 11-Nov do Carlos confirmado a 15-Dez não conta para Dezembro. Contador de jogos alinhado.

CREATE OR REPLACE FUNCTION public.reward_event_at(p_reference_id uuid, p_created_at timestamptz)
RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(
    (SELECT og.scheduled_at FROM public.open_games og WHERE og.id = p_reference_id),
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
      AND og.scheduled_at >= p_start
      AND og.scheduled_at < p_end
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

CREATE OR REPLACE FUNCTION public.monthly_rewards_race(p_month date DEFAULT NULL::date)
RETURNS json
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_me_id uuid;
  v_cfg jsonb;
  v_min_games integer;
  v_top_n integer;
  v_start timestamptz;
  v_end timestamptz;
  v_local_month timestamp;
  v_top json;
  v_my json;
  v_prizes json;
  v_participants integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'not_authenticated');
  END IF;

  SELECT id INTO v_me_id FROM public.player_accounts WHERE user_id = v_uid LIMIT 1;

  SELECT value INTO v_cfg FROM public.gamification_config WHERE key = 'monthly_race';
  v_min_games := GREATEST(COALESCE((v_cfg->>'min_games')::int, 3), 0);
  v_top_n := LEAST(GREATEST(COALESCE((v_cfg->>'top_n')::int, 10), 1), 50);

  v_local_month := date_trunc('month', COALESCE(p_month::timestamp, now() AT TIME ZONE 'Europe/Lisbon'));
  v_start := v_local_month AT TIME ZONE 'Europe/Lisbon';
  v_end := (v_local_month + interval '1 month') AT TIME ZONE 'Europe/Lisbon';

  SELECT COUNT(*)::integer INTO v_participants
  FROM public.monthly_rewards_race_ranked(v_start, v_end, v_min_games);

  SELECT COALESCE(json_agg(row_to_json(x) ORDER BY x.rank), '[]'::json) INTO v_top
  FROM (
    SELECT rk.player_account_id, rk.name, rk.avatar_url, rk.points, rk.games, rk.email_verified, rk.push_ok,
           rk.eligible, rk.rank, rk.eligible_rank, (rk.player_account_id = v_me_id) AS is_me
    FROM public.monthly_rewards_race_ranked(v_start, v_end, v_min_games) rk
    WHERE rk.rank <= v_top_n
  ) x;

  IF v_me_id IS NOT NULL THEN
    SELECT row_to_json(m) INTO v_my
    FROM (
      SELECT
        pa.id AS player_account_id, pa.name, pa.avatar_url,
        COALESCE(rk.points, 0) AS points,
        rk.rank,
        rk.eligible_rank,
        COALESCE(rk.games, g.games, 0) AS games,
        COALESCE(rk.email_verified, (pa.email_link_verified_at IS NOT NULL)) AS email_verified,
        COALESCE(rk.push_ok, (COALESCE(pa.push_notifications_enabled, false)
          AND pa.push_token IS NOT NULL AND length(trim(pa.push_token)) > 0)) AS push_ok,
        GREATEST(v_min_games - COALESCE(rk.games, g.games, 0), 0) AS games_missing,
        COALESCE(rk.eligible, (
          (pa.email_link_verified_at IS NOT NULL)
          AND COALESCE(pa.push_notifications_enabled, false)
          AND pa.push_token IS NOT NULL AND length(trim(pa.push_token)) > 0
          AND COALESCE(g.games, 0) >= v_min_games
        )) AS eligible
      FROM public.player_accounts pa
      LEFT JOIN public.monthly_rewards_race_ranked(v_start, v_end, v_min_games) rk
        ON rk.player_account_id = pa.id
      LEFT JOIN LATERAL (
        SELECT COUNT(DISTINCT og.id)::integer AS games
        FROM public.open_games og
        JOIN public.open_game_results ogr ON ogr.game_id = og.id AND ogr.status = 'confirmed'
        JOIN public.open_game_players ogp ON ogp.game_id = og.id AND ogp.status = 'confirmed'
        WHERE og.status = 'completed'
          AND ogp.player_account_id = pa.id
          AND og.scheduled_at >= v_start
          AND og.scheduled_at < v_end
      ) g ON true
      WHERE pa.id = v_me_id
    ) m;
  END IF;

  SELECT COALESCE(json_agg(row_to_json(p) ORDER BY p.rank), '[]'::json) INTO v_prizes
  FROM (
    SELECT rank, emoji, label_pt, label_en, label_es, label_fr
    FROM public.monthly_rewards_race_prizes
    WHERE active
  ) p;

  RETURN json_build_object(
    'success', true,
    'month_start', v_start,
    'month_end', v_end,
    'min_games', v_min_games,
    'top_n', v_top_n,
    'participants', v_participants,
    'top', v_top,
    'my', v_my,
    'prizes', v_prizes
  );
END;
$function$;

