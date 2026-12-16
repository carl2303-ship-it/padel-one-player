-- Top 10 contestado (Carlos, 2026-12-16)
-- A) tournament_played: regra activa mas nada creditava -> função idempotente + trigger + backfill Dez/2026
-- B) referral: guardas "conta nova" + reversão do bónus indevido (André, conta de Junho)
-- C) email: coluna email_link_verified_at (clique real no link) usada pela Race; email_verified (lax) mantém-se p/ Welcome Pack

-- ───────────── C) email verificado por link ─────────────
ALTER TABLE public.player_accounts
  ADD COLUMN IF NOT EXISTS email_link_verified_at timestamptz;

COMMENT ON COLUMN public.player_accounts.email_link_verified_at IS
  'Preenchido só quando o jogador clica no link enviado por verify-player-email. NULL = nunca verificou a caixa de correio. email_verified (lax) = Auth confirmado + email com aspecto real.';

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
  WITH pts AS (
    SELECT rt.player_account_id, SUM(rt.points)::integer AS points, MAX(rt.created_at) AS last_credit_at
    FROM public.reward_transactions rt
    WHERE rt.points > 0
      AND rt.action_type NOT IN ('redeem', 'redeem_refund')
      AND rt.created_at >= p_start AND rt.created_at < p_end
    GROUP BY rt.player_account_id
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
          AND COALESCE(ogr.confirmed_at, og.scheduled_at) >= v_start
          AND COALESCE(ogr.confirmed_at, og.scheduled_at) < v_end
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

-- ───────────── A) tournament_played ─────────────
CREATE OR REPLACE FUNCTION public.award_tournament_played(p_tournament_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_t public.tournaments%ROWTYPE;
  v_row record;
  v_res json;
  v_count integer := 0;
BEGIN
  SELECT * INTO v_t FROM public.tournaments WHERE id = p_tournament_id;
  IF v_t.id IS NULL OR v_t.status <> 'completed' OR v_t.club_id IS NULL THEN
    RETURN 0;
  END IF;

  FOR v_row IN
    SELECT DISTINCT p.player_account_id
    FROM public.players p
    WHERE p.tournament_id = v_t.id AND p.player_account_id IS NOT NULL
  LOOP
    v_res := public.award_reward_points(
      v_row.player_account_id,
      v_t.club_id,
      'tournament_played',
      v_t.id,
      'Torneio jogado — ' || COALESCE(v_t.name, ''),
      NULL,
      NULL
    );
    IF COALESCE((v_res->>'success')::boolean, false) THEN
      v_count := v_count + 1;
    END IF;
  END LOOP;

  RETURN v_count;
END;
$function$;

REVOKE ALL ON FUNCTION public.award_tournament_played(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_tournament_played(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.trg_award_tournament_played()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed' THEN
    BEGIN
      PERFORM public.award_tournament_played(NEW.id);
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'award_tournament_played failed for %: %', NEW.id, SQLERRM;
    END;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS award_tournament_played_on_complete ON public.tournaments;
CREATE TRIGGER award_tournament_played_on_complete
  AFTER UPDATE OF status ON public.tournaments
  FOR EACH ROW EXECUTE FUNCTION public.trg_award_tournament_played();

-- Backfill: torneios com club_id já concluídos desde o cutoff (idempotente por player+torneio)
DO $$
DECLARE
  v_t record;
BEGIN
  FOR v_t IN
    SELECT id FROM public.tournaments
    WHERE status = 'completed' AND club_id IS NOT NULL
      AND end_date >= '2026-12-01'
  LOOP
    PERFORM public.award_tournament_played(v_t.id);
  END LOOP;
END $$;

-- ───────────── B) referral: só contas novas ─────────────
CREATE OR REPLACE FUNCTION public.apply_referral_code(p_code text, p_player_account_id uuid DEFAULT NULL::uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_pa public.player_accounts%ROWTYPE;
  v_ref public.player_accounts%ROWTYPE;
  v_code text;
BEGIN
  v_code := upper(trim(COALESCE(p_code, '')));
  IF v_code = '' THEN
    RETURN json_build_object('success', false, 'error', 'empty_code');
  END IF;

  IF p_player_account_id IS NULL THEN
    SELECT * INTO v_pa FROM public.player_accounts WHERE user_id = auth.uid() LIMIT 1;
  ELSE
    SELECT * INTO v_pa FROM public.player_accounts WHERE id = p_player_account_id LIMIT 1;
  END IF;

  IF v_pa.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'player_not_found');
  END IF;

  IF auth.uid() IS NOT NULL AND v_pa.user_id IS DISTINCT FROM auth.uid() THEN
    RETURN json_build_object('success', false, 'error', 'forbidden');
  END IF;

  IF v_pa.referred_by_user_id IS NOT NULL THEN
    RETURN json_build_object('success', false, 'error', 'already_set');
  END IF;

  IF v_pa.created_at < now() - interval '14 days' THEN
    RETURN json_build_object('success', false, 'error', 'account_not_new');
  END IF;

  SELECT * INTO v_ref
  FROM public.player_accounts
  WHERE referral_code = v_code
  LIMIT 1;

  IF v_ref.id IS NULL OR v_ref.user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'invalid_code');
  END IF;

  IF v_ref.id = v_pa.id OR v_ref.user_id = v_pa.user_id THEN
    RETURN json_build_object('success', false, 'error', 'self_referral');
  END IF;

  IF v_ref.phone_number IS NOT NULL
     AND v_pa.phone_number IS NOT NULL
     AND regexp_replace(v_ref.phone_number, '[^0-9]', '', 'g')
       = regexp_replace(v_pa.phone_number, '[^0-9]', '', 'g') THEN
    RETURN json_build_object('success', false, 'error', 'same_phone');
  END IF;

  UPDATE public.player_accounts
  SET referred_by_user_id = v_ref.user_id, updated_at = now()
  WHERE id = v_pa.id
    AND referred_by_user_id IS NULL;

  RETURN json_build_object(
    'success', true,
    'referred_by_user_id', v_ref.user_id,
    'referrer_name', v_ref.name
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.try_pay_referral_reward(p_referred_player_account_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_friend public.player_accounts%ROWTYPE;
  v_referrer public.player_accounts%ROWTYPE;
  v_sync json;
  v_award json;
  v_club_id uuid;
  v_org_id uuid := '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid;
BEGIN
  SELECT * INTO v_friend FROM public.player_accounts WHERE id = p_referred_player_account_id;
  IF v_friend.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'friend_not_found');
  END IF;

  IF v_friend.referred_by_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'no_referrer');
  END IF;

  IF COALESCE(v_friend.referral_reward_paid, false) THEN
    RETURN json_build_object('success', false, 'error', 'already_paid');
  END IF;

  -- Bónus só para contas criadas depois do lançamento do programa (HUB-199)
  IF v_friend.created_at < '2026-12-15 00:00:00+00'::timestamptz THEN
    RETURN json_build_object('success', false, 'error', 'friend_account_not_new');
  END IF;

  SELECT * INTO v_referrer
  FROM public.player_accounts
  WHERE user_id = v_friend.referred_by_user_id
  LIMIT 1;

  IF v_referrer.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'referrer_not_found');
  END IF;

  IF v_referrer.id = v_friend.id OR v_referrer.user_id = v_friend.user_id THEN
    RETURN json_build_object('success', false, 'error', 'self_referral');
  END IF;
  IF v_referrer.phone_number IS NOT NULL
     AND v_friend.phone_number IS NOT NULL
     AND regexp_replace(v_referrer.phone_number, '[^0-9]', '', 'g')
       = regexp_replace(v_friend.phone_number, '[^0-9]', '', 'g') THEN
    RETURN json_build_object('success', false, 'error', 'same_phone');
  END IF;

  v_sync := public.sync_player_email_verified(v_friend.id);
  PERFORM public.sync_player_push_flags(v_friend.id);
  SELECT * INTO v_friend FROM public.player_accounts WHERE id = v_friend.id;

  IF NOT COALESCE(v_friend.email_verified, false) THEN
    RETURN json_build_object('success', false, 'error', 'friend_email_not_verified');
  END IF;
  IF NOT (COALESCE(v_friend.push_notifications_enabled, false) AND v_friend.push_token IS NOT NULL) THEN
    RETURN json_build_object('success', false, 'error', 'friend_push_not_active');
  END IF;

  IF NOT public.player_has_validated_first_match(v_friend.id) THEN
    RETURN json_build_object('success', false, 'error', 'friend_no_validated_match');
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.reward_transactions
    WHERE player_account_id = v_referrer.id
      AND action_type = 'referral_bonus'
      AND reference_id = v_friend.id
  ) THEN
    UPDATE public.player_accounts
    SET referral_reward_paid = true, updated_at = now()
    WHERE id = v_friend.id AND NOT referral_reward_paid;
    RETURN json_build_object('success', false, 'error', 'already_paid');
  END IF;

  v_club_id := COALESCE(v_referrer.favorite_club_id, '760d8534-0062-48b3-92fc-2421d650260d'::uuid);

  v_award := public.award_reward_points(
    v_referrer.id,
    v_club_id,
    'referral_bonus',
    v_friend.id,
    'Bónus convite — amigo activou conta e jogou',
    v_org_id,
    NULL
  );

  IF COALESCE((v_award->>'success')::boolean, false) IS NOT TRUE THEN
    RETURN json_build_object(
      'success', false,
      'error', COALESCE(v_award->>'error', 'award_failed'),
      'award', v_award
    );
  END IF;

  UPDATE public.player_accounts
  SET referral_reward_paid = true, updated_at = now()
  WHERE id = v_friend.id;

  RETURN json_build_object(
    'success', true,
    'paid', true,
    'referrer_id', v_referrer.id,
    'friend_id', v_friend.id,
    'points', COALESCE((v_award->>'points_earned')::int, 75),
    'award', v_award
  );
END;
$function$;

-- Reversão do bónus indevido (André Surquin, conta de 2026-06-26, nunca foi convite novo).
-- Backup da linha no relatório. Nada tinha sido gasto (remaining_points = points).
DO $$
DECLARE
  v_tx public.reward_transactions%ROWTYPE;
BEGIN
  SELECT * INTO v_tx FROM public.reward_transactions
  WHERE id = '02891947-62ed-4618-bc76-97023017e511'
    AND action_type = 'referral_bonus'
    AND remaining_points = points;
  IF v_tx.id IS NOT NULL THEN
    DELETE FROM public.reward_transactions WHERE id = v_tx.id;
    PERFORM public.sync_player_reward_balance(v_tx.player_account_id, v_tx.club_id, v_tx.organizer_id);
    UPDATE public.player_accounts
    SET referred_by_user_id = NULL, referral_reward_paid = false, updated_at = now()
    WHERE id = v_tx.reference_id;
  END IF;
END $$;
