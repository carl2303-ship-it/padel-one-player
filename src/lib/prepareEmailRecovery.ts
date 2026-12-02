import {
  normalizePhone,
  parsePhoneWithDialCode,
  phoneLookupCandidates,
} from './phoneUtils'

const PREPARE_FN =
  'https://rqiwnxcexsccguruiteq.supabase.co/functions/v1/prepare-player-email-recovery'
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxaXdueGNleHNjY2d1cnVpdGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3Njc5MzcsImV4cCI6MjA3NTM0MzkzN30.Dl05zPQDtPVpmvn_Y-JokT3wDq0Oh9uF3op5xcHZpkY'

export type PrepareEmailRecoveryResult =
  | { ok: true; email: string }
  | {
      ok: false
      reason: 'not_found' | 'invalid_phone' | 'invalid_email' | 'email_in_use' | 'unknown'
      message?: string
    }

/**
 * Encontra a conta pelo telemóvel, actualiza o email Auth/player_accounts
 * para o email indicado, e devolve esse email para resetPasswordForEmail.
 */
export async function prepareEmailRecovery(
  phone: string,
  email: string,
): Promise<PrepareEmailRecoveryResult> {
  const composedPhone = parsePhoneWithDialCode(phone)
  const normalizedPhone = normalizePhone(composedPhone) || normalizePhone(phone)
  const candidates = phoneLookupCandidates(composedPhone || phone)
  const trimmedEmail = email.trim().toLowerCase()

  let data: any = null
  let response: Response | null = null
  for (const candidate of (candidates.length ? candidates : [normalizedPhone]).filter(Boolean)) {
    response = await fetch(PREPARE_FN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify({ phone_number: candidate, email: trimmedEmail }),
    })
    data = await response.json().catch(() => ({}))
    if (response.ok && data?.success && data?.email) break
    if (response.status === 404 || response.status === 409 || response.status === 400) break
  }

  if (!response || !data?.success || !data?.email) {
    if (data?.error === 'Player account not found') {
      return { ok: false, reason: 'not_found' }
    }
    if (data?.error === 'Invalid phone number') {
      return { ok: false, reason: 'invalid_phone' }
    }
    if (data?.error === 'Invalid email') {
      return { ok: false, reason: 'invalid_email' }
    }
    if (
      data?.error === 'Email already in use' ||
      String(data?.details || data?.error || '')
        .toLowerCase()
        .includes('already')
    ) {
      return { ok: false, reason: 'email_in_use', message: data?.details || data?.error }
    }
    return { ok: false, reason: 'unknown', message: data?.details || data?.error }
  }

  return { ok: true, email: String(data.email) }
}
