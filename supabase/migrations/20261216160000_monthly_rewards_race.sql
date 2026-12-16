-- Concurso Mensal (monthly_rewards_race): classificação PARALELA ao saldo da carteira.
-- Não altera reward_transactions, player_rewards, player_accounts.total_reward_points nem ratings/níveis.
--
-- Pontos do mês  = SUM(reward_transactions.points) com points > 0, created_at dentro do mês civil (Europe/Lisbon),
--                  excluindo action_type 'redeem' (débito) e 'redeem_refund' (devolução, não é mérito).
-- Jogo aberto concluído no mês = open_games.status='completed' + open_game_results.status='confirmed'
--                  + jogador em open_game_players.status='confirmed'; mês = open_game_results.confirmed_at (Lisbon).
-- Elegível (pódio) = email_verified AND push activo (push_notifications_enabled AND push_token não vazio)
--                  AND jogos concluídos no mês >= min_games (gamification_config 'monthly_race', default 3).
-- Ordenação      = pontos DESC, último crédito do mês ASC (quem chegou primeiro), id.
-- Sem auto-promoção: o Top 10 mostra-se por pontos; elegibilidade é só badge. `eligible_rank` (posição entre
-- elegíveis) é devolvido para o fecho/prémios, mas a UI não promove ninguém.

INSERT INTO public.gamification_config (key, value) VALUES
  ('monthly_race', '{"min_games":3,"top_n":10}'::jsonb)
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.monthly_rewards_race_prizes (
  rank smallint PRIMARY KEY CHECK (rank BETWEEN 1 AND 3),
  emoji text,
  label_pt text,
  label_en text,
  label_es text,
  label_fr text,
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.monthly_rewards_race_prizes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "monthly_rewards_race_prizes_read" ON public.monthly_rewards_race_prizes;
CREATE POLICY "monthly_rewards_race_prizes_read"
  ON public.monthly_rewards_race_prizes FOR SELECT
  TO anon, authenticated
  USING (true);

REVOKE INSERT, UPDATE, DELETE ON public.monthly_rewards_race_prizes FROM anon, authenticated;

-- Prémios por definir (label NULL → a app mostra "Prémio a anunciar"). Editar com SQL, ex.:
--   UPDATE public.monthly_rewards_race_prizes SET
--     label_pt = 'Voucher 50€', label_en = '€50 voucher', label_es = 'Vale de 50 €', label_fr = 'Bon de 50 €',
--     updated_at = now()
--   WHERE rank = 1;
INSERT INTO public.monthly_rewards_race_prizes (rank, emoji) VALUES
  (1, '🥇'), (2, '🥈'), (3, '🥉')
ON CONFLICT (rank) DO NOTHING;

-- Helper interno (não exposto a clientes): classificação completa do mês.
CREATE OR REPLACE FUNCTION public.monthly_rewards_race_ranked(
  p_start timestamptz,
  p_end timestamptz,
  p_min_games integer
)
RETURNS TABLE (
  player_account_id uuid,
  name text,
  avatar_url text,
  points integer,
  games integer,
  email_verified boolean,
  push_ok boolean,
  eligible boolean,
  rank integer,
  eligible_rank integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
      COALESCE(pa.email_verified, false) AS email_verified,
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
$$;

REVOKE ALL ON FUNCTION public.monthly_rewards_race_ranked(timestamptz, timestamptz, integer) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.monthly_rewards_race(p_month date DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
        COALESCE(rk.email_verified, COALESCE(pa.email_verified, false)) AS email_verified,
        COALESCE(rk.push_ok, (COALESCE(pa.push_notifications_enabled, false)
          AND pa.push_token IS NOT NULL AND length(trim(pa.push_token)) > 0)) AS push_ok,
        GREATEST(v_min_games - COALESCE(rk.games, g.games, 0), 0) AS games_missing,
        COALESCE(rk.eligible, (
          COALESCE(pa.email_verified, false)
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
$$;

REVOKE ALL ON FUNCTION public.monthly_rewards_race(date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.monthly_rewards_race(date) TO authenticated;
