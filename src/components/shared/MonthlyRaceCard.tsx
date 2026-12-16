import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, ChevronDown, Circle, ShieldAlert, Trophy } from 'lucide-react'
import { useI18n } from '../../lib/i18nContext'
import { fmt, LOCALE_BY_LANG, ordinal } from '../../lib/translations'
import { fetchMonthlyRace, type MonthlyRace, type MonthlyRacePrize, type MonthlyRaceRow } from '../../lib/monthlyRace'
import { subscribeToPush } from '../../lib/pushNotifications'
import { evaluateWelcomeAndReferral } from '../../lib/welcomeReferral'
import type { PlayerAccount } from '../../lib/supabase'
import { fetchActivePlayerBadges, type PlayerBadge } from '../../lib/gamification'
import EmailVerifyPanel from './EmailVerifyPanel'

function Avatar({ row }: { row: MonthlyRaceRow }) {
  const initial = (row.name || '?').trim().charAt(0).toUpperCase()
  return row.avatar_url ? (
    <img src={row.avatar_url} alt="" className="w-11 h-11 rounded-full object-cover bg-gray-700 flex-shrink-0" />
  ) : (
    <div className="w-11 h-11 rounded-full bg-gray-700 text-gray-100 text-base font-bold flex items-center justify-center flex-shrink-0">
      {initial}
    </div>
  )
}

function ChecklistRow({ ok, label, children }: { ok: boolean; label: string; children?: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-start gap-2.5">
        {ok ? (
          <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
        ) : (
          <Circle className="w-6 h-6 text-amber-300 flex-shrink-0" />
        )}
        <p className={`text-base font-semibold leading-snug ${ok ? 'text-emerald-300' : 'text-white'}`}>{label}</p>
      </div>
      {children && <div className="pl-8 space-y-2">{children}</div>}
    </div>
  )
}

const actionBtn =
  'min-h-[44px] px-4 rounded-xl text-base font-semibold disabled:opacity-60 transition-colors'

export default function MonthlyRaceCard({
  player,
  onOpenGames,
}: {
  player?: PlayerAccount | null
  onOpenGames?: () => void
}) {
  const { t, language } = useI18n()
  const m = t.monthlyRace
  const [race, setRace] = useState<MonthlyRace | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [showEmailPanel, setShowEmailPanel] = useState(false)
  const [pushBusy, setPushBusy] = useState(false)
  const [pushMsg, setPushMsg] = useState<{ text: string; error: boolean } | null>(null)
  const [badges, setBadges] = useState<PlayerBadge[]>([])

  const load = useCallback(async () => {
    const r = await fetchMonthlyRace()
    setRace(r)
    setFailed(!r)
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchMonthlyRace().then((r) => {
      if (cancelled) return
      setRace(r)
      setFailed(!r)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!player?.id) return
    let cancelled = false
    fetchActivePlayerBadges(player.id)
      .then((b) => {
        if (!cancelled) setBadges(b)
      })
      .catch(() => null)
    return () => {
      cancelled = true
    }
  }, [player?.id])

  const afterEligibilityChange = useCallback(async () => {
    if (player?.id) await evaluateWelcomeAndReferral(player.id).catch(() => null)
    setShowEmailPanel(false)
    await load()
  }, [player?.id, load])

  const handleEnablePush = async () => {
    if (!player?.id) return
    setPushBusy(true)
    setPushMsg(null)
    try {
      const ok = await subscribeToPush(player.id)
      if (ok) {
        setPushMsg({ text: m.pushOn, error: false })
        await afterEligibilityChange()
      } else {
        setPushMsg({ text: m.pushFail, error: true })
      }
    } finally {
      setPushBusy(false)
    }
  }

  if (loading) {
    return <div className="rounded-2xl bg-gray-900 h-40 animate-pulse" aria-hidden />
  }
  if (failed || !race) {
    return (
      <div className="rounded-2xl bg-gray-900 p-4 text-base text-gray-300 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-amber-400" /> {m.loadError}
      </div>
    )
  }

  const locale = LOCALE_BY_LANG[language]
  const monthLabel = new Date(race.monthStart).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Lisbon',
  })
  const msLeft = new Date(race.monthEnd).getTime() - Date.now()
  const daysLeft = Math.max(Math.ceil(msLeft / 86_400_000), 0)
  const daysLabel = daysLeft <= 1 ? m.lastDay : daysLeft === 2 ? m.daysLeftOne : fmt(m.daysLeft, { n: daysLeft })

  const prizeLabel = (p?: MonthlyRacePrize) => {
    if (!p) return ''
    const byLang = { pt: p.label_pt, en: p.label_en, es: p.label_es, fr: p.label_fr }[language]
    return byLang || p.label_pt || p.label_en || ''
  }
  const prizeFor = (rank: number) => race.prizes.find((p) => p.rank === rank)
  const announcedPrizes = [1, 2, 3].filter((rank) => prizeLabel(prizeFor(rank)))

  const my = race.my
  const myInTop = !!my && race.top.some((r) => r.player_account_id === my.player_account_id)
  const gamesMissing = my?.games_missing ?? 0

  const renderRow = (row: MonthlyRaceRow, idx: number) => {
    const rank = row.rank ?? idx + 1
    const podium = rank <= 3
    return (
      <div
        key={row.player_account_id}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${
          row.is_me ? 'bg-amber-400/15 ring-1 ring-amber-400/50' : 'bg-gray-800/70'
        }`}
      >
        <span className={`w-8 text-center text-lg font-bold ${podium ? 'text-amber-300' : 'text-gray-300'}`}>
          {rank}
        </span>
        <Avatar row={row} />
        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-white truncate">
            {row.name || '—'}
            {row.is_me && <span className="ml-2 text-sm font-bold text-amber-300 uppercase">{m.you}</span>}
          </p>
          <span
            className={`inline-flex items-center gap-1 text-[15px] font-semibold mt-0.5 ${
              row.eligible ? 'text-emerald-400' : 'text-gray-300'
            }`}
          >
            {row.eligible ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            {row.eligible ? m.eligible : m.notEligible}
          </span>
        </div>
        <span className="text-base font-bold text-white whitespace-nowrap">{fmt(m.points, { n: row.points })}</span>
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 p-4 space-y-5 shadow-lg" id="monthly-rewards-race">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-amber-400" /> {m.title}
            </h2>
            <p className="text-[15px] text-gray-300 mt-1">{fmt(m.subtitle, { month: monthLabel })}</p>
          </div>
          <span className="text-sm font-semibold text-amber-300 bg-amber-400/10 border border-amber-400/30 px-3 py-1.5 rounded-full whitespace-nowrap">
            {daysLabel}
          </span>
        </div>
        <p className="text-base text-gray-100 leading-snug">{m.oneLine}</p>
      </div>

      {announcedPrizes.length > 0 && (
        <div>
          <p className="text-sm uppercase tracking-wide font-semibold text-gray-300 mb-2">{m.prizes}</p>
          <div className="space-y-2">
            {announcedPrizes.map((rank) => (
              <div key={rank} className="rounded-xl bg-gray-800/70 border border-gray-700/60 px-3 py-2.5 flex items-center gap-3">
                <p className="text-base font-bold text-amber-300 w-10">{ordinal(rank, language)}</p>
                <p className="text-base text-gray-100 leading-tight">{prizeLabel(prizeFor(rank))}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-300 mt-2">{m.prizeNote}</p>
        </div>
      )}

      {my && (
        <div className="rounded-xl bg-gray-800/70 border border-gray-700/60 p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-wide font-semibold text-gray-300">{m.yourPosition}</p>
              <p className="text-3xl font-extrabold text-white leading-tight">
                {my.rank ? `#${my.rank}` : '—'}
                <span className="text-lg font-semibold text-gray-300 ml-2">{fmt(m.points, { n: my.points })}</span>
              </p>
              {!my.rank && <p className="text-[15px] text-gray-300">{m.notRanked}</p>}
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-base font-bold px-3 py-1.5 rounded-full ${
                my.eligible ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-700 text-gray-100'
              }`}
            >
              {my.eligible ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
              {my.eligible ? m.eligible : m.notEligible}
            </span>
          </div>

          {my.eligible ? (
            <p className="text-base font-semibold text-emerald-400">{m.youEligible}</p>
          ) : (
            <div className="space-y-4 border-t border-gray-700/60 pt-4">
              <p className="text-base font-bold text-amber-300">{m.checklistTitle}</p>

              <ChecklistRow ok={my.email_verified} label={my.email_verified ? m.checkEmailOk : m.checkEmailTodo}>
                {!my.email_verified && player?.id && (
                  <>
                    {!showEmailPanel && (
                      <button
                        type="button"
                        onClick={() => setShowEmailPanel(true)}
                        className={`${actionBtn} bg-red-600 text-white hover:bg-red-700`}
                      >
                        {t.appUi.packVerify}
                      </button>
                    )}
                    {showEmailPanel && (
                      <div className="rounded-xl bg-white p-3">
                        <EmailVerifyPanel
                          playerAccountId={player.id}
                          currentEmail={player.email}
                          onVerified={afterEligibilityChange}
                        />
                      </div>
                    )}
                  </>
                )}
              </ChecklistRow>

              <ChecklistRow ok={my.push_ok} label={my.push_ok ? m.checkPushOk : m.checkPushTodo}>
                {!my.push_ok && player?.id && (
                  <>
                    <button
                      type="button"
                      disabled={pushBusy}
                      onClick={handleEnablePush}
                      className={`${actionBtn} bg-red-600 text-white hover:bg-red-700`}
                    >
                      {pushBusy ? '…' : m.enablePush}
                    </button>
                    {pushMsg && (
                      <p className={`text-base ${pushMsg.error ? 'text-red-300' : 'text-emerald-300'}`}>{pushMsg.text}</p>
                    )}
                  </>
                )}
              </ChecklistRow>

              <ChecklistRow
                ok={gamesMissing <= 0}
                label={fmt(m.checkGamesTitle, { done: Math.min(my.games, race.minGames), min: race.minGames })}
              >
                <div className="h-2.5 rounded-full bg-gray-700 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all"
                    style={{ width: `${Math.min(100, (my.games / Math.max(race.minGames, 1)) * 100)}%` }}
                  />
                </div>
                <p className="text-base text-gray-100 leading-snug">
                  {gamesMissing > 0
                    ? fmt(gamesMissing === 1 ? m.gamesMissingOne : m.gamesMissingMany, { n: gamesMissing, min: race.minGames })
                    : fmt(m.gamesOk, { min: race.minGames })}
                </p>
                {gamesMissing > 0 && onOpenGames && (
                  <button
                    type="button"
                    onClick={onOpenGames}
                    className={`${actionBtn} bg-white text-gray-900 hover:bg-gray-100`}
                  >
                    {m.openGames}
                  </button>
                )}
              </ChecklistRow>
            </div>
          )}

          {badges.length > 0 && (
            <div className="border-t border-gray-700/60 pt-4 space-y-2">
              <p className="text-sm uppercase tracking-wide font-semibold text-gray-300">{m.myBadges}</p>
              <div className="flex flex-wrap gap-2">
                {badges.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1.5 text-base font-semibold text-amber-200 bg-amber-400/10 border border-amber-400/30 px-3 py-1.5 rounded-full"
                  >
                    <span>{b.badge?.icon}</span>
                    {language === 'pt' ? b.badge?.name_pt || b.badge_id : b.badge?.name_en || b.badge?.name_pt || b.badge_id}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        {race.top.length === 0 ? (
          <p className="text-base text-gray-300 text-center py-4">{m.empty}</p>
        ) : (
          race.top.map(renderRow)
        )}
        {my && my.rank && !myInTop && (
          <>
            <p className="text-center text-gray-400 text-base leading-none">···</p>
            {renderRow({ ...my, is_me: true }, 0)}
          </>
        )}
        <p className="text-sm text-gray-300 text-right pt-0.5">{fmt(m.participants, { n: race.participants })}</p>
      </div>

      <button
        type="button"
        onClick={() => setShowRules((v) => !v)}
        className="w-full min-h-[44px] flex items-center justify-between text-base font-semibold text-gray-100 pt-3 border-t border-gray-700/60"
        aria-expanded={showRules}
      >
        <span>{m.howTitle}</span>
        <ChevronDown className={`w-5 h-5 transition-transform ${showRules ? 'rotate-180' : ''}`} />
      </button>
      {showRules && (
        <ul className="text-base text-gray-200 space-y-2 list-disc pl-5 -mt-3 leading-snug">
          <li>{m.howPoints}</li>
          <li>{fmt(m.howEligible, { min: race.minGames })}</li>
          <li>{m.howRanking}</li>
        </ul>
      )}
    </div>
  )
}
