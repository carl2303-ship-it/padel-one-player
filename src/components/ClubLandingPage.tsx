import { useEffect, useState, type ReactNode } from 'react'
import {
  Building2,
  Check,
  ChevronRight,
  HelpCircle,
  LayoutDashboard,
  Mail,
  MessageCircle,
  MonitorSmartphone,
  ShoppingBag,
  Smartphone,
  Trophy,
  Users,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { PADEL1_ORGANIZERS_URL, PADEL1_STORE_URL } from '../lib/store'
import { APP_SHOTS, DESKTOP_SHOTS, DesktopMockup, PhoneMockup } from './landing/PhoneMockup'

const CONTACT_EMAIL = 'info@padel1.app'
const WHATSAPP_HREF =
  'https://wa.me/351969365059?text=' +
  encodeURIComponent('Olá! Quero agendar uma demonstração Padel1 para o meu clube / resort / organização.')
const DEMO_MAIL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Agendar Demonstração — Clubes & Organizadores')}`

const AI_MODULE_CODES = new Set(['ai_light', 'ai_full'])

function stripAiCopy(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .replace(/\s*[—\-–]\s*reserva automática de campos/gi, '')
    .replace(/\s*via Inteligência Artificial\.?/gi, '.')
    .replace(/\bIA\b/gi, '')
    .replace(/\bAgente\b/gi, '')
    .replace(/TODOS OS MÓDULOS\s*\([^)]*\)/gi, 'Tour + Manager + Bar')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+\./g, '.')
    .trim()
}

function isAiFeature(feature: string): boolean {
  return /agente\s*ia|\bai\b|inteligência artificial/i.test(feature)
}

type PlatformPack = {
  code: string
  name: string
  tagline: string | null
  description: string | null
  price_monthly: number
  price_annual: number
  compare_price_monthly: number | null
  compare_price_annual: number | null
  landing_features: string[]
  is_popular: boolean
}

type PlatformModule = {
  code: string
  name: string
  description: string | null
  price_monthly: number | null
  price_annual: number | null
  landing_features: string[]
}

const DEFAULT_PACKS: PlatformPack[] = [
  {
    code: 'light',
    name: 'Padel1 Light',
    tagline: 'Mantém a tua app de reservas',
    description:
      'Ideal para clubes e organizadores que já têm software de reservas e querem Torneios (Manager Lite) + App Player Light + Bar QR.',
    price_monthly: 69.9,
    price_annual: 699,
    compare_price_monthly: 79.8,
    compare_price_annual: 798,
    landing_features: [
      'Tour + App Player Light',
      'Manager Lite incluído com Torneios',
      'Gestão de Bar com QR Code',
      'Sem substituir o teu sistema de reservas',
    ],
    is_popular: false,
  },
  {
    code: 'total',
    name: 'Padel1 Full / Manager',
    tagline: 'Independência digital completa',
    description:
      'Substitui software concorrente: reservas, academia, staff, torneios e app jogador completa num só ecossistema.',
    price_monthly: 129,
    price_annual: 1290,
    compare_price_monthly: 149.7,
    compare_price_annual: 1490,
    landing_features: [
      'Manager completo (campos, academia, staff)',
      'App Player completa (padel1.app)',
      'Tour e gestão de torneios',
      'Bar QR + métricas + comunidade',
    ],
    is_popular: true,
  },
]

const DEFAULT_MODULES: PlatformModule[] = [
  {
    code: 'tournaments',
    name: 'Torneios → Manager Lite',
    description: 'Tour + Manager Lite (jogadores, membros, métricas, sponsors) + app jogador lite',
    price_monthly: 39.9,
    price_annual: 399.9,
    landing_features: [
      'Americanos, grupos, eliminatórias',
      'Ligas multi-torneio',
      'Inscrições online com pagamento',
      'Manager Lite incluído (clube ou organizador)',
    ],
  },
  {
    code: 'manager',
    name: 'Manager Full',
    description: 'Gestão completa do clube e academia + app jogador completa',
    price_monthly: 69.9,
    price_annual: 699.9,
    landing_features: [
      'Campos e reservas',
      'Academia e aulas',
      'Membros e planos de sócio',
      'Staff e permissões',
    ],
  },
  {
    code: 'bar',
    name: 'Bar QR (add-on)',
    description: 'Add-on sobre Light ou Full — menu QR, pedidos e contas',
    price_monthly: 39.9,
    price_annual: 399.9,
    landing_features: [
      'Menu público com QR Code',
      'Pedidos e contas',
      'Relatórios de bar',
      'Integração com recompensas',
    ],
  },
]

const solutions = [
  {
    icon: LayoutDashboard,
    title: 'Padel1 Manager',
    subtitle: 'Campos, reservas & academia',
    body: 'Fim dos mapas em papel e do WhatsApp na receção. Painel completo para reservas, academia, staff e métricas.',
  },
  {
    icon: Trophy,
    title: 'Tournament Management',
    subtitle: 'Tour + Manager Lite',
    body: 'Pack Torneios activa Tour e Manager Lite — para clubes sem Full e para organizadores independentes.',
  },
  {
    icon: MonitorSmartphone,
    title: 'Smart Courts',
    subtitle: 'Hardware + software',
    body: 'Placares digitais, ecrãs no clube e botões de pontuação para uma experiência profissional em cada campo.',
  },
  {
    icon: Users,
    title: 'Comunidade de jogadores',
    subtitle: 'Rede activa',
    body: 'Centenas de jogadores registados para encher campos, torneios e horários de menor ocupação.',
  },
]

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
}

function formatEuro(value: number): string {
  return value.toFixed(2).replace(/\.00$/, '').replace('.', ',')
}

export default function ClubLandingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly')
  const [packs, setPacks] = useState<PlatformPack[]>(DEFAULT_PACKS)
  const [modules, setModules] = useState<PlatformModule[]>(DEFAULT_MODULES)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [packsRes, modulesRes] = await Promise.all([
          supabase.rpc('get_active_packs_public'),
          supabase.rpc('get_active_modules_public'),
        ])
        if (cancelled) return

        if (packsRes.data?.length) {
          const next = (packsRes.data as PlatformPack[])
            .map((p) => ({
              ...p,
              name: p.code === 'light' ? 'Padel1 Light' : p.code === 'total' || p.code === 'full' || p.code === 'manager' ? 'Padel1 Full / Manager' : p.name,
              description: stripAiCopy(p.description),
              tagline: stripAiCopy(p.tagline),
              landing_features: (p.landing_features || [])
                .map(stripAiCopy)
                .filter((f) => f && !isAiFeature(f)),
              price_monthly: Number(p.price_monthly),
              price_annual: Number(p.price_annual),
              compare_price_monthly: p.compare_price_monthly != null ? Number(p.compare_price_monthly) : null,
              compare_price_annual: p.compare_price_annual != null ? Number(p.compare_price_annual) : null,
            }))
            .filter((p) => p.code === 'light' || p.code === 'total' || p.code === 'full' || p.code === 'manager')
          if (next.length) setPacks(next)
        }

        if (modulesRes.data?.length) {
          const nextMods = (modulesRes.data as PlatformModule[])
            .filter((m) => !AI_MODULE_CODES.has(m.code) && m.code !== 'manager_lite')
            .map((m) => ({
              ...m,
              name:
                m.code === 'tournaments'
                  ? 'Torneios → Manager Lite'
                  : m.code === 'manager'
                    ? 'Manager Full'
                    : m.code === 'bar'
                      ? 'Bar QR (add-on)'
                      : m.name,
              description: stripAiCopy(
                m.code === 'tournaments'
                  ? 'Tour + Manager Lite incluído (clube ou organizador) + app jogador lite'
                  : m.code === 'bar'
                    ? 'Add-on sobre Light ou Full — menu QR, pedidos e contas'
                    : m.description,
              ),
              landing_features: (m.landing_features || [])
                .map(stripAiCopy)
                .filter((f) => f && !isAiFeature(f)),
              price_monthly: m.price_monthly != null ? Number(m.price_monthly) : null,
              price_annual: m.price_annual != null ? Number(m.price_annual) : null,
            }))
          if (nextMods.length) setModules(nextMods)
        }
      } catch {
        // Defaults estáticos — página nunca fica em branco
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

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
          <a href="/clubs" className="flex min-w-0 items-center gap-2">
            <img src="/icon.png" alt="Padel1" className="h-9 w-9 rounded-xl" />
            <span className="truncate text-xl font-extrabold tracking-tight sm:text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
              Padel1
            </span>
            <span className="hidden rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#E11D48] sm:inline">
              Clubes
            </span>
          </a>
          <nav className="flex items-center gap-1 sm:gap-2">
            <a href="#planos" className="hidden px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48] md:inline">
              Planos
            </a>
            <a
              href={PADEL1_ORGANIZERS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48] sm:inline"
            >
              Organizadores
            </a>
            <a href="/login" className="px-2 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48] sm:px-3">
              Entrar
            </a>
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#E11D48] px-3 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:px-4"
            >
              Demo
            </a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-24 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-rose-200/45 blur-3xl" />
          <div className="absolute right-0 top-24 h-72 w-72 rounded-full bg-red-100/50 blur-3xl" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:pb-16 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5">
              <Building2 className="h-4 w-4 text-[#E11D48]" />
              <span className="text-sm font-semibold text-[#E11D48]">Clubes · Resorts</span>
            </div>
            <h1
              className="max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Automatize reservas, torneios
              <span className="mt-1 block text-[#E11D48]">e a operação do teu clube</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Em 3 segundos: <strong className="font-semibold text-[#0F172A]">Light</strong> se manténs o software de reservas;
              {' '}<strong className="font-semibold text-[#0F172A]">Full / Manager</strong> para digitalizar tudo.
              {' '}Organizadores independentes têm página própria na Store.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-6 py-4 text-base font-bold text-white shadow-lg shadow-rose-200/70 transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:text-lg"
              >
                <MessageCircle className="h-5 w-5" />
                Demo via WhatsApp
              </a>
              <a
                href={DEMO_MAIL}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-base font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48] sm:text-lg"
              >
                <Mail className="h-5 w-5" />
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>
          <div className="relative flex justify-center gap-4 sm:justify-end">
            <PhoneMockup
              src={APP_SHOTS.rankings}
              alt="Rankings na app Padel1"
              float="right"
              caption="App jogadores · Rankings"
              className="w-[min(100%,230px)]"
            />
            <PhoneMockup
              src={APP_SHOTS.resultadosTorneios}
              alt="Resultados de torneios"
              float="left"
              caption="Torneios · Resultados"
              className="mt-10 hidden w-[min(100%,210px)] sm:block"
            />
          </div>
        </div>
      </section>

      {/* SOLUÇÕES */}
      <section className="border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>Ecossistema</SectionEyebrow>
          <h2 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            Manager, Tour, Smart Courts e comunidade
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {solutions.map((item) => {
              const Icon = item.icon
              return (
                <article
                  key={item.title}
                  className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-md"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-[#E11D48]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E11D48]">{item.subtitle}</p>
                  <h3 className="mt-1 text-lg font-bold text-[#0F172A]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* PLANOS */}
      <section id="planos" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <SectionEyebrow>Planos reais do Hub</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
              Padel1 Light vs Full / Manager
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Preços do catálogo Hub (admin.sportsevents.app). Torneios ⇒ sempre Manager Lite; Bar é add-on; Manager = Full.
            </p>
            <div className="mt-7 inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                  billingCycle === 'monthly' ? 'bg-[#E11D48] text-white' : 'text-slate-500 hover:text-[#0F172A]'
                }`}
              >
                Mensal
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                  billingCycle === 'annual' ? 'bg-[#E11D48] text-white' : 'text-slate-500 hover:text-[#0F172A]'
                }`}
              >
                Anual
              </button>
            </div>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
            {packs.map((tier) => {
              const price = billingCycle === 'monthly' ? tier.price_monthly : tier.price_annual
              const compare = billingCycle === 'monthly' ? tier.compare_price_monthly : tier.compare_price_annual
              const period = billingCycle === 'monthly' ? '/mês' : '/ano'
              const popular = tier.is_popular || tier.code === 'total' || tier.code === 'full'
              return (
                <article
                  key={tier.code}
                  className={`relative overflow-hidden rounded-3xl border bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-8 ${
                    popular ? 'border-[#E11D48]/50 ring-1 ring-[#E11D48]/20' : 'border-slate-200'
                  }`}
                >
                  {popular && (
                    <div className="absolute right-4 top-4 rounded-full bg-[#E11D48] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      Recomendado
                    </div>
                  )}
                  <h3 className="text-2xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                    {tier.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#E11D48]">{tier.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{tier.description}</p>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="text-4xl font-black text-[#0F172A] sm:text-5xl">{formatEuro(price)}€</span>
                    <span className="mb-1 text-sm text-slate-400">{period}</span>
                  </div>
                  {compare != null && compare > price && (
                    <p className="mt-1 text-xs text-slate-400">
                      Em vez de <span className="line-through">{formatEuro(compare)}€</span> em módulos avulso
                    </p>
                  )}
                  <ul className="mt-6 space-y-3">
                    {(tier.landing_features.length ? tier.landing_features : DEFAULT_PACKS.find((d) => d.code === tier.code)?.landing_features || []).map(
                      (feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                          {feature}
                        </li>
                      ),
                    )}
                  </ul>
                  <a
                    href={DEMO_MAIL}
                    className={`mt-8 block rounded-xl py-4 text-center text-sm font-bold transition hover:-translate-y-0.5 ${
                      popular
                        ? 'bg-[#E11D48] text-white hover:bg-[#DC2626]'
                        : 'bg-[#F8FAFC] text-[#0F172A] ring-1 ring-slate-200 hover:bg-rose-50 hover:text-[#E11D48]'
                    }`}
                  >
                    {popular ? 'Quero Full / Manager' : 'Quero Padel1 Light'}
                  </a>
                </article>
              )
            })}
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">Preços sem IVA · Contacto: {CONTACT_EMAIL}</p>
        </div>
      </section>

      {/* MÓDULOS */}
      <section className="border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>Módulos do Hub</SectionEyebrow>
          <h2 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            Compra avulso ou em pack
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Torneios activa sempre Manager Lite. Bar é add-on sobre Lite. Manager Full só com o pack completo.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {modules.map((mod) => (
              <article key={mod.code} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-[#0F172A]">{mod.name}</h3>
                  {mod.price_monthly != null && mod.price_monthly > 0 && (
                    <span className="shrink-0 rounded-lg bg-rose-50 px-2 py-1 text-xs font-bold text-[#E11D48]">
                      {formatEuro(mod.price_monthly)}€/mês
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-600">{mod.description}</p>
                <ul className="mt-4 space-y-2">
                  {(mod.landing_features || []).slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E11D48]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SMART COURTS */}
      <section id="smart-courts" className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <SectionEyebrow>Smart Courts</SectionEyebrow>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
                Placares digitais e experiência de campo profissional
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Integração com ecrãs no clube, placares digitais e botões de pontuação. Ideal para clubes e resorts que querem elevar a experiência dos atletas — sob consulta, em conjunto com Light ou Full.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  'Placares por campo em tempo real',
                  'Ecrãs de informação no clube',
                  'Ligado a torneios e resultados Padel1',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                    {item}
                  </li>
                ))}
              </ul>
              <a
                href={DEMO_MAIL}
                className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
              >
                Pedir info Smart Courts
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-[#0F172A] to-slate-800 p-6 text-white shadow-lg sm:p-8">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wide text-rose-300">Campo 3 · Live</p>
                <MonitorSmartphone className="h-5 w-5 text-rose-300" />
              </div>
              <div className="grid grid-cols-2 gap-6 text-center">
                <div>
                  <p className="text-xs text-slate-400">Equipa A</p>
                  <p className="mt-1 text-5xl font-black" style={{ fontFamily: 'var(--font-display)' }}>
                    6
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Equipa B</p>
                  <p className="mt-1 text-5xl font-black" style={{ fontFamily: 'var(--font-display)' }}>
                    4
                  </p>
                </div>
              </div>
              <p className="mt-6 text-center text-sm text-slate-300">Set 1 · Ao vivo no placar digital</p>
            </div>
          </div>
        </div>
      </section>

      {/* APPS + MOCKUPS (sem deep-links Tour/Manager) */}
      <section className="border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>Apps do ecossistema</SectionEyebrow>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            Player · Tour · Manager
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Screenshots reais — Tour e Manager Lite+Bar. Acesso às apps Hub após demo / contrato.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <article className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex justify-center">
                <PhoneMockup src={APP_SHOTS.home} alt="Padel1 Player — Home com nível" className="w-[min(100%,200px)]" />
              </div>
              <div className="mt-auto">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-[#E11D48]" />
                  <h3 className="font-bold text-[#0F172A]">Padel1 Player</h3>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {['Elo e matchmaking', 'Torneios e rankings', 'Marketplace e Store'].map((f) => (
                    <li key={f} className="text-sm text-slate-600">
                      · {f}
                    </li>
                  ))}
                </ul>
                <a href="/" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#E11D48]">
                  padel1.app
                  <ChevronRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>

            <article className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <DesktopMockup
                src={DESKTOP_SHOTS.tour}
                alt="Padel1 Tour — gestão de torneio e equipas"
                caption="Padel1 Tour · Quadros e equipas"
              />
              <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-[#E11D48]" />
                    <h3 className="font-bold text-[#0F172A]">Padel1 Tour</h3>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    Americanos, eliminatórias, horários por campo e exportação — incluído no pack Torneios / Light.
                  </p>
                </div>
              </div>
            </article>
          </div>

          <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <DesktopMockup
              src={DESKTOP_SHOTS.managerBar}
              alt="Padel1 Manager Lite com Bar QR"
              caption="Manager Lite · Bar e Restaurante"
              className="max-w-4xl"
            />
            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#E11D48]" />
                  <h3 className="font-bold text-[#0F172A]">Padel1 Manager</h3>
                </div>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                  Lite com Torneios (+ Bar add-on) ou Full com reservas, academia e staff — conforme o pack Hub.
                </p>
              </div>
              <a
                href={PADEL1_ORGANIZERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-bold text-[#E11D48]"
              >
                Planos organizadores
                <ChevronRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* STORE */}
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
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-100">Padel1 Store · store.padel1.app</p>
              <h3 className="mt-1 text-xl font-extrabold sm:text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
                Essenciais de torneio para o teu clube e atletas
              </h3>
              <p className="mt-1 text-sm text-rose-50/90">3K Carbon · Overgrips · Electrólitos — gear oficial</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#E11D48] transition group-hover:gap-2">
              Abrir Loja
              <ChevronRight className="h-4 w-4" />
            </span>
          </a>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="border-t border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-[#0F172A] sm:text-2xl" style={{ fontFamily: 'var(--font-display)' }}>
                  Pronto para automatizar o clube?
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                  Agenda uma demonstração por WhatsApp ou escreve para{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[#E11D48] underline-offset-2 hover:underline">
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-6 py-4 text-center text-base font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626] lg:flex-none"
                >
                  <MessageCircle className="h-5 w-5" />
                  WhatsApp
                </a>
                <a
                  href={DEMO_MAIL}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center text-base font-bold text-[#0F172A] transition hover:border-rose-200 hover:text-[#E11D48] lg:flex-none"
                >
                  <Mail className="h-5 w-5" />
                  Email
                </a>
              </div>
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
                Ecossistema B2B para clubes e resorts — Light ou Full / Manager + Smart Courts.
              </p>
            </div>
            <div className="flex flex-col gap-8 sm:flex-row">
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">Páginas</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="/" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <ChevronRight className="h-3.5 w-3.5" /> Jogadores
                    </a>
                  </li>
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
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">Links</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="https://padel1.app/help/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <HelpCircle className="h-3.5 w-3.5" /> Centro de Ajuda
                    </a>
                  </li>
                  <li>
                    <a href={PADEL1_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <ChevronRight className="h-3.5 w-3.5" /> Loja
                    </a>
                  </li>
                  <li>
                    <a href="/login" className="transition hover:text-[#E11D48]">
                      Entrar
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">Contacto</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <Mail className="h-3.5 w-3.5" /> {CONTACT_EMAIL}
                    </a>
                  </li>
                  <li>
                    <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="transition hover:text-[#E11D48]">
                      WhatsApp
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} Padel1. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  )
}
