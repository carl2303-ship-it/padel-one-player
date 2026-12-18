import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { fmt } from '../lib/translations'
import { getTournamentRegistrationUrl } from '../lib/clubAndTournaments'
import {
  clubTournamentTeamError,
  fetchClubTournamentMembership,
  listClubTournamentTeams,
  registerClubTournamentPlayer,
  type ClubTournamentTeam,
} from '../lib/clubTournament'

type Props = {
  tournamentId: string
  playerAccountId?: string | null
  phone?: string | null
  tone?: 'app' | 'public'
  onJoined?: () => void
}

export default function ClubTournamentTeamChoice({
  tournamentId,
  playerAccountId = null,
  phone = null,
  tone = 'app',
  onJoined,
}: Props) {
  const { t } = useI18n()
  const cl = t.clubLeagueUi
  const [loading, setLoading] = useState(true)
  const [teams, setTeams] = useState<ClubTournamentTeam[]>([])
  const [enrolled, setEnrolled] = useState(false)
  const [loggedIn, setLoggedIn] = useState(false)
  const [assignedTeam, setAssignedTeam] = useState<string | null>(null)
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [membership, listed] = await Promise.all([
        fetchClubTournamentMembership(tournamentId, playerAccountId),
        listClubTournamentTeams(tournamentId),
      ])
      setLoggedIn(membership.loggedIn)
      setEnrolled(membership.enrolled)
      setAssignedTeam(membership.teamName)
      setTeams(listed)
    } catch (err) {
      setError(err instanceof Error ? err.message : cl.loadErrorTournament)
    } finally {
      setLoading(false)
    }
  }, [tournamentId, playerAccountId, cl.loadErrorTournament])

  useEffect(() => {
    void load()
  }, [load])

  const registerHref = getTournamentRegistrationUrl(tournamentId, phone || undefined)
  const publicTone = tone === 'public'

  const choose = async () => {
    const chosen = teams.find((team) => team.team_id === selectedTeamId)
    if (!chosen) {
      setError(cl.ctChooseTeam)
      return
    }
    if (chosen.spots_left <= 0) {
      setError(clubTournamentTeamError('team_full', teams, chosen.team_name, cl))
      return
    }
    setBusy(true)
    setError('')
    try {
      await registerClubTournamentPlayer(tournamentId, chosen.team_id)
      setAssignedTeam(chosen.team_name)
      onJoined?.()
    } catch (err) {
      const raw =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : String(err)
      const refreshed = await listClubTournamentTeams(tournamentId).catch(() => teams)
      setTeams(refreshed)
      setError(clubTournamentTeamError(raw, refreshed, chosen.team_name, cl))
      if (raw.includes('already_registered')) {
        const membership = await fetchClubTournamentMembership(tournamentId, playerAccountId)
        setAssignedTeam(membership.teamName)
        onJoined?.()
      }
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className={`animate-spin ${publicTone ? 'h-6 w-6 text-[#E11D48]' : 'h-6 w-6 text-red-600'}`} />
      </div>
    )
  }

  if (assignedTeam) {
    return (
      <div className={`rounded-xl px-4 py-3 text-base ${publicTone ? 'bg-emerald-50 text-emerald-900' : 'bg-emerald-50 text-emerald-900'}`}>
        {fmt(cl.ctJoinedTeam, { team: assignedTeam })}
      </div>
    )
  }

  if (!loggedIn || !enrolled) {
    return (
      <div className="space-y-2">
        <p className={`text-base leading-relaxed ${publicTone ? 'text-rose-50' : 'text-gray-700'}`}>
          {cl.ctRegisterFirst}
        </p>
        <a
          href={registerHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-3 rounded-xl text-base font-bold ${
            publicTone ? 'bg-white text-[#E11D48]' : 'bg-red-600 text-white shadow-sm'
          }`}
        >
          {cl.ctRegisterCta}
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className={`text-base font-semibold ${publicTone ? 'text-white' : 'text-gray-900'}`}>{cl.ctChooseTeam}</p>
      <p className={`text-base leading-relaxed ${publicTone ? 'text-rose-50' : 'text-gray-700'}`}>{cl.ctAfterSignup}</p>
      {error && (
        <div className="bg-red-50 text-red-700 text-base px-3 py-2 rounded-xl">{error}</div>
      )}
      {teams.length === 0 ? (
        <p className={`text-base ${publicTone ? 'text-rose-50' : 'text-gray-700'}`}>{cl.ctNoTeamsYet}</p>
      ) : (
        teams.map((team) => {
          const full = team.spots_left <= 0
          const selected = selectedTeamId === team.team_id
          return (
            <button
              key={team.team_id}
              type="button"
              onClick={() => {
                if (full) {
                  setSelectedTeamId('')
                  setError(clubTournamentTeamError('team_full', teams, team.team_name, cl))
                  return
                }
                setSelectedTeamId(team.team_id)
                setError('')
              }}
              className={`w-full min-h-[44px] text-left border rounded-xl px-4 py-3 ${
                selected
                  ? publicTone
                    ? 'border-white bg-white text-[#0F172A]'
                    : 'border-red-600 bg-red-50'
                  : publicTone
                    ? 'border-white/40 bg-white/10 text-white'
                    : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-base font-semibold">{team.team_name}</p>
                  <p className={`text-base ${selected || !publicTone ? 'text-gray-600' : 'text-rose-50'}`}>
                    {cl.ctCaptain}: {team.captain_name || '—'}
                  </p>
                </div>
                <p className="text-base font-medium whitespace-nowrap">
                  {full ? cl.ctTeamFullShort : `${team.spots_left} ${cl.ctSpotsLeft}`}
                </p>
              </div>
              <p className={`text-base mt-1 ${selected || !publicTone ? 'text-gray-600' : 'text-rose-50'}`}>
                {team.player_count}/{team.max_players}
              </p>
            </button>
          )
        })
      )}
      {teams.length > 0 && (
        <button
          type="button"
          disabled={busy || !selectedTeamId}
          onClick={() => void choose()}
          className={`w-full min-h-[44px] px-4 py-3 rounded-xl text-base font-bold disabled:opacity-50 ${
            publicTone ? 'bg-white text-[#E11D48]' : 'bg-red-600 text-white'
          }`}
        >
          {busy ? cl.ctJoining : cl.ctConfirmTeam}
        </button>
      )}
    </div>
  )
}
