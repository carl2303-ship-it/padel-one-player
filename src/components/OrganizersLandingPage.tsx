import { useEffect, type ReactNode } from 'react'
import { Check, ChevronRight, Globe, HelpCircle, Mail, MessageCircle } from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { getOrganizersLandingCopy } from '../lib/organizersLandingI18n'
import { organizersPath, PADEL1_STORE_URL } from '../lib/store'
import { DESKTOP_SHOTS, DesktopMockup } from './landing/PhoneMockup'
import type { Language } from '../lib/translations'

const CONTACT_EMAIL = 'info@padel1.app'
const WHATSAPP_LABEL = '+351 969 365 059'
const WHATSAPP_HREF =
  'https://wa.me/351969365059?text=' +
  encodeURIComponent('Olá! Quero saber mais sobre Padel1 Tour SaaS (organizadores).')

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
}

function ContactCtas({
  whatsappLabel,
  emailLabel,
  className = '',
}: {
  whatsappLabel: string
  emailLabel: string
  className?: string
}) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
      <a
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E11D48] px-6 py-4 text-center text-base font-bold text-white shadow-lg shadow-rose-200/80 transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
      >
        <MessageCircle className="h-5 w-5" />
        {whatsappLabel}
      </a>
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center text-base font-bold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-rose-200 hover:text-[#E11D48]"
      >
        <Mail className="h-5 w-5" />
        {emailLabel}
      </a>
    </div>
  )
}

export default function OrganizersLandingPage() {
  const { language, setLanguage, languageFlags } = useI18n()
  const t = getOrganizersLandingCopy(language)

  useEffect(() => {
    document.title = t.metaTitle
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', t.metaDescription)
  }, [t.metaDescription, t.metaTitle])

  const switchLocale = (lang: Language) => {
    setLanguage(lang)
    const next = organizersPath(lang)
    if (window.location.pathname.replace(/\/+$/, '') !== next) {
      window.history.pushState({}, '', next)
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

          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            <a href="/" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navHome}
            </a>
            <a href="/clubs" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {t.navClubs}
            </a>
            <a
              href={organizersPath(language)}
              className="px-3 py-2 text-sm font-semibold text-[#E11D48] transition"
              aria-current="page"
            >
              {t.navOrganizers}
            </a>
            <a
              href={PADEL1_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]"
            >
              {t.footerStore}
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
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#E11D48] px-3 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:px-4"
            >
              WhatsApp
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
              <ContactCtas
                whatsappLabel={t.ctaWhatsApp}
                emailLabel={t.ctaEmail}
                className="mt-8"
              />
              <p className="mt-4 text-xs text-slate-400">
                {WHATSAPP_LABEL} · {CONTACT_EMAIL}
              </p>
            </div>
            <DesktopMockup
              src={DESKTOP_SHOTS.tour}
              alt={t.mockupAlt}
              caption={t.mockupCaption}
              className="max-w-xl lg:max-w-none"
            />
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
              {t.values.map((item, index) => (
                <div key={item.title} className="space-y-2">
                  <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-sm font-black text-[#E11D48] ring-1 ring-rose-100">
                    {index + 1}
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A]" style={{ fontFamily: 'var(--font-display)' }}>
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">{item.text}</p>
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

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {t.plans.map((plan) => (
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
                      {plan.price}
                    </span>
                    <span className="text-sm text-slate-500">{plan.period}</span>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{plan.yearlyNote}</p>
                  <ul className="mt-5 space-y-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
                        <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#E11D48]" aria-hidden />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <a
                      href={WHATSAPP_HREF}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center rounded-2xl px-5 py-3 text-sm font-bold transition ${
                        plan.popular
                          ? 'bg-[#E11D48] text-white hover:bg-[#DC2626]'
                          : 'border border-slate-200 text-[#0F172A] hover:border-rose-200 hover:text-[#E11D48]'
                      }`}
                    >
                      {t.ctaWhatsApp}
                    </a>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-6 text-xs text-slate-400">{t.plansNote}</p>
          </div>
        </section>

        <section className="bg-[#F8FAFC] py-14 sm:py-16">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <img src="/logo.png" alt="Padel1" className="mx-auto mb-6 h-10 w-auto" />
            <h2
              className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t.ctaTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-600">{t.ctaLead}</p>
            <ContactCtas
              whatsappLabel={t.ctaWhatsApp}
              emailLabel={t.ctaEmail}
              className="mt-8 justify-center"
            />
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
                    <a href="/clubs" className="inline-flex items-center gap-1 transition hover:text-[#E11D48]">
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
    </div>
  )
}
