import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useI18n } from '../../lib/i18nContext'
import {
  RULE_MODAL_COPY,
  type RuleExplainContent,
} from '../../lib/gamificationRules'

export default function RewardRuleModal({
  content,
  onClose,
}: {
  content: RuleExplainContent | null
  onClose: () => void
}) {
  const { language } = useI18n()
  const copy = RULE_MODAL_COPY[language === 'en' || language === 'es' || language === 'fr' ? language : 'pt']

  if (!content) return null

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div
        className="bg-white w-full sm:max-w-md sm:rounded-2xl h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-[85vh] overflow-y-auto overscroll-contain shadow-xl pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-4 flex items-start justify-between sm:rounded-t-2xl gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="text-3xl leading-none">{content.icon}</span>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-gray-900 leading-tight">{content.title}</h2>
              {content.subtitle && (
                <p className="text-xs text-gray-500 mt-0.5">{content.subtitle}</p>
              )}
              {content.pointsLabel && (
                <span className="inline-block mt-2 text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  {content.pointsLabel}
                </span>
              )}
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-gray-100 flex-shrink-0" aria-label={copy.close}>
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{copy.howTitle}</p>
            <ol className="space-y-2 list-decimal list-inside">
              {content.howTo.map((line, i) => (
                <li key={i} className="text-sm text-gray-800 leading-relaxed">
                  {line}
                </li>
              ))}
            </ol>
          </div>

          {(content.notes?.length || content.kind === 'earn' || content.kind === 'badge') && (
            <div className="rounded-xl bg-gray-50 border border-gray-100 p-3 space-y-1.5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{copy.notesTitle}</p>
              {(content.notes || []).map((n, i) => (
                <p key={i} className="text-[12px] text-gray-600 leading-relaxed">• {n}</p>
              ))}
              <p className="text-[12px] text-gray-500 leading-relaxed">• {copy.creditsNote}</p>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
          >
            {copy.close}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
