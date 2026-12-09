import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import {
  Building2,
  CalendarDays,
  ChevronRight,
  Download,
  Globe,
  HelpCircle,
  Mail,
  MessageCircle,
  ShoppingBag,
  Smartphone,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { PADEL1_ORGANIZERS_URL, PADEL1_STORE_URL } from '../lib/store'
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

const STORE_NAV_LABEL: Record<string, string> = {
  pt: 'Loja',
  en: 'Store',
  es: 'Tienda',
  fr: 'Boutique',
}

const audienceCopy = {
  players: {
    label: 'Jogador',
    eyebrow: 'Para jogadores',
    headline: 'Nível real. Parceiros certos. Torneios sem drama.',
    points: [
      {
        title: 'Elo dinâmico e nível visível',
        body: 'O teu nível actualiza a cada jogo. Perfil, fiabilidade e histórico sempre visíveis.',
      },
      {
        title: 'Matchmaking sem WhatsApp',
        body: 'Encontra parceiros e adversários do teu nível na zona — alertas push quando falta um jogador.',
      },
      {
        title: 'Torneios, rankings e resultados',
        body: 'Inscrições, quadros, horários e classificações ao vivo. Tudo na mesma app.',
      },
      {
        title: 'Marketplace de material',
        body: 'Compra e vende raquetes e gear entre a comunidade — ou vai à Store oficial.',
      },
    ],
  },
  clubs: {
    label: 'Diretor de Clube',
    eyebrow: 'Para clubes',
    headline: 'Enche campos. Corre torneios. Digitaliza a operação.',
    points: [
      {
        title: 'Padel1 Light — mantém as tuas reservas',
        body: 'Torneios (Manager Lite) + App Player Light + Bar QR opcional, sem trocar o software de reservas.',
      },
      {
        title: 'Padel1 Full / Manager',
        body: 'Reservas, academia, staff, torneios e app jogador completa num só ecossistema.',
      },
      {
        title: 'Rede de jogadores activos',
        body: 'Centenas de jogadores registados para encher campos e eventos nos horários certos.',
      },
      {
        title: 'Smart Courts',
        body: 'Placares digitais e ecrãs no clube — experiência profissional em cada campo.',
      },
    ],
  },
  organizers: {
    label: 'Organizador',
    eyebrow: 'Para organizadores',
    headline: 'Torneios profissionais sem folhas de cálculo.',
    points: [
      {
        title: 'Tour + Manager Lite incluídos',
        body: 'Pack Torneios activa Tour e Manager Lite: jogadores, membros, métricas e sponsors.',
      },
      {
        title: 'Quadros automáticos',
        body: 'Americanos, grupos, eliminatórias e horários por campo gerados em segundos.',
      },
      {
        title: 'Inscrições e pagamentos',
        body: 'Jogadores inscrevem-se na app, pagam online e acompanham resultados ao vivo.',
      },
      {
        title: 'Marca nos eventos',
        body: 'Ligas multi-torneio, rankings e presença na comunidade Padel1.',
      },
    ],
  },
} as const

const featureShowcase = [
  {
    id: 'elo',
    title: 'Elo e perfil com nível real',
    body: 'Vê o teu nível, últimos resultados, torneios e fiabilidade — actualizados a cada jogo.',
    shot: APP_SHOTS.perfil,
    caption: 'Perfil',
  },
  {
    id: 'jogos',
    title: 'Jogos e matchmaking',
    body: 'Cria ou junta-te a jogos abertos do teu nível. Sem grupos de WhatsApp, sem mensagens perdidas.',
    shot: APP_SHOTS.jogos,
    caption: 'Jogos',
  },
  {
    id: 'rankings',
    title: 'Rankings e competição',
    body: 'Classificações por clube, região e nível. Sabe onde estás — e contra quem jogar a seguir.',
    shot: APP_SHOTS.rankings,
    caption: 'Rankings',
  },
  {
    id: 'torneios',
    title: 'Torneios e resultados ao vivo',
    body: 'Inscreve-te, consulta o quadro e regista resultados. Organiza ou joga — a mesma app.',
    shot: APP_SHOTS.resultadosTorneios,
    caption: 'Resultados · Torneios',
  },
] as const

const storeEssentials = [
  { name: '3K Carbon Protectors', detail: 'Protecção de raquete para torneio' },
  { name: 'Overgrips 4on', detail: 'Grip premium · packs x3' },
  { name: 'Electrólitos NDURANZ', detail: 'Hidratação em campo' },
]

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
}

export default function PlayerLandingPage({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  const { t, language, setLanguage, languageFlags } = useI18n()
  const l = t.landing as Record<string, string>

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallBanner, setShowInstallBanner] = useState(false)
  const [showLangPicker, setShowLangPicker] = useState(false)
  const [audience, setAudience] = useState<'players' | 'clubs' | 'organizers'>('players')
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
            <a href="#funcoes" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              Funções
            </a>
            <a href="#torneios" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              Torneios
            </a>
            <a href="/clubs" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              Clubes
            </a>
            <a
              href={PADEL1_ORGANIZERS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]"
            >
              Organizadores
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
              className="px-2 py-2 text-sm font-semibold text-slate-700 transition hover:text-[#E11D48] sm:px-3"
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
              <a href="#funcoes" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50">
                Funções
              </a>
              <a href="#torneios" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50">
                Torneios
              </a>
              <a href="/clubs" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50">
                Clubes
              </a>
              <a
                href={PADEL1_ORGANIZERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50"
              >
                Organizadores
              </a>
              <a
                href={PADEL1_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50"
              >
                {STORE_NAV_LABEL[language] || 'Loja'}
              </a>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-24 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-rose-200/40 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-red-100/50 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(225,29,72,0.06),transparent_42%),radial-gradient(circle_at_80%_0%,rgba(220,38,38,0.05),transparent_35%)]" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:pb-16 sm:pt-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 lg:pb-20 lg:pt-16">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#E11D48]" />
              <span className="text-sm font-semibold text-[#E11D48]">Padel1 · App dos jogadores</span>
            </div>
            <h1
              className="max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Padel sem WhatsApp.
              <span className="mt-1 block text-[#E11D48]">Nível real. Jogos certos.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Elo dinâmico, matchmaking, torneios e a Store oficial — tudo na app dos jogadores.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={PLAYER_APP_HREF}
                onClick={openPlayerApp}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-6 py-4 text-center text-base font-bold text-white shadow-lg shadow-rose-200/80 transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:text-lg"
              >
                <Zap className="h-5 w-5" />
                Sou Jogador
              </a>
              <button
                type="button"
                onClick={onRegister}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center text-base font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48] sm:text-lg"
              >
                {l.footerCreateAccount}
              </button>
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-transparent px-4 py-3 text-sm font-bold text-[#E11D48] transition hover:bg-rose-50 sm:text-base"
              >
                {l.footerLogin}
              </button>
            </div>
            <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-slate-600">
              <a href="/clubs" className="inline-flex items-center gap-1.5 transition hover:text-[#E11D48]">
                <Building2 className="h-4 w-4" />
                Clubes & resorts
              </a>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <a
                href={PADEL1_ORGANIZERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition hover:text-[#E11D48]"
              >
                <Trophy className="h-4 w-4" />
                Organizadores
              </a>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-100 pt-6">
              {[
                ['800+', 'Jogadores'],
                ['200+', 'Quadros'],
                ['Store', 'Oficial'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="text-2xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                    {value}
                  </dt>
                  <dd className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative flex justify-center lg:justify-end">
            {/* Um só phone — home com nível (4.51) bem visível, sem overlay a tapar o card */}
            <PhoneMockup
              src={APP_SHOTS.home}
              alt="Ecrã Home da app Padel1 com nível em destaque"
              float="right"
              caption="App Padel1 · Home · Nível visível"
              className="w-[min(100%,280px)]"
            />
          </div>
        </div>
      </section>

      {/* 3 SEGUNDOS — AUDIÊNCIAS */}
      <section id="jogadores" className="scroll-mt-24 border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>Em 3 segundos</SectionEyebrow>
          <h2
            className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            O que ganhas — conforme o teu papel
          </h2>

          <div className="mt-8 inline-flex max-w-full flex-wrap rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
            {(
              [
                { id: 'players' as const, icon: Users, label: audienceCopy.players.label },
                { id: 'clubs' as const, icon: Building2, label: audienceCopy.clubs.label },
                { id: 'organizers' as const, icon: CalendarDays, label: audienceCopy.organizers.label },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon
              const active = audience === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAudience(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition sm:px-4 ${
                    active
                      ? 'bg-[#E11D48] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-rose-50 hover:text-[#E11D48]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          <p className="mt-6 text-lg font-bold text-[#0F172A] sm:text-xl" style={{ fontFamily: 'var(--font-display)' }}>
            <span className="text-[#E11D48]">{activeAudience.eyebrow} · </span>
            {activeAudience.headline}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {activeAudience.points.map((point, index) => (
              <article
                key={point.title}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-md"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-sm font-black text-[#E11D48] ring-1 ring-rose-100">
                  {index + 1}
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{point.body}</p>
              </article>
            ))}
          </div>

          {audience === 'clubs' && (
            <div className="mt-8">
              <a
                href="/clubs"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
              >
                Ver planos Light vs Full / Manager
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          )}
          {audience === 'organizers' && (
            <div className="mt-8">
              <a
                href={PADEL1_ORGANIZERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
              >
                Planos para organizadores
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* FUNÇÕES COM MOCKUPS */}
      <section id="funcoes" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>Funções da app</SectionEyebrow>
          <h2
            className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Tudo o que precisas — no telemóvel
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Screenshots reais da Padel1. Home com nível em destaque, jogos, rankings, torneios, marketplace e perfil.
          </p>

          <div className="mt-12 space-y-16" id="torneios">
            {featureShowcase.map((feature, index) => {
              const reverse = index % 2 === 1
              return (
                <div
                  key={feature.id}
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
                      Abrir na app
                      <ChevronRight className="h-4 w-4" />
                    </a>
                  </div>
                  <PhoneMockup
                    src={feature.shot}
                    alt={feature.title}
                    float={reverse ? 'left' : 'right'}
                    caption={feature.caption}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* MARKETPLACE + STORE */}
      <section id="loja" className="scroll-mt-24 border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <PhoneMockup src={APP_SHOTS.marketplace} alt="Marketplace na app Padel1" float="left" caption="Marketplace na app" />
            <div>
              <SectionEyebrow>Padel1 Store</SectionEyebrow>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
                Gear oficial + marketplace da comunidade
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Na app compras e vendes material entre jogadores. Na Store oficial encontras os essenciais de torneio — entrega e pickup no Algarve.
              </p>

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
                    Essenciais de torneio
                  </h3>
                  <p className="mt-1 text-sm text-rose-50/90">3K Carbon · Overgrips · Electrólitos</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#E11D48] transition group-hover:gap-2">
                  Abrir Loja
                  <ChevronRight className="h-4 w-4" />
                </span>
              </a>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {storeEssentials.map((item) => (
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

      {/* CLUBES + ORGANIZADORES CTA */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <SectionEyebrow>Clubes & resorts</SectionEyebrow>
              <h3 className="mt-3 text-2xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                Light vs Full / Manager
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Planos reais do Hub para digitalizar torneios, bar e operação — com ou sem software de reservas.
              </p>
              <a
                href="/clubs"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
              >
                Ver página Clubes
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <SectionEyebrow>Organizadores</SectionEyebrow>
              <h3 className="mt-3 text-2xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                Tour + Manager Lite
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Packs e planos para organizadores independentes — na Store Padel1.
              </p>
              <a
                href={PADEL1_ORGANIZERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-5 py-3 text-sm font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48]"
              >
                store.padel1.app/organizers
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-[#F8FAFC] p-6 sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="text-lg font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                Demo em 20 minutos
              </p>
              <p className="mt-1 text-sm text-slate-600">{CONTACT_EMAIL}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E11D48] px-4 py-2.5 text-sm font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#0F172A]"
              >
                <Mail className="h-4 w-4" />
                Email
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
                Padel sem WhatsApp — Elo real, jogos certos e Store oficial.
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
                      <ChevronRight className="h-3.5 w-3.5" /> Clubes
                    </a>
                  </li>
                  <li>
                    <a
                      href={PADEL1_ORGANIZERS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition hover:text-[#E11D48]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" /> Organizadores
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
