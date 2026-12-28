import { Suspense, lazy } from 'react'
import { clubDetailPath, clubsPath } from '../lib/store'
import { useI18n } from '../lib/i18nContext'

const ClubDetailScreen = lazy(() => import('./screens/ClubDetailScreen'))

function safeBackPath(from: string | null, fallback: string): string {
  if (!from) return fallback
  if (!from.startsWith('/') || from.startsWith('//')) return fallback
  return from
}

export default function PublicClubDetailPage({ clubId }: { clubId: string }) {
  const { language, t } = useI18n()
  const params = new URLSearchParams(window.location.search)
  const from = params.get('from')
  const fallback = clubsPath(language)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-lg px-4 pt-4 pb-10">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-16">
              <div className="w-10 h-10 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
              <span className="sr-only">{t.common.loading}</span>
            </div>
          }
        >
          <ClubDetailScreen
            clubId={clubId}
            onBack={() => {
              const target = safeBackPath(from, fallback)
              window.location.assign(target)
            }}
          />
        </Suspense>
      </div>
    </div>
  )
}

export function clubDetailFromTournament(clubId: string, tournamentId: string, language?: string): string {
  return `${clubDetailPath(clubId, language)}?from=${encodeURIComponent(`/torneios/${tournamentId}`)}`
}
