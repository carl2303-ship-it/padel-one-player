/** PIN de acesso Padel1: exactamente 4 dígitos na UI. */

export const ACCESS_PIN_LENGTH = 4

const PIN_RE = /^\d{4}$/
const AUTH_PIN_PREFIX = 'P1pin:'

export function isAccessPin(value: string | null | undefined): boolean {
  return PIN_RE.test(String(value || '').trim())
}

export function toAuthPassword(pinOrPassword: string): string {
  const v = String(pinOrPassword || '').trim()
  if (isAccessPin(v)) return `${AUTH_PIN_PREFIX}${v}`
  return v
}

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
