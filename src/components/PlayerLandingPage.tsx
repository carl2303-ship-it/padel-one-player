import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import {
  Building2,
  ChevronRight,
  Download,
  Globe,
  HelpCircle,
  Mail,
  ShoppingBag,
  Smartphone,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { PADEL1_STORE_URL } from '../lib/store'

const PLAYER_APP_HREF = '/login'
const CONTACT_EMAIL = 'info@padel1.app'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const STORE_NAV_LABEL: Record<string, string> = {
  pt: 'Loja',
  en: 'Store',
  es: 'Tienda',
  fr: 'Boutique',
}

const audienceCopy = {
  players: {
    label: 'Para Jogadores',
    points: [
      {
        title: 'Elo dinâmico com badge real',
        body: 'Nível actualizado a cada jogo, com categoria M5 / M4 / M3 sempre visível no perfil.',
      },
      {
        title: 'Matchmaking sem WhatsApp',
        body: 'Encontra parceiros e adversários do teu nível na zona — alertas push quando falta um jogador.',
      },
      {
        title: 'Torneios e rankings ao vivo',
        body: 'Inscrições, quadros, horários e classificações actualizadas na hora, tudo na mesma app.',
      },
    ],
  },
  clubs: {
    label: 'Para Clubes & Organizadores',
    points: [
      {
        title: 'Torneios e ligas automáticos',
        body: 'Grupos, eliminatórias e horários por campo gerados sem folhas de cálculo.',
      },
      {
        title: 'Padel1 Light ou Full / Manager',
        body: 'Light se manténs o software de reservas; Full para digitalizar o clube de ponta a ponta.',
      },
      {
        title: 'Rede de jogadores activos',
        body: 'Centenas de jogadores registados para encher campos e eventos nos horários certos.',
      },
    ],
  },
} as const

function EloLivePreview() {
  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E11D48] to-[#DC2626] text-sm font-black text-white">
          RM
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#0F172A]">Rui Mendes</p>
          <p className="text-xs text-slate-500">Clube parceiro · Fiabilidade 92%</p>
        </div>
        <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-black text-[#E11D48] ring-1 ring-rose-200">
          M4
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Nível Elo</p>
          <p className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[#0F172A]">4.20</p>
          <p className="text-xs font-semibold text-[#DC2626]">+0.12 últimos 5 jogos</p>
        </div>
        <svg viewBox="0 0 140 56" className="h-14 w-36 overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="eloRed" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <path d="M4 42 L28 36 L52 40 L76 24 L100 18 L136 8" fill="none" stroke="url(#eloRed)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="136" cy="8" r="4" fill="#E11D48">
            <animate attributeName="r" values="3;5;3" dur="1.6s" repeatCount="indefinite" />
          </circle>
        </svg>
      </div>
    </div>
  )
}

function BracketLivePreview() {
  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-bold text-[#0F172A]">Americano M4 · Quadro</p>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#E11D48]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E11D48]" />
          Ao vivo
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          {['Semi A · Dupla 1 vs 4', 'Semi B · Dupla 2 vs 3'].map((label) => (
            <div key={label} className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-2">
              <p className="text-[11px] font-semibold text-slate-700">{label}</p>
            </div>
          ))}
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-2">
            <p className="text-[9px] font-bold uppercase tracking-wide text-[#E11D48]">Final</p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#0F172A]">Vencedores</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-2">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">Classificação</p>
          {[
            ['1.', 'Team Nova', '18'],
            ['2.', 'Court Duo', '15'],
            ['3.', 'Court Kings', '12'],
          ].map(([pos, name, pts]) => (
            <div key={name} className="mb-1.5 flex items-center justify-between text-[11px] last:mb-0">
              <span className="text-slate-600">
                <span className="font-bold text-[#E11D48]">{pos}</span> {name}
              </span>
              <span className="font-bold text-[#0F172A]">{pts}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function HeroPhonePreview() {
  return (
    <div className="relative mx-auto w-[min(100%,280px)]">
      <div
        className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-rose-200/50 via-transparent to-red-100/40 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative overflow-hidden rounded-[2.4rem] border border-slate-200 bg-white shadow-[0_28px_70px_rgba(225,29,72,0.18)]">
        <div className="absolute inset-x-0 top-0 z-10 flex justify-center pt-2.5" aria-hidden="true">
          <div className="h-6 w-28 rounded-full bg-slate-900/90" />
        </div>
        <div className="aspect-[9/19.5] bg-gradient-to-b from-[#F8FAFC] to-white px-3 pb-4 pt-10">
          <div className="flex h-full flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-400">Olá,</p>
                <p className="text-sm font-bold text-[#0F172A]">Carlota</p>
              </div>
              <div className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-[#E11D48] ring-1 ring-rose-200">
                Elo 4.2 · M4
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Jogos', value: '48' },
                { label: 'Vitórias', value: '31' },
                { label: '%', value: '65%' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-100 bg-white p-2 text-center shadow-sm">
                  <p className="text-sm font-black text-[#E11D48]">{stat.value}</p>
                  <p className="text-[9px] text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold text-[#0F172A]">Próximo jogo</p>
                <span className="rounded-md bg-[#E11D48] px-1.5 py-0.5 text-[9px] font-bold text-white">Hoje 18:30</span>
              </div>
              <p className="text-[10px] text-slate-500">Clube Parceiro · Campo 2</p>
            </div>
            <div className="mt-auto grid grid-cols-4 gap-1 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-2">
              {['Home', 'Jogos', 'Compete', 'Perfil'].map((item, index) => (
                <div
                  key={item}
                  className={`rounded-xl px-1 py-1.5 text-center text-[9px] font-semibold ${
                    index === 0 ? 'bg-white text-[#E11D48] shadow-sm' : 'text-slate-400'
                  }`}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
  )
}

export default function PlayerLandingPage({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  const { t, language, setLanguage, languageFlags } = useI18n()
  const l = t.landing as Record<string, string>

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallBanner, setShowInstallBanner] = useState(false)
  const [showLangPicker, setShowLangPicker] = useState(false)
  const [audience, setAudience] = useState<'players' | 'clubs'>('players')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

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

  const activeAudience = audienceCopy[audience]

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
                      className="rounded-xl bg-[#E11D48] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#DC2626]"
                    >
                      {l.installButton}
                    </button>
                    <button
                      type="button"
                      onClick={dismissInstall}
                      className="px-4 py-2 text-sm font-medium text-slate-500 transition hover:text-[#0F172A]"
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
            <img src="/icon.png" alt="Padel1" className="h-9 w-9 rounded-xl" />
            <span
              className="truncate text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Padel1
            </span>
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
            <a href="#jogadores" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              Jogadores
            </a>
            <a href="#torneios" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              Torneios
            </a>
            <a href="/clubs" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              Clubes & Organizadores
            </a>
            <a
              href={PADEL1_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]"
            >
              {STORE_NAV_LABEL[language] || 'Loja'}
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
            <button
              type="button"
              onClick={onLogin}
              className="hidden px-2 py-2 text-sm font-semibold text-slate-700 transition hover:text-[#E11D48] sm:inline sm:px-3"
            >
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
              aria-label="Menu"
              onClick={() => setMobileNavOpen((v) => !v)}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Smartphone className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {mobileNavOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              <a href="#jogadores" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50">
                Jogadores
              </a>
              <a href="#torneios" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50">
                Torneios
              </a>
              <a href="/clubs" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50">
                Clubes & Organizadores
              </a>
              <a
                href={PADEL1_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50"
              >
                {STORE_NAV_LABEL[language] || 'Loja'}
              </a>
              <button type="button" onClick={onLogin} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-rose-50 sm:hidden">
                {l.footerLogin}
              </button>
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
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-14 sm:pb-16 sm:pt-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10 lg:pb-20 lg:pt-20">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#E11D48]" />
              <span className="text-sm font-semibold text-[#E11D48]">Padel1 · Sports-tech</span>
            </div>
            <h1
              className="max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Padel sem WhatsApp.
              <span className="mt-1 block text-[#E11D48]">Nível real. Jogos certos.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              A app dos jogadores e a plataforma dos clubes — Elo dinâmico, matchmaking e torneios num só sítio.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={PLAYER_APP_HREF}
                onClick={openPlayerApp}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-6 py-4 text-center text-base font-bold text-white shadow-lg shadow-rose-200/80 transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:text-lg"
              >
                <Zap className="h-5 w-5" />
                Sou Jogador
              </a>
              <a
                href="/clubs"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center text-base font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48] sm:text-lg"
              >
                <Building2 className="h-5 w-5" />
                Sou Clube
              </a>
            </div>
          </div>
          <div className="relative">
            <HeroPhonePreview />
          </div>
        </div>
      </section>

      <section id="jogadores" className="scroll-mt-24 border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>Em 3 segundos</SectionEyebrow>
          <h2
            className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Feito para ti — escolhe o teu papel
          </h2>

          <div className="mt-8 inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
            {([
              { id: 'players' as const, icon: Users, label: audienceCopy.players.label },
              { id: 'clubs' as const, icon: Building2, label: audienceCopy.clubs.label },
            ]).map((tab) => {
              const Icon = tab.icon
              const active = audience === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAudience(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                    active
                      ? 'bg-[#E11D48] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-rose-50 hover:text-[#E11D48]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.id === 'players' ? 'Jogadores' : 'Clubes'}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {activeAudience.points.map((point, index) => (
              <article
                key={point.title}
                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-md"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-sm font-black text-[#E11D48] ring-1 ring-rose-100 transition group-hover:bg-[#E11D48] group-hover:text-white">
                  {index + 1}
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{point.body}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2" id="torneios">
            <EloLivePreview />
            <BracketLivePreview />
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4">
          <a
            href={PADEL1_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-start gap-4 overflow-hidden rounded-3xl border border-rose-200 bg-gradient-to-r from-[#E11D48] to-[#DC2626] p-6 text-white shadow-lg shadow-rose-200/60 transition hover:-translate-y-0.5 sm:flex-row sm:items-center sm:p-7"
          >
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-100">Padel1 Store</p>
              <h3 className="mt-1 text-xl font-extrabold sm:text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
                Essenciais de torneio — 3K Carbon, Overgrips, Electrólitos
              </h3>
              <p className="mt-1 text-sm text-rose-50/90">Gear oficial na store.padel1.app</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#E11D48] transition group-hover:gap-2">
              Abrir Loja
              <ChevronRight className="h-4 w-4" />
            </span>
          </a>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                  Clube ou organizador?
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                  Vê Padel1 Light vs Full/Manager e agenda uma demo em{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[#E11D48] underline-offset-2 hover:underline">
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </div>
              <a
                href="/clubs"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-6 py-4 text-center text-base font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:w-auto"
              >
                <Trophy className="h-5 w-5" />
                Soluções para Clubes →
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-12 text-slate-500">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-10 flex flex-col items-start justify-between gap-8 md:flex-row">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <img src="/icon.png" alt="Padel1" className="h-8 w-8 rounded-lg" />
                <span className="text-lg font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                  Padel1
                </span>
              </div>
              <p className="max-w-xs text-sm leading-relaxed">
                Padel sem WhatsApp — Elo real, jogos certos e gestão para clubes.
              </p>
            </div>
            <div className="flex flex-col gap-8 sm:flex-row">
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">{l.footerLinks}</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="https://padel1.app/help/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <HelpCircle className="h-3.5 w-3.5" /> {l.footerHelpCenter}
                    </a>
                  </li>
                  <li>
                    <a href={PADEL1_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <ChevronRight className="h-3.5 w-3.5" /> {l.footerProStore || 'Loja'}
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
                </ul>
              </div>
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">{l.footerForClubs}</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="/clubs" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <ChevronRight className="h-3.5 w-3.5" /> Clubes & Organizadores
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
