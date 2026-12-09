import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import {
  Building2,
  CalendarDays,
  ChevronRight,
  Download,
  Globe,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Quote,
  ShoppingBag,
  Smartphone,
  Trophy,
  X,
  Zap,
} from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { getPlayerLandingCopy } from '../lib/playerLandingI18n'
import { blogPath, clubsPath, organizersPath, PADEL1_STORE_URL } from '../lib/store'
import {
  dateLocaleForLanguage,
  fetchPlatformStats,
  fetchPublicUpcomingTournaments,
  formatPricePair,
  formatTournamentDateRange,
  tournamentPath,
  type PlatformStats,
  type PublicTournamentSummary,
} from '../lib/publicTournaments'
import { APP_SHOTS, PhoneMockup } from './landing/PhoneMockup'

const PLAYER_APP_HREF = '/login'
const CONTACT_EMAIL = 'info@padel1.app'
const WHATSAPP_HREF =
  'https://wa.me/351969365059?text=' +
  encodeURIComponent('Olá! Quero saber mais sobre Padel1.')

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const FEATURE_SHOTS = [APP_SHOTS.jogos, APP_SHOTS.resultadosTorneios, APP_SHOTS.rankings, APP_SHOTS.marketplace] as const

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
}

function formatStat(n: number): string {
  if (n >= 1000) return `${Math.floor(n / 100) * 100}+`
  if (n >= 100) return `${Math.floor(n / 10) * 10}+`
  return String(n)
}

export default function PlayerLandingPage({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  const { t, language, setLanguage, languageFlags } = useI18n()
  const c = getPlayerLandingCopy(language)
  const l = t.landing as Record<string, string>

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallBanner, setShowInstallBanner] = useState(false)
  const [showLangPicker, setShowLangPicker] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [stats, setStats] = useState<PlatformStats | null>(null)
  const [tournaments, setTournaments] = useState<PublicTournamentSummary[] | null>(null)

  useEffect(() => {
    document.title = c.metaTitle
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', c.metaDescription)
  }, [c.metaDescription, c.metaTitle])

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchPlatformStats(), fetchPublicUpcomingTournaments(6)]).then(([s, list]) => {
      if (cancelled) return
      setStats(s)
      setTournaments(list)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      const dismissed = sessionStorage.getItem('pwa_install_dismissed')
      if (!dismissed) {
        setTimeout(() => setShowInstallBanner(true), 2000)
      }
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') setShowInstallBanner(false)
    setDeferredPrompt(null)
  }

  const dismissInstall = () => {
    setShowInstallBanner(false)
    sessionStorage.setItem('pwa_install_dismissed', '1')
  }

  const openPlayerApp = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    onLogin()
  }

  const social = [
    { value: stats ? formatStat(stats.players) : '—', label: c.statPlayers },
    { value: stats ? formatStat(stats.tournaments) : '—', label: c.statTournaments },
    { value: stats ? formatStat(stats.clubs) : '—', label: c.statClubs },
  ]

  return (
    <div
      className="min-h-screen bg-white text-[#0F172A]"
      style={{
        fontFamily: "'Manrope', system-ui, sans-serif",
        ['--font-display' as string]: "'Barlow Condensed', 'Manrope', sans-serif",
      }}
    >
      {showInstallBanner && (
        <div className="fixed bottom-0 left-0 right-0 z-[60] animate-slide-up">
          <div className="mx-auto max-w-lg p-4">
            <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-2xl">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E11D48] to-[#DC2626]">
                  <Download className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[#0F172A]">{l.installTitle?.replace('Padel One', 'Padel1') || 'Instalar Padel1'}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">{l.installDesc}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={handleInstall}
                      className="rounded-xl bg-[#E11D48] px-5 py-2 text-sm font-bold text-white hover:bg-[#DC2626]"
                    >
                      {l.installButton}
                    </button>
                    <button
                      type="button"
                      onClick={dismissInstall}
                      className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-[#0F172A]"
                    >
                      {l.installLater}
                    </button>
                  </div>
                </div>
                <button type="button" onClick={dismissInstall} className="text-slate-400 hover:text-[#0F172A]" aria-label={l.installLater}>
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="/" className="flex min-w-0 items-center gap-2">
            <img src="/logo.png" alt="Padel1" className="h-9 w-auto max-w-[11rem] sm:h-10 sm:max-w-[13rem]" />
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label={c.navAria}>
            <a href="#torneios" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {c.navTournaments}
            </a>
            <a href="#funcoes" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {c.navFeatures}
            </a>
            <a href={clubsPath(language)} className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {c.navClubs}
            </a>
            <a href={organizersPath(language)} className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {c.navOrganizers}
            </a>
            <a href={blogPath(language)} className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {c.navBlog}
            </a>
            <a
              href={PADEL1_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]"
            >
              {c.navStore}
            </a>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLangPicker(!showLangPicker)}
                className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm text-slate-600 transition hover:bg-rose-50 hover:text-[#E11D48] sm:px-3"
                aria-expanded={showLangPicker}
                aria-label={t.login.chooseLanguage}
              >
                <Globe className="h-4 w-4" />
                <span className="hidden sm:inline">{languageFlags[language]}</span>
              </button>
              {showLangPicker && (
                <div className="absolute right-0 top-full z-50 mt-1 min-w-[120px] rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                  {(['pt', 'en', 'es', 'fr'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setLanguage(lang)
                        setShowLangPicker(false)
                      }}
                      className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm hover:bg-rose-50 ${
                        language === lang ? 'font-bold text-[#E11D48]' : 'text-slate-700'
                      }`}
                    >
                      <span>{languageFlags[lang]}</span>
                      <span>{lang.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="button" onClick={onLogin} className="px-2 py-2 text-sm font-semibold text-slate-700 transition hover:text-[#E11D48] sm:px-3">
              {l.footerLogin}
            </button>
            <button
              type="button"
              onClick={onRegister}
              className="rounded-xl bg-[#E11D48] px-3 py-2 text-sm font-bold text-white shadow-sm shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:px-4"
            >
              {l.footerCreateAccount}
            </button>
            <button
              type="button"
              className="rounded-lg p-2 text-slate-600 hover:bg-rose-50 lg:hidden"
              aria-label={c.menuAria}
              onClick={() => setMobileNavOpen((v) => !v)}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Smartphone className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {mobileNavOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {[
                ['#torneios', c.navTournaments],
                ['#funcoes', c.navFeatures],
                [clubsPath(language), c.navClubs],
                [organizersPath(language), c.navOrganizers],
                [blogPath(language), c.navBlog],
                [PADEL1_STORE_URL, c.navStore],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-24 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-rose-200/40 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-red-100/50 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(225,29,72,0.06),transparent_42%),radial-gradient(circle_at_80%_0%,rgba(220,38,38,0.05),transparent_35%)]" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-12 sm:pb-14 sm:pt-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 lg:pb-16 lg:pt-16">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#E11D48]" />
              <span className="text-sm font-semibold text-[#E11D48]">{c.heroBadge}</span>
            </div>
            <h1
              className="max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {c.heroTitle}
              <span className="mt-1 block text-[#E11D48]">{c.heroTitleAccent}</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{c.heroLead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onRegister}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-6 py-4 text-center text-base font-bold text-white shadow-lg shadow-rose-200/80 transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:text-lg"
              >
                <Zap className="h-5 w-5" />
                {c.ctaRegister}
              </button>
              <a
                href="#torneios"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center text-base font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48] sm:text-lg"
              >
                <Trophy className="h-5 w-5" />
                {c.ctaTournaments}
              </a>
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-transparent px-4 py-3 text-sm font-bold text-[#E11D48] transition hover:bg-rose-50 sm:text-base"
              >
                {l.footerLogin}
              </button>
            </div>
          </div>
          <div className="relative flex justify-center lg:justify-end">
            <PhoneMockup
              src={APP_SHOTS.home}
              alt={c.heroMockAlt}
              float="right"
              caption={c.heroMockCaption}
              className="w-[min(100%,280px)]"
            />
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-[#F8FAFC] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>{c.socialEyebrow}</SectionEyebrow>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
            {c.socialTitle}
          </h2>
          <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {social.map((item) => (
              <div key={item.label} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <dt className="text-4xl font-extrabold text-[#E11D48]" style={{ fontFamily: 'var(--font-display)' }}>
                  {item.value}
                </dt>
                <dd className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="torneios" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionEyebrow>{c.tournamentsEyebrow}</SectionEyebrow>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
                {c.tournamentsTitle}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">{c.tournamentsLead}</p>
            </div>
            <a href="/torneios" className="inline-flex items-center gap-1 text-sm font-bold text-[#E11D48] transition hover:gap-2">
              {c.tournamentsAll}
              <ChevronRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tournaments === null &&
              Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-64 animate-pulse rounded-3xl bg-slate-100" />)}
            {tournaments && tournaments.length === 0 && (
              <p className="col-span-full rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 text-sm text-slate-600">{c.tournamentsEmpty}</p>
            )}
            {tournaments?.map((tn) => {
              const price = formatPricePair(tn.member_price, tn.non_member_price, tn.registration_fee, language)
              return (
                <a
                  key={tn.id}
                  href={tournamentPath(tn.id)}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-md"
                >
                  {tn.image_url ? (
                    <div className="aspect-[4/5] overflow-hidden bg-slate-100">
                      <img
                        src={tn.image_url}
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
                      {formatTournamentDateRange(tn.start_date, tn.end_date, dateLocaleForLanguage(language))}
                    </p>
                    <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                      {tn.name}
                    </h3>
                    <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
                      <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#E11D48]" />
                      <span>{[tn.club_name, tn.club_city].filter(Boolean).join(' · ') || c.venueTbd}</span>
                    </p>
                    {tn.categories_preview.length > 0 && (
                      <p className="mt-2 line-clamp-1 text-xs font-semibold text-slate-500">{tn.categories_preview.join(' · ')}</p>
                    )}
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-4">
                      <span className="text-sm font-bold text-[#E11D48]">{price || c.priceOnRequest}</span>
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-600">
                        {tn.enrolled_count} {c.enrolledCount}
                        <ChevronRight className="h-4 w-4 text-[#E11D48] transition group-hover:translate-x-0.5" />
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-snug text-slate-400">{c.enrolledListHint}</p>
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      <section id="funcoes" className="scroll-mt-24 border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>{c.featuresEyebrow}</SectionEyebrow>
          <h2 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            {c.featuresTitle}
          </h2>
          <div className="mt-12 space-y-16">
            {c.features.map((feature, index) => {
              const reverse = index % 2 === 1
              return (
                <div
                  key={feature.title}
                  className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-12 ${reverse ? 'lg:[&>*:first-child]:order-2' : ''}`}
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E11D48]">0{index + 1}</p>
                    <h3 className="mt-2 text-2xl font-extrabold text-[#0F172A] sm:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">{feature.body}</p>
                    <a
                      href={PLAYER_APP_HREF}
                      onClick={openPlayerApp}
                      className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-[#E11D48] transition hover:gap-2"
                    >
                      {c.openInApp}
                      <ChevronRight className="h-4 w-4" />
                    </a>
                  </div>
                  <PhoneMockup
                    src={FEATURE_SHOTS[index]}
                    alt={feature.title}
                    float={reverse ? 'left' : 'right'}
                    caption={feature.title}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="nivel" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-2">
          <div>
            <SectionEyebrow>{c.levelEyebrow}</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
              {c.levelTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{c.levelLead}</p>
            <ul className="mt-6 space-y-3 text-sm font-semibold text-slate-700">
              {c.levelBullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <span className="mt-1 h-2 w-2 rounded-full bg-[#E11D48]" />
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
          <PhoneMockup src={APP_SHOTS.perfil} alt={c.levelMockAlt} float="left" caption={c.levelMockCaption} />
        </div>
      </section>

      <section id="como" className="scroll-mt-24 border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>{c.howEyebrow}</SectionEyebrow>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            {c.howTitle}
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {c.howSteps.map((step) => (
              <article key={step.n} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-black text-[#E11D48]" style={{ fontFamily: 'var(--font-display)' }}>
                  {step.n}
                </p>
                <h3 className="mt-3 text-xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="comunidade" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>{c.communityEyebrow}</SectionEyebrow>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            {c.communityTitle}
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {c.testimonials.map((item) => (
              <blockquote key={item.quote} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <Quote className="h-6 w-6 text-[#E11D48]" />
                <p className="mt-4 text-sm leading-relaxed text-slate-700">“{item.quote}”</p>
                <footer className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">{item.name}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section id="business" className="scroll-mt-24 border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>{c.businessEyebrow}</SectionEyebrow>
          <h2 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            {c.businessTitle}
          </h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-[#E11D48] ring-1 ring-rose-100">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
                {c.businessClubsTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{c.businessClubsBody}</p>
              <a
                href={clubsPath(language)}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
              >
                {c.businessClubsCta}
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-[#E11D48] ring-1 ring-rose-100">
                <CalendarDays className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-extrabold" style={{ fontFamily: 'var(--font-display)' }}>
                {c.businessOrgTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{c.businessOrgBody}</p>
              <a
                href={organizersPath(language)}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-5 py-3 text-sm font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48]"
              >
                {c.businessOrgCta}
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="loja" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <PhoneMockup src={APP_SHOTS.marketplace} alt={c.storeMockAlt} float="left" caption={c.storeMockCaption} />
            <div>
              <SectionEyebrow>{c.storeEyebrow}</SectionEyebrow>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
                {c.storeTitle}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">{c.storeLead}</p>
              <a
                href={PADEL1_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-8 flex flex-col gap-5 overflow-hidden rounded-3xl border border-rose-200 bg-gradient-to-br from-[#E11D48] to-[#DC2626] p-6 text-white shadow-lg shadow-rose-200/60 transition hover:-translate-y-0.5 sm:flex-row sm:items-center sm:p-7"
              >
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                  <ShoppingBag className="h-7 w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-100">store.padel1.app</p>
                  <h3 className="mt-1 text-xl font-extrabold sm:text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
                    {c.storeCtaTitle}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#E11D48] transition group-hover:gap-2">
                  {c.storeCtaButton}
                  <ChevronRight className="h-4 w-4" />
                </span>
              </a>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {c.storeEssentials.map((item) => (
                  <a
                    key={item.name}
                    href={PADEL1_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-sm"
                  >
                    <p className="text-sm font-bold text-[#0F172A]">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-rose-100 bg-gradient-to-br from-[#E11D48] to-[#DC2626] py-14 text-white sm:py-16">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl" style={{ fontFamily: 'var(--font-display)' }}>
            {c.finalCtaTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-rose-50/95">{c.finalCtaLead}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onRegister}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-base font-bold text-[#E11D48] shadow-lg transition hover:-translate-y-0.5"
            >
              <Zap className="h-5 w-5" />
              {c.ctaRegister}
            </button>
            <a
              href="/torneios"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/40 px-6 py-4 text-base font-bold text-white transition hover:bg-white/10"
            >
              {c.finalCtaExplore}
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-12 text-slate-500">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-10 flex flex-col items-start justify-between gap-8 md:flex-row">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <img src="/logo.png" alt="Padel1" className="h-8 w-auto max-w-[10rem]" />
              </div>
              <p className="max-w-xs text-sm leading-relaxed">{c.footerTagline}</p>
            </div>
            <div className="flex flex-col gap-8 sm:flex-row">
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">{l.footerLinks}</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="/torneios" className="transition hover:text-[#E11D48]">
                      {c.footerTournaments}
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://padel1.app/help/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition hover:text-[#E11D48]"
                    >
                      <HelpCircle className="h-3.5 w-3.5" /> {l.footerHelpCenter}
                    </a>
                  </li>
                  <li>
                    <a href={PADEL1_STORE_URL} target="_blank" rel="noopener noreferrer" className="transition hover:text-[#E11D48]">
                      {l.footerProStore || c.navStore}
                    </a>
                  </li>
                  <li>
                    <button type="button" onClick={onLogin} className="transition hover:text-[#E11D48]">
                      {l.footerLogin}
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={onRegister} className="transition hover:text-[#E11D48]">
                      {l.footerCreateAccount}
                    </button>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">{l.footerContact}</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <Mail className="h-3.5 w-3.5" /> {CONTACT_EMAIL}
                    </a>
                  </li>
                  <li>
                    <a
                      href={WHATSAPP_HREF}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition hover:text-[#E11D48]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> +351 969 365 059
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">{c.footerLegal}</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href={clubsPath(language)} className="transition hover:text-[#E11D48]">
                      {c.navClubs}
                    </a>
                  </li>
                  <li>
                    <a href={organizersPath(language)} className="transition hover:text-[#E11D48]">
                      {c.navOrganizers}
                    </a>
                  </li>
                  <li>
                    <a href="https://padel1.app/help/" target="_blank" rel="noopener noreferrer" className="transition hover:text-[#E11D48]">
                      {c.footerHelpPrivacy}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} Padel1. {l.footerRights}
          </div>
        </div>
      </footer>
    </div>
  )
}
