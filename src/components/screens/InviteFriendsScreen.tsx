import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import type { PlayerAccount } from '../../lib/supabase'
import { useI18n } from '../../lib/i18nContext'
import InviteFriendsPanel from '../shared/InviteFriendsPanel'
import RewardRuleModal from '../shared/RewardRuleModal'
import { getEarnRuleExplain, type RuleExplainContent } from '../../lib/gamificationRules'

export default function InviteFriendsScreen({ player, onBack }: { player: PlayerAccount; onBack: () => void }) {
  const { language, t } = useI18n()
  const [ruleModal, setRuleModal] = useState<RuleExplainContent | null>(null)

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100" aria-label={t.common.back}>
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">🤝 {t.invite.title}</h1>
      </div>
      <InviteFriendsPanel
        player={player}
        onShowRules={() => setRuleModal(getEarnRuleExplain('referral_bonus', language, { pointsLabel: '+75 pts' }))}
      />
      <RewardRuleModal content={ruleModal} onClose={() => setRuleModal(null)} />
    </div>
  )
}
