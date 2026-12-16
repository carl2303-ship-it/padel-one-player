import { useState } from 'react'
import { useI18n } from '../../lib/i18nContext'
import { fmt } from '../../lib/translations'
import { isRealEmail, requestEmailVerification, type EmailVerificationError } from '../../lib/emailVerification'
import { syncEmailVerified } from '../../lib/welcomeReferral'

const ERROR_KEY: Record<EmailVerificationError, 'errInvalid' | 'errInUse' | 'errRate' | 'errSend' | 'errUnavailable' | 'errUnknown'> = {
  email_invalid: 'errInvalid',
  email_in_use: 'errInUse',
  rate_limited: 'errRate',
  send_failed: 'errSend',
  email_service_unavailable: 'errUnavailable',
  unauthorized: 'errUnknown',
  unknown: 'errUnknown',
}

export default function EmailVerifyPanel({
  playerAccountId,
  currentEmail,
  onVerified,
}: {
  playerAccountId: string
  currentEmail?: string | null
  onVerified: () => void | Promise<void>
}) {
  const { t, language } = useI18n()
  const ev = t.emailVerify
  const initial = isRealEmail(currentEmail) ? (currentEmail || '').trim() : ''
  const [email, setEmail] = useState(initial)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [busy, setBusy] = useState<'send' | 'check' | null>(null)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)

  const handleSend = async () => {
    setBusy('send')
    setMessage(null)
    try {
      const res = await requestEmailVerification(email, language)
      if (!res.ok) {
        setMessage({ text: ev[ERROR_KEY[res.error ?? 'unknown']], error: true })
        return
      }
      if (res.verified) {
        setMessage({ text: ev.verified, error: false })
        await onVerified()
        return
      }
      setSentTo(email.trim().toLowerCase())
    } finally {
      setBusy(null)
    }
  }

  const handleCheck = async () => {
    setBusy('check')
    setMessage(null)
    try {
      const res = await syncEmailVerified(playerAccountId)
      if (res.success && res.emailVerified) {
        setMessage({ text: ev.verified, error: false })
        await onVerified()
      } else {
        setMessage({ text: ev.stillPending, error: true })
      }
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-2.5">
      {sentTo ? (
        <>
          <p className="text-base text-gray-900 bg-green-50 border border-green-200 rounded-xl px-3 py-2.5">
            {fmt(ev.sent, { email: sentTo })}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleCheck}
              className="min-h-[44px] px-4 rounded-xl bg-red-600 text-white text-base font-semibold hover:bg-red-700 disabled:opacity-60"
            >
              {busy === 'check' ? '…' : ev.confirmed}
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleSend}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-gray-300 text-gray-900 text-base font-semibold hover:bg-gray-50 disabled:opacity-60"
            >
              {busy === 'send' ? '…' : ev.resend}
            </button>
            <button
              type="button"
              onClick={() => {
                setSentTo(null)
                setMessage(null)
              }}
              className="min-h-[44px] px-2 text-base font-semibold text-red-600 underline"
            >
              {ev.changeEmail}
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="block text-base font-medium text-gray-900">{ev.label}</label>
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={ev.placeholder}
            className="w-full min-h-[48px] px-3 rounded-xl border border-gray-300 bg-white text-base text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <button
            type="button"
            disabled={busy !== null || !email.trim()}
            onClick={handleSend}
            className="w-full min-h-[48px] rounded-xl bg-red-600 text-white text-base font-semibold hover:bg-red-700 disabled:opacity-60"
          >
            {busy === 'send' ? '…' : ev.send}
          </button>
        </>
      )}
      {message && (
        <p className={`text-base rounded-xl px-3 py-2 ${message.error ? 'text-red-700 bg-red-50' : 'text-green-800 bg-green-50'}`}>
          {message.text}
        </p>
      )}
    </div>
  )
}
