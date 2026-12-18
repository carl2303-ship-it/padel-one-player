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

export async function registerClubTournamentPlayer(
  tournamentId: string,
  teamId: string,
): Promise<void> {
  const { error } = await supabase.rpc('register_club_tournament_player', {
    p_tournament_id: tournamentId,
    p_team_id: teamId,
  })
  if (error) throw error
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

export function clubTournamentTeamError(
  raw: string,
  teams: ClubTournamentTeam[],
  chosenName: string,
  copy: {
    alreadyOnTeam: string
    teamFullChooseOther: string
    bothTeamsFull: string
    registrationClosed: string
    needAccount: string
    needLogin: string
    notEnrolled: string
    teamNotFound: string
  },
): string {
  if (raw.includes('already_registered')) return copy.alreadyOnTeam
  if (raw.includes('team_full')) {
    const other = teams.find((team) => team.team_name !== chosenName && team.spots_left > 0)
    if (other) {
      return copy.teamFullChooseOther
        .replace('{team}', chosenName)
        .replace('{other}', other.team_name)
    }
    return copy.bothTeamsFull
  }
  if (raw.includes('registration_closed')) return copy.registrationClosed
  if (raw.includes('need_account')) return copy.needAccount
  if (raw.includes('not_authenticated')) return copy.needLogin
  if (raw.includes('not_enrolled')) return copy.notEnrolled
  if (raw.includes('team_not_found') || raw.includes('wrong_format')) return copy.teamNotFound
  return raw
}

