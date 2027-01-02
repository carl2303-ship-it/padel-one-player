import {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  lazy,
  Suspense } from 'react'
import { supabase,
  PlayerAccount } from './lib/supabase'
import { useI18n } from './lib/i18nContext'
import PlayerLandingPage from './components/PlayerLandingPage'
import ClubLandingPage from './components/ClubLandingPage'
import OrganizersLandingPage from './components/OrganizersLandingPage'
import BlogPage from './components/BlogPage'
import EmailVerifyPanel from './components/shared/EmailVerifyPanel'
import EmailConfirmLanding, { readEmailConfirmLanding } from './components/EmailConfirmLanding'
import PublicTournamentPage, { PublicTournamentsListPage } from './components/PublicTournamentPage'
import { blogPath, clubsPath, organizersPath, parseBlogPath, parseClubDetailPath, parseClubsPath, parseOrganizersPath } from './lib/store'
import PublicClubDetailPage from './components/PublicClubDetailPage'
import { parseTournamentPath } from './lib/publicTournaments'
import type { Language } from './lib/translations'
import { fmt, LOCALE_BY_LANG } from './lib/translations'

// Ecrãs extraídos para ficheiros próprios e carregados sob demanda (code-splitting).
// Cada um só é descarregado quando o utilizador realmente navega para lá.
const ClubScreen = lazy(() => import('./components/screens/ClubScreen'))
const PaymentsScreen = lazy(() => import('./components/screens/PaymentsScreen'))
const RewardsScreen = lazy(() => import('./components/screens/RewardsScreen'))
const InviteFriendsScreen = lazy(() => import('./components/screens/InviteFriendsScreen'))
const RankingsScreen = lazy(() => import('./components/screens/RankingsScreen'))
const ClubsListScreen = lazy(() => import('./components/screens/ClubsListScreen'))
const ClubDetailScreen = lazy(() => import('./components/screens/ClubDetailScreen'))
const LearnScreen = lazy(() => import('./components/screens/LearnScreen'))
const BookingScreen = lazy(() => import('./components/screens/BookingScreen'))
const CompeteScreen = lazy(() => import('./components/screens/CompeteScreen'))
const FindGameScreen = lazy(() => import('./components/screens/FindGameScreen'))
const GamesScreen = lazy(() => import('./components/screens/GamesScreen'))
const CommunityScreen = lazy(() => import('./components/screens/CommunityScreen'))
const GroupDetailScreen = lazy(() => import('./components/screens/GroupDetailScreen'))
const FollowsListScreen = lazy(() => import('./components/screens/FollowsListScreen'))
const MessagesInboxScreen = lazy(() => import('./components/screens/MessagesInboxScreen'))
const DirectChatScreen = lazy(() => import('./components/screens/DirectChatScreen'))
const OtherPlayerProfileScreen = lazy(() => import('./components/screens/OtherPlayerProfileScreen'))
const ProfileViewScreen = lazy(() => import('./components/screens/ProfileViewScreen'))
const ProfileEditScreen = lazy(() => import('./components/screens/ProfileEditScreen'))
const MarketplaceScreen = lazy(() => import('./components/screens/MarketplaceScreen'))
const MarketplaceDetailScreen = lazy(() => import('./components/screens/MarketplaceDetailScreen'))
const MarketplaceFormScreen = lazy(() => import('./components/screens/MarketplaceFormScreen'))

// Fallback simples e consistente com o spinner já usado no resto da app,
// mostrado só por instantes enquanto o chunk do ecrã é descarregado.
function ScreenLoadingFallback() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="w-10 h-10 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}
import {
  fetchPlayerDashboardData,
  enrichDashboardWithEdgeFunction,
  emptyStats,
  type PlayerDashboardData,
  } from './lib/playerDashboardData'
import { fetchPlayerAccountByPhone,
  resolvePlayerAccountForUser } from './lib/resolvePlayerAccount'
import { resolveLoginEmailFromPhone } from './lib/resolveLoginEmail'
import { phoneDirectLogin } from './lib/phoneDirectLogin'
import { loginSecretCandidates, toAuthPassword, validateNewAccessPin } from './lib/accessPin'
import { prepareEmailRecovery } from './lib/prepareEmailRecovery'
import { PADEL1_STORE_URL } from './lib/store'
import { 
  Home,
  Trophy,
  Calendar,
  User,
  ChevronRight,
  TrendingUp,
  Target,
  Bell,
  Smartphone,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Settings,
  Camera,
  Building2,
  Gamepad2,
  ArrowLeft,
  Phone,
  Mail,
  Globe,
  GraduationCap,
  Users,
  ExternalLink,
  Save,
  X,
  ChevronDown,
  Menu,
  KeyRound,
  HelpCircle,
  Shield,
  CreditCard,
  UserPlus,
  ChevronLeft,
  CheckCircle,
  ShoppingBag,
  } from 'lucide-react'
import {
  getFollowingCount,
  getFollowersCount,
  levelColors,
  levelToPlayerCategory,
  playerGameCategoryLabel,
} from './lib/communityData'
import { fetchClubById,
  fetchMyTournamentInvites,
  updateTournamentInviteStatus,
  fetchPlayerClubs,
  togglePlayerClub,
  fetchNearbyFullClubs,
  updatePlayerLocation,
  requestBrowserGeolocation,
  type ClubDetail,
  type NearbyFullClub,
  } from './lib/clubAndTournaments'
import { schedulePreloadAllPlayerData, getCachedPlayerData } from './lib/playerDataCache'
import { isPushSupported,
  getPermission,
  checkIsSubscribed,
  subscribeToPush,
  unsubscribeFromPush } from './lib/pushNotifications'
import {
  normalizePhone,
  isValidPhone,
  hasExplicitCountryCode,
  parsePhoneWithDialCode,
  formatPhoneDisplay,
  phoneLookupCandidates,
  } from './lib/phoneUtils'
import { isLikelyTeamLabel } from './lib/matchPlayerNames'
import { getQuizPages } from './lib/levelQuiz'
import {
  fetchPartnerMatchInbox,
  acceptPartnerInvite,
  confirmPartnerMatch,
  declinePartnerInvite,
  sanitizePartnerCheckoutUrl,
  type PartnerInvite,
  type OutgoingPartnerItem,
  } from './lib/partnerMatch'
import { fetchClientModules,
  fetchAnyClubHasManager,
  derivePlayerFeatures,
  EMPTY_MODULES,
  type ClientModulesResult } from './lib/useClientModules'

import {
  ActionButton,
  GameCardPlaytomic,
  TournamentCard,
  OpenGameCard,
} from './components/shared/matchUi'

type Screen = 'home' | 'games' | 'profile-view' | 'profile-edit' | 'club' | 'club-detail' | 'clubs-list' | 'compete' | 'my-results' | 'community' | 'player-profile' | 'follows-list' | 'messages' | 'direct-chat' | 'learn' | 'find-game' | 'game-results' | 'rewards' | 'invite-friends' | 'booking' | 'payments' | 'group-detail' | 'rankings' | 'marketplace' | 'marketplace-detail' | 'marketplace-form'

function App() {
  const { t, language, setLanguage, languageNames, languageFlags } = useI18n()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [player, setPlayer] = useState<PlayerAccount | null>(null)
  const [authUserId, setAuthUserId] = useState<string | null>(null) // The real auth.uid() from Supabase
  const [currentScreen, setCurrentScreen] = useState<Screen>('home')
  const [pendingTournamentId, setPendingTournamentId] = useState<string | null>(null)
  const [selectedPlayerUserId, setSelectedPlayerUserId] = useState<string | null>(null)
  const [selectedPlayerAccountId, setSelectedPlayerAccountId] = useState<string | null>(null)
  const [selectedPlayerNameHint, setSelectedPlayerNameHint] = useState<string | null>(null)
  const [followsListUserId, setFollowsListUserId] = useState<string | null>(null) // For FollowsListScreen
  const [followsListBackScreen, setFollowsListBackScreen] = useState<Screen>('player-profile')
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [dmConversationId, setDmConversationId] = useState<string | null>(null)
  const [dmOtherUserId, setDmOtherUserId] = useState<string | null>(null)
  const [createGameForGroupId, setCreateGameForGroupId] = useState<string | null>(null)
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null)
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null)
  const [marketplaceFormListingId, setMarketplaceFormListingId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const openPlayerProfile = (uid: string, opts?: { accountId?: string | null; nameHint?: string | null }) => {
    setSelectedPlayerUserId(uid)
    setSelectedPlayerAccountId(opts?.accountId ?? null)
    setSelectedPlayerNameHint(opts?.nameHint ?? null)
    setCurrentScreen('player-profile')
  }
  
  // Auth states
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [isAuthLoading, setIsAuthLoading] = useState(false)

  // Dashboard data (mesma fonte que Padel One Tour – dados nos dois lados)
  const [dashboardData, setDashboardData] = useState<PlayerDashboardData | null>(null)
  // Edge function data — estado separado que NUNCA é sobrescrito por setDashboardData
  // Guarda TODOS os dados enriquecidos (recentMatches, stats, pastTournamentDetails, etc.)
  const [edgeEnrichedData, setEdgeEnrichedData] = useState<Partial<PlayerDashboardData> | null>(null)
  const [gamesInitialTab, setGamesInitialTab] = useState<'upcoming' | 'history'>('upcoming')
  const [menuOpen, setMenuOpen] = useState(false)
  const [showChangePassword, setShowChangePassword] = useState(false)
  // Push notifications
  const [pushSupported] = useState(isPushSupported())
  const [pushSubscribed, setPushSubscribed] = useState(false)
  const [pushLoading, setPushLoading] = useState(false)
  const [showPushEnablePrompt, setShowPushEnablePrompt] = useState(false)
  const [showInfoModal, setShowInfoModal] = useState<'help' | 'howItWorks' | 'privacy' | null>(null)
  const [showRegister, setShowRegister] = useState(false)
  const [registerPrefillPhone, setRegisterPrefillPhone] = useState('')
  const [registerNotice, setRegisterNotice] = useState('')
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const [publicTournamentId, setPublicTournamentId] = useState<string | null>(() => {
    const parsed = parseTournamentPath(window.location.pathname)
    return parsed && 'id' in parsed ? parsed.id : null
  })
  const [publicClubId, setPublicClubId] = useState<string | null>(() => {
    const parsed = parseClubDetailPath(window.location.pathname)
    return parsed?.id ?? null
  })
  const [publicBlogSlug, setPublicBlogSlug] = useState<string | null>(() => {
    const parsed = parseBlogPath(window.location.pathname)
    return parsed?.slug ?? null
  })
  const [publicPage, setPublicPage] = useState<'landing' | 'clubs' | 'club-detail' | 'organizers' | 'blog' | 'tournaments' | 'tournament' | 'login' | 'register' | 'forgot-password' | 'reset-password'>(() => {
    const p = (window.location.pathname || '/').replace(/\/+$/, '') || '/'
    const tour = parseTournamentPath(p)
    if (tour && 'id' in tour) return 'tournament'
    if (tour && 'list' in tour) return 'tournaments'
    if (parseBlogPath(p)) return 'blog'
    if (parseOrganizersPath(p)) return 'organizers'
    if (parseClubDetailPath(p)) return 'club-detail'
    if (parseClubsPath(p)) return 'clubs'
    if (p === '/login') return 'login'
    if (p === '/register') return 'register'
    if (p === '/forgot-password') return 'forgot-password'
    if (p === '/reset-password') return 'reset-password'
    return 'landing'
  })
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false)
  const [emailConfirmView, setEmailConfirmView] = useState(() => readEmailConfirmLanding())
  const [clientModules, setClientModules] = useState<ClientModulesResult>(EMPTY_MODULES)
  /** Bolinha Reservar: ≥1 clube com pack manager/total — não só o favorito. */
  const [canBook, setCanBook] = useState(false)
  const playerFeatures = useMemo(() => {
    // Rewards (saldo, Welcome Pack, Top 10 do Mês) são Padel1-globais: sem clube favorito
    // não escondem; com clube sem Bar/Manager só se mantêm se já há pontos ou pack por reclamar.
    const rewardsAlwaysOn =
      (player?.total_reward_points ?? 0) > 0 || player?.welcome_pack_claimed === false
    if (!player?.favorite_club_id) {
      return {
        isLiteMode: true,
        canBook: false,
        canFindGame: true,
        canLearn: false,
        canRewards: true,
      }
    }
    const derived = derivePlayerFeatures(clientModules)
    return { ...derived, canRewards: derived.canRewards || rewardsAlwaysOn }
  }, [clientModules, player?.favorite_club_id, player?.total_reward_points, player?.welcome_pack_claimed])
  const { isLiteMode, canFindGame, canLearn, canRewards } = playerFeatures

  const clearDashboardSession = () => {
    setDashboardData(null)
    setEdgeEnrichedData(null)
  }

  const applyEdgeEnrichment = (enriched: Partial<PlayerDashboardData>) => {
    // Nunca fazer merge com stats/recentMatches do utilizador anterior
    setEdgeEnrichedData({
      ...enriched,
      stats: enriched.stats ?? { ...emptyStats },
      recentMatches: enriched.recentMatches ?? [],
    })
    setDashboardData(prev => prev ? {
      ...prev,
      ...enriched,
      stats: enriched.stats ?? { ...emptyStats },
      recentMatches: enriched.recentMatches ?? prev.recentMatches ?? [],
    } : prev)
    if (enriched.stats) {
      setPlayer(p => p ? { ...p, wins: enriched.stats!.wins, losses: enriched.stats!.losses } as any : p)
    }
  }

  useEffect(() => {
    if (!player?.favorite_club_id) {
      setClientModules(EMPTY_MODULES)
      return
    }
    let cancelled = false
    const clubIdAtRequest = player.favorite_club_id
    fetchClientModules('club', clubIdAtRequest).then((modules) => {
      // Evita sobrescrever com dados desatualizados se o clube activo mudou
      // enquanto este pedido estava em curso (troca rápida de clube).
      if (!cancelled && player?.favorite_club_id === clubIdAtRequest) {
        setClientModules(modules)
      }
    })
    return () => { cancelled = true }
  }, [player?.favorite_club_id])

  useEffect(() => {
    if (!isAuthenticated || !player?.id) {
      setCanBook(false)
      return
    }
    let cancelled = false
    fetchAnyClubHasManager().then((ok) => {
      if (!cancelled) setCanBook(ok)
    })
    return () => { cancelled = true }
  }, [isAuthenticated, player?.id])

  // GPS pontual: actualiza lat/lng do jogador (descoberta zona 50 km)
  useEffect(() => {
    if (!player?.id || !isAuthenticated) return
    let cancelled = false
    ;(async () => {
      const coords = await requestBrowserGeolocation()
      if (!coords || cancelled) return
      await updatePlayerLocation(player.id, coords.lat, coords.lng)
      if (cancelled) return
      setPlayer(prev => prev ? { ...prev, lat: coords.lat, lng: coords.lng } as any : prev)
    })()
    return () => { cancelled = true }
  }, [player?.id, isAuthenticated])

  useEffect(() => {
    if (currentScreen === 'booking' && !canBook) setCurrentScreen('home')
    if (currentScreen === 'find-game' && !canFindGame) setCurrentScreen('home')
    if (currentScreen === 'learn' && !canLearn) setCurrentScreen('home')
  }, [canBook, canFindGame, canLearn, currentScreen])

  // /organizers ou /{pt|en|es|fr}/organizers — sincroniza locale da URL
  useEffect(() => {
    const parsed = parseOrganizersPath(window.location.pathname)
    if (!parsed) return
    if (!parsed.locale) {
      const next = organizersPath(language)
      window.history.replaceState({}, '', next)
      return
    }
    if (parsed.locale !== language) {
      setLanguage(parsed.locale as Language)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- só no mount / deep-link

  // /clubes/{id}, /clubs/{id} — ficha pública do clube
  useEffect(() => {
    const parsed = parseClubDetailPath(window.location.pathname)
    if (!parsed) return
    if (parsed.locale !== language) {
      setLanguage(parsed.locale as Language)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- só no mount / deep-link

  // /clubes, /clubs ou /{locale}/clubs|clubes — sincroniza locale da URL
  useEffect(() => {
    const parsed = parseClubsPath(window.location.pathname)
    if (!parsed) return
    const canonical = clubsPath(parsed.locale)
    const current = (window.location.pathname || '/').replace(/\/+$/, '') || '/'
    if (current !== canonical) {
      window.history.replaceState({}, '', canonical)
    }
    if (parsed.locale !== language) {
      setLanguage(parsed.locale as Language)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- só no mount / deep-link

  // /blog, /{locale}/blog, /blog/{slug} — sincroniza locale da URL
  useEffect(() => {
    const parsed = parseBlogPath(window.location.pathname)
    if (!parsed) return
    const canonical = blogPath(parsed.locale, parsed.slug || undefined)
    const current = (window.location.pathname || '/').replace(/\/+$/, '') || '/'
    if (current !== canonical) {
      window.history.replaceState({}, '', canonical)
    }
    setPublicBlogSlug(parsed.slug)
    if (parsed.locale !== language) {
      setLanguage(parsed.locale as Language)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- só no mount / deep-link

  useEffect(() => {
    const onPopState = () => {
      const p = (window.location.pathname || '/').replace(/\/+$/, '') || '/'
      const tour = parseTournamentPath(p)
      const org = parseOrganizersPath(p)
    const clubs = parseClubsPath(p)
    const clubDetail = parseClubDetailPath(p)
    const blog = parseBlogPath(p)
    if (tour && 'id' in tour) {
      setPublicTournamentId(tour.id)
      setPublicClubId(null)
      setPublicBlogSlug(null)
      setPublicPage('tournament')
    } else if (tour && 'list' in tour) {
      setPublicTournamentId(null)
      setPublicClubId(null)
      setPublicBlogSlug(null)
      setPublicPage('tournaments')
    } else if (blog) {
      setPublicTournamentId(null)
      setPublicClubId(null)
      setPublicBlogSlug(blog.slug)
      if (blog.locale !== language) setLanguage(blog.locale as Language)
      const canonical = blogPath(blog.locale, blog.slug || undefined)
      if (p !== canonical) window.history.replaceState({}, '', canonical)
      setPublicPage('blog')
    } else if (org) {
      setPublicTournamentId(null)
      setPublicClubId(null)
      setPublicBlogSlug(null)
      if (org.locale && org.locale !== language) setLanguage(org.locale as Language)
      else if (!org.locale) window.history.replaceState({}, '', organizersPath(language))
      setPublicPage('organizers')
    } else if (clubDetail) {
      setPublicTournamentId(null)
      setPublicClubId(clubDetail.id)
      setPublicBlogSlug(null)
      if (clubDetail.locale !== language) setLanguage(clubDetail.locale as Language)
      setPublicPage('club-detail')
    } else if (clubs) {
      setPublicTournamentId(null)
      setPublicClubId(null)
      setPublicBlogSlug(null)
      if (clubs.locale !== language) setLanguage(clubs.locale as Language)
      const canonical = clubsPath(clubs.locale)
      if (p !== canonical) window.history.replaceState({}, '', canonical)
      setPublicPage('clubs')
    }
    else if (p === '/login') { setPublicTournamentId(null); setPublicClubId(null); setPublicBlogSlug(null); setPublicPage('login') }
    else if (p === '/forgot-password') { setPublicTournamentId(null); setPublicClubId(null); setPublicBlogSlug(null); setPublicPage('forgot-password') }
    else if (p === '/reset-password') { setPublicTournamentId(null); setPublicClubId(null); setPublicBlogSlug(null); setPublicPage('reset-password') }
    else if (p === '/register') { setPublicTournamentId(null); setPublicClubId(null); setPublicBlogSlug(null); setPublicPage('register'); setShowRegister(true) }
    else { setPublicTournamentId(null); setPublicClubId(null); setPublicBlogSlug(null); setPublicPage('landing'); setShowRegister(false) }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [language, setLanguage])

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    const sync = () => setEmailConfirmView(readEmailConfirmLanding())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  useEffect(() => {
    const lang = emailConfirmView.lang
    if (lang === 'pt' || lang === 'en' || lang === 'es' || lang === 'fr') {
      if (lang !== language) setLanguage(lang)
    }
  }, [emailConfirmView.lang, language, setLanguage])

  // Capturar ?ref= para convite (signup / apply após login)
  useEffect(() => {
    import('./lib/welcomeReferral').then(({ captureReferralFromUrl }) => {
      captureReferralFromUrl()
    }).catch(() => null)
  }, [])

  // Link de recuperação Supabase → sessão com evento PASSWORD_RECOVERY
  useEffect(() => {
    const enterRecovery = () => {
      setPasswordRecovery(true)
      if (window.location.pathname !== '/reset-password') {
        window.history.replaceState({}, '', '/reset-password')
      }
      setPublicPage('reset-password')
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') enterRecovery()
    })

    // Fallback se o hash/query já indicar recovery (antes do evento)
    try {
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
      const queryParams = new URLSearchParams(window.location.search)
      if (
        hashParams.get('type') === 'recovery' ||
        queryParams.get('type') === 'recovery'
      ) {
        enterRecovery()
      }
    } catch {}

    return () => subscription.unsubscribe()
  }, [])

  // Auto-refresh when app returns to foreground (e.g., user switches back to the app on iPhone/Android)
  const lastForegroundRefresh = useRef(Date.now())
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible') {
        // Reconnect Supabase Realtime (iOS kills websockets in background)
        try {
          supabase.realtime.disconnect()
          supabase.realtime.connect()
        } catch {}

        const elapsed = Date.now() - lastForegroundRefresh.current
        if (elapsed > 30_000 && isAuthenticated && player?.user_id) {
          lastForegroundRefresh.current = Date.now()
          const data = await fetchPlayerDashboardData(player.user_id, {
            id: player.id,
            name: player.name,
            phone_number: (player as any).phone_number ?? null,
          })
          setDashboardData(data)
          enrichDashboardWithEdgeFunction(data).then(enriched => {
            if (enriched) applyEdgeEnrichment(enriched)
          })
        }
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [isAuthenticated, player?.user_id])

  // Handle Stripe payment return
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const paymentStatus = params.get('payment')
    const gameId = params.get('game_id')
    if (paymentStatus === 'success' && gameId) {
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname)
      // Show success and navigate to games
      setTimeout(() => {
        alert(t.games.paymentSuccess)
        setCurrentScreen('games')
      }, 500)
    } else if (paymentStatus === 'cancelled') {
      window.history.replaceState({}, '', window.location.pathname)
      setTimeout(() => {
        alert(t.games.paymentCancelled)
      }, 500)
    }
  }, [])

  // Deep link: chat do desafio da escada (push / partilha) — ?group=<uuid>
  useEffect(() => {
    if (!player?.user_id) return
    let params: URLSearchParams
    try {
      params = new URLSearchParams(window.location.search)
    } catch {
      return
    }
    const gid = params.get('group')
    if (!gid || !/^[0-9a-f-]{36}$/i.test(gid.trim())) return
    window.history.replaceState({}, '', window.location.pathname)
    setSelectedGroupId(gid.trim())
    setCurrentScreen('group-detail')
  }, [player?.user_id])

  // Check push subscription status when player is loaded.
  // Popup cada entrada se não activas; sem spam se permission já granted.
  useEffect(() => {
    if (!player?.id || !pushSupported) return
    let cancelled = false
    ;(async () => {
      const subscribed = await checkIsSubscribed(player.id)
      if (cancelled) return
      if (subscribed) {
        setPushSubscribed(true)
        setShowPushEnablePrompt(false)
        return
      }
      setPushSubscribed(false)
      if (getPermission() === 'granted') {
        // Já granted: repara subscription em silêncio — não mostrar popup
        const ok = await subscribeToPush(player.id)
        if (cancelled) return
        if (ok) {
          setPushSubscribed(true)
          setShowPushEnablePrompt(false)
          return
        }
      }
      if (!cancelled) setShowPushEnablePrompt(true)
    })()
    return () => { cancelled = true }
  }, [player?.id, pushSupported])

  // Welcome Pack + referral: sync email, aplicar ?ref=, avaliar créditos
  useEffect(() => {
    if (!player?.id) return
    let cancelled = false
    ;(async () => {
      try {
        const {
          peekStoredReferralCode,
          applyReferralCode,
          syncEmailVerified,
          evaluateWelcomeAndReferral,
          ensureReferralCode,
        } = await import('./lib/welcomeReferral')
        await syncEmailVerified(player.id)
        const code = peekStoredReferralCode()
        if (code && !player.referred_by_user_id) {
          await applyReferralCode(code, player.id)
        }
        await ensureReferralCode(player.id)
        if (!cancelled) await evaluateWelcomeAndReferral(player.id)
      } catch (err) {
        console.warn('[WelcomeReferral] bootstrap', err)
      }
    })()
    return () => { cancelled = true }
  }, [player?.id, player?.referred_by_user_id])

  const handleTogglePush = async () => {
    if (!player?.id) return
    setPushLoading(true)
    try {
      if (pushSubscribed) {
        const ok = await unsubscribeFromPush(player.id)
        if (ok) setPushSubscribed(false)
      } else {
        const ok = await subscribeToPush(player.id)
        if (ok) {
          setPushSubscribed(true)
          setShowPushEnablePrompt(false)
        }
      }
    } finally {
      setPushLoading(false)
    }
  }

  const handleEnablePushFromPrompt = async () => {
    if (!player?.id) return
    setPushLoading(true)
    try {
      const ok = await subscribeToPush(player.id)
      if (ok) {
        setPushSubscribed(true)
        setShowPushEnablePrompt(false)
      }
    } finally {
      setPushLoading(false)
    }
  }

  const checkAuth = async () => {
    setIsLoading(true)
    const { data: { session } } = await supabase.auth.getSession()
    const authUid = session?.user?.id || null

    // If no valid Supabase session, clear local state and force re-login
    if (!session) {
      clearDashboardSession()
      setPlayer(null)
      setAuthUserId(null)
      setIsAuthenticated(false)
      setIsLoading(false)
      return
    }

    // Priority 1: Find player by saved phone (most reliable - user's actual phone)
    const savedPhone = localStorage.getItem('padel_one_player_phone')
    if (savedPhone) {
      const fullAccount = await fetchPlayerAccountByPhone(savedPhone)

      if (fullAccount) {
        setPlayer(fullAccount as any)
        setIsAuthenticated(true)
        setAuthUserId(authUid || fullAccount.user_id || null)
        fetchPlayerClubs(fullAccount.id).then(ids => setPlayer(prev => prev ? { ...prev, club_ids: ids } as any : prev))
        // Cache de todos os jogadores (usado só para fuzzy-match de nomes em cards de jogo) —
        // não bloqueia o ecrã inicial, corre em segundo plano.
        schedulePreloadAllPlayerData()
        if (fullAccount.user_id) {
          const dash = await fetchPlayerDashboardData(fullAccount.user_id, {
            id: fullAccount.id,
            name: fullAccount.name,
            phone_number: fullAccount.phone_number ?? null,
          })
          setDashboardData(dash)
          enrichDashboardWithEdgeFunction(dash).then(enriched => {
            if (enriched) applyEdgeEnrichment(enriched)
          })
        }
        setIsLoading(false)
        return
      }
    }

    // Priority 2: Find player by auth session user_id (only if phone lookup failed)
    if (session?.user) {
      const savedPhone = localStorage.getItem('padel_one_player_phone')
      const playerAccount = await resolvePlayerAccountForUser(session.user.id, {
        phoneNumber: savedPhone || undefined,
      })

      if (playerAccount) {
        setPlayer(playerAccount as any)
        setAuthUserId(session.user.id)
        setIsAuthenticated(true)
        fetchPlayerClubs(playerAccount.id).then(ids => setPlayer(prev => prev ? { ...prev, club_ids: ids } as any : prev))
        schedulePreloadAllPlayerData()
        const data = await fetchPlayerDashboardData(session.user.id, {
          id: playerAccount.id,
          name: playerAccount.name,
          phone_number: playerAccount.phone_number ?? null,
        })
        setDashboardData(data)
        enrichDashboardWithEdgeFunction(data).then(enriched => {
          if (enriched) applyEdgeEnrichment(enriched)
        })
        setIsLoading(false)
        return
      }
    }

    setIsLoading(false)
  }

  const refreshDashboard = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user && player) {
      const data = await fetchPlayerDashboardData(session.user.id, {
        id: player.id,
        name: player.name,
        phone_number: (player as any).phone_number ?? null,
      })
      setDashboardData(data)
      enrichDashboardWithEdgeFunction(data).then(enriched => {
        if (enriched) applyEdgeEnrichment(enriched)
      })
    }
  }

  const handleSaveFavoriteClub = async (clubId: string | null) => {
    if (!player?.id) return
    const { data: updated } = await supabase
      .from('player_accounts')
      .update({ favorite_club_id: clubId })
      .eq('id', player.id)
      .select()
      .single()
    if (updated) {
      setPlayer({ ...player, ...updated } as any)
    }
    if (clubId !== null && clubId !== undefined) {
      localStorage.setItem('padel_one_player_favorite_club_id', clubId)
    } else {
      localStorage.removeItem('padel_one_player_favorite_club_id')
    }
  }

  const handleSaveProfile = async (updates: Partial<PlayerAccount>) => {
    if (!player?.id) return
    const { data: updated, error } = await supabase
      .from('player_accounts')
      .update(updates)
      .eq('id', player.id)
      .select()
      .single()
    if (error) {
      console.error('[PROFILE]', t.common.profileSaveError + ':', error)
      throw error
    }
    if (updated) {
      setPlayer({ ...player, ...updated } as any)
    }
  }

  const finishLoginWithAccount = async (
    playerAccount: any,
    authUserId: string | null,
    phoneForStorage: string,
  ) => {
    localStorage.setItem(
      'padel_one_player_phone',
      playerAccount?.phone_number || phoneForStorage,
    )

    if (playerAccount) {
      clearDashboardSession()
      setPlayer(playerAccount as any)
      setAuthUserId(authUserId || playerAccount.user_id || null)
      fetchPlayerClubs(playerAccount.id).then(ids => setPlayer(prev => prev ? { ...prev, club_ids: ids } as any : prev))
      schedulePreloadAllPlayerData()
      if (playerAccount.user_id) {
        const data = await fetchPlayerDashboardData(playerAccount.user_id, {
          id: playerAccount.id,
          name: playerAccount.name,
          phone_number: playerAccount.phone_number,
        })
        setDashboardData(data)
        enrichDashboardWithEdgeFunction(data).then(enriched => {
          if (enriched) applyEdgeEnrichment(enriched)
        })
      }
    }
    setIsAuthenticated(true)
  }

  const goToRegisterFromLogin = (prefillPhone: string) => {
    setRegisterPrefillPhone(prefillPhone)
    setRegisterNotice(t.login.notFoundRegisterHint)
    setAuthError('')
    const loginIntent = new URLSearchParams(window.location.search).get('intent')?.toLowerCase()
    const registerPath = (loginIntent === 'full' || loginIntent === 'padel' || loginIntent === 'player')
      ? '/register?mode=full'
      : '/register'
    window.history.pushState({}, '', registerPath)
    setPublicPage('register')
    setShowRegister(true)
  }

  const handleLogin = async () => {
    setAuthError('')
    setIsAuthLoading(true)

    try {
      let playerAccount: any = null
      const composedPhone = parsePhoneWithDialCode(phone)
      const normalizedPhone = normalizePhone(composedPhone) || normalizePhone(phone)

      // 1) Login directo por telemóvel (+ PIN/password opcional) — Edge phone-direct-login
      const direct = await phoneDirectLogin(phone, password)
      if (direct.ok) {
        const { error: sessionError, data: sessionData } = await supabase.auth.setSession({
          access_token: direct.access_token,
          refresh_token: direct.refresh_token,
        })
        if (sessionError) {
          setAuthError(t.common.loginError + ': ' + sessionError.message)
          setIsAuthLoading(false)
          return
        }

        const phoneResolved = await fetchPlayerAccountByPhone(
          direct.phone_number || composedPhone || normalizedPhone,
        )
        if (phoneResolved) playerAccount = phoneResolved
        if (!playerAccount && sessionData?.user) {
          const resolved = await resolvePlayerAccountForUser(sessionData.user.id, {
            phoneNumber: direct.phone_number || composedPhone || normalizedPhone,
          })
          if (resolved) playerAccount = resolved
        }

        await finishLoginWithAccount(
          playerAccount,
          sessionData?.user?.id || null,
          direct.phone_number || normalizedPhone || composedPhone,
        )
        setIsAuthLoading(false)
        return
      }

      if (direct.reason === 'not_found') {
        goToRegisterFromLogin(composedPhone || phone)
        setIsAuthLoading(false)
        return
      }
      if (direct.reason === 'rate_limited') {
        setAuthError(t.login.rateLimited)
        setIsAuthLoading(false)
        return
      }
      if (direct.reason === 'password_required' && !password.trim()) {
        setAuthError(t.login.passwordRequiredHint)
        setIsAuthLoading(false)
        return
      }
      if (direct.reason === 'invalid_credentials') {
        setAuthError(t.auth.incorrectPassword)
        setIsAuthLoading(false)
        return
      }
      if (direct.reason === 'invalid_phone') {
        setAuthError(t.auth.invalidPhone)
        setIsAuthLoading(false)
        return
      }

      // 2) Fallback clássico: telemóvel + PIN/password (nunca só telemóvel aqui)
      // Aceita PIN 4 dígitos (P1pin:XXXX) OU password longa antiga.
      if (!password.trim()) {
        setAuthError(t.login.passwordRequiredHint)
        setIsAuthLoading(false)
        return
      }

      const emailLookup = await resolveLoginEmailFromPhone(phone)
      if (!emailLookup.ok) {
        if (emailLookup.reason === 'not_found') {
          goToRegisterFromLogin(composedPhone || phone)
        } else if (emailLookup.reason === 'no_email') {
          setAuthError(t.common.accountNoEmail)
        } else {
          setAuthError(emailLookup.message || t.common.verifyPhoneError)
        }
        setIsAuthLoading(false)
        return
      }

      const { email: emailToUse } = emailLookup
      let authData: { user: { id: string } | null } | null = null
      let authError: { message: string } | null = null
      for (const secret of loginSecretCandidates(password)) {
        const result = await supabase.auth.signInWithPassword({
          email: emailToUse,
          password: secret,
        })
        authError = result.error
        authData = result.data
        if (!result.error) break
      }

      if (authError) {
        if (authError.message.includes('Invalid login')) {
          setAuthError(t.auth.incorrectPassword)
        } else {
          setAuthError(t.common.loginError + ': ' + authError.message)
        }
        setIsAuthLoading(false)
        return
      }

      const phoneResolved = await fetchPlayerAccountByPhone(
        emailLookup.composedPhone || emailLookup.normalizedPhone,
      )
      if (phoneResolved) playerAccount = phoneResolved

      if (!playerAccount && authData?.user) {
        const resolved = await resolvePlayerAccountForUser(authData.user.id, {
          phoneNumber: emailLookup.composedPhone || emailLookup.normalizedPhone,
        })
        if (resolved) playerAccount = resolved
      }

      await finishLoginWithAccount(
        playerAccount,
        authData?.user?.id || null,
        emailLookup.normalizedPhone || emailLookup.composedPhone,
      )
    } catch (err) {
      console.error('Login error:', err)
      setAuthError(t.common.loginError)
    }

    setIsAuthLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    localStorage.removeItem('padel_one_player_phone')
    setPlayer(null)
    setAuthUserId(null)
    setIsAuthenticated(false)
    clearDashboardSession()
    setPhone('')
    setPassword('')
  }

  // DADOS EFETIVOS: merge dashboardData (client-side) + edgeEnrichedData (edge function)
  // Edge stats are authoritative — never let a later client refresh wipe draws back to losses
  // NOTA: Este useMemo TEM de estar ANTES de qualquer return condicional (Rules of Hooks)
  const effectiveDashboard = useMemo(() => {
    if (!dashboardData) return null
    if (!edgeEnrichedData) return dashboardData
    return {
      ...dashboardData,
      ...edgeEnrichedData,
      playerName: edgeEnrichedData.playerName || dashboardData.playerName,
      stats: edgeEnrichedData.stats ?? dashboardData.stats,
      recentMatches: edgeEnrichedData.recentMatches ?? dashboardData.recentMatches,
      pastTournaments: edgeEnrichedData.pastTournaments?.length
        ? edgeEnrichedData.pastTournaments
        : dashboardData.pastTournaments,
      pastTournamentDetails: edgeEnrichedData.pastTournamentDetails &&
        Object.keys(edgeEnrichedData.pastTournamentDetails).length > 0
        ? edgeEnrichedData.pastTournamentDetails
        : dashboardData.pastTournamentDetails,
    }
  }, [dashboardData, edgeEnrichedData])

  // Páginas públicas (torneios / B2B / blog) — fora do auth guard
  if (publicPage === 'clubs') {
    return <ClubLandingPage />
  }
  if (publicPage === 'club-detail' && publicClubId) {
    return <PublicClubDetailPage clubId={publicClubId} />
  }
  if (publicPage === 'organizers') {
    return <OrganizersLandingPage />
  }
  if (publicPage === 'blog') {
    return <BlogPage slug={publicBlogSlug} />
  }
  if (publicPage === 'tournaments') {
    return (
      <PublicTournamentsListPage
        onLogin={() => { window.history.pushState({}, '', '/login'); setPublicPage('login') }}
        onRegister={() => { window.history.pushState({}, '', '/register'); setPublicPage('register'); setShowRegister(true) }}
      />
    )
  }
  if (publicPage === 'tournament' && publicTournamentId) {
    return (
      <PublicTournamentPage
        tournamentId={publicTournamentId}
        onLogin={() => { window.history.pushState({}, '', '/login'); setPublicPage('login') }}
        onRegister={() => { window.history.pushState({}, '', '/register'); setPublicPage('register'); setShowRegister(true) }}
      />
    )
  }

  if (isLoading && !passwordRecovery) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">{t.common.loading}</p>
        </div>
      </div>
    )
  }

  if (emailConfirmView.active) {
    return (
      <EmailConfirmLanding
        status={emailConfirmView.status}
        reason={emailConfirmView.reason}
        hasSession={isAuthenticated}
        onContinue={() => {
          window.history.replaceState({}, '', '/')
          setEmailConfirmView({ active: false, status: 'ok', reason: null, lang: null })
          setPublicPage('landing')
        }}
      />
    )
  }

  // Após clicar no link do email de recuperação — forçar UI de nova password
  if (passwordRecovery || publicPage === 'reset-password') {
    return (
      <ResetPasswordScreen
        onDone={async () => {
          setPasswordRecovery(false)
          setAuthError('')
          setPassword('')
          window.history.replaceState({}, '', '/login')
          setPublicPage('login')
          // Sessão de recovery já autenticou; recarregar perfil se possível
          await checkAuth()
        }}
        onBackToLogin={async () => {
          setPasswordRecovery(false)
          await supabase.auth.signOut()
          clearDashboardSession()
          setPlayer(null)
          setAuthUserId(null)
          setIsAuthenticated(false)
          window.history.pushState({}, '', '/login')
          setPublicPage('login')
        }}
      />
    )
  }

  if (!isAuthenticated) {
    const navigateTo = (page: typeof publicPage, path: string) => {
      window.history.pushState({}, '', path)
      setPublicPage(page)
      if (page === 'register') setShowRegister(true)
      else setShowRegister(false)
    }

    if (publicPage === 'register' || showRegister) {
      const returnTo = new URLSearchParams(window.location.search).get('returnTo')
      return <RegisterScreen
        onBack={() => {
          setRegisterNotice('')
          setRegisterPrefillPhone('')
          navigateTo('landing', '/')
        }}
        returnTo={returnTo}
        initialPhone={registerPrefillPhone}
        notice={registerNotice}
        onSuccess={async (pa) => {
        setRegisterNotice('')
        setRegisterPrefillPhone('')
        if (returnTo) {
          window.location.href = returnTo
          return
        }
        // Impedir que stats/jogos do utilizador anterior fiquem no ecrã da conta nova
        clearDashboardSession()
        setPlayer(pa as any)
        setAuthUserId(pa.user_id || null)
        setIsAuthenticated(true)
        window.history.pushState({}, '', '/')
        setPublicPage('landing')
        fetchPlayerClubs(pa.id).then(ids => setPlayer(prev => prev ? { ...prev, club_ids: ids } as any : prev))
        schedulePreloadAllPlayerData()
        if (pa.user_id) {
          const data = await fetchPlayerDashboardData(pa.user_id, { id: pa.id, name: pa.name, phone_number: pa.phone_number })
          setDashboardData(data)
          enrichDashboardWithEdgeFunction(data).then(enriched => {
            if (enriched) applyEdgeEnrichment(enriched)
          })
        }
      }} />
    }

    if (publicPage === 'forgot-password') {
      return (
        <ForgotPasswordScreen
          phone={phone}
          setPhone={setPhone}
          onBack={() => navigateTo('login', '/login')}
        />
      )
    }

    if (publicPage === 'login') {
      const loginIntent = new URLSearchParams(window.location.search).get('intent')?.toLowerCase()
      const registerPath = (loginIntent === 'full' || loginIntent === 'padel' || loginIntent === 'player')
        ? '/register?mode=full'
        : '/register'
      return <LoginScreen 
        phone={phone}
        setPhone={setPhone}
        password={password}
        setPassword={setPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        error={authError}
        isLoading={isAuthLoading}
        onLogin={handleLogin}
        onForgotPassword={() => navigateTo('forgot-password', '/forgot-password')}
        onRegister={() => {
          setRegisterPrefillPhone(phone)
          setRegisterNotice('')
          navigateTo('register', registerPath)
        }}
      />
    }

    return <PlayerLandingPage
      onLogin={() => navigateTo('login', '/login')}
      onRegister={() => navigateTo('register', '/register')}
    />
  }

  const displayName = effectiveDashboard?.playerName || player?.name?.split(' ')[0] || t.common.player

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-light safe-area-top">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/icon.png" 
              alt="Padel1" 
              className="w-10 h-10 rounded-xl shadow-sm"
            />
            <div>
              <p className="text-xs text-gray-500">{t.common.hello},</p>
              <p className="font-semibold text-gray-900">{displayName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setMenuOpen(true)}
              className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Menu Mobile - overlay */}
      {menuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setMenuOpen(false)}>
          <div 
            className="absolute top-0 right-0 h-full w-[min(320px,85vw)] bg-white shadow-xl animate-fade-in safe-area-top"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-bold text-gray-900">{t.common.menu}</h2>
              <button onClick={() => setMenuOpen(false)} className="p-2 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-2 overflow-y-auto max-h-[calc(100vh-60px)]">
              <button onClick={() => { setCurrentScreen('profile-edit'); setMenuOpen(false) }} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left">
                <Settings className="w-5 h-5 text-gray-500" />
                <span className="font-medium text-gray-900">{t.menu.settings}</span>
              </button>
              <div className="w-full">
                <button
                  onClick={() => setLanguageDropdownOpen(!languageDropdownOpen)}
                  className="w-full flex items-center justify-between gap-3 p-3 rounded-lg hover:bg-gray-50 text-left"
                >
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-gray-500" />
                    <span className="font-medium text-gray-900">{t.menu.language}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{languageFlags[language]}</span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${languageDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {languageDropdownOpen && (
                  <div className="px-3 pb-2 space-y-1 animate-fade-in">
                    {(['pt', 'en', 'es', 'fr'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => {
                          setLanguage(lang)
                          setLanguageDropdownOpen(false)
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                          language === lang
                            ? 'bg-blue-50 text-blue-700 font-medium'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-lg">{languageFlags[lang]}</span>
                        <span>{languageNames[lang]}</span>
                        {language === lang && (
                          <CheckCircle className="w-4 h-4 ml-auto text-blue-600" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => { setShowChangePassword(true); setMenuOpen(false) }} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left">
                <KeyRound className="w-5 h-5 text-gray-500" />
                <span className="font-medium text-gray-900">{t.menu.changePassword}</span>
              </button>
              <button 
                onClick={async () => {
                  if (!pushSupported) {
                    alert(t.menu.notificationsNotSupported)
                    return
                  }
                  await handleTogglePush()
                  setMenuOpen(false)
                }} 
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left"
                disabled={pushLoading}
              >
                <Bell className={`w-5 h-5 ${pushSubscribed ? 'text-green-500' : 'text-gray-500'}`} />
                <div className="flex-1">
                  <span className="font-medium text-gray-900">
                    {pushLoading ? t.menu.notificationsLoading : pushSubscribed ? t.menu.deactivateNotifications : t.menu.activateNotifications}
                  </span>
                  {pushSubscribed && (
                    <span className="ml-2 text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-medium">{t.menu.notificationsActive}</span>
                  )}
                  {!pushSupported && (
                    <span className="ml-2 text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full font-medium">{t.menu.notificationsNotSupportedBadge}</span>
                  )}
                </div>
              </button>
              <div className="border-t my-2" />
              <a href="https://padel1.app/help" target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left">
                <HelpCircle className="w-5 h-5 text-red-500" />
                <span className="font-medium text-gray-900">{t.help.helpCenter}</span>
                <ExternalLink className="w-3.5 h-3.5 text-gray-400 ml-auto" />
              </a>
              <button onClick={() => { setShowInfoModal('help'); setMenuOpen(false) }} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left">
                <HelpCircle className="w-5 h-5 text-gray-500" />
                <span className="font-medium text-gray-900">{t.common.help}</span>
              </button>
              <button onClick={() => { setShowInfoModal('privacy'); setMenuOpen(false) }} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left">
                <Shield className="w-5 h-5 text-gray-500" />
                <span className="font-medium text-gray-900">{t.menu.privacy}</span>
              </button>
              <button onClick={() => { setMenuOpen(false); setCurrentScreen('payments') }} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left">
                <CreditCard className="w-5 h-5 text-gray-500" />
                <span className="font-medium text-gray-900">{t.menu.payments}</span>
              </button>
              <button onClick={() => { setMenuOpen(false); setCurrentScreen('marketplace') }} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left">
                <ShoppingBag className="w-5 h-5 text-gray-500" />
                <span className="font-medium text-gray-900">{t.menu.marketplace}</span>
              </button>
              <a
                href={PADEL1_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left"
              >
                <img src="/icon.png" alt="" className="w-5 h-5 rounded-md flex-shrink-0" />
                <span className="font-medium text-gray-900">{t.menu.proStore}</span>
                <ExternalLink className="w-3.5 h-3.5 text-gray-400 ml-auto" />
              </a>
              <div className="border-t my-2" />
              <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-50 text-left text-red-600">
                <LogOut className="w-5 h-5" />
                <span className="font-medium">{t.menu.logout}</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Modal: Mudar Password */}
      {showChangePassword && <ChangePasswordModal onClose={() => setShowChangePassword(false)} />}

      {/* Modal: Informações (Ajuda, Como funciona, Privacidade) */}
      {showInfoModal && <InfoModal type={showInfoModal} onClose={() => setShowInfoModal(null)} />}

      {/* Popup: activar notificações (cada entrada se ainda não activas) */}
      {showPushEnablePrompt && pushSupported && !pushSubscribed && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200] p-4"
          onClick={() => setShowPushEnablePrompt(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl max-w-sm w-full overflow-hidden animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                  <Bell className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{t.menu.enableNotificationsPromptTitle}</h3>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                {t.menu.enableNotificationsPromptBody}
              </p>
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleEnablePushFromPrompt}
                  disabled={pushLoading}
                  className="w-full py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-60"
                >
                  {pushLoading ? t.menu.notificationsLoading : t.menu.enableNotificationsPromptCta}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPushEnablePrompt(false)}
                  disabled={pushLoading}
                  className="w-full py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-60"
                >
                  {t.menu.enableNotificationsPromptLater}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="px-4 py-4">
        {currentScreen === 'home' && (
          <HomeScreen
            player={player}
            dashboardData={effectiveDashboard}
            userId={authUserId || player?.user_id || null}
            onRefresh={refreshDashboard}
            onOpenClub={() => setCurrentScreen('club')}
            onOpenCompete={() => setCurrentScreen('compete')}
            onOpenMyResults={() => setCurrentScreen('my-results')}
            onOpenLearn={() => setCurrentScreen('learn')}
            onOpenGames={(tab?: 'upcoming' | 'history') => {
              if (tab === 'history') {
                setCurrentScreen('my-results')
                return
              }
              if (tab) setGamesInitialTab(tab)
              setCurrentScreen('games')
            }}
            onOpenFollowsList={(uid: string) => {
              setFollowsListUserId(uid)
              setFollowsListBackScreen('home')
              setCurrentScreen('follows-list')
            }}
            onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
            onOpenFindGame={() => setCurrentScreen('find-game')}
            onOpenRewards={() => setCurrentScreen('rewards')}
            onOpenInviteFriends={() => setCurrentScreen('invite-friends')}
            onOpenBooking={() => setCurrentScreen('booking')}
            onOpenTournamentDetail={(id: string) => { setPendingTournamentId(id); setCurrentScreen('compete') }}
            onSaveFavoriteClub={handleSaveFavoriteClub}
            onToggleClub={async (clubId, add) => {
              if (!player?.id) return
              const updated = await togglePlayerClub(player.id, clubId, add)
              setPlayer(prev => prev ? { ...prev, club_ids: updated } as any : prev)
              if (add && !player.favorite_club_id) {
                await handleSaveFavoriteClub(clubId)
              } else if (!add && player.favorite_club_id === clubId) {
                await handleSaveFavoriteClub(updated.length > 0 ? updated[0] : null)
              }
            }}
            onOpenClubsList={() => setCurrentScreen('clubs-list')}
            onOpenClubDetail={(clubId: string) => { setSelectedClubId(clubId); setCurrentScreen('club-detail') }}
            onOpenRankings={() => setCurrentScreen('rankings')}
            onOpenGameResults={() => setCurrentScreen('game-results')}
            onOpenMarketplace={() => setCurrentScreen('marketplace')}
            isLiteMode={isLiteMode}
            canBook={canBook}
            canFindGame={canFindGame}
            canLearn={canLearn}
            canRewards={canRewards}
          />
        )}
        {currentScreen === 'rankings' && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <RankingsScreen
              userId={player?.user_id ?? null}
              playerAccountId={player?.id ?? null}
              onBack={() => setCurrentScreen('home')}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
            />
          </Suspense>
        )}
        {currentScreen === 'booking' && canBook && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <BookingScreen
              player={player}
              userId={player?.user_id ?? null}
              onBack={() => setCurrentScreen('home')}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              onRefresh={refreshDashboard}
            />
          </Suspense>
        )}
        {currentScreen === 'games' && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <GamesScreen
              player={player}
              dashboardData={effectiveDashboard}
              onRefresh={refreshDashboard}
              onBack={() => setCurrentScreen('home')}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              onOpenFindGame={() => setCurrentScreen('find-game')}
              onOpenGameResults={() => setCurrentScreen('game-results')}
              initialTab={gamesInitialTab}
              isLiteMode={isLiteMode}
              canFindGame={canFindGame}
            />
          </Suspense>
        )}
        {currentScreen === 'club' && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <ClubScreen
              favoriteClubId={player?.favorite_club_id ?? null}
              onBack={() => setCurrentScreen('home')}
            />
          </Suspense>
        )}
        {currentScreen === 'compete' && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <CompeteScreen
              dashboardData={effectiveDashboard}
              userId={authUserId || player?.user_id || null}
              playerAccountId={player?.id ?? null}
              player={player}
              onBack={() => setCurrentScreen('home')}
              initialTournamentId={pendingTournamentId}
              onInitialTournamentConsumed={() => setPendingTournamentId(null)}
              onOpenCommunityGroupChat={
                player?.user_id
                  ? (groupId: string) => {
                      setSelectedGroupId(groupId)
                      setCurrentScreen('group-detail')
                    }
                  : undefined
              }
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              mode="compete"
            />
          </Suspense>
        )}
        {currentScreen === 'my-results' && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <CompeteScreen
              dashboardData={effectiveDashboard}
              userId={authUserId || player?.user_id || null}
              playerAccountId={player?.id ?? null}
              player={player}
              onBack={() => setCurrentScreen('home')}
              onOpenCommunityGroupChat={
                player?.user_id
                  ? (groupId: string) => {
                      setSelectedGroupId(groupId)
                      setCurrentScreen('group-detail')
                    }
                  : undefined
              }
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              mode="results"
            />
          </Suspense>
        )}
        {currentScreen === 'learn' && canLearn && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <LearnScreen
              userId={player?.user_id ?? null}
              playerAccountId={player?.id ?? null}
              onBack={() => setCurrentScreen('home')}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              onOpenClub={(clubId: string) => { setSelectedClubId(clubId); setCurrentScreen('club-detail') }}
            />
          </Suspense>
        )}
        {currentScreen === 'find-game' && canFindGame && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <FindGameScreen
              player={player}
              userId={authUserId || player?.user_id || null}
              onBack={() => { const wasGroup = !!createGameForGroupId; setCreateGameForGroupId(null); setCurrentScreen(wasGroup ? 'group-detail' : 'home') }}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              onRefresh={refreshDashboard}
              groupId={createGameForGroupId}
            />
          </Suspense>
        )}
        {currentScreen === 'game-results' && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <FindGameScreen
              player={player}
              userId={authUserId || player?.user_id || null}
              onBack={() => setCurrentScreen('home')}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              onRefresh={refreshDashboard}
              resultsOnly
            />
          </Suspense>
        )}
        {currentScreen === 'clubs-list' && !isLiteMode && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <ClubsListScreen
              playerClubIds={player?.club_ids ?? []}
              favoriteClubId={player?.favorite_club_id ?? null}
              onBack={() => setCurrentScreen('home')}
              onOpenClubDetail={(clubId: string) => { setSelectedClubId(clubId); setCurrentScreen('club-detail') }}
              onSaveFavoriteClub={handleSaveFavoriteClub}
              onToggleClub={async (clubId, add) => {
                if (!player?.id) return
                const updated = await togglePlayerClub(player.id, clubId, add)
                setPlayer(prev => prev ? { ...prev, club_ids: updated } as any : prev)
                if (add && !player.favorite_club_id) {
                  await handleSaveFavoriteClub(clubId)
                } else if (!add && player.favorite_club_id === clubId) {
                  await handleSaveFavoriteClub(updated.length > 0 ? updated[0] : null)
                }
              }}
            />
          </Suspense>
        )}
        {currentScreen === 'club-detail' && selectedClubId && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <ClubDetailScreen
              clubId={selectedClubId}
              onBack={() => setCurrentScreen('clubs-list')}
              isSelected={(player?.club_ids ?? []).includes(selectedClubId)}
              isFavorite={player?.favorite_club_id === selectedClubId}
              onToggleClub={async (cId, add) => {
                if (!player?.id) return
                const updated = await togglePlayerClub(player.id, cId, add)
                setPlayer(prev => prev ? { ...prev, club_ids: updated } as any : prev)
                if (add && !player.favorite_club_id) {
                  await handleSaveFavoriteClub(cId)
                } else if (!add && player.favorite_club_id === cId) {
                  await handleSaveFavoriteClub(updated.length > 0 ? updated[0] : null)
                }
              }}
              onSaveFavoriteClub={handleSaveFavoriteClub}
            />
          </Suspense>
        )}
        {currentScreen === 'profile-view' && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <ProfileViewScreen
              player={player}
              dashboardData={effectiveDashboard}
              userId={authUserId || player?.user_id || null}
              onRefresh={refreshDashboard}
              onOpenGames={(tab?: 'upcoming' | 'history') => {
                if (tab === 'history') {
                  setCurrentScreen('my-results')
                  return
                }
                if (tab) setGamesInitialTab(tab)
                setCurrentScreen('games')
              }}
              onOpenFollowsList={(uid: string) => {
                setFollowsListUserId(uid)
                setFollowsListBackScreen('profile-view')
                setCurrentScreen('follows-list')
              }}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
            />
          </Suspense>
        )}
        {currentScreen === 'profile-edit' && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <ProfileEditScreen
              player={player}
              onLogout={handleLogout}
              onSaveFavoriteClub={handleSaveFavoriteClub}
              onToggleClub={async (clubId, add) => {
                if (!player?.id) return
                const updated = await togglePlayerClub(player.id, clubId, add)
                setPlayer(prev => prev ? { ...prev, club_ids: updated } as any : prev)
                if (add && !player.favorite_club_id) {
                  await handleSaveFavoriteClub(clubId)
                } else if (!add && player.favorite_club_id === clubId) {
                  await handleSaveFavoriteClub(updated.length > 0 ? updated[0] : null)
                }
              }}
              onSaveProfile={handleSaveProfile}
              onOpenInfo={(type) => setShowInfoModal(type)}
            />
          </Suspense>
        )}
        {currentScreen === 'rewards' && player && canRewards && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <RewardsScreen
              player={player}
              onBack={() => setCurrentScreen('home')}
              onOpenGames={() => setCurrentScreen('find-game')}
            />
          </Suspense>
        )}

        {currentScreen === 'invite-friends' && player && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <InviteFriendsScreen
              player={player}
              onBack={() => setCurrentScreen('home')}
            />
          </Suspense>
        )}

        {currentScreen === 'payments' && player && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <PaymentsScreen
              player={player}
              userId={authUserId}
              onBack={() => setCurrentScreen('home')}
            />
          </Suspense>
        )}
        {currentScreen === 'marketplace' && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <MarketplaceScreen
              userId={player.user_id}
              onBack={() => setCurrentScreen('home')}
              onOpenListing={(id) => {
                setSelectedListingId(id)
                setCurrentScreen('marketplace-detail')
              }}
              onCreate={() => {
                setMarketplaceFormListingId(null)
                setCurrentScreen('marketplace-form')
              }}
            />
          </Suspense>
        )}
        {currentScreen === 'marketplace-detail' && selectedListingId && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <MarketplaceDetailScreen
              listingId={selectedListingId}
              myUserId={player.user_id}
              myPlayerAccountId={player.id}
              onBack={() => setCurrentScreen('marketplace')}
              onOpenChat={(conversationId, otherUserId) => {
                setDmConversationId(conversationId)
                setDmOtherUserId(otherUserId)
                setCurrentScreen('direct-chat')
              }}
              onEdit={(id) => {
                setMarketplaceFormListingId(id)
                setCurrentScreen('marketplace-form')
              }}
            />
          </Suspense>
        )}
        {currentScreen === 'marketplace-form' && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <MarketplaceFormScreen
              listingId={marketplaceFormListingId}
              userId={player.user_id}
              playerAccountId={player.id}
              onBack={() => setCurrentScreen('marketplace')}
              onSaved={(id) => {
                setSelectedListingId(id)
                setMarketplaceFormListingId(null)
                setCurrentScreen('marketplace-detail')
              }}
            />
          </Suspense>
        )}
        {currentScreen === 'community' && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <CommunityScreen
              userId={player.user_id}
              playerAccountId={player.id}
              playerAvatar={player.avatar_url}
              playerName={player.name}
              onOpenPlayerProfile={(uid, opts) => openPlayerProfile(uid, opts)}
              onOpenGroup={(groupId: string) => { setSelectedGroupId(groupId); setCurrentScreen('group-detail') }}
              onOpenMessages={() => setCurrentScreen('messages')}
              onOpenMyFollows={() => {
                const uid = player.user_id
                if (!uid) return
                setFollowsListUserId(uid)
                setFollowsListBackScreen('community')
                setCurrentScreen('follows-list')
              }}
            />
          </Suspense>
        )}
        {currentScreen === 'group-detail' && selectedGroupId && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <GroupDetailScreen
              groupId={selectedGroupId}
              userId={player.user_id}
              playerAccountId={player.id}
              playerName={player.name}
              playerAvatar={player.avatar_url}
              playerLevel={player.level}
              onBack={() => setCurrentScreen('community')}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              onCreateGroupGame={(gId: string) => { setCreateGameForGroupId(gId); setCurrentScreen('find-game') }}
            />
          </Suspense>
        )}
        {currentScreen === 'player-profile' && selectedPlayerUserId && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <OtherPlayerProfileScreen
              targetUserId={selectedPlayerUserId}
              preferredAccountId={selectedPlayerAccountId}
              preferredName={selectedPlayerNameHint}
              myUserId={player.user_id}
              onBack={() => setCurrentScreen('community')}
              onOpenFollowsList={(uid: string) => {
                setFollowsListUserId(uid)
                setFollowsListBackScreen('player-profile')
                setCurrentScreen('follows-list')
              }}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
              onOpenDirectMessage={async (otherUserId: string) => {
                const myUid = player.user_id
                if (!myUid) return
                const { getOrCreateConversation } = await import('./lib/directMessages')
                const result = await getOrCreateConversation(myUid, otherUserId)
                if (result.success && result.conversationId) {
                  setDmConversationId(result.conversationId)
                  setDmOtherUserId(otherUserId)
                  setCurrentScreen('direct-chat')
                } else {
                  alert(result.error || t.appUi.openChatFail)
                }
              }}
            />
          </Suspense>
        )}
        {currentScreen === 'follows-list' && followsListUserId && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <FollowsListScreen
              targetUserId={followsListUserId}
              myUserId={player.user_id}
              onBack={() => setCurrentScreen(followsListBackScreen)}
              onOpenPlayerProfile={(uid: string, opts) => openPlayerProfile(uid, opts)}
            />
          </Suspense>
        )}
        {currentScreen === 'messages' && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <MessagesInboxScreen
              userId={player.user_id}
              onBack={() => setCurrentScreen('community')}
              onOpenChat={(conversationId, otherUserId) => {
                setDmConversationId(conversationId)
                setDmOtherUserId(otherUserId)
                setCurrentScreen('direct-chat')
              }}
            />
          </Suspense>
        )}
        {currentScreen === 'direct-chat' && dmConversationId && dmOtherUserId && player?.user_id && (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <DirectChatScreen
              conversationId={dmConversationId}
              myUserId={player.user_id}
              otherUserId={dmOtherUserId}
              onBack={() => setCurrentScreen('messages')}
            />
          </Suspense>
        )}
      </main>

      {/* Bottom Navigation - 3 items like Playtomic */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom z-50">
        <div className="flex items-center justify-around py-2">
          <NavItem 
            icon={Home} 
            label={t.menu.home} 
            active={currentScreen === 'home'} 
            onClick={() => setCurrentScreen('home')} 
          />
          <NavItem 
            icon={Users} 
            label={t.menu.community} 
            active={currentScreen === 'community'} 
            onClick={() => setCurrentScreen('community')} 
          />
          <NavItem 
            icon={User} 
            label={t.menu.profile} 
            active={currentScreen === 'profile-view'} 
            onClick={() => setCurrentScreen('profile-view')} 
          />
        </div>
      </nav>
    </div>
  )
}

// ==================== COMPONENTS ====================

function NavItem({ icon: Icon, label, active, onClick }: {
  icon: any
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center px-6 py-2 rounded-lg transition-all ${
        active 
          ? 'text-red-600' 
          : 'text-gray-400 hover:text-gray-600'
      }`}
    >
      <Icon className={`w-6 h-6 ${active ? 'stroke-[2.5]' : ''}`} />
      <span className={`text-xs mt-1 ${active ? 'font-semibold' : ''}`}>{label}</span>
    </button>
  )
}

function LoginScreen({ phone, setPhone, password, setPassword, showPassword, setShowPassword, error, isLoading, onLogin, onForgotPassword, onRegister }: {
  phone: string
  setPhone: (v: string) => void
  password: string
  setPassword: (v: string) => void
  showPassword: boolean
  setShowPassword: (v: boolean) => void
  error: string
  isLoading: boolean
  onLogin: () => void
  onForgotPassword?: () => void
  onRegister?: () => void
}) {
  const { t, language, setLanguage, languageNames, languageFlags } = useI18n()
  const [langOpen, setLangOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Language selector — top right */}
      <div className="flex justify-end px-4 pt-4">
        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors text-sm"
          >
            <Globe className="w-4 h-4 text-gray-500" />
            <span className="text-lg">{languageFlags[language]}</span>
            <span className="text-gray-700 font-medium">{languageNames[language]}</span>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
          </button>
          {langOpen && (
            <div className="absolute right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden min-w-[160px]">
              {(Object.keys(languageNames) as Array<keyof typeof languageNames>).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang as any)
                    setLangOpen(false)
                  }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors ${language === lang ? 'bg-red-50 text-red-700 font-semibold' : 'text-gray-700'}`}
                >
                  <span className="text-lg">{languageFlags[lang]}</span>
                  <span>{languageNames[lang]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        {/* Logo */}
        <div className="mb-8 animate-fade-in">
          <img 
            src="/logo.png" 
            alt="Padel1" 
            className="h-16 w-auto max-w-[18rem] sm:h-20"
          />
        </div>

        {/* Title */}
        <div className="text-center mb-10 animate-slide-up">
          <h1 className="text-4xl font-black text-gray-900 mb-2">
            {t.common.appName.split(' ')[0]} <span className="text-red-600">{t.common.appName.split(' ')[1]}</span>
          </h1>
          <p className="text-gray-500">{t.common.appTagline}</p>
        </div>

        {/* Login Form — telemóvel obrigatório; PIN/password opcional (contas com password própria) */}
        <div className="w-full max-w-sm space-y-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <div>
            <div className="relative">
              <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder={t.login.phonePlaceholder}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onLogin()}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
              />
            </div>
            <p className="mt-1.5 text-xs text-gray-500">{t.register?.phoneHint || 'Número com indicativo (ex.: +351…)'}</p>
          </div>

          <div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={t.login.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onLogin()}
                className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-gray-500">{t.login.pinOptionalHint}</p>
          </div>

          {onForgotPassword && (
            <div className="flex justify-end -mt-1">
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-sm font-medium text-red-600 hover:underline"
              >
                {t.login.forgotPassword}
              </button>
            </div>
          )}

          <button
            onClick={onLogin}
            disabled={isLoading || !phone.trim()}
            className="w-full py-4 btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {t.login.enter}
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>

          <p className="text-center text-gray-500 text-sm">
            {t.login.helpText}
          </p>

          {onRegister && (
            <div className="text-center pt-2">
              <span className="text-gray-500 text-sm">{t.common.stillNoAccount}</span>
              <button onClick={onRegister} className="text-red-600 font-semibold text-sm hover:underline">
                {t.common.createAccount}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Features */}
      <div className="px-6 pb-8">
        <div className="grid grid-cols-3 gap-3">
          <FeatureCard icon={Trophy} label={t.login.tournaments} />
          <FeatureCard icon={Calendar} label={t.login.bookings} />
          <FeatureCard icon={TrendingUp} label={t.login.rankings} />
        </div>
      </div>
    </div>
  )
}

function ForgotPasswordScreen({
  phone,
  setPhone,
  onBack,
}: {
  phone: string
  setPhone: (v: string) => void
  onBack: () => void
}) {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleSend = async () => {
    setError('')
    setSending(true)
    try {
      const prepared = await prepareEmailRecovery(phone, email)
      if (!prepared.ok) {
        if (prepared.reason === 'not_found') setError(t.common.phoneNotFound)
        else if (prepared.reason === 'invalid_phone') setError(t.auth.invalidPhone)
        else if (prepared.reason === 'invalid_email') setError(t.login.invalidRecoveryEmail)
        else if (prepared.reason === 'email_in_use') setError(t.login.recoveryEmailInUse)
        else setError(prepared.message || t.login.sendResetError)
        return
      }

      const redirectTo = `${window.location.origin}/reset-password`
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(prepared.email, {
        redirectTo,
      })
      if (resetError) {
        setError(resetError.message || t.login.sendResetError)
        return
      }
      setSent(true)
    } catch (err: any) {
      console.error('Forgot password email recovery error:', err)
      setError(err?.message || t.login.sendResetError)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.login.backToLogin}
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="mb-6">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto">
            <KeyRound className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <div className="text-center mb-8 max-w-sm">
          <h1 className="text-2xl font-black text-gray-900 mb-2">{t.login.forgotTitle}</h1>
          <p className="text-gray-500 text-sm">{t.login.forgotSubtitle}</p>
        </div>

        <div className="w-full max-w-sm space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {sent ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center space-y-3">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto" />
              <p className="text-green-800 text-sm">{t.login.resetEmailSent}</p>
              <button
                type="button"
                onClick={onBack}
                className="text-sm font-semibold text-red-600 hover:underline"
              >
                {t.login.backToLogin}
              </button>
            </div>
          ) : (
            <>
              <div>
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder={t.login.phonePlaceholder}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                  />
                </div>
                <p className="mt-1.5 text-xs text-gray-500">{t.register?.phoneHint || 'Número com indicativo (ex.: +351…)'}</p>
              </div>

              <div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={t.register?.emailPlaceholder || 'email@exemplo.com'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && phone && email && handleSend()}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                  />
                </div>
                <p className="mt-1.5 text-xs text-gray-500">{t.login.recoveryEmailHint}</p>
              </div>

              <button
                type="button"
                onClick={handleSend}
                disabled={sending || !phone || !email}
                className="w-full py-4 btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              >
                {sending ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Mail className="w-5 h-5" />
                    {t.login.sendResetLink}
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function ResetPasswordScreen({
  onDone,
  onBackToLogin,
}: {
  onDone: () => void | Promise<void>
  onBackToLogin: () => void | Promise<void>
}) {
  const { t } = useI18n()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSave = async () => {
    setError('')
    if (!validateNewAccessPin(newPassword)) {
      setError(t.register.passwordMin)
      return
    }
    if (newPassword !== confirmPassword) {
      setError(t.register.passwordsMismatch)
      return
    }
    setSaving(true)
    try {
      const { error: updateError, data: updated } = await supabase.auth.updateUser({
        password: toAuthPassword(newPassword),
      })
      if (updateError) throw updateError
      const uid = updated?.user?.id
      if (uid) {
        await supabase
          .from('player_accounts')
          .update({ has_custom_password: true })
          .eq('user_id', uid)
      }
      setSuccess(true)
      setTimeout(() => {
        void onDone()
      }, 1200)
    } catch (err: any) {
      setError(err?.message || t.login.resetError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={() => void onBackToLogin()}
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.login.backToLogin}
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="mb-6">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <div className="text-center mb-8 max-w-sm">
          <h1 className="text-2xl font-black text-gray-900 mb-2">{t.login.resetTitle}</h1>
          <p className="text-gray-500 text-sm">{t.login.resetSubtitle}</p>
        </div>

        <div className="w-full max-w-sm space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
              <p className="text-green-800 text-sm">{t.login.passwordUpdated}</p>
            </div>
          )}

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={4}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder={t.login.newPasswordPlaceholder}
              autoComplete="new-password"
              className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={4}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value.replace(/\D/g, '').slice(0, 4))}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder={t.register.confirmPassword}
              autoComplete="new-password"
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
            />
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || success || !newPassword || !confirmPassword}
            className="w-full py-4 btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              t.login.savePassword
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <div className="card p-3 text-center">
      <Icon className="w-6 h-6 text-red-600 mx-auto mb-1" />
      <p className="text-xs text-gray-600">{label}</p>
    </div>
  )
}

// Helpers de UI (formatDate, cards, etc.) → components/shared/matchUi.tsx
// CompeteScreen, FindGameScreen, GamesScreen → components/screens/ (React.lazy)

// ==================== REWARDS SCREEN ====================
// PaymentsScreen, RewardsScreen e RankingsScreen foram extraídos para
// src/components/screens/ e são carregados sob demanda (React.lazy).

// ==================== HOME: Nível + Ranking 12m ====================

function LevelAndRankingCards({
  player,
  userId,
  onOpenRankings,
  levelLabel,
  reliabilityLabel,
}: {
  player: PlayerAccount | null
  userId: string | null
  onOpenRankings: () => void
  levelLabel: string
  reliabilityLabel: string
}) {
  const { t } = useI18n()
  const [rank12m, setRank12m] = useState<{ position: number; totalPoints: number; totalPlayers: number } | null>(null)
  const [rankLoading, setRankLoading] = useState(false)

  useEffect(() => {
    if (!userId) {
      setRank12m(null)
      return
    }
    let active = true
    setRankLoading(true)
    const gender =
      (player?.gender as 'male' | 'female' | null | undefined) ||
      (player?.player_category?.startsWith('M') ? 'male' : null) ||
      (player?.player_category?.startsWith('F') ? 'female' : null) ||
      null
    ;(async () => {
      try {
        const { fetchMyRolling12mRank } = await import('./lib/rankingEngine')
        const data = await fetchMyRolling12mRank(userId, { gender })
        if (active) setRank12m(data)
      } catch (err) {
        console.error('[Home] Error fetching 12m rank:', err)
        if (active) setRank12m(null)
      } finally {
        if (active) setRankLoading(false)
      }
    })()
    return () => { active = false }
  }, [userId, player?.gender, player?.player_category])

  const colors = levelColors(player?.level)
  const hasGradient = colors && colors.hex !== '#e5e7eb'
  const bgStyle = hasGradient
    ? { background: `linear-gradient(135deg, ${colors.hex} 0%, ${colors.hexTo} 100%)` }
    : {}
  const gameCategory = playerGameCategoryLabel(player?.player_category)

  const positionLabel =
    rank12m && rank12m.position > 0
      ? (rank12m.position === 1 ? '🥇' : rank12m.position === 2 ? '🥈' : rank12m.position === 3 ? '🥉' : `#${rank12m.position}`)
      : '—'

  return (
    <div className="grid grid-cols-2 gap-2">
      <div
        className={`rounded-xl shadow-sm overflow-hidden p-4 ${!hasGradient ? 'bg-gradient-to-br from-red-50 to-red-100' : ''}`}
        style={bgStyle}
      >
        <p className={`text-xs font-medium mb-1 ${hasGradient ? 'text-white/80' : 'text-gray-500'}`}>{levelLabel}</p>
        <div className="flex items-center gap-2 flex-wrap">
          <p className={`text-3xl font-bold leading-none ${hasGradient ? 'text-white' : 'text-red-600'}`}>
            {player?.level?.toFixed(2) || '3.00'}
          </p>
          {gameCategory && (
            <span className="inline-flex items-center px-2.5 py-1 bg-amber-500 rounded-lg shadow-sm text-base font-bold text-white leading-none">
              {gameCategory}
            </span>
          )}
        </div>
        <p className={`text-[11px] mt-2 flex items-center gap-1 ${hasGradient ? 'text-white/90' : 'text-gray-600'}`}>
          <span>📊</span> {reliabilityLabel} {player?.level_reliability_percent?.toFixed(0) ?? '85'}%
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenRankings}
        className="rounded-xl shadow-sm overflow-hidden p-4 bg-gradient-to-br from-rose-500 to-rose-700 text-left hover:shadow-md transition-shadow"
      >
        <p className="text-xs font-medium mb-1 text-white/80">{t.miscUi.rankingPadel1}</p>
        {rankLoading ? (
          <div className="w-5 h-5 border-2 border-white/70 border-t-transparent rounded-full animate-spin mt-1" />
        ) : (
          <>
            <p className="text-3xl font-bold leading-none text-white">{positionLabel}</p>
            <p className="text-[11px] mt-2 text-white/90">
              {rank12m && rank12m.position > 0
                ? fmt(t.appUi.rankSummary, { pts: Math.round(rank12m.totalPoints), n: rank12m.totalPlayers })
                : t.appUi.noPointsYet}
            </p>
          </>
        )}
      </button>
    </div>
  )
}

// ==================== HOME SCREEN ====================

function HomeScreen({
  player,
  dashboardData,
  userId,
  onRefresh,
  onOpenClub,
  onOpenCompete,
  onOpenMyResults,
  onOpenLearn,
  onOpenGames,
  onOpenFollowsList,
  onOpenPlayerProfile,
  onOpenFindGame,
  onOpenRewards,
  onOpenInviteFriends,
  onOpenBooking,
  onOpenTournamentDetail,
  onSaveFavoriteClub,
  onToggleClub,
  onOpenClubsList,
  onOpenClubDetail,
  onOpenRankings,
  onOpenGameResults,
  onOpenMarketplace,
  isLiteMode = false,
  canBook = true,
  canFindGame = true,
  canLearn = true,
  canRewards = true,
}: {
  player: PlayerAccount | null
  dashboardData: PlayerDashboardData | null
  userId: string | null
  onRefresh: () => Promise<void>
  onOpenClub: () => void
  onOpenCompete: () => void
  onOpenMyResults: () => void
  onOpenTournamentDetail: (tournamentId: string) => void
  onOpenLearn: () => void
  onOpenGames: (tab?: 'upcoming' | 'history') => void
  onOpenFollowsList: (userId: string) => void
  onOpenPlayerProfile: (userId: string, opts?: { accountId?: string | null; nameHint?: string | null }) => void
  onOpenFindGame: () => void
  onOpenRewards: () => void
  onOpenInviteFriends: () => void
  onOpenBooking: () => void
  onSaveFavoriteClub: (clubId: string | null) => Promise<void>
  onToggleClub: (clubId: string, add: boolean) => Promise<void>
  onOpenClubsList: () => void
  onOpenClubDetail: (clubId: string) => void
  onOpenRankings: () => void
  onOpenGameResults: () => void
  onOpenMarketplace: () => void
  isLiteMode?: boolean
  canBook?: boolean
  canFindGame?: boolean
  canLearn?: boolean
  canRewards?: boolean
}) {
  const { t, language } = useI18n()
  const [followingCount, setFollowingCount] = useState(0)
  const [followersCount, setFollowersCount] = useState(0)
  const [nearbyFullClubs, setNearbyFullClubs] = useState<NearbyFullClub[]>([])
  const [nearbyClubsDismissed, setNearbyClubsDismissed] = useState(false)
  const [activatingClubId, setActivatingClubId] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return
    getFollowingCount(userId).then(setFollowingCount)
    getFollowersCount(userId).then(setFollowersCount)
  }, [userId])

  useEffect(() => {
    const lat = (player as any)?.lat
    const lng = (player as any)?.lng
    if (lat == null || lng == null) return
    let active = true
    fetchNearbyFullClubs(Number(lat), Number(lng), 50).then((clubs) => {
      if (!active) return
      const already = new Set(player?.club_ids || [])
      setNearbyFullClubs(clubs.filter((c) => !already.has(c.id)))
    })
    return () => { active = false }
  }, [player?.lat, player?.lng, player?.club_ids])

  const handleActivateNearbyClub = async (clubId: string) => {
    setActivatingClubId(clubId)
    try {
      await onToggleClub(clubId, true)
      setNearbyFullClubs((prev) => prev.filter((c) => c.id !== clubId))
    } finally {
      setActivatingClubId(null)
    }
  }

  const handlePlayerClick = async (playerName: string) => {
    if (!playerName || isLikelyTeamLabel(playerName)) return
    const { findPlayerAccountByName } = await import('./lib/classes')
    const acc = await findPlayerAccountByName(playerName)
    if (acc?.user_id) {
      onOpenPlayerProfile(acc.user_id, { accountId: acc.id, nameHint: playerName })
    }
  }

  // Available open games for player's level
  const [homeOpenGames, setHomeOpenGames] = useState<import('./lib/openGames').OpenGame[]>([])
  const [homeOpenGamesLoading, setHomeOpenGamesLoading] = useState(false)

  useEffect(() => {
    if (!userId || !player?.level) return
    let active = true
    const load = async () => {
      setHomeOpenGamesLoading(true)
      try {
        const { fetchHomeOpenGames } = await import('./lib/openGames')
        const data = await fetchHomeOpenGames(player.level!, userId)
        if (active) setHomeOpenGames(data)
      } catch (err) {
        console.error('[Home] Error fetching open games for level:', err)
      }
      if (active) setHomeOpenGamesLoading(false)
    }
    load()
    return () => { active = false }
  }, [userId, player?.level, dashboardData?.upcomingMatches?.length])

  const d = dashboardData
  const name = d?.playerName || player?.name?.split(' ')[0] || t.common.player
  const wins = d?.stats.wins ?? player?.wins ?? 0
  const draws = d?.stats?.draws ?? 0
  const points = d?.leagueStandings?.[0]?.points ?? player?.points ?? 0
  const upcomingMatches = d?.upcomingMatches ?? []
  const upcomingTournaments = d?.upcomingTournaments ?? []

  const totalMatches = d?.stats?.totalMatches ?? 0
  const losses = d?.stats?.losses ?? 0
  const winRate = d?.stats?.winRate ?? 0
  const bio = player?.bio || ''
  const truncatedBio = bio.length > 160 ? bio.substring(0, 160) + '...' : bio

  // Reward points - fetch from player_rewards
  const [rewardData, setRewardData] = useState<{ totalPoints: number; tier: string } | null>(null)
  const [welcomeStatus, setWelcomeStatus] = useState<{
    welcomePackClaimed: boolean
    emailVerified: boolean
    pushOk: boolean
  } | null>(null)
  const [welcomeBusy, setWelcomeBusy] = useState<'push' | null>(null)
  const [welcomeMsg, setWelcomeMsg] = useState<string | null>(null)
  const [showWelcomeEmailPanel, setShowWelcomeEmailPanel] = useState(false)
  const [raceMy, setRaceMy] = useState<{ rank: number | null; points: number; eligible: boolean } | null>(null)
  const [emailLanding, setEmailLanding] = useState<{ text: string; error: boolean } | null>(null)

  useEffect(() => {
    if (player?.id) {
      import('./lib/openGames').then(({ fetchPlayerRewards, retroactivelyAwardMissingRewards }) => {
        // First, retroactively fix any missing rewards, then fetch updated data
        retroactivelyAwardMissingRewards(player.id)
          .then(() => fetchPlayerRewards(player.id))
          .then(data => setRewardData(data))
          .catch(err => console.error('[Rewards] Error loading rewards:', err))
      })
      import('./lib/welcomeReferral').then(({ fetchWelcomeStatus, evaluateWelcomeAndReferral }) => {
        evaluateWelcomeAndReferral(player.id)
          .then(() => fetchWelcomeStatus(player.id))
          .then((s) => {
            if (s) setWelcomeStatus({
              welcomePackClaimed: s.welcomePackClaimed,
              emailVerified: s.emailVerified,
              pushOk: s.pushOk,
            })
          })
          .catch(() => null)
      })
    }
  }, [player?.id])

  const rewardPoints = rewardData?.totalPoints ?? player?.total_reward_points ?? 0

  const refreshWelcomeStatus = async () => {
    if (!player?.id) return
    const { fetchWelcomeStatus, evaluateWelcomeAndReferral } = await import('./lib/welcomeReferral')
    const evalResult = await evaluateWelcomeAndReferral(player.id)
    const s = await fetchWelcomeStatus(player.id)
    if (s) {
      setWelcomeStatus({
        welcomePackClaimed: s.welcomePackClaimed,
        emailVerified: s.emailVerified,
        pushOk: s.pushOk,
      })
    }
    if (evalResult.welcome?.success && evalResult.welcome.claimed) {
      setWelcomeMsg(fmt(t.appUi.welcomeAwarded, { n: evalResult.welcome.points || 100 }))
      const { fetchPlayerRewards } = await import('./lib/openGames')
      const data = await fetchPlayerRewards(player.id)
      setRewardData(data)
    }
  }

  useEffect(() => {
    if (!player?.id || !canRewards) {
      setRaceMy(null)
      return
    }
    let cancelled = false
    import('./lib/monthlyRace').then(({ fetchMonthlyRace }) =>
      fetchMonthlyRace().then((r) => {
        if (cancelled) return
        setRaceMy(r?.my ? { rank: r.my.rank, points: r.my.points, eligible: r.my.eligible } : null)
      }),
    )
    return () => { cancelled = true }
  }, [player?.id, canRewards, welcomeStatus?.welcomePackClaimed, welcomeStatus?.emailVerified, welcomeStatus?.pushOk])

  useEffect(() => {
    if (!player?.id) return
    const params = new URLSearchParams(window.location.search)
    const status = params.get('email_verified')
    if (!status) return
    const reason = params.get('reason')
    params.delete('email_verified')
    params.delete('reason')
    params.delete('lang')
    const qs = params.toString()
    window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
    if (status === 'ok') {
      setEmailLanding({ text: t.emailVerify.landingOk, error: false })
      void refreshWelcomeStatus().then(() => onRefresh())
    } else {
      setEmailLanding({
        text: reason === 'email_in_use' ? t.emailVerify.landingInUse : t.emailVerify.landingError,
        error: true,
      })
    }
  }, [player?.id])

  useEffect(() => {
    if (!player?.id) return
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') void refreshWelcomeStatus()
    }
    document.addEventListener('visibilitychange', refreshIfVisible)
    window.addEventListener('focus', refreshIfVisible)
    return () => {
      document.removeEventListener('visibilitychange', refreshIfVisible)
      window.removeEventListener('focus', refreshIfVisible)
    }
  }, [player?.id])

  const handleWelcomeEnablePush = async () => {
    if (!player?.id) return
    setWelcomeBusy('push')
    setWelcomeMsg(null)
    try {
      const ok = await subscribeToPush(player.id)
      if (ok) {
        await refreshWelcomeStatus()
        setWelcomeMsg(t.appUi.welcomePushOn)
      } else {
        setWelcomeMsg(t.appUi.welcomePushFail)
      }
    } finally {
      setWelcomeBusy(null)
    }
  }

  const [homePartnerInvites, setHomePartnerInvites] = useState<PartnerInvite[]>([])
  const [homeOutgoingPartner, setHomeOutgoingPartner] = useState<OutgoingPartnerItem[]>([])
  const [homePartnerInvitesLoading, setHomePartnerInvitesLoading] = useState(false)
  const homePartnerActionCount = homePartnerInvites.length + homeOutgoingPartner.length

  const loadHomePartnerInvites = useCallback(async () => {
    if (!player?.id) {
      setHomePartnerInvites([])
      setHomeOutgoingPartner([])
      return
    }
    setHomePartnerInvitesLoading(true)
    try {
      const inbox = await fetchPartnerMatchInbox(player.id)
      setHomePartnerInvites(inbox.incoming)
      setHomeOutgoingPartner(inbox.outgoing)
    } catch {
      setHomePartnerInvites([])
      setHomeOutgoingPartner([])
    } finally {
      setHomePartnerInvitesLoading(false)
    }
  }, [player?.id])

  useEffect(() => {
    if (!player?.id) return
    void loadHomePartnerInvites()
    const interval = window.setInterval(() => void loadHomePartnerInvites(), 25000)
    const onVis = () => {
      if (document.visibilityState === 'visible') void loadHomePartnerInvites()
    }
    document.addEventListener('visibilitychange', onVis)
    const inviteeFilter = userId
      ? `invitee_user_id=eq.${userId}`
      : `invitee_player_account_id=eq.${player.id}`
    const requesterFilter = userId
      ? `requester_user_id=eq.${userId}`
      : `requester_player_account_id=eq.${player.id}`
    const channel = supabase
      .channel(`home-partner-invites-${userId ?? player.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'partner_match_invites',
          filter: inviteeFilter,
        },
        () => void loadHomePartnerInvites(),
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'partner_match_invites',
          filter: requesterFilter,
        },
        () => void loadHomePartnerInvites(),
      )
      .subscribe()
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVis)
      void supabase.removeChannel(channel)
    }
  }, [player?.id, userId, loadHomePartnerInvites])

  const handleHomeAcceptPartnerInvite = async (inv: PartnerInvite) => {
    try {
      const result = await acceptPartnerInvite(inv.id)
      await loadHomePartnerInvites()
      await onRefresh()
      alert(
        result?.awaitingConfirmation
          ? fmt(t.appUi.acceptedAwait, { name: result.requesterName || t.appUi.thePartner })
          : ((t as any).partner?.pairCreatedSuccess || 'Dupla criada e inscrita com sucesso.'),
      )
    } catch (error: any) {
      alert(error?.message || (t as any).partner?.acceptError || 'Não foi possível aceitar o convite.')
    }
  }

  const handleHomeDeclinePartnerInvite = async (inv: PartnerInvite) => {
    try {
      await declinePartnerInvite(inv.id)
      await loadHomePartnerInvites()
      await onRefresh()
    } catch (error: any) {
      alert(error?.message || (t as any).partner?.declineError || 'Não foi possível recusar o convite.')
    }
  }

  const handleHomeConfirmPartnerMatch = async (inviteId: string) => {
    try {
      const result = await confirmPartnerMatch(inviteId)
      await loadHomePartnerInvites()
      await onRefresh()
      const checkoutUrl = sanitizePartnerCheckoutUrl(result?.checkoutUrl, result?.payAtClub)
      if (checkoutUrl) {
        window.open(checkoutUrl, '_blank', 'noopener,noreferrer')
      }
      alert(
        result?.payAtClub || !checkoutUrl
          ? ((t as any).partner?.pairCreatedPayAtClub || 'Inscrição da dupla confirmada! Paga no clube.')
          : ((t as any).partner?.pairCreatedPayment || 'Inscrição criada. Completa o pagamento para confirmar.'),
      )
    } catch (error: any) {
      alert(error?.message || t.appUi.confirmRegFail)
    }
  }

  const [homeTournamentInvites, setHomeTournamentInvites] = useState<{ tournament_id: string; status: string; tournament_name?: string; tournament_start_date?: string; tournament_image_url?: string | null }[]>([])
  const [homeTournamentInvitesLoading, setHomeTournamentInvitesLoading] = useState(false)

  useEffect(() => {
    if (!player?.id) return
    let active = true
    setHomeTournamentInvitesLoading(true)
    fetchMyTournamentInvites(player.id).then(list => {
      if (active) {
        setHomeTournamentInvites(list.filter(i => i.status === 'pending'))
        setHomeTournamentInvitesLoading(false)
      }
    }).catch(() => {
      if (active) setHomeTournamentInvitesLoading(false)
    })
    return () => { active = false }
  }, [player?.id])

  const handleTournamentInviteDecline = async (tournamentId: string) => {
    if (!player?.id) return
    await updateTournamentInviteStatus(player.id, tournamentId, 'declined')
    setHomeTournamentInvites(prev => prev.filter(i => i.tournament_id !== tournamentId))
  }

  // Determinar nível de reward
  const getRewardTier = (pts: number) => {
    if (pts >= 2000) return { name: 'Diamond', emoji: '💎', bgColor: 'bg-gradient-to-br from-cyan-50 to-cyan-100', textColor: 'text-cyan-700' }
    if (pts >= 1000) return { name: 'Platinum', emoji: '🏅', bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100', textColor: 'text-purple-700' }
    if (pts >= 400) return { name: 'Gold', emoji: '🥇', bgColor: 'bg-gradient-to-br from-yellow-50 to-amber-100', textColor: 'text-amber-700' }
    return { name: 'Silver', emoji: '🥈', bgColor: 'bg-gradient-to-br from-gray-100 to-gray-200', textColor: 'text-gray-700' }
  }

  const rewardTier = getRewardTier(rewardPoints)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Clubes Full perto (raio 50 km) */}
      {!nearbyClubsDismissed && nearbyFullClubs.length > 0 && (
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <p className="text-sm font-bold text-gray-900">{t.appUi.nearbyTitle}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {fmt(nearbyFullClubs.length > 1 ? t.appUi.nearbyMany : t.appUi.nearbyOne, { n: nearbyFullClubs.length })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNearbyClubsDismissed(true)}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              {t.common.close}
            </button>
          </div>
          <div className="space-y-2">
            {nearbyFullClubs.slice(0, 5).map((club) => (
              <div
                key={club.id}
                className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 p-3"
              >
                <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                  {club.logo_url ? (
                    <img src={club.logo_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Building2 className="w-5 h-5" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{club.name}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {club.distance_km} {t.miscUi.km}{club.city ? ` · ${club.city}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={activatingClubId === club.id}
                  onClick={() => handleActivateNearbyClub(club.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {activatingClubId === club.id ? '...' : 'Activar'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions — Reservar 1º à esquerda se ≥1 clube com manager */}
      <div className={`grid ${canBook ? 'grid-cols-7' : 'grid-cols-6'} gap-1 sm:gap-2`}>
        {canBook && (
          <ActionButton icon={Calendar} label={t.home.book} color="lime" onClick={onOpenBooking} />
        )}
        <ActionButton icon={Trophy} label={t.home.tournaments} color="amber" onClick={onOpenCompete} />
        <ActionButton icon={Gamepad2} label={t.home.findGame} color="purple" emoji="🎾" onClick={onOpenFindGame} />
        <ActionButton icon={Target} label={t.results.title} color="rose" emoji="📊" onClick={onOpenMyResults} />
        <ActionButton icon={Target} label={t.common.quickResult} color="emerald" emoji="✍️" onClick={onOpenGameResults} />
        <ActionButton icon={TrendingUp} label={t.home.rankings} color="rose" onClick={onOpenRankings} />
        <ActionButton
          icon={ShoppingBag}
          label={t.menu.marketplace}
          color="navy"
          onClick={onOpenMarketplace}
        />
      </div>

      {/* Padel1 Store */}
      <a
        href={PADEL1_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        style={{
          background: 'linear-gradient(135deg, #0B1B2B 0%, #0E2A3F 55%, #123A52 100%)',
        }}
      >
        <div className="flex items-center gap-3 p-4">
          <img
            src="/logo-dark.jpg"
            alt="Padel1 Store"
            className="h-10 w-auto max-w-[7.5rem] flex-shrink-0 rounded-md"
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-cyan-300">{t.menu.proStore}</p>
            <p className="text-sm text-cyan-100/80 mt-0.5">{t.home.storeCardDesc}</p>
            <span className="inline-flex items-center gap-1 mt-2 text-xs font-bold uppercase tracking-wide text-[#0B1B2B] bg-[#F5C518] px-2.5 py-1 rounded-md">
              {t.home.storeBannerCta}
              <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        </div>
      </a>

      {/* Profile Card - Foto + Nome + Bio */}
      <div className="card p-5">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            {player?.avatar_url ? (
              <img
                src={player.avatar_url}
                alt="Avatar"
                className="w-20 h-20 rounded-full object-cover border-4 border-red-100"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-padel flex items-center justify-center">
                <span className="text-white font-bold text-2xl">
                  {player?.name?.charAt(0)?.toUpperCase() || 'P'}
                </span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-xl text-gray-900">{player?.name || name || t.common.player}</h2>
            {truncatedBio && (
              <p className="text-sm text-gray-600 mt-1 leading-relaxed">{truncatedBio}</p>
            )}
          </div>
        </div>
      </div>

      {/* Nível (estreito) + Ranking 12 meses lado a lado */}
      <LevelAndRankingCards
        player={player}
        userId={userId}
        onOpenRankings={onOpenRankings}
        levelLabel={t.home.level}
        reliabilityLabel={t.home.reliability}
      />

      {/* Estatísticas - Jogos, Vitórias, %, A seguir, Seguidores */}
      <div className="grid grid-cols-5 gap-2">
        <div className="card p-3 text-center">
          <p className="text-lg mb-0.5">🎾</p>
          <p className="text-xl font-bold text-gray-900">{totalMatches}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{t.home.games}</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-lg mb-0.5">🏆</p>
          <p className="text-xl font-bold text-green-600">{wins}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{t.home.wins}</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-lg mb-0.5">📊</p>
          <p className="text-xl font-bold text-blue-600">{winRate}%</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{t.home.wins} %</p>
        </div>
        <div className="card p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => userId && onOpenFollowsList(userId)}>
          <p className="text-lg mb-0.5">👀</p>
          <p className="text-xl font-bold text-gray-900">{followingCount}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{t.home.following}</p>
        </div>
        <div className="card p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => userId && onOpenFollowsList(userId)}>
          <p className="text-lg mb-0.5">❤️</p>
          <p className="text-xl font-bold text-red-600">{followersCount}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 font-medium">{t.home.followers}</p>
        </div>
      </div>

      {emailLanding && (
        <div
          className={`rounded-xl px-4 py-3 text-base font-medium flex items-start justify-between gap-3 ${
            emailLanding.error ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-green-50 text-green-800 border border-green-200'
          }`}
        >
          <span>{emailLanding.text}</span>
          <button type="button" onClick={() => setEmailLanding(null)} className="text-lg leading-none px-1" aria-label="close">×</button>
        </div>
      )}

      {/* Welcome Pack banner — só se ainda não claimed */}
      {canRewards && welcomeStatus && !welcomeStatus.welcomePackClaimed && (
        <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4 space-y-3 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-lg font-bold text-gray-900 flex items-center gap-1.5">
                <span>🎁</span> {t.appUi.packTitle}
              </p>
              <p className="text-base text-gray-600 mt-0.5">
                {t.appUi.packDesc}
              </p>
            </div>
          </div>
          {!welcomeStatus.emailVerified && (
            <p className="text-base font-semibold text-amber-900 bg-amber-100 rounded-xl px-3 py-2.5 leading-snug">
              {t.appUi.packFixEmail}
            </p>
          )}
          <ul className="space-y-3">
            <li className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-base font-medium ${welcomeStatus.emailVerified ? 'text-green-700' : 'text-gray-900'}`}>
                  {welcomeStatus.emailVerified ? '✓' : '○'} {t.appUi.packEmail}
                </span>
                {!welcomeStatus.emailVerified && !showWelcomeEmailPanel && (
                  <button
                    type="button"
                    onClick={() => setShowWelcomeEmailPanel(true)}
                    className="min-h-[44px] text-base font-semibold px-4 rounded-xl bg-white border border-amber-300 text-amber-800 hover:bg-amber-50"
                  >
                    {t.appUi.packVerify}
                  </button>
                )}
              </div>
              {!welcomeStatus.emailVerified && showWelcomeEmailPanel && player?.id && (
                <EmailVerifyPanel
                  playerAccountId={player.id}
                  currentEmail={player.email}
                  onVerified={async () => {
                    setShowWelcomeEmailPanel(false)
                    await refreshWelcomeStatus()
                    await onRefresh()
                  }}
                />
              )}
            </li>
            <li className="flex items-center justify-between gap-2">
              <span className={`text-base font-medium ${welcomeStatus.pushOk ? 'text-green-700' : 'text-gray-900'}`}>
                {welcomeStatus.pushOk ? '✓' : '○'} {t.appUi.packPush}
              </span>
              {!welcomeStatus.pushOk && (
                <button
                  type="button"
                  disabled={welcomeBusy === 'push'}
                  onClick={handleWelcomeEnablePush}
                  className="min-h-[44px] text-base font-semibold px-4 rounded-xl bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {welcomeBusy === 'push' ? '…' : t.appUi.packEnable}
                </button>
              )}
            </li>
          </ul>
          {welcomeMsg && (
            <p className="text-base text-amber-900 bg-amber-100/60 rounded-xl px-3 py-2">{welcomeMsg}</p>
          )}
        </div>
      )}

      {/* Pontos Reward + Medalhas */}
      {canRewards && (!isLiteMode || !canBook) && (
      <div className={`rounded-xl shadow-sm overflow-hidden p-5 ${rewardTier.bgColor} cursor-pointer hover:shadow-md transition-shadow`} onClick={onOpenRewards}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-medium mb-1 flex items-center gap-1.5 ${rewardTier.textColor}`}>
              <span className="text-lg">{rewardTier.emoji}</span> {t.home.rewardPoints} · {rewardTier.name}
            </p>
            <p className={`text-4xl font-bold ${rewardTier.textColor}`}>{rewardPoints}</p>
          </div>
          <div className="flex items-center gap-2">
            {wins >= 50 && <span className="text-3xl" title={`50+ ${t.home.wins}`}>🏆</span>}
            {wins >= 100 && <span className="text-3xl" title={`100+ ${t.home.wins}`}>🥇</span>}
            {totalMatches >= 100 && <span className="text-3xl" title={`100+ ${t.home.games}`}>⭐</span>}
          </div>
        </div>
        {raceMy && (
          <div className="mt-3 rounded-lg bg-white/80 border border-black/5 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-semibold text-gray-900">🏆 {t.monthlyRace.title}</span>
              <span className="text-base font-bold text-gray-900">
                {raceMy.rank ? `#${raceMy.rank}` : '—'} · {fmt(t.monthlyRace.points, { n: raceMy.points })}
              </span>
            </div>
            {!raceMy.rank && <p className="text-[15px] text-gray-700 mt-0.5">{t.monthlyRace.notRanked}</p>}
            {!raceMy.eligible && <p className="text-[15px] text-gray-700 mt-0.5">{t.monthlyRace.homeMissing}</p>}
          </div>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onOpenRewards() }}
          className={`mt-3 w-full py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all
            ${rewardTier.textColor === 'text-cyan-700' ? 'bg-cyan-600 text-white hover:bg-cyan-700' :
              rewardTier.textColor === 'text-purple-700' ? 'bg-purple-600 text-white hover:bg-purple-700' :
              rewardTier.textColor === 'text-amber-700' ? 'bg-amber-600 text-white hover:bg-amber-700' :
              'bg-gray-600 text-white hover:bg-gray-700'}`}
        >
          🎁 {t.home.spendPoints}
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onOpenInviteFriends() }}
          className="mt-2 w-full py-2.5 rounded-lg bg-white/80 hover:bg-white text-sm font-semibold text-gray-900 flex items-center justify-center gap-2 border border-black/5 transition-colors"
        >
          🤝 {t.invite.title}
        </button>
      </div>
      )}
      {!(canRewards && (!isLiteMode || !canBook)) && player && (
      <div className="rounded-xl shadow-sm overflow-hidden p-5 bg-gradient-to-br from-gray-50 to-gray-100">
        <p className="text-sm font-medium mb-1 flex items-center gap-1.5 text-gray-700">
          <span className="text-lg">🎁</span> Rewards
        </p>
        <p className="text-xs text-gray-500">{t.invite.cardDesc}</p>
        <button
          type="button"
          onClick={onOpenInviteFriends}
          className="mt-3 w-full py-2.5 rounded-lg bg-white hover:bg-gray-50 text-sm font-semibold text-gray-900 flex items-center justify-center gap-2 border border-black/5 transition-colors"
        >
          🤝 {t.invite.title}
        </button>
      </div>
      )}

      {/* Próximos Jogos — cards full-width (mesma card que Jogos Abertos) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span>📅</span> {t.home.upcomingGames}
          </h2>
          <button onClick={() => onOpenGames('upcoming')} className="text-red-600 text-sm font-medium flex items-center gap-1">
            {t.home.viewAll} <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        {upcomingMatches.length > 0 ? (
          <div className="space-y-3">
            {upcomingMatches.map((match) => (
              <div key={match.id} className="w-full">
                {match.is_open_game && match.open_game_id ? (
                  <OpenGameCard
                    gameId={match.open_game_id}
                    match={match}
                    userId={player?.user_id}
                    playerAccountId={player?.id}
                    onRefresh={onRefresh}
                    fullWidth
                    playerLevel={player?.level}
                  />
                ) : (
                  <GameCardPlaytomic
                    match={match}
                    fullWidth
                    currentPlayerAvatar={player?.avatar_url}
                    currentPlayerName={player?.name}
                    onPlayerClick={handlePlayerClick}
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-6 text-center">
            <span className="text-4xl mb-2 block">🎾</span>
            <p className="text-gray-700 font-medium">{t.home.noGamesScheduled}</p>
            <p className="text-sm text-gray-500 mt-1">{t.home.enrollTournament}</p>
          </div>
        )}
      </div>

      {/* Jogos Abertos — só com lugares; cheios saem daqui */}
      {canFindGame && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span>🎾</span> {t.home.openGamesTitle}
            </h2>
            <button onClick={onOpenFindGame} className="text-red-600 text-sm font-medium flex items-center gap-1">
              {t.home.viewAll} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {homeOpenGamesLoading ? (
            <div className="card p-6 text-center">
              <div className="animate-spin w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full mx-auto"></div>
              <p className="text-sm text-gray-500 mt-2">{t.common.loadingGames}</p>
            </div>
          ) : homeOpenGames.length === 0 ? (
            <div className="card p-6 text-center">
              <span className="text-4xl mb-2 block">🎾</span>
              <p className="text-gray-700 font-medium">{t.home.noOpenGamesForLevel}</p>
              <p className="text-sm text-gray-500 mt-1">{t.home.createOpenGameHint}</p>
              <button
                type="button"
                onClick={onOpenFindGame}
                className="mt-3 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
              >
                {t.home.createOpenGameCta}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {homeOpenGames.slice(0, 5).map((game) => (
                <OpenGameCard
                  key={game.id}
                  gameId={game.id}
                  match={{
                    id: `open_${game.id}`,
                    tournament_id: '',
                    tournament_name: '',
                    court: game.court_name || '',
                    start_time: game.scheduled_at,
                    team1_name: '',
                    team2_name: '',
                    status: 'scheduled',
                    round: '',
                    score1: null,
                    score2: null,
                    is_open_game: true,
                    open_game_id: game.id,
                    club_name: game.club_name,
                  }}
                  userId={userId}
                  playerAccountId={player?.id}
                  onRefresh={onRefresh}
                  fullWidth
                  showJoinButton
                  playerLevel={player?.level}
                  onJoined={() => setHomeOpenGames(prev => prev.filter(g => g.id !== game.id))}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Convites de parceiro (torneios) — recebidos + enviados */}
      <div
        className={`card p-4 ${homePartnerActionCount > 0 ? 'border-2 border-blue-200 bg-blue-50/40' : 'border border-gray-100'}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-600" />
            {t.home.partnerInvites}
          </h2>
          {homePartnerActionCount > 0 && (
            <span className="shrink-0 bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {homePartnerActionCount}
            </span>
          )}
        </div>
        {homePartnerInvitesLoading ? (
          <p className="text-sm text-gray-500">{t.home.loadingInvites}</p>
        ) : homePartnerActionCount === 0 ? (
          <p className="text-sm text-gray-600">{t.home.noPartnerInvites}</p>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-gray-600">{t.home.pendingInvitesHint}</p>
            {homePartnerInvites.slice(0, 3).map((inv) => (
              <div key={inv.id} className="rounded-xl border border-amber-100 bg-white/80 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-700 mb-1">
                  {(t as any).partner?.receivedRequests || 'Pedidos que te fizeram'}
                </p>
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-lg flex-shrink-0 overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all"
                    onClick={() => { if (inv.requester_user_id) onOpenPlayerProfile(inv.requester_user_id) }}
                  >
                    {inv.requester_avatar_url ? (
                      <img src={inv.requester_avatar_url} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <span className="text-blue-600 font-bold text-sm">{(inv.requester_name || 'J').charAt(0).toUpperCase()}</span>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800">
                      <button
                        type="button"
                        className="font-semibold text-blue-700 hover:underline cursor-pointer"
                        onClick={() => { if (inv.requester_user_id) onOpenPlayerProfile(inv.requester_user_id) }}
                      >{inv.requester_name || t.common.player}</button>
                      {' '}{(t as any).partner?.invitedYouTo || 'convidou-te para o torneio'}{' '}
                      <span className="font-semibold">{inv.tournament_name || t.appUi.tournamentFallback}</span>
                      {inv.category_name ? (
                        <span className="text-gray-600"> · {inv.category_name}</span>
                      ) : null}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 mt-3 ml-[52px]">
                  <button
                    type="button"
                    onClick={() => handleHomeAcceptPartnerInvite(inv)}
                    className="flex-1 py-2 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700"
                  >
                    {t.home.accept}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHomeDeclinePartnerInvite(inv)}
                    className="flex-1 py-2 rounded-lg bg-gray-200 text-gray-800 text-xs font-semibold hover:bg-gray-300"
                  >
                    {t.home.decline}
                  </button>
                </div>
              </div>
            ))}
            {homeOutgoingPartner.slice(0, 3).map((item) => {
              const awaiting = item.status === 'awaiting_confirmation' || item.accepted > 0
              return (
                <div
                  key={item.requestId}
                  className={`rounded-xl border p-3 ${awaiting ? 'border-green-200 bg-green-50/60' : 'border-blue-100 bg-white/80'}`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-700 mb-1">
                    {(t as any).partner?.sentRequests || 'Pedidos que enviaste'}
                  </p>
                  <p className="text-sm text-gray-800 font-semibold">{item.tournament_name || t.common.tournament}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {awaiting
                      ? ((t as any).partner?.someoneAccepted || '{name} aceitou — confirma a inscrição.')
                          .replace('{name}', item.acceptedInviteeName || ((t as any).partner?.aPlayer || 'Um jogador'))
                      : ((t as any).partner?.waitingResponses || '{pending} em espera · {total} convidados')
                          .replace('{pending}', String(item.pending))
                          .replace('{total}', String(item.invitationsTotal))}
                  </p>
                  {awaiting && item.acceptedInviteId && (
                    <button
                      type="button"
                      onClick={() => void handleHomeConfirmPartnerMatch(item.acceptedInviteId!)}
                      className="mt-3 w-full py-2 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700"
                    >
                      {(t as any).partner?.confirmRegistration || 'Confirmar inscrição'}
                      {item.acceptedInviteeName ? ` · ${item.acceptedInviteeName}` : ''}
                    </button>
                  )}
                </div>
              )
            })}
            {homePartnerActionCount > 5 && (
              <p className="text-xs text-gray-500 text-center">{fmt(t.appUi.moreInCompete, { n: homePartnerActionCount - 5 })}</p>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={onOpenCompete}
          className="mt-3 w-full py-2.5 rounded-xl border border-blue-200 text-blue-700 text-sm font-semibold hover:bg-blue-50 transition-colors"
        >
          {t.home.openCompete}
        </button>
      </div>

      {/* Convites de torneio */}
      {homeTournamentInvites.length > 0 && (
        <div className="card p-4 border-2 border-amber-200 bg-amber-50/40">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              🔒 {t.home.tournamentInvites}
            </h2>
            <span className="shrink-0 bg-amber-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {homeTournamentInvites.length}
            </span>
          </div>
          <div className="space-y-3">
            <p className="text-xs text-gray-600">{t.appUi.tournamentInviteIntro}</p>
            {homeTournamentInvites.slice(0, 5).map(inv => (
              <div key={inv.tournament_id} className="p-3 bg-white rounded-xl border border-amber-100">
                <div className="flex items-center gap-3">
                  {inv.tournament_image_url ? (
                    <img src={inv.tournament_image_url} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" alt="" />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <Trophy className="w-7 h-7 text-amber-600" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{inv.tournament_name || t.appUi.tournamentFallback}</p>
                    {inv.tournament_start_date && (
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(inv.tournament_start_date).toLocaleDateString(LOCALE_BY_LANG[language])}
                      </p>
                    )}
                    <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-medium bg-amber-100 text-amber-700 rounded-full">{t.appUi.invitePending}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => onOpenTournamentDetail(inv.tournament_id)}
                    className="flex-1 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors"
                  >
                    {t.home.viewDetails}
                  </button>
                  <button
                    onClick={() => handleTournamentInviteDecline(inv.tournament_id)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                  >
                    {t.home.decline}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Os Meus Torneios */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span>🏆</span> {t.home.myTournaments}
          </h2>
          <button onClick={onOpenCompete} className="text-red-600 text-sm font-medium flex items-center gap-1">
            {t.home.viewAll} <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          {upcomingTournaments.length > 0 ? (
            upcomingTournaments.slice(0, 3).map((tournament) => (
              <TournamentCard
                key={tournament.id}
                tournament={tournament}
                onClick={() => onOpenTournamentDetail(tournament.id)}
              />
            ))
          ) : (
            <div className="card p-6 text-center">
              <span className="text-4xl mb-2 block">🏆</span>
              <p className="text-gray-700 font-medium">{t.home.noTournamentsEnrolled}</p>
              <p className="text-sm text-gray-500 mt-1">{t.common.enterTourApp}</p>
            </div>
          )}
        </div>
      </div>

    </div>
  )
}

// ---------- Comunidade ----------
function RegisterScreen({ onBack, onSuccess, returnTo, initialPhone, notice }: {
  onBack: () => void
  onSuccess: (playerAccount: any) => void
  returnTo?: string | null
  initialPhone?: string
  notice?: string
}) {
  const { t, language } = useI18n()

  // Deep-link: /register?mode=full (universo Padel One) | ?mode=bookOnly (só reservar)
  const initialModeFromUrl = (() => {
    const raw = new URLSearchParams(window.location.search).get('mode')?.toLowerCase().trim()
    if (!raw) return null
    if (raw === 'full' || raw === 'padel' || raw === 'player' || raw === 'tournaments') return 'full' as const
    if (raw === 'bookonly' || raw === 'book' || raw === 'reservar' || raw === 'booking') return 'bookOnly' as const
    return null
  })()
  const modeLockedFromUrl = initialModeFromUrl !== null
  // Se veio do login com telemóvel desconhecido, saltar para dados pessoais
  const startAtData = Boolean(initialPhone?.trim()) || modeLockedFromUrl

  const [step, setStep] = useState<0 | 1 | 2 | 3>(startAtData ? 1 : 0)
  const [mode, setMode] = useState<'full' | 'bookOnly' | null>(initialModeFromUrl || (initialPhone?.trim() ? 'full' : null))
  const [quizPage, setQuizPage] = useState(0) // 0-3 for the 4 quiz sub-pages
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Step 1: Dados pessoais
  const [name, setName] = useState('')
  const [regPhone, setRegPhone] = useState(initialPhone?.trim() || '')
  const [gender, setGender] = useState<'M' | 'F'>('M')
  const [email, setEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')

  // Step 2: Questionário de nível — 12 respostas (0-3) indexadas por question id
  const [answers, setAnswers] = useState<Record<string, number>>({})

  const setAnswer = (questionId: string, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }))
  }

  // Calcular nível baseado nas 12 respostas
  // Fórmula: Nível = 0.5 + (score * 4.0 / 36)
  // 0 pts → 0.50 | 18 pts → 2.50 | 30 pts → 3.83 | 36 pts → 4.50
  // Ninguém pode ser > 4.50 via questionário; fiabilidade inicial = 10%
  const QUIZ_MAX_LEVEL = 4.5
  const QUIZ_INITIAL_RELIABILITY = 10

  const calculateLevel = (): number => {
    if (mode === 'bookOnly') return 1.0

    const totalScore = Object.values(answers).reduce((sum, v) => sum + v, 0)
    const answeredCount = Object.keys(answers).length

    if (answeredCount === 0) return 0.5

    const normalizedScore = answeredCount < 12
      ? (totalScore / answeredCount) * 12
      : totalScore

    const level = 0.5 + (normalizedScore * 4.0 / 36)
    return Math.round(Math.min(QUIZ_MAX_LEVEL, Math.max(0.5, level)) * 100) / 100
  }

  const handleRegister = async () => {
    setError('')
    setSaving(true)

    try {
      if (!hasExplicitCountryCode(regPhone)) {
        setError(t.register.addCountryCode)
        setSaving(false)
        return
      }
      const fullPhone = parsePhoneWithDialCode(regPhone)
      const normalizedPhone = formatPhoneDisplay(fullPhone) || normalizePhone(fullPhone)

      // Validações
      if (!name.trim()) { setError(t.register.nameRequired); setSaving(false); return }
      if (!isValidPhone(fullPhone)) { 
        setError(t.register.addCountryCode);
        setSaving(false); 
        return 
      }
      if (!email.trim() || !email.includes('@')) { setError(t.auth.invalidEmail); setSaving(false); return }
      if (!validateNewAccessPin(regPassword)) { setError(t.register.passwordMin); setSaving(false); return }
      if (regPassword !== confirmPwd) { setError(t.register.passwordsMismatch); setSaving(false); return }
      const authPassword = toAuthPassword(regPassword)

      // Verificar se telefone ou email já existem
      const phoneCandidates = phoneLookupCandidates(fullPhone)
      let existingPhone = null
      for (const candidate of phoneCandidates) {
        const { data } = await supabase
          .from('player_accounts')
          .select('id')
          .eq('phone_number', candidate)
          .maybeSingle()
        if (data) { existingPhone = data; break }
      }
      
      if (existingPhone) { setError(t.register.phoneAlreadyRegistered); setSaving(false); return }

      // 1. Criar conta no Supabase Auth (ou recuperar se já existir como órfão)
      let userId: string | undefined

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password: authPassword,
      })

      if (authError) {
        if (authError.message.includes('already registered')) {
          // Auth user exists but player_account may not (orphan from failed registration)
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password: authPassword,
          })
          if (signInError) {
            setError(t.register.emailAlreadyRegistered)
            setSaving(false)
            return
          }
          userId = signInData?.user?.id
          // Check if player_account already exists for this user
          const { data: existingPA } = await supabase
            .from('player_accounts')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle()
          if (existingPA) {
            onSuccess(existingPA)
            return
          }
        } else {
          setError(t.register.errorCreatingAccount + ': ' + authError.message)
          setSaving(false)
          return
        }
      } else {
        userId = authData?.user?.id
      }

      if (!userId) { setError(t.register.errorCreatingAccount); setSaving(false); return }

      // 2. Calcular nível + género/categoria (M/F) logo no registo
      const level = calculateLevel()
      const genderDb: 'male' | 'female' = gender === 'F' ? 'female' : 'male'
      const playerCategory = levelToPlayerCategory(level, genderDb)

      // 3. Criar player_account (password escolhida pelo jogador → has_custom_password)
      const { data: pa, error: paError } = await supabase
        .from('player_accounts')
        .insert({
          user_id: userId,
          name: name.trim(),
          phone_number: normalizedPhone,
          email: email.trim(),
          level,
          gender: genderDb,
          player_category: playerCategory,
          level_reliability_percent: 10,
          wins: 0,
          losses: 0,
          rated_matches: 0,
          has_custom_password: true,
        })
        .select('*')
        .single()

      if (paError) {
        console.error('[Register] Error creating player_account:', paError)
        setError(t.register.errorCreatingProfile + ': ' + paError.message)
        setSaving(false)
        return
      }

      // 4. Fazer login automático
      await supabase.auth.signInWithPassword({ email: email.trim(), password: authPassword })

      // 5. Aplicar código de convite (?ref=) se existir
      try {
        const { peekStoredReferralCode, applyReferralCode } = await import('./lib/welcomeReferral')
        const refCode = peekStoredReferralCode()
        if (refCode && pa?.id) {
          await applyReferralCode(refCode, pa.id)
        }
      } catch (refErr) {
        console.warn('[Register] referral apply', refErr)
      }

      // Sucesso!
      onSuccess(pa)
    } catch (err: any) {
      console.error('[Register] Error:', err)
      setError(t.register.unexpectedError + ': ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  // Progresso: bookOnly → 3 segmentos (escolha, dados, confirmação), full → 7 segmentos
  const totalSegments = mode === 'bookOnly' ? 3 : 7
  const currentSegment = step === 0 ? 0 : step === 1 ? 1 : step === 2 ? 2 + quizPage : (mode === 'bookOnly' ? 3 : 7)

  // Obter páginas do questionário com traduções
  const QUIZ_PAGES = getQuizPages(t)

  // Quantas perguntas da página actual estão respondidas
  const currentPageQuestions = step === 2 ? QUIZ_PAGES[quizPage]?.questions ?? [] : []
  const currentPageAnswered = currentPageQuestions.filter(q => answers[q.id] !== undefined).length
  const currentPageComplete = currentPageAnswered === currentPageQuestions.length

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => {
            if (step === 2 && quizPage > 0) { setQuizPage(quizPage - 1); setError('') }
            else if (step === 2 && quizPage === 0) { setStep(1); setError('') }
            else if (step === 3 && mode === 'bookOnly') { setStep(1); setError('') }
            else if (step === 3) { setStep(2); setQuizPage(3); setError('') }
            else if (step === 1 && (modeLockedFromUrl || Boolean(initialPhone?.trim()))) { onBack() }
            else if (step === 1) { setStep(0); setMode(null); setError('') }
            else onBack()
          }} className="p-1 -ml-1"><ArrowLeft className="w-6 h-6 text-gray-700" /></button>
          <h1 className="text-2xl font-bold text-gray-900">{t.register.createAccount}</h1>
        </div>

        {/* Progress bar — 6 segmentos */}
        <div className="flex gap-1.5 mb-6">
          {Array.from({ length: totalSegments }).map((_, i) => (
            <div key={i} className={`flex-1 h-1.5 rounded-full transition-colors ${i < currentSegment ? 'bg-red-600' : 'bg-gray-200'}`} />
          ))}
        </div>

        {notice ? (
          <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
            <p className="text-center text-xs text-slate-600">{notice}</p>
          </div>
        ) : null}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
            <p className="text-red-600 text-sm text-center">{error}</p>
          </div>
        )}

        {/* ========== STEP 0: ESCOLHA DO MODO ========== */}
        {step === 0 && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center pt-4">
              <div className="w-16 h-16 bg-gradient-padel rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🎾</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900">{t.register?.welcomeTitle || 'Bem-vindo ao Padel One!'}</h2>
              <p className="text-gray-500 mt-1">{t.register?.welcomeSubtitle || 'O que pretendes fazer?'}</p>
            </div>

            <button
              onClick={() => { setMode('full'); setStep(1); setError('') }}
              className="w-full text-left p-5 rounded-2xl border-2 border-gray-200 hover:border-red-500 hover:bg-red-50/30 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0 group-hover:bg-red-200 transition-colors">
                  <Trophy className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-base">{t.register?.optionFullTitle || 'Quero fazer parte do universo Padel One'}</p>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{t.register?.optionFullDesc || 'Jogos, torneios, comunidade, nível Elo e muito mais. Avaliação de nível incluída.'}</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => { setMode('bookOnly'); setStep(1); setError('') }}
              className="w-full text-left p-5 rounded-2xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50/30 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-200 transition-colors">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-base">{t.register?.optionBookTitle || 'Só quero reservar um campo'}</p>
                  <p className="text-sm text-gray-500 mt-1 leading-relaxed">{t.register?.optionBookDesc || 'Acesso rápido à reserva de campos nos clubes parceiros. Sem questionário de nível.'}</p>
                </div>
              </div>
            </button>
          </div>
        )}

        {/* ========== STEP 1: DADOS PESSOAIS ========== */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-bold text-gray-900 mb-2">{t.register.personalData}</h2>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">{t.register.fullName}</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input value={name} onChange={e => setName(e.target.value)} placeholder={t.register.yourName} className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">{t.register.phone}</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  value={regPhone}
                  onChange={e => setRegPhone(e.target.value)}
                  placeholder={t.register.phonePlaceholder}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                {t.register.phoneHint}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">{t.register?.gender || 'Género'}</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setGender('M')}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm border transition-all ${
                    gender === 'M'
                      ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-200'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {t.register?.male || 'Masculino'}
                </button>
                <button
                  type="button"
                  onClick={() => setGender('F')}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm border transition-all ${
                    gender === 'F'
                      ? 'bg-pink-600 text-white border-pink-600 ring-2 ring-pink-200'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-pink-300'
                  }`}
                >
                  {t.register?.female || 'Feminino'}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">{t.register.email}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input value={email} onChange={e => setEmail(e.target.value)} placeholder={t.register.emailPlaceholder} type="email" className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">{t.register.password}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder={t.register.passwordPlaceholder}
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={4}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">{t.register.confirmPassword}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  value={confirmPwd}
                  onChange={e => setConfirmPwd(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder={t.register.confirmPassword}
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={4}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
            </div>

            <button 
              onClick={async () => {
                setError('')
                if (!name.trim()) { setError(t.register.nameRequired); return }
                if (!regPhone.trim()) { setError(t.register.phoneRequired); return }
                if (!hasExplicitCountryCode(regPhone)) { setError(t.register.addCountryCode); return }
                const fullPhone = parsePhoneWithDialCode(regPhone)
                if (!isValidPhone(fullPhone)) { setError(t.register.addCountryCode); return }
                if (!email.trim()) { setError(t.register.emailRequired); return }
                if (!validateNewAccessPin(regPassword)) { setError(t.register.passwordMin); return }
                if (regPassword !== confirmPwd) { setError(t.register.passwordsMismatch); return }

                const checkPhone = formatPhoneDisplay(fullPhone) || normalizePhone(fullPhone)
                let dupPhone = null
                for (const candidate of phoneLookupCandidates(fullPhone)) {
                  const { data } = await supabase
                    .from('player_accounts')
                    .select('id')
                    .eq('phone_number', candidate)
                    .maybeSingle()
                  if (data) { dupPhone = data; break }
                }
                if (dupPhone) { setError(t.register.phoneAlreadyRegistered); return }

                if (mode === 'bookOnly') {
                  setStep(3)
                } else {
                  setStep(2)
                  setQuizPage(0)
                }
              }}
              className="w-full py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors"
            >
              {t.register.next}
            </button>
          </div>
        )}

        {/* ========== STEP 2: QUESTIONÁRIO DE NÍVEL (12 perguntas em 4 páginas) ========== */}
        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            {quizPage === 0 && (
              <>
                <h2 className="text-lg font-bold text-gray-900">{t.register.levelAssessment}</h2>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 -mt-2">
                  <p className="text-sm text-amber-800 leading-relaxed">
                    {t.appUi.quizIntro1} <strong>Padel One</strong>!
                  </p>
                  <p className="text-sm text-amber-800 leading-relaxed mt-2">
                    {t.appUi.quizIntro2}
                  </p>
                </div>
              </>
            )}

            {quizPage > 0 && (
              <h2 className="text-lg font-bold text-gray-900">{QUIZ_PAGES[quizPage].label}</h2>
            )}
            {quizPage === 0 && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-800 text-sm mb-1">{QUIZ_PAGES[0].label}</h3>
              </div>
            )}

            <div className="space-y-5">
              {currentPageQuestions.map((q) => (
                <div key={q.id}>
                  <p className="text-sm font-semibold text-gray-800 mb-2">{q.title}</p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oi) => {
                      const letter = String.fromCharCode(65 + oi)
                      const isSelected = answers[q.id] === opt.value
                      return (
                        <button
                          key={opt.value}
                          onClick={() => setAnswer(q.id, opt.value)}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left text-sm transition-all ${
                            isSelected
                              ? 'border-red-500 bg-red-50 ring-1 ring-red-200'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                            isSelected ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {letter}
                          </span>
                          <span className={`${isSelected ? 'text-red-800 font-medium' : 'text-gray-700'}`}>
                            {opt.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Contador de respostas na página */}
            <p className="text-xs text-gray-400 text-center">
              {currentPageAnswered}/{currentPageQuestions.length} {t.register.answeredInSection}
            </p>

            {/* Botões navegação */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setError('')
                  if (quizPage > 0) setQuizPage(quizPage - 1)
                  else { setStep(1); setQuizPage(0) }
                }}
                className="flex-1 py-3 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
              >
                {t.register.back}
              </button>
              <button 
                onClick={() => {
                  setError('')
                  if (!currentPageComplete) {
                    setError(t.register.answerAllQuestions)
                    return
                  }
                  if (quizPage < QUIZ_PAGES.length - 1) {
                    setQuizPage(quizPage + 1)
                  } else {
                    setStep(3)
                  }
                }}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors"
              >
                {quizPage === QUIZ_PAGES.length - 1 ? t.common.viewResult : t.register.next}
              </button>
            </div>
          </div>
        )}

        {/* ========== STEP 3: CONFIRMAÇÃO ========== */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-lg font-bold text-gray-900">{t.register.confirmRegistration}</h2>
            
            <div className="card p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-gradient-padel flex items-center justify-center">
                  <span className="text-white font-bold text-xl">{name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <p className="font-bold text-gray-900">{name}</p>
                  <p className="text-sm text-gray-500">{email}</p>
                </div>
              </div>
              
              <div className="border-t pt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">{t.register.phoneLabel}</p>
                  <p className="font-medium">{formatPhoneDisplay(parsePhoneWithDialCode(regPhone)) || regPhone}</p>
                </div>
                <div>
                  <p className="text-gray-500">{t.register?.gender || 'Género'}</p>
                  <p className="font-medium">{gender === 'F' ? (t.games?.female || 'Feminino') : (t.games?.male || 'Masculino')}</p>
                </div>
                <div>
                  <p className="text-gray-500">{t.register.estimatedLevel}</p>
                  <p className="font-bold text-red-600 text-lg">{calculateLevel().toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-gray-500">{t.register.reliability}</p>
                  <p className="font-medium text-amber-600">{QUIZ_INITIAL_RELIABILITY}%</p>
                </div>
                <div>
                  <p className="text-gray-500">{t.partner?.category || 'Categoria'}</p>
                  <p className="font-bold text-gray-900">{levelToPlayerCategory(calculateLevel(), gender) || '—'}</p>
                </div>
              </div>
            </div>

            {/* Resumo visual do questionário (só no modo full) */}
            {mode !== 'bookOnly' && Object.keys(answers).length > 0 && (
              <div className="card p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">{t.register.quizSummary}</p>
                <div className="grid grid-cols-4 gap-2">
                  {QUIZ_PAGES.map((page, pi) => {
                    const pageScore = page.questions.reduce((s, q) => s + (answers[q.id] ?? 0), 0)
                    const pageMax = page.questions.length * 3
                    const pct = Math.round((pageScore / pageMax) * 100)
                    return (
                      <div key={pi} className="text-center">
                        <div className="relative w-12 h-12 mx-auto mb-1">
                          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                            <circle cx="24" cy="24" r="20" fill="none" stroke="#e5e7eb" strokeWidth="4" />
                            <circle cx="24" cy="24" r="20" fill="none" stroke="#dc2626" strokeWidth="4"
                              strokeDasharray={`${(pct / 100) * 125.6} 125.6`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-700">{pct}%</span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-tight">{page.label}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {mode === 'bookOnly' && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <p className="text-sm font-semibold text-blue-800">{t.register?.optionBookTitle || 'Só quero reservar um campo'}</p>
                </div>
                <p className="text-xs text-blue-700 leading-relaxed">
                  {t.register?.bookOnlyNote || 'A tua conta será criada com acesso às funcionalidades de reserva. Podes completar a avaliação de nível mais tarde nas definições.'}
                </p>
              </div>
            )}

            <p className="text-xs text-gray-500 text-center">
              {mode === 'bookOnly'
                ? (t.register?.bookOnlyLevelNote || 'Nível inicial atribuído: 1.0. Podes atualizar mais tarde.')
                : t.register.levelAutoAdjust
              }
            </p>

            <div className="flex gap-3">
              <button onClick={() => { if (mode === 'bookOnly') { setStep(1); } else { setStep(2); setQuizPage(3); } setError('') }} className="flex-1 py-3 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50">
                {t.register.back}
              </button>
              <button 
                onClick={handleRegister}
                disabled={saving}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors disabled:bg-gray-300"
              >
                {saving ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {t.register.creating}
                  </div>
                ) : t.common.createAccount}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ---------- Modal: Mudar Password ----------
function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageIsError, setMessageIsError] = useState(false)

  const handleChangePassword = async () => {
    if (!validateNewAccessPin(newPassword)) {
      setMessage(t.register.passwordMin)
      return
    }
    if (newPassword !== confirmPassword) {
      setMessage(t.register.passwordsMismatch)
      return
    }
    setSaving(true)
    setMessage('')
    setMessageIsError(false)
    try {
      const { error, data } = await supabase.auth.updateUser({
        password: toAuthPassword(newPassword),
      })
      if (error) throw error
      const uid = data?.user?.id
      if (uid) {
        await supabase
          .from('player_accounts')
          .update({ has_custom_password: true })
          .eq('user_id', uid)
      }
      setMessage(t.login.passwordUpdated)
      setTimeout(onClose, 1500)
    } catch (err: any) {
      setMessage(`${t.common.error}: ${err.message}`)
      setMessageIsError(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">{t.login.changePinTitle || 'PIN de acesso'}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">{t.register.password}</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPassword}
              onChange={e => setNewPassword(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder={t.login.newPasswordPlaceholder}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">{t.register.confirmPassword}</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder={t.register.confirmPassword}
            />
          </div>
          {message && (
            <p className={`text-sm ${messageIsError ? 'text-red-600' : message === t.login.passwordUpdated ? 'text-green-600' : 'text-amber-600'}`}>{message}</p>
          )}
          <button
            onClick={handleChangePassword}
            disabled={saving}
            className="w-full py-2.5 bg-red-600 text-white rounded-lg font-semibold text-sm hover:bg-red-700 disabled:bg-gray-300 transition-colors"
          >
            {saving ? '…' : (t.login.changePinSave || t.login.savePassword)}
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------- Modal: Informações (Ajuda, Como funciona, Privacidade) ----------
function InfoModal({ type, onClose }: { type: 'help' | 'howItWorks' | 'privacy'; onClose: () => void }) {
  const { t } = useI18n()
  const content = {
    help: {
      title: t.help.title,
      icon: HelpCircle,
      sections: [
        { title: (t.help as any).loginAccess, text: (t.help as any).loginAccessText },
        { title: (t.help as any).homeHelp, text: (t.help as any).homeHelpText },
        { title: t.help.levelReliability, text: t.help.levelReliabilityText },
        { title: (t.help as any).rankings || 'Rankings 12 Meses', text: (t.help as any).rankingsText || '' },
        { title: (t.help as any).openGamesHelp, text: (t.help as any).openGamesHelpText },
        { title: t.help.quickResult, text: t.help.quickResultText },
        { title: t.help.swapTeams, text: t.help.swapTeamsText },
        { title: (t.help as any).compete || 'Competir', text: (t.help as any).competeText || '' },
        { title: (t.help as any).communityHelp || t.howItWorks.community, text: (t.help as any).communityHelpText || t.howItWorks.communityText },
        { title: (t.help as any).marketplaceHelp, text: (t.help as any).marketplaceHelpText },
        { title: (t.help as any).rewardsHelp, text: (t.help as any).rewardsHelpText },
        { title: (t.help as any).pushHelp, text: (t.help as any).pushHelpText },
        { title: (t.help as any).clubProfileHelp, text: (t.help as any).clubProfileHelpText },
        { title: t.help.installApp, text: t.help.installAppText },
        { title: t.help.accountProblems, text: t.help.accountProblemsText },
        { title: t.common.incorrectResults, text: t.common.incorrectResultsText },
        { title: t.help.contact, text: t.help.contactText },
      ].filter((s) => s.text),
      footerLink: { label: (t.help as any).moreInHelpCenter || t.help.helpCenter, href: 'https://padel1.app/help/' },
    },
    howItWorks: {
      title: t.howItWorks.title,
      icon: GraduationCap,
      sections: [
        { title: t.howItWorks.tournaments, text: t.howItWorks.tournamentsText },
        { title: t.howItWorks.eloLevel, text: t.howItWorks.eloLevelText },
        { title: t.howItWorks.leagues, text: t.howItWorks.leaguesText },
        { title: t.howItWorks.community, text: t.howItWorks.communityText },
        { title: t.howItWorks.openGames, text: t.howItWorks.openGamesText },
        { title: t.howItWorks.quickResult, text: t.howItWorks.quickResultText },
        { title: t.howItWorks.swapTeams, text: t.howItWorks.swapTeamsText },
      ],
      footerLink: { label: (t.help as any).moreInHelpCenter || t.help.helpCenter, href: 'https://padel1.app/help/' },
    },
    privacy: {
      title: t.privacy.title,
      icon: Shield,
      sections: [
        { title: t.common.personalData, text: t.common.personalDataText },
        { title: t.privacy.visibility, text: t.privacy.visibilityText },
        { title: t.privacy.dataSharing, text: t.privacy.dataSharingText },
        { title: t.privacy.accountDeletion, text: t.privacy.accountDeletionText },
      ],
      footerLink: undefined as { label: string; href: string } | undefined,
    }
  }

  const { title, icon: Icon, sections, footerLink } = content[type] as {
    title: string
    icon: typeof HelpCircle
    sections: Array<{ title: string; text: string }>
    footerLink?: { label: string; href: string }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div 
        className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[85vh] overflow-hidden shadow-xl" 
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b flex items-center justify-between sticky top-0 bg-white">
          <div className="flex items-center gap-2">
            <Icon className="w-5 h-5 text-red-600" />
            <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 overflow-y-auto max-h-[70vh] space-y-4">
          {sections.map((s, i) => (
            <div key={i}>
              <h4 className="font-semibold text-gray-900 mb-1">{s.title}</h4>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{s.text}</p>
            </div>
          ))}
          {footerLink && (
            <a
              href={footerLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-sm font-semibold text-rose-600 hover:text-rose-700 pt-2 border-t border-gray-100"
            >
              {footerLink.label} →
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function MenuItem({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-gray-400" />
        <span className="font-medium text-gray-900">{label}</span>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-400" />
    </button>
  )
}

export default App

