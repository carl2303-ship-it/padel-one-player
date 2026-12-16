-- Saldo por clube não pode somar txs do organizador de outros clubes (dupla contagem em total_reward_points).
-- Caso real: Carlos 785 vs 725 válidos (Padel Blu 60 contado no row APC e no row Padel Blu).
CREATE OR REPLACE FUNCTION public.sync_player_reward_balance(
  p_player_account_id uuid,
  p_club_id uuid DEFAULT NULL,
  p_organizer_id uuid DEFAULT NULL
) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_total integer;
  v_tier text;
BEGIN
  v_total := public.reward_available_points(
    p_player_account_id,
    p_club_id,
    CASE WHEN p_club_id IS NULL THEN p_organizer_id ELSE NULL END
  );
  v_tier := public.reward_tier_for_points(v_total);

  IF p_club_id IS NOT NULL THEN
    UPDATE public.player_rewards
    SET total_points = v_total, tier = v_tier, updated_at = now()
    WHERE player_account_id = p_player_account_id AND club_id = p_club_id;
    IF NOT FOUND THEN
      INSERT INTO public.player_rewards (player_account_id, club_id, total_points, tier, updated_at)
      VALUES (p_player_account_id, p_club_id, v_total, v_tier, now());
    END IF;
  ELSIF p_organizer_id IS NOT NULL THEN
    UPDATE public.player_rewards
    SET total_points = v_total, tier = v_tier, updated_at = now()
    WHERE player_account_id = p_player_account_id AND organizer_id = p_organizer_id;
    IF NOT FOUND THEN
      INSERT INTO public.player_rewards (player_account_id, organizer_id, total_points, tier, updated_at)
      VALUES (p_player_account_id, p_organizer_id, v_total, v_tier, now());
    END IF;
  END IF;

  UPDATE public.player_accounts pa
  SET total_reward_points = COALESCE((
    SELECT SUM(pr.total_points) FROM public.player_rewards pr
    WHERE pr.player_account_id = p_player_account_id
  ), 0)
  WHERE pa.id = p_player_account_id;

  RETURN v_total;
END;
$function$;

SELECT public.sync_player_reward_balance('fb238544-a99c-4199-9a04-dfa22868e084', '760d8534-0062-48b3-92fc-2421d650260d', NULL);
SELECT public.sync_player_reward_balance('fb238544-a99c-4199-9a04-dfa22868e084', '04f350dd-3f13-4271-b36a-df286d2a32e6', NULL);
