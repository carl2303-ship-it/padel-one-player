import { useEffect, useState } from 'react'
import { useI18n } from '../../lib/i18nContext'
import { fmt } from '../../lib/translations'
import type { OpenGame, OpenGamePlayer } from '../../lib/openGames'

const HONOR_BET_AMOUNT = 15

const ACTIVE_STATUSES = new Set(['locked', 'won', 'lost', 'refunded', 'void'])

function firstName(name?: string | null): string {
  const clean = (name || '').trim()
  if (!clean) return ''
  return clean.split(/\s+/)[0]
}

function statusLabel(
  status: OpenGamePlayer['honor_bet_status'],
  fg: {
    honorStatusLocked: string
    honorStatusWon: string
    honorStatusLost: string
    honorStatusRefunded: string
    honorStatusVoid: string
  },
): string {
  if (status === 'won') return fg.honorStatusWon
  if (status === 'lost') return fg.honorStatusLost
  if (status === 'refunded') return fg.honorStatusRefunded
  if (status === 'void') return fg.honorStatusVoid
  return fg.honorStatusLocked
}

export function HonorBetPanel({
  game,
  userId,
  playerAccountId,
  onChanged,
  compact = false,
}: {
  game: Pick<OpenGame, 'id' | 'status' | 'scheduled_at' | 'players'>
  userId?: string | null
  playerAccountId?: string | null
  onChanged?: () => void | Promise<void>
  compact?: boolean
}) {
  const { t } = useI18n()
  const fg = t.findGameUi
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const confirmed = (game.players || []).filter((p) => p.status === 'confirmed')
  const bettors = confirmed.filter((p) => ACTIVE_STATUSES.has(String(p.honor_bet_status || '')))
  const myPlayer = confirmed.find(
    (p) => p.user_id === userId || (playerAccountId && p.player_account_id === playerAccountId),
  )
  const myLocked = myPlayer?.honor_bet_status === 'locked'
  const started = new Date(game.scheduled_at).getTime() <= Date.now()
  const canAct =
    Boolean(myPlayer && playerAccountId) &&
    (game.status === 'open' || game.status === 'full') &&
    !started

  const handleToggle = async () => {
    if (!playerAccountId || !canAct) return
    setBusy(true)
    setError(null)
    try {
      const { placeHonorBet } = await import('../../lib/gamification')
      const res = await placeHonorBet(game.id, playerAccountId, !myLocked)
      if (!res.success) {
        setError(res.error || fg.honorError)
      } else if (onChanged) {
        await onChanged()
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`${compact ? 'mt-2' : 'mt-3'} rounded-xl border border-violet-200 bg-violet-50 px-3 py-3`}>
      <div className="flex items-start gap-2">
        <span className="text-xl leading-none mt-0.5" aria-hidden>⚖️</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-violet-950">{fg.honorTitle}</p>
          <p className="text-sm text-violet-900 leading-snug mt-1">{fg.honorExplain}</p>
        </div>
      </div>

      <div className="mt-2.5">
        {bettors.length === 0 ? (
          <p className="text-sm font-medium text-violet-900">{fg.honorNone}</p>
        ) : (
          <ul className="space-y-1.5">
            {bettors.map((p) => {
              const amount = p.honor_bet_credits && p.honor_bet_credits > 0 ? p.honor_bet_credits : HONOR_BET_AMOUNT
              const name = firstName(p.name) || t.common.player
              return (
                <li key={p.id} className="text-sm text-violet-950 leading-snug">
                  <span className="font-semibold">{name}</span>
                  {' · '}
                  {fmt(fg.honorAmount, { n: amount })}
                  {' · '}
                  {statusLabel(p.honor_bet_status, fg)}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {canAct && (
        <button
          type="button"
          disabled={busy}
          onClick={(e) => {
            e.stopPropagation()
            void handleToggle()
          }}
          className={`mt-3 w-full py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 ${
            myLocked
              ? 'bg-white text-violet-800 border border-violet-300'
              : 'bg-violet-600 text-white hover:bg-violet-700'
          }`}
        >
          {busy ? '…' : myLocked ? fg.honorCancel : fg.honorBet}
        </button>
      )}

      {!canAct && myPlayer && started && myLocked && (
        <p className="mt-2 text-sm text-violet-800">{fg.honorLockedAfterStart}</p>
      )}

      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  )
}

export function HonorBetFromGameId({
  gameId,
  userId,
  playerAccountId,
}: {
  gameId: string
  userId?: string | null
  playerAccountId?: string | null
}) {
  const [game, setGame] = useState<Pick<OpenGame, 'id' | 'status' | 'scheduled_at' | 'players'> | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const { supabase } = await import('../../lib/supabase')
      const { data } = await supabase
        .from('open_games')
        .select('id, status, scheduled_at')
        .eq('id', gameId)
        .maybeSingle()
      if (!data || cancelled) return
      const { data: playersData } = await supabase
        .from('open_game_players')
        .select('id, user_id, player_account_id, status, position, honor_bet_credits, honor_bet_status, honor_bet_locked_at')
        .eq('game_id', gameId)
        .eq('status', 'confirmed')
      const accountIds = [...new Set((playersData || []).map((p: { player_account_id?: string | null }) => p.player_account_id).filter(Boolean))]
      const names: Record<string, string> = {}
      if (accountIds.length > 0) {
        const { data: accounts } = await supabase
          .from('player_accounts')
          .select('id, name')
          .in('id', accountIds)
        for (const a of accounts || []) names[a.id] = a.name
      }
      if (cancelled) return
      setGame({
        id: data.id,
        status: data.status,
        scheduled_at: data.scheduled_at,
        players: (playersData || []).map((p: any) => ({
          ...p,
          name: (p.player_account_id && names[p.player_account_id]) || p.name,
        })),
      })
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [gameId])

  if (!game) return null
  return <HonorBetPanel game={game} userId={userId} playerAccountId={playerAccountId} compact />
}
