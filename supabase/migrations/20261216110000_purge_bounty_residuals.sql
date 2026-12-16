-- Remove resíduos de Alvo/Caçador (bounty): regras inactivas e definições de badge.
-- Só apaga se não houver histórico (player_badges / player_badge_events) para não perder dados.
DELETE FROM public.reward_rules
WHERE action_type = 'bounty_hunt'
  AND NOT EXISTS (
    SELECT 1 FROM public.reward_transactions t WHERE t.action_type = 'bounty_hunt'
  );

UPDATE public.reward_rules
SET is_active = false, updated_at = now()
WHERE action_type = 'bounty_hunt' AND is_active;

DELETE FROM public.badges b
WHERE b.id IN ('target_bounty', 'bounty_hunter')
  AND NOT EXISTS (SELECT 1 FROM public.player_badges pb WHERE pb.badge_id = b.id)
  AND NOT EXISTS (SELECT 1 FROM public.player_badge_events pe WHERE pe.badge_id = b.id);
