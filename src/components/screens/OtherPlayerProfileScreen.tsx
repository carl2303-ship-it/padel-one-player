import { useState, useEffect } from 'react'
import { Target, Building2, Users, ChevronLeft, MessageCircle } from 'lucide-react'
import { useI18n } from '../../lib/i18nContext'
import { supabase } from '../../lib/supabase'
import {
  followUser,
  unfollowUser,
  getPlayerProfile,
  levelColors,
  getInitials,
  type PlayerProfile,
} from '../../lib/communityData'
import { getCachedPlayerData } from '../../lib/playerDataCache'
import { isLikelyTeamLabel } from '../../lib/matchPlayerNames'
import { GameCardPlaytomic, shortPlayerLabel } from '../shared/matchUi'
import RewardRuleModal from '../shared/RewardRuleModal'

export default function OtherPlayerProfileScreen({
  targetUserId,
  preferredAccountId,
  preferredName,
  myUserId,
  onBack,
  onOpenFollowsList,
  onOpenPlayerProfile,
  onOpenDirectMessage,
}: {
  targetUserId: string
  preferredAccountId?: string | null
  preferredName?: string | null
  myUserId: string
  onBack: () => void
  onOpenFollowsList: (userId: string) => void
  onOpenPlayerProfile: (userId: string, opts?: { accountId?: string | null; nameHint?: string | null }) => void
  onOpenDirectMessage: (otherUserId: string) => void
}) {
  const { t, language } = useI18n()
  const pu = t.profileUi
  const [profile, setProfile] = useState<PlayerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)
  const [myAvatar, setMyAvatar] = useState<string | null>(null)
  const [myName, setMyName] = useState<string | null>(null)
  const [profileBadges, setProfileBadges] = useState<import('../../lib/gamification').PlayerBadge[]>([])
  const [ruleModal, setRuleModal] = useState<import('../../lib/gamificationRules').RuleExplainContent | null>(null)

  useEffect(() => {
    setLoading(true)
    getPlayerProfile(targetUserId, myUserId, {
      accountId: preferredAccountId,
      preferredName,
    }).then((p) => {
      setProfile(p)
      setIsFollowing(p?.isFollowedByMe ?? false)
      setLoading(false)
    })
  }, [targetUserId, myUserId, preferredAccountId, preferredName])

  useEffect(() => {
    const accountId = preferredAccountId || profile?.id || null
    if (!accountId) {
      setProfileBadges([])
      return
    }
    let active = true
    import('../../lib/gamification').then(({ fetchActivePlayerBadges }) =>
      fetchActivePlayerBadges(String(accountId)).then((list) => {
        if (active) setProfileBadges(list)
      }),
    )
    return () => {
      active = false
    }
  }, [preferredAccountId, profile?.id])
  
  // Buscar avatar e nome do utilizador atual
  useEffect(() => {
    if (!myUserId) return
    let active = true
    ;(async () => {
      const { supabase } = await import('../../lib/supabase')
      const { data: account } = await supabase
        .from('player_accounts')
        .select('avatar_url, name')
        .eq('user_id', myUserId)
        .maybeSingle()
      if (active && account) {
        setMyAvatar(account.avatar_url || null)
        setMyName(account.name || null)
      }
    })()
    return () => { active = false }
  }, [myUserId])

  const handleToggleFollow = async () => {
    if (!profile) return
    if (isFollowing) {
      await unfollowUser(myUserId, targetUserId)
      setIsFollowing(false)
      setProfile(prev => prev ? { ...prev, followersCount: prev.followersCount - 1 } : prev)
    } else {
      await followUser(myUserId, targetUserId)
      setIsFollowing(true)
      setProfile(prev => prev ? { ...prev, followersCount: prev.followersCount + 1 } : prev)
    }
  }

  const handlePlayerClick = async (playerName: string) => {
    if (!playerName || isLikelyTeamLabel(playerName)) return
    const { findPlayerAccountByName } = await import('../../lib/classes')
    const acc = await findPlayerAccountByName(playerName)
    if (acc?.user_id) {
      onOpenPlayerProfile(acc.user_id, { accountId: acc.id, nameHint: playerName })
    }
  }
  
  // Buscar avatares dos top players
  const [topPlayersAvatars, setTopPlayersAvatars] = useState<Record<string, string | null>>({})
  useEffect(() => {
    if (!profile?.topPlayers?.length) return
    let active = true
    ;(async () => {
      const { supabase } = await import('../../lib/supabase')
      const avatars: Record<string, string | null> = {}
      for (const { name } of profile.topPlayers) {
        if (isLikelyTeamLabel(name)) continue
        const { data: account } = await supabase
          .from('player_accounts')
          .select('avatar_url')
          .ilike('name', name)
          .maybeSingle()
        if (active && account) {
          avatars[name] = account.avatar_url || null
        }
      }
      if (active) setTopPlayersAvatars(avatars)
    })()
    return () => { active = false }
  }, [profile?.topPlayers?.map(p => p.name).join(',')])

  const getHandLabel = (h?: string) => ({ right: pu.right, left: pu.left, ambidextrous: pu.ambidextrous }[h || ''] || '—')
  const getPositionLabel = (p?: string) => ({ right: pu.right, left: pu.left, both: pu.both }[p || ''] || '—')
  const getGameTypeLabel = (g?: string) => ({ competitive: pu.competitive, friendly: pu.friendly, both: pu.bothM }[g || ''] || '—')
  const getTimeLabel = (timeStr?: string) => ({ morning: t.common.morning, afternoon: t.common.afternoon, evening: t.common.evening, all_day: t.common.allDay }[timeStr || ''] || '—')

  const splitName = (fullName: string): { firstName: string; lastName: string } => {
    const parts = fullName.trim().split(/\s+/)
    if (parts.length === 1) return { firstName: parts[0], lastName: '' }
    return { firstName: parts[0], lastName: parts.slice(1).join(' ') }
  }

  const getAgeCategory = (): string | null => {
    const bd = profile?.birth_date
    if (!bd) return null
    const birth = new Date(bd)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const m = today.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
    if (age < 18) return null
    const cat = Math.floor(age / 5) * 5
    return `+${cat}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-20">
        <button onClick={onBack} className="text-red-600 font-medium mb-4 flex items-center gap-1 mx-auto">
          <ChevronLeft className="w-4 h-4" /> {pu.back}
        </button>
        <p className="text-gray-500">{pu.notFound}</p>
      </div>
    )
  }

  const colors = levelColors(profile.level)
  const lvl = profile.level
  const ageCategory = getAgeCategory()
  const profileWins = profile.wins ?? 0
  const profileDraws = profile.draws ?? 0
  const profileLosses = profile.losses ?? 0
  const totalMatches = profileWins + profileDraws + profileLosses
  const decided = profileWins + profileLosses
  const winRate = decided > 0 ? Math.round((profileWins / decided) * 100) : 0

  return (
    <div className="space-y-5 animate-fade-in pb-20">
      {/* Header com botão voltar */}
      <div className="flex items-center gap-3 mb-1">
        <button onClick={onBack} className="flex items-center gap-1 text-gray-600 hover:text-red-600 transition-colors">
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm font-medium">{pu.community}</span>
        </button>
      </div>

      {/* Profile Card */}
      <div className="card p-5">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-20 h-20 rounded-full object-cover border-4 border-gray-200" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gray-900 flex items-center justify-center">
                <span className="text-white font-bold text-2xl">{getInitials(profile.name)}</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-xl text-gray-900">{profile.name}</h2>
            {profile.location && <p className="text-xs text-gray-500 mt-0.5">{profile.location}</p>}
            {profile.bio && <p className="text-sm text-gray-600 mt-1 leading-relaxed">{profile.bio.length > 160 ? profile.bio.substring(0, 160) + '...' : profile.bio}</p>}
            {profileBadges.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {profileBadges.map((b) => (
                  <button
                    type="button"
                    key={b.id}
                    className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200 rounded-lg px-2 py-0.5 hover:border-amber-400 active:scale-[0.98] transition-colors"
                    onClick={() => {
                      import('../../lib/gamificationRules').then(({ getBadgeRuleExplain }) => {
                        setRuleModal(
                          getBadgeRuleExplain(b.badge_id, language, {
                            descriptionOverride: b.badge?.description,
                          }),
                        )
                      })
                    }}
                  >
                    <span>{b.badge?.icon || '🏅'}</span>
                    {language === 'en' ? b.badge?.name_en || b.badge?.name_pt : b.badge?.name_pt || b.badge_id}
                  </button>
                ))}
              </div>
            )}
            {/* Follow + Mensagem */}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={handleToggleFollow}
                className={`px-5 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  isFollowing
                    ? 'border border-orange-300 text-orange-600 hover:bg-orange-50'
                    : 'bg-orange-500 text-white hover:bg-orange-600'
                }`}
              >
                {isFollowing ? pu.following : pu.follow}
              </button>
              {targetUserId !== myUserId && (
                <button
                  type="button"
                  onClick={() => onOpenDirectMessage(targetUserId)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  {pu.message}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Nível + Fiabilidade + Categoria + Idade */}
      {(() => {
        const hasGradient = colors && colors.hex !== '#e5e7eb'
        const bgStyle = hasGradient 
          ? { background: `linear-gradient(135deg, ${colors.hex} 0%, ${colors.hexTo} 100%)` }
          : {}
        return (
          <div 
            className={`rounded-xl shadow-sm overflow-hidden p-6 ${!hasGradient ? 'bg-gradient-to-br from-red-50 to-red-100' : ''}`}
            style={bgStyle}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className={`text-5xl font-bold ${hasGradient ? 'text-white' : 'text-red-600'}`}>
                  {pu.level} {profile.level?.toFixed(2) || '3.00'}
                </p>
                <p className={`text-sm mt-2 flex items-center gap-1.5 ${hasGradient ? 'text-white/90' : 'text-gray-600'}`}>
                  <span>📊</span> {pu.reliability} {profile.level_reliability_percent?.toFixed(0) ?? '85'}%
                </p>
              </div>
              <div className="flex flex-col gap-2 self-start">
                {ageCategory && (
                  <div className="px-4 py-2 bg-amber-500 rounded-lg shadow-sm">
                    <span className="text-sm font-bold text-white">{ageCategory}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })()}

      {/* Estatísticas */}
      <div className="grid grid-cols-5 gap-2">
        <div className="card p-3 text-center">
          <p className="text-lg mb-0.5">🎾</p>
          <p className="text-xl font-bold text-gray-900">{totalMatches}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{pu.games}</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-lg mb-0.5">🏆</p>
          <p className="text-xl font-bold text-green-600">{profileWins}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{pu.wins}</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-lg mb-0.5">📊</p>
          <p className="text-xl font-bold text-blue-600">{winRate}%</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{pu.winsPct}</p>
        </div>
        <div className="card p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => onOpenFollowsList(targetUserId)}>
          <p className="text-lg mb-0.5">👀</p>
          <p className="text-xl font-bold text-gray-900">{profile.followingCount}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{pu.following}</p>
        </div>
        <div className="card p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => onOpenFollowsList(targetUserId)}>
          <p className="text-lg mb-0.5">❤️</p>
          <p className="text-xl font-bold text-red-600">{profile.followersCount}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{pu.followers}</p>
        </div>
      </div>

      {/* Preferências do jogador */}
      <div className="card p-5">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-red-600" />
          {pu.playerPrefs}
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-0.5">{pu.dominantHand}</p>
            <p className="font-medium text-gray-900">{getHandLabel(profile.preferred_hand)}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-0.5">{pu.courtPosition}</p>
            <p className="font-medium text-gray-900">{getPositionLabel(profile.court_position)}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-0.5">{pu.gameType}</p>
            <p className="font-medium text-gray-900">{getGameTypeLabel(profile.game_type)}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-0.5">{pu.preferredTime}</p>
            <p className="font-medium text-gray-900">{getTimeLabel(profile.preferred_time)}</p>
          </div>
        </div>
      </div>

      {/* 5 Últimos Jogos - Cards estilo Playtomic */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <span>📊</span> {pu.recentResults}
        </h2>
        {profile.recentMatches.length > 0 ? (
          <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory scroll-smooth">
            <div className="flex gap-4" style={{ width: 'max-content' }}>
              {profile.recentMatches.map((match) => (
                <div key={match.id} className="snap-center">
                  <GameCardPlaytomic
                    match={{
                      id: match.id,
                      tournament_id: match.tournament_id || '',
                      tournament_name: match.tournament_name || '',
                      court: '',
                      start_time: match.played_at || '',
                      team1_name: match.team1_name,
                      team2_name: match.team2_name,
                      player1_name: match.player1_name,
                      player2_name: match.player2_name,
                      player3_name: match.player3_name,
                      player4_name: match.player4_name,
                      score1: match.score1,
                      score2: match.score2,
                      status: 'completed',
                      round: '',
                      is_winner: match.is_winner,
                      set1: match.set1,
                      set2: match.set2,
                      set3: match.set3,
                    }}
                    currentPlayerName={myName || profile.name}
                    currentPlayerAvatar={myAvatar || profile.avatar_url}
                    onPlayerClick={handlePlayerClick}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card p-6 text-center">
            <span className="text-4xl mb-2 block">🎾</span>
            <p className="text-gray-700 font-medium">{pu.noRecentGames}</p>
          </div>
        )}
      </div>

      {/* Jogadores com quem mais joga */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Users className="w-5 h-5 text-red-600" />
          {t.learn.playersYouPlayWith}
        </h2>
        {profile.topPlayers.filter(({ name }) => !isLikelyTeamLabel(name)).length > 0 ? (
          <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory scroll-smooth">
            <div className="flex gap-3" style={{ width: 'max-content' }}>
              {profile.topPlayers.filter(({ name }) => !isLikelyTeamLabel(name)).map(({ name, count }) => {
                const display = shortPlayerLabel(name)
                return (
                <div 
                  key={name} 
                  className="snap-center flex-shrink-0 w-[100px] card p-3 text-center cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handlePlayerClick(name)}
                >
                  <div className="w-12 h-12 rounded-full bg-gray-900 flex items-center justify-center mx-auto mb-2 overflow-hidden">
                    {topPlayersAvatars[name] ? (
                      <img src={topPlayersAvatars[name]!} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-bold text-sm">{getInitials(name)}</span>
                    )}
                  </div>
                  <p className="font-semibold text-gray-900 text-xs leading-tight line-clamp-2 break-words" title={name}>{display}</p>
                  <p className="text-[10px] text-gray-500 mt-1">{count} {pu.gamesLower}</p>
                </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="card p-4 text-center">
            <p className="text-sm text-gray-500">{t.common.noGameData}</p>
          </div>
        )}
      </div>

      {/* Clube favorito */}
      {profile.favoriteClub && (
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-red-600" />
            {t.learn.favoriteClub}
          </h2>
          <div className="card overflow-hidden p-0">
            <div className="p-4 flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                {profile.favoriteClub.logo_url ? (
                  <img src={profile.favoriteClub.logo_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Building2 className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{profile.favoriteClub.name}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <RewardRuleModal content={ruleModal} onClose={() => setRuleModal(null)} />
    </div>
  )
}

// ---------- Perfil Público (Visualização) - Igual à Home, com 5 últimos jogos, sem Informações do Jogador ----------
