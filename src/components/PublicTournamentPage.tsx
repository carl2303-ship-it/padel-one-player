import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Globe,
  MapPin,
  Tag,
  Trophy,
  Users,
} from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { getPublicTournamentsCopy } from '../lib/publicTournamentsI18n'
import { clubDetailPath, clubsPath, organizersPath, PADEL1_STORE_URL } from '../lib/store'
import {
  dateLocaleForLanguage,
  fetchPublicTournamentDetail,
  fetchPublicUpcomingTournaments,
  formatPricePair,
  formatTournamentDateRange,
  tournamentPath,
  type PublicTournamentDetail,
  type PublicTournamentSummary,
} from '../lib/publicTournaments'
import type { Language } from '../lib/translations'
import ClubTournamentTeamChoice from './ClubTournamentTeamChoice'

const CONTACT_EMAIL = 'info@padel1.app'

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
}

function PriceBadge({
  member,
  nonMember,
  fee,
  onRequest,
  language,
}: {
  member: number | null
  nonMember: number | null
  fee: number | null
  onRequest: string
  language: Language
}) {
  const label = formatPricePair(member, nonMember, fee, language)
  if (!label) return <span className="text-sm font-semibold text-slate-500">{onRequest}</span>
  return <span className="text-sm font-bold text-[#E11D48]">{label}</span>
}

function TournamentCard({
  t,
  copy,
  language,
}: {
  t: PublicTournamentSummary
  copy: ReturnType<typeof getPublicTournamentsCopy>
  language: Language
}) {
  return (
    <a
      href={tournamentPath(t.id)}
      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-md"
    >
      {t.image_url ? (
        <div className="aspect-[4/5] overflow-hidden bg-slate-100">
          <img
            src={t.image_url}
            alt=""
            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.02]"
          />
        </div>
      ) : (
        <div className="flex aspect-[4/5] items-center justify-center bg-gradient-to-br from-rose-50 to-red-50">
          <Trophy className="h-10 w-10 text-[#E11D48]/60" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-[#E11D48]">
          {formatTournamentDateRange(t.start_date, t.end_date, dateLocaleForLanguage(language))}
        </p>
        <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
          {t.name}
        </h3>
        {t.format === 'club_tournament' && (
          <p className="mt-1 text-base font-bold text-[#E11D48]">{copy.clubTournamentTitle}</p>
        )}
        <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
          <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#E11D48]" />
          <span>
            {[t.club_name, t.club_city].filter(Boolean).join(' · ') || t.venue_address || copy.venueTbd}
          </span>
        </p>
        {t.categories_preview.length > 0 && (
          <p className="mt-2 line-clamp-1 text-xs font-semibold text-slate-500">
            {t.categories_preview.join(' · ')}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-4">
          <PriceBadge
            member={t.member_price}
            nonMember={t.non_member_price}
            fee={t.registration_fee}
            onRequest={copy.priceOnRequest}
            language={language}
          />
          <span className="inline-flex items-center gap-1 text-sm font-bold text-[#E11D48]">
            {copy.see}
            <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-slate-400">{copy.enrolledListHint}</p>
      </div>
    </a>
  )
}

function PublicChrome({
  children,
  onLogin,
  onRegister,
}: {
  children: ReactNode
  onLogin?: () => void
  onRegister?: () => void
}) {
  const { t, language, setLanguage, languageFlags } = useI18n()
  const copy = getPublicTournamentsCopy(language)
  const l = t.landing as Record<string, string>
  return (
    <div
      className="min-h-screen bg-white text-[#0F172A]"
      style={{
        fontFamily: "'Manrope', system-ui, sans-serif",
        ['--font-display' as string]: "'Barlow Condensed', 'Manrope', sans-serif",
      }}
    >
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="/" className="flex min-w-0 items-center gap-2">
            <img src="/logo.png" alt="Padel1" className="h-9 w-auto max-w-[11rem] sm:h-10 sm:max-w-[13rem]" />
          </a>
          <nav className="hidden items-center gap-1 md:flex" aria-label={copy.navAria}>
            <a href="/torneios" className="px-3 py-2 text-sm font-semibold text-[#E11D48]">
              {copy.navTournaments}
            </a>
            <a href={clubsPath(language)} className="px-3 py-2 text-sm font-semibold text-slate-600 hover:text-[#E11D48]">
              {copy.navClubs}
            </a>
            <a href={organizersPath(language)} className="px-3 py-2 text-sm font-semibold text-slate-600 hover:text-[#E11D48]">
              {copy.navOrganizers}
            </a>
            <a
              href={PADEL1_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-sm font-semibold text-slate-600 hover:text-[#E11D48]"
            >
              {copy.navStore}
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5 rounded-full border border-slate-200 bg-[#F8FAFC] p-0.5">
              {(['pt', 'en', 'es', 'fr'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-full px-2 py-1 text-[11px] font-bold uppercase transition ${
                    language === lang ? 'bg-[#E11D48] text-white' : 'text-slate-500 hover:text-[#0F172A]'
                  }`}
                  aria-label={lang.toUpperCase()}
                  title={languageFlags[lang]}
                >
                  {lang}
                </button>
              ))}
            </div>
            <button type="button" onClick={onLogin} className="px-2 py-2 text-sm font-semibold text-slate-700 hover:text-[#E11D48]">
              {l.footerLogin}
            </button>
            <button
              type="button"
              onClick={onRegister}
              className="rounded-xl bg-[#E11D48] px-3 py-2 text-sm font-bold text-white hover:bg-[#DC2626]"
            >
              {l.footerCreateAccount}
            </button>
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-slate-200 bg-[#F8FAFC] py-8 text-center text-xs text-slate-400">
        <p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-slate-600 hover:text-[#E11D48]">
            {CONTACT_EMAIL}
          </a>
          {' · '}© {new Date().getFullYear()} Padel1
          {' · '}
          <span className="inline-flex items-center gap-1">
            <Globe className="h-3 w-3" /> {languageFlags[language]} {language.toUpperCase()}
          </span>
        </p>
      </footer>
    </div>
  )
}

export function PublicTournamentsListPage({
  onLogin,
  onRegister,
}: {
  onLogin: () => void
  onRegister: () => void
}) {
  const { language } = useI18n()
  const copy = getPublicTournamentsCopy(language)
  const [items, setItems] = useState<PublicTournamentSummary[] | null>(null)

  useEffect(() => {
    document.title = copy.metaTitleList
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', copy.metaDescriptionList)
  }, [copy.metaDescriptionList, copy.metaTitleList])

  useEffect(() => {
    let cancelled = false
    fetchPublicUpcomingTournaments(30).then((rows) => {
      if (!cancelled) setItems(rows)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <PublicChrome onLogin={onLogin} onRegister={onRegister}>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <a href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-[#E11D48]">
          <ArrowLeft className="h-4 w-4" /> {copy.backHome}
        </a>
        <SectionEyebrow>{copy.listEyebrow}</SectionEyebrow>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl" style={{ fontFamily: 'var(--font-display)' }}>
          {copy.listTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">{copy.listLead}</p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items === null &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl bg-slate-100" />
            ))}
          {items && items.length === 0 && (
            <p className="col-span-full rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 text-sm text-slate-600">
              {copy.listEmpty}
            </p>
          )}
          {items?.map((t) => (
            <TournamentCard key={t.id} t={t} copy={copy} language={language} />
          ))}
        </div>
      </main>
    </PublicChrome>
  )
}

export default function PublicTournamentPage({
  tournamentId,
  onLogin,
  onRegister,
}: {
  tournamentId: string
  onLogin: () => void
  onRegister: () => void
}) {
  const { language } = useI18n()
  const copy = getPublicTournamentsCopy(language)
  const [detail, setDetail] = useState<PublicTournamentDetail | null | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    setDetail(undefined)
    fetchPublicTournamentDetail(tournamentId).then((d) => {
      if (cancelled) return
      setDetail(d)
      if (d) {
        document.title = `${d.name} — Padel1`
        const meta = document.querySelector('meta[name="description"]')
        const loc = [d.club_name, d.club_city].filter(Boolean).join(', ')
        const desc =
          d.description_plain?.slice(0, 155) ||
          `${d.name} · ${formatTournamentDateRange(d.start_date, d.end_date, dateLocaleForLanguage(language))}${loc ? ` · ${loc}` : ''}`
        if (meta) meta.setAttribute('content', desc)
        const ensureMeta = (property: string, content: string) => {
          let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null
          if (!el) {
            el = document.createElement('meta')
            el.setAttribute('property', property)
            document.head.appendChild(el)
          }
          el.setAttribute('content', content)
        }
        ensureMeta('og:title', `${d.name} — Padel1`)
        ensureMeta('og:description', desc)
        ensureMeta('og:url', `https://padel1.app${tournamentPath(d.id)}`)
        if (d.image_url) ensureMeta('og:image', d.image_url)
        ensureMeta('og:type', 'website')
      } else {
        document.title = copy.metaTitleNotFound
      }
    })
    return () => {
      cancelled = true
    }
  }, [tournamentId, copy.metaTitleNotFound])

  return (
    <PublicChrome onLogin={onLogin} onRegister={onRegister}>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <a href="/torneios" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-[#E11D48]">
          <ArrowLeft className="h-4 w-4" /> {copy.detailBack}
        </a>

        {detail === undefined && (
          <div className="mt-8 space-y-4">
            <div className="h-10 w-2/3 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
          </div>
        )}

        {detail === null && (
          <div className="mt-8 rounded-3xl border border-slate-200 bg-[#F8FAFC] p-8">
            <h1 className="text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
              {copy.detailUnavailableTitle}
            </h1>
            <p className="mt-2 text-sm text-slate-600">{copy.detailUnavailableBody}</p>
            <a
              href="/torneios"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-sm font-bold text-white hover:bg-[#DC2626]"
            >
              {copy.detailUnavailableCta}
              <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        )}

        {detail && (
          <article className="mt-6">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
              <div>
                <SectionEyebrow>{copy.detailEyebrow}</SectionEyebrow>
                <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl" style={{ fontFamily: 'var(--font-display)' }}>
                  {detail.name}
                </h1>
                <div className="mt-5 flex flex-col gap-2 text-sm text-slate-600">
                  <p className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
                    <CalendarDays className="h-4 w-4 text-[#E11D48]" />
                    {formatTournamentDateRange(detail.start_date, detail.end_date, dateLocaleForLanguage(language))}
                  </p>
                  <p className="inline-flex items-start gap-2 text-base">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#E11D48]" />
                    <span>
                      {detail.clubs?.length ? (
                        <>
                          {detail.clubs.map((club, i) => (
                            <span key={club.id}>
                              {i > 0 ? ' · ' : null}
                              <a
                                href={`${clubDetailPath(club.id, language)}?from=${encodeURIComponent(tournamentPath(detail.id))}`}
                                className="font-semibold text-[#E11D48] underline underline-offset-2"
                              >
                                {club.name}
                              </a>
                            </span>
                          ))}
                          {detail.club_city ? ` · ${detail.club_city}` : ''}
                          {detail.venue_address ? ` · ${detail.venue_address}` : ''}
                          <span className="mt-1 block text-sm font-medium text-slate-500">{copy.viewClub}</span>
                        </>
                      ) : (
                        [detail.club_name, detail.club_city, detail.venue_address].filter(Boolean).join(' · ') ||
                        copy.venueTbd
                      )}
                    </span>
                  </p>
                  <p className="inline-flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#E11D48]" />
                    {detail.enrolled_count} {copy.enrolledCount}
                    {detail.is_full ? ` · ${copy.fullBadge}` : ''}
                  </p>
                  <p className="inline-flex items-center gap-2">
                    <Tag className="h-4 w-4 text-[#E11D48]" />
                    <PriceBadge
                      member={detail.member_price}
                      nonMember={detail.non_member_price}
                      fee={detail.registration_fee}
                      onRequest={copy.priceOnRequest}
                      language={language}
                    />
                  </p>
                  <p className="mt-1 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                    {copy.enrolledListNeedAccount}
                  </p>
                  {detail.format === 'club_tournament' && (
                    <div className="mt-4 rounded-2xl border border-rose-100 bg-white p-4 space-y-3">
                      <p className="text-base font-extrabold text-[#0F172A]">{copy.clubTournamentTitle}</p>
                      <p className="text-base leading-relaxed text-slate-700">{copy.clubTournamentLead}</p>
                      {detail.club_max_players_per_team ? (
                        <p className="text-base font-semibold text-slate-800">
                          {copy.clubTournamentMax.replace('{n}', String(detail.club_max_players_per_team))}
                        </p>
                      ) : null}
                      <p className="text-base font-bold text-[#0F172A]">{copy.clubTournamentTeams}</p>
                      <ul className="space-y-2">
                        {(detail.club_teams || []).map((team) => (
                          <li key={team.team_id} className="rounded-xl border border-slate-200 px-3 py-3">
                            <p className="text-base font-bold text-[#0F172A]">{team.team_name}</p>
                            <p className="text-base text-slate-600">
                              {team.player_count} / {team.max_players}
                            </p>
                          </li>
                        ))}
                      </ul>
                      <p className="text-base leading-relaxed text-slate-700">{copy.clubTournamentLoginHint}</p>
                    </div>
                  )}
                </div>

                {detail.image_url && (
                  <div className="mt-8 mx-auto w-full max-w-sm overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
                    <div className="aspect-[4/5]">
                      <img
                        src={detail.image_url}
                        alt={detail.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                )}

                <section className="mt-10">
                  <h2 className="text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
                    {copy.rulesTitle}
                  </h2>
                  {detail.description_plain ? (
                    <div className="prose prose-slate mt-4 max-w-none whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                      {detail.description_plain}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">{copy.rulesEmpty}</p>
                  )}
                  {detail.poster_includes && (
                    <p className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-slate-700">
                      <span className="font-bold text-[#E11D48]">{copy.includesLabel} </span>
                      {detail.poster_includes}
                    </p>
                  )}
                </section>
              </div>

              <aside className="space-y-5">
                {detail.format !== 'club_tournament' && (
                <div className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-sm">
                  <h2 className="text-lg font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
                    {copy.categoriesTitle}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{copy.categoriesLead}</p>
                  <ul className="mt-4 space-y-3">
                    {detail.categories.length === 0 && (
                      <li className="text-sm text-slate-500">{copy.categoriesEmpty}</li>
                    )}
                    {detail.categories.map((cat) => {
                      const price = formatPricePair(cat.member_price, cat.non_member_price, cat.registration_fee, language)
                      const levels =
                        cat.min_level != null || cat.max_level != null
                          ? `${copy.levelRange} ${cat.min_level ?? '—'}–${cat.max_level ?? '—'}`
                          : null
                      return (
                        <li key={cat.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                          <p className="font-bold text-[#0F172A]">{cat.name}</p>
                          <p className="mt-1 text-xs font-semibold text-slate-500">
                            {[levels, price].filter(Boolean).join(' · ') || copy.tournamentPrice}
                          </p>
                          {detail.format !== 'club_tournament' && (
                            <p className="mt-2 text-sm text-slate-600">
                              {cat.enrolled}
                              {cat.max_teams != null ? ` / ${cat.max_teams}` : ''} {copy.enrolledCount}
                              {cat.max_teams != null && cat.enrolled >= cat.max_teams ? ` · ${copy.categoryFull}` : ''}
                            </p>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
                )}

                <div className="rounded-3xl border border-rose-200 bg-gradient-to-br from-[#E11D48] to-[#DC2626] p-6 text-white shadow-lg shadow-rose-200/50">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-100">{copy.registerEyebrow}</p>
                  <h3 className="mt-2 text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
                    {detail.is_full ? copy.registerFullTitle : copy.registerOpenTitle}
                  </h3>
                  <p className={`mt-2 text-rose-50/95 ${detail.format === 'club_tournament' ? 'text-base' : 'text-sm'}`}>
                    {detail.format === 'club_tournament' ? copy.clubTournamentLead : copy.registerLead}
                  </p>
                  {detail.format === 'club_tournament' ? (
                    <div className="mt-5">
                      <ClubTournamentTeamChoice tournamentId={detail.id} tone="public" />
                    </div>
                  ) : !detail.is_full && (
                    <div className="mt-5 flex flex-col gap-2">
                      <a
                        href={detail.registration_url}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-[#E11D48] transition hover:-translate-y-0.5"
                      >
                        {copy.registerCta}
                        <ChevronRight className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={onRegister}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
                      >
                        {copy.registerCreateAccount}
                      </button>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </article>
        )}
      </main>
    </PublicChrome>
  )
}

export { TournamentCard }
