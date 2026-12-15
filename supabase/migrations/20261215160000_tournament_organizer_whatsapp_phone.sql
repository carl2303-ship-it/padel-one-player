-- HUB-194: telefone do organizador para WhatsApp (fora de nível na Player app)
UPDATE public.organizers
SET phone = '+351969365059',
    updated_at = now()
WHERE email = 'carl2303@gmail.com'
  AND (phone IS NULL OR btrim(phone) = '');

CREATE OR REPLACE FUNCTION public.get_tournament_organizer_phone(p_tournament_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NULLIF(btrim(o.phone), '')
  FROM public.tournaments t
  JOIN public.organizers o ON o.user_id = t.user_id
  WHERE t.id = p_tournament_id
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_tournament_organizer_phone(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_tournament_organizer_phone(uuid) TO anon, authenticated;

COMMENT ON FUNCTION public.get_tournament_organizer_phone(uuid) IS
  'Phone do organizador do torneio (SECURITY DEFINER) para CTA WhatsApp fora de nível na Player app.';
