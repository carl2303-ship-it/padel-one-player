import { supabase } from './supabase'
import {
  fetchTournamentEnrolledCounts,
  getTournamentRegistrationUrl,
  parseClubIds,
} from './clubAndTournaments'
import { isClubTournamentFormat } from './clubCompetition'
import { listClubTournamentTeams, type ClubTournamentTeam } from './clubTournament'

export type PlatformStats = {
  players: number
  tournaments: number
  clubs: number
}

export type PublicTournamentCategory = {
  id: string
  name: string
  max_teams: number | null
  registration_fee: number | null
  member_price: number | null
  non_member_price: number | null
  min_level: number | null
  max_level: number | null
  enrolled: number
}

export type PublicTournamentSummary = {
  id: string
  name: string
  start_date: string
  end_date: string
  status: string
  image_url: string | null
  description_plain: string | null
  club_name: string | null
  club_city: string | null
  club_ids: string[]
  clubs: { id: string; name: string }[]
  venue_address: string | null
  member_price: number | null
  non_member_price: number | null
  registration_fee: number | null
  enrolled_count: number
  categories_preview: string[]
  format?: string | null
}

export type PublicTournamentDetail = PublicTournamentSummary & {
  description_html: string | null
  poster_includes: string | null
  registration_deadline: string | null
  gender: string | null
  format: string | null
  categories: PublicTournamentCategory[]
  registration_url: string
  is_full: boolean
  club_max_players_per_team?: number | null
  club_teams?: ClubTournamentTeam[]
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isTournamentUuid(value: string): boolean {
  return UUID_RE.test(value)
}

export function parseTournamentPath(pathname: string): { list: true } | { id: string } | null {
  const p = (pathname || '/').replace(/\/+$/, '') || '/'
  if (p === '/torneios' || p === '/tournaments') return { list: true }
  const m = p.match(/^\/(?:torneios|tournaments)\/([^/]+)$/)
  if (!m) return null
  const id = decodeURIComponent(m[1])
  if (!isTournamentUuid(id)) return null
  return { id }
}

export function tournamentPath(id: string): string {
  return `/torneios/${id}`
}

export function stripHtml(html: string | null | undefined): string | null {
  if (!html) return null
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
  return text || null
}

function num(v: unknown): number | null {
  if (v == null || v === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : null
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export async function fetchPlatformStats(): Promise<PlatformStats> {
  const [players, tournaments, clubs] = await Promise.all([
    supabase.from('player_accounts').select('id', { count: 'exact', head: true }),
    supabase.from('tournaments').select('id', { count: 'exact', head: true }),
    supabase.from('clubs').select('id', { count: 'exact', head: true }).eq('is_active', true),
  ])
  return {
    players: players.count ?? 0,
    tournaments: tournaments.count ?? 0,
    clubs: clubs.count ?? 0,
  }
}

async function loadClubLabels(rows: Array<{ club_id?: string | null; club_ids?: unknown; venue_address?: string | null }>) {
  const ids = new Set<string>()
  for (const row of rows) {
    for (const id of parseClubIds(row.club_ids, row.club_id)) ids.add(id)
  }
  if (ids.size === 0) return new Map<string, { id: string; name: string; city: string | null; address: string | null }>()
  const { data } = await supabase
    .from('clubs')
    .select('id, name, city, address')
    .in('id', Array.from(ids))
  const map = new Map<string, { id: string; name: string; city: string | null; address: string | null }>()
  for (const c of data || []) {
    map.set(c.id, { id: c.id, name: c.name, city: c.city ?? null, address: c.address ?? null })
  }
  return map
}

function hostFromClubs(
  row: { club_id?: string | null; club_ids?: unknown; venue_address?: string | null },
  clubs: Map<string, { id: string; name: string; city: string | null; address: string | null }>,
) {
  const ids = parseClubIds(row.club_ids, row.club_id)
  const listed = ids
    .map((id) => clubs.get(id))
    .filter((c): c is { id: string; name: string; city: string | null; address: string | null } => Boolean(c?.name))
    .map((c) => ({ id: c.id, name: c.name }))
  const names = listed.map((c) => c.name)
  const first = ids[0] ? clubs.get(ids[0]) : null
  return {
    club_name: names.length ? names.join(' · ') : null,
    club_city: first?.city ?? null,
    club_ids: listed.map((c) => c.id),
    clubs: listed,
    venue_address: row.venue_address || first?.address || null,
  }
}

export async function fetchPublicUpcomingTournaments(limit = 12): Promise<PublicTournamentSummary[]> {
  const { data, error } = await supabase
    .from('tournaments')
    .select(
      'id, name, start_date, end_date, status, image_url, description, club_id, club_ids, venue_address, member_price, non_member_price, registration_fee, visibility, format',
    )
    .eq('allow_public_registration', true)
    .gte('end_date', todayIso())
    .in('status', ['draft', 'active', 'in_progress'])
    .order('start_date', { ascending: true })
    .limit(limit)

  if (error || !data?.length) return []

  const publicRows = data.filter((t) => !t.visibility || t.visibility === 'public')
  const ids = publicRows.map((t) => t.id)
  const [clubs, enrolledMap, categoriesRes] = await Promise.all([
    loadClubLabels(publicRows),
    fetchTournamentEnrolledCounts(ids),
    supabase
      .from('tournament_categories')
      .select('tournament_id, name')
      .in('tournament_id', ids)
      .order('name'),
  ])

  const catsByTournament = new Map<string, string[]>()
  for (const cat of categoriesRes.data || []) {
    const list = catsByTournament.get(cat.tournament_id) || []
    if (list.length < 4) list.push(cat.name)
    catsByTournament.set(cat.tournament_id, list)
  }

  return publicRows.map((t) => {
    const host = hostFromClubs(t, clubs)
    return {
      id: t.id,
      name: t.name,
      start_date: t.start_date,
      end_date: t.end_date,
      status: t.status,
      image_url: t.image_url ?? null,
      description_plain: stripHtml(t.description),
      club_name: host.club_name,
      club_city: host.club_city,
      club_ids: host.club_ids,
      clubs: host.clubs,
      venue_address: host.venue_address,
      member_price: num(t.member_price),
      non_member_price: num(t.non_member_price),
      registration_fee: num(t.registration_fee),
      enrolled_count: enrolledMap.get(t.id) || 0,
      categories_preview: catsByTournament.get(t.id) || [],
      format: t.format ?? null,
    }
  })
}

export async function fetchPublicTournamentDetail(tournamentId: string): Promise<PublicTournamentDetail | null> {
  const { data: t, error } = await supabase
    .from('tournaments')
    .select(
      'id, name, start_date, end_date, status, image_url, description, poster_includes, club_id, club_ids, venue_address, member_price, non_member_price, registration_fee, registration_deadline, gender, format, visibility, allow_public_registration, club_max_players_per_team',
    )
    .eq('id', tournamentId)
    .maybeSingle()

  if (error || !t || !t.allow_public_registration) return null
  if (t.visibility && t.visibility !== 'public') return null

  const [clubs, enrolledMap, categoriesRes] = await Promise.all([
    loadClubLabels([t]),
    fetchTournamentEnrolledCounts([tournamentId]),
    supabase
      .from('tournament_categories')
      .select('id, name, max_teams, registration_fee, member_price, non_member_price, min_level, max_level')
      .eq('tournament_id', tournamentId)
      .order('name'),
  ])

  const categories = categoriesRes.data || []
  const enrolledByCategory = new Map<string, number>()
  // Approximate: total enrolled shown on tournament; per-category from teams when available
  const { data: teamRows } = await supabase
    .from('teams')
    .select('id, category_id')
    .eq('tournament_id', tournamentId)
  for (const row of teamRows || []) {
    if (!row.category_id) continue
    enrolledByCategory.set(row.category_id, (enrolledByCategory.get(row.category_id) || 0) + 1)
  }

  const host = hostFromClubs(t, clubs)
  const clubTeams = isClubTournamentFormat(t.format)
    ? await listClubTournamentTeams(tournamentId).catch(() => [] as ClubTournamentTeam[])
    : []
  const totalEnrolled = enrolledMap.get(tournamentId) || 0
  const totalMax = categories.reduce((sum, c) => sum + (c.max_teams || 0), 0)
  const clubFull =
    isClubTournamentFormat(t.format) &&
    clubTeams.length > 0 &&
    clubTeams.every((team) => team.spots_left <= 0)
  const mappedCats: PublicTournamentCategory[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    max_teams: c.max_teams ?? null,
    registration_fee: num(c.registration_fee),
    member_price: num(c.member_price),
    non_member_price: num(c.non_member_price),
    min_level: num(c.min_level),
    max_level: num(c.max_level),
    enrolled: enrolledByCategory.get(c.id) || 0,
  }))

  return {
    id: t.id,
    name: t.name,
    start_date: t.start_date,
    end_date: t.end_date,
    status: t.status,
    image_url: t.image_url ?? null,
    description_plain: stripHtml(t.description),
    description_html: t.description ?? null,
    poster_includes: t.poster_includes ?? null,
    club_name: host.club_name,
    club_city: host.club_city,
    club_ids: host.club_ids,
    clubs: host.clubs,
    venue_address: host.venue_address,
    member_price: num(t.member_price),
    non_member_price: num(t.non_member_price),
    registration_fee: num(t.registration_fee),
    registration_deadline: t.registration_deadline ?? null,
    gender: t.gender ?? null,
    format: t.format ?? null,
    enrolled_count: totalEnrolled,
    categories_preview: mappedCats.map((c) => c.name),
    categories: mappedCats,
    registration_url: getTournamentRegistrationUrl(t.id),
    is_full: isClubTournamentFormat(t.format) ? clubFull : totalMax > 0 && totalEnrolled >= totalMax,
    club_max_players_per_team: t.club_max_players_per_team ?? null,
    club_teams: clubTeams,
  }
}

const DATE_LOCALES: Record<string, string> = {
  pt: 'pt-PT',
  en: 'en-GB',
  es: 'es-ES',
  fr: 'fr-FR',
}

const MEMBERS_LABEL: Record<string, string> = {
  pt: 'sócios',
  en: 'members',
  es: 'socios',
  fr: 'membres',
}

/** BCP 47 locale for tournament date formatting from app language. */
export function dateLocaleForLanguage(lang?: string): string {
  return DATE_LOCALES[lang || ''] || 'pt-PT'
}

export function formatTournamentDateRange(start: string, end: string, locale = 'pt-PT'): string {
  try {
    const s = new Date(`${start}T12:00:00`)
    const e = new Date(`${end}T12:00:00`)
    if (start === end) {
      return s.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    }
    const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()
    if (sameMonth) {
      return `${s.getDate()}–${e.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}`
    }
    return `${s.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} – ${e.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}`
  } catch {
    return start
  }
}

export function formatPricePair(
  member: number | null,
  nonMember: number | null,
  fee: number | null,
  lang = 'pt',
): string | null {
  const members = MEMBERS_LABEL[lang] || MEMBERS_LABEL.pt
  if (member != null && member > 0 && nonMember != null && nonMember > 0 && member !== nonMember) {
    return `${member.toFixed(member % 1 ? 2 : 0)}€ ${members} · ${nonMember.toFixed(nonMember % 1 ? 2 : 0)}€`
  }
  const price = (nonMember != null && nonMember > 0 ? nonMember : null)
    ?? (member != null && member > 0 ? member : null)
    ?? (fee != null && fee > 0 ? fee : null)
  if (price == null) return null
  return `${price.toFixed(price % 1 ? 2 : 0)}€`
}
