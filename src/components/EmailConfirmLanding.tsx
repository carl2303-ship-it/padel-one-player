import { useI18n } from '../lib/i18nContext'

export type EmailConfirmStatus = 'ok' | 'error'

export default function EmailConfirmLanding({
  status,
  reason,
  hasSession,
  onContinue,
}: {
  status: EmailConfirmStatus
  reason?: string | null
  hasSession: boolean
  onContinue: () => void
}) {
  const { t } = useI18n()
  const ev = t.emailVerify
  const ok = status === 'ok'
  const errorText = reason === 'email_in_use' ? ev.landingInUse : ev.landingError

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center space-y-4">
        <img src="/icon.png" alt="Padel1" className="w-14 h-14 rounded-2xl mx-auto shadow-sm" />
        <h1 className={`text-2xl font-bold ${ok ? 'text-gray-900' : 'text-red-700'}`}>
          {ok ? ev.landingOk : errorText}
        </h1>
        {ok && (
          <p className="text-base text-gray-600 leading-relaxed">{ev.landingBack}</p>
        )}
        {hasSession ? (
          <button
            type="button"
            onClick={onContinue}
            className="w-full min-h-[48px] rounded-xl bg-red-600 text-white text-base font-semibold hover:bg-red-700"
          >
            {ev.landingContinue}
          </button>
        ) : (
          <p className="text-sm text-gray-500 leading-relaxed">{ev.landingNoLogin}</p>
        )}
      </div>
    </div>
  )
}

export function readEmailConfirmLanding(): {
  active: boolean
  status: EmailConfirmStatus
  reason: string | null
  lang: string | null
} {
  const path = (window.location.pathname || '/').replace(/\/+$/, '') || '/'
  const params = new URLSearchParams(window.location.search)
  const raw = params.get('email_verified')
  const onDedicatedPath = path === '/email-confirmed'
  if (!onDedicatedPath && !raw) {
    return { active: false, status: 'ok', reason: null, lang: null }
  }
  const status: EmailConfirmStatus = raw === 'ok' ? 'ok' : 'error'
  return {
    active: true,
    status: onDedicatedPath && !raw ? 'error' : status,
    reason: raw ? params.get('reason') : 'invalid_or_expired',
    lang: params.get('lang'),
  }
}
