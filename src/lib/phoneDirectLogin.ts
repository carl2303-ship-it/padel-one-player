import {
  normalizePhone,
  parsePhoneWithDialCode,
  phoneLookupCandidates,
} from './phoneUtils'

const PHONE_DIRECT_LOGIN_FN =
  'https://rqiwnxcexsccguruiteq.supabase.co/functions/v1/phone-direct-login'
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxaXdueGNleHNjY2d1cnVpdGVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3Njc5MzcsImV4cCI6MjA3NTM0MzkzN30.Dl05zPQDtPVpmvn_Y-JokT3wDq0Oh9uF3op5xcHZpkY'

export type PhoneDirectLoginResult =
  | {
      ok: true
      access_token: string
      refresh_token: string
      phone_number: string
      has_custom_password: boolean
      used_default_password?: boolean
    }
  | {
      ok: false
      reason:
        | 'not_found'
        | 'password_required'
        | 'invalid_credentials'
        | 'invalid_phone'
        | 'rate_limited'
        | 'unknown'
      message?: string
      has_custom_password?: boolean
    }

/**
 * Login directo por telemóvel (+ PIN/password opcional) via Edge phone-direct-login.
 * Convive com o fluxo clássico telemóvel+password (resolveLoginEmail + signInWithPassword).
 */
export async function phoneDirectLogin(
  phone: string,
  pinOrPassword?: string,
): Promise<PhoneDirectLoginResult> {
  const composedPhone = parsePhoneWithDialCode(phone)
  const normalizedPhone = normalizePhone(composedPhone) || normalizePhone(phone)
  const candidates = phoneLookupCandidates(composedPhone || phone)
  const pin = (pinOrPassword || '').trim()

  let data: any = null
  let response: Response | null = null

  const tryBodies = (candidates.length ? candidates : [normalizedPhone]).filter(Boolean)
  // Uma chamada com o número composto (Edge normaliza); candidatos só se not_found
  const primary = composedPhone || normalizedPhone || phone

  response = await fetch(PHONE_DIRECT_LOGIN_FN, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ANON_KEY}`,
    },
    body: JSON.stringify({
      phone_number: primary,
      ...(pin ? { pin } : {}),
    }),
  })
  data = await response.json().catch(() => ({}))

  if (response.ok && data?.success && data?.access_token && data?.refresh_token) {
    return {
      ok: true,
      access_token: String(data.access_token),
      refresh_token: String(data.refresh_token),
      phone_number: String(data.phone_number || primary),
      has_custom_password: Boolean(data.has_custom_password),
      used_default_password: Boolean(data.used_default_password),
    }
  }

  // Retry with alternate candidates only on not_found
  if (data?.error === 'not_found' && tryBodies.length > 1) {
    for (const candidate of tryBodies) {
      if (candidate === primary) continue
      response = await fetch(PHONE_DIRECT_LOGIN_FN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ANON_KEY}`,
        },
        body: JSON.stringify({
          phone_number: candidate,
          ...(pin ? { pin } : {}),
        }),
      })
      data = await response.json().catch(() => ({}))
      if (response.ok && data?.success && data?.access_token && data?.refresh_token) {
        return {
          ok: true,
          access_token: String(data.access_token),
          refresh_token: String(data.refresh_token),
          phone_number: String(data.phone_number || candidate),
          has_custom_password: Boolean(data.has_custom_password),
          used_default_password: Boolean(data.used_default_password),
        }
      }
      if (data?.error && data.error !== 'not_found') break
    }
  }

  const err = String(data?.error || '')
  if (err === 'not_found' || response?.status === 404) {
    return { ok: false, reason: 'not_found' }
  }
  if (err === 'password_required') {
    return {
      ok: false,
      reason: 'password_required',
      has_custom_password: data?.has_custom_password !== false,
    }
  }
  if (err === 'invalid_credentials') {
    return { ok: false, reason: 'invalid_credentials', message: data?.details }
  }
  if (err === 'invalid_phone') {
    return { ok: false, reason: 'invalid_phone' }
  }
  if (err === 'rate_limited' || response?.status === 429) {
    return { ok: false, reason: 'rate_limited' }
  }
  return {
    ok: false,
    reason: 'unknown',
    message: data?.details || data?.error || `HTTP ${response?.status}`,
  }
}
