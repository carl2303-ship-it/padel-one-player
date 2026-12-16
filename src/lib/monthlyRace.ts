import { supabase } from './supabase'

export interface MonthlyRaceRow {
  player_account_id: string
  name: string | null
  avatar_url: string | null
  points: number
  games: number
  email_verified: boolean
  push_ok: boolean
  eligible: boolean
  rank: number | null
  eligible_rank: number | null
  games_missing?: number
  is_me?: boolean
}

export interface MonthlyRacePrize {
  rank: number
  emoji: string | null
  label_pt: string | null
  label_en: string | null
  label_es: string | null
  label_fr: string | null
}

export interface MonthlyRace {
  monthStart: string
  monthEnd: string
  minGames: number
  topN: number
  participants: number
  top: MonthlyRaceRow[]
  my: MonthlyRaceRow | null
  prizes: MonthlyRacePrize[]
}

export async function fetchMonthlyRace(): Promise<MonthlyRace | null> {
  const { data, error } = await supabase.rpc('monthly_rewards_race', { p_month: null })
  if (error) {
    console.error('[MonthlyRace] rpc error:', error)
    return null
  }
  const r = data as {
    success?: boolean
    month_start: string
    month_end: string
    min_games: number
    top_n: number
    participants: number
    top: MonthlyRaceRow[] | null
    my: MonthlyRaceRow | null
    prizes: MonthlyRacePrize[] | null
  } | null
  if (!r?.success) return null
  return {
    monthStart: r.month_start,
    monthEnd: r.month_end,
    minGames: r.min_games,
    topN: r.top_n,
    participants: r.participants,
    top: r.top ?? [],
    my: r.my ?? null,
    prizes: r.prizes ?? [],
  }
}
