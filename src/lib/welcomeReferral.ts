import { supabase } from './supabase'
import { getTranslations, fmt } from './translations'

const REF_STORAGE_KEY = 'padel1_referral_code'

export interface WelcomeStatus {
  welcomePackClaimed: boolean
  emailVerified: boolean
  pushOk: boolean
  referralCode: string | null
  referredByUserId: string | null
}

export interface ReferralFriend {
  friendId: string
  friendName: string
  friendAvatar: string | null
  createdAt: string
  emailVerified: boolean
  pushOk: boolean
  hasFirstMatch: boolean
  rewardPaid: boolean
  status: 'pending' | 'ready' | 'paid' | string
}

/** Persist ?ref= from URL for signup / apply after login. */
export function captureReferralFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search)
    const raw = (params.get('ref') || '').trim()
    if (!raw || raw.length < 4 || raw.length > 32) return null
    const code = raw.toUpperCase()
    localStorage.setItem(REF_STORAGE_KEY, code)
    return code
  } catch {
    return null
  }
}

export function peekStoredReferralCode(): string | null {
  try {
    const code = (localStorage.getItem(REF_STORAGE_KEY) || '').trim().toUpperCase()
    return code.length >= 4 ? code : null
  } catch {
    return null
  }
}

export function clearStoredReferralCode(): void {
  try {
    localStorage.removeItem(REF_STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

export function buildInviteWhatsAppUrl(referralCode: string, playerName?: string, template?: string): string {
  const link = `https://padel1.app/?ref=${encodeURIComponent(referralCode)}`
  const who = playerName?.trim() ? ` (${playerName.trim()})` : ''
  const text = fmt(template ?? getTranslations().invite.whatsappText, { who, link })
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

export async function fetchWelcomeStatus(playerAccountId: string): Promise<WelcomeStatus | null> {
  const { data, error } = await supabase
    .from('player_accounts')
    .select(
      'welcome_pack_claimed, email_verified, push_notifications_enabled, push_token, referral_code, referred_by_user_id',
    )
    .eq('id', playerAccountId)
    .maybeSingle()

  if (error || !data) {
    console.error('[WelcomeReferral] fetchWelcomeStatus', error)
    return null
  }

  return {
    welcomePackClaimed: !!data.welcome_pack_claimed,
    emailVerified: !!data.email_verified,
    pushOk: !!(data.push_notifications_enabled && data.push_token),
    referralCode: data.referral_code || null,
    referredByUserId: data.referred_by_user_id || null,
  }
}

export async function ensureReferralCode(playerAccountId: string): Promise<string | null> {
  const { data, error } = await supabase.rpc('ensure_player_referral_code', {
    p_player_account_id: playerAccountId,
  })
  if (error) {
    console.error('[WelcomeReferral] ensureReferralCode', error)
    return null
  }
  return (data as string) || null
}

export async function syncEmailVerified(playerAccountId?: string): Promise<{
  success: boolean
  emailVerified?: boolean
  error?: string
}> {
  const { data, error } = await supabase.rpc('sync_player_email_verified', {
    p_player_account_id: playerAccountId ?? null,
  })
  if (error) {
    console.error('[WelcomeReferral] syncEmailVerified', error)
    return { success: false, error: error.message }
  }
  const row = data as { success?: boolean; email_verified?: boolean; error?: string }
  return {
    success: !!row?.success,
    emailVerified: !!row?.email_verified,
    error: row?.error,
  }
}

export async function evaluateWelcomeAndReferral(playerAccountId?: string): Promise<{
  success: boolean
  welcome?: { success?: boolean; claimed?: boolean; points?: number; error?: string }
  referral?: { success?: boolean; paid?: boolean; points?: number; error?: string }
  error?: string
}> {
  const { data, error } = await supabase.rpc('evaluate_welcome_and_referral', {
    p_player_account_id: playerAccountId ?? null,
  })
  if (error) {
    console.error('[WelcomeReferral] evaluate', error)
    return { success: false, error: error.message }
  }
  const row = data as {
    success?: boolean
    welcome?: { success?: boolean; claimed?: boolean; points?: number; error?: string }
    referral?: { success?: boolean; paid?: boolean; points?: number; error?: string }
    error?: string
  }
  return {
    success: !!row?.success,
    welcome: row?.welcome,
    referral: row?.referral,
    error: row?.error,
  }
}

export async function applyReferralCode(
  code: string,
  playerAccountId?: string,
): Promise<{ success: boolean; error?: string; referrerName?: string }> {
  const { data, error } = await supabase.rpc('apply_referral_code', {
    p_code: code,
    p_player_account_id: playerAccountId ?? null,
  })
  if (error) {
    console.error('[WelcomeReferral] applyReferralCode', error)
    return { success: false, error: error.message }
  }
  const row = data as {
    success?: boolean
    error?: string
    referrer_name?: string
  }
  if (row?.success) clearStoredReferralCode()
  return {
    success: !!row?.success,
    error: row?.error,
    referrerName: row?.referrer_name,
  }
}

export async function listMyReferrals(): Promise<ReferralFriend[]> {
  const { data, error } = await supabase.rpc('list_my_referrals')
  if (error) {
    console.error('[WelcomeReferral] listMyReferrals', error)
    return []
  }
  return ((data as any[]) || []).map((r) => ({
    friendId: r.friend_id,
    friendName: r.friend_name || getTranslations().common.player,
    friendAvatar: r.friend_avatar || null,
    createdAt: r.created_at,
    emailVerified: !!r.email_verified,
    pushOk: !!r.push_ok,
    hasFirstMatch: !!r.has_first_match,
    rewardPaid: !!r.reward_paid,
    status: r.status || 'pending',
  }))
}

/** Resend Supabase signup confirmation to the current auth email. */
export async function resendEmailVerification(email: string): Promise<{ ok: boolean; error?: string }> {
  const trimmed = email.trim()
  if (!trimmed || !trimmed.includes('@')) {
    return { ok: false, error: 'email_invalid' }
  }
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: trimmed,
  })
  if (error) {
    console.error('[WelcomeReferral] resendEmailVerification', error)
    return { ok: false, error: error.message }
  }
  return { ok: true }
}
