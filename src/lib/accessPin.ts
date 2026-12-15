/** PIN de acesso Padel1: exactamente 4 dígitos na UI. */

export const ACCESS_PIN_LENGTH = 4

const PIN_RE = /^\d{4}$/

/** Prefixo interno para cumprir o mínimo de password do Supabase Auth (≥6). */
const AUTH_PIN_PREFIX = 'P1pin:'

export function isAccessPin(value: string | null | undefined): boolean {
  return PIN_RE.test(String(value || '').trim())
}

/**
 * Converte o valor do formulário no secret Auth:
 * - PIN 4 dígitos → `P1pin:XXXX` (novo fluxo)
 * - password longa antiga → tal como está
 */
export function toAuthPassword(pinOrPassword: string): string {
  const v = String(pinOrPassword || '').trim()
  if (isAccessPin(v)) return `${AUTH_PIN_PREFIX}${v}`
  return v
}

/**
 * Segredos a tentar no login (ordem):
 * 1. forma derivada do PIN (contas novas)
 * 2. valor tal como escrito (password longa antiga, ou PIN cru se existir)
 */
export function loginSecretCandidates(pinOrPassword: string): string[] {
  const v = String(pinOrPassword || '').trim()
  if (!v) return []
  const out: string[] = []
  const add = (s: string) => {
    if (s && !out.includes(s)) out.push(s)
  }
  if (isAccessPin(v)) add(toAuthPassword(v))
  add(v)
  return out
}

export function validateNewAccessPin(value: string): boolean {
  return isAccessPin(value)
}
