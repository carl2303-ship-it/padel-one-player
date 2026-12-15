import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  normalizePhone,
  phoneLookupCandidates,
  normalizePhoneKey,
} from '../_shared/phoneUtils.ts'
import {
  findPlayerAccountUsingAuthUser,
  isProtectedAuthUser,
} from '../_shared/protectedAuthUsers.ts'
import { defaultPlayerPassword } from '../_shared/playerPassword.ts'

/**
 * Login directo por telemóvel (+ PIN/password opcional).
 * - not_found → cliente redirecciona para Criar Conta
 * - password_required → contas com has_custom_password (ou fallback falhou)
 * - success → access_token + refresh_token para setSession
 *
 * Não substitui o fluxo telemóvel+password existente no cliente —
 * esse continua a funcionar; esta Edge também o cobre quando o PIN é enviado.
 */

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
}

const RATE_WINDOW_MS = 15 * 60 * 1000
const MAX_PER_PHONE = 12
const MAX_PER_IP = 40

type PlayerRow = {
  id: string
  user_id: string | null
  phone_number: string | null
  email: string | null
  name: string | null
  has_custom_password: boolean | null
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function clientIp(req: Request): string {
  return (
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  )
}

function phoneDigits(phone: string | null | undefined): string {
  return (phone || '').replace(/\D/g, '')
}

function toE164(phone: string | null | undefined): string {
  const n = normalizePhone(phone || '')
  if (!n) return ''
  return n.startsWith('+') ? n : `+${n}`
}

async function signInWithPassword(
  supabaseUrl: string,
  anonKey: string,
  email: string,
  password: string,
): Promise<{ access_token: string; refresh_token: string; user_id: string } | { error: string }> {
  const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
    },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data?.access_token || !data?.refresh_token) {
    return { error: data?.error_description || data?.msg || data?.error || 'Invalid login' }
  }
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user_id: data.user?.id || data.id || '',
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return json({ success: false, error: 'method_not_allowed' }, 405)
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SB_ANON_KEY') || ''
    if (!anonKey) {
      return json({ success: false, error: 'server_misconfigured', details: 'missing anon key' }, 500)
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const body = await req.json().catch(() => ({} as Record<string, unknown>))
    const phoneRaw = typeof body.phone_number === 'string' ? body.phone_number.trim() : ''
    const pinRaw =
      typeof body.pin === 'string'
        ? body.pin
        : typeof body.password === 'string'
          ? body.password
          : ''
    const pin = pinRaw.trim()

    if (!phoneRaw) {
      return json({ success: false, error: 'invalid_phone' }, 400)
    }

    const e164 = toE164(phoneRaw)
    const candidates = phoneLookupCandidates(phoneRaw)
    if (!e164 && candidates.length === 0) {
      return json({ success: false, error: 'invalid_phone' }, 400)
    }

    const phoneKey = normalizePhoneKey(phoneRaw) || phoneDigits(e164 || phoneRaw)
    const ip = clientIp(req)
    const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString()

    const [{ count: phoneCount }, { count: ipCount }] = await Promise.all([
      admin
        .from('phone_direct_login_attempts')
        .select('id', { count: 'exact', head: true })
        .eq('phone_key', phoneKey)
        .gte('created_at', since),
      admin
        .from('phone_direct_login_attempts')
        .select('id', { count: 'exact', head: true })
        .eq('ip', ip)
        .gte('created_at', since),
    ])

    if ((phoneCount ?? 0) >= MAX_PER_PHONE || (ipCount ?? 0) >= MAX_PER_IP) {
      return json({ success: false, error: 'rate_limited' }, 429)
    }

    await admin.from('phone_direct_login_attempts').insert({
      phone_key: phoneKey || 'unknown',
      ip,
    })

    // Cleanup old rows occasionally (best-effort)
    if (Math.random() < 0.05) {
      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      await admin.from('phone_direct_login_attempts').delete().lt('created_at', cutoff)
    }

    let playerAccount: PlayerRow | null = null
    for (const candidate of candidates) {
      const { data } = await admin
        .from('player_accounts')
        .select('id, user_id, phone_number, email, name, has_custom_password')
        .eq('phone_number', candidate)
        .maybeSingle()
      if (data) {
        playerAccount = data as PlayerRow
        break
      }
    }

    if (!playerAccount) {
      const key = normalizePhoneKey(phoneRaw)
      const last9 = (key || phoneDigits(phoneRaw)).slice(-9)
      if (last9.length >= 9) {
        const { data: suffixMatches } = await admin
          .from('player_accounts')
          .select('id, user_id, phone_number, email, name, has_custom_password')
          .ilike('phone_number', `%${last9}`)
          .limit(20)
        const rows = (suffixMatches || []) as PlayerRow[]
        const byNational = rows.filter((r) => normalizePhoneKey(r.phone_number) === key)
        playerAccount = byNational[0] || rows[0] || null
      }
    }

    if (!playerAccount) {
      return json({ success: false, error: 'not_found' }, 404)
    }

    const accountPhone =
      toE164(playerAccount.phone_number) || e164 || String(playerAccount.phone_number || '')
    const hasCustom = playerAccount.has_custom_password !== false

    if (playerAccount.user_id) {
      const protection = await isProtectedAuthUser(admin, playerAccount.user_id)
      if (protection.protected) {
        await admin.from('player_accounts').update({ user_id: null }).eq('id', playerAccount.id)
        playerAccount.user_id = null
      }
    }

    let playerEmail = playerAccount.email
    if (playerAccount.user_id) {
      const { data: authUser } = await admin.auth.admin.getUserById(playerAccount.user_id)
      if (authUser?.user?.email) {
        playerEmail = authUser.user.email
        if (playerAccount.email !== playerEmail) {
          await admin
            .from('player_accounts')
            .update({ email: playerEmail })
            .eq('id', playerAccount.id)
        }
      }
    }

    if (!playerEmail) {
      playerEmail = `${phoneDigits(accountPhone)}@boostpadel.app`
      await admin
        .from('player_accounts')
        .update({ email: playerEmail })
        .eq('id', playerAccount.id)
    }

    const defaultPassword = defaultPlayerPassword(accountPhone)

    // Ensure Auth user exists (lazy, same as get-player-login-email)
    if (!playerAccount.user_id) {
      const { data: listed } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
      // Prefer email lookup via admin API if available; listUsers pagination is a fallback
      let existingUser =
        listed?.users?.find((u) => (u.email || '').toLowerCase() === playerEmail!.toLowerCase()) ||
        null

      // Broader search if not on first page
      if (!existingUser) {
        for (let page = 2; page <= 10; page++) {
          const { data: more } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
          const users = more?.users || []
          existingUser =
            users.find((u) => (u.email || '').toLowerCase() === playerEmail!.toLowerCase()) || null
          if (existingUser || users.length < 1000) break
        }
      }

      const existingProtection = existingUser
        ? await isProtectedAuthUser(admin, existingUser.id)
        : { protected: false }
      const existingOwner = existingUser
        ? await findPlayerAccountUsingAuthUser(admin, existingUser.id, playerAccount.id)
        : null

      if (existingUser && !existingProtection.protected && !existingOwner) {
        await admin
          .from('player_accounts')
          .update({ user_id: existingUser.id })
          .eq('id', playerAccount.id)
        playerAccount.user_id = existingUser.id
        // Only reset to default when account is marked as platform-default password
        if (!hasCustom) {
          await admin.auth.admin.updateUserById(existingUser.id, { password: defaultPassword })
        }
      } else {
        if (existingProtection.protected || existingOwner) {
          playerEmail = `${phoneDigits(accountPhone)}@boostpadel.app`
          await admin
            .from('player_accounts')
            .update({ email: playerEmail })
            .eq('id', playerAccount.id)
        }

        const { data: newUser, error: createError } = await admin.auth.admin.createUser({
          email: playerEmail,
          password: pin || defaultPassword,
          email_confirm: true,
          user_metadata: {
            display_name: playerAccount.name || 'Player',
            phone_number: accountPhone,
          },
        })

        if (createError || !newUser?.user?.id) {
          return json(
            {
              success: false,
              error: 'auth_create_failed',
              details: createError?.message,
            },
            500,
          )
        }

        await admin
          .from('player_accounts')
          .update({
            user_id: newUser.user.id,
            // New lazy auth with default password → direct login allowed
            has_custom_password: pin ? true : false,
          })
          .eq('id', playerAccount.id)
        playerAccount.user_id = newUser.user.id
        playerAccount.has_custom_password = pin ? true : false

        await admin
          .from('user_logo_settings')
          .upsert({ user_id: newUser.user.id, role: 'player', logo_url: null }, {
            onConflict: 'user_id',
          })
      }
    }

    // Decide password to try
    let passwordToTry: string | null = null
    if (pin) {
      passwordToTry = pin
    } else if (playerAccount.has_custom_password === false) {
      passwordToTry = defaultPassword
    } else {
      // has_custom_password true (or unexpected) without PIN
      // Fallback for contas antigas: tentar password por defeito uma vez
      const fallback = await signInWithPassword(supabaseUrl, anonKey, playerEmail!, defaultPassword)
      if (!('error' in fallback)) {
        // Conta antiga ainda na password de plataforma — marcar e seguir
        await admin
          .from('player_accounts')
          .update({ has_custom_password: false })
          .eq('id', playerAccount.id)
        return json({
          success: true,
          access_token: fallback.access_token,
          refresh_token: fallback.refresh_token,
          phone_number: accountPhone,
          has_custom_password: false,
          used_default_password: true,
        })
      }
      return json({
        success: false,
        error: 'password_required',
        has_custom_password: true,
      }, 401)
    }

    let session = await signInWithPassword(supabaseUrl, anonKey, playerEmail!, passwordToTry)

    // If PIN failed and account allows default, try default as secondary fallback
    if ('error' in session && pin && playerAccount.has_custom_password === false) {
      session = await signInWithPassword(supabaseUrl, anonKey, playerEmail!, defaultPassword)
    }

    // Contas antigas: PIN/password custom enviado mas falhou — erro claro
    if ('error' in session) {
      return json({
        success: false,
        error: pin ? 'invalid_credentials' : 'password_required',
        has_custom_password: hasCustom,
        details: session.error,
      }, 401)
    }

    // Se entrou com PIN e a conta estava marcada sem custom, promover flag
    if (pin && playerAccount.has_custom_password === false && pin !== defaultPassword) {
      await admin
        .from('player_accounts')
        .update({ has_custom_password: true })
        .eq('id', playerAccount.id)
    }

    return json({
      success: true,
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      phone_number: accountPhone,
      has_custom_password: pin && pin !== defaultPassword
        ? true
        : playerAccount.has_custom_password !== false,
      used_default_password: !pin || pin === defaultPassword,
    })
  } catch (error) {
    console.error('[phone-direct-login]', error)
    return json(
      {
        success: false,
        error: 'internal_error',
        details: error instanceof Error ? error.message : String(error),
      },
      500,
    )
  }
})
