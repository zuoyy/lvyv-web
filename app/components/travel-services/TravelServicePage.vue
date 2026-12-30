<template>
  <div>
    <div v-if="bookableSections" ref="pageRoot" class="travel-service-page">
      <main class="travel-service-detail">
        <div class="travel-service-markup" v-html="bookableSections[0]" />
        <slot name="after-hero" :request-quote="requestQuote" />
        <div class="travel-service-markup" v-html="bookableSections[1]" />
      </main>
    </div>
    <div v-else ref="pageRoot" class="travel-service-page" v-html="pageMarkup" />
    <Teleport v-if="formHost" :to="formHost">
      <TravelServiceRequestForm ref="requestForm" :key="String(route.query.lang)" :slug="slug" :resume="route.query.resume === '1'" :zh="route.query.lang === 'zh'" />
    </Teleport>
    <EncounterHomeFooter />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useLvyvSeo, webPageJsonLd } from '~/composables/useSeo'
import TravelServiceRequestForm from '~/components/travel-services/TravelServiceRequestForm.vue'

const pageLoaders = {
  'airport-pickup': () => import('~/data/travel-services/airport-pickup.json').then(module => module.default),
  'private-charter': () => import('~/data/travel-services/private-charter.json').then(module => module.default),
  'local-guide': () => import('~/data/travel-services/local-guide.json').then(module => module.default),
  'dedicated-concierge-consulting-assistance': () => import('~/data/travel-services/dedicated-concierge-consulting-assistance.json').then(module => module.default),
  'flights-hotels': () => import('~/data/travel-services/flights-hotels.json').then(module => module.default),
}
const props = defineProps<{ slug: keyof typeof pageLoaders; detailsTarget?: 'details' | 'bookable' }>()
const page = await pageLoaders[props.slug]()
function replaceDivElement(source: string, selector: string, replacement: string) {
  const start = source.indexOf(selector)
  if (start < 0) return source
  const firstTagEnd = source.indexOf('>', start)
  const openingStart = source.lastIndexOf('<div', firstTagEnd)
  const tokens = /<\/?div\b[^>]*>/g
  tokens.lastIndex = openingStart
  let depth = 0
  let token: RegExpExecArray | null
  while ((token = tokens.exec(source))) {
    depth += token[0].startsWith('</') ? -1 : 1
    if (depth === 0) return `${source.slice(0, openingStart)}${replacement}${source.slice(tokens.lastIndex)}`
  }
  return source
}
const pageMarkup = replaceDivElement(
  replaceDivElement(page.markup, 'class="req-formwrap"', '<div class="req-formwrap"><div id="req-form-mount"></div></div>'),
  'id="reqModal"', '',
)
const serviceBody = useSlots()['after-hero']
  ? pageMarkup.match(/^<main class="travel-service-detail">([\s\S]*)<\/main>\s*$/)?.[1]
  : undefined
const hero = ['local-guide', 'private-charter'].includes(props.slug)
  ? serviceBody?.match(/<section\b[^>]*\bid="hero"[\s\S]*?<\/section>/)
  : undefined
const splitOffset = hero
  ? (hero.index ?? 0) + hero[0].length
  : serviceBody?.search(/<section\b[^>]*\bid="details"/) ?? -1
const bookableSections = serviceBody && splitOffset >= 0
  ? [serviceBody.slice(0, splitOffset), serviceBody.slice(splitOffset)]
  : undefined
const pageRoot = ref<HTMLElement | null>(null)
const formHost = shallowRef<HTMLElement>()
const requestForm = useTemplateRef('requestForm')
const route = useRoute()
function requestQuote(city: string, packageName: string, badge: string) {
  requestForm.value?.prefillPackage(city, packageName, badge)
  formHost.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function syncDetailsLink() {
  const root = pageRoot.value
  if (!root) return
  const hasBookableSection = props.detailsTarget === 'bookable' && root.querySelector('#bookable')
  const target = hasBookableSection ? 'bookable' : 'details'
  root.querySelector<HTMLAnchorElement>('.hero-btns .btn-book[href="#details"], .hero-btns .btn-book[href="#bookable"]')?.setAttribute('href', `#${target}`)
  if (hasBookableSection && window.location.hash === '#bookable') {
    hasBookableSection.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
}
let cleanup: (() => void) | undefined
const layoutCalibration = `
.travel-service-markup{display:contents}
.travel-service-page .req-copy{display:grid;grid-template-columns:minmax(0,820px);justify-content:center;padding:48px 24px 40px}
.travel-service-page .req-badge{justify-self:start;max-width:100%;text-align:center;overflow-wrap:anywhere}
.travel-service-page .hero-eyebrow{display:table}
.travel-service-page .tl-time{display:block;width:max-content}
.travel-service-page .tl-phase{vertical-align:top}
.travel-service-page .book-bar{position:fixed;left:0;right:0;bottom:0;z-index:1100}
.travel-service-page #request .req-formwrap{padding:40px 20px 56px;justify-content:center;background:#f4f5f1}
.travel-service-page #request .req-shell{width:100%;max-width:none;grid-template-columns:minmax(0,1fr)}
.travel-service-page #request{padding-inline:0}
`

useLvyvSeo({
  title: `${page.title} · LVYV Travel Services`,
  description: page.description,
  path: `/product/${page.slug}`,
  image: page.heroImage,
  imageAlt: page.title,
  jsonLd: webPageJsonLd(page.title, page.description, `/product/${page.slug}`),
})
useHead({
  style: [{ key: `travel-service-${page.slug}`, innerHTML: `${page.css}${layoutCalibration}` }],
})

onMounted(() => {
  const root = pageRoot.value
  if (!root) return
  syncDetailsLink()
  formHost.value = root.querySelector<HTMLElement>('#req-form-mount') ?? undefined
  const requestSection = root.querySelector<HTMLElement>('#request')
  let focusTimer: number | undefined
  let bookObserver: IntersectionObserver | undefined
  const previousScrollBehavior = document.documentElement.style.scrollBehavior
  const previousScrollPadding = document.documentElement.style.scrollPaddingTop
  document.documentElement.style.scrollBehavior = 'smooth'
  document.documentElement.style.scrollPaddingTop = '80px'
  const faqButtons = [...root.querySelectorAll<HTMLElement>('.faq-q')]
  const faqListeners = faqButtons.map(button => {
    const listener = () => {
      const item = button.closest('.faq-item')
      const wasOpen = item?.classList.contains('open') ?? false
      root.querySelectorAll('.faq-item').forEach(open => {
        open.classList.remove('open')
        open.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false')
      })
      if (!wasOpen && item) {
        item.classList.add('open')
        button.setAttribute('aria-expanded', 'true')
      }
    }
    button.addEventListener('click', listener)
    return () => button.removeEventListener('click', listener)
  })
  const requestButtons = [...root.querySelectorAll<HTMLElement>('[data-open-req]')]
  const requestListeners = requestButtons.map(button => {
    const listener = () => {
      formHost.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (focusTimer !== undefined) window.clearTimeout(focusTimer)
      focusTimer = window.setTimeout(() => formHost.value?.querySelector<HTMLElement>('button:not([disabled]),input:not([type=hidden]),select')?.focus({ preventScroll: true }), 460)
    }
    button.addEventListener('click', listener)
    return () => button.removeEventListener('click', listener)
  })
  const hero = root.querySelector<HTMLElement>('#hero')
  const bookBar = root.querySelector<HTMLElement>('.book-bar')
  if (hero && requestSection && bookBar && 'IntersectionObserver' in window) {
    const intersections = new Map<Element, boolean>()
    bookObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => intersections.set(entry.target, entry.isIntersecting))
      bookBar.classList.toggle('is-off', intersections.get(hero) === true || intersections.get(requestSection) === true)
    }, { threshold: 0.01 })
    bookObserver.observe(hero)
    bookObserver.observe(requestSection)
  }
  cleanup = () => {
    faqListeners.forEach(remove => remove())
    requestListeners.forEach(remove => remove())
    bookObserver?.disconnect()
    if (focusTimer !== undefined) window.clearTimeout(focusTimer)
    document.documentElement.style.scrollBehavior = previousScrollBehavior
    document.documentElement.style.scrollPaddingTop = previousScrollPadding
  }
})
watch(() => props.detailsTarget, syncDetailsLink, { flush: 'post' })
onBeforeUnmount(() => cleanup?.())
</script>
