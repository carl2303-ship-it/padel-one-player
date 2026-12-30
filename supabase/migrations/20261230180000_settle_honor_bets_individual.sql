-- Apostas de honra individuais.
-- Só liquida jogadores com honor_bet_status = 'locked'.
-- Quem não apostou não é actualizado e não perde créditos.
-- Não volta a liquidar jogos já liquidados e não mexe em saldos já gravados.

CREATE OR REPLACE FUNCTION public.settle_honor_bets(p_game_id uuid) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_result RECORD;
  v_game RECORD;
  v_sets1 int;
  v_sets2 int;
  v_winner_team int;
  v_losers_pool int := 0;
  v_winner_count int := 0;
  v_share int;
  r RECORD;
BEGIN
  SELECT * INTO v_game FROM open_games WHERE id = p_game_id;
  SELECT * INTO v_result FROM open_game_results WHERE game_id = p_game_id AND status = 'confirmed';
  IF v_result.id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Sem resultado confirmado');
  END IF;

  v_sets1 :=
    (CASE WHEN COALESCE(v_result.team1_score_set1,0) > COALESCE(v_result.team2_score_set1,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team1_score_set2,0) > COALESCE(v_result.team2_score_set2,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team1_score_set3,0) > COALESCE(v_result.team2_score_set3,0) THEN 1 ELSE 0 END);
  v_sets2 :=
    (CASE WHEN COALESCE(v_result.team2_score_set1,0) > COALESCE(v_result.team1_score_set1,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team2_score_set2,0) > COALESCE(v_result.team1_score_set2,0) THEN 1 ELSE 0 END) +
    (CASE WHEN COALESCE(v_result.team2_score_set3,0) > COALESCE(v_result.team1_score_set3,0) THEN 1 ELSE 0 END);

  IF v_sets1 = v_sets2 THEN
    FOR r IN
      SELECT * FROM open_game_players
      WHERE game_id = p_game_id
        AND honor_bet_status = 'locked'
        AND COALESCE(honor_bet_credits, 0) > 0
    LOOP
      PERFORM public.award_reward_points(
        r.player_account_id, v_game.club_id, 'honor_bet_refund', p_game_id,
        'Reembolso aposta (empate)', NULL, r.honor_bet_credits
      );
      UPDATE open_game_players
      SET honor_bet_status = 'refunded'
      WHERE id = r.id
        AND honor_bet_status = 'locked';
    END LOOP;
    RETURN json_build_object('success', true, 'draw', true);
  END IF;

  v_winner_team := CASE WHEN v_sets1 > v_sets2 THEN 1 ELSE 2 END;

  SELECT COALESCE(SUM(honor_bet_credits), 0) INTO v_losers_pool
  FROM open_game_players
  WHERE game_id = p_game_id
    AND honor_bet_status = 'locked'
    AND COALESCE(honor_bet_credits, 0) > 0
    AND (
      (v_winner_team = 1 AND position IN (3, 4))
      OR (v_winner_team = 2 AND position IN (1, 2))
    );

  SELECT COUNT(*) INTO v_winner_count
  FROM open_game_players
  WHERE game_id = p_game_id
    AND honor_bet_status = 'locked'
    AND COALESCE(honor_bet_credits, 0) > 0
    AND (
      (v_winner_team = 1 AND position IN (1, 2))
      OR (v_winner_team = 2 AND position IN (3, 4))
    );

  -- Sem adversário que tenha apostado, ou sem vencedor que tenha apostado:
  -- devolver só as apostas ainda reservadas. Quem não apostou fica como está.
  IF v_winner_count = 0 OR v_losers_pool = 0 THEN
    FOR r IN
      SELECT * FROM open_game_players
      WHERE game_id = p_game_id
        AND honor_bet_status = 'locked'
        AND COALESCE(honor_bet_credits, 0) > 0
    LOOP
      PERFORM public.award_reward_points(
        r.player_account_id, v_game.club_id, 'honor_bet_refund', p_game_id,
        'Reembolso aposta (sem adversário a apostar)', NULL, r.honor_bet_credits
      );
      UPDATE open_game_players
      SET honor_bet_status = 'refunded'
      WHERE id = r.id
        AND honor_bet_status = 'locked';
    END LOOP;

    RETURN json_build_object(
      'success', true,
      'winner_team', v_winner_team,
      'losers_pool', v_losers_pool,
      'winner_count', v_winner_count,
      'refunded', true
    );
  END IF;

  -- Só perde quem apostou e está na equipa que perdeu.
  UPDATE open_game_players
  SET honor_bet_status = 'lost'
  WHERE game_id = p_game_id
    AND honor_bet_status = 'locked'
    AND COALESCE(honor_bet_credits, 0) > 0
    AND (
      (v_winner_team = 1 AND position IN (3, 4))
      OR (v_winner_team = 2 AND position IN (1, 2))
    );

  v_share := v_losers_pool / v_winner_count;
  FOR r IN
    SELECT * FROM open_game_players
    WHERE game_id = p_game_id
      AND honor_bet_status = 'locked'
      AND COALESCE(honor_bet_credits, 0) > 0
      AND (
        (v_winner_team = 1 AND position IN (1, 2))
        OR (v_winner_team = 2 AND position IN (3, 4))
      )
  LOOP
    PERFORM public.award_reward_points(
      r.player_account_id, v_game.club_id, 'honor_bet_win', p_game_id,
      'Ganho aposta de honra (+própria + pool)', NULL,
      COALESCE(r.honor_bet_credits, 0) + v_share
    );
    UPDATE open_game_players
    SET honor_bet_status = 'won'
    WHERE id = r.id
      AND honor_bet_status = 'locked';
  END LOOP;

  RETURN json_build_object(
    'success', true,
    'winner_team', v_winner_team,
    'losers_pool', v_losers_pool,
    'winner_count', v_winner_count
  );
END;
$$;
