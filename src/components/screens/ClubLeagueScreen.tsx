import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronRight,
  Crown,
  History,
  Loader2,
  Lock,
  Trophy,
  Users,
} from 'lucide-react'
import {
  duoLabel,
  fetchClubLeagueBundle,
  formatDuoScore,
  playerNameById,
  type ClubLeagueBundle,
  type ClubLeagueConfrontationRow,
  type ClubLeagueTeamRow,
} from '../../lib/clubLeagueData'
import ClubLeagueLineupModal, {
  isLineupLocked,
  isLineupPublic,
  lineupLockAt,
} from '../ClubLeagueLineupModal'
import ClubLeagueResultsModal from '../ClubLeagueResultsModal'
import { useI18n } from '../../lib/i18nContext'
import { fmt, LOCALE_BY_LANG } from '../../lib/translations'
import { isClubTournamentFormat } from '../../lib/clubCompetition'
import ClubTournamentTeamChoice from '../ClubTournamentTeamChoice'
import ClubTournamentDoublesModal from '../ClubTournamentDoublesModal'
import ClubTournamentJokerModal from '../ClubTournamentJokerModal'
import {
  clubTournamentLineupFor,
  clubTournamentDoublesFrozen,
  clubTournamentMatchdayClosed,
  clubTournamentMatchdayStarted,
  fetchClubTournamentMatchBundle,
  formatClubTournamentScore,
  type ClubTournamentDoubleRow,
  type ClubTournamentMatchBundle,
} from '../../lib/clubTournament'

type Tab = 'teams' | 'standings' | 'calendar' | 'history'
type CalendarMode = 'matchdays' | 'teams'

type Props = {
  tournamentId: string
  tournamentName: string
  categories?: { id: string; name: string }[]
  playerAccountId?: string | null
  playerPhone?: string | null
  format?: string | null
  onBack: () => void
  clubs?: { id: string; name: string }[]
  onOpenClub?: (clubId: string) => void
}

function confrontationScore(c: ClubLeagueConfrontationRow, scheduledLabel: string): string {
  if (c.status !== 'completed') return c.status === 'scheduled' ? scheduledLabel : c.status
  return `${c.home_duos_won}–${c.away_duos_won}`
}

export default function ClubLeagueScreen({
  tournamentId,
  tournamentName,
  categories = [],
  playerAccountId = null,
  playerPhone = null,
  format = 'club_league',
  onBack,
  clubs = [],
  onOpenClub,
}: Props) {
  const { t, language } = useI18n()
  const cl = t.clubLeagueUi
  const isClubTournament = isClubTournamentFormat(format)
  const locale = LOCALE_BY_LANG[language]
  const [tab, setTab] = useState<Tab>('calendar')
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('teams')
  const [calendarTeamId, setCalendarTeamId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bundle, setBundle] = useState<ClubLeagueBundle | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(categories[0]?.id ?? null)
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null)
  const [expandedConfrontationId, setExpandedConfrontationId] = useState<string | null>(null)
  const [lineupCtx, setLineupCtx] = useState<{
    confrontation: ClubLeagueConfrontationRow
    team: ClubLeagueTeamRow
  } | null>(null)
  const [resultsConfrontation, setResultsConfrontation] =
    useState<ClubLeagueConfrontationRow | null>(null)
  const [ctMatch, setCtMatch] = useState<ClubTournamentMatchBundle | null>(null)
  const [doublesCtx, setDoublesCtx] = useState<{
    matchdayId: string
    matchdayLabel: string
    team: ClubLeagueTeamRow
  } | null>(null)
  const [jokerCtx, setJokerCtx] = useState<{
    fromMatchdayId: string
    nextMatchdayId: string
    team: ClubLeagueTeamRow
  } | null>(null)
  const [nowTick, setNowTick] = useState(() => Date.now())

  useEffect(() => {
    if (!selectedCategory && categories[0]?.id) setSelectedCategory(categories[0].id)
  }, [categories, selectedCategory])

  const load = useCallback(async (quiet = false) => {
    if (!quiet) {
      setLoading(true)
      setError('')
    }
    try {
      const data = await fetchClubLeagueBundle(
        tournamentId,
        isClubTournament ? null : selectedCategory,
      )
      setBundle(data)
      if (isClubTournament) {
        const roster = (data.teams || []).flatMap((team) => team.club_league_players || [])
        setCtMatch(await fetchClubTournamentMatchBundle(tournamentId, roster))
      } else {
        setCtMatch(null)
      }
    } catch (err) {
      if (!quiet) {
        setError(err instanceof Error ? err.message : (isClubTournament ? cl.loadErrorTournament : cl.loadError))
      }
    } finally {
      if (!quiet) setLoading(false)
    }
  }, [tournamentId, selectedCategory, isClubTournament, cl.loadError, cl.loadErrorTournament])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!isClubTournament) return
    const poll = window.setInterval(() => {
      void load(true)
    }, 8000)
    const clock = window.setInterval(() => setNowTick(Date.now()), 30000)
    return () => {
      window.clearInterval(poll)
      window.clearInterval(clock)
    }
  }, [isClubTournament, load])

  const teamById = useMemo(() => {
    const m = new Map<string, ClubLeagueTeamRow>()
    ;(bundle?.teams || []).forEach((t) => m.set(t.id, t))
    return m
  }, [bundle])

  const myRosterTeamIds = useMemo(() => {
    const ids = new Set<string>()
    if (!playerAccountId) return ids
    for (const team of bundle?.teams || []) {
      const roster = team.club_league_players || []
      if (roster.some((p) => p.player_account_id === playerAccountId)) ids.add(team.id)
    }
    return ids
  }, [bundle, playerAccountId])

  const captainTeamIds = useMemo(() => {
    const ids = new Set<string>()
    if (!playerAccountId) return ids
    for (const team of bundle?.teams || []) {
      const roster = team.club_league_players || []
      const me = roster.find((p) => p.player_account_id === playerAccountId)
      const flaggedCaptain = roster.some(
        (p) => p.is_captain && p.player_account_id === playerAccountId
      )
      const captainByFk =
        Boolean(team.captain_player_id) &&
        roster.some(
          (p) => p.id === team.captain_player_id && p.player_account_id === playerAccountId
        )
      if (flaggedCaptain || captainByFk || (me?.is_captain ?? false)) ids.add(team.id)
    }
    return ids
  }, [bundle, playerAccountId])

  const ctDoublesFor = (matchdayId: string | null | undefined, teamId: string | null | undefined) => {
    if (!matchdayId || !teamId) return [] as ClubTournamentDoubleRow[]
    return (ctMatch?.doubles || [])
      .filter((row) => row.matchday_id === matchdayId && row.team_id === teamId)
      .sort((a, b) => a.duo_order - b.duo_order)
  }

  const ctClosed = (matchdayId: string | null | undefined) =>
    clubTournamentMatchdayClosed(ctMatch?.lineupStatus || [], matchdayId)

  const ctTeamLocked = (
    matchdayId: string | null | undefined,
    _teamId: string | null | undefined,
    confrontation?: ClubLeagueConfrontationRow | null,
  ) => {
    const conf = confrontation
      || (bundle?.confrontations || []).find((row) => row.matchday_id === matchdayId)
      || null
    return clubTournamentDoublesFrozen({
      scheduledTime: conf?.scheduled_time,
      confrontationStatus: conf?.status,
      started: clubTournamentMatchdayStarted(ctMatch?.lineupStatus || [], matchdayId),
      nowMs: nowTick,
    })
  }

  const ctCountdown = (scheduledTime: string | null | undefined) => {
    if (!scheduledTime) return cl.ctCountdownNone
    const target = new Date(scheduledTime).getTime()
    if (Number.isNaN(target)) return cl.ctCountdownNone
    const diff = target - nowTick
    if (diff <= 0) return cl.ctCountdownReached
    const totalMinutes = Math.floor(diff / 60000)
    const days = Math.floor(totalMinutes / (60 * 24))
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
    const minutes = totalMinutes % 60
    if (days > 0) return `${days}d ${hours}h ${minutes}m`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const matchdayLabel = (matchdayId: string | null | undefined) => {
    const md = matchdayId ? matchdayById.get(matchdayId) : undefined
    return md?.label || (md ? fmt(cl.matchdayN, { n: md.matchday_number }) : cl.matchday)
  }

  const canSubmitResults = (c: ClubLeagueConfrontationRow) => {
    if (isClubTournament) return false
    if (!c.home_team_id || !c.away_team_id) return false
    return (
      myRosterTeamIds.has(c.home_team_id) || myRosterTeamIds.has(c.away_team_id)
    )
  }

  const myCaptainTeam = useMemo(() => {
    for (const id of captainTeamIds) {
      const t = teamById.get(id)
      if (t) return t
    }
    return null
  }, [captainTeamIds, teamById])

  const myRosterTeam = useMemo(() => {
    for (const id of myRosterTeamIds) {
      const t = teamById.get(id)
      if (t) return t
    }
    return null
  }, [myRosterTeamIds, teamById])

  useEffect(() => {
    if (myCaptainTeam && calendarMode === 'teams') {
      setCalendarTeamId(myCaptainTeam.id)
    }
  }, [myCaptainTeam?.id])

  const names = useMemo(() => playerNameById(bundle?.teams || []), [bundle])

  const rankedStandings = useMemo(() => {
    return [...(bundle?.standings || [])].sort((a, b) => {
      if ((a.position || 999) !== (b.position || 999)) return (a.position || 999) - (b.position || 999)
      return b.points - a.points
    })
  }, [bundle])

  const confrontationsByMatchday = useMemo(() => {
    const map = new Map<string, ClubLeagueConfrontationRow[]>()
    for (const c of bundle?.confrontations || []) {
      const key = c.matchday_id || 'none'
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(c)
    }
    return map
  }, [bundle])

  const matchdayById = useMemo(() => {
    const m = new Map<string, NonNullable<typeof bundle>['matchdays'][number]>()
    ;(bundle?.matchdays || []).forEach((md) => m.set(md.id, md))
    return m
  }, [bundle])

  useEffect(() => {
    const teams = bundle?.teams || []
    if (teams.length === 0) {
      setCalendarTeamId(null)
      return
    }
    if (!calendarTeamId || !teams.some((t) => t.id === calendarTeamId)) {
      setCalendarTeamId(teams[0].id)
    }
  }, [bundle, calendarTeamId])

  const teamCalendar = useMemo(() => {
    if (!calendarTeamId || !bundle) return []
    return bundle.confrontations
      .filter((c) => c.home_team_id === calendarTeamId || c.away_team_id === calendarTeamId)
      .map((c) => {
        const md = c.matchday_id ? matchdayById.get(c.matchday_id) : undefined
        const isHome = c.home_team_id === calendarTeamId
        const opponentId = isHome ? c.away_team_id : c.home_team_id
        const sortTime = c.scheduled_time
          ? new Date(c.scheduled_time).getTime()
          : md?.matchday_date
            ? new Date(md.matchday_date + 'T12:00:00').getTime()
            : (md?.matchday_number || 0) * 1e12
        return { c, md, isHome, opponentId, sortTime }
      })
      .sort((a, b) => {
        if (a.sortTime !== b.sortTime) return a.sortTime - b.sortTime
        return (a.md?.matchday_number || 0) - (b.md?.matchday_number || 0)
      })
  }, [bundle, calendarTeamId, matchdayById])

  const gamesByConfrontation = useMemo(() => {
    const map = new Map<string, NonNullable<typeof bundle>['games']>()
    for (const g of bundle?.games || []) {
      if (!map.has(g.confrontation_id)) map.set(g.confrontation_id, [])
      map.get(g.confrontation_id)!.push(g)
    }
    for (const list of map.values()) list.sort((a, b) => a.game_order - b.game_order)
    return map
  }, [bundle])

  const lineupsByConfrontationTeam = useMemo(() => {
    const map = new Map<string, NonNullable<typeof bundle>['lineups'][number]>()
    for (const l of bundle?.lineups || []) {
      map.set(`${l.confrontation_id}:${l.team_id}`, l)
    }
    return map
  }, [bundle])

  const nextCaptainMatch = useMemo(() => {
    if (!myCaptainTeam || !bundle) return null
    const now = Date.now()
    const upcoming = bundle.confrontations
      .filter(
        (c) =>
          (c.home_team_id === myCaptainTeam.id || c.away_team_id === myCaptainTeam.id) &&
          c.status !== 'completed'
      )
      .map((c) => {
        const md = c.matchday_id ? matchdayById.get(c.matchday_id) : undefined
        const sortTime = c.scheduled_time
          ? new Date(c.scheduled_time).getTime()
          : md?.matchday_date
            ? new Date(md.matchday_date + 'T12:00:00').getTime()
            : Number.MAX_SAFE_INTEGER
        return { c, md, sortTime }
      })
      .sort((a, b) => a.sortTime - b.sortTime)

    const next =
      upcoming.find((x) => !x.c.scheduled_time || x.sortTime >= now - 3 * 60 * 60 * 1000) ||
      upcoming[0] ||
      null
    if (!next) return null
    const isHome = next.c.home_team_id === myCaptainTeam.id
    const opponentId = isHome ? next.c.away_team_id : next.c.home_team_id
    const tournamentDoubles = isClubTournament
      ? ctDoublesFor(next.c.matchday_id, myCaptainTeam.id)
      : []
    return {
      ...next,
      isHome,
      opponent: opponentId ? teamById.get(opponentId) : null,
      hasLineup: isClubTournament
        ? tournamentDoubles.length > 0 && tournamentDoubles.length === (ctMatch?.doublesNeeded || 0)
        : Boolean(lineupsByConfrontationTeam.get(`${next.c.id}:${myCaptainTeam.id}`)),
      locked: isClubTournament
        ? ctTeamLocked(next.c.matchday_id, myCaptainTeam.id, next.c)
        : isLineupLocked(next.c.scheduled_time),
      hasDraft: isClubTournament
        ? Boolean(clubTournamentLineupFor(ctMatch?.lineupStatus || [], next.c.matchday_id, myCaptainTeam.id)?.has_draft)
        : false,
    }
  }, [myCaptainTeam, bundle, matchdayById, teamById, lineupsByConfrontationTeam, isClubTournament, ctMatch])

  const completedMatchdays = useMemo(() => {
    return (bundle?.matchdays || []).filter((md) => {
      const list = confrontationsByMatchday.get(md.id) || []
      return list.some((c) => c.status === 'completed')
    })
  }, [bundle, confrontationsByMatchday])

  const tabs: { id: Tab; label: string; icon: typeof Users }[] = [
    { id: 'teams', label: cl.tabTeams, icon: Users },
    { id: 'standings', label: cl.tabStandings, icon: Trophy },
    { id: 'calendar', label: cl.tabCalendar, icon: Calendar },
    { id: 'history', label: cl.tabHistory, icon: History },
  ]

  const renderClubTournamentDoubles = (
    c: ClubLeagueConfrontationRow,
    teamId: string | null | undefined,
    sideLabel: string,
  ) => {
    if (!teamId) return null
    const rows = ctDoublesFor(c.matchday_id, teamId)
    const closed = ctClosed(c.matchday_id)
    const iAmCaptain = captainTeamIds.has(teamId)
    const status = clubTournamentLineupFor(ctMatch?.lineupStatus || [], c.matchday_id, teamId)
    const joker = (ctMatch?.jokers || []).find(
      (item) => item.applied_matchday_id === c.matchday_id && item.winning_team_id === teamId,
    )
    if (rows.length > 0 && (closed || iAmCaptain)) {
      return (
        <div className="text-base text-gray-700 space-y-1">
          <p className="font-medium text-gray-900 break-words">
            {sideLabel}
            {!closed && iAmCaptain ? (
              <span className="ml-1 text-amber-700 font-normal">{cl.secretForOpponents}</span>
            ) : null}
          </p>
          {rows.map((row) => (
            <p key={row.id} className="break-words">
              {fmt(cl.duo, { n: row.duo_order })}: {names.get(row.player1_id) || '—'} / {names.get(row.player2_id) || '—'}
              {' · '}
              {fmt(cl.ctLevelSum, { n: Number(row.level_sum).toFixed(2) })}
              {joker?.beneficiary_duo_order === row.duo_order ? ` · ${cl.ctJokerLabel}` : ''}
            </p>
          ))}
        </div>
      )
    }
    if (!closed) {
      return (
        <p className="text-base text-gray-500 flex items-start gap-1">
          <Lock className="w-3.5 h-3.5 shrink-0 mt-1" />
          <span className="break-words">
            {fmt(cl.sideSecret, { side: sideLabel })}
            {status?.locked ? ` · ${cl.ctSubmittedSecret}` : status?.has_draft ? ` · ${cl.ctDraftSecret}` : ` · ${cl.ctSecretUntilClose}`}
          </span>
        </p>
      )
    }
    return <p className="text-base text-gray-500">{cl.ctNotSubmitted}</p>
  }

  const renderLineupStatus = (
    c: ClubLeagueConfrontationRow,
    teamId: string | null | undefined,
    sideLabel: string
  ) => {
    if (isClubTournament) return renderClubTournamentDoubles(c, teamId, sideLabel)
    if (!teamId) return null
    const lineup = lineupsByConfrontationTeam.get(`${c.id}:${teamId}`)
    const publicNow = isLineupPublic(c.scheduled_time)
    const lock = lineupLockAt(c.scheduled_time)
    const iAmCaptain = captainTeamIds.has(teamId)

    if (lineup && (publicNow || iAmCaptain)) {
      return (
        <div className="text-xs text-gray-700 space-y-0.5">
          <p className="font-medium text-gray-900">
            {sideLabel}
            {!publicNow && iAmCaptain ? (
              <span className="ml-1 text-amber-700 font-normal">{cl.secretForOpponents}</span>
            ) : null}
          </p>
          <p>{cl.duoShort}1: {duoLabel(lineup, names, 1)}</p>
          <p>{cl.duoShort}2: {duoLabel(lineup, names, 2)}</p>
          <p>{cl.duoShort}3: {duoLabel(lineup, names, 3)}</p>
        </div>
      )
    }

    if (!publicNow) {
      return (
        <p className="text-xs text-gray-500 flex items-center gap-1">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          {fmt(cl.sideSecret, { side: sideLabel })}
          {lock
            ? fmt(cl.secretUntil, { when: lock.toLocaleString(locale, {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hourCycle: 'h23',
              }) })
            : ''}
        </p>
      )
    }

    return <p className="text-xs text-gray-500">{fmt(cl.sideNotSubmitted, { side: sideLabel })}</p>
  }

  const renderCaptainLineupButton = (c: ClubLeagueConfrontationRow) => {
    const myTeamId = c.home_team_id && captainTeamIds.has(c.home_team_id)
      ? c.home_team_id
      : c.away_team_id && captainTeamIds.has(c.away_team_id)
        ? c.away_team_id
        : null
    if (!myTeamId) return null
    const team = teamById.get(myTeamId)
    if (!team) return null
    if (isClubTournament) {
      if (!c.matchday_id || c.status === 'completed') return null
      const rows = ctDoublesFor(c.matchday_id, myTeamId)
      const hasLineup = rows.length > 0 && rows.length === (ctMatch?.doublesNeeded || 0)
      const locked = ctTeamLocked(c.matchday_id, myTeamId, c)
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setDoublesCtx({ matchdayId: c.matchday_id!, matchdayLabel: matchdayLabel(c.matchday_id), team })
          }}
          className={`w-full mt-2 px-3 py-2.5 rounded-xl text-base font-semibold ${
            locked
              ? 'bg-gray-100 text-gray-600 border border-gray-200'
              : 'bg-red-600 text-white shadow-sm'
          }`}
        >
          {locked
            ? hasLineup
              ? cl.ctViewDoublesLocked
              : cl.ctDoublesLocked
            : hasLineup
              ? (rows.some((row) => row.is_locked) ? cl.ctChangeDoubles : cl.ctEditDoubles)
              : cl.ctBuildDoubles}
        </button>
      )
    }
    const hasLineup = Boolean(lineupsByConfrontationTeam.get(`${c.id}:${myTeamId}`))
    const locked = isLineupLocked(c.scheduled_time)

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setLineupCtx({ confrontation: c, team })
        }}
        className={`w-full mt-2 px-3 py-2.5 rounded-xl text-sm font-semibold ${
          locked
            ? 'bg-gray-100 text-gray-600 border border-gray-200'
            : 'bg-red-600 text-white shadow-sm'
        }`}
      >
        {locked
          ? hasLineup
            ? cl.viewLineupLocked
            : cl.lineupLocked
          : hasLineup
            ? cl.editLineup
            : cl.buildLineup}
      </button>
    )
  }

  const renderResultsButton = (c: ClubLeagueConfrontationRow) => {
    if (!canSubmitResults(c)) return null
    const hasResults = (gamesByConfrontation.get(c.id) || []).length > 0 || c.status === 'completed'
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setResultsConfrontation(c)
        }}
        className={`w-full mt-2 px-3 py-2.5 rounded-xl text-sm font-semibold ${
          hasResults
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            : 'bg-emerald-600 text-white shadow-sm'
        }`}
      >
        {hasResults ? cl.editResult : cl.submitResult}
      </button>
    )
  }

  const renderAppliedJoker = (c: ClubLeagueConfrontationRow) => {
    if (!isClubTournament || !c.matchday_id) return null
    const joker = (ctMatch?.jokers || []).find((item) => item.applied_matchday_id === c.matchday_id)
    if (!joker) return null
    const teamName = teamById.get(joker.winning_team_id)?.name || cl.team
    return (
      <p className="text-base text-amber-900 bg-amber-50 rounded-xl px-3 py-2 leading-relaxed">
        {fmt(cl.ctJokerApplied, { team: teamName, n: joker.beneficiary_duo_order })}
      </p>
    )
  }

  const renderJokerAction = (c: ClubLeagueConfrontationRow) => {
    if (!isClubTournament || !c.matchday_id || c.status !== 'completed') return null
    if (!c.winner_team_id) {
      return <p className="text-base text-gray-700 leading-relaxed">{cl.ctTieNoJoker}</p>
    }
    if (!captainTeamIds.has(c.winner_team_id)) return null
    const team = teamById.get(c.winner_team_id)
    if (!team) return null
    const md = matchdayById.get(c.matchday_id)
    const next = (bundle?.matchdays || []).find((item) => item.matchday_number === (md?.matchday_number || 0) + 1)
    if (!next) return null
    const assigned = (ctMatch?.jokers || []).find((item) => item.from_matchday_id === c.matchday_id)
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setJokerCtx({ fromMatchdayId: c.matchday_id!, nextMatchdayId: next.id, team })
        }}
        className="w-full mt-2 px-3 py-2.5 rounded-xl text-base font-semibold bg-amber-500 text-white shadow-sm"
      >
        {assigned ? fmt(cl.ctJokerSaved, { n: assigned.beneficiary_duo_order }) : cl.ctJokerCta}
      </button>
    )
  }

  const renderConfrontationGames = (c: ClubLeagueConfrontationRow) => {
    if (isClubTournament) {
      const results = (ctMatch?.results || [])
        .filter((row) => row.confrontation_id === c.id)
        .sort((a, b) => a.duo_order - b.duo_order)
      return (
        <div className="border-t border-gray-100 bg-gray-50 p-3 space-y-3">
          <div className="space-y-2">
            {renderClubTournamentDoubles(c, c.home_team_id, teamById.get(c.home_team_id || '')?.name || cl.team)}
            {renderClubTournamentDoubles(c, c.away_team_id, teamById.get(c.away_team_id || '')?.name || cl.team)}
          </div>
          {renderAppliedJoker(c)}
          {renderCaptainLineupButton(c)}
          {results.length === 0 ? (
            <p className="text-base text-gray-500 text-center py-1">{cl.ctResultsOrganizer}</p>
          ) : (
            results.map((row) => (
              <div key={row.id} className="bg-white rounded-lg p-3 border border-gray-100">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-semibold text-red-600">{fmt(cl.duo, { n: row.duo_order })}</p>
                  <p className="text-base font-bold text-gray-900 shrink-0">{formatClubTournamentScore(row)}</p>
                </div>
                {row.joker_team_id ? (
                  <p className="text-base text-amber-800 mt-1">{cl.ctJokerLabel}</p>
                ) : null}
              </div>
            ))
          )}
          {renderJokerAction(c)}
        </div>
      )
    }
    const homeLineup = c.home_team_id
      ? lineupsByConfrontationTeam.get(`${c.id}:${c.home_team_id}`)
      : undefined
    const awayLineup = c.away_team_id
      ? lineupsByConfrontationTeam.get(`${c.id}:${c.away_team_id}`)
      : undefined
    const games = gamesByConfrontation.get(c.id) || []
    const publicNow = isLineupPublic(c.scheduled_time)

    return (
      <div className="border-t border-gray-100 bg-gray-50 p-3 space-y-3">
        <div className="space-y-2">
          {renderLineupStatus(c, c.home_team_id, 'Casa')}
          {renderLineupStatus(c, c.away_team_id, 'Fora')}
        </div>
        {renderCaptainLineupButton(c)}
        {renderResultsButton(c)}
        {games.length === 0 ? (
          publicNow && homeLineup && awayLineup ? (
            <p className="text-xs text-gray-500 text-center py-1">{cl.noDuoResults}</p>
          ) : null
        ) : (
          games.map((g) => {
            const which = g.game_type === 'duo2' ? 2 : g.game_type === 'duo3' ? 3 : 1
            return (
              <div key={g.id} className="bg-white rounded-lg p-3 border border-gray-100">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] font-semibold text-red-600 uppercase tracking-wide">
                      {fmt(cl.duo, { n: which })}
                    </p>
                    <p className="text-xs text-gray-800">
                      <span className="text-gray-500">{cl.homeColon}</span>{' '}
                      {duoLabel(homeLineup, names, which as 1 | 2 | 3)}
                    </p>
                    <p className="text-xs text-gray-800">
                      <span className="text-gray-500">{cl.awayColon}</span>{' '}
                      {duoLabel(awayLineup, names, which as 1 | 2 | 3)}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-gray-900 shrink-0">{formatDuoScore(g)}</p>
                </div>
              </div>
            )
          })
        )}
      </div>
    )
  }

  const renderConfrontationDetail = (c: ClubLeagueConfrontationRow) => {
    const home = c.home_team_id ? teamById.get(c.home_team_id) : null
    const away = c.away_team_id ? teamById.get(c.away_team_id) : null
    const expanded = expandedConfrontationId === c.id
    const isMyCaptainMatch =
      (c.home_team_id && captainTeamIds.has(c.home_team_id)) ||
      (c.away_team_id && captainTeamIds.has(c.away_team_id))
    const isMyRosterMatch = canSubmitResults(c)

    return (
      <div key={c.id} className="border border-gray-100 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setExpandedConfrontationId(expanded ? null : c.id)}
          className="w-full p-3 flex items-center justify-between gap-2 text-left hover:bg-gray-50"
        >
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 text-sm truncate">
              {home?.name || '?'} <span className="text-gray-400 font-normal">{cl.vs}</span> {away?.name || '?'}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {c.scheduled_time
                ? new Date(c.scheduled_time).toLocaleString(locale, {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : cl.noTime}
              {c.venue ? ` · ${c.venue}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`px-2 py-1 rounded-lg text-xs font-bold ${
                c.status === 'completed'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {isClubTournament && c.status === 'completed' && !c.winner_team_id
                ? cl.ctTie
                : confrontationScore(c, cl.scheduled)}
            </span>
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>

        {!expanded && (isMyCaptainMatch || isMyRosterMatch || isClubTournament) && (
          <div className="px-3 pb-3 space-y-0">
            {renderAppliedJoker(c)}
            {isMyCaptainMatch ? renderCaptainLineupButton(c) : null}
            {isMyRosterMatch ? renderResultsButton(c) : null}
            {renderJokerAction(c)}
          </div>
        )}
        {expanded && renderConfrontationGames(c)}
      </div>
    )
  }

  return (
    <div className={`space-y-4 animate-fade-in ${isClubTournament ? 'overflow-x-hidden max-w-full' : ''}`}>
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-5 h-5" /> {cl.back}
      </button>

      <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-5 text-white">
        <p className="text-xs uppercase tracking-wide text-red-100 mb-1">
          {isClubTournament ? cl.tournamentTitle : cl.leagueTitle}
        </p>
        <h1 className="text-xl font-bold leading-tight">{tournamentName}</h1>
        {clubs.length > 0 && (
          <p className="text-base text-white mt-2">
            {clubs.map((club, i) => (
              <span key={club.id}>
                {i > 0 ? ' · ' : null}
                {onOpenClub ? (
                  <button
                    type="button"
                    onClick={() => onOpenClub(club.id)}
                    className="font-semibold underline underline-offset-2"
                  >
                    {club.name}
                  </button>
                ) : (
                  club.name
                )}
              </span>
            ))}
          </p>
        )}
        <p className={`${isClubTournament ? 'text-base' : 'text-sm'} text-red-100 mt-2`}>
          {fmt(isClubTournament ? cl.ctTeamsRegistered : cl.clubsRegistered, { n: (bundle?.teams || []).length })}
        </p>
        {isClubTournament && myRosterTeam && (
          <p className="text-base text-red-50 mt-2 bg-white/10 rounded-lg px-3 py-2">
            {fmt(cl.ctJoinedTeam, { team: myRosterTeam.name })}
          </p>
        )}
        {myCaptainTeam && (
          <p className={`${isClubTournament ? 'text-base' : 'text-xs'} text-red-50 mt-2 bg-white/10 rounded-lg px-3 py-2`}>
            {cl.captainPre} <strong>{myCaptainTeam.name}</strong>{isClubTournament ? cl.ctCaptainPost : cl.captainPost}
          </p>
        )}
      </div>

      {isClubTournament && !loading && (bundle?.teams || []).length > 0 && (() => {
        const ordered = [...(bundle?.confrontations || [])].sort((a, b) => {
          const an = a.matchday_id ? matchdayById.get(a.matchday_id)?.matchday_number || 0 : 0
          const bn = b.matchday_id ? matchdayById.get(b.matchday_id)?.matchday_number || 0 : 0
          return an - bn
        })
        const current = ordered.find((item) => item.status !== 'completed') || ordered[ordered.length - 1] || null
        const derby = ctMatch?.derby
        const homeId = derby?.home_team_id || current?.home_team_id || bundle?.teams[0]?.id
        const awayId = derby?.away_team_id || current?.away_team_id || bundle?.teams[1]?.id
        const homeWins = (bundle?.confrontations || []).filter(
          (item) => item.status === 'completed' && item.winner_team_id === homeId,
        ).length
        const awayWins = (bundle?.confrontations || []).filter(
          (item) => item.status === 'completed' && item.winner_team_id === awayId,
        ).length
        const currentMd = current?.matchday_id ? matchdayById.get(current.matchday_id) : null
        const homeName = (homeId && teamById.get(homeId)?.name) || derby?.home_name || cl.team
        const awayName = (awayId && teamById.get(awayId)?.name) || derby?.away_name || cl.team
        const winnerName = derby?.winner_team_id ? teamById.get(derby.winner_team_id)?.name : null
        return (
          <div className="card p-4 space-y-2 overflow-x-hidden">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="min-w-0">
                <p className="text-base text-gray-600 break-words">{homeName}</p>
                <p className="text-3xl font-semibold text-gray-900">{homeWins}</p>
              </div>
              <div className="min-w-0">
                <p className="text-base text-gray-600 break-words">{awayName}</p>
                <p className="text-3xl font-semibold text-gray-900">{awayWins}</p>
              </div>
            </div>
            <p className="text-base text-gray-700 text-center">{cl.ctMatchdayWins}</p>
            <p className="text-base text-gray-800 text-center">
              {fmt(cl.ctGamesWon, { home: derby?.home_games ?? 0, away: derby?.away_games ?? 0 })}
            </p>
            {current && (
              <p className="text-base text-gray-800 leading-relaxed break-words">
                {currentMd?.label || (currentMd ? fmt(cl.matchdayN, { n: currentMd.matchday_number }) : cl.matchday)}
                {': '}
                {current.status === 'completed'
                  ? `${current.home_duos_won ?? 0}-${current.away_duos_won ?? 0}${current.winner_team_id ? '' : ` · ${cl.ctDrawNoJokerShort}`}`
                  : ctClosed(current.matchday_id)
                    ? cl.ctClosedNeedResult
                    : cl.ctBlindNow}{' '}
                {ctCountdown(current.scheduled_time)}
              </p>
            )}
            {derby?.complete && (
              <p className="text-base font-medium text-gray-900 leading-relaxed break-words">
                {winnerName ? fmt(cl.ctDerbyWinner, { team: winnerName }) : cl.ctDerbyTie}{' '}
                {fmt(cl.ctGamesWon, { home: derby.home_games ?? 0, away: derby.away_games ?? 0 })}
              </p>
            )}
          </div>
        )
      })()}

      {!loading && myCaptainTeam && nextCaptainMatch && (
        <div className="card p-4 border-2 border-red-200 bg-red-50/40 space-y-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-red-600">
              {fmt(cl.nextGame, { name: myCaptainTeam.name })}
            </p>
            <h2 className="text-base font-bold text-gray-900 mt-1">
              {isClubTournament
                ? `${cl.vs} ${nextCaptainMatch.opponent?.name || '?'}`
                : `${nextCaptainMatch.isHome ? cl.home : cl.away} ${cl.vs} ${nextCaptainMatch.opponent?.name || '?'}`}
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              {nextCaptainMatch.md?.label ||
                (nextCaptainMatch.md
                  ? fmt(cl.matchdayN, { n: nextCaptainMatch.md.matchday_number })
                  : cl.matchday)}
              {' · '}
              {nextCaptainMatch.c.scheduled_time
                ? new Date(nextCaptainMatch.c.scheduled_time).toLocaleString(locale, {
                    weekday: 'short',
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                    hourCycle: 'h23',
                  })
                : cl.timeTbd}
              {nextCaptainMatch.c.venue ? ` · ${nextCaptainMatch.c.venue}` : ''}
            </p>
            {isClubTournament ? renderAppliedJoker(nextCaptainMatch.c) : null}
          </div>
          <button
            type="button"
            onClick={() => {
              if (isClubTournament && nextCaptainMatch.c.matchday_id) {
                setDoublesCtx({
                  matchdayId: nextCaptainMatch.c.matchday_id,
                  matchdayLabel: matchdayLabel(nextCaptainMatch.c.matchday_id),
                  team: myCaptainTeam,
                })
                return
              }
              setLineupCtx({ confrontation: nextCaptainMatch.c, team: myCaptainTeam })
            }}
            className={`w-full min-h-[44px] px-4 py-3 rounded-xl font-bold ${
              isClubTournament ? 'text-base' : 'text-sm'
            } ${
              nextCaptainMatch.locked
                ? 'bg-gray-200 text-gray-600'
                : 'bg-red-600 text-white shadow'
            }`}
          >
            {isClubTournament
              ? nextCaptainMatch.locked
                ? nextCaptainMatch.hasLineup
                  ? cl.ctViewDoublesLocked
                  : cl.ctDoublesLocked
                : nextCaptainMatch.hasLineup || nextCaptainMatch.hasDraft
                  ? (clubTournamentLineupFor(ctMatch?.lineupStatus || [], nextCaptainMatch.c.matchday_id, myCaptainTeam.id)?.locked
                    ? cl.ctChangeDoubles
                    : cl.ctEditDoubles)
                  : cl.ctBuildDoubles
              : nextCaptainMatch.locked
                ? nextCaptainMatch.hasLineup
                  ? cl.viewLineupAlreadyLocked
                  : cl.lineupLocked
                : nextCaptainMatch.hasLineup
                  ? cl.editMyDuos
                  : cl.buildMyDuos}
          </button>
        </div>
      )}

      {isClubTournament && !loading && myRosterTeamIds.size === 0 && (
        <ClubTournamentTeamChoice
          tournamentId={tournamentId}
          playerAccountId={playerAccountId}
          phone={playerPhone}
        />
      )}

      {!loading && Boolean(playerAccountId) && !myCaptainTeam && (bundle?.teams || []).length > 0 &&
        (!isClubTournament || myRosterTeamIds.size > 0) && (
        <div className="bg-amber-50 text-amber-900 text-base px-3 py-2 rounded-xl">
          {cl.notCaptain}
        </div>
      )}

      {!isClubTournament && categories.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3 py-1.5 text-sm rounded-full font-medium ${
                selectedCategory === c.id
                  ? 'bg-red-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-700'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-xl whitespace-nowrap font-medium ${
              tab === id ? 'bg-red-600 text-white' : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-xl">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        </div>
      ) : (
        <>
          {tab === 'teams' && (
            <div className="space-y-3">
              {(bundle?.teams || []).length === 0 ? (
                <div className="card p-6 text-center text-gray-500 text-sm">
                  {cl.noClubsEnrolled}
                </div>
              ) : (
                (bundle?.teams || []).map((team) => {
                  const roster = team.club_league_players || []
                  const open = expandedTeamId === team.id
                  return (
                    <div key={team.id} className="card overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedTeamId(open ? null : team.id)}
                        className="w-full p-4 flex items-center justify-between gap-3 text-left"
                      >
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900 truncate">{team.name}</h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {fmt(cl.playersCount, { n: roster.length })}
                            {roster.find((p) => p.is_captain)
                              ? fmt(cl.captainLabel, { name: roster.find((p) => p.is_captain)!.name })
                              : ''}
                          </p>
                        </div>
                        {open ? (
                          <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
                        )}
                      </button>
                      {open && (
                        <div className="border-t border-gray-100 px-4 pb-4 pt-2 space-y-2">
                          {roster.length === 0 ? (
                            <p className="text-sm text-gray-500">{cl.rosterIncomplete}</p>
                          ) : (
                            roster.map((p) => (
                              <div
                                key={p.id}
                                className="flex items-center justify-between gap-2 py-2 border-b border-gray-50 last:border-0"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {p.is_captain && (
                                    <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                                  )}
                                  <span className="text-sm font-medium text-gray-900 truncate">
                                    {p.name}
                                  </span>
                                </div>
                                <span className="text-sm font-bold text-red-600 shrink-0">
                                  {Number(p.fpp_points)} {cl.fpp}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          )}

          {tab === 'standings' && (
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  {cl.standingsTitle}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {isClubTournament ? cl.tournamentStandingsRules : cl.standingsRules}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs text-gray-500">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">{cl.colClub}</th>
                      <th className="px-3 py-2 text-center">{cl.colPlayed}</th>
                      <th className="px-3 py-2 text-center">{cl.colWins}</th>
                      {isClubTournament && (
                        <th className="px-3 py-2 text-center">{cl.colDraws}</th>
                      )}
                      <th className="px-3 py-2 text-center">{cl.colLosses}</th>
                      <th className="px-3 py-2 text-center">{cl.colSets}</th>
                      <th className="px-3 py-2 text-center">{cl.colPts}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankedStandings.map((row) => (
                      <tr key={row.id} className="border-t border-gray-100">
                        <td className="px-3 py-2.5 font-semibold text-gray-500">
                          {row.position ?? '—'}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-gray-900">
                          {teamById.get(row.team_id)?.name || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-center">{row.played}</td>
                        <td className="px-3 py-2.5 text-center">{row.won}</td>
                        {isClubTournament && (
                          <td className="px-3 py-2.5 text-center">{row.drawn ?? 0}</td>
                        )}
                        <td className="px-3 py-2.5 text-center">{row.lost}</td>
                        <td className="px-3 py-2.5 text-center">
                          {row.sets_won}-{row.sets_lost}
                        </td>
                        <td className="px-3 py-2.5 text-center font-bold text-red-600">
                          {row.points}
                        </td>
                      </tr>
                    ))}
                    {rankedStandings.length === 0 && (
                      <tr>
                        <td colSpan={isClubTournament ? 8 : 7} className="px-3 py-8 text-center text-gray-500">
                          {cl.noStandings}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'calendar' && (
            <div className="space-y-4">
              {(bundle?.matchdays || []).length === 0 ? (
                <div className="card p-6 text-center text-gray-500 text-sm">
                  {cl.calendarNotGenerated}
                </div>
              ) : (
                <>
                  <div className="card p-3 space-y-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCalendarMode('teams')}
                        className={`flex-1 px-3 py-2 text-sm rounded-xl font-medium ${
                          calendarMode === 'teams'
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-50 text-gray-700 border border-gray-200'
                        }`}
                      >
                        {cl.byTeam}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalendarMode('matchdays')}
                        className={`flex-1 px-3 py-2 text-sm rounded-xl font-medium ${
                          calendarMode === 'matchdays'
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-50 text-gray-700 border border-gray-200'
                        }`}
                      >
                        {cl.byMatchdays}
                      </button>
                    </div>

                    {calendarMode === 'teams' && (
                      <div className="flex flex-wrap gap-2">
                        {(bundle?.teams || []).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setCalendarTeamId(t.id)}
                            className={`px-3 py-1.5 text-xs rounded-full font-medium ${
                              calendarTeamId === t.id
                                ? 'bg-red-100 text-red-800 border border-red-300'
                                : 'bg-white text-gray-700 border border-gray-200'
                            }`}
                          >
                            {t.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {calendarMode === 'teams' ? (
                    <div className="card p-4 space-y-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {calendarTeamId ? teamById.get(calendarTeamId)?.name : cl.team}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {fmt(
                            isClubTournament
                              ? teamCalendar.length === 1
                                ? cl.ctGamesOne
                                : cl.ctGamesMany
                              : teamCalendar.length === 1
                                ? cl.gamesOne
                                : cl.gamesMany,
                            { n: teamCalendar.length },
                          )}
                        </p>
                      </div>
                      {teamCalendar.length === 0 ? (
                        <p className="text-sm text-gray-500">{cl.noTeamGames}</p>
                      ) : (
                        <div className="space-y-2">
                          {teamCalendar.map(({ c, md, isHome, opponentId }) => {
                            const opponent = opponentId ? teamById.get(opponentId) : null
                            const expanded = expandedConfrontationId === c.id
                            return (
                              <div
                                key={c.id}
                                className="border border-gray-100 rounded-xl overflow-hidden"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedConfrontationId(expanded ? null : c.id)
                                  }
                                  className="w-full p-3 flex items-center justify-between gap-2 text-left hover:bg-gray-50"
                                >
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                      {!isClubTournament && (
                                      <span
                                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                          isHome
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-sky-100 text-sky-800'
                                        }`}
                                      >
                                        {isHome ? cl.home : cl.away}
                                      </span>
                                      )}
                                      <span className="text-xs text-gray-500">
                                        {md?.label ||
                                          (md ? fmt(cl.matchdayN, { n: md.matchday_number }) : cl.matchday)}
                                      </span>
                                    </div>
                                    <p className="font-semibold text-gray-900 text-sm truncate">
                                      {cl.vs} {opponent?.name || '?'}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                      {c.scheduled_time
                                        ? new Date(c.scheduled_time).toLocaleString(locale, {
                                            day: '2-digit',
                                            month: 'short',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                          })
                                        : cl.noTime}
                                      {c.venue ? ` · ${c.venue}` : ''}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span
                                      className={`px-2 py-1 rounded-lg text-xs font-bold ${
                                        c.status === 'completed'
                                          ? 'bg-green-100 text-green-700'
                                          : 'bg-gray-100 text-gray-600'
                                      }`}
                                    >
                                      {isClubTournament && c.status === 'completed' && !c.winner_team_id
                ? cl.ctTie
                : confrontationScore(c, cl.scheduled)}
                                    </span>
                                    {expanded ? (
                                      <ChevronDown className="w-4 h-4 text-gray-400" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4 text-gray-400" />
                                    )}
                                  </div>
                                </button>
                                {!expanded &&
                                  ((calendarTeamId && captainTeamIds.has(calendarTeamId)) ||
                                    canSubmitResults(c) ||
                                    isClubTournament) && (
                                    <div className="px-3 pb-3">
                                      {renderAppliedJoker(c)}
                                      {calendarTeamId && captainTeamIds.has(calendarTeamId)
                                        ? renderCaptainLineupButton(c)
                                        : null}
                                      {renderResultsButton(c)}
                                      {renderJokerAction(c)}
                                    </div>
                                  )}
                                {expanded && renderConfrontationGames(c)}
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    (bundle?.matchdays || []).map((md) => {
                      const list = confrontationsByMatchday.get(md.id) || []
                      return (
                        <div key={md.id} className="card p-4 space-y-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {md.label || fmt(cl.matchdayN, { n: md.matchday_number })}
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {md.matchday_date
                                ? new Date(md.matchday_date + 'T12:00:00').toLocaleDateString(
                                    locale,
                                    {
                                      weekday: 'short',
                                      day: '2-digit',
                                      month: 'short',
                                    }
                                  )
                                : cl.dateTbd}
                              {!isClubTournament && (
                                <>
                                  {' · '}
                                  {md.leg === 'away' ? cl.legAway : cl.legHome}
                                </>
                              )}
                            </p>
                          </div>
                          <div className="space-y-2">
                            {list.length === 0 ? (
                              <p className="text-xs text-gray-500">{cl.noConfrontations}</p>
                            ) : (
                              list.map((c) => renderConfrontationDetail(c))
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </>
              )}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-4">
              {completedMatchdays.length === 0 ? (
                <div className="card p-6 text-center text-gray-500 text-sm">
                  {cl.noMatchdaysDone}
                </div>
              ) : (
                completedMatchdays.map((md) => {
                  const list = (confrontationsByMatchday.get(md.id) || []).filter(
                    (c) => c.status === 'completed'
                  )
                  return (
                    <div key={md.id} className="card p-4 space-y-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {md.label || fmt(cl.matchdayN, { n: md.matchday_number })}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {fmt(list.length === 1 ? cl.resultsOne : cl.resultsMany, { n: list.length })}
                        </p>
                      </div>
                      <div className="space-y-2">{list.map((c) => renderConfrontationDetail(c))}</div>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </>
      )}

      {doublesCtx && ctMatch && (
        <ClubTournamentDoublesModal
          matchdayId={doublesCtx.matchdayId}
          matchdayLabel={doublesCtx.matchdayLabel}
          team={doublesCtx.team}
          needed={ctMatch.doublesNeeded}
          matchdayCount={(bundle?.matchdays || []).length}
          locked={ctTeamLocked(doublesCtx.matchdayId, doublesCtx.team.id)}
          submitted={ctDoublesFor(doublesCtx.matchdayId, doublesCtx.team.id).some((row) => row.is_locked)}
          closed={ctClosed(doublesCtx.matchdayId)}
          existing={ctDoublesFor(doublesCtx.matchdayId, doublesCtx.team.id)}
          previousDoubles={(ctMatch.doubles || []).filter(
            (row) => row.team_id === doublesCtx.team.id && row.matchday_id !== doublesCtx.matchdayId,
          )}
          jokerDuoOrder={
            (ctMatch.jokers || []).find(
              (item) =>
                item.applied_matchday_id === doublesCtx.matchdayId &&
                item.winning_team_id === doublesCtx.team.id,
            )?.beneficiary_duo_order ?? null
          }
          levelByPlayerId={ctMatch.levelByPlayerId}
          onClose={() => setDoublesCtx(null)}
          onSuccess={() => {
            setDoublesCtx(null)
            void load()
          }}
        />
      )}

      {jokerCtx && ctMatch && (
        <ClubTournamentJokerModal
          fromMatchdayId={jokerCtx.fromMatchdayId}
          nextMatchdayId={jokerCtx.nextMatchdayId}
          team={jokerCtx.team}
          currentDuoOrder={
            (ctMatch.jokers || []).find((item) => item.from_matchday_id === jokerCtx.fromMatchdayId)
              ?.beneficiary_duo_order ?? null
          }
          onClose={() => setJokerCtx(null)}
          onSuccess={() => {
            setJokerCtx(null)
            void load()
          }}
        />
      )}

      {lineupCtx && !isClubTournament && (
        <ClubLeagueLineupModal
          confrontation={lineupCtx.confrontation}
          team={lineupCtx.team}
          onClose={() => setLineupCtx(null)}
          onSuccess={() => {
            setLineupCtx(null)
            void load()
          }}
        />
      )}

      {resultsConfrontation && !isClubTournament && (
        <ClubLeagueResultsModal
          confrontation={resultsConfrontation}
          homeTeam={
            resultsConfrontation.home_team_id
              ? teamById.get(resultsConfrontation.home_team_id)
              : null
          }
          awayTeam={
            resultsConfrontation.away_team_id
              ? teamById.get(resultsConfrontation.away_team_id)
              : null
          }
          homeLineup={
            resultsConfrontation.home_team_id
              ? lineupsByConfrontationTeam.get(
                  `${resultsConfrontation.id}:${resultsConfrontation.home_team_id}`
                ) || null
              : null
          }
          awayLineup={
            resultsConfrontation.away_team_id
              ? lineupsByConfrontationTeam.get(
                  `${resultsConfrontation.id}:${resultsConfrontation.away_team_id}`
                ) || null
              : null
          }
          existingGames={gamesByConfrontation.get(resultsConfrontation.id) || []}
          onClose={() => setResultsConfrontation(null)}
          onSuccess={() => {
            setResultsConfrontation(null)
            void load()
          }}
        />
      )}
    </div>
  )
}
