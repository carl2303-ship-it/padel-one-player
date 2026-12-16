import { supabase } from './supabase'

export type EmailVerificationError =
  | 'email_invalid'
  | 'email_in_use'
  | 'rate_limited'
  | 'send_failed'
  | 'email_service_unavailable'
  | 'unauthorized'
  | 'unknown'

const BLOCKED_DOMAINS = new Set([
  'temp.player.com',
  'example.com',
  'example.org',
  'test.com',
  'localhost',
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'padel1.temp',
  'invalid.local',
  'boostpadel.app',
])

/** Mesma regra que `is_real_player_email` na BD. */
export function isRealEmail(email: string | null | undefined): boolean {
  const v = (email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return false
  const [local, domain] = v.split('@')
  if (BLOCKED_DOMAINS.has(domain)) return false
  if (domain.startsWith('temp.') || domain.endsWith('.test') || domain.endsWith('.invalid')) return false
  if (/^\+?[0-9]{8,15}$/.test(local)) return false
  return true
}

export async function requestEmailVerification(
  email: string,
  lang: string,
): Promise<{ ok: boolean; verified?: boolean; error?: EmailVerificationError }> {
  const { data, error } = await supabase.functions.invoke('verify-player-email', {
    body: { email: email.trim().toLowerCase(), lang },
  })

  if (error) {
    let code: string | undefined
    try {
      const ctx = (error as { context?: Response }).context
      const body = ctx ? await ctx.json() : null
      code = body?.error
    } catch {
      code = undefined
    }
    const known: EmailVerificationError[] = [
      'email_invalid',
      'email_in_use',
      'rate_limited',
      'send_failed',
      'email_service_unavailable',
      'unauthorized',
    ]
    console.error('[EmailVerification] invoke error', error)
    return { ok: false, error: known.find((k) => k === code) ?? 'unknown' }
  }

  const row = data as { success?: boolean; verified?: boolean; error?: string } | null
  if (!row?.success) return { ok: false, error: 'unknown' }
  return { ok: true, verified: !!row.verified }
}

/** Verdade estrita: só true se o jogador clicou no link enviado (não confundir com `email_verified`). */
export async function fetchEmailLinkVerified(playerAccountId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('player_accounts')
    .select('email_link_verified_at')
    .eq('id', playerAccountId)
    .maybeSingle()
  if (error) {
    console.error('[EmailVerification] fetchEmailLinkVerified', error)
    return false
  }
  return !!(data as { email_link_verified_at?: string | null } | null)?.email_link_verified_at
}
