import { useEffect, useState } from 'react'
import { CheckCircle2, ChevronDown, ShieldAlert, Trophy } from 'lucide-react'
import { useI18n } from '../../lib/i18nContext'
import { fmt, LOCALE_BY_LANG, ordinal } from '../../lib/translations'
import { fetchMonthlyRace, type MonthlyRace, type MonthlyRacePrize, type MonthlyRaceRow } from '../../lib/monthlyRace'

const MEDAL_FALLBACK: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

function Avatar({ row }: { row: MonthlyRaceRow }) {
  const initial = (row.name || '?').trim().charAt(0).toUpperCase()
  return row.avatar_url ? (
    <img src={row.avatar_url} alt="" className="w-9 h-9 rounded-full object-cover bg-gray-700 flex-shrink-0" />
  ) : (
    <div className="w-9 h-9 rounded-full bg-gray-700 text-gray-200 text-xs font-bold flex items-center justify-center flex-shrink-0">
      {initial}
    </div>
  )
}

export default function MonthlyRaceCard() {
  const { t, language } = useI18n()
  const m = t.monthlyRace
  const [race, setRace] = useState<MonthlyRace | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [showRules, setShowRules] = useState(false)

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

  if (loading) {
    return <div className="rounded-2xl bg-gray-900 h-40 animate-pulse" aria-hidden />
  }
  if (failed || !race) {
    return (
      <div className="rounded-2xl bg-gray-900 p-4 text-xs text-gray-400 flex items-center gap-2">
        <Trophy className="w-4 h-4 text-amber-400" /> {m.loadError}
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
    if (!p) return m.prizeTba
    const byLang = { pt: p.label_pt, en: p.label_en, es: p.label_es, fr: p.label_fr }[language]
    return byLang || p.label_pt || p.label_en || m.prizeTba
  }
  const prizeFor = (rank: number) => race.prizes.find((p) => p.rank === rank)

  const my = race.my
  const myInTop = !!my && race.top.some((r) => r.player_account_id === my.player_account_id)

  const missing: string[] = []
  if (my && !my.eligible) {
    if (!my.email_verified) missing.push(m.reqEmail)
    if (!my.push_ok) missing.push(m.reqPush)
    if ((my.games_missing ?? 0) > 0) missing.push(fmt(m.reqGames, { n: my.games_missing ?? 0 }))
  }

  const renderRow = (row: MonthlyRaceRow, idx: number) => {
    const rank = row.rank ?? idx + 1
    const podium = rank <= 3
    return (
      <div
        key={row.player_account_id}
        className={`flex items-center gap-3 px-3 py-2 rounded-xl ${
          row.is_me ? 'bg-amber-400/15 ring-1 ring-amber-400/50' : 'bg-gray-800/70'
        }`}
      >
        <span className={`w-6 text-center text-sm font-bold ${podium ? 'text-amber-300' : 'text-gray-400'}`}>
          {podium ? MEDAL_FALLBACK[rank] : rank}
        </span>
        <Avatar row={row} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">
            {row.name || '—'}
            {row.is_me && <span className="ml-1.5 text-[10px] font-bold text-amber-300 uppercase">{m.you}</span>}
          </p>
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-semibold mt-0.5 ${
              row.eligible ? 'text-emerald-400' : 'text-gray-400'
            }`}
          >
            {row.eligible ? <CheckCircle2 className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
            {row.eligible ? m.eligible : m.notEligible}
          </span>
        </div>
        <span className="text-sm font-bold text-white whitespace-nowrap">{fmt(m.points, { n: row.points })}</span>
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 p-4 space-y-4 shadow-lg" id="monthly-rewards-race">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" /> {m.title}
          </h2>
          <p className="text-[11px] text-gray-400 mt-0.5">{fmt(m.subtitle, { month: monthLabel })}</p>
        </div>
        <span className="text-[10px] font-semibold text-amber-300 bg-amber-400/10 border border-amber-400/30 px-2 py-1 rounded-full whitespace-nowrap">
          {daysLabel}
        </span>
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-wide font-semibold text-gray-400 mb-1.5">{m.prizes}</p>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((rank) => {
            const p = prizeFor(rank)
            return (
              <div key={rank} className="rounded-xl bg-gray-800/70 border border-gray-700/60 p-2 text-center">
                <div className="text-xl leading-none">{p?.emoji || MEDAL_FALLBACK[rank]}</div>
                <p className="text-[10px] font-bold text-amber-300 mt-1">{ordinal(rank, language)}</p>
                <p className="text-[11px] text-gray-200 leading-tight mt-0.5">{prizeLabel(p)}</p>
              </div>
            )
          })}
        </div>
        <p className="text-[10px] text-gray-500 mt-1.5">{m.prizeNote}</p>
      </div>

      {my && (
        <div className="rounded-xl bg-gray-800/70 border border-gray-700/60 p-3 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wide font-semibold text-gray-400">{m.yourPosition}</p>
              <p className="text-2xl font-extrabold text-white leading-tight">
                {my.rank ? `#${my.rank}` : '—'}
                <span className="text-sm font-semibold text-gray-400 ml-2">{fmt(m.points, { n: my.points })}</span>
              </p>
              {!my.rank && <p className="text-[11px] text-gray-400">{m.notRanked}</p>}
            </div>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                my.eligible ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {my.eligible ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
              {my.eligible ? m.eligible : m.notEligible}
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] text-gray-300 mb-1">
              <span>{fmt(m.gamesCount, { done: Math.min(my.games, race.minGames), min: race.minGames })}</span>
            </div>
            <div className="h-1.5 rounded-full bg-gray-700 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all"
                style={{ width: `${Math.min(100, (my.games / Math.max(race.minGames, 1)) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] mt-1.5 text-gray-300">
              {(my.games_missing ?? 0) > 0
                ? fmt((my.games_missing ?? 0) === 1 ? m.gamesMissingOne : m.gamesMissingMany, {
                    n: my.games_missing ?? 0,
                    min: race.minGames,
                  })
                : fmt(m.gamesOk, { min: race.minGames })}
            </p>
          </div>

          <p className="text-[11px] text-gray-300">
            {my.eligible ? (
              <span className="text-emerald-400">{m.youEligible}</span>
            ) : (
              <>
                {m.youNotEligible} <span className="text-amber-300 font-semibold">{missing.join(' · ')}</span>
              </>
            )}
          </p>
        </div>
      )}

      <div className="space-y-1.5">
        {race.top.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">{m.empty}</p>
        ) : (
          race.top.map(renderRow)
        )}
        {my && my.rank && !myInTop && (
          <>
            <p className="text-center text-gray-500 text-xs leading-none">···</p>
            {renderRow({ ...my, is_me: true }, 0)}
          </>
        )}
        <p className="text-[10px] text-gray-500 text-right pt-0.5">{fmt(m.participants, { n: race.participants })}</p>
      </div>

      <button
        type="button"
        onClick={() => setShowRules((v) => !v)}
        className="w-full flex items-center justify-between text-[11px] font-semibold text-gray-300 pt-2 border-t border-gray-700/60"
        aria-expanded={showRules}
      >
        <span>{m.howTitle}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${showRules ? 'rotate-180' : ''}`} />
      </button>
      {showRules && (
        <ul className="text-[11px] text-gray-400 space-y-1.5 list-disc pl-4 -mt-2">
          <li>{m.howPoints}</li>
          <li>{fmt(m.howEligible, { min: race.minGames })}</li>
          <li>{m.howRanking}</li>
        </ul>
      )}
    </div>
  )
}
