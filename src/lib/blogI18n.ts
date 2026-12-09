import type { Language } from './translations'

export type BlogCopy = {
  metaTitle: string
  metaDescription: string
  navBlog: string
  eyebrow: string
  title: string
  lead: string
  allCategories: string
  searchPlaceholder: string
  searchLabel: string
  empty: string
  emptyPendingSchema: string
  readMore: string
  backToBlog: string
  relatedTitle: string
  ctaEyebrow: string
  ctaTitle: string
  ctaText: string
  ctaStore: string
  ctaHome: string
  byAuthor: string
  loading: string
  notFoundTitle: string
  notFoundLead: string
  categoryLabels: Record<string, string>
}

const categoryLabelsPt: Record<string, string> = {
  Destinations: 'Destinos',
  Guides: 'Guias',
  Coaching: 'Coaching',
  'Case Studies': 'Casos',
}

const categoryLabelsEn: Record<string, string> = {
  Destinations: 'Destinations',
  Guides: 'Guides',
  Coaching: 'Coaching',
  'Case Studies': 'Case studies',
}

const categoryLabelsEs: Record<string, string> = {
  Destinations: 'Destinos',
  Guides: 'Guías',
  Coaching: 'Coaching',
  'Case Studies': 'Casos',
}

const categoryLabelsFr: Record<string, string> = {
  Destinations: 'Destinations',
  Guides: 'Guides',
  Coaching: 'Coaching',
  'Case Studies': 'Études de cas',
}

const pt: BlogCopy = {
  metaTitle: 'Blog Padel1 — gear, treino e comunidade',
  metaDescription:
    'Artigos Padel1 sobre produto, loja, treino e comunidade. Dicas e novidades para jogadores e clubes.',
  navBlog: 'Blog',
  eyebrow: 'Blog Padel1',
  title: 'Ideias, produto e jogo',
  lead: 'Artigos da Padel1 Store e da app — gear, rotinas e o que move a comunidade.',
  allCategories: 'Tudo',
  searchPlaceholder: 'Pesquisar artigos…',
  searchLabel: 'Pesquisar',
  empty: 'Ainda não há artigos publicados. Volta em breve.',
  emptyPendingSchema:
    'O blog está pronto; falta activar o campo site no Supabase SE (SQL HUB-161).',
  readMore: 'Ler artigo →',
  backToBlog: '← Voltar ao blog',
  relatedTitle: 'Mais artigos',
  ctaEyebrow: 'Padel1 Store',
  ctaTitle: 'Equipamento e digitais',
  ctaText: 'Descobre raquetes, protectores, nutrição e packs na loja oficial.',
  ctaStore: 'Abrir Store',
  ctaHome: 'App jogador',
  byAuthor: 'Por',
  loading: 'A carregar…',
  notFoundTitle: 'Artigo não encontrado',
  notFoundLead: 'Este link pode ter expirado ou o artigo ainda não está publicado.',
  categoryLabels: categoryLabelsPt,
}

const en: BlogCopy = {
  metaTitle: 'Padel1 Blog — gear, training and community',
  metaDescription:
    'Padel1 articles on product, store, training and community. Tips and news for players and clubs.',
  navBlog: 'Blog',
  eyebrow: 'Padel1 Blog',
  title: 'Ideas, product and play',
  lead: 'Stories from the Padel1 Store and app — gear, routines and community.',
  allCategories: 'All',
  searchPlaceholder: 'Search articles…',
  searchLabel: 'Search',
  empty: 'No published articles yet. Check back soon.',
  emptyPendingSchema:
    'Blog UI is ready; enable the site column on Supabase SE (HUB-161 SQL).',
  readMore: 'Read article →',
  backToBlog: '← Back to blog',
  relatedTitle: 'More articles',
  ctaEyebrow: 'Padel1 Store',
  ctaTitle: 'Gear and digital',
  ctaText: 'Browse rackets, protectors, nutrition and packs in the official store.',
  ctaStore: 'Open Store',
  ctaHome: 'Player app',
  byAuthor: 'By',
  loading: 'Loading…',
  notFoundTitle: 'Article not found',
  notFoundLead: 'This link may be outdated or the article is not published yet.',
  categoryLabels: categoryLabelsEn,
}

const es: BlogCopy = {
  metaTitle: 'Blog Padel1 — material, entrenamiento y comunidad',
  metaDescription:
    'Artículos Padel1 sobre producto, tienda, entrenamiento y comunidad. Consejos y novedades.',
  navBlog: 'Blog',
  eyebrow: 'Blog Padel1',
  title: 'Ideas, producto y juego',
  lead: 'Artículos de la Padel1 Store y la app — material, rutinas y comunidad.',
  allCategories: 'Todo',
  searchPlaceholder: 'Buscar artículos…',
  searchLabel: 'Buscar',
  empty: 'Aún no hay artículos publicados. Vuelve pronto.',
  emptyPendingSchema:
    'El blog está listo; falta activar la columna site en Supabase SE (SQL HUB-161).',
  readMore: 'Leer artículo →',
  backToBlog: '← Volver al blog',
  relatedTitle: 'Más artículos',
  ctaEyebrow: 'Padel1 Store',
  ctaTitle: 'Material y digitales',
  ctaText: 'Descubre palas, protectores, nutrición y packs en la tienda oficial.',
  ctaStore: 'Abrir Store',
  ctaHome: 'App jugador',
  byAuthor: 'Por',
  loading: 'Cargando…',
  notFoundTitle: 'Artículo no encontrado',
  notFoundLead: 'Este enlace puede haber caducado o el artículo aún no está publicado.',
  categoryLabels: categoryLabelsEs,
}

const fr: BlogCopy = {
  metaTitle: 'Blog Padel1 — matériel, entraînement et communauté',
  metaDescription:
    'Articles Padel1 sur le produit, la boutique, l’entraînement et la communauté.',
  navBlog: 'Blog',
  eyebrow: 'Blog Padel1',
  title: 'Idées, produit et jeu',
  lead: 'Articles de la Padel1 Store et de l’app — matériel, routines et communauté.',
  allCategories: 'Tout',
  searchPlaceholder: 'Rechercher des articles…',
  searchLabel: 'Rechercher',
  empty: 'Pas encore d’articles publiés. Revenez bientôt.',
  emptyPendingSchema:
    'Le blog est prêt ; activez la colonne site sur Supabase SE (SQL HUB-161).',
  readMore: 'Lire l’article →',
  backToBlog: '← Retour au blog',
  relatedTitle: 'Plus d’articles',
  ctaEyebrow: 'Padel1 Store',
  ctaTitle: 'Matériel et digital',
  ctaText: 'Découvrez raquettes, protecteurs, nutrition et packs dans la boutique officielle.',
  ctaStore: 'Ouvrir Store',
  ctaHome: 'App joueur',
  byAuthor: 'Par',
  loading: 'Chargement…',
  notFoundTitle: 'Article introuvable',
  notFoundLead: 'Ce lien est peut‑être obsolète ou l’article n’est pas encore publié.',
  categoryLabels: categoryLabelsFr,
}

const BY_LANG: Record<Language, BlogCopy> = { pt, en, es, fr }

export function getBlogCopy(lang: Language): BlogCopy {
  return BY_LANG[lang] || en
}

export function blogDateLocale(lang: Language): string {
  if (lang === 'pt') return 'pt-PT'
  if (lang === 'es') return 'es-ES'
  if (lang === 'fr') return 'fr-FR'
  return 'en-GB'
}
