-- Reverter créditos de jogos anteriores ao cutoff (1-Dez-2026) atribuídos por backfill retroactivo (15/16-Dez).
-- Carteira alinhada ao mérito pós-cutoff. Log em reward_tx_reversal_log. Só afecta action_types de jogo aberto.
-- Parte já consumida (Carlos: redeem -450 depois cancelado/reembolsado) é abatida ao refund (remaining_points).

DO $$
DECLARE
  v_tx public.reward_transactions%ROWTYPE;
  v_consumed jsonb := '{}'::jsonb;
  v_pid text;
  v_amt int;
  v_refund public.reward_transactions%ROWTYPE;
  v_cut int;
  v_left int;
  v_players uuid[] := ARRAY[]::uuid[];
  v_clubs jsonb := '[]'::jsonb;
  r record;
BEGIN
  FOR v_tx IN
    SELECT rt.* FROM public.reward_transactions rt
    WHERE rt.points > 0
      AND rt.action_type IN ('join_game','create_game','submit_result','first_game','win_streak','streak_break')
      AND EXISTS (SELECT 1 FROM public.open_games og WHERE og.id = rt.reference_id)
      AND public.reward_event_at(rt.reference_id, rt.created_at) < public.reward_credit_cutoff()
    ORDER BY rt.created_at
  LOOP
    INSERT INTO public.reward_tx_reversal_log (reason, tx)
    VALUES ('backfill de jogo anterior ao cutoff 1-Dez (carteira alinhada ao mérito)', to_jsonb(v_tx));

    v_pid := v_tx.player_account_id::text;
    v_amt := COALESCE((v_consumed ->> v_pid)::int, 0) + (v_tx.points - v_tx.remaining_points);
    v_consumed := jsonb_set(v_consumed, ARRAY[v_pid], to_jsonb(v_amt));

    DELETE FROM public.reward_transactions WHERE id = v_tx.id;

    IF NOT (v_tx.player_account_id = ANY(v_players)) THEN
      v_players := v_players || v_tx.player_account_id;
    END IF;
    v_clubs := v_clubs || jsonb_build_array(jsonb_build_object('p', v_tx.player_account_id, 'c', v_tx.club_id));
  END LOOP;

  FOR r IN SELECT key, value::int AS amt FROM jsonb_each_text(v_consumed) AS t(key, value) LOOP
    v_left := r.amt;
    IF v_left > 0 THEN
      FOR v_refund IN
        SELECT * FROM public.reward_transactions
        WHERE player_account_id = r.key::uuid AND action_type = 'redeem_refund' AND remaining_points > 0
        ORDER BY created_at
      LOOP
        EXIT WHEN v_left <= 0;
        v_cut := LEAST(v_left, v_refund.remaining_points);
        INSERT INTO public.reward_tx_reversal_log (reason, tx)
        VALUES ('abate ao refund (parte consumida de créditos pré-cutoff): -' || v_cut, to_jsonb(v_refund));
        UPDATE public.reward_transactions SET remaining_points = remaining_points - v_cut WHERE id = v_refund.id;
        v_left := v_left - v_cut;
      END LOOP;
    END IF;
  END LOOP;

  FOR r IN SELECT DISTINCT (e->>'p')::uuid AS p, (e->>'c')::uuid AS c FROM jsonb_array_elements(v_clubs) e LOOP
    PERFORM public.sync_player_reward_balance(r.p, r.c, NULL);
  END LOOP;
END $$;
