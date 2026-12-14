import { faqIndexable, faqPath } from '../../shared/utils/faqSeo'
import type { H3Event } from 'h3'

interface ApiResult<T> {
  code: number
  data: T
}

interface FaqManifestItem {
  contentKey: string
  categoryKey: string
  lastmod?: string
  indexable?: boolean
  canonicalUrl?: string
}

interface FaqLanding {
  indexable?: boolean
  availableLocales?: string[]
}

const ORIGIN = 'https://www.lvyv.com'
const FAQ_LOCALES = [
  { api: 'en-US', path: 'en' },
  { api: 'zh-CN', path: 'zh' }
]

export async function buildFaqSitemap(event: H3Event, localeApi: string, localePath: string) {
  const config = useRuntimeConfig(event)
  const base = String(config.contentApiBase || 'http://127.0.0.1:8088/web-api').replace(/\/$/, '')
  const [manifests, landings] = await Promise.all([loadFaqManifests(base), loadFaqLandings(base)])
  const current = (manifests[localeApi] || []).filter(item => faqIndexable(localePath, item))

  const publishedLocaleEntries = FAQ_LOCALES.filter(locale => landings[locale.api]?.indexable)
  const urls = [
    ...(landings[localeApi]?.indexable
      ? [sitemapUrl(`${ORIGIN}/${localePath}/faq/`, undefined, publishedLocaleEntries.map(locale => ({
          hreflang: locale.api,
          href: `${ORIGIN}/${locale.path}/faq/`
        })), publishedLocaleEntries.some(item => item.path === 'en') ? `${ORIGIN}/en/faq/` : undefined)]
      : []),
    ...current.map(item => {
      const alternates = FAQ_LOCALES.flatMap(locale => {
        const translation = manifests[locale.api]?.find(candidate =>
          candidate.contentKey === item.contentKey && faqIndexable(locale.path, candidate))
        return translation ? [{ hreflang: locale.api, href: ORIGIN + faqPath(locale.path, translation) }] : []
      })
      return sitemapUrl(ORIGIN + faqPath(localePath, item), item.lastmod, alternates)
    })
  ]

  if (!urls.length) throw createError({ statusCode: 503, statusMessage: 'Empty FAQ sitemap' })
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=300, stale-while-revalidate=3600')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`
}

async function loadFaqManifests(base: string) {
  const entries = await Promise.all(FAQ_LOCALES.map(async (locale) => {
    try {
      const result = await $fetch<ApiResult<FaqManifestItem[]>>(`${base}/content/docs/${encodeURIComponent(locale.api)}/manifest`)
      if (result.code !== 200 || !Array.isArray(result.data)) throw new Error()
      return [locale.api, result.data] as const
    } catch {
      throw createError({ statusCode: 503, statusMessage: 'FAQ source unavailable' })
    }
  }))
  return Object.fromEntries(entries) as Record<string, FaqManifestItem[]>
}

async function loadFaqLandings(base: string) {
  const entries = await Promise.all(FAQ_LOCALES.map(async (locale) => {
    try {
      const result = await $fetch<ApiResult<FaqLanding>>(`${base}/content/docs/${encodeURIComponent(locale.api)}/landing-page`)
      if (result.code !== 200 || !result.data) throw new Error()
      return [locale.api, result.data] as const
    } catch {
      throw createError({ statusCode: 503, statusMessage: 'FAQ source unavailable' })
    }
  }))
  return Object.fromEntries(entries) as Record<string, FaqLanding | null>
}

function sitemapUrl(
  loc: string,
  lastmod?: string,
  alternates: Array<{ hreflang: string; href: string }> = [],
  xDefault?: string
) {
  const lastmodTag = lastmod ? `<lastmod>${escapeXml(new Date(lastmod).toISOString())}</lastmod>` : ''
  const alternateTags = [
    ...alternates.map(item => `<xhtml:link rel="alternate" hreflang="${escapeXml(item.hreflang)}" href="${escapeXml(item.href)}" />`),
    ...(xDefault ? [`<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(xDefault)}" />`] : [])
  ]
  return `<url><loc>${escapeXml(loc)}</loc>${lastmodTag}${alternateTags.join('')}</url>`
}

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export async function loadActivityCodes(event: H3Event) {
  const base = useRuntimeConfig(event).contentApiBase.replace(/\/$/, '')
  const codes = new Set<string>()
  const unavailable = () => createError({ statusCode: 503, statusMessage: 'Activity index unavailable' })
  // 只读取已发布的活动编码，后端按编码游标分页，不拉取正文和客服资料。
  let after = ''
  while (true) {
    const response = await $fetch<{ code: number; data: string[] }>(base + '/luxury/activity/sitemap/codes', {
      query: { after }, timeout: 10000, retry: 0
    }).catch(() => { throw unavailable() })
    if (response?.code !== 200 || !Array.isArray(response.data)) throw unavailable()
    if (!response.data.length) break
    for (const code of response.data) {
      if (typeof code !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(code) || codes.has(code) || codes.size >= 50000) throw unavailable()
      codes.add(code)
      after = code
    }
  }
  return codes
}
