import { FormEvent, useEffect, useState, type ReactNode } from 'react'
import {
  Check,
  ChevronRight,
  Globe,
  HelpCircle,
  Mail,
  MessageCircle,
  MonitorSmartphone,
  Quote,
} from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { getClubsLandingCopy } from '../lib/clubsLandingI18n'
import { clubsPath, organizersPath, PADEL1_STORE_URL } from '../lib/store'
import { supabase } from '../lib/supabase'
import { DESKTOP_SHOTS, DesktopMockup } from './landing/PhoneMockup'
import type { Language } from '../lib/translations'

const CONTACT_EMAIL = 'info@padel1.app'
const WHATSAPP_LABEL = '+351 969 365 059'
const WHATSAPP_HREF =
  'https://wa.me/351969365059?text=' +
  encodeURIComponent('Olá! Quero agendar uma demonstração Padel1 for Clubs.')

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

const DEFAULT_PACKS: PlatformPack[] = [
  {
    code: 'light',
    name: 'Padel1 Light',
    tagline: 'Keep your booking tool',
    description:
      'Tournaments (Manager Lite) + Player Light app + Bar QR — without replacing your current booking software.',
    price_monthly: 69.9,
    price_annual: 699,
    compare_price_monthly: 79.8,
    compare_price_annual: 798,
    landing_features: [
      'Tour + Player Light app',
      'Manager Lite with tournaments',
      'Bar QR management',
      'Keep your booking system',
    ],
    is_popular: false,
  },
  {
    code: 'total',
    name: 'Padel1 Full / Manager',
    tagline: 'Full digital independence',
    description:
      'Replace competing software: bookings, academy, staff, tournaments and full player app in one stack.',
    price_monthly: 129,
    price_annual: 1290,
    compare_price_monthly: 149.7,
    compare_price_annual: 1490,
    landing_features: [
      'Full Manager (courts, academy, staff)',
      'Complete Player app (padel1.app)',
      'Tour & tournament ops',
      'Bar QR + metrics + community',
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

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
}

function formatEuro(value: number): string {
  return value.toFixed(2).replace(/\.00$/, '').replace('.', ',')
}

type DemoFormState = {
  name: string
  email: string
  club_name: string
  country: string
  courts_count: string
  phone: string
}

const EMPTY_FORM: DemoFormState = {
  name: '',
  email: '',
  club_name: '',
  country: '',
  courts_count: '',
  phone: '',
}

export default function ClubLandingPage() {
  const { language, setLanguage, languageFlags } = useI18n()
  const t = getClubsLandingCopy(language)
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly')
  const [packs, setPacks] = useState<PlatformPack[]>(DEFAULT_PACKS)
  const [modules, setModules] = useState<PlatformModule[]>(DEFAULT_MODULES)
  const [form, setForm] = useState<DemoFormState>(EMPTY_FORM)
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')

  useEffect(() => {
    document.title = t.metaTitle
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', t.metaDescription)
  }, [t.metaDescription, t.metaTitle])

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
            .filter((p) => p.code === 'light' || p.code === 'total' || p.code === 'full')
            .map((p) => ({
              ...p,
              tagline: stripAiCopy(p.tagline),
              description: stripAiCopy(p.description),
              landing_features: (Array.isArray(p.landing_features) ? p.landing_features : [])
                .map(stripAiCopy)
                .filter((f) => f && !isAiFeature(f)),
            }))
          if (next.length) setPacks(next)
        }

        if (modulesRes.data?.length) {
          const nextMods = (modulesRes.data as PlatformModule[])
            .filter((m) => !AI_MODULE_CODES.has(m.code))
            .map((m) => ({
              ...m,
              name: stripAiCopy(m.name) || m.name,
              description: stripAiCopy(m.description),
              landing_features: (Array.isArray(m.landing_features) ? m.landing_features : [])
                .map(stripAiCopy)
                .filter((f) => f && !isAiFeature(f)),
            }))
          if (nextMods.length) setModules(nextMods)
        }
      } catch {
        /* keep defaults */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const switchLocale = (lang: Language) => {
    setLanguage(lang)
    const next = clubsPath(lang)
    if (window.location.pathname.replace(/\/+$/, '') !== next) {
      window.history.pushState({}, '', next)
    }
  }

  const updateField = (key: keyof DemoFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (formStatus === 'error' || formStatus === 'ok') setFormStatus('idle')
  }

  const submitDemo = async (e: FormEvent) => {
    e.preventDefault()
    const courts = Number.parseInt(form.courts_count, 10)
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.club_name.trim() ||
      !form.country.trim() ||
      !Number.isFinite(courts) ||
      courts < 0
    ) {
      setFormStatus('error')
      return
    }
    setFormStatus('sending')
    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      club_name: form.club_name.trim(),
      country: form.country.trim(),
      courts_count: courts,
      phone: form.phone.trim() || null,
      locale: language,
      source: 'clubs_landing',
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 280) : null,
      meta: { path: window.location.pathname },
    }
    // Sem .select(): RETURNING exigiria policy SELECT (lead não é público).
    const { error } = await supabase.from('club_demo_leads').insert(payload)
    if (error) {
      setFormStatus('error')
      return
    }
    setFormStatus('ok')
    setForm(EMPTY_FORM)
  }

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
          <a href={clubsPath(language)} className="flex min-w-0 items-center gap-2">
            <img
              src="/logo.png"
              alt="Padel1"
              className="h-9 w-auto max-w-[11rem] sm:h-10 sm:max-w-[13rem]"
            />
            <span className="hidden rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#E11D48] sm:inline">
              Clubs
            </span>
          </a>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            <a href="/" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navHome}
            </a>
            <a
              href={clubsPath(language)}
              className="px-3 py-2 text-sm font-semibold text-[#E11D48]"
              aria-current="page"
            >
              {t.navClubs}
            </a>
            <a
              href={organizersPath(language)}
              className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]"
            >
              {t.navOrganizers}
            </a>
            <a href="#features" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navFeatures}
            </a>
            <a href="#modulos" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navModules}
            </a>
            <a href="#planos" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navPlans}
            </a>
            <a href="#faq" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navFaq}
            </a>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <div className="flex items-center gap-0.5 rounded-full border border-slate-200 bg-[#F8FAFC] p-0.5">
              {(['pt', 'en', 'es', 'fr'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => switchLocale(lang)}
                  className={`rounded-full px-2 py-1 text-[11px] font-bold uppercase transition sm:px-2.5 ${
                    language === lang
                      ? 'bg-[#E11D48] text-white'
                      : 'text-slate-500 hover:text-[#0F172A]'
                  }`}
                  aria-label={lang.toUpperCase()}
                >
                  {lang}
                </button>
              ))}
            </div>
            <a
              href="/login"
              className="hidden px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48] sm:inline"
            >
              {t.navLogin}
            </a>
            <a
              href="#demo"
              className="rounded-xl bg-[#E11D48] px-3 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:px-4"
            >
              {t.navDemo}
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-slate-100">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-24 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-rose-200/45 blur-3xl" />
            <div className="absolute right-0 top-24 h-72 w-72 rounded-full bg-red-100/50 blur-3xl" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#F8FAFC]/80 to-transparent" />
          </div>
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:pb-16 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold tracking-[0.14em] text-[#E11D48]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#E11D48]" />
                {t.heroEyebrow}
              </p>
              <h1
                className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.heroTitle}
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">{t.heroLead}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#demo"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-6 py-4 text-center text-base font-bold text-white shadow-lg shadow-rose-200/80 transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
                >
                  {t.ctaDemo}
                </a>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center text-base font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48]"
                >
                  {t.ctaFeatures}
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </div>
            <DesktopMockup
              src={DESKTOP_SHOTS.managerBar}
              alt={t.mockupAlt}
              caption={t.mockupCaption}
              className="max-w-xl lg:max-w-none"
            />
          </div>
        </section>

        {/* FEATURES AS BENEFITS */}
        <section id="features" className="scroll-mt-24 border-b border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.featuresEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.featuresTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">{t.featuresLead}</p>

            <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="hidden grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] gap-4 border-b border-slate-100 bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 sm:grid">
                <span>{t.featuresColFeature}</span>
                <span>{t.featuresColBenefit}</span>
              </div>
              <ul>
                {t.features.map((row, i) => (
                  <li
                    key={row.title}
                    className={`grid gap-2 px-5 py-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] sm:gap-4 sm:items-start ${
                      i % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]/80'
                    } ${i < t.features.length - 1 ? 'border-b border-slate-100' : ''}`}
                  >
                    <p className="text-sm font-bold text-[#0F172A] sm:pt-0.5">{row.title}</p>
                    <p className="text-sm leading-relaxed text-slate-600">{row.benefit}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CASE STUDY */}
        <section className="border-b border-slate-100 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.caseEyebrow}</SectionEyebrow>
            <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2
                  className="text-3xl font-extrabold tracking-tight sm:text-4xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {t.caseTitle}
                </h2>
                <p className="mt-3 max-w-2xl text-slate-600">{t.caseLead}</p>
              </div>
              <a
                href={t.casePartnerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-bold text-[#E11D48]"
              >
                {t.casePartner}
                <ChevronRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="grid gap-4 sm:grid-cols-2">
                <img
                  src="/landing/partners/albufeira-1.jpg"
                  alt={t.casePhotoAlt1}
                  className="h-48 w-full rounded-3xl object-cover sm:h-56"
                  loading="lazy"
                />
                <img
                  src="/landing/partners/albufeira-2.jpg"
                  alt={t.casePhotoAlt2}
                  className="h-48 w-full rounded-3xl object-cover sm:h-56"
                  loading="lazy"
                />
              </div>
              <blockquote className="relative flex flex-col justify-between rounded-3xl border border-rose-100 bg-gradient-to-br from-rose-50 to-white p-6 sm:p-7">
                <Quote className="mb-3 h-8 w-8 text-[#E11D48]/40" aria-hidden />
                <p className="text-base leading-relaxed text-slate-700">“{t.caseQuote}”</p>
                <footer className="mt-5">
                  <p className="text-sm font-bold text-[#0F172A]">{t.caseQuoteAuthor}</p>
                  <p className="text-xs text-slate-500">{t.caseQuoteRole}</p>
                </footer>
              </blockquote>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              {t.caseStats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <p
                    className="text-3xl font-extrabold text-[#E11D48]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">{stat.label}</p>
                  {stat.note ? <p className="mt-0.5 text-xs text-slate-500">{stat.note}</p> : null}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">{t.casePlaceholderNote}</p>
          </div>
        </section>

        {/* MÓDULOS OPERACIONAIS (completos) */}
        <section id="modulos" className="scroll-mt-24 border-b border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.modulesEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.modulesTitle}
            </h2>
            <p className="mt-3 max-w-3xl text-slate-600">{t.modulesLead}</p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {t.modules.map((mod) => (
                <article
                  key={mod.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3
                    className="text-lg font-bold text-[#E11D48]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* MÓDULOS DO HUB (catálogo / preços) */}
        <section id="modulos-hub" className="scroll-mt-24 border-b border-slate-100 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.hubModulesEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.hubModulesTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {t.hubModulesLead}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[#E11D48]">
              {t.hubModulesNote}
            </p>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {modules.map((mod) => (
                <article key={mod.code} className="rounded-3xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-sm">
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
                    {(mod.landing_features || []).slice(0, 6).map((f) => (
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
        <section id="smart-courts" className="scroll-mt-24 border-b border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <SectionEyebrow>{t.smartEyebrow}</SectionEyebrow>
                <h2
                  className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {t.smartTitle}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600">{t.smartLead}</p>
                <ul className="mt-6 space-y-3">
                  {t.smartBullets.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href="#demo"
                  className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
                >
                  {t.smartCta}
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-[#0F172A] to-slate-800 p-6 text-white shadow-lg sm:p-8">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wide text-rose-300">{t.smartLiveLabel}</p>
                  <MonitorSmartphone className="h-5 w-5 text-rose-300" />
                </div>
                <div className="grid grid-cols-2 gap-6 text-center">
                  <div>
                    <p className="text-xs text-slate-400">{t.smartTeamA}</p>
                    <p className="mt-1 text-5xl font-black" style={{ fontFamily: 'var(--font-display)' }}>
                      6
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">{t.smartTeamB}</p>
                    <p className="mt-1 text-5xl font-black" style={{ fontFamily: 'var(--font-display)' }}>
                      4
                    </p>
                  </div>
                </div>
                <p className="mt-6 text-center text-sm text-slate-300">{t.smartSetLabel}</p>
              </div>
            </div>
          </div>
        </section>

        {/* DEMO FORM */}
        <section id="demo" className="scroll-mt-24 border-b border-slate-100 bg-white py-14 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <SectionEyebrow>{t.formEyebrow}</SectionEyebrow>
              <h2
                className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.formTitle}
              </h2>
              <p className="mt-3 text-slate-600">{t.formLead}</p>
              <div className="mt-6 space-y-3 text-sm text-slate-600">
                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-[#E11D48]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {WHATSAPP_LABEL}
                </a>
                <br />
                <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 font-semibold text-[#E11D48]">
                  <Mail className="h-4 w-4" />
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>

            <form
              onSubmit={submitDemo}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              noValidate
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-[#0F172A]">
                  {t.formName}
                  <input
                    required
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-medium text-[#0F172A] outline-none ring-[#E11D48]/30 focus:border-rose-300 focus:ring-2"
                    autoComplete="name"
                  />
                </label>
                <label className="block text-sm font-semibold text-[#0F172A]">
                  {t.formEmail}
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-medium text-[#0F172A] outline-none ring-[#E11D48]/30 focus:border-rose-300 focus:ring-2"
                    autoComplete="email"
                  />
                </label>
                <label className="block text-sm font-semibold text-[#0F172A] sm:col-span-2">
                  {t.formClub}
                  <input
                    required
                    value={form.club_name}
                    onChange={(e) => updateField('club_name', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-medium text-[#0F172A] outline-none ring-[#E11D48]/30 focus:border-rose-300 focus:ring-2"
                  />
                </label>
                <label className="block text-sm font-semibold text-[#0F172A]">
                  {t.formCountry}
                  <input
                    required
                    value={form.country}
                    onChange={(e) => updateField('country', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-medium text-[#0F172A] outline-none ring-[#E11D48]/30 focus:border-rose-300 focus:ring-2"
                    autoComplete="country-name"
                  />
                </label>
                <label className="block text-sm font-semibold text-[#0F172A]">
                  {t.formCourts}
                  <input
                    required
                    type="number"
                    min={0}
                    max={500}
                    value={form.courts_count}
                    onChange={(e) => updateField('courts_count', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-medium text-[#0F172A] outline-none ring-[#E11D48]/30 focus:border-rose-300 focus:ring-2"
                  />
                </label>
                <label className="block text-sm font-semibold text-[#0F172A] sm:col-span-2">
                  {t.formPhone}{' '}
                  <span className="font-normal text-slate-400">({t.formPhoneOptional})</span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-medium text-[#0F172A] outline-none ring-[#E11D48]/30 focus:border-rose-300 focus:ring-2"
                    autoComplete="tel"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={formStatus === 'sending'}
                className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-[#E11D48] px-6 py-4 text-base font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {formStatus === 'sending' ? t.formSending : t.formSubmit}
              </button>
              {formStatus === 'ok' ? (
                <p className="mt-3 text-sm font-semibold text-emerald-700">{t.formSuccess}</p>
              ) : null}
              {formStatus === 'error' ? (
                <p className="mt-3 text-sm font-semibold text-[#E11D48]">{t.formError}</p>
              ) : null}
              <p className="mt-3 text-xs text-slate-400">{t.formPrivacy}</p>
            </form>
          </div>
        </section>

        {/* PLANS */}
        <section id="planos" className="scroll-mt-24 border-b border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="text-center">
              <SectionEyebrow>{t.plansEyebrow}</SectionEyebrow>
              <h2
                className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.plansTitle}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-slate-600">{t.plansLead}</p>
              <div className="mt-7 inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                    billingCycle === 'monthly' ? 'bg-[#E11D48] text-white' : 'text-slate-500 hover:text-[#0F172A]'
                  }`}
                >
                  {t.plansMonthly}
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                    billingCycle === 'annual' ? 'bg-[#E11D48] text-white' : 'text-slate-500 hover:text-[#0F172A]'
                  }`}
                >
                  {t.plansAnnual}
                </button>
              </div>
            </div>

            <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
              {packs.map((tier) => {
                const price = billingCycle === 'monthly' ? tier.price_monthly : tier.price_annual
                const compare =
                  billingCycle === 'monthly' ? tier.compare_price_monthly : tier.compare_price_annual
                const period = billingCycle === 'monthly' ? '/mês' : '/ano'
                const popular = tier.is_popular || tier.code === 'total' || tier.code === 'full'
                return (
                  <article
                    key={tier.code}
                    className={`relative overflow-hidden rounded-3xl border bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-8 ${
                      popular ? 'border-[#E11D48]/50 ring-1 ring-[#E11D48]/20' : 'border-slate-200'
                    }`}
                  >
                    {popular ? (
                      <div className="absolute right-4 top-4 rounded-full bg-[#E11D48] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                        {t.plansRecommended}
                      </div>
                    ) : null}
                    <h3 className="text-2xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                      {tier.name}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[#E11D48]">{tier.tagline}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{tier.description}</p>
                    <div className="mt-6 flex items-end gap-2">
                      <span className="text-4xl font-black text-[#0F172A] sm:text-5xl">{formatEuro(price)}€</span>
                      <span className="mb-1 text-sm text-slate-400">{period}</span>
                    </div>
                    {compare != null && compare > price ? (
                      <p className="mt-1 text-xs text-slate-400">
                        <span className="line-through">{formatEuro(compare)}€</span>
                      </p>
                    ) : null}
                    <ul className="mt-6 space-y-3">
                      {(
                        tier.landing_features.length
                          ? tier.landing_features
                          : DEFAULT_PACKS.find((d) => d.code === tier.code)?.landing_features || []
                      ).map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <a
                      href="#demo"
                      className={`mt-8 block rounded-xl py-4 text-center text-sm font-bold transition hover:-translate-y-0.5 ${
                        popular
                          ? 'bg-[#E11D48] text-white hover:bg-[#DC2626]'
                          : 'bg-[#F8FAFC] text-[#0F172A] ring-1 ring-slate-200 hover:bg-rose-50 hover:text-[#E11D48]'
                      }`}
                    >
                      {popular ? t.plansCtaFull : t.plansCtaLight}
                    </a>
                  </article>
                )
              })}
            </div>
            <p className="mt-6 text-center text-xs text-slate-400">{t.plansVat}</p>
          </div>
        </section>

        {/* INSTALL + SUPPORT */}
        <section className="border-b border-slate-100 bg-white py-14 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-2">
            <div>
              <SectionEyebrow>{t.installEyebrow}</SectionEyebrow>
              <h2
                className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.installTitle}
              </h2>
              <p className="mt-3 text-slate-600">{t.installLead}</p>
              <ol className="mt-8 space-y-5">
                {t.installSteps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-sm font-black text-[#E11D48] ring-1 ring-rose-100">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-bold text-[#0F172A]">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <SectionEyebrow>{t.supportEyebrow}</SectionEyebrow>
              <h2
                className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.supportTitle}
              </h2>
              <p className="mt-3 text-slate-600">{t.supportLead}</p>
              <div className="mt-8 space-y-4">
                {t.supportItems.map((item) => (
                  <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h3 className="font-bold text-[#0F172A]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 border-b border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-3xl px-4">
            <SectionEyebrow>{t.faqEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.faqTitle}
            </h2>
            <p className="mt-3 text-slate-600">{t.faqLead}</p>
            <div className="mt-8 space-y-3">
              {t.faq.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-slate-200 bg-white px-5 py-4 open:shadow-sm"
                >
                  <summary className="cursor-pointer list-none text-base font-bold text-[#0F172A] marker:content-none [&::-webkit-details-marker]:hidden">
                    <span className="flex items-start justify-between gap-3">
                      {item.q}
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48] transition group-open:rotate-90" />
                    </span>
                  </summary>
                  <p className="mt-3 max-w-none text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-12 text-slate-500">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-10 flex flex-col items-start justify-between gap-8 md:flex-row">
            <div>
              <img src="/logo.png" alt="Padel1" className="mb-3 h-8 w-auto max-w-[10rem]" />
              <p className="max-w-xs text-sm leading-relaxed">{t.footerTagline}</p>
            </div>
            <div className="flex flex-col gap-8 sm:flex-row">
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">{t.footerLinks}</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="/" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
                      <ChevronRight className="h-3.5 w-3.5" /> {t.footerPlayers}
                    </a>
                  </li>
                  <li>
                    <a
                      href={clubsPath(language)}
                      className="inline-flex items-center gap-1 transition hover:text-[#E11D48]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" /> {t.navClubs}
                    </a>
                  </li>
                  <li>
                    <a
                      href={organizersPath(language)}
                      className="inline-flex items-center gap-1 transition hover:text-[#E11D48]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" /> {t.navOrganizers}
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://padel1.app/help/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition hover:text-[#E11D48]"
                    >
                      <HelpCircle className="h-3.5 w-3.5" /> {t.footerHelp}
                    </a>
                  </li>
                  <li>
                    <a
                      href={PADEL1_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition hover:text-[#E11D48]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" /> {t.footerStore}
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="mb-3 text-sm font-semibold text-[#0F172A]">{t.footerContact}</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="inline-flex items-center gap-1 transition hover:text-[#E11D48]"
                    >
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
                      <MessageCircle className="h-3.5 w-3.5" /> {WHATSAPP_LABEL}
                    </a>
                  </li>
                  <li className="inline-flex items-center gap-1 text-slate-400">
                    <Globe className="h-3.5 w-3.5" /> {languageFlags[language]} {language.toUpperCase()}
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} Padel1. {t.footerRights}
          </div>
        </div>
      </footer>
    </div>
  )
}
