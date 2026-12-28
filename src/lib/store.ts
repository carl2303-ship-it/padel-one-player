/** Canonical Padel1 Store (gear / official products). Coexists with in-app Marketplace. */
export const PADEL1_STORE_URL = 'https://store.padel1.app/'

const ORGANIZERS_LOCALES = new Set(['pt', 'en', 'es', 'fr'])
const CLUBS_LOCALES = ORGANIZERS_LOCALES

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

/**
 * Landing B2B Clubes:
 * - PT canónico: `/clubes`
 * - EN canónico: `/clubs`
 * - ES/FR: `/{locale}/clubs`
 * - Também aceita `/{locale}/clubes` e aliases.
 */
export function clubsPath(lang?: string): string {
  const locale = lang && CLUBS_LOCALES.has(lang) ? lang : 'pt'
  if (locale === 'pt') return '/clubes'
  if (locale === 'en') return '/clubs'
  return `/${locale}/clubs`
}

export function parseClubsPath(
  pathname: string
): { locale: string } | null {
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  if (p === '/clubes') return { locale: 'pt' }
  if (p === '/clubs') return { locale: 'en' }
  const m = p.match(/^\/(pt|en|es|fr)\/(clubs|clubes)$/)
  if (m) return { locale: m[1] }
  return null
}

const CLUB_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Ficha pública do clube: `/clubes/{id}`, `/clubs/{id}` ou `/{locale}/clubs/{id}`. */
export function clubDetailPath(clubId: string, lang?: string): string {
  const locale = lang && CLUBS_LOCALES.has(lang) ? lang : 'pt'
  if (locale === 'pt') return `/clubes/${clubId}`
  if (locale === 'en') return `/clubs/${clubId}`
  return `/${locale}/clubs/${clubId}`
}

export function parseClubDetailPath(
  pathname: string
): { locale: string; id: string } | null {
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  let m = p.match(/^\/clubes\/([^/]+)$/)
  if (m && CLUB_ID_RE.test(m[1])) return { locale: 'pt', id: m[1] }
  m = p.match(/^\/clubs\/([^/]+)$/)
  if (m && CLUB_ID_RE.test(m[1])) return { locale: 'en', id: m[1] }
  m = p.match(/^\/(pt|en|es|fr)\/(clubs|clubes)\/([^/]+)$/)
  if (m && CLUB_ID_RE.test(m[3])) return { locale: m[1], id: m[3] }
  return null
}

const BLOG_LOCALES = ORGANIZERS_LOCALES

/**
 * Blog público padel1.app:
 * - índice: `/blog` ou `/{locale}/blog`
 * - artigo: `/blog/{slug}` ou `/{locale}/blog/{slug}`
 */
export function blogPath(lang?: string, slug?: string): string {
  const locale = lang && BLOG_LOCALES.has(lang) ? lang : 'pt'
  const base = locale === 'pt' ? '/blog' : `/${locale}/blog`
  if (!slug) return base
  return `${base}/${encodeURIComponent(slug)}`
}

export function parseBlogPath(
  pathname: string
): { locale: string; slug: string | null } | null {
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  if (p === '/blog') return { locale: 'pt', slug: null }
  let m = p.match(/^\/blog\/([^/]+)$/)
  if (m) return { locale: 'pt', slug: decodeURIComponent(m[1]) }
  m = p.match(/^\/(pt|en|es|fr)\/blog$/)
  if (m) return { locale: m[1], slug: null }
  m = p.match(/^\/(pt|en|es|fr)\/blog\/([^/]+)$/)
  if (m) return { locale: m[1], slug: decodeURIComponent(m[2]) }
  return null
}
