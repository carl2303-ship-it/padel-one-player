import { useState } from 'react'
import { useI18n } from '../../lib/i18nContext'
import { fmt } from '../../lib/translations'
import type { Language } from '../../lib/translations'
import type { OpenGame, OpenGamePlayer } from '../../lib/openGames'

const HONOR_BET_AMOUNT = 15

const ACTIVE_STATUSES = new Set(['locked', 'won', 'lost', 'refunded', 'void'])

function firstName(name?: string | null): string {
  const clean = (name || '').trim()
  if (!clean) return ''
  return clean.split(/\s+/)[0]
}

function joinNames(names: string[], andWord: string): string {
  if (names.length <= 1) return names[0] || ''
  return `${names.slice(0, -1).join(', ')} ${andWord} ${names[names.length - 1]}`
}

function honorHelpHref(language: Language): string {
  const page = language === 'pt' ? '/help/index.html' : `/help/${language}.html`
  return `${page}#aposta-de-honra`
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
  const { t, language } = useI18n()
  const fg = t.findGameUi
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (game.status !== 'open' && game.status !== 'full') return null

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
  const otherBettorNames = bettors
    .filter((p) => p.id !== myPlayer?.id && p.honor_bet_status === 'locked')
    .map((p) => firstName(p.name) || t.common.player)
  const inviteText =
    canAct && !myLocked && otherBettorNames.length === 1
      ? fmt(fg.honorInviteOne, { name: otherBettorNames[0] })
      : canAct && !myLocked && otherBettorNames.length > 1
        ? fmt(fg.honorInviteMany, { names: joinNames(otherBettorNames, fg.honorInviteAnd) })
        : null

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
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xl leading-none" aria-hidden>⚖️</span>
          <p className="text-base font-bold text-violet-950 leading-snug">{fg.honorTitle}</p>
        </div>
        <a
          href={honorHelpHref(language)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 text-sm font-semibold text-violet-800 underline underline-offset-2 leading-snug"
        >
          {fg.honorHelpLink}
        </a>
      </div>

      {inviteText ? (
        <p className="mt-2 text-base font-semibold text-violet-950 leading-snug">{inviteText}</p>
      ) : bettors.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {bettors.map((p) => {
            const amount = p.honor_bet_credits && p.honor_bet_credits > 0 ? p.honor_bet_credits : HONOR_BET_AMOUNT
            const name = firstName(p.name) || t.common.player
            return (
              <li key={p.id} className="text-base text-violet-950 leading-snug">
                <span className="font-semibold">{name}</span>
                {' · '}
                {fmt(fg.honorAmount, { n: amount })}
                {' · '}
                {statusLabel(p.honor_bet_status, fg)}
              </li>
            )
          })}
        </ul>
      ) : null}

      {canAct && (
        <button
          type="button"
          disabled={busy}
          onClick={(e) => {
            e.stopPropagation()
            void handleToggle()
          }}
          className={`mt-3 w-full py-2.5 rounded-xl text-base font-semibold transition-colors disabled:opacity-60 ${
            myLocked
              ? 'bg-white text-violet-800 border border-violet-300'
              : 'bg-violet-600 text-white hover:bg-violet-700'
          }`}
        >
          {busy ? '…' : myLocked ? fg.honorCancel : fg.honorBet}
        </button>
      )}

      {!canAct && myPlayer && started && myLocked && (
        <p className="mt-2 text-base text-violet-800 leading-snug">{fg.honorLockedAfterStart}</p>
      )}

      {error && <p className="mt-2 text-base text-red-700">{error}</p>}
    </div>
  )
}
