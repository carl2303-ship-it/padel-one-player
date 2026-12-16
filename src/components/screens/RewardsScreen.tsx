import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Gift, ShoppingBag, CheckCircle, AlertCircle, Star, X, Building2, Trophy } from 'lucide-react'
import type { PlayerAccount } from '../../lib/supabase'
import { useI18n } from '../../lib/i18nContext'
import { fmt, LOCALE_BY_LANG } from '../../lib/translations'
import RewardRuleModal from '../shared/RewardRuleModal'
import InviteFriendsPanel from '../shared/InviteFriendsPanel'
import MonthlyRaceCard from '../shared/MonthlyRaceCard'
import {
  getBadgeRuleExplain,
  getEarnRuleExplain,
  type RuleExplainContent,
} from '../../lib/gamificationRules'

const EARN_ACTION_EMOJI: Record<string, string> = {
  create_game: '🎾',
  join_game: '🤝',
  submit_result: '📝',
  confirm_result: '✅',
  tournament_played: '🏆',
  bar_spend: '🍺',
  first_game: '⭐',
  streak_3: '🔥',
  streak_7: '💪',
  honor_bet_win: '⚖️',
  full_month: '📅',
  win_streak: '🔥',
  streak_break: '💥',
  welcome_pack: '🎁',
  referral_bonus: '🤝',
  custom: '🎁',
}

export default function RewardsScreen({
  player,
  onBack,
  onOpenGames,
}: {
  player: PlayerAccount
  onBack: () => void
  onOpenGames?: () => void
}) {
  const { t, language } = useI18n()
  const ru = t.rewardsUi
  const earnTable = ru.earn as Record<string, [string, string]>
  const locale = LOCALE_BY_LANG[language]
  const fmtDate = (d: string | Date, opts?: Intl.DateTimeFormatOptions) => new Date(d).toLocaleDateString(locale, opts)
  const earnMeta = (actionType: string) => {
    const row = earnTable[actionType]
    return {
      emoji: EARN_ACTION_EMOJI[actionType] || '🎁',
      action: row ? row[0] : actionType,
      fallbackDesc: row ? row[1] : ru.clubRule,
    }
  }
  const badgeLabel = (def?: { id?: string; name_pt?: string; name_en?: string } | null, fallbackId?: string) =>
    language === 'pt' ? def?.name_pt || fallbackId || '' : def?.name_en || def?.name_pt || fallbackId || ''
  const [activeTab, setActiveTab] = useState<'catalog' | 'history' | 'ledger' | 'invites'>('catalog')
  const [catalogItems, setCatalogItems] = useState<import('../../lib/openGames').CatalogItem[]>([])
  const [pointsByClub, setPointsByClub] = useState<Map<string, number>>(new Map())
  const [clubNames, setClubNames] = useState<Map<string, string>>(new Map())
  const [redemptions, setRedemptions] = useState<import('../../lib/openGames').RedemptionEntry[]>([])
  const [earnRules, setEarnRules] = useState<import('../../lib/openGames').ActiveRewardRule[]>([])
  const [ledger, setLedger] = useState<Awaited<ReturnType<typeof import('../../lib/openGames').fetchRewardTransactions>>>([])
  const [badgeEvents, setBadgeEvents] = useState<import('../../lib/gamification').BadgeEvent[]>([])
  const [myBadges, setMyBadges] = useState<import('../../lib/gamification').PlayerBadge[]>([])
  const [badgeCatalog, setBadgeCatalog] = useState<import('../../lib/gamification').BadgeDef[]>([])
  const [creditCutoff, setCreditCutoff] = useState<import('../../lib/gamification').CreditCutoffInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [redeeming, setRedeeming] = useState<string | null>(null) // catalog item id being redeemed
  const [confirmItem, setConfirmItem] = useState<import('../../lib/openGames').CatalogItem | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [showHowToEarn, setShowHowToEarn] = useState(false)
  const [ruleModal, setRuleModal] = useState<RuleExplainContent | null>(null)

  // Total points across all clubs
  const totalPoints = Array.from(pointsByClub.values()).reduce((s, p) => s + p, 0)
  const getRewardTier = (pts: number) => {
    if (pts >= 2000) return { name: 'Diamond', emoji: '💎', bgColor: 'bg-gradient-to-br from-cyan-50 to-cyan-100', textColor: 'text-cyan-700' }
    if (pts >= 1000) return { name: 'Platinum', emoji: '🏅', bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100', textColor: 'text-purple-700' }
    if (pts >= 400) return { name: 'Gold', emoji: '🥇', bgColor: 'bg-gradient-to-br from-yellow-50 to-amber-100', textColor: 'text-amber-700' }
    return { name: 'Silver', emoji: '🥈', bgColor: 'bg-gradient-to-br from-gray-100 to-gray-200', textColor: 'text-gray-700' }
  }
  const tier = getRewardTier(totalPoints)

  const CATEGORY_LABELS: Record<string, { emoji: string; label: string }> = {
    drink: { emoji: '🍺', label: ru.catBeverages },
    food: { emoji: '🍕', label: ru.catFood },
    court: { emoji: '🏟️', label: t.games.court },
    merchandise: { emoji: '👕', label: ru.catMerch },
    lesson: { emoji: '🎓', label: ru.catLessons },
    discount: { emoji: '💰', label: ru.catDiscounts },
    experience: { emoji: '✨', label: ru.catExperiences },
    other: { emoji: '🎁', label: ru.catOther },
  }

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const { fetchRewardCatalog, fetchMyRedemptions, fetchActiveRewardRules, fetchRewardTransactions } = await import('../../lib/openGames')
      const { fetchBadgeHistory, fetchActivePlayerBadges, fetchBadgeCatalog, fetchCreditCutoff } =
        await import('../../lib/gamification')
      const { evaluateWelcomeAndReferral } = await import('../../lib/welcomeReferral')

      await evaluateWelcomeAndReferral(player.id).catch(() => null)

      const [catalogResult, redemptionResult, activeRules, tx, events, badges, allBadges, cutoff] =
        await Promise.all([
          fetchRewardCatalog(player.id),
          fetchMyRedemptions(player.id),
          fetchActiveRewardRules(),
          fetchRewardTransactions(player.id, 40),
          fetchBadgeHistory(player.id, 40),
          fetchActivePlayerBadges(player.id),
          fetchBadgeCatalog(),
          fetchCreditCutoff(),
        ])
      setCatalogItems(catalogResult.items)
      setPointsByClub(catalogResult.pointsByClub)
      setClubNames(catalogResult.clubNames)
      setRedemptions(redemptionResult)
      setEarnRules(activeRules)
      setLedger(tx)
      setBadgeEvents(events)
      setMyBadges(badges)
      setBadgeCatalog(allBadges)
      setCreditCutoff(cutoff)
    } catch (err) {
      console.error('[Rewards] Error loading data:', err)
    }
    setLoading(false)
  }

  const handleRedeem = async (item: import('../../lib/openGames').CatalogItem) => {
    setRedeeming(item.id)
    setConfirmItem(null)
    try {
      const { redeemReward } = await import('../../lib/openGames')
      const result = await redeemReward(item.id, player.id)
      if (result.success) {
        setSuccessMessage(`✅ ${fmt(ru.redeemSuccess, { title: result.itemTitle ?? item.title, spent: result.pointsSpent ?? item.cost_points, left: result.remainingPoints ?? 0 })} ${t.common.rewardAskTo}: ${ownerDisplayName(item)}.`)
        // Refresh data
        await loadData()
        // Auto-dismiss after 5 seconds
        setTimeout(() => setSuccessMessage(null), 5000)
      } else {
        alert(result.error || t.common.redeemError)
      }
    } catch (err) {
      alert(t.common.connectionError)
    }
    setRedeeming(null)
  }

  const filteredItems = filterCategory === 'all' 
    ? catalogItems 
    : catalogItems.filter(i => i.category === filterCategory)

  // Group items by club
  type CatalogItemT = import('../../lib/openGames').CatalogItem

  const ownerDisplayName = (item: CatalogItemT) =>
    item.owner_name || (item.owner_type === 'club' ? t.common.club : t.common.rewardOrganizerFallback)

  // Club items spend that club's balance; organizer (global) items spend any valid balance.
  const availablePointsFor = (item: CatalogItemT) =>
    item.club_id ? (pointsByClub.get(item.club_id) || 0) : totalPoints

  const OwnerAvatar = ({ item, size }: { item: CatalogItemT; size: 'sm' | 'md' }) => {
    const dim = size === 'md' ? 'w-9 h-9' : 'w-6 h-6'
    const icon = size === 'md' ? 'w-5 h-5' : 'w-3.5 h-3.5'
    return item.owner_logo_url ? (
      <img src={item.owner_logo_url} alt="" className={`${dim} rounded-full object-cover bg-white border border-gray-200 flex-shrink-0`} />
    ) : (
      <div className={`${dim} rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0`}>
        {item.owner_type === 'club'
          ? <Building2 className={`${icon} text-gray-400`} />
          : <Trophy className={`${icon} text-amber-500`} />}
      </div>
    )
  }

  const ownerTypeLabel = (item: CatalogItemT) =>
    item.owner_type === 'club' ? t.common.rewardTypeClub : t.common.rewardTypeOrganizer

  const claimInstruction = (item: CatalogItemT) =>
    (item.owner_type === 'club' ? t.common.rewardClaimClub : t.common.rewardClaimOrganizer)
      .replace('{name}', ownerDisplayName(item))

  // Group items by owner (club or organizer)
  const itemsByOwner = new Map<string, CatalogItemT[]>()
  filteredItems.forEach(item => {
    const list = itemsByOwner.get(item.owner_key) || []
    list.push(item)
    itemsByOwner.set(item.owner_key, list)
  })

  const STATUS_LABELS: Record<string, { label: string; color: string; emoji: string }> = {
    pending: { label: ru.statusPending, color: 'text-yellow-600 bg-yellow-50', emoji: '⏳' },
    approved: { label: ru.statusApproved, color: 'text-green-600 bg-green-50', emoji: '✅' },
    used: { label: ru.statusUsed, color: 'text-blue-600 bg-blue-50', emoji: '🎉' },
    cancelled: { label: ru.statusCancelled, color: 'text-red-600 bg-red-50', emoji: '❌' },
  }

  return (
    <div className="space-y-5 animate-fade-in pb-24">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          🎁 {ru.title}
        </h1>
      </div>

      <MonthlyRaceCard player={player} onOpenGames={onOpenGames} />

      {/* Points Summary Card */}
      <div className={`rounded-xl shadow-sm p-5 ${tier.bgColor}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-medium mb-1 flex items-center gap-1.5 ${tier.textColor}`}>
              <span className="text-lg">{tier.emoji}</span> {tier.name}
            </p>
            <p className={`text-4xl font-bold ${tier.textColor}`}>{totalPoints}</p>
            <p className={`text-xs mt-1 ${tier.textColor} opacity-70`}>{creditCutoff?.from
                ? fmt(ru.pointsSince, { date: fmtDate(creditCutoff.from, { day: 'numeric', month: 'long', year: 'numeric' }) })
                : ru.pointsAvailable}</p>
          </div>
          {pointsByClub.size > 1 && (
            <div className="text-right space-y-1">
              {Array.from(pointsByClub.entries()).map(([clubId, pts]) => {
                return (
                  <p key={clubId} className={`text-xs ${tier.textColor} opacity-80`}>
                    {clubNames.get(clubId) || t.common.club}: {pts} pts
                  </p>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Botão Como Ganhar Pontos */}
      <button
        onClick={() => setShowHowToEarn(true)}
        className="w-full py-3 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50 hover:bg-amber-100 transition-colors flex items-center justify-center gap-2"
      >
        <span className="text-lg">💡</span>
        <span className="text-sm font-semibold text-amber-700">{ru.howToEarnBtn}</span>
      </button>

      {/* Modal Como Ganhar Pontos */}
      {showHowToEarn && createPortal(
        <div className="fixed inset-0 bg-black/50 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowHowToEarn(false)}>
          <div className="bg-white w-full sm:max-w-md sm:rounded-2xl h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-[85vh] overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-4 flex items-center justify-between sm:rounded-t-2xl">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                💡 {ru.howToEarnTitle}
              </h2>
              <button onClick={() => setShowHowToEarn(false)} className="p-1.5 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {earnRules.length === 0 ? (
                <div className="text-center py-10 px-2">
                  <Gift className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-700">{ru.noEarnRules}</p>
                  <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                    {ru.noEarnRulesHint}
                  </p>
                </div>
              ) : (
                <>
                  {earnRules.map((rule) => {
                    const meta = earnMeta(rule.actionType)
                    const desc =
                      rule.description ||
                      (rule.actionType === 'bar_spend' && rule.spendThreshold
                        ? fmt(ru.barSpendDesc, { n: rule.spendThreshold })
                        : meta.fallbackDesc)
                    const pointsLabel =
                      rule.points === rule.pointsMax
                        ? `+${rule.points} pts`
                        : `+${rule.points}–${rule.pointsMax} pts`

                    return (
                      <button
                        type="button"
                        key={rule.actionType}
                        className="w-full text-left flex items-start gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                        onClick={() =>
                          setRuleModal(
                            getEarnRuleExplain(rule.actionType, language, {
                              pointsLabel,
                              descriptionOverride: rule.description,
                              spendThreshold: rule.spendThreshold,
                            }),
                          )
                        }
                      >
                        <span className="text-2xl mt-0.5">{meta.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-gray-900">{meta.action}</p>
                            <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                              {pointsLabel}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-0.5">{desc}</p>
                          <p className="text-[10px] text-red-500 font-medium mt-1">{ru.seeRules}</p>
                        </div>
                      </button>
                    )
                  })}

                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm font-bold text-gray-800 mb-3">🏅 {ru.tiersTitle}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { name: 'Silver', emoji: '🥈', min: 0, color: 'bg-gray-100 text-gray-700' },
                        { name: 'Gold', emoji: '🥇', min: 400, color: 'bg-amber-50 text-amber-700' },
                        { name: 'Platinum', emoji: '🏅', min: 1000, color: 'bg-purple-50 text-purple-700' },
                        { name: 'Diamond', emoji: '💎', min: 2000, color: 'bg-cyan-50 text-cyan-700' },
                      ].map(tierRow => (
                        <div key={tierRow.name} className={`p-3 rounded-xl ${tierRow.color} text-center`}>
                          <span className="text-xl">{tierRow.emoji}</span>
                          <p className="text-xs font-bold mt-1">{tierRow.name}</p>
                          <p className="text-[10px] opacity-70">{fmt(ru.tierPoints, { n: tierRow.min })}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-400 text-center mt-3">
                    {ru.earnFootnote}{' '}
                    {creditCutoff?.from ? fmt(ru.earnFootnoteSince, { date: fmtDate(creditCutoff.from, { day: 'numeric', month: 'long', year: 'numeric' }) }) : ''}{ru.earnFootnoteExpiry}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Success Toast */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-green-800">{successMessage}</p>
            <button onClick={() => setSuccessMessage(null)} className="text-xs text-green-600 mt-1 underline">{t.common.close}</button>
          </div>
        </div>
      )}

      {/* Badges ganhos (sempre visível) */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3" id="rewards-badges">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-bold text-amber-900">🏅 {ru.myBadges}</p>
          <span className="text-[11px] text-amber-700">{fmt(myBadges.length === 1 ? ru.badgesActiveOne : ru.badgesActiveMany, { n: myBadges.length })}</span>
        </div>
        {badgeCatalog.length === 0 && myBadges.length === 0 ? (
          <p className="text-xs text-amber-800/80">{ru.noBadgesCatalog}</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {(badgeCatalog.length > 0
              ? badgeCatalog
              : myBadges.map((b) => b.badge).filter(Boolean) as import('../../lib/gamification').BadgeDef[]
            ).map((def) => {
              const owned = myBadges.find((b) => b.badge_id === def.id)
              const label = badgeLabel(def, def.id)
              return (
                <button
                  type="button"
                  key={def.id}
                  className={`text-left rounded-lg px-2.5 py-2 border transition-colors ${
                    owned ? 'bg-white border-amber-300 hover:border-amber-400' : 'bg-white/60 border-amber-100 opacity-60'
                  }`}
                  onClick={() =>
                    setRuleModal(getBadgeRuleExplain(def.id, language, { descriptionOverride: def.description }))
                  }
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl ${owned ? '' : 'grayscale'}`}>{def.icon || '🏅'}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-900 truncate">{label}</p>
                      <p className="text-[10px] text-gray-500">
                        {owned
                          ? owned.expires_at
                            ? fmt(ru.badgeEarnedUntil, { date: fmtDate(owned.expires_at) })
                            : fmt(ru.badgeEarnedOn, { date: fmtDate(owned.awarded_at) })
                          : ru.badgeLocked}
                      </p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
        {myBadges.length === 0 && (
          <p className="text-[11px] text-amber-800/80 mt-2">{ru.noBadgesTapHint}</p>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-gray-100 rounded-xl p-1.5 flex gap-1">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex-1 py-2.5 rounded-lg text-[11px] font-semibold transition-all ${
            activeTab === 'catalog' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
          }`}
        >
          🎁 {ru.tabShop}
        </button>
        <button
          onClick={() => setActiveTab('invites')}
          className={`flex-1 py-2.5 rounded-lg text-[11px] font-semibold transition-all ${
            activeTab === 'invites' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
          }`}
        >
          🤝 {ru.tabInvite}
        </button>
        <button
          onClick={() => setActiveTab('ledger')}
          className={`flex-1 py-2.5 rounded-lg text-[11px] font-semibold transition-all ${
            activeTab === 'ledger' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
          }`}
        >
          📒 {ru.tabCredits}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2.5 rounded-lg text-[11px] font-semibold transition-all ${
            activeTab === 'history' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
          }`}
        >
          📋 {ru.tabRedemptions}
        </button>
      </div>

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500 mx-auto mb-3"></div>
          <p className="text-sm text-gray-500">{t.common.loadingRewards}</p>
        </div>
      )}

      {/* ===== Convites Tab ===== */}
      {activeTab === 'invites' && !loading && (
        <InviteFriendsPanel
          player={player}
          onShowRules={() => setRuleModal(getEarnRuleExplain('referral_bonus', language, { pointsLabel: '+75 pts' }))}
        />
      )}

      {/* ===== Catalog Tab ===== */}
      {activeTab === 'catalog' && !loading && (
        <div className="space-y-4">
          {/* Category Filter */}
          <div className="overflow-x-auto pb-2 -mx-4 px-4">
            <div className="flex gap-2" style={{ width: 'max-content' }}>
              <button
                onClick={() => setFilterCategory('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  filterCategory === 'all' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t.common.all}
              </button>
              {Object.entries(CATEGORY_LABELS).map(([key, { emoji, label }]) => {
                const count = catalogItems.filter(i => i.category === key).length
                if (count === 0) return null
                return (
                  <button
                    key={key}
                    onClick={() => setFilterCategory(key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                      filterCategory === key ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {emoji} {label} ({count})
                  </button>
                )
              })}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <Gift className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">{ru.noRewards}</p>
              <p className="text-xs text-gray-400 mt-1">{ru.noRewardsHint}</p>
            </div>
          ) : (
            // Render items grouped by owner (club or organizer)
            Array.from(itemsByOwner.entries()).map(([ownerKey, items]) => {
              const groupOwner = items[0]

              return (
                <div key={ownerKey} className="space-y-3">
                  {/* Owner header */}
                  {itemsByOwner.size > 1 && (
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <OwnerAvatar item={groupOwner} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">{ownerDisplayName(groupOwner)}</p>
                          <p className="text-[10px] text-gray-400 leading-none">{ownerTypeLabel(groupOwner)}</p>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-gray-500 flex-shrink-0 ml-2">{fmt(ru.pointsAvailableShort, { n: availablePointsFor(groupOwner) })}</p>
                    </div>
                  )}

                  {/* Items grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {items.map(item => {
                      const catInfo = CATEGORY_LABELS[item.category] || CATEGORY_LABELS.other
                      const canAfford = availablePointsFor(item) >= item.cost_points
                      const isRedeeming = redeeming === item.id

                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border overflow-hidden transition-all ${
                            canAfford ? 'border-gray-200 bg-white hover:shadow-md' : 'border-gray-100 bg-gray-50 opacity-70'
                          }`}
                        >
                          {/* Image or emoji fallback */}
                          {item.image_url ? (
                            <div className="aspect-[4/5] overflow-hidden bg-gray-100">
                              <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                            </div>
                          ) : (
                            <div className="aspect-[4/5] flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                              <span className="text-5xl">{catInfo.emoji}</span>
                            </div>
                          )}

                          <div className="p-3 space-y-2">
                            <div>
                              <p className="text-sm font-bold text-gray-900 leading-tight">{item.title}</p>
                              {item.description && (
                                <p className="text-[11px] text-gray-500 mt-0.5 leading-snug line-clamp-2">{item.description}</p>
                              )}
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                                <Star className="w-3.5 h-3.5" /> {item.cost_points} pts
                              </span>
                              {item.stock !== null && (
                                <span className="text-[10px] text-gray-400">{fmt(ru.stock, { n: item.stock })}</span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-gray-100" title={`${t.common.rewardAskTo}: ${ownerDisplayName(item)}`}>
                              <OwnerAvatar item={item} size="sm" />
                              <div className="min-w-0 flex-1">
                                <p className="text-[9px] uppercase tracking-wide text-gray-400 leading-none">
                                  {t.common.rewardAskTo} · {ownerTypeLabel(item)}
                                </p>
                                <p className="text-[11px] font-semibold text-gray-700 truncate mt-0.5">{ownerDisplayName(item)}</p>
                              </div>
                            </div>

                            <button
                              onClick={() => canAfford ? setConfirmItem(item) : null}
                              disabled={!canAfford || isRedeeming}
                              className={`w-full py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                                isRedeeming
                                  ? 'bg-gray-200 text-gray-400 cursor-wait'
                                  : canAfford
                                    ? 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              {isRedeeming ? (
                                <><div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div> {ru.redeeming}</>
                              ) : canAfford ? (
                                <><ShoppingBag className="w-3.5 h-3.5" /> {ru.redeem}</>
                              ) : (
                                <><AlertCircle className="w-3.5 h-3.5" /> {ru.insufficient}</>
                              )}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* ===== Ledger Tab (créditos + badges com data/origem) ===== */}
      {activeTab === 'ledger' && !loading && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{ru.movements}</p>
            {ledger.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">{ru.noMovements}</p>
            ) : (
              <div className="space-y-2">
                {ledger.map((tx) => (
                  <div key={tx.id} className={`rounded-xl border p-3 flex items-start gap-3 ${tx.expired || (creditCutoff?.from && tx.points > 0 && new Date(tx.createdAt) < creditCutoff.from) ? 'border-gray-100 bg-gray-50 opacity-60' : 'border-gray-200 bg-white'}`}>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{language !== 'pt' && earnTable[tx.actionType] ? earnTable[tx.actionType][0] : tx.description || tx.actionType}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {tx.clubName} · {fmtDate(tx.createdAt, { day: '2-digit', month: 'short', year: 'numeric' })}
                        {tx.expiresAt ? ` · ${fmt(ru.expiresOn, { date: fmtDate(tx.expiresAt) })}` : ''}
                        {tx.expired ? ` · ${ru.expired}` : ''}
                        {!tx.expired && creditCutoff?.from && tx.points > 0 && new Date(tx.createdAt) < creditCutoff.from ? ` · ${ru.beforePeriod}` : ''}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{fmt(ru.origin, { x: tx.actionType })}</p>
                    </div>
                    <span className={`text-sm font-bold flex-shrink-0 ${tx.points >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.points >= 0 ? '+' : ''}{tx.points}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{ru.badgeHistory}</p>
            {badgeEvents.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">{ru.noBadgeHistory}</p>
            ) : (
              <div className="space-y-2">
                {badgeEvents.map((ev) => (
                  <button
                    type="button"
                    key={ev.id}
                    className="w-full text-left rounded-xl border border-gray-200 bg-white p-3 flex items-center gap-3 hover:border-amber-300 transition-colors"
                    onClick={() =>
                      setRuleModal(
                        getBadgeRuleExplain(ev.badge_id, language, {
                          descriptionOverride: ev.badge?.description,
                        }),
                      )
                    }
                  >
                    <span className="text-xl">{ev.badge?.icon || '🏅'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {badgeLabel(ev.badge, ev.badge_id)}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {ev.event_type === 'awarded' ? ru.badgeEventAwarded : ev.event_type === 'expired' ? ru.badgeEventExpired : ev.event_type === 'revoked' ? ru.badgeEventRevoked : ev.event_type} · {fmtDate(ev.created_at, { day: '2-digit', month: 'short', year: 'numeric' })}
                        {ev.source_type ? ` · ${ev.source_type}` : ''}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== History Tab ===== */}
      {activeTab === 'history' && !loading && (
        <div className="space-y-3">
          {redemptions.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">{ru.noRedemptions}</p>
              <p className="text-xs text-gray-400 mt-1">{ru.noRedemptionsHint}</p>
            </div>
          ) : (
            redemptions.map(r => {
              const status = STATUS_LABELS[r.status] || STATUS_LABELS.pending
              return (
                <div key={r.id} className="card p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">
                    {status.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{r.item_title}</p>
                    <p className="text-[11px] text-gray-500">{r.owner_name || (r.owner_type === 'club' ? t.common.rewardTypeClub : t.common.rewardOrganizerFallback)} · {fmtDate(r.redeemed_at, { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-red-600">-{r.points_spent} pts</p>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${status.color}`}>
                      {status.label}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* ===== Confirm Modal ===== */}
      {confirmItem && createPortal(
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200] p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
          onClick={() => setConfirmItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={confirmItem.title}
        >
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full max-h-full overflow-y-auto overscroll-contain" onClick={e => e.stopPropagation()}>
            {/* Item preview */}
            {confirmItem.image_url ? (
              <div className="w-44 aspect-[4/5] mx-auto mt-4 rounded-xl overflow-hidden bg-gray-100">
                <img src={confirmItem.image_url} alt={confirmItem.title} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-44 aspect-[4/5] mx-auto mt-4 rounded-xl flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100">
                <span className="text-6xl">{(CATEGORY_LABELS[confirmItem.category] || CATEGORY_LABELS.other).emoji}</span>
              </div>
            )}

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{confirmItem.title}</h3>
                {confirmItem.description && (
                  <p className="text-sm text-gray-600 mt-1">{confirmItem.description}</p>
                )}
              </div>

              <div className={`rounded-xl border p-3 space-y-2 ${confirmItem.owner_type === 'club' ? 'border-blue-100 bg-blue-50' : 'border-amber-100 bg-amber-50'}`}>
                <p className="text-[10px] uppercase tracking-wide font-semibold text-gray-500">{t.common.rewardClaimTitle}</p>
                <div className="flex items-center gap-3">
                  <OwnerAvatar item={confirmItem} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{ownerDisplayName(confirmItem)}</p>
                    <p className="text-[11px] text-gray-500">{ownerTypeLabel(confirmItem)}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-700 leading-snug">{claimInstruction(confirmItem)}</p>
              </div>

              <div className="bg-red-50 rounded-lg p-3 flex items-center justify-between">
                <span className="text-sm text-red-700 font-medium">{ru.cost}</span>
                <span className="text-lg font-bold text-red-600">{fmt(ru.costPoints, { n: confirmItem.cost_points })}</span>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 flex items-center justify-between">
                <span className="text-sm text-gray-600">{ru.pointsAfter}</span>
                <span className="text-lg font-bold text-gray-800">
                  {availablePointsFor(confirmItem) - confirmItem.cost_points}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmItem(null)}
                  className="flex-1 py-3 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {t.common.cancel}
                </button>
                <button
                  onClick={() => handleRedeem(confirmItem)}
                  disabled={redeeming !== null}
                  className="flex-1 py-3 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  {redeeming ? (
                    <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> {ru.processing}</>
                  ) : (
                    <><Gift className="w-4 h-4" /> {ru.confirmRedeem}</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}

      <RewardRuleModal content={ruleModal} onClose={() => setRuleModal(null)} />
    </div>
  )
}

