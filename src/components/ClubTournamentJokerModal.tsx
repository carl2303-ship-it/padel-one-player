import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Loader2, X } from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { fmt } from '../lib/translations'
import type { ClubLeagueTeamRow } from '../lib/clubLeagueData'
import {
  assignClubTournamentJoker,
  clubTournamentErrorCode,
  clubTournamentPairKey,
  fetchClubTournamentTeamDoubles,
  type ClubTournamentDoubleRow,
  type ClubTournamentErrorCode,
} from '../lib/clubTournament'

type Props = {
  fromMatchdayId: string
  nextMatchdayId: string
  team: ClubLeagueTeamRow
  currentDuoOrder: number | null
  onClose: () => void
  onSuccess: () => void
}

function errorText(code: ClubTournamentErrorCode | null, cl: Record<string, string>): string {
  switch (code) {
    case 'not_authenticated':
      return cl.ctErrAuth
    case 'results_missing':
      return cl.ctErrResultsMissing
    case 'matchday_tie':
      return cl.ctErrTie
    case 'not_authorized':
      return cl.ctErrNotCaptain
    case 'no_next_matchday':
      return cl.ctErrNoNext
    case 'next_lineup_missing':
    case 'invalid_pair':
      return cl.ctErrNextLineup
    case 'matchday_closed':
      return cl.ctErrClosed
    case 'lineup_locked':
      return cl.ctErrLocked
    case 'draft_missing':
      return cl.ctErrDraftMissingJoker
    default:
      return cl.ctErrGeneric
  }
}

export default function ClubTournamentJokerModal({
  fromMatchdayId,
  nextMatchdayId,
  team,
  currentDuoOrder,
  onClose,
  onSuccess,
}: Props) {
  const { t } = useI18n()
  const cl = t.clubLeagueUi
  const [nextDoubles, setNextDoubles] = useState<ClubTournamentDoubleRow[]>([])
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const names = new Map((team.club_league_players || []).map((player) => [player.id, player.name]))

  const applyDoubles = (rows: ClubTournamentDoubleRow[], preferKey: string | null, preferOrder: number | null) => {
    setNextDoubles(rows)
    const byKey = preferKey
      ? rows.find((row) => clubTournamentPairKey(row.player1_id, row.player2_id) === preferKey)
      : null
    const byOrder = preferOrder
      ? rows.find((row) => row.duo_order === preferOrder)
      : null
    const chosen = byKey || byOrder || null
    setSelectedKey(chosen ? clubTournamentPairKey(chosen.player1_id, chosen.player2_id) : null)
  }

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const rows = await fetchClubTournamentTeamDoubles(nextMatchdayId, team.id)
        if (!cancelled) applyDoubles(rows, null, currentDuoOrder)
      } catch {
        if (!cancelled) setError(cl.ctErrGeneric)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [nextMatchdayId, team.id, currentDuoOrder, cl.ctErrGeneric])

  const handleSave = async () => {
    if (!selectedKey || saving) return
    setSaving(true)
    setError('')
    try {
      const fresh = await fetchClubTournamentTeamDoubles(nextMatchdayId, team.id)
      const chosen = fresh.find((row) => clubTournamentPairKey(row.player1_id, row.player2_id) === selectedKey)
      if (!chosen) {
        applyDoubles(fresh, null, null)
        setError(cl.ctErrNextLineup)
        return
      }
      applyDoubles(fresh, selectedKey, chosen.duo_order)
      await assignClubTournamentJoker(fromMatchdayId, chosen.duo_order)
      onSuccess()
    } catch (err) {
      setError(errorText(clubTournamentErrorCode(err), cl as unknown as Record<string, string>))
    } finally {
      setSaving(false)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 flex items-start sm:items-center justify-center z-[60] p-4 overflow-y-auto overflow-x-hidden"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg my-auto overflow-x-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between p-4 border-b border-gray-100">
          <div className="min-w-0 pr-2">
            <h2 className="text-xl font-semibold text-gray-900 break-words">{fmt(cl.ctJokerTitle, { team: team.name })}</h2>
            <p className="text-base text-gray-600 mt-1 leading-relaxed">{cl.ctJokerLead}</p>
            <p className="text-base text-gray-600 mt-1 leading-relaxed">{cl.ctJokerReload}</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          {error && <div className="bg-red-50 text-red-700 text-base px-3 py-2 rounded-xl leading-relaxed">{error}</div>}
          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : nextDoubles.length === 0 ? (
            <p className="text-base text-amber-900 bg-amber-50 rounded-xl px-3 py-2 leading-relaxed">{cl.ctJokerMissingNext}</p>
          ) : (
            nextDoubles
              .slice()
              .sort((a, b) => a.duo_order - b.duo_order)
              .map((row) => {
                const key = clubTournamentPairKey(row.player1_id, row.player2_id)
                return (
                  <button
                    key={row.id}
                    type="button"
                    disabled={saving}
                    onClick={() => setSelectedKey(key)}
                    className={`w-full text-left rounded-xl border px-3 py-3 min-h-[44px] ${
                      selectedKey === key ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white'
                    }`}
                  >
                    <p className="text-base font-semibold text-gray-900">{fmt(cl.duo, { n: row.duo_order })}</p>
                    <p className="text-base text-gray-700 break-words">
                      {names.get(row.player1_id) || '—'} / {names.get(row.player2_id) || '—'}
                    </p>
                  </button>
                )
              })
          )}
        </div>
        <div className="flex gap-2 p-4 border-t border-gray-100">
          <button type="button" onClick={onClose} className="flex-1 min-h-[44px] rounded-xl border text-base font-medium">
            {cl.ctClose}
          </button>
          {nextDoubles.length > 0 && (
            <button
              type="button"
              disabled={saving || loading || !selectedKey}
              onClick={() => void handleSave()}
              className="flex-1 min-h-[44px] rounded-xl bg-red-600 text-white text-base font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {cl.ctJokerCta}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
