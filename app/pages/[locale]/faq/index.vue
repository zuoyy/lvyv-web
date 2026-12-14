<template>
  <FaqDocumentShell
    v-if="landing"
    :locale="locale"
    :locale-path="localePath"
    :landing="landing"
    :navigation="navigation || []"
    :manifest="manifest || []"
  />
</template>

<script setup lang="ts">
const route = useRoute()
const rawLocale = String(route.params.locale).toLowerCase()
const locale = rawLocale === 'zh' ? 'zh-CN' : rawLocale === 'en' ? 'en-US' : null
if (!locale) throw createError({ statusCode: 404, statusMessage: 'Locale not found' })

const localePath = rawLocale
const { getLanding, getManifest, getNavigation } = useContentApi()
const other = locale === 'en-US' ? 'zh-CN' : 'en-US'
const [{ data: landing, error: landingError }, { data: manifest, error: manifestError }, { data: navigation }, { data: alternate }] = await Promise.all([
  useAsyncData(`faq-landing-${locale}`, () => getLanding(locale)),
  useAsyncData(`docs-manifest-${locale}`, () => getManifest(locale)),
  useAsyncData(`docs-nav-${locale}`, () => getNavigation(locale)),
  useAsyncData(`faq-landing-${other}`, () => getLanding(other))
])
if (manifestError.value || (landingError.value && landingError.value.statusCode !== 404)) {
  throw createError({ statusCode: 503, statusMessage: 'FAQ unavailable' })
}
if (!landing.value) throw createError({ statusCode: 404, statusMessage: 'FAQ landing page not configured' })
const title = landing.value.seoTitle?.trim() || landing.value.title
const description = [landing.value.seoDescription, landing.value.introHtml, title,
  locale === 'zh-CN' ? '浏览旅遇帮助文档，了解中国旅行与旅遇服务。' : 'Browse Lvyv help articles for travel in China and Lvyv services.']
  .map(value => stripHtml(value || '').replace(/&nbsp;|&#160;/gi, ' ').trim())
  .find(Boolean)!.slice(0, 160)
const path = `/${localePath}/faq/`
const localePaths: Record<string, string> = { 'en-US': 'en', 'zh-CN': 'zh' }
const availableLocales = landing.value.indexable ? [locale, ...(alternate.value?.indexable ? [other] : [])] : []

useLvyvSeo({
  lang: locale,
  title: locale === 'zh-CN' ? '常见问题 - LVYV Travel' : 'FAQ - LVYV Travel',
  description,
  path,
  noindex: !landing.value.indexable,
  noindexFollow: true,
  alternates: [
    ...(availableLocales.includes('en-US') ? [{ hreflang: 'x-default', path: '/en/faq/' }] : []),
    ...availableLocales.filter(item => localePaths[item]).map(item => ({
      hreflang: item,
      path: `/${localePaths[item]}/faq/`
    }))
  ],
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${absoluteUrl(path)}#collection`,
      name: landing.value.title,
      description,
      url: absoluteUrl(path),
      isPartOf: { '@id': absoluteUrl('/#website') }
    },
    breadcrumbJsonLd([
      { name: locale === 'zh-CN' ? '首页' : 'Home', path: '/' },
      { name: locale === 'zh-CN' ? '帮助中心' : 'Help Center', path }
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: (manifest.value || []).filter(item => item.indexable !== false && item.categoryKey && (!item.canonicalUrl || item.canonicalUrl === absoluteUrl(faqArticlePath(localePath, item)))).map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteUrl(faqArticlePath(localePath, item)),
        name: item.title
      }))
    }
  ]
})
</script>
