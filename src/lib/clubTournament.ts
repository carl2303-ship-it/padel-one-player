import { supabase } from './supabase'
import { phonesEqual } from './phoneUtils'

export type ClubTournamentTeam = {
  team_id: string
  team_name: string
  player_count: number
  max_players: number
  captain_name: string | null
  spots_left: number
}

export async function listClubTournamentTeams(tournamentId: string): Promise<ClubTournamentTeam[]> {
  const { data, error } = await supabase.rpc('list_club_tournament_teams', {
    p_tournament_id: tournamentId,
  })
  if (error) throw error
  return ((data || []) as ClubTournamentTeam[]).map((row) => ({
    team_id: row.team_id,
    team_name: row.team_name,
    player_count: Number(row.player_count) || 0,
    max_players: Number(row.max_players) || 0,
    captain_name: row.captain_name ?? null,
    spots_left: Number(row.spots_left) || 0,
  }))
}

export type ClubTournamentMembership = {
  loggedIn: boolean
  enrolled: boolean
  teamId: string | null
  teamName: string | null
}

/** Inscrição em `players` (ou plantel já existente) e equipa actual, se houver. */
export async function fetchClubTournamentMembership(
  tournamentId: string,
  playerAccountId?: string | null,
): Promise<ClubTournamentMembership> {
  const empty: ClubTournamentMembership = {
    loggedIn: false,
    enrolled: false,
    teamId: null,
    teamName: null,
  }
  const { data: sessionData } = await supabase.auth.getSession()
  const uid = sessionData.session?.user?.id
  if (!uid) return empty

  let accountId = playerAccountId || null
  let phone: string | null = null
  if (accountId) {
    const { data: account } = await supabase
      .from('player_accounts')
      .select('id, phone_number')
      .eq('id', accountId)
      .maybeSingle()
    phone = account?.phone_number ?? null
  }
  if (!accountId) {
    const { data: account } = await supabase
      .from('player_accounts')
      .select('id, phone_number')
      .eq('user_id', uid)
      .maybeSingle()
    accountId = account?.id ?? null
    phone = account?.phone_number ?? null
  }

  const { data: playerRows } = await supabase
    .from('players')
    .select('id, player_account_id, user_id, phone_number')
    .eq('tournament_id', tournamentId)
  const enrolledInPlayers = (playerRows || []).some((row) => {
    if (accountId && row.player_account_id === accountId) return true
    if (row.user_id && row.user_id === uid) return true
    return Boolean(phone && row.phone_number && phonesEqual(row.phone_number, phone))
  })

  const { data: teams } = await supabase
    .from('club_league_teams')
    .select('id, name')
    .eq('tournament_id', tournamentId)
  const teamIds = (teams || []).map((team) => team.id)
  let teamId: string | null = null
  let teamName: string | null = null
  if (teamIds.length > 0) {
    const { data: roster } = await supabase
      .from('club_league_players')
      .select('team_id, player_account_id, phone_number')
      .in('team_id', teamIds)
    const mine = (roster || []).find((row) => {
      if (accountId && row.player_account_id === accountId) return true
      return Boolean(phone && row.phone_number && phonesEqual(row.phone_number, phone))
    })
    if (mine) {
      teamId = mine.team_id
      teamName = (teams || []).find((team) => team.id === mine.team_id)?.name ?? null
    }
  }

  return {
    loggedIn: true,
    enrolled: enrolledInPlayers || Boolean(teamId),
    teamId,
    teamName,
  }
}

export type ClubTournamentDoubleRow = {
  id: string
  tournament_id: string
  matchday_id: string
  team_id: string
  duo_order: number
  player1_id: string
  player2_id: string
  level_sum: number
  is_locked: boolean
}

export type ClubTournamentLineupStatus = {
  matchday_id: string
  team_id: string
  locked: boolean
  has_draft: boolean
  closed: boolean
  started: boolean
}

export type ClubTournamentDerbyResult = {
  complete: boolean
  home_team_id: string | null
  away_team_id: string | null
  home_name: string | null
  away_name: string | null
  home_games: number
  away_games: number
  home_sets: number
  away_sets: number
  home_points: number
  away_points: number
  winner_team_id: string | null
  reason: string | null
}

export type ClubTournamentPair = {
  player1_id: string
  player2_id: string
}

export type ClubTournamentResultRow = {
  id: string
  confrontation_id: string
  matchday_id: string
  duo_order: number
  home_set1: number | null
  away_set1: number | null
  home_set2: number | null
  away_set2: number | null
  home_stb: number | null
  away_stb: number | null
  winner_team_id: string | null
  joker_team_id: string | null
}

export type ClubTournamentJokerRow = {
  id: string
  from_matchday_id: string
  winning_team_id: string
  beneficiary_duo_order: number
  applied_matchday_id: string
}

export type ClubTournamentMatchBundle = {
  doublesNeeded: number
  doubles: ClubTournamentDoubleRow[]
  results: ClubTournamentResultRow[]
  jokers: ClubTournamentJokerRow[]
  lineupStatus: ClubTournamentLineupStatus[]
  derby: ClubTournamentDerbyResult | null
  levelByPlayerId: Record<string, number>
}

const CLUB_TOURNAMENT_ERROR_CODES = [
  'not_authenticated',
  'team_not_found',
  'matchday_not_found',
  'wrong_format',
  'not_authorized',
  'tournament_started',
  'lineup_locked',
  'matchday_closed',
  'draft_missing',
  'not_enough_players_or_courts',
  'pairs_required',
  'wrong_double_count',
  'invalid_pair',
  'player_not_on_team',
  'player_repeated_in_matchday',
  'partner_already_used',
  'results_missing',
  'matchday_tie',
  'no_next_matchday',
  'next_lineup_missing',
] as const

export type ClubTournamentErrorCode = (typeof CLUB_TOURNAMENT_ERROR_CODES)[number]

export function clubTournamentErrorCode(err: unknown): ClubTournamentErrorCode | null {
  const message =
    err && typeof err === 'object' && 'message' in err
      ? String((err as { message?: string }).message || '')
      : String(err || '')
  return CLUB_TOURNAMENT_ERROR_CODES.find((code) => message.includes(code)) ?? null
}

export function clubTournamentLevel(
  player: { id: string; fpp_points?: number | null },
  levelByPlayerId: Record<string, number>,
): number {
  if (player.id in levelByPlayerId) return levelByPlayerId[player.id]
  return Number(player.fpp_points) || 0
}

export function clubTournamentPairKey(a: string, b: string): string {
  return [a, b].sort().join(':')
}

export function clubTournamentUniquePairLimit(playerCount: number): number {
  if (playerCount < 2) return 0
  return (playerCount * (playerCount - 1)) / 2
}

/** Pares ainda livres, do nível mais próximo para o mais afastado, até ao número de duplas da jornada. */
export function suggestClubTournamentPairs(params: {
  playerIds: string[]
  needed: number
  usedPairKeys: Set<string>
  levelOf: (playerId: string) => number
}): ClubTournamentPair[] {
  const candidates: Array<ClubTournamentPair & { gap: number; sum: number }> = []
  for (let i = 0; i < params.playerIds.length; i += 1) {
    for (let j = i + 1; j < params.playerIds.length; j += 1) {
      const player1_id = params.playerIds[i]
      const player2_id = params.playerIds[j]
      if (params.usedPairKeys.has(clubTournamentPairKey(player1_id, player2_id))) continue
      const level1 = params.levelOf(player1_id)
      const level2 = params.levelOf(player2_id)
      candidates.push({
        player1_id,
        player2_id,
        gap: Math.abs(level1 - level2),
        sum: level1 + level2,
      })
    }
  }
  candidates.sort((a, b) => a.gap - b.gap || b.sum - a.sum)
  const used = new Set<string>()
  const picked: ClubTournamentPair[] = []
  for (const candidate of candidates) {
    if (picked.length >= params.needed) break
    if (used.has(candidate.player1_id) || used.has(candidate.player2_id)) continue
    used.add(candidate.player1_id)
    used.add(candidate.player2_id)
    picked.push({ player1_id: candidate.player1_id, player2_id: candidate.player2_id })
  }
  return picked
}

function parseLineupStatus(data: unknown): ClubTournamentLineupStatus[] {
  const rows = Array.isArray(data) ? data : []
  return rows.flatMap((row) => {
    if (!row || typeof row !== 'object') return []
    const item = row as Record<string, unknown>
    if (typeof item.matchday_id !== 'string' || typeof item.team_id !== 'string') return []
    return [{
      matchday_id: item.matchday_id,
      team_id: item.team_id,
      locked: Boolean(item.locked),
      has_draft: Boolean(item.has_draft),
      closed: Boolean(item.closed),
      started: Boolean(item.started),
    }]
  })
}

function parseDerby(data: unknown): ClubTournamentDerbyResult | null {
  if (!data || typeof data !== 'object') return null
  const item = data as Record<string, unknown>
  return {
    complete: Boolean(item.complete),
    home_team_id: typeof item.home_team_id === 'string' ? item.home_team_id : null,
    away_team_id: typeof item.away_team_id === 'string' ? item.away_team_id : null,
    home_name: typeof item.home_name === 'string' ? item.home_name : null,
    away_name: typeof item.away_name === 'string' ? item.away_name : null,
    home_games: Number(item.home_games) || 0,
    away_games: Number(item.away_games) || 0,
    home_sets: Number(item.home_sets) || 0,
    away_sets: Number(item.away_sets) || 0,
    home_points: Number(item.home_points) || 0,
    away_points: Number(item.away_points) || 0,
    winner_team_id: typeof item.winner_team_id === 'string' ? item.winner_team_id : null,
    reason: typeof item.reason === 'string' ? item.reason : null,
  }
}

export function clubTournamentLineupFor(
  status: ClubTournamentLineupStatus[],
  matchdayId: string | null | undefined,
  teamId: string | null | undefined,
): ClubTournamentLineupStatus | null {
  if (!matchdayId || !teamId) return null
  return status.find((row) => row.matchday_id === matchdayId && row.team_id === teamId) || null
}

export function clubTournamentMatchdayClosed(
  status: ClubTournamentLineupStatus[],
  matchdayId: string | null | undefined,
): boolean {
  if (!matchdayId) return false
  return status.some((row) => row.matchday_id === matchdayId && row.closed)
}

export function clubTournamentMatchdayStarted(
  status: ClubTournamentLineupStatus[],
  matchdayId: string | null | undefined,
): boolean {
  if (!matchdayId) return false
  return status.some((row) => row.matchday_id === matchdayId && row.started)
}

/** A hora da jornada já passou, ou o resultado já foi lançado. */
export function clubTournamentDoublesFrozen(params: {
  scheduledTime?: string | null
  confrontationStatus?: string | null
  started?: boolean
  nowMs?: number
}): boolean {
  if (params.started) return true
  if (params.confrontationStatus === 'completed') return true
  if (!params.scheduledTime) return false
  const start = new Date(params.scheduledTime).getTime()
  if (Number.isNaN(start)) return false
  return (params.nowMs ?? Date.now()) >= start
}

export async function fetchClubTournamentMatchBundle(
  tournamentId: string,
  roster: { id: string; player_account_id: string | null; fpp_points: number }[],
): Promise<ClubTournamentMatchBundle> {
  const [neededRes, statusRes, derbyRes, doublesRes, resultsRes, jokersRes] = await Promise.all([
    supabase.rpc('club_tournament_doubles_needed', { p_tournament_id: tournamentId }),
    supabase.rpc('club_tournament_lineup_status', { p_tournament_id: tournamentId }),
    supabase.rpc('club_tournament_derby_result', { p_tournament_id: tournamentId }),
    supabase.from('club_tournament_doubles').select('*').eq('tournament_id', tournamentId),
    supabase.from('club_tournament_results').select('*').eq('tournament_id', tournamentId),
    supabase.from('club_tournament_jokers').select('*').eq('tournament_id', tournamentId),
  ])
  if (neededRes.error) throw neededRes.error
  if (statusRes.error) throw statusRes.error
  if (derbyRes.error) throw derbyRes.error
  if (doublesRes.error) throw doublesRes.error
  if (resultsRes.error) throw resultsRes.error
  if (jokersRes.error) throw jokersRes.error

  const accountIds = [...new Set(roster.map((p) => p.player_account_id).filter(Boolean))] as string[]
  const levelByAccount = new Map<string, number>()
  if (accountIds.length > 0) {
    const { data: accounts } = await supabase.from('player_accounts').select('id, level').in('id', accountIds)
    for (const account of accounts || []) {
      if (account.level != null && account.level !== '') levelByAccount.set(account.id, Number(account.level))
    }
  }

  const levelByPlayerId: Record<string, number> = {}
  for (const player of roster) {
    const accountLevel = player.player_account_id ? levelByAccount.get(player.player_account_id) : undefined
    levelByPlayerId[player.id] = accountLevel ?? (Number(player.fpp_points) || 0)
  }

  return {
    doublesNeeded: Number(neededRes.data) || 0,
    doubles: ((doublesRes.data || []) as ClubTournamentDoubleRow[]).map((row) => ({
      ...row,
      is_locked: Boolean(row.is_locked),
    })),
    results: (resultsRes.data || []) as ClubTournamentResultRow[],
    jokers: (jokersRes.data || []) as ClubTournamentJokerRow[],
    lineupStatus: parseLineupStatus(statusRes.data),
    derby: parseDerby(derbyRes.data),
    levelByPlayerId,
  }
}

export async function fetchClubTournamentTeamDoubles(
  matchdayId: string,
  teamId: string,
): Promise<ClubTournamentDoubleRow[]> {
  const { data, error } = await supabase
    .from('club_tournament_doubles')
    .select('*')
    .eq('matchday_id', matchdayId)
    .eq('team_id', teamId)
    .order('duo_order')
  if (error) throw error
  return ((data || []) as ClubTournamentDoubleRow[]).map((row) => ({
    ...row,
    is_locked: Boolean(row.is_locked),
  }))
}

export async function saveClubTournamentDoublesDraft(
  matchdayId: string,
  teamId: string,
  pairs: { player1_id: string; player2_id: string }[],
): Promise<number> {
  const { data, error } = await supabase.rpc('save_club_tournament_doubles_draft', {
    p_matchday_id: matchdayId,
    p_team_id: teamId,
    p_pairs: pairs,
  })
  if (error) throw error
  return Number(data) || 0
}

export async function submitClubTournamentDoubles(
  matchdayId: string,
  teamId: string,
  pairs: { player1_id: string; player2_id: string }[],
): Promise<number> {
  const { data, error } = await supabase.rpc('submit_club_tournament_doubles', {
    p_matchday_id: matchdayId,
    p_team_id: teamId,
    p_pairs: pairs,
  })
  if (error) throw error
  return Number(data) || 0
}

export async function assignClubTournamentJoker(fromMatchdayId: string, duoOrder: number): Promise<void> {
  const { error } = await supabase.rpc('assign_club_tournament_joker', {
    p_from_matchday_id: fromMatchdayId,
    p_duo_order: duoOrder,
  })
  if (error) throw error
}

export function formatClubTournamentScore(result: ClubTournamentResultRow): string {
  const parts: string[] = []
  if (result.home_set1 != null && result.away_set1 != null) {
    parts.push(`${result.home_set1}-${result.away_set1}`)
  }
  if (result.home_set2 != null && result.away_set2 != null) {
    parts.push(`${result.home_set2}-${result.away_set2}`)
  }
  if (result.home_stb != null && result.away_stb != null) {
    parts.push(`STB ${result.home_stb}-${result.away_stb}`)
  }
  return parts.join(' · ') || '—'
}

