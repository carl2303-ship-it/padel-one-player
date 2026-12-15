-- Login directo por telemóvel: flag + rate-limit
-- player_accounts.phone_number = identidade (NÃO profiles.phone)

ALTER TABLE public.player_accounts
  ADD COLUMN IF NOT EXISTS has_custom_password boolean NOT NULL DEFAULT true;

COMMENT ON COLUMN public.player_accounts.has_custom_password IS
  'true = exige PIN/password no login; false = login directo por telemóvel (password por defeito Player+4dígitos!)';

-- Contas claramente criadas com password de plataforma (torneio / placeholder)
UPDATE public.player_accounts
SET has_custom_password = false
WHERE has_custom_password = true
  AND (
    email ILIKE '%@boostpadel.app'
    OR email ILIKE '%@temp.player.com'
  );

CREATE TABLE IF NOT EXISTS public.phone_direct_login_attempts (
  id bigserial PRIMARY KEY,
  phone_key text NOT NULL,
  ip text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS phone_direct_login_attempts_phone_created_idx
  ON public.phone_direct_login_attempts (phone_key, created_at DESC);

CREATE INDEX IF NOT EXISTS phone_direct_login_attempts_ip_created_idx
  ON public.phone_direct_login_attempts (ip, created_at DESC);

ALTER TABLE public.phone_direct_login_attempts ENABLE ROW LEVEL SECURITY;

-- Só service role (Edge) escreve/lê; sem policies para anon/authenticated
