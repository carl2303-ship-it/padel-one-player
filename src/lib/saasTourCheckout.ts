/** Checkout SaaS Tour → Edge `stripe-checkout` no projecto SportsEvents. */

export const SE_STRIPE_CHECKOUT_URL =
  'https://tprbpeacicadsbmvxcqk.supabase.co/functions/v1/stripe-checkout'

/** Anon SE (pública) — mesma chave que admin/store usam no browser. */
export const SE_EDGE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwcmJwZWFjaWNhZHNibXZ4Y3FrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0MzkzODQsImV4cCI6MjEwMjAxNTM4NH0.HS263wYpOafjWdEFiA7NiSc2HxjgcEGG-bLP4FGvP78'

export type SaasBillingPeriod = 'mensal' | 'anual'
export type SaasPlanType = 'bronze' | 'silver' | 'gold' | 'platinum'

export const SAAS_PLAN_PRICES: Record<
  SaasPlanType,
  { mensal: string; anual: string }
> = {
  bronze: { mensal: '9,90', anual: '8,42' },
  silver: { mensal: '19,90', anual: '16,92' },
  gold: { mensal: '29,90', anual: '25,42' },
  platinum: { mensal: '39,90', anual: '33,92' },
}

export function slugifyOrg(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export type CreateSaasCheckoutInput = {
  planType: SaasPlanType
  billingPeriod: SaasBillingPeriod
  organizationName: string
  organizationSlug: string
  ownerEmail: string
  language: string
  currency: string
  successUrl: string
  cancelUrl: string
}

export async function createSaasTourCheckoutSession(
  input: CreateSaasCheckoutInput
): Promise<{ url: string; sessionId?: string }> {
  const response = await fetch(SE_STRIPE_CHECKOUT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SE_EDGE_ANON_KEY}`,
      apikey: SE_EDGE_ANON_KEY,
    },
    body: JSON.stringify({
      productType: 'saas-tour-subscription',
      planType: input.planType,
      billingPeriod: input.billingPeriod,
      organizationName: input.organizationName,
      organizationSlug: input.organizationSlug,
      ownerEmail: input.ownerEmail,
      language: input.language,
      currency: input.currency,
      successUrl: input.successUrl,
      cancelUrl: input.cancelUrl,
    }),
  })
  const data = (await response.json().catch(() => ({}))) as {
    url?: string
    sessionId?: string
    error?: string
  }
  if (!response.ok || !data.url) {
    throw new Error(data.error || 'Checkout unavailable')
  }
  return { url: data.url, sessionId: data.sessionId }
}
