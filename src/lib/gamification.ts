import { supabase } from './supabase'

export type BadgeId = 'full_month' | 'unbeaten_streak' | string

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

const REMOVED_BADGE_IDS = new Set(['target_bounty', 'bounty_hunter'])

export function isBadgeActive(b: { expires_at?: string | null; badge_id?: string }): boolean {
  if (b.badge_id && REMOVED_BADGE_IDS.has(b.badge_id)) return false
  if (!b.expires_at) return true
  return new Date(b.expires_at).getTime() > Date.now()
}

export async function fetchBadgeCatalog(): Promise<BadgeDef[]> {
  const { data, error } = await supabase
    .from('badges')
    .select('id, name_pt, name_en, icon, description')
    .order('id')
  if (error || !data) return []
  const list = (data as BadgeDef[]).filter((b) => !REMOVED_BADGE_IDS.has(b.id))
  list.forEach((b) => badgeCache.set(b.id, b))
  return list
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
  return (data as any[]).filter((row) => !REMOVED_BADGE_IDS.has(row.badge_id)).map((row) => ({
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
  const preferred = ['unbeaten_streak', 'full_month']
  const icons: string[] = []
  for (const id of preferred) {
    const b = badges.find((x) => x.badge_id === id)
    if (b) icons.push(b.badge?.icon || (id === 'unbeaten_streak' ? '🔥' : '📅'))
  }
  return icons.join('')
}

export function invalidateBadgeCache(playerAccountId?: string) {
  if (playerAccountId) activeBadgesByPlayer.delete(playerAccountId)
  else activeBadgesByPlayer.clear()
}
