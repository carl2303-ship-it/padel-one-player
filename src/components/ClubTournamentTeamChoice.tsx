import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { fmt } from '../lib/translations'
import { getTournamentRegistrationUrl } from '../lib/clubAndTournaments'
import { fetchClubTournamentMembership } from '../lib/clubTournament'

type Props = {
  tournamentId: string
  playerAccountId?: string | null
  phone?: string | null
  tone?: 'app' | 'public'
}

export default function ClubTournamentTeamChoice({
  tournamentId,
  playerAccountId = null,
  phone = null,
  tone = 'app',
}: Props) {
  const { t } = useI18n()
  const cl = t.clubLeagueUi
  const [loading, setLoading] = useState(true)
  const [assignedTeam, setAssignedTeam] = useState<string | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const membership = await fetchClubTournamentMembership(tournamentId, playerAccountId)
      setAssignedTeam(membership.teamName)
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

  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className={`animate-spin ${publicTone ? 'h-6 w-6 text-[#E11D48]' : 'h-6 w-6 text-red-600'}`} />
      </div>
    )
  }

  if (assignedTeam) {
    return (
      <div className="rounded-xl bg-emerald-50 px-4 py-3 text-base text-emerald-900">
        {fmt(cl.ctJoinedTeam, { team: assignedTeam })}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {error && (
        <div className="rounded-xl bg-red-50 px-3 py-2 text-base text-red-700">{error}</div>
      )}
      <p className={`text-base leading-relaxed ${publicTone ? 'text-rose-50' : 'text-gray-700'}`}>
        {cl.ctRegisterFirst}
      </p>
      <a
        href={registerHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-bold ${
          publicTone ? 'bg-white text-[#E11D48]' : 'bg-red-600 text-white shadow-sm'
        }`}
      >
        {cl.ctRegisterCta}
        <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  )
}
