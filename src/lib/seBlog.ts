import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { SE_EDGE_ANON_KEY } from './saasTourCheckout'

/** SportsEvents Supabase — tabela `public.posts` (blog Hub). */
export const SE_SUPABASE_URL = 'https://tprbpeacicadsbmvxcqk.supabase.co'

export const BLOG_SITE = 'padel1' as const

export const BLOG_CATEGORIES = [
  'Destinations',
  'Guides',
  'Coaching',
  'Case Studies',
] as const

export type BlogCategory = (typeof BLOG_CATEGORIES)[number]

export type SeBlogPost = {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  cover_image: string | null
  category: BlogCategory | string
  meta_title: string | null
  meta_description: string | null
  published_at: string
  author_name: string
  site?: string
}

export type SeBlogListItem = Omit<SeBlogPost, 'content'>

const LIST_SELECT =
  'id, title, slug, excerpt, cover_image, category, meta_title, meta_description, published_at, author_name, site'

let client: SupabaseClient | null = null

function sePublicClient(): SupabaseClient {
  if (!client) {
    client = createClient(SE_SUPABASE_URL, SE_EDGE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return client
}

function isMissingSiteColumn(message: string | undefined): boolean {
  if (!message) return false
  const m = message.toLowerCase()
  return (
    m.includes('posts.site') ||
    (m.includes('column') && m.includes('site') && m.includes('does not exist'))
  )
}

function nowIso() {
  return new Date().toISOString()
}

export function isBlogCategory(value: string | null | undefined): value is BlogCategory {
  return BLOG_CATEGORIES.includes(value as BlogCategory)
}

export function formatBlogDate(iso: string, locale = 'pt-PT'): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(iso))
  } catch {
    return iso.slice(0, 10)
  }
}

export async function listPadel1BlogPosts(opts?: {
  category?: BlogCategory | null
  q?: string | null
  limit?: number
}): Promise<{ posts: SeBlogListItem[]; siteColumnMissing: boolean }> {
  try {
    let query = sePublicClient()
      .from('posts')
      .select(LIST_SELECT)
      .eq('site', BLOG_SITE)
      .not('published_at', 'is', null)
      .lte('published_at', nowIso())
      .order('published_at', { ascending: false })

    if (opts?.category) query = query.eq('category', opts.category)
    if (opts?.q?.trim()) {
      const term = opts.q.trim().replace(/%/g, '')
      query = query.or(
        `title.ilike.%${term}%,excerpt.ilike.%${term}%,meta_description.ilike.%${term}%`
      )
    }
    if (opts?.limit) query = query.limit(opts.limit)

    const { data, error } = await query
    if (error) {
      if (isMissingSiteColumn(error.message)) {
        console.warn('[seBlog] posts.site em falta — corre SQL HUB-161 no SE')
        return { posts: [], siteColumnMissing: true }
      }
      console.error('[seBlog] listPadel1BlogPosts', error.message)
      return { posts: [], siteColumnMissing: false }
    }
    return { posts: (data || []) as SeBlogListItem[], siteColumnMissing: false }
  } catch (e) {
    console.error('[seBlog] listPadel1BlogPosts', e)
    return { posts: [], siteColumnMissing: false }
  }
}

export async function getPadel1BlogPostBySlug(
  slug: string
): Promise<{ post: SeBlogPost | null; siteColumnMissing: boolean }> {
  try {
    const { data, error } = await sePublicClient()
      .from('posts')
      .select('*')
      .eq('site', BLOG_SITE)
      .eq('slug', slug)
      .not('published_at', 'is', null)
      .lte('published_at', nowIso())
      .maybeSingle()

    if (error) {
      if (isMissingSiteColumn(error.message)) {
        console.warn('[seBlog] posts.site em falta — corre SQL HUB-161 no SE')
        return { post: null, siteColumnMissing: true }
      }
      console.error('[seBlog] getPadel1BlogPostBySlug', error.message)
      return { post: null, siteColumnMissing: false }
    }
    return { post: (data as SeBlogPost) || null, siteColumnMissing: false }
  } catch (e) {
    console.error('[seBlog] getPadel1BlogPostBySlug', e)
    return { post: null, siteColumnMissing: false }
  }
}
