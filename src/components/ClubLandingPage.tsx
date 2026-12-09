import { useEffect, useState, type ReactNode } from 'react'
import {
  Building2,
  Check,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  LayoutDashboard,
  Mail,
  MessageCircle,
  Smartphone,
  Trophy,
  Users,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { PADEL1_STORE_URL } from '../lib/store'

const CONTACT_EMAIL = 'info@padel1.app'
const WHATSAPP_HREF =
  'https://wa.me/351969365059?text=' +
  encodeURIComponent('Olá! Quero agendar uma demonstração Padel1 para o meu clube / resort / organização.')
const DEMO_MAIL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Agendar Demonstração — Clubes & Organizadores')}`

const tiers = [
  {
    code: 'light',
    name: 'Padel1 Light',
    tagline: 'Mantém a tua app de reservas',
    description:
      'Ideal para clubes e organizadores que já têm software de reservas e querem Torneios + App Player Light (+ Bar QR opcional).',
    features: [
      'Tour + App Player Light',
      'Torneios, grupos e eliminatórias',
      'Gestão de Bar com QR Code',
      'Sem substituir o teu sistema de reservas',
    ],
    cta: 'Quero Padel1 Light',
    popular: false,
  },
  {
    code: 'full',
    name: 'Padel1 Full / Manager',
    tagline: 'Independência digital completa',
    description:
      'Substitui software concorrente: reservas, academia, staff, torneios e app jogador completa num só ecossistema.',
    features: [
      'Manager completo (campos, academia, staff)',
      'App Player completa (padel1.app)',
      'Tour e gestão de torneios',
      'Bar QR + métricas + comunidade',
    ],
    cta: 'Quero Full / Manager',
    popular: true,
  },
] as const

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
}

function LiveBracketPreview() {
  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-bold text-[#0F172A]">Geração automática</p>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#E11D48]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E11D48]" />
          Live
        </span>
      </div>
      <div className="space-y-2">
        {['Grupos A–D criados', 'Horários por campo', 'Eliminatórias publicadas'].map((item, index) => (
          <div key={item} className="flex items-center gap-2 rounded-lg border border-slate-100 bg-[#F8FAFC] px-2.5 py-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-50 text-[10px] font-black text-[#E11D48]">
              {index + 1}
            </span>
            <span className="text-[11px] font-medium text-slate-700">{item}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ManagerPreview() {
  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-3 flex items-center gap-2">
        <LayoutDashboard className="h-4 w-4 text-[#E11D48]" />
        <p className="text-xs font-bold text-[#0F172A]">Painel de reservas</p>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {['09', '10', '11', '12', '13', '14', '15', '16'].map((hour, index) => (
          <div
            key={hour}
            className={`rounded-md px-1 py-2 text-center text-[10px] font-semibold transition ${
              index === 2 || index === 5
                ? 'bg-[#E11D48] text-white'
                : index === 3
                  ? 'bg-rose-50 text-[#E11D48] ring-1 ring-rose-200'
                  : 'bg-[#F8FAFC] text-slate-400'
            }`}
          >
            {hour}h
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-slate-500">Receção + reservas online no mesmo ecrã.</p>
    </div>
  )
}

export default function ClubLandingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly')
  const [packPrices, setPackPrices] = useState<Record<string, { monthly: number; annual: number }>>({
    light: { monthly: 79.8, annual: 798 },
    full: { monthly: 149, annual: 1490 },
  })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const packsRes = await supabase.rpc('get_active_packs_public')
        if (cancelled || !packsRes.data?.length) return
        const next: Record<string, { monthly: number; annual: number }> = {
          light: { monthly: 79.8, annual: 798 },
          full: { monthly: 149, annual: 1490 },
        }
        for (const p of packsRes.data as Array<{ code: string; price_monthly: number; price_annual: number }>) {
          const key =
            p.code === 'total' || p.code === 'full' || p.code === 'manager'
              ? 'full'
              : p.code === 'light'
                ? 'light'
                : null
          if (!key) continue
          next[key] = {
            monthly: Number(p.price_monthly),
            annual: Number(p.price_annual),
          }
        }
        setPackPrices(next)
      } catch {
        // Preços estáticos já no estado — página nunca fica em branco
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
              B2B
            </span>
          </a>
          <nav className="flex items-center gap-1 sm:gap-2">
            <a href="/" className="px-2 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48] sm:px-3">
              Sou Jogador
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

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-24 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-rose-200/45 blur-3xl" />
          <div className="absolute right-0 top-24 h-72 w-72 rounded-full bg-red-100/50 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-14 text-center sm:pb-16 sm:pt-20">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5">
            <Building2 className="h-4 w-4 text-[#E11D48]" />
            <span className="text-sm font-semibold text-[#E11D48]">Clubes, Resorts & Organizadores</span>
          </div>
          <h1
            className="mx-auto max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Automatize reservas, torneios
            <span className="mt-1 block text-[#E11D48]">e a operação do teu clube</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Padel1 Light se manténs o software de reservas — ou Full / Manager para digitalizar tudo: campos, bar, academia e comunidade.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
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
      </section>

      <section className="border-y border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <SectionEyebrow>Planos</SectionEyebrow>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
              Padel1 Light vs Full / Manager
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Duas vias claras. Escolhe Light para complementar o que já tens — ou Full para gerir o clube de ponta a ponta.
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
            {tiers.map((tier) => {
              const prices = packPrices[tier.code] || { monthly: 0, annual: 0 }
              const price = billingCycle === 'monthly' ? prices.monthly : prices.annual
              const period = billingCycle === 'monthly' ? '/mês' : '/ano'
              return (
                <article
                  key={tier.code}
                  className={`relative overflow-hidden rounded-3xl border bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-8 ${
                    tier.popular ? 'border-[#E11D48]/50 ring-1 ring-[#E11D48]/20' : 'border-slate-200'
                  }`}
                >
                  {tier.popular && (
                    <div className="absolute right-4 top-4 rounded-full bg-[#E11D48] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      Recomendado
                    </div>
                  )}
                  <h3 className="text-2xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                    {tier.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#E11D48]">{tier.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{tier.description}</p>
                  <div className="mt-6 flex items-end gap-1">
                    <span className="text-4xl font-black text-[#0F172A] sm:text-5xl">
                      {price.toFixed(2).replace('.00', '')}€
                    </span>
                    <span className="mb-1 text-sm text-slate-400">{period}</span>
                  </div>
                  <ul className="mt-6 space-y-3">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={DEMO_MAIL}
                    className={`mt-8 block rounded-xl py-4 text-center text-sm font-bold transition hover:-translate-y-0.5 ${
                      tier.popular
                        ? 'bg-[#E11D48] text-white hover:bg-[#DC2626]'
                        : 'bg-[#F8FAFC] text-[#0F172A] ring-1 ring-slate-200 hover:bg-rose-50 hover:text-[#E11D48]'
                    }`}
                  >
                    {tier.cta}
                  </a>
                </article>
              )
            })}
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">Preços sem IVA. Contacto canónico: {CONTACT_EMAIL}</p>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionEyebrow>Na prática</SectionEyebrow>
          <h2 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            Operação limpa. Quadros ao vivo.
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <ManagerPreview />
            <LiveBracketPreview />
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: Trophy, title: 'Tour', body: 'Americanos, grupos, eliminatórias e ligas.' },
              { icon: Smartphone, title: 'Player', body: 'App dos jogadores com Elo e matchmaking.' },
              { icon: Users, title: 'Comunidade', body: 'Rede activa para encher campos e eventos.' },
            ].map((item) => {
              const Icon = item.icon
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-rose-200 hover:bg-white hover:shadow-sm"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-[#E11D48]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-[#0F172A]">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.body}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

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
                Ecossistema B2B para clubes e organizadores — Light ou Full / Manager.
              </p>
            </div>
            <div className="flex flex-col gap-8 sm:flex-row">
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">Apps</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="https://padel1.app" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      Player <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>
                    <a href="https://tour.padel1.app" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      Tour <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                  <li>
                    <a href="https://manager.padel1.app" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      Manager <ExternalLink className="h-3 w-3" />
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
                    <a href="/" className="transition hover:text-[#E11D48]">
                      Sou Jogador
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
