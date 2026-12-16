import { supabase } from './supabase'

export type BadgeId = 'target_bounty' | 'bounty_hunter' | 'full_month' | 'unbeaten_streak' | string

export interface BadgeDef {
  id: BadgeId
  name_pt: string
  name_en: string
  icon: string
  description: string | null
}

export interface PlayerBadge {
  id: string
  badge_id: BadgeId
  awarded_at: string
  expires_at: string | null
  source_type: string | null
  source_id: string | null
  metadata: Record<string, unknown>
  badge?: BadgeDef
}

export interface BadgeEvent {
  id: string
  badge_id: BadgeId
  event_type: 'awarded' | 'expired' | 'revoked'
  source_type: string | null
  created_at: string
  badge?: BadgeDef
}

const badgeCache = new Map<string, BadgeDef>()
const activeBadgesByPlayer = new Map<string, { at: number; badges: PlayerBadge[] }>()
const CACHE_MS = 60_000

export function isBadgeActive(b: { expires_at?: string | null }): boolean {
  if (!b.expires_at) return true
  return new Date(b.expires_at).getTime() > Date.now()
}

export async function fetchBadgeCatalog(): Promise<BadgeDef[]> {
  const { data, error } = await supabase
    .from('badges')
    .select('id, name_pt, name_en, icon, description')
    .order('id')
  if (error || !data) return []
  data.forEach((b) => badgeCache.set(b.id, b as BadgeDef))
  return data as BadgeDef[]
}

export async function fetchActivePlayerBadges(playerAccountId: string): Promise<PlayerBadge[]> {
  if (!playerAccountId) return []
  const cached = activeBadgesByPlayer.get(playerAccountId)
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.badges

  const { data, error } = await supabase
    .from('player_badges')
    .select('id, badge_id, awarded_at, expires_at, source_type, source_id, metadata, badge:badges(id, name_pt, name_en, icon, description)')
    .eq('player_account_id', playerAccountId)
    .order('awarded_at', { ascending: false })

  if (error || !data) return []

  const badges = (data as any[])
    .map((row) => ({
      id: row.id,
      badge_id: row.badge_id,
      awarded_at: row.awarded_at,
      expires_at: row.expires_at,
      source_type: row.source_type,
      source_id: row.source_id,
      metadata: row.metadata || {},
      badge: Array.isArray(row.badge) ? row.badge[0] : row.badge,
    }))
    .filter((b) => isBadgeActive(b)) as PlayerBadge[]

  activeBadgesByPlayer.set(playerAccountId, { at: Date.now(), badges })
  return badges
}

/** Batch active badges for many players — used on game cards. */
export async function fetchActiveBadgesForPlayers(
  playerAccountIds: string[],
): Promise<Map<string, PlayerBadge[]>> {
  const map = new Map<string, PlayerBadge[]>()
  const ids = [...new Set(playerAccountIds.filter(Boolean))]
  if (ids.length === 0) return map

  const missing: string[] = []
  for (const id of ids) {
    const cached = activeBadgesByPlayer.get(id)
    if (cached && Date.now() - cached.at < CACHE_MS) {
      map.set(id, cached.badges)
    } else {
      missing.push(id)
    }
  }

  if (missing.length === 0) return map

  const { data, error } = await supabase
    .from('player_badges')
    .select('id, player_account_id, badge_id, awarded_at, expires_at, source_type, source_id, metadata, badge:badges(id, name_pt, name_en, icon, description)')
    .in('player_account_id', missing)
    .order('awarded_at', { ascending: false })

  if (error || !data) return map

  const byPlayer = new Map<string, PlayerBadge[]>()
  for (const row of data as any[]) {
    const pb: PlayerBadge = {
      id: row.id,
      badge_id: row.badge_id,
      awarded_at: row.awarded_at,
      expires_at: row.expires_at,
      source_type: row.source_type,
      source_id: row.source_id,
      metadata: row.metadata || {},
      badge: Array.isArray(row.badge) ? row.badge[0] : row.badge,
    }
    if (!isBadgeActive(pb)) continue
    const list = byPlayer.get(row.player_account_id) || []
    list.push(pb)
    byPlayer.set(row.player_account_id, list)
  }

  for (const id of missing) {
    const list = byPlayer.get(id) || []
    activeBadgesByPlayer.set(id, { at: Date.now(), badges: list })
    map.set(id, list)
  }

  return map
}

export async function fetchBadgeHistory(playerAccountId: string, limit = 30): Promise<BadgeEvent[]> {
  const { data, error } = await supabase
    .from('player_badge_events')
    .select('id, badge_id, event_type, source_type, created_at, badge:badges(id, name_pt, name_en, icon, description)')
    .eq('player_account_id', playerAccountId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error || !data) return []
  return (data as any[]).map((row) => ({
    id: row.id,
    badge_id: row.badge_id,
    event_type: row.event_type,
    source_type: row.source_type,
    created_at: row.created_at,
    badge: Array.isArray(row.badge) ? row.badge[0] : row.badge,
  }))
}

export async function placeHonorBet(
  gameId: string,
  playerAccountId: string,
  enable: boolean,
): Promise<{ success: boolean; error?: string; amount?: number }> {
  const { data, error } = await supabase.rpc('place_honor_bet', {
    p_game_id: gameId,
    p_player_account_id: playerAccountId,
    p_enable: enable,
  })
  if (error) return { success: false, error: error.message }
  const result = data as any
  if (!result?.success) return { success: false, error: result?.error || 'Erro na aposta de honra' }
  return { success: true, amount: result.amount }
}

export interface BountyTarget {
  badgeId: string
  playerAccountId: string
  name: string
  avatarUrl: string | null
  level: number | null
  category: string | null
  tournamentName: string | null
  awardedAt: string
  expiresAt: string | null
}

/** Jogadores com o badge Alvo (target_bounty) activo — campeões do último torneio por categoria. */
export async function fetchBountyTargets(): Promise<BountyTarget[]> {
  const { data, error } = await supabase
    .from('player_badges')
    .select('id, player_account_id, awarded_at, expires_at, metadata, player:player_accounts(id, name, avatar_url, level)')
    .eq('badge_id', 'target_bounty')
    .order('awarded_at', { ascending: false })
    .limit(200)

  if (error || !data) return []

  const rows = (data as any[]).filter((row) => isBadgeActive(row))
  const tournamentIds = [
    ...new Set(
      rows
        .map((r) => (r.metadata as any)?.tournament_id as string | undefined)
        .filter((id): id is string => !!id),
    ),
  ]
  const tournamentNames = new Map<string, string>()
  if (tournamentIds.length > 0) {
    const { data: tournaments } = await supabase
      .from('tournaments')
      .select('id, name')
      .in('id', tournamentIds)
    ;(tournaments || []).forEach((t: any) => tournamentNames.set(t.id, t.name))
  }

  const seen = new Set<string>()
  const targets: BountyTarget[] = []
  for (const row of rows) {
    if (seen.has(row.player_account_id)) continue
    seen.add(row.player_account_id)
    const player = Array.isArray(row.player) ? row.player[0] : row.player
    const meta = (row.metadata || {}) as Record<string, any>
    const category = typeof meta.category === 'string' && meta.category !== 'unknown' ? meta.category : null
    targets.push({
      badgeId: 'target_bounty',
      playerAccountId: row.player_account_id,
      name: player?.name || 'Jogador',
      avatarUrl: player?.avatar_url || null,
      level: typeof player?.level === 'number' ? player.level : null,
      category,
      tournamentName: meta.tournament_id ? tournamentNames.get(meta.tournament_id) || null : null,
      awardedAt: row.awarded_at,
      expiresAt: row.expires_at,
    })
  }
  return targets
}

export interface CreditCutoffInfo {
  mode: 'fixed' | 'calendar_month' | 'none'
  from: Date | null
}

export async function fetchCreditCutoff(): Promise<CreditCutoffInfo> {
  const { data } = await supabase
    .from('gamification_config')
    .select('value')
    .eq('key', 'credit_cutoff')
    .maybeSingle()
  const v = (data?.value || {}) as { mode?: string; from?: string }
  if (v.mode === 'calendar_month') {
    const now = new Date()
    return { mode: 'calendar_month', from: new Date(now.getFullYear(), now.getMonth(), 1) }
  }
  if (v.mode === 'fixed' && v.from) {
    const from = new Date(v.from)
    if (!Number.isNaN(from.getTime())) return { mode: 'fixed', from }
  }
  return { mode: 'none', from: null }
}

export function badgeIconsFor(badges: PlayerBadge[]): string {
  const preferred = ['target_bounty', 'bounty_hunter', 'unbeaten_streak', 'full_month']
  const icons: string[] = []
  for (const id of preferred) {
    const b = badges.find((x) => x.badge_id === id)
    if (b) icons.push(b.badge?.icon || (id === 'target_bounty' ? '🎯' : id === 'bounty_hunter' ? '🏹' : id === 'unbeaten_streak' ? '🔥' : '📅'))
  }
  return icons.join('')
}

export function invalidateBadgeCache(playerAccountId?: string) {
  if (playerAccountId) activeBadgesByPlayer.delete(playerAccountId)
  else activeBadgesByPlayer.clear()
}
