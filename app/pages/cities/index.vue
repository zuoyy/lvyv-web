<template>
  <main class="cities-page" :style="{ '--navh': `${navHeight}px` }">
    <section id="top" class="cities-hero">
      <div class="cities-hero-media"><img src="/images/cities/cities-hero.webp" alt="Shanghai’s Lujiazui skyline and the Oriental Pearl Tower at dusk, seen across the Huangpu River"></div>
      <div class="cities-container ch-in">
        <div class="ch-head">
          <span class="eyebrow">Cities</span>
          <h1 class="ch-title">Every city,<br>two ways <em>in</em>.</h1>
        </div>
        <div class="ch-body">
          <p class="ch-lede">Some trips are for seeing things. Some are for coming home healthier. We do both — same guides, same English, same no-shopping rule.</p>
          <p class="ch-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v.01M11 12h1v4h1"/></svg>Signature routes include a licensed practitioner, an English coordinator and a written report.</p>
        </div>
      </div>
    </section>

    <nav id="jump" class="jump" aria-label="Route types" :style="{ top: `${navHeight}px` }">
      <div class="cities-container jump-in">
        <a href="#signature" :class="{ on: activeSection === 'signature' }" @click.prevent="scrollTo('signature')">Signature<b>6</b></a>
        <a href="#classic" :class="{ on: activeSection === 'classic' }" @click.prevent="scrollTo('classic')">Classic<b>{{ classicCount }}</b></a>
      </div>
    </nav>

    <section id="signature" class="sig">
      <div class="cities-container">
        <div class="sig-head">
          <div>
            <span class="eyebrow">Signature · Light medical</span>
            <h2 class="sec-title">Travel that also<br><em>fixes</em> something.</h2>
            <p class="sec-lead">A check-up, an hour of acupuncture, a course of moxibustion — folded into days you were already going to spend in China. Three to six days, one city, no hospital corridors without someone who speaks English.</p>
          </div>
          <ul class="sig-facts">
            <li><b>Practitioners</b><span>Licensed TCM and Western clinics</span></li>
            <li><b>Report</b><span>Same day, written in English</span></li>
            <li><b>Group size</b><span>Private, 1–4 people</span></li>
            <li><b>Booking</b><span>3 weeks ahead advised</span></li>
          </ul>
        </div>

        <div class="sig-grid">
          <NuxtLink
            v-for="route in signatureRoutes"
            :key="route.code"
            :to="signatureHref(route)"
            class="sg-card"
            :class="`sg-card--${route.layout}`"
          >
            <img :src="`/images/cities/${route.image}`" :alt="route.alt" loading="lazy" decoding="async">
            <span class="sg-tag" :class="route.tagTone">{{ route.tag }}</span>
            <span class="sg-days">{{ route.days }}</span>
            <div class="sg-body">
              <h3>{{ signatureContent(route).title }}</h3>
              <span v-if="signatureContent(route).subtitle" class="sg-sub">{{ signatureContent(route).subtitle }}</span>
              <p class="sg-quote">{{ signatureContent(route).summary }}</p>
              <div v-if="signatureContent(route).tags.length" class="sg-chips"><span v-for="tag in signatureContent(route).tags" :key="tag">{{ tag }}</span></div>
              <div class="sg-foot">
                <span class="sg-price"><b>{{ signatureCard(route).value }}</b><i v-if="signatureCard(route).priceNote">{{ signatureCard(route).priceNote }}</i></span>
                <span class="sg-go">{{ signatureCard(route).action }}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <section id="classic" class="classic">
      <div class="cities-container">
        <div class="cl-head">
          <div><span class="eyebrow">Classic</span><h2 class="sec-title">The routes<br>we walk most.</h2></div>
          <p class="sec-lead">Private guides, small groups, no shopping stops. Fixed departures, fixed prices, a real person on the ground. More routes are on the way — these are the ones we run most.</p>
        </div>
        <div v-if="classicStatus === 'pending' && !activities.length" class="ct-state" role="status">Loading routes…</div>
        <div v-else-if="classicStatus === 'error' && !activities.length" class="ct-state" role="status">
          Routes could not be loaded. <button type="button" @click="refreshActivities">Try again</button>
        </div>
        <div v-else-if="!activities.length" class="ct-state" role="status">
          No English itineraries are available yet. <NuxtLink to="/wish">Write your wish</NuxtLink>
        </div>
        <div v-else class="ct-grid">
          <NuxtLink v-for="activity in activities" :key="activity.code" class="rt-card" :to="activity.href">
            <img :src="activity.image" :alt="activity.title || activity.city || 'China route'" loading="lazy" @error="useClassicFallback">
            <span v-if="activity.days" class="rt-badge">{{ activity.days }}</span>
            <div class="rt-body" :class="{ 'rt-body--no-price': !activity.price }">
              <h4>{{ activity.city }}</h4>
              <b class="rt-route">{{ activity.title }}</b>
              <span v-if="activity.price" class="rt-price">{{ activity.price }}</span>
              <span class="rt-btn">View itinerary</span>
            </div>
          </NuxtLink>
        </div>
        <p class="cl-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v.01M11 12h1v4h1"/></svg>Every classic route can be shortened, extended or merged with a signature one — just tell us how many days you have.</p>
      </div>
    </section>

    <section class="closing">
      <div class="cities-container closing-in">
        <div><h3>Not sure which one is yours?</h3><p>One sentence is enough: where, what needs fixing, how many days. A real person reads it and writes back.</p></div>
        <NuxtLink class="btn" to="/wish">Write your wish<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h14"/><path d="M12.5 6.5L18 12l-5.5 5.5"/></svg></NuxtLink>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import type { TourProduct, CitiesActivity } from '~/utils/citiesPage'
import { citiesCatalogResultState, citiesCatalogStartState, mapClassicActivity, signatureCardDetails, signatureContent as resolveSignatureContent, signatureLandingPath, signatureRoutes } from '~/utils/citiesPage'
import { activityLink } from '~~/shared/utils/luxurySite'

interface ApiResult<T> { code: number; data: T; msg?: string }
interface ActivityPage { list: CitiesActivity[]; total: number }

definePageMeta({ scrollToTop: false })

const citiesScrollStorageKey = 'lvyv:cities:scroll-v1'

function saveCitiesScroll() {
  try {
    sessionStorage.setItem(citiesScrollStorageKey, String(window.scrollY))
  } catch {
    // 浏览器禁用存储时不影响页面导航。
  }
}

async function restoreCitiesScroll() {
  try {
    const savedScrollY = sessionStorage.getItem(citiesScrollStorageKey)
    if (savedScrollY === null) return
    const scrollY = Number(savedScrollY)
    if (!Number.isFinite(scrollY)) return
    await nextTick()
    requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: scrollY, behavior: 'instant' })))
  } catch {
    // 浏览器禁用存储时不影响页面导航。
  }
}

const activeSection = ref<'signature' | 'classic'>('signature')
const navHeight = ref(78)
const commerce = useCommerce()
const config = useRuntimeConfig()
const apiBase = computed(() => String(import.meta.server ? config.contentApiBase : config.public.apiBase || '/web-api').replace(/\/$/, ''))
const catalogStatus = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
const classicStatus = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
const catalog = ref<TourProduct[]>([])
const activities = ref<NonNullable<ReturnType<typeof mapClassicActivity>>[]>([])
const classicCount = ref(0)
let resizeObserver: ResizeObserver | undefined
let scrollFrame = 0
let removeScrollListener: (() => void) | undefined
let removeResizeListener: (() => void) | undefined

async function fetchActivities() {
  const pageSize = 50
  const maxPages = 5
  const allActivities: CitiesActivity[] = []
  let total = 0
  for (let page = 1; page <= maxPages; page++) {
    const response = await $fetch<ApiResult<ActivityPage>>(`/luxury/activity/published?language=en-US&productVisible=true&page=${page}&size=${pageSize}`, {
      baseURL: apiBase.value,
      timeout: 10_000,
      retry: 0,
    })
    if (response.code !== 0 && response.code !== 200) throw new Error(response.msg || 'Unable to load routes')
    const list = response.data?.list || []
    allActivities.push(...list)
    total = response.data?.total ?? allActivities.length
    if (allActivities.length >= total || list.length < pageSize) break
  }
  const mappedActivities = allActivities.map(mapClassicActivity).filter((item): item is NonNullable<ReturnType<typeof mapClassicActivity>> => Boolean(item))
  return {
    activities: mappedActivities
      .map(activity => ({ ...activity, href: activityLink(activity.code) })),
    total: mappedActivities.length,
  }
}

const { data: catalogData } = await useAsyncData('cities-catalog-v2', async () => {
  catalogStatus.value = 'pending'
  try {
    const products = await commerce.products()
    catalogStatus.value = 'success'
    return { products, status: 'success' as const }
  } catch {
    catalogStatus.value = 'error'
    return { products: [], status: 'error' as const }
  }
}, { default: () => ({ products: [], status: 'idle' as const }) })
catalog.value = catalogData.value.products
catalogStatus.value = catalogData.value.status

const { data: classicData } = await useAsyncData('cities-classic-activities', async () => {
  classicStatus.value = 'pending'
  try {
    const result = await fetchActivities()
    classicStatus.value = 'success'
    return { ...result, status: 'success' as const }
  } catch {
    classicStatus.value = 'error'
    return { activities: [], total: 0, status: 'error' as const }
  }
}, { default: () => ({ activities: [], total: 0, status: 'idle' as const }) })
activities.value = classicData.value.activities
classicCount.value = classicData.value.total
classicStatus.value = classicData.value.status

function productFor(route: typeof signatureRoutes[number]) {
  return catalog.value.find(product => product.productCode === route.code)
}

function signatureContent(route: typeof signatureRoutes[number]) {
  return resolveSignatureContent(route, productFor(route))
}

function signatureCard(route: typeof signatureRoutes[number]) {
  return signatureCardDetails(route, catalogStatus.value, productFor(route))
}

function signatureHref(route: typeof signatureRoutes[number]) {
  return signatureLandingPath(route, productFor(route))
}

async function refreshCatalog() {
  catalogStatus.value = citiesCatalogStartState(catalog.value.length > 0)
  try {
    catalog.value = await commerce.products()
    catalogStatus.value = citiesCatalogResultState(true, true)
  } catch {
    catalogStatus.value = citiesCatalogResultState(catalog.value.length > 0, false)
  }
}

async function refreshActivities() {
  const hasActivities = activities.value.length > 0
  classicStatus.value = hasActivities ? 'success' : 'pending'
  try {
    const result = await fetchActivities()
    activities.value = result.activities
    classicCount.value = result.total
    classicStatus.value = 'success'
  } catch {
    classicStatus.value = hasActivities ? 'success' : 'error'
  }
}

onMounted(() => {
  void refreshCatalog()
  void refreshActivities()
  void restoreCitiesScroll()
  const navbar = document.querySelector<HTMLElement>('.navbar')
  const syncNav = () => {
    navHeight.value = navbar?.getBoundingClientRect().height || 78
  }
  const markSection = () => {
    if (scrollFrame) cancelAnimationFrame(scrollFrame)
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      const marker = window.innerHeight * 0.35
      const classic = document.getElementById('classic')
      activeSection.value = classic && classic.getBoundingClientRect().top <= marker ? 'classic' : 'signature'
      syncNav()
    })
  }
  syncNav()
  if (navbar) {
    resizeObserver = new ResizeObserver(syncNav)
    resizeObserver.observe(navbar)
  }
  window.addEventListener('scroll', markSection, { passive: true })
  window.addEventListener('resize', markSection, { passive: true })
  removeScrollListener = () => window.removeEventListener('scroll', markSection)
  removeResizeListener = () => window.removeEventListener('resize', markSection)
})

onBeforeRouteLeave(() => {
  saveCitiesScroll()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  removeScrollListener?.()
  removeResizeListener?.()
  if (scrollFrame) cancelAnimationFrame(scrollFrame)
})

function scrollTo(id: 'signature' | 'classic') {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
}

function useClassicFallback(event: Event) {
  const image = event.currentTarget as HTMLImageElement
  if (image.dataset.fallbackApplied === 'true' || new URL(image.src).pathname.endsWith('/images/cities/route-xian.webp')) {
    image.style.visibility = 'hidden'
    return
  }
  image.dataset.fallbackApplied = 'true'
  image.src = '/images/cities/route-xian.webp'
}

const seoTitle = 'Cities, two ways in | LVYV'
const seoDescription = 'Two ways into every city: signature routes that fold light medical care into the trip, and classic itineraries.'
useLvyvSeo({
  title: seoTitle,
  description: seoDescription,
  path: '/cities',
  image: '/images/cities/cities-hero.webp',
  imageAlt: 'Shanghai’s Lujiazui skyline and the Oriental Pearl Tower at dusk, seen across the Huangpu River',
  jsonLd: [webPageJsonLd(seoTitle, seoDescription, '/cities')],
})
</script>

<style scoped>
.cities-page{--white:#fff;--cream:#fdfff3;--paper:#f8f8f8;--lime:#cff380;--lime-deep:#b9e45c;--forest:#105446;--forest-deep:#0b3a30;--forest-ink:#0d2c25;--ink:#16332a;--muted:#54685c;--line:#e2e9e0;--line-soft:#eef3ec;--font-heading:'Didot','Bodoni Moda','Playfair Display',Georgia,'Songti SC',serif;--font-body:'Inter','Source Han Sans SC','Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;--font-ui:'Inter Tight','Inter','PingFang SC','Microsoft YaHei',sans-serif;--max:1200px;--ease:cubic-bezier(.22,.7,.2,1);--navh:78px;background:var(--white);color:var(--ink);font:400 16px/1.6 var(--font-body);-webkit-font-smoothing:antialiased}
.cities-page *, .cities-page *::before,.cities-page *::after{box-sizing:border-box}
.cities-page h1,.cities-page h2,.cities-page h3,.cities-page h4,.cities-page p,.cities-page a,.cities-page button{margin:0;padding:0;color:inherit;font-family:inherit;text-decoration:none}
.cities-page h1,.cities-page h2,.cities-page h3,.cities-page h4{font-family:var(--font-heading);font-weight:700;letter-spacing:-.018em;color:var(--ink)}
.cities-page img{display:block;max-width:100%}
.cities-page button{border:0;background:none;cursor:pointer}
.cities-page section{position:relative;padding:120px 0}
.cities-container{width:90%;max-width:var(--max);margin:0 auto;position:relative}
.cities-page .cities-hero{height:calc(330px + var(--hero-navh,var(--navh)));padding:var(--hero-navh,var(--navh)) 0 0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:var(--forest-deep);border-bottom:1px solid var(--line)}
.cities-page .cities-hero-media{position:absolute;inset:var(--hero-navh,var(--navh)) 0 0}
.cities-page .cities-hero-media img{width:100%;height:100%;object-fit:cover;object-position:center 46%;filter:brightness(.97) saturate(1.02)}
.cities-page .cities-hero::after{content:'';position:absolute;inset:0;background:rgba(6,20,16,.55);pointer-events:none}
.cities-page .ch-in{z-index:2;text-align:center}
.cities-page .ch-head,.cities-page .ch-body{max-width:none}
.cities-page .eyebrow{display:inline-block;background:none;color:var(--forest);font:700 10.5px/1.6 var(--font-ui);letter-spacing:.22em;text-transform:uppercase;padding:0}
.cities-page .cities-hero .eyebrow{color:rgba(255,255,255,.88);text-shadow:0 1px 3px rgba(4,14,11,.6)}
.cities-page .ch-title{margin-top:9px;color:#fff;font:700 clamp(1.5rem,2.4vw,2rem)/1.2 var(--font-heading);letter-spacing:.01em;text-shadow:0 2px 12px rgba(4,14,11,.5)}
.cities-page .ch-title em{color:var(--lime);font-size:1.05em;letter-spacing:0}
.cities-page .ch-lede{max-width:54ch;margin:12px auto 0;color:#fff;font-size:.82rem;line-height:1.7;text-wrap:pretty;text-shadow:0 1px 3px rgba(4,12,10,.95),0 0 14px rgba(4,12,10,.55)}
.cities-page .ch-note{display:flex;align-items:center;justify-content:center;gap:8px;max-width:620px;margin:11px auto 0;padding-top:10px;border-top:1px solid rgba(255,255,255,.2);color:rgba(255,255,255,.9);font-size:.72rem;text-align:left;text-shadow:0 1px 3px rgba(4,12,10,.8)}
.cities-page .ch-note svg{width:13px;height:13px;flex:0 0 13px;color:var(--lime)}
.cities-page .jump{position:sticky;z-index:80;background:var(--paper);border-bottom:1px solid var(--line)}
.cities-page .jump-in{display:flex;justify-content:center;gap:clamp(26px,4vw,58px);padding:15px 0 13px}
.cities-page .jump a{position:relative;padding:2px 0 10px;color:#8b9d92;font:500 13px/1.6 var(--font-ui);white-space:nowrap;transition:color .2s}
.cities-page .jump a b{margin-left:7px;color:inherit;font-size:10px;font-weight:600;letter-spacing:.1em;opacity:.6}
.cities-page .jump a:hover,.cities-page .jump a.on{color:var(--forest)}
.cities-page .jump a.on{font-weight:600}
.cities-page .jump a.on::after{position:absolute;right:0;bottom:0;left:0;height:2.5px;background:var(--forest);content:''}
.cities-page .sig{padding:52px 0 62px;background:var(--paper);border-bottom:1px solid var(--line);scroll-margin-top:calc(var(--navh) + 52px)}
.cities-page .sig .eyebrow{font-size:9.5px;letter-spacing:.2em}
.cities-page .sec-title{max-width:26ch;margin-top:14px;color:var(--ink);font:700 clamp(1.5rem,2.3vw,2.1rem)/1.2 var(--font-heading)}
.cities-page .sig .sec-title em{color:var(--forest)}
.cities-page .sec-lead{max-width:58ch;color:var(--muted);font-size:.86rem;line-height:1.72}
.cities-page .sig .sec-lead{margin-top:0}
.cities-page .sig-head{display:grid;grid-template-columns:1.4fr .6fr;align-items:end;gap:clamp(26px,4vw,58px)}
.cities-page .sig-facts{display:flex;flex-direction:column;gap:0;list-style:none}
.cities-page .sig-facts li{display:flex;align-items:baseline;justify-content:space-between;gap:14px;padding:8px 0;border-top:1px solid var(--line);color:var(--muted);font-size:10.5px}
.cities-page .sig-facts li:last-child{border-bottom:1px solid var(--line)}
.cities-page .sig-facts b{color:#8b9d92;font:600 8.5px/1.6 var(--font-ui);letter-spacing:.14em;text-transform:uppercase}
.cities-page .sig-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:26px}
.cities-page .sg-card{position:relative;display:flex;align-items:flex-end;min-height:330px;overflow:hidden;border-radius:8px;background:#fff;isolation:isolate}
.cities-page .sg-card>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s var(--ease)}
.cities-page .sg-card:hover>img{transform:scale(1.03)}
.cities-page .sg-tag{position:absolute;top:12px;left:12px;z-index:2;padding:5px 9px;border-radius:2px;background:var(--lime);color:var(--forest-deep);font:700 9px/1.6 var(--font-ui);letter-spacing:.14em;text-transform:uppercase}
.cities-page .sg-tag.amber{background:#c9552f;color:#fff}
.cities-page .sg-days{position:absolute;top:12px;right:12px;z-index:2;padding:4px 8px;border-radius:2px;background:rgba(253,255,243,.96);color:var(--forest-deep);font:600 9px/1.6 var(--font-ui);letter-spacing:.1em}
.cities-page .sg-body{position:relative;z-index:2;width:100%;padding:16px 20px 14px;background:#fff}
.cities-page .sg-card--hero,.cities-page .sg-card--tall{grid-column:span 2;min-height:430px}
.cities-page .sg-card--hero .sg-body,.cities-page .sg-card--tall .sg-body{padding:20px 26px 18px}
.cities-page .sg-card--hero .sg-body>*{max-width:620px}
.cities-page .sg-card--hero .sg-quote{max-width:62ch;-webkit-line-clamp:3}
.cities-page .sg-card--mini{min-height:300px}
.cities-page .sg-card--mini .sg-body{padding:15px 17px 14px}
.cities-page .sg-card--mini .sg-quote{font-size:.73rem;line-height:1.52;-webkit-line-clamp:3}
.cities-page .sg-card--mini .sg-foot{margin-top:8px;padding-top:8px}
.cities-page .sg-card--mini .sg-price b{font-size:.94rem}
.cities-page .sg-body h3{color:var(--ink);font:700 clamp(1.08rem,1.6vw,1.3rem)/1.2 var(--font-heading);letter-spacing:.01em}
.cities-page .sg-card--hero h3,.cities-page .sg-card--tall h3{font-size:clamp(1.18rem,1.5vw,1.42rem)}
.cities-page .sg-card--hero .sg-quote,.cities-page .sg-card--tall .sg-quote{min-height:3.5rem}
.cities-page .sg-card--mini h3{font-size:1rem;line-height:1.22}
.cities-page .sg-body h3 em{color:var(--forest);font-size:1.02em;letter-spacing:.02em}
.cities-page .sg-sub{display:block;margin-top:4px;color:#8b9d92;font:600 9px/1.5 var(--font-ui);letter-spacing:.14em;text-transform:uppercase}
.cities-page .sg-quote{display:-webkit-box;max-width:54ch;overflow:hidden;margin-top:8px;color:var(--muted);font-size:.75rem;line-height:1.56;text-wrap:pretty;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cities-page .sg-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px}
.cities-page .sg-chips span{padding:1px 6px;border:1px solid rgba(22,51,42,.18);border-radius:2px;color:var(--muted);font-size:9px;letter-spacing:.03em}
.cities-page .sg-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-top:10px;padding-top:9px;border-top:1px solid var(--line)}
.cities-page .sg-price b{display:block;color:var(--ink);font:700 .98rem/1.6 var(--font-heading);letter-spacing:.01em}
.cities-page .sg-price i{display:block;margin-top:3px;color:#8b9d92;font:600 8.5px/1.6 var(--font-ui);letter-spacing:.12em;text-transform:uppercase}
.cities-page .sg-go{display:inline-flex;align-items:center;gap:8px;padding-bottom:4px;border-bottom:1.5px solid var(--lime-deep);color:var(--forest);font:600 10px/1.6 var(--font-ui);letter-spacing:.14em;text-transform:uppercase;transition:gap .25s var(--ease),border-color .25s}
.cities-page .sg-go svg{width:12px;height:12px}
.cities-page .sg-card:hover .sg-go{gap:13px;border-color:var(--forest)}
.cities-page .classic{padding:100px 0 92px;background:var(--paper);scroll-margin-top:calc(var(--navh) + 52px)}
.cities-page .cl-head{display:grid;grid-template-columns:1.1fr .9fr;align-items:end;gap:clamp(30px,5vw,70px)}
.cities-page .cl-head .sec-lead{max-width:48ch}
.cities-page .classic .sec-title{max-width:19ch;margin-top:22px;font-size:clamp(2rem,3.3vw,2.95rem);line-height:1.16}
.cities-page .classic .sec-lead{font-size:1rem;line-height:1.8}
.cities-page .ct-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;gap:16px;margin-top:44px}
.cities-page .rt-card{position:relative;display:block;min-width:0;height:430px;overflow:hidden;border-radius:8px;background:var(--forest-deep);color:#fff;text-decoration:none;isolation:isolate}
.cities-page .rt-card>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .55s var(--ease)}
.cities-page .rt-card:hover>img{transform:scale(1.04)}
.cities-page .rt-card:focus-visible{outline:3px solid var(--lime-deep);outline-offset:3px}
.cities-page .rt-badge{position:absolute;top:13px;left:13px;z-index:2;padding:4px 8px;border:1px solid rgba(255,255,255,.18);border-radius:2px;background:rgba(8,22,18,.52);color:#fff;font:600 9px/1.6 var(--font-ui);letter-spacing:.18em;text-transform:uppercase}
.cities-page .rt-body{position:absolute;right:0;bottom:0;left:0;z-index:2;padding:15px 19px 17px;background:rgba(7,24,19,.66);color:#fff}
.cities-page .rt-body--no-price{display:flex;min-height:149.22px;flex-direction:column;align-items:flex-start}
.cities-page .rt-body h4{color:#fff;font:700 1.2rem/1.2 var(--font-heading);letter-spacing:.01em;text-shadow:0 1px 3px rgba(4,12,10,.95),0 2px 18px rgba(4,12,10,.7)}
.cities-page .rt-route{display:block;margin-top:5px;color:rgba(255,255,255,.9);font:500 9.5px/1.6 var(--font-ui);letter-spacing:.06em;-webkit-text-stroke:.3px rgba(6,18,14,.45);text-shadow:0 1px 3px rgba(4,12,10,.95)}
.cities-page .rt-price{display:block;margin-top:9px;color:#fff;font:400 .74rem/1.4 var(--font-ui);text-shadow:0 1px 4px rgba(4,12,10,.9)}
.cities-page .rt-btn{display:inline-flex;align-items:center;min-height:31px;margin-top:15px;padding:8px 15px;border:1px solid rgba(255,255,255,.62);border-radius:2px;color:#fff;background:transparent;font:400 9px/1.6 var(--font-ui);letter-spacing:.16em;text-transform:uppercase;text-shadow:0 1px 3px rgba(4,12,10,.8)}
.cities-page .rt-btn:hover{color:var(--forest-deep);background:#fff;border-color:#fff}
.cities-page .ct-state{display:flex;align-items:center;gap:12px;min-height:180px;margin-top:44px;color:var(--muted);font-size:.9rem}
.cities-page .ct-state button,.cities-page .ct-state a{color:var(--forest);font:600 .8rem/1.5 var(--font-ui);text-decoration:underline;text-underline-offset:3px}
.cities-page .cl-note{display:flex;align-items:center;gap:9px;margin-top:30px;padding-top:20px;border-top:1px solid var(--line);color:var(--muted);font-size:.8rem}
.cities-page .cl-note svg{width:14px;height:14px;flex:0 0 14px;color:var(--forest)}
.cities-page .closing{border-top:1px solid var(--line);background:var(--cream);padding:82px 0 88px}
.cities-page .closing-in{display:flex;align-items:center;justify-content:space-between;gap:40px;flex-wrap:wrap}
.cities-page .closing h3{max-width:24ch;color:var(--ink);font:700 clamp(1.5rem,2.5vw,2.1rem)/1.24 var(--font-heading);letter-spacing:-.015em}
.cities-page .closing p{max-width:46ch;margin-top:12px;color:var(--muted);font-size:.86rem;line-height:1.75}
.cities-page .closing .btn{display:inline-flex;min-width:190px;align-items:center;justify-content:center;gap:9px;padding:15px 26px;border-radius:3px;background:var(--forest);color:#fff;font:600 11.5px/1.6 var(--font-ui);letter-spacing:.14em;text-transform:uppercase}
.cities-page .closing .btn:hover{background:var(--forest-deep)}
.cities-page .closing .btn svg{width:15px;height:15px}
@media(max-width:1080px){.cities-page .sig-head{grid-template-columns:1fr;gap:26px}.cities-page .sig-facts{max-width:520px}.cities-page .ct-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.cities-page .rt-card{height:400px}.cities-page .cl-head{grid-template-columns:1fr;gap:20px}}
@media(max-width:900px){.cities-page .cities-hero{height:auto;min-height:300px;padding:var(--navh) 0 0}.cities-page .cities-hero-media img{object-position:62% 46%}.cities-page .ch-in{padding:22px 0}.cities-page .ch-lede{max-width:52ch}.cities-page .sig{padding:56px 0 64px}.cities-page .classic{padding:72px 0 68px}.cities-page .sig-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:26px}.cities-page .sg-card,.cities-page .sg-card--mini{min-height:286px}.cities-page .sg-card--hero,.cities-page .sg-card--tall{grid-column:1/-1;min-height:360px}.cities-page .ct-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.cities-page .rt-card{height:340px}.cities-page .jump-in{justify-content:flex-start;gap:26px;overflow-x:auto;scrollbar-width:none}.cities-page .jump-in::-webkit-scrollbar{display:none}}
@media(max-width:680px){
  .cities-page{--hero-navh:64px}
  .cities-page .cities-hero{min-height:340px}
  .cities-page .cities-hero-media img{object-position:66% 46%}
  .cities-page .ch-in{padding:24px 0}
  .cities-page .ch-title{font-size:clamp(1.5rem,7vw,2rem)}
  .cities-page .ch-lede{font-size:.84rem;line-height:1.7}
  .cities-page .ch-note{align-items:flex-start;font-size:.72rem;line-height:1.6}
  .cities-page .jump-in{justify-content:center;gap:48px;padding:12px 0 10px}
  .cities-page .sig{padding:42px 0 48px}
  .cities-page .sig-head{gap:22px}
  .cities-page .sig .sec-title,.cities-page .classic .sec-title{font-size:1.8rem}
  .cities-page .sig .sec-lead,.cities-page .classic .sec-lead{font-size:.88rem}
  .cities-page .sig-facts{max-width:none}
  .cities-page .sig-facts li{gap:10px;font-size:.72rem}
  .cities-page .sig-facts b{font-size:8px}
  .cities-page .sig-grid{grid-template-columns:minmax(0,1fr);gap:12px;margin-top:22px}
  .cities-page .sg-card,.cities-page .sg-card--mini,.cities-page .sg-card--hero,.cities-page .sg-card--tall{grid-column:auto;min-height:340px}
  .cities-page .sg-card--hero .sg-body,.cities-page .sg-card--tall .sg-body,.cities-page .sg-card--mini .sg-body{padding:16px 18px 15px}
  .cities-page .sg-card--hero{display:flex;min-height:0;flex-direction:column;align-items:stretch}
  .cities-page .sg-card--hero>img{position:relative;inset:auto;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover}
  .cities-page .sg-card--hero .sg-body{flex:1}
  .cities-page .sg-card--tall{display:flex;min-height:0;flex-direction:column;align-items:stretch}
  .cities-page .sg-card--tall>img{position:relative;inset:auto;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover}
  .cities-page .sg-card--tall .sg-body{flex:1}
  .cities-page .sg-body h3,.cities-page .sg-card--mini h3{font-size:1.12rem}
  .cities-page .sg-quote,.cities-page .sg-card--mini .sg-quote{font-size:.82rem;line-height:1.56;-webkit-line-clamp:3}
  .cities-page .sg-card--hero .sg-quote,.cities-page .sg-card--tall .sg-quote{min-height:0}
  .cities-page .sg-foot{gap:12px;align-items:center}
  .cities-page .sg-go{font-size:9px}
  .cities-page .classic{padding:52px 0 48px}
  .cities-page .cl-head{gap:14px}
  .cities-page .ct-grid{grid-template-columns:minmax(0,1fr);gap:12px;margin-top:26px}
  .cities-page .rt-card{height:340px}
  .cities-page .rt-body{padding:14px 16px 15px}
  .cities-page .rt-body h4{font-size:1.3rem}
  .cities-page .rt-route{font-size:.65rem}
  .cities-page .closing{padding:54px 0 58px}
  .cities-page .closing-in{gap:24px}
  .cities-page .closing .btn{width:100%;min-width:0}
}
@media(prefers-reduced-motion:reduce){.cities-page *{animation-duration:.001s!important;transition-duration:.001s!important;scroll-behavior:auto}}
</style>
