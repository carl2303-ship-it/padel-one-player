import { ExternalLink } from 'lucide-react'
import { useI18n } from '../../lib/i18nContext'
import { PADEL1_STORE_URL } from '../../lib/store'

/** Subtle non-intrusive link to Padel1 Store gear (match / tournament prep). */
export default function StoreGearCallout({ className = '' }: { className?: string }) {
  const { t } = useI18n()
  const title = t.home.gearPrepTitle
  const hint = t.home.gearPrepHint

  return (
    <a
      href={PADEL1_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center gap-2.5 rounded-xl border border-gray-200/80 bg-gray-50/80 px-3 py-2.5 text-left hover:bg-gray-100/90 transition-colors ${className}`}
    >
      <img
        src="/icon.png"
        alt=""
        className="w-8 h-8 rounded-lg flex-shrink-0 opacity-90"
      />
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{title}</p>
        <p className="text-xs text-gray-600 leading-snug mt-0.5">{hint}</p>
      </div>
      <ExternalLink className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
    </a>
  )
}
