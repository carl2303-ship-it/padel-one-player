-- Catálogo global de prémios Padel1 (12 itens) + resgate de itens globais (club_id NULL)
-- Itens globais pertencem ao organizador Carlos (visíveis no Manager em modo organizador).
-- Resgate de item global: consome créditos válidos do jogador em qualquer clube (FIFO por validade).

-- 1) redeem_reward: suporta itens globais
CREATE OR REPLACE FUNCTION public.redeem_reward(p_catalog_item_id uuid, p_player_account_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_item RECORD;
  v_club_id UUID;
  v_redemption_id UUID;
  v_consume json;
  v_cutoff timestamptz := public.reward_credit_cutoff();
  v_available integer;
  v_left integer;
  v_take integer;
  v_row RECORD;
  v_first_club uuid;
  v_clubs uuid[] := ARRAY[]::uuid[];
  v_orgs uuid[] := ARRAY[]::uuid[];
  v_id uuid;
BEGIN
  SELECT * INTO v_item FROM reward_catalog WHERE id = p_catalog_item_id AND is_active = TRUE;

  IF v_item.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Recompensa não encontrada ou inativa');
  END IF;

  IF v_item.stock IS NOT NULL AND v_item.stock <= 0 THEN
    RETURN json_build_object('success', false, 'error', 'Esta recompensa está esgotada');
  END IF;

  v_club_id := v_item.club_id;

  IF v_club_id IS NOT NULL THEN
    INSERT INTO reward_redemptions (catalog_item_id, player_account_id, club_id, points_spent, status)
    VALUES (p_catalog_item_id, p_player_account_id, v_club_id, v_item.cost_points, 'pending')
    RETURNING id INTO v_redemption_id;

    v_consume := public.consume_reward_points(
      p_player_account_id,
      v_item.cost_points,
      v_club_id,
      NULL,
      'redeem',
      'Resgatou: ' || v_item.title,
      v_redemption_id
    );

    IF NOT COALESCE((v_consume->>'success')::boolean, false) THEN
      DELETE FROM reward_redemptions WHERE id = v_redemption_id;
      RETURN v_consume;
    END IF;
  ELSE
    SELECT COALESCE(SUM(remaining_points), 0)::integer INTO v_available
    FROM public.reward_transactions
    WHERE player_account_id = p_player_account_id
      AND points > 0
      AND remaining_points > 0
      AND created_at >= v_cutoff
      AND (expires_at IS NULL OR expires_at > now());

    IF v_available < v_item.cost_points THEN
      RETURN json_build_object(
        'success', false,
        'error', 'Pontos insuficientes ou expirados. Tens ' || v_available || ', precisas de ' || v_item.cost_points
      );
    END IF;

    INSERT INTO reward_redemptions (catalog_item_id, player_account_id, club_id, organizer_id, points_spent, status)
    VALUES (p_catalog_item_id, p_player_account_id, NULL, v_item.organizer_id, v_item.cost_points, 'pending')
    RETURNING id INTO v_redemption_id;

    v_left := v_item.cost_points;
    FOR v_row IN
      SELECT id, remaining_points, club_id, organizer_id
      FROM public.reward_transactions
      WHERE player_account_id = p_player_account_id
        AND points > 0
        AND remaining_points > 0
        AND created_at >= v_cutoff
        AND (expires_at IS NULL OR expires_at > now())
      ORDER BY expires_at ASC NULLS LAST, created_at ASC
      FOR UPDATE
    LOOP
      EXIT WHEN v_left <= 0;
      v_take := LEAST(v_row.remaining_points, v_left);
      UPDATE public.reward_transactions SET remaining_points = remaining_points - v_take WHERE id = v_row.id;
      v_left := v_left - v_take;
      IF v_first_club IS NULL THEN v_first_club := v_row.club_id; END IF;
      IF v_row.club_id IS NOT NULL THEN
        v_clubs := array_append(v_clubs, v_row.club_id);
      ELSIF v_row.organizer_id IS NOT NULL THEN
        v_orgs := array_append(v_orgs, v_row.organizer_id);
      END IF;
    END LOOP;

    INSERT INTO public.reward_transactions (
      player_account_id, club_id, organizer_id, action_type, points,
      description, reference_id, expires_at, remaining_points
    ) VALUES (
      p_player_account_id, v_first_club, v_item.organizer_id, 'redeem', -v_item.cost_points,
      'Resgatou: ' || v_item.title, v_redemption_id, NULL, 0
    );

    FOR v_id IN SELECT DISTINCT unnest(v_clubs) LOOP
      PERFORM public.sync_player_reward_balance(p_player_account_id, v_id, NULL);
    END LOOP;
    FOR v_id IN SELECT DISTINCT unnest(v_orgs) LOOP
      PERFORM public.sync_player_reward_balance(p_player_account_id, NULL, v_id);
    END LOOP;

    SELECT COALESCE(SUM(remaining_points), 0)::integer INTO v_available
    FROM public.reward_transactions
    WHERE player_account_id = p_player_account_id
      AND points > 0
      AND remaining_points > 0
      AND created_at >= v_cutoff
      AND (expires_at IS NULL OR expires_at > now());

    v_consume := json_build_object('success', true, 'remaining_points', v_available);
  END IF;

  IF v_item.stock IS NOT NULL THEN
    UPDATE reward_catalog SET stock = stock - 1, updated_at = now() WHERE id = p_catalog_item_id;
  END IF;

  RETURN json_build_object(
    'success', true,
    'redemption_id', v_redemption_id,
    'points_spent', v_item.cost_points,
    'remaining_points', (v_consume->>'remaining_points')::int,
    'item_title', v_item.title
  );
END;
$function$;

-- 2) Catálogo: remove item global antigo e itens globais anteriores; insere os 12 novos
DO $$
DECLARE
  v_org uuid := '2f3df003-1ab6-4a14-b756-08800d95419a';
BEGIN
  DELETE FROM public.reward_catalog WHERE club_id IS NULL AND organizer_id = v_org;

  INSERT INTO public.reward_catalog (club_id, organizer_id, title, description, cost_points, category, stock, is_active, sort_order)
  VALUES
    (NULL, v_org, '1 Overgrip valor 3€', NULL, 90, 'merchandise', NULL, TRUE, 1),
    (NULL, v_org, '1 Tubo Bolas Enebe, valor 4.90€', NULL, 150, 'merchandise', NULL, TRUE, 2),
    (NULL, v_org, 'Vale 5 € na store.padel1.app', NULL, 250, 'discount', NULL, TRUE, 3),
    (NULL, v_org, 'Vale 10€ na store.padel1.app', NULL, 350, 'discount', NULL, TRUE, 4),
    (NULL, v_org, 'Protetor Carbono 3K Padel1 valor 15€', NULL, 450, 'merchandise', NULL, TRUE, 5),
    (NULL, v_org, 'Inscrição Gratuita num Torneio Padel1, valor 20€', NULL, 550, 'discount', NULL, TRUE, 6),
    (NULL, v_org, 'Ebook: PADEL IQ PRO: O SISTEMA TÁTICO DEFINITIVO Valor 39€', NULL, 650, 'other', NULL, TRUE, 7),
    (NULL, v_org, 'Experiência Parceiro Jantar ou Atividade Algarve, Valor 60€', NULL, 850, 'experience', NULL, TRUE, 8),
    (NULL, v_org, 'Ultimate Game Kit — Proteção Carbono 3K + Aderência 4on + Energia & Hidratação 4Endurance Valor 79€', NULL, 950, 'merchandise', NULL, TRUE, 9),
    (NULL, v_org, 'Jantar Restaurante Parceiro para 2 valor 100€', NULL, 1200, 'experience', NULL, TRUE, 10),
    (NULL, v_org, 'Passe Trimestral VIP Padel1 Tour (Todas as etapas de 1 trimestre grátis) Valor 200€', NULL, 1500, 'experience', NULL, TRUE, 11),
    (NULL, v_org, '✈️ Estágio Padel SportsEvents.app Valor 500€', NULL, 4000, 'experience', NULL, TRUE, 12);
END $$;
