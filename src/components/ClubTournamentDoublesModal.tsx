import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Loader2, Save, Sparkles, X } from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { fmt } from '../lib/translations'
import type { ClubLeaguePlayerRow, ClubLeagueTeamRow } from '../lib/clubLeagueData'
import {
  clubTournamentErrorCode,
  clubTournamentLevel,
  clubTournamentPairKey,
  clubTournamentUniquePairLimit,
  saveClubTournamentDoublesDraft,
  submitClubTournamentDoubles,
  suggestClubTournamentPairs,
  type ClubTournamentDoubleRow,
  type ClubTournamentErrorCode,
} from '../lib/clubTournament'

type Props = {
  matchdayId: string
  matchdayLabel: string
  matchdayCount: number
  team: ClubLeagueTeamRow
  needed: number
  locked: boolean
  closed: boolean
  submitted: boolean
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
    case 'matchday_closed':
      return cl.ctErrClosed
    case 'lineup_locked':
      return cl.ctErrLocked
    case 'draft_missing':
      return fmt(cl.ctErrDraftMissing, { n: needed })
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

export default function ClubTournamentDoublesModal({
  matchdayId,
  matchdayLabel,
  matchdayCount,
  team,
  needed,
  locked,
  closed,
  submitted,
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
    setError('')
    // Só ao abrir esta jornada. O polling do ecrã não deve apagar o que o capitão está a escolher.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchdayId, needed, team.id])

  useEffect(() => {
    setSavedOrder(existing)
  }, [existing])

  const usedPartners = useMemo(() => {
    const set = new Set<string>()
    for (const row of previousDoubles) set.add(clubTournamentPairKey(row.player1_id, row.player2_id))
    return set
  }, [previousDoubles])

  const usedIds = useMemo(() => {
    const set = new Set<string>()
    for (const pair of pairs) {
      if (pair[0]) set.add(pair[0])
      if (pair[1]) set.add(pair[1])
    }
    return set
  }, [pairs])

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

  const pairLimit = clubTournamentUniquePairLimit(players.length)
  const remainingPairs = Math.max(0, pairLimit - usedPartners.size)
  const nearLimit = remainingPairs <= needed * Math.max(1, matchdayCount)
  const canEdit = !locked && needed > 0 && players.length >= needed * 2
  const canDraft = canEdit && !closed

  const validate = (): string => {
    if (pairs.length !== needed || pairs.some((pair) => !pair[0] || !pair[1] || pair[0] === pair[1])) {
      return fmt(cl.ctErrCount, { n: needed })
    }
    const ids = pairs.flat()
    if (new Set(ids).size !== ids.length) return cl.ctErrRepeated
    if (pairs.some((pair) => usedPartners.has(clubTournamentPairKey(pair[0], pair[1])))) return cl.ctErrPartner
    return ''
  }

  const persist = async (lock: boolean) => {
    if (saving) return
    setError('')
    const problem = validate()
    if (problem) {
      setError(problem)
      return
    }
    setSaving(true)
    try {
      const payload = pairs.map(([player1_id, player2_id]) => ({ player1_id, player2_id }))
      if (lock) await submitClubTournamentDoubles(matchdayId, team.id, payload)
      else await saveClubTournamentDoublesDraft(matchdayId, team.id, payload)
      onSuccess()
    } catch (err) {
      setError(errorText(clubTournamentErrorCode(err), cl as unknown as Record<string, string>, needed))
    } finally {
      setSaving(false)
    }
  }

  const suggest = () => {
    const suggested = suggestClubTournamentPairs({
      playerIds: players.map((player) => player.id),
      needed,
      usedPairKeys: usedPartners,
      levelOf: (id) => {
        const player = players.find((item) => item.id === id)
        return player ? clubTournamentLevel(player, levelByPlayerId) : 0
      },
    })
    if (suggested.length < needed) {
      setError(cl.ctErrSuggest)
      return
    }
    setError('')
    setPairs(suggested.map((pair) => [pair.player1_id, pair.player2_id]))
  }

  const choosePlayer = (index: number, slot: 0 | 1, value: string) => {
    const taken = pairs.some((item, i) => {
      if (i === index) return Boolean(value) && item[slot === 0 ? 1 : 0] === value
      return Boolean(value) && (item[0] === value || item[1] === value)
    })
    if (taken) {
      const name = players.find((player) => player.id === value)?.name || cl.ctPlayerA
      setError(fmt(cl.ctErrPlayerTaken, { name }))
      return
    }
    setError('')
    setPairs((current) => current.map((item, i) => {
      if (i !== index) return item
      return slot === 0 ? [value, item[1]] : [item[0], value]
    }))
  }

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 flex items-start sm:items-center justify-center z-[60] p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-24 sm:pb-4 overflow-y-auto overflow-x-hidden"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[min(92vh,calc(100dvh-5.5rem))] overflow-y-auto overflow-x-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="min-w-0 pr-2">
            <h2 className="text-xl font-semibold text-gray-900 break-words">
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
          <div className={`text-base px-3 py-2 rounded-xl leading-relaxed ${nearLimit ? 'bg-amber-50 text-amber-950' : 'bg-slate-50 text-gray-800'}`}>
            {fmt(cl.ctRemainingPairs, { left: remainingPairs, total: pairLimit })}
            {' '}
            {nearLimit ? cl.ctRemainingNear : cl.ctRemainingHint}
          </div>
          {jokerDuoOrder ? (
            <p className="text-base text-amber-900 bg-amber-50 rounded-xl px-3 py-2 leading-relaxed">
              {fmt(cl.ctJokerApplied, { team: team.name, n: jokerDuoOrder })}
            </p>
          ) : null}
          {locked && (
            <p className="text-base text-amber-950 bg-amber-50 rounded-xl px-3 py-2 leading-relaxed">
              {cl.ctDoublesLocked}
            </p>
          )}
          {!locked && closed && (
            <p className="text-base text-amber-950 bg-amber-50 rounded-xl px-3 py-2 leading-relaxed">
              {cl.ctClosedCanEdit}
            </p>
          )}
          {!locked && !closed && submitted && (
            <p className="text-base text-amber-950 bg-amber-50 rounded-xl px-3 py-2 leading-relaxed">
              {cl.ctSubmittedWait}
            </p>
          )}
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
                      <p className="text-base text-gray-700 break-words">{n1} / {n2}</p>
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
                    usedIds={usedIds}
                    currentId={pair[0]}
                    levelByPlayerId={levelByPlayerId}
                    levelLabel={cl.ctLevel}
                    value={pair[0]}
                    label={cl.ctPlayerA}
                    disabled={!canEdit || saving}
                    onChange={(value) => choosePlayer(index, 0, value)}
                  />
                  <PlayerSelect
                    players={players}
                    usedIds={usedIds}
                    currentId={pair[1]}
                    levelByPlayerId={levelByPlayerId}
                    levelLabel={cl.ctLevel}
                    value={pair[1]}
                    label={cl.ctPlayerB}
                    disabled={!canEdit || saving}
                    onChange={(value) => choosePlayer(index, 1, value)}
                  />
                </div>
                {pair[0] && pair[1] ? (
                  <p className="text-base text-gray-600">
                    {fmt(cl.ctLevelSum, {
                      n: (
                        clubTournamentLevel(players.find((p) => p.id === pair[0]) || { id: pair[0] }, levelByPlayerId) +
                        clubTournamentLevel(players.find((p) => p.id === pair[1]) || { id: pair[1] }, levelByPlayerId)
                      ).toFixed(2),
                    })}
                  </p>
                ) : null}
              </div>
            ))
          )}

          {canEdit && (
            <button
              type="button"
              disabled={saving || needed < 1}
              onClick={suggest}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border text-base font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {cl.ctSuggestDoubles}
            </button>
          )}

          {canEdit && preview.length > 0 && (
            <div className="rounded-xl bg-slate-50 p-3 space-y-2">
              <p className="text-base font-semibold text-gray-900">{cl.ctOrderPreview}</p>
              {preview.map((row, index) => (
                <p key={row.index} className="text-base text-gray-700 break-words">
                  {fmt(cl.duo, { n: index + 1 })}: {row.p1.name} / {row.p2.name}
                  {' · '}
                  {fmt(cl.ctLevelSum, { n: row.sum.toFixed(2) })}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-2 p-4 border-t border-gray-100 sticky bottom-0 bg-white">
          <button type="button" onClick={onClose} className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border text-base font-medium">
            {cl.ctClose}
          </button>
          {canEdit && (
            <>
              {canDraft && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void persist(false)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border text-base font-medium disabled:opacity-50"
                >
                  {cl.ctSaveDraft}
                </button>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() => void persist(true)}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 text-white text-base font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {submitted || closed ? cl.ctSaveChanges : cl.ctSubmitDoubles}
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

function PlayerSelect({
  players,
  usedIds,
  currentId,
  levelByPlayerId,
  levelLabel,
  value,
  label,
  disabled,
  onChange,
}: {
  players: ClubLeaguePlayerRow[]
  usedIds: Set<string>
  currentId: string
  levelByPlayerId: Record<string, number>
  levelLabel: string
  value: string
  label: string
  disabled: boolean
  onChange: (value: string) => void
}) {
  return (
    <label className="block min-w-0">
      <span className="text-base text-gray-600">{label}</span>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full min-w-0 min-h-[44px] rounded-xl border border-gray-200 px-3 py-2 text-base bg-white"
      >
        <option value="">—</option>
        {players
          .filter((player) => player.id === currentId || !usedIds.has(player.id))
          .map((player) => (
            <option key={player.id} value={player.id}>
              {player.name} · {levelLabel} {clubTournamentLevel(player, levelByPlayerId).toFixed(2)}
            </option>
          ))}
      </select>
    </label>
  )
}
