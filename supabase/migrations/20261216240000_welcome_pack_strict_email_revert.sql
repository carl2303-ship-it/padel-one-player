-- Welcome Pack indevido (Carlos, 2026-12-16): creditado automaticamente por trigger em push_subscriptions
-- (qualquer insert/update) com email "verificado" lax (auth confirmado na criação). Passa a exigir clique no link.
-- Reverte os welcome_pack de contas sem email_link_verified_at (todos sem consumo: remaining_points = points).

CREATE TABLE IF NOT EXISTS public.reward_tx_reversal_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reversed_at timestamptz NOT NULL DEFAULT now(),
  reason text NOT NULL,
  tx jsonb NOT NULL
);
ALTER TABLE public.reward_tx_reversal_log ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.try_claim_welcome_pack(p_player_account_id uuid DEFAULT NULL::uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_pa public.player_accounts%ROWTYPE;
  v_award json;
  v_club_id uuid;
  v_org_id uuid := '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid;
BEGIN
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

  IF v_pa.welcome_pack_claimed THEN
    RETURN json_build_object('success', false, 'error', 'already_claimed', 'claimed', true);
  END IF;

  PERFORM public.sync_player_push_flags(v_pa.id);
  SELECT * INTO v_pa FROM public.player_accounts WHERE id = v_pa.id;

  -- Email só conta se o jogador clicou no link de verificação (email_link_verified_at)
  IF v_pa.email_link_verified_at IS NULL THEN
    RETURN json_build_object(
      'success', false,
      'error', 'email_not_verified',
      'email_verified', false,
      'push_ok', (COALESCE(v_pa.push_notifications_enabled, false) AND v_pa.push_token IS NOT NULL)
    );
  END IF;

  IF NOT (COALESCE(v_pa.push_notifications_enabled, false) AND v_pa.push_token IS NOT NULL AND length(trim(v_pa.push_token)) > 0) THEN
    RETURN json_build_object(
      'success', false,
      'error', 'push_not_active',
      'email_verified', true,
      'push_ok', false
    );
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.reward_transactions
    WHERE player_account_id = v_pa.id
      AND action_type = 'welcome_pack'
      AND reference_id = v_pa.id
  ) THEN
    UPDATE public.player_accounts
    SET welcome_pack_claimed = true, updated_at = now()
    WHERE id = v_pa.id AND NOT welcome_pack_claimed;
    RETURN json_build_object('success', false, 'error', 'already_claimed', 'claimed', true);
  END IF;

  v_club_id := COALESCE(v_pa.favorite_club_id, '760d8534-0062-48b3-92fc-2421d650260d'::uuid);

  v_award := public.award_reward_points(
    v_pa.id,
    v_club_id,
    'welcome_pack',
    v_pa.id,
    'Welcome Pack — email verificado + notificações activas',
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
  SET welcome_pack_claimed = true, updated_at = now()
  WHERE id = v_pa.id;

  RETURN json_build_object(
    'success', true,
    'claimed', true,
    'points', COALESCE((v_award->>'points_earned')::int, 100),
    'award', v_award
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

  PERFORM public.sync_player_push_flags(v_friend.id);
  SELECT * INTO v_friend FROM public.player_accounts WHERE id = v_friend.id;

  IF v_friend.email_link_verified_at IS NULL THEN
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


DO $$
DECLARE
  v_tx public.reward_transactions%ROWTYPE;
BEGIN
  FOR v_tx IN
    SELECT rt.* FROM public.reward_transactions rt
    JOIN public.player_accounts pa ON pa.id = rt.player_account_id
    WHERE rt.action_type = 'welcome_pack'
      AND pa.email_link_verified_at IS NULL
      AND rt.remaining_points = rt.points
  LOOP
    INSERT INTO public.reward_tx_reversal_log (reason, tx)
    VALUES ('welcome_pack sem email verificado por link (HUB-199)', to_jsonb(v_tx));
    DELETE FROM public.reward_transactions WHERE id = v_tx.id;
    PERFORM public.sync_player_reward_balance(v_tx.player_account_id, v_tx.club_id, NULL);
    UPDATE public.player_accounts
    SET welcome_pack_claimed = false, updated_at = now()
    WHERE id = v_tx.player_account_id;
  END LOOP;
END $$;
