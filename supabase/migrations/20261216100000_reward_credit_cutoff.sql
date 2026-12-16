-- Créditos/pontos: só contam os atribuídos desde o cutoff (início do mês civil de Dez 2026).
-- Política: cutoff fixo (não rola todos os meses). Mudar para mensal:
--   UPDATE gamification_config SET value = '{"mode":"calendar_month"}'::jsonb WHERE key = 'credit_cutoff';
-- Validade 12 meses mantém-se (expires_at); o cutoff é um filtro adicional por created_at.

INSERT INTO public.gamification_config (key, value) VALUES
  ('credit_cutoff', '{"mode":"fixed","from":"2026-12-01T00:00:00+00:00"}'::jsonb)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.reward_credit_cutoff() RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(
    (
      SELECT CASE
        WHEN value->>'mode' = 'calendar_month'
          THEN date_trunc('month', now() AT TIME ZONE 'Europe/Lisbon') AT TIME ZONE 'Europe/Lisbon'
        WHEN value->>'mode' = 'none' THEN '-infinity'::timestamptz
        ELSE (value->>'from')::timestamptz
      END
      FROM public.gamification_config WHERE key = 'credit_cutoff'
    ),
    '-infinity'::timestamptz
  );
$$;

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
    AND created_at >= public.reward_credit_cutoff()
    AND (expires_at IS NULL OR expires_at > now())
    AND (
      (p_club_id IS NOT NULL AND club_id = p_club_id)
      OR (p_organizer_id IS NOT NULL AND organizer_id = p_organizer_id)
    );
$$;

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
  v_cutoff timestamptz := public.reward_credit_cutoff();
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
      AND created_at >= v_cutoff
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

SELECT public.recalc_all_reward_balances();
