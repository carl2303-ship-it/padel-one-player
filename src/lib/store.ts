/** Canonical Padel1 Store (gear / official products). Coexists with in-app Marketplace. */
export const PADEL1_STORE_URL = 'https://store.padel1.app/'

const ORGANIZERS_LOCALES = new Set(['pt', 'en', 'es', 'fr'])

/** Path i18n da landing Organizadores / Tour SaaS em padel1.app. */
export function organizersPath(lang?: string): string {
  const locale = lang && ORGANIZERS_LOCALES.has(lang) ? lang : 'pt'
  return `/${locale}/organizers`
}

/** Canonical organizers landing on padel1.app (not store). */
export const PADEL1_ORGANIZERS_URL = 'https://padel1.app/pt/organizers'

export function parseOrganizersPath(
  pathname: string
): { locale: string } | null {
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  const m = p.match(/^\/(pt|en|es|fr)\/organizers$/)
  if (m) return { locale: m[1] }
  if (p === '/organizers') return { locale: '' }
  return null
}
