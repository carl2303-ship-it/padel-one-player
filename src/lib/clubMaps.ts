/** Links de mapa a partir de coordenadas, morada ou nome do clube. */

export type ClubMapSource = {
  name: string
  address?: string | null
  city?: string | null
  country?: string | null
  latitude?: number | null
  longitude?: number | null
}

export function clubHasCoordinates(club: ClubMapSource): boolean {
  return Number.isFinite(club.latitude) && Number.isFinite(club.longitude)
}

/** Texto de pesquisa: morada completa, ou o nome do clube. */
export function clubMapQuery(club: ClubMapSource): string {
  const parts = [club.address, club.city, club.country]
    .map((p) => (p || '').trim())
    .filter(Boolean)
  if (parts.length > 0) return parts.join(', ')
  return (club.name || '').trim()
}

export function clubGoogleMapsUrl(club: ClubMapSource): string | null {
  if (clubHasCoordinates(club)) {
    return `https://www.google.com/maps/search/?api=1&query=${club.latitude},${club.longitude}`
  }
  const q = clubMapQuery(club)
  if (!q) return null
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
}

export function clubAppleMapsUrl(club: ClubMapSource): string | null {
  if (clubHasCoordinates(club)) {
    return `https://maps.apple.com/?ll=${club.latitude},${club.longitude}&q=${encodeURIComponent(club.name || 'Club')}`
  }
  const q = clubMapQuery(club)
  if (!q) return null
  return `https://maps.apple.com/?q=${encodeURIComponent(q)}`
}

export function clubMapsEmbedUrl(club: ClubMapSource): string | null {
  if (clubHasCoordinates(club)) {
    return `https://maps.google.com/maps?q=${club.latitude},${club.longitude}&z=15&output=embed`
  }
  const q = clubMapQuery(club)
  if (!q) return null
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`
}
