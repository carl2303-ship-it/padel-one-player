import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Loader2, Save, X } from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { fmt } from '../lib/translations'
import type { ClubLeaguePlayerRow, ClubLeagueTeamRow } from '../lib/clubLeagueData'
import {
  clubTournamentErrorCode,
  clubTournamentLevel,
  submitClubTournamentDoubles,
  type ClubTournamentDoubleRow,
  type ClubTournamentErrorCode,
} from '../lib/clubTournament'

type Props = {
  matchdayId: string
  matchdayLabel: string
  team: ClubLeagueTeamRow
  needed: number
  locked: boolean
  existing: ClubTournamentDoubleRow[]
  previousDoubles: ClubTournamentDoubleRow[]
  jokerDuoOrder: number | null
  levelByPlayerId: Record<string, number>
  onClose: () => void
  onSuccess: () => void
}

type PairSlot = [string, string]

function errorText(
  code: ClubTournamentErrorCode | null,
  cl: Record<string, string>,
  needed: number,
): string {
  switch (code) {
    case 'not_authenticated':
      return cl.ctErrAuth
    case 'tournament_started':
      return cl.ctErrStarted
    case 'partner_already_used':
      return cl.ctErrPartner
    case 'wrong_double_count':
    case 'pairs_required':
      return fmt(cl.ctErrCount, { n: needed })
    case 'player_repeated_in_matchday':
      return cl.ctErrRepeated
    case 'invalid_pair':
      return cl.ctErrInvalid
    case 'player_not_on_team':
      return cl.ctErrNotOnTeam
    case 'not_authorized':
      return cl.ctErrNotCaptain
    case 'not_enough_players_or_courts':
      return cl.ctNeedPlayers
    default:
      return cl.ctErrGeneric
  }
}

function partnerKey(a: string, b: string): string {
  return [a, b].sort().join(':')
}

export default function ClubTournamentDoublesModal({
  matchdayId,
  matchdayLabel,
  team,
  needed,
  locked,
  existing,
  previousDoubles,
  jokerDuoOrder,
  levelByPlayerId,
  onClose,
  onSuccess,
}: Props) {
  const { t } = useI18n()
  const cl = t.clubLeagueUi
  const players = useMemo(
    () => [...(team.club_league_players || [])].sort((a, b) => a.player_order - b.player_order),
    [team.club_league_players],
  )
  const [pairs, setPairs] = useState<PairSlot[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [savedOrder, setSavedOrder] = useState<ClubTournamentDoubleRow[]>(existing)

  useEffect(() => {
    const next: PairSlot[] = Array.from({ length: Math.max(needed, 0) }, (_, index) => {
      const row = existing.find((item) => item.duo_order === index + 1)
      return row ? [row.player1_id, row.player2_id] : ['', '']
    })
    setPairs(next)
    setSavedOrder(existing)
    setError('')
  }, [existing, needed, team.id])

  const usedPartners = useMemo(() => {
    const set = new Set<string>()
    for (const row of previousDoubles) set.add(partnerKey(row.player1_id, row.player2_id))
    return set
  }, [previousDoubles])

  const preview = useMemo(() => {
    const filled = pairs
      .map((pair, index) => {
        const p1 = players.find((p) => p.id === pair[0])
        const p2 = players.find((p) => p.id === pair[1])
        if (!p1 || !p2) return null
        const sum = clubTournamentLevel(p1, levelByPlayerId) + clubTournamentLevel(p2, levelByPlayerId)
        return { index, p1, p2, sum }
      })
      .filter((row): row is { index: number; p1: ClubLeaguePlayerRow; p2: ClubLeaguePlayerRow; sum: number } => Boolean(row))
    return [...filled].sort((a, b) => b.sum - a.sum || a.index - b.index)
  }, [pairs, players, levelByPlayerId])

  const canEdit = !locked && needed > 0 && players.length >= needed * 2

  const handleSave = async () => {
    setError('')
    if (pairs.length !== needed || pairs.some((pair) => !pair[0] || !pair[1] || pair[0] === pair[1])) {
      setError(fmt(cl.ctErrCount, { n: needed }))
      return
    }
    const ids = pairs.flat()
    if (new Set(ids).size !== ids.length) {
      setError(cl.ctErrRepeated)
      return
    }
    if (pairs.some((pair) => usedPartners.has(partnerKey(pair[0], pair[1])))) {
      setError(cl.ctErrPartner)
      return
    }
    setSaving(true)
    try {
      await submitClubTournamentDoubles(
        matchdayId,
        team.id,
        pairs.map(([player1_id, player2_id]) => ({ player1_id, player2_id })),
      )
      onSuccess()
    } catch (err) {
      setError(errorText(clubTournamentErrorCode(err), cl as unknown as Record<string, string>, needed))
    } finally {
      setSaving(false)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 flex items-start sm:items-center justify-center z-[60] p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-24 sm:pb-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[min(92vh,calc(100dvh-5.5rem))] overflow-y-auto my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="min-w-0 pr-2">
            <h2 className="text-xl font-semibold text-gray-900">
              {fmt(cl.ctDoublesTitle, { matchday: matchdayLabel, team: team.name })}
            </h2>
            <p className="text-base text-gray-600 mt-1 leading-relaxed">
              {locked ? cl.ctDoublesLocked : fmt(cl.ctDoublesLead, { n: needed })}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-base px-3 py-2 rounded-xl leading-relaxed">{error}</div>}
          {jokerDuoOrder ? (
            <p className="text-base text-amber-900 bg-amber-50 rounded-xl px-3 py-2 leading-relaxed">
              {fmt(cl.ctJokerApplied, { team: team.name, n: jokerDuoOrder })}
            </p>
          ) : null}
          {needed < 1 && (
            <div className="bg-amber-50 text-amber-900 text-base px-3 py-2 rounded-xl leading-relaxed">{cl.ctNeedPlayers}</div>
          )}
          {needed > 0 && players.length < needed * 2 && (
            <div className="bg-amber-50 text-amber-900 text-base px-3 py-2 rounded-xl leading-relaxed">{cl.ctNeedPlayers}</div>
          )}

          {locked && savedOrder.length > 0 ? (
            <div className="space-y-2">
              {savedOrder
                .slice()
                .sort((a, b) => a.duo_order - b.duo_order)
                .map((row) => {
                  const n1 = players.find((p) => p.id === row.player1_id)?.name || '—'
                  const n2 = players.find((p) => p.id === row.player2_id)?.name || '—'
                  return (
                    <div key={row.id} className="border border-gray-100 rounded-xl p-3">
                      <p className="text-base font-semibold text-gray-900">{fmt(cl.duo, { n: row.duo_order })}</p>
                      <p className="text-base text-gray-700">{n1} / {n2}</p>
                      <p className="text-base text-gray-500">{fmt(cl.ctLevelSum, { n: Number(row.level_sum).toFixed(2) })}</p>
                      {jokerDuoOrder === row.duo_order ? (
                        <p className="text-base text-amber-800">{cl.ctJokerLabel}</p>
                      ) : null}
                    </div>
                  )
                })}
            </div>
          ) : (
            pairs.map((pair, index) => (
              <div key={index} className="border border-gray-100 rounded-xl p-3 space-y-2">
                <p className="text-base font-semibold text-gray-900">{fmt(cl.duo, { n: index + 1 })}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <PlayerSelect
                    players={players}
                    levelByPlayerId={levelByPlayerId}
                    levelLabel={cl.ctLevel}
                    value={pair[0]}
                    label={cl.ctPlayerA}
                    disabled={!canEdit}
                    onChange={(value) =>
                      setPairs((current) => current.map((item, i) => (i === index ? [value, item[1]] : item)))
                    }
                  />
                  <PlayerSelect
                    players={players}
                    levelByPlayerId={levelByPlayerId}
                    levelLabel={cl.ctLevel}
                    value={pair[1]}
                    label={cl.ctPlayerB}
                    disabled={!canEdit}
                    onChange={(value) =>
                      setPairs((current) => current.map((item, i) => (i === index ? [item[0], value] : item)))
                    }
                  />
                </div>
              </div>
            ))
          )}

          {!locked && preview.length > 0 && (
            <div className="rounded-xl bg-slate-50 p-3 space-y-2">
              <p className="text-base font-semibold text-gray-900">{cl.ctOrderPreview}</p>
              {preview.map((row, index) => (
                <p key={row.index} className="text-base text-gray-700">
                  {fmt(cl.duo, { n: index + 1 })}: {row.p1.name} / {row.p2.name}
                  {' · '}
                  {fmt(cl.ctLevelSum, { n: row.sum.toFixed(2) })}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2 p-4 border-t border-gray-100 sticky bottom-0 bg-white">
          <button type="button" onClick={onClose} className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border text-base font-medium">
            {cl.ctClose}
          </button>
          {canEdit && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 text-white text-base font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {cl.ctSubmitDoubles}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

function PlayerSelect({
  players,
  levelByPlayerId,
  levelLabel,
  value,
  label,
  disabled,
  onChange,
}: {
  players: ClubLeaguePlayerRow[]
  levelByPlayerId: Record<string, number>
  levelLabel: string
  value: string
  label: string
  disabled: boolean
  onChange: (value: string) => void
}) {
  return (
    <label className="block">
      <span className="text-base text-gray-600">{label}</span>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full min-h-[44px] rounded-xl border border-gray-200 px-3 py-2 text-base bg-white"
      >
        <option value="">—</option>
        {players.map((player) => (
          <option key={player.id} value={player.id}>
            {player.name} · {levelLabel} {clubTournamentLevel(player, levelByPlayerId).toFixed(2)}
          </option>
        ))}
      </select>
    </label>
  )
}
