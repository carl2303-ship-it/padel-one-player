import {
  normalizePhone,
  parsePhoneWithDialCode,
  phoneLookupCandidates,
} from './phoneUtils'

const LOGIN_EMAIL_FN =
  'https://rqiwnxcexsccguruiteq.supabase.co/functions/v1/get-player-login-email'
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxaXdueGNleHNjY2d1cnVpdGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3Njc5MzcsImV4cCI6MjA3NTM0MzkzN30.Dl05zPQDtPVpmvn_Y-JokT3wDq0Oh9uF3op5xcHZpkY'

export type ResolveLoginEmailResult =
  | { ok: true; email: string; composedPhone: string; normalizedPhone: string }
  | {
      ok: false
      reason: 'not_found' | 'no_email' | 'unknown'
      message?: string
    }

/**
 * Resolve o email de Auth a partir do telemóvel (identidade),
 * via a mesma Edge Function usada no login.
 */
export async function resolveLoginEmailFromPhone(
  phone: string,
): Promise<ResolveLoginEmailResult> {
  const composedPhone = parsePhoneWithDialCode(phone)
  const normalizedPhone = normalizePhone(composedPhone) || normalizePhone(phone)
  const candidates = phoneLookupCandidates(composedPhone || phone)

  let emailData: any = null
  let response: Response | null = null
  for (const candidate of (candidates.length ? candidates : [normalizedPhone]).filter(Boolean)) {
    response = await fetch(LOGIN_EMAIL_FN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify({ phone_number: candidate }),
    })
    emailData = await response.json()
    if (response.ok && emailData?.success && emailData?.email) break
  }

  if (!response || !emailData?.success || !emailData?.email) {
    if (emailData?.error === 'Player account not found') {
      return { ok: false, reason: 'not_found' }
    }
    if (emailData?.error === 'Player account has no email') {
      return { ok: false, reason: 'no_email' }
    }
    return { ok: false, reason: 'unknown', message: emailData?.error }
  }

  return {
    ok: true,
    email: emailData.email as string,
    composedPhone: composedPhone || normalizedPhone,
    normalizedPhone: normalizedPhone || composedPhone,
  }
}
