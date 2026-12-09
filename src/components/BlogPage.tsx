import { FormEvent, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ChevronRight, Globe, HelpCircle, Search, ShoppingBag } from 'lucide-react'
import { useI18n } from '../lib/i18nContext'
import { blogDateLocale, getBlogCopy } from '../lib/blogI18n'
import {
  BLOG_CATEGORIES,
  formatBlogDate,
  getPadel1BlogPostBySlug,
  isBlogCategory,
  listPadel1BlogPosts,
  type BlogCategory,
  type SeBlogListItem,
  type SeBlogPost,
} from '../lib/seBlog'
import { getPlayerLandingCopy } from '../lib/playerLandingI18n'
import { blogPath, clubsPath, organizersPath, PADEL1_STORE_URL } from '../lib/store'
import type { Language } from '../lib/translations'

function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#E11D48]">{children}</p>
  )
}

function categoryLabel(copy: ReturnType<typeof getBlogCopy>, category: string) {
  return copy.categoryLabels[category] || category
}

function BlogShell({
  children,
  active = 'blog',
}: {
  children: ReactNode
  active?: 'blog' | 'home'
}) {
  const { t, language, setLanguage, languageFlags } = useI18n()
  const c = getBlogCopy(language)
  const landing = getPlayerLandingCopy(language)
  const [showLangPicker, setShowLangPicker] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const switchLang = (lang: Language) => {
    setLanguage(lang)
    setShowLangPicker(false)
    const path = window.location.pathname || '/blog'
    const slugMatch = path.match(/\/blog\/([^/]+)\/?$/)
    const slug = slugMatch ? decodeURIComponent(slugMatch[1]) : undefined
    const next = blogPath(lang, slug)
    if (next !== path) window.history.replaceState({}, '', next)
  }

  return (
    <div
      className="min-h-screen bg-white text-[#0F172A]"
      style={{
        fontFamily: "'Manrope', system-ui, sans-serif",
        ['--font-display' as string]: "'Barlow Condensed', 'Manrope', sans-serif",
      }}
    >
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="/" className="flex min-w-0 items-center gap-2">
            <img src="/logo.png" alt="Padel1" className="h-9 w-auto max-w-[11rem] sm:h-10 sm:max-w-[13rem]" />
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label={c.navBlog}>
            <a href="/" className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              Padel1
            </a>
            <a
              href={blogPath(language)}
              className={`px-3 py-2 text-sm font-semibold transition ${
                active === 'blog' ? 'text-[#E11D48]' : 'text-slate-600 hover:text-[#E11D48]'
              }`}
            >
              {c.navBlog}
            </a>
            <a href={clubsPath(language)} className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]">
              {landing.navClubs}
            </a>
            <a
              href={organizersPath(language)}
              className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]"
            >
              {landing.navOrganizers}
            </a>
            <a
              href={PADEL1_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#E11D48]"
            >
              {landing.navStore}
            </a>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLangPicker(!showLangPicker)}
                className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm text-slate-600 transition hover:bg-rose-50 hover:text-[#E11D48] sm:px-3"
                aria-expanded={showLangPicker}
                aria-label={t.login.chooseLanguage}
              >
                <Globe className="h-4 w-4" />
                <span className="hidden sm:inline">{languageFlags[language]}</span>
              </button>
              {showLangPicker && (
                <div className="absolute right-0 top-full z-50 mt-1 min-w-[120px] rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                  {(['pt', 'en', 'es', 'fr'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => switchLang(lang)}
                      className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm hover:bg-rose-50 ${
                        language === lang ? 'font-bold text-[#E11D48]' : 'text-slate-700'
                      }`}
                    >
                      <span>{languageFlags[lang]}</span>
                      <span>{lang.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <a
              href="/login"
              className="rounded-xl bg-[#E11D48] px-3 py-2 text-sm font-bold text-white shadow-sm shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-[#DC2626] sm:px-4"
            >
              {t.landing?.footerLogin || 'Entrar'}
            </a>
            <button
              type="button"
              className="rounded-lg p-2 text-slate-600 hover:bg-rose-50 lg:hidden"
              aria-label="Menu"
              onClick={() => setMobileNavOpen((v) => !v)}
            >
              <span className="block h-0.5 w-5 bg-current mb-1" />
              <span className="block h-0.5 w-5 bg-current mb-1" />
              <span className="block h-0.5 w-5 bg-current" />
            </button>
          </div>
        </div>
        {mobileNavOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {[
                ['/', 'Padel1'],
                [blogPath(language), c.navBlog],
                [clubsPath(language), landing.navClubs],
                [organizersPath(language), landing.navOrganizers],
                [PADEL1_STORE_URL, landing.navStore],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>
      {children}
      <footer className="border-t border-slate-200 bg-white py-10 text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <img src="/logo.png" alt="Padel1" className="mb-2 h-8 w-auto max-w-[10rem]" />
            <p className="max-w-sm text-sm leading-relaxed">{c.lead}</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <a href="https://padel1.app/help/" className="inline-flex items-center gap-1 hover:text-[#E11D48]">
              <HelpCircle className="h-3.5 w-3.5" /> Help
            </a>
            <a href="mailto:info@padel1.app" className="hover:text-[#E11D48]">
              info@padel1.app
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

function BlogCard({
  post,
  language,
  readMore,
  categoryLabelText,
}: {
  post: SeBlogListItem
  language: Language
  readMore: string
  categoryLabelText: string
}) {
  const href = blogPath(language, post.slug)
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-lg hover:shadow-rose-100/60">
      <a href={href} className="relative block aspect-[16/10] overflow-hidden bg-[#F8FAFC]">
        {post.cover_image ? (
          <img
            src={post.cover_image}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-rose-100 to-[#F8FAFC]" />
        )}
        <span className="absolute left-3 top-3 rounded-full border border-rose-200 bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E11D48] backdrop-blur-sm">
          {categoryLabelText}
        </span>
      </a>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <time
          dateTime={post.published_at}
          className="text-[11px] font-semibold uppercase tracking-wider text-slate-400"
        >
          {formatBlogDate(post.published_at, blogDateLocale(language))}
        </time>
        <h2
          className="text-lg font-bold leading-snug text-[#0F172A] transition group-hover:text-[#E11D48]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <a href={href}>{post.title}</a>
        </h2>
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
        <a href={href} className="mt-auto pt-2 text-sm font-bold text-[#E11D48] hover:underline">
          {readMore}
        </a>
      </div>
    </article>
  )
}

export default function BlogPage({ slug }: { slug?: string | null }) {
  if (slug) return <BlogArticlePage slug={slug} />
  return <BlogIndexPage />
}

function BlogIndexPage() {
  const { language } = useI18n()
  const c = getBlogCopy(language)
  const [posts, setPosts] = useState<SeBlogListItem[] | null>(null)
  const [siteColumnMissing, setSiteColumnMissing] = useState(false)
  const [category, setCategory] = useState<BlogCategory | null>(null)
  const [q, setQ] = useState('')
  const [qDraft, setQDraft] = useState('')

  useEffect(() => {
    document.title = c.metaTitle
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', c.metaDescription)
  }, [c.metaDescription, c.metaTitle])

  useEffect(() => {
    let cancelled = false
    setPosts(null)
    listPadel1BlogPosts({ category, q: q || null }).then((res) => {
      if (cancelled) return
      setPosts(res.posts)
      setSiteColumnMissing(res.siteColumnMissing)
    })
    return () => {
      cancelled = true
    }
  }, [category, q])

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    setQ(qDraft.trim())
  }

  return (
    <BlogShell>
      <main>
        <section className="relative overflow-hidden border-b border-slate-100">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-24 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-rose-200/40 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(225,29,72,0.06),transparent_42%)]" />
          </div>
          <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-12 sm:pb-12 sm:pt-16">
            <SectionEyebrow>{c.eyebrow}</SectionEyebrow>
            <h1
              className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {c.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{c.lead}</p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategory(null)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    !category
                      ? 'bg-[#E11D48] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:text-[#E11D48]'
                  }`}
                >
                  {c.allCategories}
                </button>
                {BLOG_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      category === cat
                        ? 'bg-[#E11D48] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:text-[#E11D48]'
                    }`}
                  >
                    {categoryLabel(c, cat)}
                  </button>
                ))}
              </div>
              <form onSubmit={onSearch} className="flex w-full max-w-sm gap-2">
                <label className="sr-only" htmlFor="blog-q">
                  {c.searchLabel}
                </label>
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="blog-q"
                    value={qDraft}
                    onChange={(e) => setQDraft(e.target.value)}
                    placeholder={c.searchPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-sm outline-none ring-[#E11D48]/30 focus:border-rose-300 focus:ring-2"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[#E11D48] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#DC2626]"
                >
                  {c.searchLabel}
                </button>
              </form>
            </div>
          </div>
        </section>

        <section className="bg-[#F8FAFC] py-12 sm:py-14">
          <div className="mx-auto max-w-6xl px-4">
            {posts === null ? (
              <p className="text-slate-500">{c.loading}</p>
            ) : posts.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-rose-200 bg-white px-6 py-12 text-center text-slate-600">
                {siteColumnMissing ? c.emptyPendingSchema : c.empty}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {posts.map((post) => (
                  <BlogCard
                    key={post.id}
                    post={post}
                    language={language}
                    readMore={c.readMore}
                    categoryLabelText={categoryLabel(c, String(post.category))}
                  />
                ))}
              </div>
            )}

            <div className="mt-14 overflow-hidden rounded-3xl border border-rose-100 bg-white p-8 shadow-sm sm:p-10">
              <SectionEyebrow>{c.ctaEyebrow}</SectionEyebrow>
              <h2
                className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {c.ctaTitle}
              </h2>
              <p className="mt-3 max-w-xl text-slate-600">{c.ctaText}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={PADEL1_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#E11D48] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#DC2626]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {c.ctaStore}
                </a>
                <a
                  href="/"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#0F172A] transition hover:border-rose-200 hover:text-[#E11D48]"
                >
                  {c.ctaHome}
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </BlogShell>
  )
}

function BlogArticlePage({ slug }: { slug: string }) {
  const { language } = useI18n()
  const c = getBlogCopy(language)
  const [post, setPost] = useState<SeBlogPost | null | undefined>(undefined)
  const [related, setRelated] = useState<SeBlogListItem[]>([])
  const [siteColumnMissing, setSiteColumnMissing] = useState(false)

  useEffect(() => {
    let cancelled = false
    setPost(undefined)
    getPadel1BlogPostBySlug(slug).then(async (res) => {
      if (cancelled) return
      setSiteColumnMissing(res.siteColumnMissing)
      setPost(res.post)
      if (res.post) {
        document.title = res.post.meta_title || `${res.post.title} · Padel1`
        const meta = document.querySelector('meta[name="description"]')
        if (meta) {
          meta.setAttribute(
            'content',
            res.post.meta_description || res.post.excerpt || c.metaDescription
          )
        }
        const relatedRes = await listPadel1BlogPosts({
          category: isBlogCategory(res.post.category) ? res.post.category : null,
          limit: 4,
        })
        if (!cancelled) {
          setRelated(relatedRes.posts.filter((p) => p.id !== res.post!.id).slice(0, 3))
        }
      } else {
        document.title = c.notFoundTitle
      }
    })
    return () => {
      cancelled = true
    }
  }, [slug, c.metaDescription, c.notFoundTitle])

  const html = useMemo(() => {
    if (!post?.content) return ''
    // Conteúdo vem do Hub (HTML editorial). Remover scripts óbvios.
    return post.content.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
  }, [post?.content])

  return (
    <BlogShell>
      <main className="bg-[#F8FAFC]">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
          <a href={blogPath(language)} className="text-sm font-bold text-[#E11D48] hover:underline">
            {c.backToBlog}
          </a>

          {post === undefined ? (
            <p className="mt-10 text-slate-500">{c.loading}</p>
          ) : post === null ? (
            <div className="mt-10 rounded-2xl border border-dashed border-rose-200 bg-white px-6 py-12 text-center">
              <h1
                className="text-3xl font-extrabold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {c.notFoundTitle}
              </h1>
              <p className="mt-3 text-slate-600">
                {siteColumnMissing ? c.emptyPendingSchema : c.notFoundLead}
              </p>
            </div>
          ) : (
            <article className="mt-6">
              <header className="mb-8">
                <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E11D48]">
                  {categoryLabel(c, String(post.category))}
                </span>
                <h1
                  className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#0F172A] sm:text-4xl md:text-5xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {post.title}
                </h1>
                <p className="mt-4 text-sm text-slate-500">
                  <time dateTime={post.published_at}>
                    {formatBlogDate(post.published_at, blogDateLocale(language))}
                  </time>
                  {post.author_name ? (
                    <>
                      {' · '}
                      {c.byAuthor} {post.author_name}
                    </>
                  ) : null}
                </p>
                {post.excerpt ? (
                  <p className="mt-5 text-lg leading-relaxed text-slate-600">{post.excerpt}</p>
                ) : null}
              </header>

              {post.cover_image ? (
                <div className="mb-10 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <img src={post.cover_image} alt={post.title} className="w-full object-cover" />
                </div>
              ) : null}

              <div
                className="blog-prose rounded-2xl border border-slate-200 bg-white px-5 py-8 text-base leading-relaxed text-slate-700 sm:px-8 sm:py-10 [&_a]:font-semibold [&_a]:text-[#E11D48] [&_h2]:mt-8 [&_h2]:font-extrabold [&_h2]:text-[#0F172A] [&_h3]:mt-6 [&_h3]:font-bold [&_h3]:text-[#0F172A] [&_img]:my-6 [&_img]:rounded-xl [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-5"
                style={{ fontFamily: "'Manrope', system-ui, sans-serif" }}
                dangerouslySetInnerHTML={{ __html: html }}
              />

              {related.length > 0 ? (
                <section className="mt-14">
                  <h2
                    className="text-2xl font-extrabold tracking-tight"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {c.relatedTitle}
                  </h2>
                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    {related.map((p) => (
                      <BlogCard
                        key={p.id}
                        post={p}
                        language={language}
                        readMore={c.readMore}
                        categoryLabelText={categoryLabel(c, String(p.category))}
                      />
                    ))}
                  </div>
                </section>
              ) : null}
            </article>
          )}
        </div>
      </main>
    </BlogShell>
  )
}
