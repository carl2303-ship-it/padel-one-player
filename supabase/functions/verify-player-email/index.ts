import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
}

const APP_URL = 'https://padel1.app'
const LOGO_URL = `${APP_URL}/logo.png`
const FROM = 'Padel1 <noreply@sportsevents.app>'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000
const MAX_SENDS_PER_HOUR = 3
const BLOCKED_DOMAINS = new Set([
  'temp.player.com', 'example.com', 'example.org', 'test.com', 'localhost',
  'mailinator.com', 'guerrillamail.com', '10minutemail.com', 'padel1.temp', 'invalid.local',
])

type Lang = 'pt' | 'en' | 'es' | 'fr'

const COPY: Record<Lang, { subject: string; title: string; body: string; cta: string; ignore: string }> = {
  pt: {
    subject: 'Confirma o teu email · Padel1',
    title: 'Confirma o teu email',
    body: 'Toca no botão para confirmar este email na tua conta Padel1. Não precisas de iniciar sessão. Depois podes voltar à app. O link é válido durante 24 horas.',
    cta: 'Confirmar email',
    ignore: 'Se não pediste esta verificação, ignora este email.',
  },
  en: {
    subject: 'Confirm your email · Padel1',
    title: 'Confirm your email',
    body: 'Tap the button to confirm this email on your Padel1 account. You do not need to sign in. Then you can return to the app. The link is valid for 24 hours.',
    cta: 'Confirm email',
    ignore: 'If you did not request this, you can ignore this email.',
  },
  es: {
    subject: 'Confirma tu email · Padel1',
    title: 'Confirma tu email',
    body: 'Toca el botón para confirmar este email en tu cuenta Padel1. No necesitas iniciar sesión. Luego puedes volver a la app. El enlace es válido durante 24 horas.',
    cta: 'Confirmar email',
    ignore: 'Si no lo has solicitado, ignora este email.',
  },
  fr: {
    subject: 'Confirme ton email · Padel1',
    title: 'Confirme ton email',
    body: 'Touche le bouton pour confirmer cet email sur ton compte Padel1. Tu n’as pas besoin de te connecter. Ensuite, tu peux revenir dans l’app. Le lien est valable 24 heures.',
    cta: "Confirmer l'email",
    ignore: "Si tu n'es pas à l'origine de cette demande, ignore cet email.",
  },
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function redirect(status: string, reason?: string, lang?: string) {
  const url = new URL(`${APP_URL}/email-confirmed`)
  url.searchParams.set('email_verified', status)
  if (reason) url.searchParams.set('reason', reason)
  if (lang === 'pt' || lang === 'en' || lang === 'es' || lang === 'fr') url.searchParams.set('lang', lang)
  return new Response(null, { status: 302, headers: { Location: url.toString() } })
}

function isRealEmail(email: string): boolean {
  const v = email.trim().toLowerCase()
  if (!EMAIL_RE.test(v)) return false
  const [local, domain] = v.split('@')
  if (BLOCKED_DOMAINS.has(domain)) return false
  if (domain.startsWith('temp.') || domain.endsWith('.test') || domain.endsWith('.invalid')) return false
  if (domain === 'boostpadel.app') return false
  if (/^\+?[0-9]{8,15}$/.test(local)) return false
  return true
}

function b64url(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(s: string): Uint8Array {
  const pad = '='.repeat((4 - (s.length % 4)) % 4)
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

async function hmacKey(secret: string, usage: 'sign' | 'verify') {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [usage])
}

async function signToken(payload: Record<string, unknown>, secret: string): Promise<string> {
  const body = b64url(new TextEncoder().encode(JSON.stringify(payload)))
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret, 'sign'), new TextEncoder().encode(body))
  return `${body}.${b64url(new Uint8Array(sig))}`
}

async function readToken(token: string, secret: string): Promise<{ pid: string; uid: string; email: string; exp: number; lang?: Lang } | null> {
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  try {
    const ok = await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret, 'verify'),
      b64urlDecode(sig),
      new TextEncoder().encode(body),
    )
    if (!ok) return null
    const p = JSON.parse(new TextDecoder().decode(b64urlDecode(body)))
    if (!p?.pid || !p?.uid || !p?.email || typeof p.exp !== 'number') return null
    if (Date.now() > p.exp) return null
    const lang: Lang | undefined = (['pt', 'en', 'es', 'fr'] as const).includes(p.lang) ? p.lang : undefined
    return { pid: p.pid, uid: p.uid, email: p.email, exp: p.exp, lang }
  } catch {
    return null
  }
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function emailHtml(lang: Lang, name: string, link: string) {
  const c = COPY[lang]
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif"
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:${font};">
<table role="presentation" width="100%" style="border-collapse:collapse;background:#f3f4f6;"><tr><td style="padding:28px 14px;">
<table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border-collapse:separate;">
<tr><td style="height:6px;background:#dc2626;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:28px 24px 8px;text-align:center;background:#ffffff;"><a href="${APP_URL}" style="text-decoration:none;"><img src="${LOGO_URL}" alt="Padel1" width="200" style="display:inline-block;width:200px;max-width:70%;height:auto;border:0;outline:none;"></a></td></tr>
<tr><td style="padding:16px 28px 32px;background:#ffffff;">
<h2 style="margin:0 0 12px;color:#111827;font-size:22px;line-height:1.3;">${escapeHtml(c.title)}${name ? `, ${escapeHtml(name)}` : ''}</h2>
<p style="margin:0 0 26px;color:#374151;font-size:16px;line-height:1.55;">${escapeHtml(c.body)}</p>
<p style="margin:0 0 26px;text-align:center;"><a href="${link}" style="display:inline-block;background:#dc2626;color:#ffffff;text-decoration:none;padding:15px 34px;border-radius:12px;font-weight:700;font-size:17px;">${escapeHtml(c.cta)}</a></p>
<p style="margin:0;color:#6b7280;font-size:14px;line-height:1.5;">${escapeHtml(c.ignore)}</p>
</td></tr>
<tr><td style="padding:16px 24px;background:#111827;text-align:center;"><a href="${APP_URL}" style="color:#f3f4f6;font-size:13px;text-decoration:none;">padel1.app</a></td></tr>
</table></td></tr></table></body></html>`
}

async function isProtectedAuthUser(admin: ReturnType<typeof createClient>, userId: string): Promise<boolean> {
  const [club, organizer, superAdmin] = await Promise.all([
    admin.from('clubs').select('id').eq('owner_id', userId).limit(1).maybeSingle(),
    admin.from('organizers').select('id').eq('user_id', userId).limit(1).maybeSingle(),
    admin.from('super_admins').select('id').eq('user_id', userId).limit(1).maybeSingle(),
  ])
  return !!(club.data || organizer.data || superAdmin.data)
}

async function emailOwner(admin: ReturnType<typeof createClient>, email: string): Promise<string | null> {
  const { data, error } = await admin.rpc('auth_user_id_by_email', { p_email: email })
  if (error) throw new Error(error.message)
  return (data as string | null) || null
}

async function markVerified(
  admin: ReturnType<typeof createClient>,
  playerAccountId: string,
  email: string,
) {
  const { error } = await admin
    .from('player_accounts')
    .update({
      email,
      email_verified: true,
      email_link_verified_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', playerAccountId)
  if (error) throw new Error(error.message)
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const admin = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })

  try {
    if (req.method === 'GET') {
      const token = new URL(req.url).searchParams.get('token') || ''
      const payload = await readToken(token, serviceKey)
      if (!payload) return redirect('error', 'invalid_or_expired')
      const lang = payload.lang

      const { data: pa } = await admin
        .from('player_accounts')
        .select('id, user_id')
        .eq('id', payload.pid)
        .maybeSingle()
      if (!pa || pa.user_id !== payload.uid) return redirect('error', 'account_mismatch', lang)

      const owner = await emailOwner(admin, payload.email)
      if (owner && owner !== payload.uid) return redirect('error', 'email_in_use', lang)

      const { data: authData, error: authErr } = await admin.auth.admin.getUserById(payload.uid)
      if (authErr || !authData?.user) return redirect('error', 'auth_user_not_found', lang)

      const currentAuthEmail = (authData.user.email || '').toLowerCase()
      if (currentAuthEmail !== payload.email && !(await isProtectedAuthUser(admin, payload.uid))) {
        const { error: updErr } = await admin.auth.admin.updateUserById(payload.uid, {
          email: payload.email,
          email_confirm: true,
        })
        if (updErr) {
          console.error('verify-player-email updateUserById', updErr)
          return redirect('error', 'update_failed', lang)
        }
      }

      await markVerified(admin, payload.pid, payload.email)
      const { error: evalErr } = await admin.rpc('evaluate_welcome_and_referral', { p_player_account_id: payload.pid })
      if (evalErr) console.error('verify-player-email evaluate', evalErr)
      return redirect('ok', undefined, lang)
    }

    if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

    const authHeader = req.headers.get('Authorization') || ''
    const jwt = authHeader.replace(/^Bearer\s+/i, '')
    const { data: userData, error: userErr } = await admin.auth.getUser(jwt)
    if (userErr || !userData?.user) return json({ error: 'unauthorized' }, 401)
    const user = userData.user

    const body = await req.json().catch(() => ({} as Record<string, unknown>))
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const lang: Lang = (['pt', 'en', 'es', 'fr'] as const).includes(body.lang as Lang) ? (body.lang as Lang) : 'pt'
    if (!isRealEmail(email)) return json({ error: 'email_invalid' }, 400)

    const { data: pa, error: paErr } = await admin
      .from('player_accounts')
      .select('id, name, user_id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle()
    if (paErr || !pa) return json({ error: 'player_not_found' }, 404)

    const owner = await emailOwner(admin, email)
    if (owner && owner !== user.id) return json({ error: 'email_in_use' }, 409)

    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const { count } = await admin
      .from('player_email_verification_log')
      .select('id', { count: 'exact', head: true })
      .eq('player_account_id', pa.id)
      .gte('created_at', since)
    if ((count ?? 0) >= MAX_SENDS_PER_HOUR) return json({ error: 'rate_limited' }, 429)

    const resendKey = Deno.env.get('RESEND_API_KEY')
    if (!resendKey) return json({ error: 'email_service_unavailable' }, 503)

    const token = await signToken({ pid: pa.id, uid: user.id, email, lang, exp: Date.now() + TOKEN_TTL_MS }, serviceKey)
    const link = `${supabaseUrl}/functions/v1/verify-player-email?token=${encodeURIComponent(token)}`

    const sendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${resendKey}` },
      body: JSON.stringify({
        from: FROM,
        to: [email],
        subject: COPY[lang].subject,
        html: emailHtml(lang, (pa.name || '').split(' ')[0] || '', link),
      }),
    })
    if (!sendRes.ok) {
      console.error('verify-player-email resend error', await sendRes.text().catch(() => ''))
      return json({ error: 'send_failed' }, 502)
    }

    await admin.from('player_email_verification_log').insert({ player_account_id: pa.id, email })
    return json({ success: true, sent: true })
  } catch (error) {
    console.error('verify-player-email error', error)
    return json({ error: 'internal_error' }, 500)
  }
})
