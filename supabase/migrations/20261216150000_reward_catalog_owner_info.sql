-- Player Rewards: mostrar a quem pertence cada item do catálogo (clube ou organizador).
-- `organizers` tem RLS "own record" (contém email/telefone), por isso o Player não pode ler nome/logo
-- directamente. Esta função devolve APENAS nome público + logo, e só de organizadores com itens no catálogo.
-- Projecto Padel1: rqiwnxcexsccguruiteq. Aditivo e idempotente; não altera dados, níveis nem rankings.

CREATE OR REPLACE FUNCTION public.get_reward_catalog_owners(p_organizer_ids uuid[])
RETURNS TABLE (organizer_id uuid, name text, logo_url text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    ids.organizer_id,
    COALESCE(NULLIF(btrim(o.club_name), ''), NULLIF(btrim(o.name), '')) AS name,
    uls.logo_url
  FROM (
    SELECT DISTINCT rc.organizer_id
    FROM public.reward_catalog rc
    WHERE rc.organizer_id = ANY (p_organizer_ids)
  ) ids
  LEFT JOIN public.organizers o ON o.user_id = ids.organizer_id
  LEFT JOIN public.user_logo_settings uls ON uls.user_id = ids.organizer_id;
$$;

REVOKE ALL ON FUNCTION public.get_reward_catalog_owners(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_reward_catalog_owners(uuid[]) TO anon, authenticated;
