import {
  normalizePhone,
  parsePhoneWithDialCode,
  phoneLookupCandidates,
} from './phoneUtils'

const PREPARE_FN =
  'https://rqiwnxcexsccguruiteq.supabase.co/functions/v1/prepare-player-phone-recovery'
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxaXdueGNleHNjY2d1cnVpdGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3Njc5MzcsImV4cCI6MjA3NTM0MzkzN30.Dl05zPQDtPVpmvn_Y-JokT3wDq0Oh9uF3op5xcHZpkY'

export type PreparePhoneRecoveryResult =
  | { ok: true; phone: string }
  | {
      ok: false
      reason: 'not_found' | 'invalid' | 'unknown'
      message?: string
    }

/**
 * Garante que o telemóvel da conta está ligado ao Auth user (E.164),
 * para o cliente poder pedir OTP SMS (sem email).
 */
export async function preparePhoneRecovery(
  phone: string,
): Promise<PreparePhoneRecoveryResult> {
  const composedPhone = parsePhoneWithDialCode(phone)
  const normalizedPhone = normalizePhone(composedPhone) || normalizePhone(phone)
  const candidates = phoneLookupCandidates(composedPhone || phone)

  let data: any = null
  let response: Response | null = null
  for (const candidate of (candidates.length ? candidates : [normalizedPhone]).filter(Boolean)) {
    response = await fetch(PREPARE_FN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify({ phone_number: candidate }),
    })
    data = await response.json().catch(() => ({}))
    if (response.ok && data?.success && data?.phone) break
    if (response.status === 404) break
  }

  if (!response || !data?.success || !data?.phone) {
    if (data?.error === 'Player account not found') {
      return { ok: false, reason: 'not_found' }
    }
    if (data?.error === 'Invalid phone number') {
      return { ok: false, reason: 'invalid' }
    }
    return { ok: false, reason: 'unknown', message: data?.details || data?.error }
  }

  return { ok: true, phone: String(data.phone) }
}
