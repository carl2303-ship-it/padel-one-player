-- HUB-199: Welcome Pack (+100) + Convite Triplo / referral_bonus (+75)
-- Projecto Padel1: rqiwnxcexsccguruiteq
-- Idempotente (IF NOT EXISTS / OR REPLACE / ON CONFLICT).
-- Créditos: expires_at 12 meses via award_reward_points (HUB-198).

-- =============================================================================
-- 0) Remover overload antigo de award_reward_points (sem expires_at)
-- =============================================================================
DROP FUNCTION IF EXISTS public.award_reward_points(uuid, uuid, text, uuid, text, uuid);

-- =============================================================================
-- 1) Extensão action_type (regras + ledger)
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
    'welcome_pack'::text,
    'referral_bonus'::text,
    'redeem'::text,
    'honor_bet_lock'::text,
    'honor_bet_refund'::text,
    'expiry_adjust'::text
  ])
);

-- =============================================================================
-- 2) Colunas player_accounts
-- =============================================================================
ALTER TABLE public.player_accounts
  ADD COLUMN IF NOT EXISTS welcome_pack_claimed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS referral_code text,
  ADD COLUMN IF NOT EXISTS referred_by_user_id uuid,
  ADD COLUMN IF NOT EXISTS referral_reward_paid boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS push_notifications_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS push_token text,
  ADD COLUMN IF NOT EXISTS email_verified boolean NOT NULL DEFAULT false;

CREATE UNIQUE INDEX IF NOT EXISTS player_accounts_referral_code_uidx
  ON public.player_accounts (referral_code)
  WHERE referral_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS player_accounts_referred_by_idx
  ON public.player_accounts (referred_by_user_id)
  WHERE referred_by_user_id IS NOT NULL;

-- =============================================================================
-- 3) Helpers
-- =============================================================================
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_code text;
  v_tries int := 0;
BEGIN
  LOOP
    v_tries := v_tries + 1;
    v_code := upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8));
    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM public.player_accounts WHERE referral_code = v_code
    );
    IF v_tries > 20 THEN
      v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
      EXIT;
    END IF;
  END LOOP;
  RETURN v_code;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_real_player_email(p_email text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_email text;
  v_domain text;
BEGIN
  v_email := lower(trim(COALESCE(p_email, '')));
  IF v_email = '' OR position('@' IN v_email) < 2 THEN
    RETURN false;
  END IF;
  v_domain := split_part(v_email, '@', 2);
  IF v_domain IN (
    'temp.player.com',
    'example.com',
    'example.org',
    'test.com',
    'localhost',
    'mailinator.com',
    'guerrillamail.com',
    '10minutemail.com',
    'padel1.temp',
    'invalid.local'
  ) THEN
    RETURN false;
  END IF;
  IF v_domain LIKE 'temp.%' OR v_domain LIKE '%.test' OR v_domain LIKE '%.invalid' THEN
    RETURN false;
  END IF;
  -- Emails sintéticos telefone@domínio
  IF split_part(v_email, '@', 1) ~ '^\+?[0-9]{8,15}$' THEN
    RETURN false;
  END IF;
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.player_has_validated_first_match(p_player_account_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    EXISTS (
      SELECT 1
      FROM public.open_game_results ogr
      JOIN public.open_game_players ogp ON ogp.game_id = ogr.game_id
      WHERE ogp.player_account_id = p_player_account_id
        AND ogp.status = 'confirmed'
        AND ogr.status = 'confirmed'
    )
    OR EXISTS (
      SELECT 1
      FROM public.players pl
      WHERE pl.player_account_id = p_player_account_id
    );
$$;

CREATE OR REPLACE FUNCTION public.ensure_player_referral_code(p_player_account_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_code text;
BEGIN
  SELECT referral_code INTO v_code
  FROM public.player_accounts
  WHERE id = p_player_account_id;

  IF v_code IS NOT NULL AND length(trim(v_code)) > 0 THEN
    RETURN v_code;
  END IF;

  v_code := public.generate_referral_code();
  UPDATE public.player_accounts
  SET referral_code = v_code, updated_at = now()
  WHERE id = p_player_account_id
    AND (referral_code IS NULL OR referral_code = '');

  SELECT referral_code INTO v_code
  FROM public.player_accounts
  WHERE id = p_player_account_id;

  RETURN v_code;
END;
$$;

-- Sincroniza email_verified a partir de auth.users (email real + confirmed)
CREATE OR REPLACE FUNCTION public.sync_player_email_verified(p_player_account_id uuid DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_pa public.player_accounts%ROWTYPE;
  v_auth_email text;
  v_confirmed timestamptz;
  v_ok boolean := false;
BEGIN
  IF p_player_account_id IS NULL THEN
    -- Sem id explícito: só o próprio utilizador autenticado
    IF auth.uid() IS NULL THEN
      RETURN json_build_object('success', false, 'error', 'not_authenticated');
    END IF;
    SELECT * INTO v_pa FROM public.player_accounts WHERE user_id = auth.uid() LIMIT 1;
  ELSE
    -- Id explícito: permitido a triggers/RPCs SECURITY DEFINER (ex. referral do amigo)
    SELECT * INTO v_pa FROM public.player_accounts WHERE id = p_player_account_id LIMIT 1;
  END IF;

  IF v_pa.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'player_not_found');
  END IF;

  SELECT u.email, u.email_confirmed_at
  INTO v_auth_email, v_confirmed
  FROM auth.users u
  WHERE u.id = v_pa.user_id;

  v_ok := (
    v_confirmed IS NOT NULL
    AND public.is_real_player_email(COALESCE(NULLIF(trim(v_pa.email), ''), v_auth_email))
  );

  UPDATE public.player_accounts
  SET email_verified = v_ok, updated_at = now()
  WHERE id = v_pa.id;

  RETURN json_build_object(
    'success', true,
    'email_verified', v_ok,
    'player_account_id', v_pa.id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_player_push_flags(p_player_account_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_endpoint text;
BEGIN
  SELECT ps.endpoint INTO v_endpoint
  FROM public.push_subscriptions ps
  WHERE ps.player_account_id = p_player_account_id
  ORDER BY ps.updated_at DESC NULLS LAST, ps.created_at DESC NULLS LAST
  LIMIT 1;

  IF v_endpoint IS NOT NULL THEN
    UPDATE public.player_accounts
    SET
      push_notifications_enabled = true,
      push_token = left(v_endpoint, 500),
      updated_at = now()
    WHERE id = p_player_account_id;
  ELSE
    UPDATE public.player_accounts
    SET
      push_notifications_enabled = false,
      push_token = NULL,
      updated_at = now()
    WHERE id = p_player_account_id;
  END IF;
END;
$$;

-- =============================================================================
-- 4) Welcome Pack claim (+100, 1x)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.try_claim_welcome_pack(p_player_account_id uuid DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_pa public.player_accounts%ROWTYPE;
  v_sync json;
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

  -- Utilizador autenticado só pode reclamar o próprio pack; triggers (SECURITY DEFINER) OK
  IF auth.uid() IS NOT NULL AND v_pa.user_id IS DISTINCT FROM auth.uid() THEN
    RETURN json_build_object('success', false, 'error', 'forbidden');
  END IF;

  IF v_pa.welcome_pack_claimed THEN
    RETURN json_build_object('success', false, 'error', 'already_claimed', 'claimed', true);
  END IF;

  -- Sync flags
  v_sync := public.sync_player_email_verified(v_pa.id);
  PERFORM public.sync_player_push_flags(v_pa.id);

  SELECT * INTO v_pa FROM public.player_accounts WHERE id = v_pa.id;

  IF NOT COALESCE(v_pa.email_verified, false) THEN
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

  -- Idempotência extra via ledger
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

  v_club_id := v_pa.favorite_club_id;
  IF v_club_id IS NULL THEN
    v_club_id := '760d8534-0062-48b3-92fc-2421d650260d'::uuid;
  END IF;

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
$$;

-- =============================================================================
-- 5) Referral bonus (+75 ao referrer, 1x por amigo)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.try_pay_referral_reward(p_referred_player_account_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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

  SELECT * INTO v_referrer
  FROM public.player_accounts
  WHERE user_id = v_friend.referred_by_user_id
  LIMIT 1;

  IF v_referrer.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'referrer_not_found');
  END IF;

  -- Anti auto-referral / mesmo telefone
  IF v_referrer.id = v_friend.id OR v_referrer.user_id = v_friend.user_id THEN
    RETURN json_build_object('success', false, 'error', 'self_referral');
  END IF;
  IF v_referrer.phone_number IS NOT NULL
     AND v_friend.phone_number IS NOT NULL
     AND regexp_replace(v_referrer.phone_number, '[^0-9]', '', 'g')
       = regexp_replace(v_friend.phone_number, '[^0-9]', '', 'g') THEN
    RETURN json_build_object('success', false, 'error', 'same_phone');
  END IF;

  -- Amigo: email real verificado + push activo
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

  -- Idempotência ledger (reference = amigo)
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
$$;

-- Avalia welcome (próprio) + referral (se este jogador for amigo referido)
CREATE OR REPLACE FUNCTION public.evaluate_welcome_and_referral(p_player_account_id uuid DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_id uuid;
  v_welcome json;
  v_referral json;
BEGIN
  IF p_player_account_id IS NULL THEN
    SELECT id INTO v_id FROM public.player_accounts WHERE user_id = auth.uid() LIMIT 1;
  ELSE
    v_id := p_player_account_id;
  END IF;

  IF v_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'player_not_found');
  END IF;

  v_welcome := public.try_claim_welcome_pack(v_id);
  v_referral := public.try_pay_referral_reward(v_id);

  RETURN json_build_object(
    'success', true,
    'player_account_id', v_id,
    'welcome', v_welcome,
    'referral', v_referral
  );
END;
$$;

-- Atribuir referred_by a partir de código (só se ainda vazio; anti auto/mesmo tel)
CREATE OR REPLACE FUNCTION public.apply_referral_code(p_code text, p_player_account_id uuid DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
$$;

-- Lista de convidados do jogador actual (para UI Rewards/Convites)
CREATE OR REPLACE FUNCTION public.list_my_referrals()
RETURNS TABLE (
  friend_id uuid,
  friend_name text,
  friend_avatar text,
  created_at timestamptz,
  email_verified boolean,
  push_ok boolean,
  has_first_match boolean,
  reward_paid boolean,
  status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    pa.id,
    pa.name,
    pa.avatar_url,
    pa.created_at,
    COALESCE(pa.email_verified, false),
    (COALESCE(pa.push_notifications_enabled, false) AND pa.push_token IS NOT NULL),
    public.player_has_validated_first_match(pa.id),
    COALESCE(pa.referral_reward_paid, false),
    CASE
      WHEN COALESCE(pa.referral_reward_paid, false) THEN 'paid'
      WHEN COALESCE(pa.email_verified, false)
        AND COALESCE(pa.push_notifications_enabled, false)
        AND pa.push_token IS NOT NULL
        AND public.player_has_validated_first_match(pa.id)
        THEN 'ready'
      ELSE 'pending'
    END
  FROM public.player_accounts pa
  WHERE pa.referred_by_user_id = v_uid
  ORDER BY pa.created_at DESC;
END;
$$;

-- =============================================================================
-- 6) Triggers: push / open game / tournament → evaluate
-- =============================================================================
CREATE OR REPLACE FUNCTION public.trg_push_subscriptions_sync_welcome()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_pa_id uuid;
BEGIN
  v_pa_id := COALESCE(NEW.player_account_id, OLD.player_account_id);
  IF v_pa_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;
  PERFORM public.sync_player_push_flags(v_pa_id);
  PERFORM public.try_claim_welcome_pack(v_pa_id);
  PERFORM public.try_pay_referral_reward(v_pa_id);
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_push_subscriptions_sync_welcome ON public.push_subscriptions;
CREATE TRIGGER trg_push_subscriptions_sync_welcome
  AFTER INSERT OR UPDATE OR DELETE ON public.push_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_push_subscriptions_sync_welcome();

CREATE OR REPLACE FUNCTION public.trg_open_game_result_referral()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  r RECORD;
BEGIN
  IF NEW.status IS DISTINCT FROM 'confirmed' THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'confirmed' THEN
    RETURN NEW;
  END IF;

  FOR r IN
    SELECT DISTINCT ogp.player_account_id AS pa_id
    FROM public.open_game_players ogp
    WHERE ogp.game_id = NEW.game_id
      AND ogp.status = 'confirmed'
      AND ogp.player_account_id IS NOT NULL
  LOOP
    PERFORM public.try_pay_referral_reward(r.pa_id);
  END LOOP;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_open_game_result_referral ON public.open_game_results;
CREATE TRIGGER trg_open_game_result_referral
  AFTER INSERT OR UPDATE OF status ON public.open_game_results
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_open_game_result_referral();

CREATE OR REPLACE FUNCTION public.trg_players_referral()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.player_account_id IS NOT NULL THEN
    PERFORM public.try_pay_referral_reward(NEW.player_account_id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_players_referral ON public.players;
CREATE TRIGGER trg_players_referral
  AFTER INSERT OR UPDATE OF player_account_id ON public.players
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_players_referral();

-- Auto referral_code em novos player_accounts
CREATE OR REPLACE FUNCTION public.trg_player_accounts_referral_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.referral_code IS NULL OR length(trim(NEW.referral_code)) = 0 THEN
    NEW.referral_code := public.generate_referral_code();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_player_accounts_referral_code ON public.player_accounts;
CREATE TRIGGER trg_player_accounts_referral_code
  BEFORE INSERT ON public.player_accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_player_accounts_referral_code();

-- =============================================================================
-- 7) Seed reward_rules activas (Carlos org + APC)
-- =============================================================================
INSERT INTO public.reward_rules (club_id, organizer_id, action_type, points, description, is_active)
SELECT
  '760d8534-0062-48b3-92fc-2421d650260d'::uuid,
  NULL,
  'welcome_pack',
  100,
  'Welcome Pack: verifica o email e activa notificações push',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.reward_rules
  WHERE action_type = 'welcome_pack'
    AND club_id = '760d8534-0062-48b3-92fc-2421d650260d'
);

INSERT INTO public.reward_rules (club_id, organizer_id, action_type, points, description, is_active)
SELECT
  NULL,
  '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid,
  'welcome_pack',
  100,
  'Welcome Pack: verifica o email e activa notificações push',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.reward_rules
  WHERE action_type = 'welcome_pack'
    AND organizer_id = '2f3df003-1ab6-4a14-b756-08800d95419a'
);

INSERT INTO public.reward_rules (club_id, organizer_id, action_type, points, description, is_active)
SELECT
  '760d8534-0062-48b3-92fc-2421d650260d'::uuid,
  NULL,
  'referral_bonus',
  75,
  'Convite: amigo verifica email+push e joga o 1.º jogo validado',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.reward_rules
  WHERE action_type = 'referral_bonus'
    AND club_id = '760d8534-0062-48b3-92fc-2421d650260d'
);

INSERT INTO public.reward_rules (club_id, organizer_id, action_type, points, description, is_active)
SELECT
  NULL,
  '2f3df003-1ab6-4a14-b756-08800d95419a'::uuid,
  'referral_bonus',
  75,
  'Convite: amigo verifica email+push e joga o 1.º jogo validado',
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.reward_rules
  WHERE action_type = 'referral_bonus'
    AND organizer_id = '2f3df003-1ab6-4a14-b756-08800d95419a'
);

UPDATE public.reward_rules
SET is_active = true,
    points = CASE action_type WHEN 'welcome_pack' THEN 100 WHEN 'referral_bonus' THEN 75 ELSE points END,
    description = CASE action_type
      WHEN 'welcome_pack' THEN 'Welcome Pack: verifica o email e activa notificações push'
      WHEN 'referral_bonus' THEN 'Convite: amigo verifica email+push e joga o 1.º jogo validado'
      ELSE description
    END,
    updated_at = now()
WHERE action_type IN ('welcome_pack', 'referral_bonus');

-- =============================================================================
-- 8) Backfill referral_code + push flags existentes
-- =============================================================================
UPDATE public.player_accounts pa
SET referral_code = public.generate_referral_code()
WHERE referral_code IS NULL OR referral_code = '';

UPDATE public.player_accounts pa
SET
  push_notifications_enabled = true,
  push_token = left(sub.endpoint, 500),
  updated_at = now()
FROM (
  SELECT DISTINCT ON (player_account_id)
    player_account_id,
    endpoint
  FROM public.push_subscriptions
  WHERE player_account_id IS NOT NULL
  ORDER BY player_account_id, updated_at DESC NULLS LAST, created_at DESC NULLS LAST
) sub
WHERE pa.id = sub.player_account_id
  AND (
    NOT COALESCE(pa.push_notifications_enabled, false)
    OR pa.push_token IS NULL
  );

-- Backfill email_verified (real + confirmed)
UPDATE public.player_accounts pa
SET email_verified = true, updated_at = now()
FROM auth.users u
WHERE u.id = pa.user_id
  AND u.email_confirmed_at IS NOT NULL
  AND public.is_real_player_email(COALESCE(NULLIF(trim(pa.email), ''), u.email))
  AND NOT COALESCE(pa.email_verified, false);

-- Grants
GRANT EXECUTE ON FUNCTION public.sync_player_email_verified(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.try_claim_welcome_pack(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.evaluate_welcome_and_referral(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.apply_referral_code(text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_my_referrals() TO authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_player_referral_code(uuid) TO authenticated;
