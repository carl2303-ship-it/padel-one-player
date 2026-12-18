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
  firstStart: string | null
  doubles: ClubTournamentDoubleRow[]
  results: ClubTournamentResultRow[]
  jokers: ClubTournamentJokerRow[]
  levelByPlayerId: Record<string, number>
}

const CLUB_TOURNAMENT_ERROR_CODES = [
  'not_authenticated',
  'team_not_found',
  'matchday_not_found',
  'wrong_format',
  'not_authorized',
  'tournament_started',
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

export async function fetchClubTournamentMatchBundle(
  tournamentId: string,
  roster: { id: string; player_account_id: string | null; fpp_points: number }[],
): Promise<ClubTournamentMatchBundle> {
  const [neededRes, startRes, doublesRes, resultsRes, jokersRes] = await Promise.all([
    supabase.rpc('club_tournament_doubles_needed', { p_tournament_id: tournamentId }),
    supabase.rpc('club_tournament_first_start', { p_tournament_id: tournamentId }),
    supabase.from('club_tournament_doubles').select('*').eq('tournament_id', tournamentId),
    supabase.from('club_tournament_results').select('*').eq('tournament_id', tournamentId),
    supabase.from('club_tournament_jokers').select('*').eq('tournament_id', tournamentId),
  ])
  if (neededRes.error) throw neededRes.error
  if (startRes.error) throw startRes.error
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
    firstStart: (startRes.data as string | null) || null,
    doubles: (doublesRes.data || []) as ClubTournamentDoubleRow[],
    results: (resultsRes.data || []) as ClubTournamentResultRow[],
    jokers: (jokersRes.data || []) as ClubTournamentJokerRow[],
    levelByPlayerId,
  }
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

