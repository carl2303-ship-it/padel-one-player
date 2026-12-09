import { FormEvent, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Check, ChevronRight, Globe, HelpCircle, Mail, MessageCircle } from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { getOrganizersLandingCopy } from '../lib/organizersLandingI18n'
import {
  SAAS_PLAN_PRICES,
  createSaasTourCheckoutSession,
  slugifyOrg,
  type SaasBillingPeriod,
  type SaasPlanType,
} from '../lib/saasTourCheckout'
import { clubsPath, organizersPath, PADEL1_STORE_URL } from '../lib/store'
import { DESKTOP_SHOTS, DesktopMockup } from './landing/PhoneMockup'
import type { Language } from '../lib/translations'

const CONTACT_EMAIL = 'info@padel1.app'
const WHATSAPP_LABEL = '+351 969 365 059'
const WHATSAPP_HREF =
  'https://wa.me/351969365059?text=' +
  encodeURIComponent('Olá! Preciso de ajuda com Padel1 Tour SaaS (organizadores).')

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
}

export default function OrganizersLandingPage() {
  const { language, setLanguage, languageFlags } = useI18n()
  const t = getOrganizersLandingCopy(language)

  const [billing, setBilling] = useState<SaasBillingPeriod>('mensal')
  const [modalPlan, setModalPlan] = useState<SaasPlanType | null>(null)
  const [orgName, setOrgName] = useState('')
  const [orgSlug, setOrgSlug] = useState('')
  const [slugManual, setSlugManual] = useState(false)
  const [ownerEmail, setOwnerEmail] = useState('')
  const [checkoutLang, setCheckoutLang] = useState<string | null>(null)
  const [currency, setCurrency] = useState('EUR')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successNotice, setSuccessNotice] = useState<string | null>(null)

  const formLang = checkoutLang ?? language

  useEffect(() => {
    document.title = t.metaTitle
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', t.metaDescription)
  }, [t.metaDescription, t.metaTitle])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('subscription') !== 'success') return
    const slug = params.get('slug')
    const msg = slug
      ? t.successWithSlug.replace('{slug}', slug)
      : t.successGeneric
    const id = window.setTimeout(() => {
      setSuccessNotice(msg)
      window.history.replaceState({}, '', `${window.location.pathname}#planos`)
    }, 0)
    const clearId = window.setTimeout(() => setSuccessNotice(null), 12000)
    return () => {
      window.clearTimeout(id)
      window.clearTimeout(clearId)
    }
  }, [t.successGeneric, t.successWithSlug])

  useEffect(() => {
    if (!modalPlan) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [modalPlan])

  const planLabel = useMemo(() => {
    if (!modalPlan) return ''
    const name = t.plans.find((p) => p.id === modalPlan)?.name || modalPlan
    const tpl = billing === 'anual' ? t.planLabelYearly : t.planLabelMonthly
    return tpl.replace('{name}', name)
  }, [modalPlan, billing, t])

  const switchLocale = (lang: Language) => {
    setLanguage(lang)
    const next = organizersPath(lang)
    if (window.location.pathname.replace(/\/+$/, '') !== next) {
      window.history.pushState({}, '', next)
    }
  }

  function openCheckout(plan: SaasPlanType) {
    setModalPlan(plan)
    setError(null)
    setOrgName('')
    setOrgSlug('')
    setSlugManual(false)
    setOwnerEmail('')
    setCheckoutLang(null)
    setCurrency('EUR')
  }

  function closeCheckout() {
    setModalPlan(null)
    setBusy(false)
    setError(null)
  }

  async function submitCheckout(e: FormEvent) {
    e.preventDefault()
    if (!modalPlan) return
    const organizationName = orgName.trim()
    const organizationSlug = slugifyOrg(orgSlug.trim())
    const email = ownerEmail.trim()
    if (!organizationName || !organizationSlug || !email) {
      setError(t.errRequired)
      return
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(organizationSlug)) {
      setError(t.errSlug)
      return
    }
    setOrgSlug(organizationSlug)
    setBusy(true)
    setError(null)
    const origin = window.location.origin
    const path = organizersPath(language)
    try {
      const { url } = await createSaasTourCheckoutSession({
        planType: modalPlan,
        billingPeriod: billing,
        organizationName,
        organizationSlug,
        ownerEmail: email,
        language: formLang,
        currency,
        successUrl: `${origin}${path}?subscription=success&slug=${encodeURIComponent(organizationSlug)}`,
        cancelUrl: `${origin}${path}#planos`,
      })
      window.location.href = url
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errCheckout)
      setBusy(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-white text-[#0F172A]"
      style={{
        fontFamily: "'Manrope', system-ui, sans-serif",
        ['--font-display' as string]: "'Barlow Condensed', 'Manrope', sans-serif",
      }}
    >
      {successNotice ? (
        <div className="fixed left-1/2 top-4 z-[110] -translate-x-1/2 rounded-xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-xl">
          {successNotice}
        </div>
      ) : null}

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="/" className="flex min-w-0 items-center gap-2">
            <img
              src="/logo.png"
              alt="Padel1"
              className="h-9 w-auto max-w-[11rem] sm:h-10 sm:max-w-[13rem]"
            />
            <span className="hidden rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#E11D48] sm:inline">
              {t.navOrganizers}
            </span>
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
            <a href="/" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navHome}
            </a>
            <a href={clubsPath(language)} className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navClubs}
            </a>
            <a
              href={organizersPath(language)}
              className="px-3 py-2 text-sm font-semibold text-[#E11D48] transition"
              aria-current="page"
            >
              {t.navOrganizers}
            </a>
            <a href="#como-funciona" className="whitespace-nowrap px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navHow}
            </a>
            <a href="#modulos" className="whitespace-nowrap px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navModules}
            </a>
            <a href="#planos" className="whitespace-nowrap px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navPlans}
            </a>
            <a href="#faq" className="whitespace-nowrap px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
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
              href="#planos"
              className="whitespace-nowrap rounded-xl bg-[#E11D48] px-3 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:px-4"
            >
              {t.navPlans}
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-slate-100">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-24 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-rose-200/45 blur-3xl" />
            <div className="absolute right-0 top-24 h-72 w-72 rounded-full bg-red-100/50 blur-3xl" />
          </div>
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:pb-16 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div>
              <img
                src="/logo.png"
                alt="Padel1"
                className="mb-6 h-12 w-auto max-w-[12rem] sm:h-14"
              />
              <p className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-[#E11D48]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#E11D48]" />
                {t.heroEyebrow}
              </p>
              <h1
                className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.heroTitle}
                <span className="mt-1 block text-[#E11D48]">{t.heroTitleAccent}</span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                {t.heroLead}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#planos"
                  className="inline-flex items-center justify-center rounded-2xl bg-[#E11D48] px-6 py-4 text-center text-base font-bold text-white shadow-lg shadow-rose-200/80 transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
                >
                  {t.ctaPlans}
                </a>
                <a
                  href="#como-funciona"
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center text-base font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48]"
                >
                  {t.ctaHow}
                </a>
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-500">
                <li>{t.trustNoCommit}</li>
                <li>{t.trustCancel}</li>
                <li className="text-[#E11D48]">{t.trustFrom}</li>
              </ul>
            </div>
            <DesktopMockup
              src={DESKTOP_SHOTS.tour}
              alt={t.mockupAlt}
              caption={t.mockupCaption}
              className="max-w-xl lg:max-w-none"
            />
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-24 border-b border-slate-100 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.howEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.howTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">{t.howLead}</p>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {t.howSteps.map((step, index) => (
                <div key={step.title} className="space-y-2">
                  <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-sm font-black text-[#E11D48] ring-1 ring-rose-100">
                    {index + 1}
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.valueEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.valueTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">{t.valueLead}</p>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {t.values.map((item) => (
                <div key={item.title} className="space-y-2">
                  <h3 className="text-lg font-bold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-slate-100 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.shotsEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.shotsTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">{t.shotsLead}</p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {t.shots.map((shot) => (
                <figure key={shot.src} className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    className="aspect-[16/10] w-full object-cover object-top"
                    loading="lazy"
                  />
                  <figcaption className="px-4 py-3 text-sm font-semibold text-slate-600">
                    {shot.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="modulos" className="scroll-mt-24 border-b border-slate-100 bg-white py-14 sm:py-16">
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
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <h3 className="text-lg font-bold text-[#E11D48]" style={{ fontFamily: 'var(--font-display)' }}>
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{mod.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="formatos" className="scroll-mt-24 border-b border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.formatsEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.formatsTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">{t.formatsLead}</p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.formats.map((format) => (
                <div
                  key={format.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#E11D48]">
                    {format.tier}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                    {format.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{format.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="planos" className="scroll-mt-24 border-b border-slate-100 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <SectionEyebrow>{t.plansEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.plansTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">{t.plansLead}</p>

            <div className="mt-8 inline-flex rounded-full border border-slate-200 bg-[#F8FAFC] p-1 text-sm font-semibold">
              <button
                type="button"
                onClick={() => setBilling('mensal')}
                className={`rounded-full px-4 py-2 transition ${
                  billing === 'mensal' ? 'bg-[#E11D48] text-white' : 'text-slate-600'
                }`}
              >
                {t.billingMonthly}
              </button>
              <button
                type="button"
                onClick={() => setBilling('anual')}
                className={`rounded-full px-4 py-2 transition ${
                  billing === 'anual' ? 'bg-[#E11D48] text-white' : 'text-slate-600'
                }`}
              >
                {t.billingYearly}{' '}
                <span className={billing === 'anual' ? 'text-rose-100' : 'text-[#E11D48]'}>
                  {t.billingSave}
                </span>
              </button>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {t.plans.map((plan) => {
                const price =
                  billing === 'anual'
                    ? SAAS_PLAN_PRICES[plan.id].anual
                    : SAAS_PLAN_PRICES[plan.id].mensal
                return (
                  <article
                    key={plan.id}
                    className={`relative flex flex-col rounded-2xl border p-6 ${
                      plan.popular
                        ? 'border-[#E11D48] bg-white shadow-[0_18px_50px_-30px_rgba(225,29,72,0.55)]'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    {plan.popular ? (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#E11D48] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                        {t.popular}
                      </span>
                    ) : null}
                    <h3 className="text-2xl font-extrabold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                      {plan.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#E11D48]">
                      {plan.limit}
                    </p>
                    <p className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-[#E11D48]" style={{ fontFamily: 'var(--font-display)' }}>
                        {price}€
                      </span>
                      <span className="text-sm text-slate-500">{t.perMonth}</span>
                    </p>
                    {billing === 'anual' ? (
                      <p className="mt-2 text-xs leading-relaxed text-slate-500">{plan.yearlyNote}</p>
                    ) : (
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">&nbsp;</p>
                    )}
                    <ul className="mt-5 space-y-2.5">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#E11D48]" aria-hidden />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-6">
                      <button
                        type="button"
                        onClick={() => openCheckout(plan.id)}
                        className={`inline-flex w-full items-center justify-center rounded-2xl px-5 py-3 text-sm font-bold transition ${
                          plan.popular
                            ? 'bg-[#E11D48] text-white hover:bg-[#DC2626]'
                            : 'border border-slate-200 text-[#0F172A] hover:border-rose-200 hover:text-[#E11D48]'
                        }`}
                      >
                        {t.choosePlan}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
            <p className="mt-6 text-xs text-slate-400">{t.plansNote}</p>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 border-b border-slate-100 bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-3xl px-4">
            <SectionEyebrow>{t.faqEyebrow}</SectionEyebrow>
            <h2
              className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.faqTitle}
            </h2>
            <div className="mt-8 space-y-4">
              {t.faq.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-slate-200 bg-white px-5 py-4 open:shadow-sm"
                >
                  <summary className="cursor-pointer list-none text-base font-bold text-[#0F172A] marker:content-none [&::-webkit-details-marker]:hidden">
                    {item.q}
                  </summary>
                  <p className="mt-3 max-w-none text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <img src="/logo.png" alt="Padel1" className="mx-auto mb-6 h-10 w-auto" />
            <h2
              className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.ctaTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-600">{t.ctaLead}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="#planos"
                className="inline-flex items-center justify-center rounded-2xl bg-[#E11D48] px-6 py-4 text-base font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
              >
                {t.ctaPlans}
              </a>
              <a
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-base font-bold text-[#0F172A] transition hover:border-rose-200 hover:text-[#E11D48]"
              >
                <MessageCircle className="h-5 w-5" />
                {t.contactSupport}
              </a>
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
                    <a href={clubsPath(language)} className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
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

      {modalPlan ? (
        <div className="fixed inset-0 z-[100]">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label={t.close}
            onClick={closeCheckout}
          />
          <div className="relative flex min-h-full items-center justify-center p-4">
            <div
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
              role="dialog"
              aria-modal="true"
            >
              <div className="border-b border-slate-200 bg-gradient-to-r from-rose-50 to-white px-6 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#E11D48]">
                      {t.modalSub}
                    </p>
                    <h3 className="mt-1 text-xl font-black text-[#0F172A]">{t.modalTitle}</h3>
                    <p className="mt-1 text-sm text-slate-600">{planLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={closeCheckout}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    aria-label={t.close}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <form onSubmit={submitCheckout} className="space-y-4 p-6">
                <p className="text-sm text-slate-600">{t.modalLead}</p>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t.orgName}
                  </label>
                  <input
                    required
                    value={orgName}
                    onChange={(e) => {
                      setOrgName(e.target.value)
                      if (!slugManual) setOrgSlug(slugifyOrg(e.target.value))
                    }}
                    placeholder={t.orgNamePh}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F172A] focus:border-rose-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t.orgSlug}
                  </label>
                  <div className="flex items-stretch overflow-hidden rounded-xl border border-slate-200 focus-within:border-rose-300">
                    <span className="flex items-center whitespace-nowrap border-r border-slate-200 bg-slate-50 px-3 text-xs text-slate-400">
                      tour.padel1.app/
                    </span>
                    <input
                      required
                      value={orgSlug}
                      onChange={(e) => {
                        setSlugManual(e.target.value.trim().length > 0)
                        setOrgSlug(
                          e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                        )
                      }}
                      pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                      placeholder="madrid-padel"
                      className="flex-1 border-0 bg-white px-3 py-3 font-mono text-sm text-[#0F172A] focus:outline-none"
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{t.orgSlugHint}</p>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t.ownerEmail}
                  </label>
                  <input
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F172A] focus:border-rose-300 focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-slate-400">{t.ownerEmailHint}</p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      {t.language}
                    </label>
                    <select
                      value={formLang}
                      onChange={(e) => setCheckoutLang(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F172A]"
                    >
                      <option value="pt">Português</option>
                      <option value="es">Español</option>
                      <option value="en">English</option>
                      <option value="fr">Français</option>
                      <option value="de">Deutsch</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      {t.currency}
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F172A]"
                    >
                      <option value="EUR">EUR (€)</option>
                      <option value="USD">USD ($)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="CHF">CHF (Fr.)</option>
                    </select>
                  </div>
                </div>
                {error ? (
                  <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {error}
                  </p>
                ) : null}
                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={closeCheckout}
                    className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex-1 rounded-2xl bg-[#E11D48] px-4 py-3 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {busy ? t.redirecting : t.continuePay}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
