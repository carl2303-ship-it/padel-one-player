import { useEffect, useMemo, useState } from 'react'
import { Share2, Copy, Check } from 'lucide-react'
import type { PlayerAccount } from '../../lib/supabase'
import {
  buildInviteWhatsAppUrl,
  ensureReferralCode,
  listMyReferrals,
  type ReferralFriend,
} from '../../lib/welcomeReferral'

interface Props {
  player: PlayerAccount
  onShowRules?: () => void
}

export default function InviteFriendsPanel({ player, onShowRules }: Props) {
  const [referralCode, setReferralCode] = useState<string | null>(player.referral_code || null)
  const [referrals, setReferrals] = useState<ReferralFriend[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const [refs, code] = await Promise.all([listMyReferrals(), ensureReferralCode(player.id)])
      if (cancelled) return
      setReferrals(refs)
      if (code) setReferralCode(code)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [player.id])

  const counts = useMemo(() => {
    const paid = referrals.filter((r) => r.status === 'paid').length
    const ready = referrals.filter((r) => r.status === 'ready').length
    const pending = referrals.length - paid - ready
    return { total: referrals.length, pending, ready, paid }
  }, [referrals])

  const inviteLink = referralCode ? `https://padel1.app/?ref=${encodeURIComponent(referralCode)}` : ''
  const whatsappUrl = referralCode ? buildInviteWhatsAppUrl(referralCode, player.name) : ''

  const handleCopy = async () => {
    if (!inviteLink) return
    try {
      await navigator.clipboard.writeText(inviteLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copia o link de convite:', inviteLink)
    }
  }

  const handleNativeShare = async () => {
    if (!inviteLink) return
    const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> }
    if (nav.share) {
      try {
        await nav.share({
          title: 'Padel1',
          text: 'Junta-te à Padel1 🎾 Cria conta com este link e ganhamos créditos os dois:',
          url: inviteLink,
        })
        return
      } catch {
        return
      }
    }
    handleCopy()
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-red-100 bg-gradient-to-br from-red-50 to-white p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-gray-900">🤝 Convidar Amigo</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Ganhas +75 créditos quando o amigo verifica o email, activa push e joga o 1.º jogo validado.
            </p>
          </div>
          {onShowRules && (
            <button type="button" className="text-[10px] font-semibold text-red-600 underline" onClick={onShowRules}>
              Regras
            </button>
          )}
        </div>

        {referralCode ? (
          <>
            <p className="text-xs text-gray-600">
              O teu código: <span className="font-mono font-bold text-gray-900 tracking-wide">{referralCode}</span>
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1ebe57] transition-colors"
            >
              Convidar Amigo · WhatsApp
            </a>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                <Share2 className="w-3.5 h-3.5" /> Partilhar
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado' : 'Copiar link'}
              </button>
            </div>
          </>
        ) : (
          <p className="text-xs text-gray-500">{loading ? 'A gerar o teu código de convite…' : 'Não foi possível gerar o código. Tenta novamente mais tarde.'}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-white border border-gray-100 p-3 text-center">
          <p className="text-xl font-bold text-gray-900">{counts.total}</p>
          <p className="text-[10px] text-gray-500 font-medium mt-0.5">Convidados</p>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-center">
          <p className="text-xl font-bold text-amber-700">{counts.pending + counts.ready}</p>
          <p className="text-[10px] text-amber-700 font-medium mt-0.5">Pendentes (falta 1.º jogo)</p>
        </div>
        <div className="rounded-xl bg-green-50 border border-green-100 p-3 text-center">
          <p className="text-xl font-bold text-green-700">{counts.paid}</p>
          <p className="text-[10px] text-green-700 font-medium mt-0.5">Pagos (+75)</p>
        </div>
      </div>

      <div>
        <p className="text-sm font-bold text-gray-800 mb-2">Os teus convidados</p>
        {referrals.length === 0 ? (
          <div className="text-center py-8 rounded-xl bg-gray-50 border border-gray-100">
            <p className="text-sm text-gray-500">{loading ? 'A carregar…' : 'Ainda não convidaste ninguém'}</p>
            {!loading && <p className="text-xs text-gray-400 mt-1">Partilha o link no WhatsApp para começares</p>}
          </div>
        ) : (
          <div className="space-y-2">
            {referrals.map((r) => {
              const statusLabel =
                r.status === 'paid'
                  ? { label: 'Pago +75', color: 'bg-green-50 text-green-700' }
                  : r.status === 'ready'
                    ? { label: 'Pronto', color: 'bg-blue-50 text-blue-700' }
                    : { label: 'Pendente', color: 'bg-amber-50 text-amber-700' }
              return (
                <div key={r.friendId} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-100">
                  {r.friendAvatar ? (
                    <img src={r.friendAvatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500">
                      {(r.friendName || '?').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{r.friendName}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {r.emailVerified ? '✓ Email' : '○ Email'} · {r.pushOk ? '✓ Push' : '○ Push'} ·{' '}
                      {r.hasFirstMatch ? '✓ 1.º jogo' : '○ 1.º jogo'}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${statusLabel.color}`}>
                    {statusLabel.label}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
