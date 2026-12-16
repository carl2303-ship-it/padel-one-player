-- pgcrypto vive no schema "extensions"; funções SECURITY DEFINER com search_path=public
-- não encontravam gen_random_bytes(integer) e a inscrição (trigger de referral) falhava.
-- gen_random_uuid() é nativo (pg_catalog), sem dependência de extensão.
CREATE OR REPLACE FUNCTION public.generate_referral_code()
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE
  v_code text;
  v_tries int := 0;
BEGIN
  LOOP
    v_tries := v_tries + 1;
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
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
$function$;
