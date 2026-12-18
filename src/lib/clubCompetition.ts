/** Liga de Clubes e Torneio Clubes partilham o motor club_league_*. */
export function isClubCompetitionFormat(format?: string | null): boolean {
  return format === 'club_league' || format === 'club_tournament'
}

export function isClubTournamentFormat(format?: string | null): boolean {
  return format === 'club_tournament'
}
