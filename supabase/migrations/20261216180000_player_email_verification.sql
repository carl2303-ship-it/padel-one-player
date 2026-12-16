-- Verificação de email real (contacto) para Welcome Pack / Top 10 do Mês.
-- Telefone continua a ser a identidade; o email só é gravado depois de o jogador clicar no link enviado.
-- Projecto Padel1: rqiwnxcexsccguruiteq. Idempotente.

CREATE TABLE IF NOT EXISTS public.player_email_verification_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_account_id uuid NOT NULL REFERENCES public.player_accounts(id) ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS player_email_verification_log_pa_created_idx
  ON public.player_email_verification_log (player_account_id, created_at DESC);

ALTER TABLE public.player_email_verification_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.player_email_verification_log FROM anon, authenticated;

-- Só a Edge Function (service_role) precisa de saber se um email já pertence a outro utilizador Auth.
CREATE OR REPLACE FUNCTION public.auth_user_id_by_email(p_email text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
  SELECT u.id FROM auth.users u WHERE lower(u.email) = lower(trim(p_email)) LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.auth_user_id_by_email(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_user_id_by_email(text) TO service_role;
