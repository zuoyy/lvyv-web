<template>
  <main class="encounters-page">
    <section id="top" class="enc-hero">
      <div class="enc-hero-inner">
        <div class="enc-hero-in">
          <span class="eyebrow">Encounters</span>
          <h1>Come for the trip.<br>Leave <span class="hw">in better shape</span>.</h1>
          <p class="enc-hero-copy">A checkup, an acupuncture hour, a craft learned by hand.</p>
          <p class="enc-hero-lede">Folded into days you were going to spend in China anyway. Three kinds of service, twenty-two of them, each booked on its own.</p>
          <div class="enc-hero-cta">
            <a class="btn btn-lime" href="#list" @click.prevent="scrollToList">Browse all 22<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h14" /><path d="M12.5 6.5 18 12l-5.5 5.5" /></svg></a>
            <NuxtLink class="btn btn-ghost" to="/wish">Start with a wish<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h14" /><path d="M12.5 6.5 18 12l-5.5 5.5" /></svg></NuxtLink>
          </div>
        </div>
        <figure class="enc-hero-shot">
          <img src="/images/encounters/catalog/hero-tcm.webp" alt="A traditional Chinese medicine practitioner taking a patient's pulse at the wrist" width="1200" height="1600" fetchpriority="high">
        </figure>
      </div>
    </section>

    <section class="enc-facts-band" aria-label="Our service standards">
      <div class="container">
        <ul class="enc-facts">
          <li><b>Fixed prices</b><span>What you see is what you pay</span></li>
          <li><b>English throughout</b><span>No translation apps</span></li>
          <li><b>Local practitioners</b><span>Not a script read aloud</span></li>
          <li><b>Reports the same day</b><span>Take it home with you</span></li>
        </ul>
      </div>
    </section>

    <section id="list" class="enc-list">
      <div ref="encBar" class="enc-bar" :class="{ 'is-stuck': isBarStuck }">
        <div class="container">
          <div class="enc-tabs" role="tablist" aria-label="Type of service">
            <button v-for="category in categories" :id="`enc-tab-${category.id}`" :key="category.id" class="enc-tab" :class="{ 'is-on': activeCategory === category.id }" type="button" role="tab" aria-controls="enc-panel" :aria-selected="activeCategory === category.id" :tabindex="activeCategory === category.id ? 0 : -1" @keydown="onTabKeydown($event, category.id)" @click="selectCategory(category.id)">{{ category.label }}</button>
          </div>
          <div class="enc-citybar">
            <div v-if="activeCategory !== 'travel'" class="enc-cities" role="group" aria-label="Filter by city">
              <button v-for="city in cities" :key="city.id" class="enc-city" :class="{ 'is-on': activeCity === city.id }" type="button" :aria-pressed="activeCity === city.id" @click="selectCity(city.id)">{{ city.label }} <i>{{ cityCount(city.id) }}</i></button>
            </div>
            <div v-else class="enc-cities" role="group" aria-label="Filter by city">
              <button v-for="city in travelCityOptions" :key="city.id" class="enc-city" :class="{ 'is-on': selectedTravelCity === city.id }" type="button" :aria-pressed="selectedTravelCity === city.id" @click="selectTravelCity(city.id)">{{ city.label }} <i>{{ city.count }}</i></button>
            </div>
          </div>
        </div>
      </div>

      <div id="enc-panel" class="container" role="tabpanel" :aria-labelledby="`enc-tab-${activeCategory}`" tabindex="0">
        <header class="enc-list-head">
          <span class="enc-kicker">{{ activeInfo.letter }} · {{ activeInfo.label }} — {{ categoryCount }} {{ activeInfo.unit }}</span>
          <h2 class="enc-bar-title">{{ activeInfo.title }}</h2>
          <p class="enc-intro">{{ cityIntro || activeInfo.intro }}</p>
        </header>

        <div class="enc-grid">
          <NuxtLink v-for="card in visibleCards" :key="card.id" class="enc-card" :to="cardPath(card)" :aria-label="`View details for ${card.title}`">
            <div class="enc-card-media">
              <img :src="card.coverUrl || `/images/encounters/catalog/${card.image}.webp`" :alt="card.alt" width="1400" height="1050" loading="lazy" decoding="async" @error="onCardImageError($event, card)">
              <span class="enc-badge">{{ card.category === 'travel' ? card.cityLabel || 'Nationwide' : cityName(card.city) }}</span>
              <span class="enc-no">{{ card.id }}</span>
            </div>
            <div class="enc-card-body">
              <h3>{{ card.title }}<em v-if="card.subtitle">{{ card.subtitle }}</em></h3>
              <p>{{ card.description }}</p>
              <p v-if="card.tags?.length" class="enc-metas"><span v-for="tag in card.tags" :key="tag">{{ tag }}</span></p>
              <div class="enc-foot">
                <span class="enc-price"><b>{{ priceViewFor(card).value }}</b><i v-if="priceViewFor(card).showUnit">{{ card.priceUnit }}</i></span>
                <span class="link-arrow enc-go">{{ encounterCardAction(priceViewFor(card)) }}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
              </div>
            </div>
          </NuxtLink>
        </div>

        <aside class="enc-note">
          <span class="enc-kicker">{{ activeInfo.noteTitle }}</span>
          <p>{{ activeInfo.note }}</p>
        </aside>
      </div>
    </section>

    <section class="enc-deciding">
      <div class="container deciding-inner">
        <div class="deciding-title">
          <span class="eyebrow">Still deciding</span>
          <h2>Not sure which one?<br>Tell us the trip.</h2>
        </div>
        <p>One message is enough. A real person picks the right few and fits them into the days you already have.</p>
        <NuxtLink class="btn btn-forest" to="/wish">Start with a wish <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></NuxtLink>
      </div>
    </section>
  </main>
  <EncounterHomeFooter />
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import type { CatalogProduct } from '~/composables/useCommerce'
import { encounterCardPath, encounterProducts } from '~~/shared/utils/encounterProducts'
import { catalogRefreshStartState, catalogRefreshState, encounterCardAction, encounterPriceView, type CatalogStatus } from '~/utils/encounterPrice'
import { charterProductCode, normalizedTravelCity, travelCardsForCity, travelCities, travelLandingPath } from '~/utils/travelCatalog'

type CategoryId = 'health' | 'local' | 'travel'
type CityId = 'all' | 'beijing' | 'xian'
interface EncounterCard {
  id: string
  category: CategoryId
  city: CityId
  title: string
  chineseTitle: string
  subtitle?: string
  description: string
  meta: [string, string]
  tags?: string[]
  image: string
  alt: string
  slug?: string
  productCode?: string
  priceUnit: string
  quoted?: boolean
  cityCode?: string
  cityLabel?: string
  citySort?: number | null
  coverUrl?: string
  landingPath?: string
}

const cards: EncounterCard[] = [
  { id: '01', category: 'health', city: 'beijing', title: 'Dental Cleaning & Checkup', chineseTitle: '洗牙与口腔检查', description: 'Ultrasonic clean and polish, a panoramic X-ray, an English consult. Forty-five minutes and you walk out with the films and the report.', meta: ['45 min', 'Panoramic X-ray'], image: 'dental', alt: 'A dentist talking a patient through a treatment plan in a bright clinic room', slug: 'beijing-dental-cleaning', priceUnit: 'per person' },
  { id: '02', category: 'health', city: 'beijing', title: 'Eye Exam & Custom Glasses', chineseTitle: '验光配镜', description: 'A full twenty-minute exam, frames and lenses chosen on site, prescription and receipt in Chinese and English. Morning visit, afternoon pickup.', meta: ['20-min exam', 'Lenses in 3–4 h'], image: 'eye', alt: "An optometrist examining a patient's eyes at a slit lamp", slug: 'beijing-eye-exam-custom-glasses', priceUnit: 'per person, from' },
  { id: '03', category: 'health', city: 'beijing', title: 'TCM Pulse & Acupuncture', chineseTitle: '中医脉诊与针灸', description: 'Three fingers on the wrist, questions, then needles and cupping. Two hours, explained in English step by step, with written advice to take away.', meta: ['2 hours', 'Cupping included'], image: 'cupping', alt: 'A practitioner applying warmed glass cups during a cupping session', slug: 'beijing-tcm-pulse-acupuncture', priceUnit: 'per person' },
  { id: '04', category: 'health', city: 'beijing', title: 'Basic Health Checkup', chineseTitle: '基础体检', description: 'Labs, imaging and a doctor’s consultation in one morning, four tiers by depth, and the report explained to you in English before you leave.', meta: ['Half day', 'Four tiers'], image: 'checkup', alt: 'A doctor carrying out a general health check with a patient in a private clinic room', slug: 'beijing-basic-health-checkup', priceUnit: 'per person, from' },
  { id: '05', category: 'health', city: 'xian', title: 'TCM Pulse & Acupuncture', chineseTitle: '中医脉诊与针灸', description: 'The same protocol as Beijing, inside one of Xi’an’s established TCM hospitals. Two hours: pulse, needles, cupping, and an English report.', meta: ['2 hours', 'Cupping included'], image: 'pulse', alt: "A TCM practitioner taking a patient's pulse at the wrist", slug: 'xian-tcm-pulse-acupuncture', priceUnit: 'per person' },
  { id: '06', category: 'health', city: 'xian', title: 'Direct Moxibustion', chineseTitle: '隔姜艾灸', description: 'Ginger slice, moxa wool, and heat worked along the meridians — Xi’an’s traditional answer to cold conditions and chronic pain. One hour, attended throughout.', meta: ['1 hour', 'Ginger-slice moxa'], image: 'moxa', alt: "A moxa cone burning on a ginger slice over a patient's back, a practitioner's hands steadying it", slug: 'xian-direct-moxibustion', priceUnit: 'per person' },
  { id: '07', category: 'local', city: 'beijing', title: 'Gongfu Tea Ceremony Workshop', chineseTitle: '工夫茶道工作坊', description: 'Twelve rounds, five single-origin teas, one teacher who does it daily. You pour, you taste, and you pick a tea pet to take home.', meta: ['90 min', 'Small group'], image: 'tea-gongfu', alt: 'A gongfu tea table laid with leaves in small dishes, a gaiwan and a bonsai by the window', slug: 'beijing-gongfu-tea-ceremony', priceUnit: 'per person' },
  { id: '08', category: 'local', city: 'beijing', title: 'Dumpling Master Class', chineseTitle: '饺子手作课', description: 'A grandmother in a hutong kitchen, three fillings, six ways to pleat. You fold a full tray, then sit down and eat what you made.', meta: ['2 hours', 'Three fillings'], image: 'dumplings', alt: 'A group of travellers folding dumplings together at a long table', slug: 'beijing-dumpling-master-class', priceUnit: 'per person' },
  { id: '09', category: 'local', city: 'beijing', title: 'Tai Chi at the Temple of Heaven', chineseTitle: '天坛晨光太极', description: 'Before the light arrives, with a teacher who has practised for twenty years. Standing postures, then the sword form, then tea while the park wakes up.', meta: ['1.5 hours', 'Around sunrise'], image: 'taichi', alt: 'A practitioner in a red silk jacket swinging a tai chi sword among the trees of a Beijing park', slug: 'beijing-temple-of-heaven-tai-chi', priceUnit: 'per person' },
  { id: '10', category: 'local', city: 'beijing', title: 'Calligraphy & Seal Carving', chineseTitle: '书法与篆刻工作坊', description: 'Hold the brush first, then the graver: a few characters on paper, then your name cut into stone. The seal is boxed for you to carry home.', meta: ['2 hours', 'Ink & stone'], image: 'calligraphy', alt: 'Hands carving a stone seal with a chisel and graver', slug: 'beijing-calligraphy-ink-brush', priceUnit: 'per person' },
  { id: '11', category: 'local', city: 'xian', title: 'Herbal Medicine Market Walk', chineseTitle: '中药材市场漫步', description: 'Fifty-odd herbs to smell, touch and name, then into a dispensary to watch a prescription weighed and decocted. A small box goes home with you.', meta: ['2 hours', 'English guide'], image: 'herbal', alt: 'A divided wooden box of Chinese medicinal herbs beside a mortar and a thread-bound book', slug: 'xian-herbal-market-walk', priceUnit: 'per person' },
  { id: '12', category: 'local', city: 'xian', title: 'Herbal Foot Soak & Massage', chineseTitle: '中药足浴与推拿', description: 'Ten herbs in hot water, then forty minutes of foot tuina. The way a Silk Road caravan unloaded a day — it still works on aeroplane legs.', meta: ['90 min', 'Ten herbs'], image: 'massage', alt: "A therapist placing warm bamboo cups along a guest's back", slug: 'xian-herbal-foot-soak-massage', priceUnit: 'per person' },
  { id: '13', category: 'local', city: 'xian', title: 'Biang Biang Noodle Class', chineseTitle: 'BiangBiang 面手作课', description: 'From mixing the dough to slapping it into a belt, then a ladle of sizzling chilli oil. Your teacher will explain the character with 58 strokes.', meta: ['1.5 hours', 'By hand'], image: 'noodles', alt: 'A noodle chef stretching a long ribbon of biang biang dough in a Xi’an kitchen', slug: 'xian-biang-biang-noodles', priceUnit: 'per person' },
  { id: '14', category: 'local', city: 'xian', title: 'Tang Dynasty Tea Ritual', chineseTitle: '唐代煎茶礼', description: 'Cake tea ground to powder, a pinch of salt, whisked to foam — the original that Japanese matcha learned from four hundred years later.', meta: ['1.5 hours', 'Whisked tea'], image: 'tang-tea', alt: 'A tea master in Tang-dynasty dress whisking tea into a row of celadon bowls', slug: 'xian-tang-dynasty-tea-ritual', priceUnit: 'per person' },
  { id: '15', category: 'local', city: 'xian', title: 'Terracotta Warrior Clay Craft', chineseTitle: '兵马俑陶塑手作', description: 'The same clay and the same moulds the pits were built with. You shape one of your own, paint it, and carry it out in a box.', meta: ['2 hours', 'Real clay & moulds'], image: 'terracotta', alt: 'Travellers in orange aprons shaping clay figurines at a long workshop table, shelves of finished pieces behind', slug: 'xian-terracotta-clay-craft', priceUnit: 'per person' },
  { id: '16', category: 'local', city: 'xian', title: 'Hanfu & City Wall at Sunset', chineseTitle: '汉服妆造与城墙漫步', description: 'Full dress and styling, then the Ming wall as the light drops. A photographer walks with you; five retouched frames come back the next day.', meta: ['2 hours', 'Styling & photos'], image: 'hanfu', alt: "Three women in Tang-dynasty hanfu inside a painted hall in Xi'an", slug: 'xian-hanfu-city-wall-walk', priceUnit: 'per person' },
  { id: '17', category: 'travel', city: 'all', title: 'China SIM Card', chineseTitle: 'SIM 卡订购与安装', description: 'A physical SIM, installed and activated with your passport when you arrive. Your maps, messages and everyday apps are ready before you leave the airport.', meta: ['In person', '3-minute setup'], image: 'sim', alt: "A traveller's hand holding a phone with Chinese apps installed, on a city street in China", productCode: 'CHINA-SIM', priceUnit: 'per plan, from' },
  { id: '18', category: 'travel', city: 'all', title: 'Flights & Hotels', chineseTitle: '机票与酒店代订', description: 'Flights that fit the trip and hotels chosen around where you need to be. If plans move, a person makes the call for you — not a support queue.', meta: ['Human changes', '3 hotel tiers'], image: 'hotel', alt: 'The lobby of a contemporary hotel, with reception desks and low lounge seating', slug: 'flights-hotels', productCode: 'TRAVEL-FLIGHTS-HOTELS', priceUnit: 'per trip', quoted: true },
  { id: '19', category: 'travel', city: 'all', title: 'Airport Pickup & Drop-off', chineseTitle: '接送机服务', description: 'A driver at the exit with your name, help with the bags, and a schedule built around your flight — including the one that lands late.', meta: ['Name board', '60 min waiting'], image: 'pickup', alt: 'A driver holding a welcome sign in an airport arrivals hall, a black sedan waiting behind him', slug: 'airport-pickup', productCode: 'TRAVEL-AIRPORT-PICKUP', priceUnit: 'per transfer', quoted: true },
  { id: '20', category: 'travel', city: 'all', title: 'Private Charter', chineseTitle: '包车服务', description: 'A car and driver by the day — cross-city, several stops, stop when you like. The driver knows the roads, you keep the timetable.', meta: ['Daily rate', '5–7 seats'], image: 'charter', alt: 'A black Toyota Alphard chartered for the day, parked at the entrance of a luxury hotel', slug: 'private-charter', productCode: 'TRAVEL-PRIVATE-CHARTER', priceUnit: 'per day', quoted: true },
  { id: '21', category: 'travel', city: 'all', title: 'Local Guide Booking', chineseTitle: '当地导游代订', description: 'A guide matched to your city, language and interests. A full day together, built around the places you actually want to see.', meta: ['8-hour day', 'Chinese & English'], image: 'guide', alt: "A lakeside walk under willows in Beijing's Shichahai quarter", slug: 'local-guide', productCode: 'TRAVEL-LOCAL-GUIDE', priceUnit: 'per day', quoted: true },
  { id: '22', category: 'travel', city: 'all', title: 'Dedicated Concierge Consulting & Assistance', chineseTitle: 'WeChat / WhatsApp concierge', description: 'One person to message when something changes — late arrivals, a missed connection, or a question you need answered now.', meta: ['One person', '8:00–20:00'], image: 'support', alt: 'Hands replying to a message on a phone at a desk at night, a cup of tea beside them', slug: 'dedicated-concierge-consulting-assistance', productCode: 'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE', priceUnit: 'per trip', quoted: true },
]

const categories: { id: CategoryId; label: string }[] = [
  { id: 'health', label: 'Health & care' },
  { id: 'local', label: 'Local experiences' },
  { id: 'travel', label: 'Travel services' },
]
const cities: { id: CityId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'beijing', label: 'Beijing' },
  { id: 'xian', label: 'Xi’an' },
]
const route = useRoute()
const router = useRouter()

definePageMeta({ scrollToTop: true })

function queryValue(value: unknown) {
  const result = Array.isArray(value) ? value[0] : value
  return typeof result === 'string' ? result.trim() : result
}

function initialCategory(): CategoryId {
  const value = queryValue(route.query.category)
  return value === 'local' || value === 'travel' ? value : 'health'
}

function initialCity(): CityId {
  const value = queryValue(route.query.city)
  return value === 'beijing' || value === 'xian' ? value : 'all'
}

function updateEncounterQuery(category: CategoryId, city?: string) {
  void router.replace({
    query: {
      ...route.query,
      category: category === 'health' ? undefined : category,
      city: city || undefined,
    },
  })
}

function syncEncounterQuery() {
  const category = queryValue(route.query.category)
  const nextCategory: CategoryId = category === 'local' || category === 'travel' ? category : 'health'
  const city = queryValue(route.query.city)
  activeCategory.value = nextCategory
  if (nextCategory === 'travel') {
    travelCity.value = typeof city === 'string' ? city : ''
    activeCity.value = 'all'
  } else {
    travelCity.value = ''
    activeCity.value = city === 'beijing' || city === 'xian' ? city : 'all'
  }
}

const categoryInfo: Record<CategoryId, { letter: string; label: string; unit: string; title: string; intro: string; noteTitle: string; note: string; city: Partial<Record<Exclude<CityId, 'all'>, string>> }> = {
  health: {
    letter: 'A', label: 'Health & care', unit: 'services', title: 'Clinics we send our own family to.',
    intro: 'Seeing a doctor in China isn’t about money — it’s language, registration, and knowing which department to walk into. Every item here is a standardised service with a price, an English-speaking coordinator, and a written report you can take home.',
    noteTitle: 'The boundary', note: 'Every item above is a standard service delivered by an accredited partner clinic, and the price includes English-language support and a written report. LVYV doesn’t provide medical advice, diagnosis or treatment, and doesn’t replace your doctor. Accompanied clinic visits, interpretation and cross-border coordination are quoted separately — mention them in your wish.',
    city: {
      beijing: 'In Beijing you don’t wait months for a checkup. We work with the city’s leading dental clinics and general hospitals — X-rays in the morning, films in your hand by afternoon, and someone translating every question along the way.',
      xian: 'Xi’an’s older doctors work with their hands. Three fingers on the wrist before a word is spoken; needles and moxibustion often in a courtyard room that smells of herbs.',
    },
  },
  local: {
    letter: 'B', label: 'Local experiences', unit: 'experiences', title: 'Hours with the people who keep it alive.',
    intro: 'The real China isn’t in a guidebook — it’s in somebody’s kitchen, a herbal shop, a craft that nearly died out. These are hours with specific people, and you are handed the tools, not the camera.',
    noteTitle: 'About the hours', note: 'Sessions run in small groups, usually two to six people, and every material, apron and cup is included. Where a craft happens at a fixed hour — tai chi at dawn, tea at dusk — we tell you before you book.',
    city: {
      beijing: 'Beijing keeps its best hours in the ordinary: standing practice at the Temple of Heaven before dawn, dumplings with a grandmother in a hutong, twelve rounds of tea in an afternoon.',
      xian: 'Xi’an tastes of smoke and flour — herbs in the morning market, hanfu at sunset on the wall, and a sheet of dough slapped until it rings.',
    },
  },
  travel: {
    letter: 'C', label: 'Travel services', unit: 'services', title: 'Land, and have the first day sorted.',
    intro: 'The first few hours after landing are the ones people panic in: no data, no car, an address you can’t pronounce. This category doesn’t plan your days — it makes arriving and moving around feel ordinary.',
    noteTitle: 'Why some prices are open', note: 'Flights, hotels, cars and guides move with season, party size and distance, so a fixed number would mislead you. Tell us your dates, how many of you, and your budget — you get a real quote, and you pay only after you confirm.', city: {},
  },
}

const activeCategory = ref<CategoryId>(initialCategory())
const activeCity = ref<CityId>(initialCategory() === 'travel' ? 'all' : initialCity())
const travelCity = ref(initialCategory() === 'travel' && typeof route.query.city === 'string' ? route.query.city : '')
const encBar = ref<HTMLElement | null>(null)
const isBarStuck = ref(false)
let navResizeObserver: ResizeObserver | undefined
let syncFrame = 0
let pendingAnchorCorrection = false

function cancelEncounterAnchorCorrection() {
  pendingAnchorCorrection = false
}

function scrollToList() {
  const list = document.querySelector<HTMLElement>('#list')
  const navbar = document.querySelector<HTMLElement>('.navbar')
  if (!list || !navbar) return
  const targetTop = list.getBoundingClientRect().top + window.scrollY - encounterNavTargetHeight(navbar)
  window.scrollTo({ top: targetTop, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

function encounterNavTargetHeight(navbar: HTMLElement) {
  return window.matchMedia('(max-width: 680px)').matches ? navbar.offsetHeight : Math.min(navbar.offsetHeight, 68)
}

function syncEncounterNav() {
  if (syncFrame) cancelAnimationFrame(syncFrame)
  syncFrame = requestAnimationFrame(() => {
    syncFrame = 0
    const navbar = document.querySelector<HTMLElement>('.navbar')
    if (!navbar || !encBar.value) return

    const headerBottom = navbar.getBoundingClientRect().bottom
    document.querySelector<HTMLElement>('.encounters-page')?.style.setProperty('--enc-nav-h', `${headerBottom}px`)
    document.documentElement.style.setProperty('--enc-nav-h', `${headerBottom}px`)
    isBarStuck.value = encBar.value.getBoundingClientRect().top <= headerBottom + 0.5
  })
}

function finishEncounterAnchor() {
  if (!pendingAnchorCorrection) return
  pendingAnchorCorrection = false
  syncEncounterNav()
  const list = document.querySelector<HTMLElement>('#list')
  const navbar = document.querySelector<HTMLElement>('.navbar')
  if (location.hash !== '#list' || !list || !navbar) return
  const targetTop = list.getBoundingClientRect().top + window.scrollY - encounterNavTargetHeight(navbar)
  if (Math.abs(window.scrollY - targetTop) > 0.5) window.scrollTo({ top: targetTop, behavior: 'instant' })
}

function onEncounterHashChange() {
  if (location.hash !== '#list') return
  pendingAnchorCorrection = true
  requestAnimationFrame(finishEncounterAnchor)
}

const commerce = useCommerce()
const { data: catalog, status: catalogStatus } = await useAsyncData<CatalogProduct[]>(
  'encounters-catalog-v2',
  () => commerce.products(),
  { default: () => [] },
)
const catalogState = ref<CatalogStatus>(catalogStatus.value)
onMounted(() => {
  syncEncounterQuery()
  void refreshClientCatalog()
})
watch(() => [route.query.category, route.query.city], syncEncounterQuery)
onMounted(() => {
  syncEncounterNav()
  pendingAnchorCorrection = location.hash === '#list'
  const cancelEvents: (keyof WindowEventMap)[] = ['wheel', 'touchstart', 'keydown']
  cancelEvents.forEach(event => window.addEventListener(event, cancelEncounterAnchorCorrection, { once: true, passive: true }))
  window.addEventListener('hashchange', onEncounterHashChange)
  if (pendingAnchorCorrection) requestAnimationFrame(finishEncounterAnchor)
  const navbar = document.querySelector<HTMLElement>('.navbar')
  if (navbar) {
    navResizeObserver = new ResizeObserver(syncEncounterNav)
    navResizeObserver.observe(navbar)
    navbar.addEventListener('transitionrun', syncEncounterNav)
  }
  window.addEventListener('scroll', syncEncounterNav, { passive: true })
  window.addEventListener('resize', syncEncounterNav, { passive: true })
})
onBeforeUnmount(() => {
  navResizeObserver?.disconnect()
  const navbar = document.querySelector<HTMLElement>('.navbar')
  navbar?.removeEventListener('transitionrun', syncEncounterNav)
  window.removeEventListener('hashchange', onEncounterHashChange)
  window.removeEventListener('wheel', cancelEncounterAnchorCorrection)
  window.removeEventListener('touchstart', cancelEncounterAnchorCorrection)
  window.removeEventListener('keydown', cancelEncounterAnchorCorrection)
  window.removeEventListener('scroll', syncEncounterNav)
  window.removeEventListener('resize', syncEncounterNav)
  document.documentElement.style.removeProperty('--enc-nav-h')
  if (syncFrame) cancelAnimationFrame(syncFrame)
})
const catalogByCode = computed(() => new Map((catalog.value ?? []).map(product => [product.productCode, product])))
const activeInfo = computed(() => categoryInfo[activeCategory.value])
const localCards = cards.map(card => ({ ...card, productCode: card.productCode ?? encounterProducts.find(product => product.slug === card.slug)?.code }))
const localCodes = new Set(localCards.map(card => card.productCode))
const charterCover = cards.find(card => card.productCode === charterProductCode)!.image

function catalogCard(card: EncounterCard, product: CatalogProduct): EncounterCard {
  return {
    ...card,
    title: product.name,
    subtitle: product.subtitle ?? '',
    description: product.summary ?? '',
    tags: product.tags?.split('|').map(tag => tag.trim()).filter(Boolean) ?? [],
    ...(card.category === 'travel' ? {
      cityCode: normalizedTravelCity(product).cityCode, cityLabel: normalizedTravelCity(product).cityLabel, citySort: product.citySort,
      coverUrl: /^https?:\/\//i.test(product.coverUrl?.trim() || '') || product.coverUrl?.trim().startsWith('/') ? product.coverUrl!.trim() : undefined,
      landingPath: travelLandingPath(product.productCode, product.landingPath),
      quoted: typeof (product.minPrice ?? product.lowestPrice) !== 'number' || !Number.isFinite(product.minPrice ?? product.lowestPrice),
      priceUnit: typeof (product.minPrice ?? product.lowestPrice) === 'number' && Number.isFinite(product.minPrice ?? product.lowestPrice) ? 'from' : card.priceUnit,
    } : {}),
  }
}

const catalogCards = computed(() => {
  const local = localCards.flatMap(card => {
    const product = card.productCode ? catalogByCode.value.get(card.productCode) : undefined
    return product ? [catalogCard(card, product)] : []
  })
  const localTravelCodes = localCards.filter(card => card.category === 'travel').map(card => card.productCode).filter(Boolean)
  const travelCategory = [...catalogByCode.value.values()].find(product => localTravelCodes.some(code => code?.toLowerCase() === product.productCode.toLowerCase()))?.category
    || [...catalogByCode.value.values()].find(product => product.productCode.toUpperCase() === charterProductCode)?.category
    || 'travel'
  const added = [...catalogByCode.value.values()]
    .filter(product => product.category?.toLowerCase() === travelCategory.toLowerCase() && !localCodes.has(product.productCode))
    .map((product, index) => catalogCard({
      id: String(cards.length + index + 1), category: 'travel', city: 'all', productCode: product.productCode,
      title: product.name, chineseTitle: '', description: '', meta: ['', ''], image: charterCover, alt: product.name, priceUnit: 'per day',
    }, product))
  return [...local, ...added]
})
const travelCards = computed(() => catalogCards.value.filter(card => card.category === 'travel'))
const availableTravelCities = computed(() => travelCities(travelCards.value))
const selectedTravelCity = computed(() => availableTravelCities.value.some(city => city.id === travelCity.value) ? travelCity.value : '')
const travelCityOptions = computed(() => [{ id: '', label: 'Nationwide' }, ...availableTravelCities.value]
  .map(city => ({ ...city, count: travelCardsForCity(travelCards.value, city.id).length })))
const visibleCards = computed(() => activeCategory.value === 'travel'
  ? travelCardsForCity(travelCards.value, selectedTravelCity.value)
  : catalogCards.value.filter(card => card.category === activeCategory.value && (activeCity.value === 'all' || card.city === activeCity.value)))
const categoryCount = computed(() => catalogCards.value.filter(card => card.category === activeCategory.value).length)
const cityIntro = computed(() => activeCity.value === 'all' || activeCategory.value === 'travel' ? '' : activeInfo.value.city[activeCity.value])

function cityCount(city: CityId) {
  return catalogCards.value.filter(card => card.category === activeCategory.value && (city === 'all' || card.city === city)).length
}

function cityName(city: CityId) {
  return cities.find(item => item.id === city)?.label ?? 'Nationwide'
}

function selectCategory(category: CategoryId) {
  activeCategory.value = category
  activeCity.value = 'all'
  travelCity.value = ''
  updateEncounterQuery(category)
}

function selectCity(city: CityId) {
  activeCity.value = city
  updateEncounterQuery(activeCategory.value, city === 'all' ? undefined : city)
}

function selectTravelCity(city: string) {
  travelCity.value = city
  updateEncounterQuery('travel', city)
}

async function refreshClientCatalog() {
  catalogState.value = catalogRefreshStartState(Boolean(catalog.value?.length))
  try {
    catalog.value = await commerce.products()
    catalogState.value = catalogRefreshState(true, 'success')
  } catch {
    catalogState.value = catalogRefreshState(Boolean(catalog.value?.length), 'error')
  }
}

function onTabKeydown(event: KeyboardEvent, category: CategoryId) {
  const currentIndex = categories.findIndex(item => item.id === category)
  let nextIndex = currentIndex
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % categories.length
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + categories.length) % categories.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = categories.length - 1
  else return

  event.preventDefault()
  const nextCategory = categories[nextIndex]!
  selectCategory(nextCategory.id)
  void nextTick(() => document.getElementById(`enc-tab-${nextCategory.id}`)?.focus())
}

function cardPath(card: EncounterCard) {
  return card.landingPath || encounterCardPath(card)
}

function onCardImageError(event: Event, card: EncounterCard) {
  const image = event.currentTarget as HTMLImageElement
  if (card.coverUrl && image.dataset.fallback !== 'true') {
    image.dataset.fallback = 'true'
    image.src = `/images/encounters/catalog/${charterCover}.webp`
  }
}

function priceViewFor(card: EncounterCard) {
  const mappedProduct = card.productCode ? undefined : encounterProducts.find(product => product.slug === card.slug)
  const productCode = card.productCode ?? mappedProduct?.code
  const product = productCode ? catalogByCode.value.get(productCode) : undefined
  const priceProduct = product && card.category === 'travel'
    ? { ...product, lowestPrice: product.minPrice ?? product.lowestPrice }
    : product
  return encounterPriceView(Boolean(priceProduct && priceProduct.lowestPrice == null), catalogState.value, priceProduct)
}

const title = 'Encounters · LVYV — health, craft and travel services across China'
const description = 'Twenty-two services in China you can book on their own: English-speaking clinics and checkups in Beijing and Xi’an, hands-on craft and food hours, plus cars, guides and SIM cards for the days after you land.'
useLvyvSeo({ title, description, path: '/encounters', image: '/images/encounters/catalog/hero-tcm.webp', imageAlt: 'A traditional Chinese medicine practitioner taking a patient’s pulse at the wrist', jsonLd: [webPageJsonLd(title, description, '/encounters')] })
</script>

<style scoped>
.encounters-page{--white:#fff;--lime:#cff380;--lime-deep:#b9e45c;--forest:#105446;--forest-deep:#0b3a30;--forest-ink:#0d2c25;--ink:#16332a;--muted:#54685c;--line:#e2e9e0;--line-soft:#eef3ec;--font-heading:"Didot","Bodoni Moda","Playfair Display",Georgia,"Songti SC",serif;--font-body:Inter,"Source Han Sans SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;--font-ui:"Inter Tight",Inter,"PingFang SC","Microsoft YaHei",sans-serif;--ease:cubic-bezier(.22,.7,.2,1);--navh:78px;color:var(--ink);background:#fff;font-family:var(--font-body);font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased}
.encounters-page *{box-sizing:border-box}.encounters-page a{color:inherit;text-decoration:none}.encounters-page button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}.encounters-page img{display:block;max-width:100%}.encounters-page section{position:relative;padding:0}.encounters-page h1,.encounters-page h2,.encounters-page h3{margin:0;color:var(--ink);font-family:var(--font-heading);font-weight:700}.encounters-page p{margin-top:0}.encounters-page ul{margin:0;padding:0;list-style:none}.container{position:relative;width:90%;max-width:1200px;margin:0 auto}.eyebrow{display:inline-block;color:var(--lime);font:700 10.5px var(--font-ui);letter-spacing:.22em;text-transform:uppercase}
.enc-hero{overflow:hidden;padding:var(--navh) 0 0!important;background:var(--forest-deep)}.enc-hero-copy{margin:18px 0 0!important;color:rgba(255,255,255,.92);font-size:16px;line-height:1.6}.enc-hero-lede{max-width:52ch;margin:10px 0 0!important;color:rgba(255,255,255,.7);font-size:13.5px;line-height:1.7}.enc-hero-cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}.enc-hero .btn svg{width:13px;height:13px;flex:none}.enc-hero .btn-lime{background:var(--lime);color:var(--forest-deep)}.enc-hero .btn-lime:hover{background:var(--lime-deep)}.enc-hero .btn-ghost{border-color:rgba(255,255,255,.42);color:#fff}.enc-hero .btn-ghost:hover{border-color:#fff;background:rgba(255,255,255,.08)}
.enc-facts-band{border-bottom:1px solid var(--line);background:#fff}.enc-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:26px;padding:28px 0!important}.enc-facts li b{display:block;color:var(--forest);font:700 10px var(--font-ui);letter-spacing:.16em;text-transform:uppercase}.enc-facts li span{display:block;margin-top:6px;color:var(--muted);font-size:13px;line-height:1.55}
.enc-list{padding:0 0 112px!important;scroll-margin-top:84px}.enc-bar{position:sticky;top:var(--navh);z-index:60;border-bottom:1px solid var(--line);background:#fff}.enc-tabs{display:flex;justify-content:center;gap:clamp(22px,3.6vw,50px);overflow-x:auto;padding-top:22px;scrollbar-width:none}.enc-tabs::-webkit-scrollbar{display:none}.enc-tab{position:relative;flex:0 0 auto;padding:2px 0 12px;color:var(--muted);font-size:14px;white-space:nowrap}.enc-tab::after{position:absolute;right:0;bottom:0;left:0;height:2.5px;background:transparent;content:""}.enc-tab:hover,.enc-tab.is-on{color:var(--forest)}.enc-tab.is-on{font-weight:600}.enc-tab.is-on::after{background:var(--forest)}.enc-tab:focus-visible,.enc-city:focus-visible{outline:2px solid var(--forest);outline-offset:4px}.enc-citybar{display:flex;justify-content:center;padding:13px 0}.enc-cities{display:flex;gap:9px}.enc-city{display:inline-flex;align-items:center;gap:8px;padding:7px 11px;border:1px solid var(--line)!important;border-radius:4px;color:var(--muted);font-size:12px}.enc-city:hover{border-color:#9fb0a4!important}.enc-city.is-on{border-color:var(--forest)!important;background:var(--forest);color:#fff}.enc-city i{font-size:10px;font-style:normal;opacity:.72}.enc-scope{color:var(--muted);font-size:12px}.enc-list-head{max-width:760px;padding:56px 0 34px}.enc-kicker{display:block;margin-bottom:10px;color:var(--forest);font:700 10px var(--font-ui);letter-spacing:.18em;text-transform:uppercase}.enc-bar-title{font-size:clamp(29px,3vw,42px);line-height:1.17}.enc-card:hover{transform:translateY(-3px);border-color:#9fb0a4}.enc-card:hover .enc-card-media img{transform:scale(1.035)}.enc-card-body h3{font-size:17px;line-height:1.27}.enc-card-body h3 em{display:block;margin-top:4px;color:var(--muted);font:400 12px var(--font-body)}.enc-metas{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0 0!important}.enc-metas span{padding:4px 7px;background:#f3f6f1;color:var(--muted);font:600 9px var(--font-ui);letter-spacing:.06em;text-transform:uppercase}.enc-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-top:auto;padding-top:17px}.enc-price{display:flex;min-width:0;flex-direction:column}.enc-price b{color:var(--forest-deep);font:700 20px var(--font-heading);line-height:1.15}.enc-price i{margin-top:3px;color:var(--muted);font:500 9px var(--font-ui);letter-spacing:.1em;text-transform:uppercase}.link-arrow{display:inline-flex;align-items:center;gap:8px;padding-bottom:4px;border-bottom:1.5px solid var(--lime);color:var(--forest);font:600 10px var(--font-ui);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}.link-arrow svg{width:13px;height:13px;flex:0 0 13px}.link-arrow:hover{gap:13px;border-color:var(--forest)}.enc-note{display:grid;grid-template-columns:190px 1fr;gap:24px;margin-top:36px;padding:24px 26px;border:1px solid var(--line)}.enc-note .enc-kicker{margin:0;padding-top:3px}.enc-note p{margin:0!important;color:var(--muted);font-size:12.5px;line-height:1.8}.deciding-inner .eyebrow{color:var(--forest)}.deciding-inner h2{margin-top:12px;font-size:clamp(30px,3.1vw,44px);line-height:1.14}.deciding-inner h2 em{color:var(--forest);font-weight:400}.deciding-inner p{max-width:55ch;margin:12px 0 0!important;color:var(--muted);font-size:14px;line-height:1.8}.deciding-inner>.link-arrow{flex:0 0 auto;font-size:11px}
@media(max-width:900px){.encounters-page{--navh:78px}.enc-list-head{padding-top:44px}}
@media(max-width:680px){.encounters-page{--navh:64px}.container{width:90%}.enc-hero-copy{font-size:15px}.enc-hero-shot{min-height:260px;aspect-ratio:4/3}.enc-facts{gap:17px 14px;padding:20px 0!important}.enc-facts li b{font-size:9px;letter-spacing:.1em}.enc-facts li span{font-size:12px}.enc-list{padding-bottom:70px!important}.enc-intro{font-size:13px}.enc-grid{grid-template-columns:1fr;gap:14px}.enc-card-media img{aspect-ratio:16/10}.enc-card-body h3{font-size:17px}.enc-note{margin-top:25px;padding:19px}.enc-deciding{padding:58px 0!important}.deciding-inner{align-items:flex-start;flex-direction:column;gap:21px}.deciding-inner h2{font-size:32px}.deciding-inner p{font-size:13px}}
.encounters-page .enc-hero-inner{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,.96fr);width:90%;max-width:1200px;margin:0 auto;gap:clamp(24px,4vw,58px);align-items:center;min-height:min(62svh,560px)}
.encounters-page .enc-hero-in{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;max-width:620px;padding:30px 0 46px}
.encounters-page .enc-hero h1{max-width:none;margin:14px 0 0;color:#fff;text-transform:uppercase;font-size:clamp(24px,2.55vw,38.4px);line-height:1.18;letter-spacing:.03em}
.encounters-page .enc-hero h1 .hw{color:var(--lime);display:inline;padding:0 .03em;font-family:var(--font-heading);font-size:1.12em;font-weight:700;line-height:1;font-style:italic;letter-spacing:0;text-transform:none}
.encounters-page .enc-hero .btn{display:inline-flex;align-items:center;gap:8px;border:1px solid transparent;border-radius:3px;font:600 11.5px var(--font-ui);text-transform:uppercase;min-width:178px;justify-content:center;padding:15px 26px;letter-spacing:.14em}
.encounters-page .enc-hero-shot{position:relative;align-self:stretch;margin:0;overflow:hidden;background:#193f34;min-height:min(62svh,560px);border-left:1px solid rgba(255,255,255,.12)}
.encounters-page .enc-hero-shot img{position:absolute;inset:0;width:100%;object-fit:cover;height:100%;object-position:center 62%}
.encounters-page .enc-intro{color:var(--muted);max-width:75ch;margin:16px 0 0!important;padding-left:18px;border-left:2px solid var(--lime);font-size:.92rem;line-height:1.85}
.encounters-page .enc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
.encounters-page .enc-card{display:flex;min-width:0;flex-direction:column;border:1px solid var(--line);background:#fff;transition:transform .3s var(--ease),border-color .3s;overflow:hidden;border-radius:4px;box-shadow:0 2px 8px rgba(16,84,70,.045)}
.encounters-page .enc-card-media{position:relative;overflow:hidden;background:var(--line-soft);aspect-ratio:16/10}
.encounters-page .enc-card-media img{transition:transform .7s var(--ease);display:block;width:100%;height:100%;aspect-ratio:auto;object-fit:cover}
.encounters-page .enc-badge{position:absolute;font:600 9px var(--font-ui);text-transform:uppercase;top:12px;right:12px;left:auto;padding:4px 9px;border:0;border-radius:999px;background:rgba(255,255,255,.94);color:var(--ink);font-size:8.5px;letter-spacing:.14em}
.encounters-page .enc-no{position:absolute;font:italic 24px var(--font-heading);right:auto;bottom:12px;left:12px;padding:3px 8px;border-radius:2px;background:rgba(11,58,48,.8);color:#fff;font-size:.86rem;line-height:1.2;text-shadow:none}
.encounters-page .enc-card-body{display:flex;flex:1;flex-direction:column;padding:16px 16px 15px}
.encounters-page .enc-card-body>p:not(.enc-metas){margin:10px 0 0!important;color:var(--muted);display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:2;font-size:.79rem;line-height:1.66}
.encounters-page .enc-deciding{padding:84px 0!important;background:#f7f7ef}
.encounters-page .deciding-inner{justify-content:space-between;display:grid;grid-template-columns:1.15fr .85fr auto;align-items:center;gap:44px}
.encounters-page .deciding-title .eyebrow{color:var(--forest)}
.encounters-page .deciding-title h2{margin-top:16px;font-size:clamp(28px,2.9vw,38.4px);line-height:1.14}
.encounters-page .deciding-inner>p{max-width:38ch;margin:0!important;color:var(--muted);font-size:.94rem;line-height:1.8}
.encounters-page .deciding-inner>.btn{justify-self:end}
.encounters-page .btn-forest{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:14px 22px;border-radius:999px;background:var(--forest);color:#fff;font:600 11px var(--font-ui);letter-spacing:.12em;text-transform:uppercase;white-space:nowrap}
.encounters-page .btn-forest:hover{background:var(--forest-deep)}
.encounters-page .btn-forest svg{width:14px;height:14px}
@media(max-width:1080px){.encounters-page .enc-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.encounters-page .deciding-inner{grid-template-columns:1fr 1fr;gap:32px}.encounters-page .deciding-inner>.btn{grid-column:1/-1;justify-self:start}}
@media(max-width:900px){.encounters-page .enc-hero-inner{grid-template-columns:1fr;gap:0;min-height:0}.encounters-page .enc-hero-in{align-items:center;max-width:none;padding:34px 0;text-align:center}.encounters-page .enc-hero h1{font-size:clamp(42px,8vw,62px);max-width:22ch}.encounters-page .enc-hero-shot{aspect-ratio:16/9;height:clamp(220px,44vw,320px);min-height:0;border:0;border-top:1px solid rgba(255,255,255,.12)}.encounters-page .enc-hero-shot img{object-position:center 55%}.encounters-page .enc-facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;padding:22px 0!important}.encounters-page .enc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.encounters-page .enc-note{grid-template-columns:1fr;gap:10px;padding:20px 22px}.encounters-page .enc-deciding{padding:64px 0!important}.encounters-page .deciding-inner{grid-template-columns:1fr;gap:22px}.encounters-page .deciding-inner>.btn{grid-column:auto;justify-self:start}}
@media(max-width:680px){.encounters-page .enc-hero-in{padding:26px 0 28px}.encounters-page .enc-hero h1{font-size:clamp(24px,6.4vw,29px)}.encounters-page .enc-hero-cta{width:100%;flex-direction:column;align-items:stretch;gap:10px;margin-top:22px}.encounters-page .enc-hero .btn{width:100%;min-width:0;flex:1 1 auto}.encounters-page .enc-tabs{justify-content:center;gap:clamp(8px,3vw,14px);padding-top:18px}.encounters-page .enc-tab{padding-bottom:10px;font-size:clamp(11px,3vw,12px)}.encounters-page .enc-citybar{justify-content:flex-start;overflow-x:auto}.encounters-page .enc-cities{gap:7px}.encounters-page .enc-city{padding:7px 9px}.encounters-page .enc-list-head{margin:28px 0 24px;padding:0}.encounters-page .enc-bar-title{font-size:1.2rem}.encounters-page .enc-card-body{padding:15px}.encounters-page .deciding-title h2{font-size:32px}}
@media(max-width:560px){.encounters-page .enc-grid{grid-template-columns:1fr;gap:18px}}
</style>

<style scoped>
.encounters-page{--white:#fff;--cream:#fdfff3;--lime:#cff380;--lime-deep:#b9e45c;--forest:#105446;--forest-deep:#0b3a30;--forest-ink:#0d2c25;--ink:#16332a;--muted:#54685c;--line:#e2e9e0;--line-soft:#eef3ec;--font-heading:"Didot","Bodoni Moda","Playfair Display",Georgia,"Songti SC",serif;--font-body:"Inter","Source Han Sans SC","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;--font-ui:"Inter Tight","Inter","PingFang SC","Microsoft YaHei",sans-serif;--font-cursive:"Caveat","Snell Roundhand",cursive;--max:1200px;--ease:cubic-bezier(.22,.7,.2,1);--navh:78px;color:var(--ink);background:var(--white);font-family:var(--font-body);font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased}
.encounters-page *{box-sizing:border-box;margin:0;padding:0}
.encounters-page a{color:inherit;text-decoration:none}
.encounters-page button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.encounters-page img{display:block;max-width:100%}
.encounters-page h1,.encounters-page h2,.encounters-page h3,.encounters-page h4{font-family:var(--font-heading);font-weight:700;letter-spacing:-.018em;color:var(--ink)}
.encounters-page ul{list-style:none}
.container{position:relative;width:90%;max-width:var(--max);margin:0 auto}
.eyebrow{display:inline-block;background:none;color:var(--forest);font-family:var(--font-ui);font-size:10.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;padding:0}
.encounters-page .link-arrow{font-family:var(--font-ui);font-size:12px;font-weight:600;line-height:1.6;letter-spacing:.11em;text-transform:uppercase;color:var(--forest);display:inline-flex;align-items:center;gap:8px;padding-bottom:4px;white-space:nowrap;border-bottom:1.5px solid var(--lime);transition:gap .25s var(--ease),border-color .25s}
.link-arrow svg{width:13px;height:13px;flex:0 0 13px}
.link-arrow:hover{gap:14px;border-color:var(--forest)}
.encounters-page .btn{display:inline-flex;align-items:center;gap:9px;border-radius:999px;padding:14px 25px;font-family:var(--font-ui);font-size:14px;font-weight:600;letter-spacing:.01em;transition:background .2s,color .2s,border-color .2s;cursor:pointer}
.encounters-page .btn svg{width:15px;height:15px;transition:transform .25s var(--ease)}
.encounters-page .btn:hover svg{transform:translateX(3px)}
.encounters-page .btn-lime{background:var(--lime);color:var(--forest-deep)}
.encounters-page .btn-lime:hover{background:var(--lime-deep)}
.encounters-page .btn-ghost{border:1px solid rgba(255,255,255,.6);color:#fff}
.encounters-page .btn-ghost:hover{border-color:#fff;background:rgba(255,255,255,.1)}
.encounters-page .btn-forest{background:var(--forest);color:#fff}
.encounters-page .btn-forest:hover{background:var(--forest-deep)}

.encounters-page .enc-hero{position:relative;padding:var(--navh) 0 0;background:var(--forest-deep);overflow:hidden}
.encounters-page .enc-hero-inner{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,.96fr);gap:clamp(24px,4vw,58px);align-items:center;min-height:min(62vh,560px);min-height:min(62svh,560px)}
.encounters-page .enc-hero-in{display:flex;flex-direction:column;align-items:flex-start;text-align:left;max-width:620px;padding:30px 0 46px;position:relative;z-index:2}
.encounters-page .enc-hero .eyebrow{background:none;padding:0;color:rgba(255,255,255,.86);font-size:10px;font-weight:600;line-height:1.6;letter-spacing:.34em;text-transform:uppercase}
.encounters-page .enc-hero h1{margin:14px 0 0;max-width:none;color:#fff;text-transform:uppercase;font-size:clamp(1.5rem,2.55vw,2.4rem);line-height:1.18;letter-spacing:.03em}
.encounters-page .enc-hero h1 .hw{display:inline-block;padding:0 .03em;font-family:var(--font-heading);font-style:italic;font-weight:700;font-size:1.12em;line-height:1;text-transform:none;letter-spacing:-.01em;color:var(--lime)}
.encounters-page .enc-hero-copy{margin:18px 0 0;color:rgba(255,255,255,.92);font-size:1rem;line-height:1.6}
.encounters-page .enc-hero-lede{margin:10px 0 0;max-width:52ch;color:rgba(255,255,255,.7);font-size:.84rem;line-height:1.7}
.encounters-page .enc-hero-cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.encounters-page .enc-hero .btn{border-radius:3px;text-transform:uppercase;font-family:var(--font-ui);font-size:11.5px;font-weight:600;line-height:1.6;letter-spacing:.14em;gap:9px;padding:15px 26px;min-width:178px;justify-content:center}
.encounters-page .enc-hero .btn-lime{background:var(--lime);color:var(--forest-deep);border:1px solid var(--lime)}
.encounters-page .enc-hero .btn-lime:hover{background:var(--lime-deep);border-color:var(--lime-deep);color:var(--forest-deep)}
.encounters-page .enc-hero .btn-ghost{border-color:rgba(255,255,255,.42);color:#fff}
.encounters-page .enc-hero .btn-ghost:hover{border-color:#fff;background:rgba(255,255,255,.08)}
.encounters-page .enc-hero-shot{position:relative;align-self:stretch;min-height:min(62vh,560px);min-height:min(62svh,560px);overflow:hidden;border-left:1px solid rgba(255,255,255,.12)}
.encounters-page .enc-hero-shot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 62%}

.encounters-page .enc-facts-band{padding:0;border-bottom:1px solid var(--line);background:var(--white)}
.encounters-page .enc-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:26px;max-width:1040px;margin:0 auto;padding:26px 0!important;text-align:center}
.encounters-page .enc-facts li b{display:block;font-family:var(--font-ui);font-size:10px;font-weight:700;line-height:1.6;letter-spacing:.16em;text-transform:uppercase;color:var(--forest)}
.encounters-page .enc-facts li span{display:block;margin-top:6px;font-size:.83rem;line-height:1.55;color:var(--muted)}

.encounters-page .enc-list{padding:0 0 112px!important;background:var(--white);scroll-margin-top:0}
.encounters-page .enc-bar{position:sticky;top:var(--enc-nav-h,var(--navh));z-index:60;background:#fff;border-bottom:1px solid var(--line);padding:20px 0 15px;transition:padding .25s var(--ease),box-shadow .25s var(--ease)}
:global(html:has(.encounters-page)){scroll-padding-top:var(--enc-nav-h,78px)}
@media(max-width:680px){:global(html:has(.encounters-page)){scroll-padding-top:var(--enc-nav-h,64px)}}
.encounters-page .enc-bar.is-stuck{padding:13px 0 11px;box-shadow:0 1px 0 var(--line),0 10px 26px rgba(16,84,70,.055)}
.encounters-page .enc-tabs{display:flex;flex-wrap:nowrap;justify-content:center;gap:clamp(22px,3.6vw,50px);overflow-x:auto;padding:0;scrollbar-width:none;-ms-overflow-style:none}
.encounters-page .enc-tabs::-webkit-scrollbar{display:none}
.encounters-page .enc-tab{position:relative;flex:0 0 auto;display:block;border:0;background:none;padding:2px 0 12px;font-family:var(--font-ui);font-size:13.5px;font-weight:500;letter-spacing:.01em;color:#8b9d92;white-space:nowrap;cursor:pointer;transition:color .2s var(--ease)}
.encounters-page .enc-tab::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2.5px;background:transparent;transition:background .2s var(--ease)}
.encounters-page .enc-tab:hover{color:var(--forest)}
.encounters-page .enc-tab.is-on{color:var(--forest);font-weight:600}
.encounters-page .enc-tab.is-on::after{background:var(--forest)}
.encounters-page .enc-tab:focus-visible,.encounters-page .enc-city:focus-visible{outline:2px solid var(--forest);outline-offset:4px}
.encounters-page .enc-kicker{display:block;margin-bottom:10px;font-family:var(--font-ui);font-size:10px;font-weight:700;line-height:1.6;letter-spacing:.18em;text-transform:uppercase;color:var(--forest)}
.encounters-page .enc-citybar{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:12px}
.encounters-page .enc-cities{display:flex;gap:8px;flex-wrap:wrap}
.encounters-page .enc-cities[hidden],.encounters-page .enc-scope[hidden]{display:none}
.encounters-page .enc-city{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line);border-radius:999px;padding:6px 14px;font-family:var(--font-ui);font-size:12px;font-weight:600;color:var(--ink);background:var(--white);transition:background .2s,border-color .2s,color .2s}
.encounters-page .enc-city i{font-style:normal;font-size:10px;font-weight:500;color:#8b9d92}
.encounters-page .enc-city:hover{border-color:#9fb0a4}
.encounters-page .enc-city.is-on{background:var(--forest);border-color:var(--forest);color:#fff}
.encounters-page .enc-city.is-on i{color:rgba(255,255,255,.72)}
.encounters-page .enc-scope{font-family:var(--font-ui);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#8b9d92}
.encounters-page .enc-list-head{max-width:780px;margin:40px 0 32px;padding:0}
.encounters-page .enc-bar-title{font-size:clamp(1.4rem,2.3vw,1.95rem);line-height:1.22;letter-spacing:-.015em}
.encounters-page .enc-intro{max-width:none!important;margin:16px 0 0!important;padding-left:18px;border-left:2px solid var(--lime);font-size:.92rem;line-height:1.85;color:var(--muted)}
.encounters-page .enc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
.encounters-page .enc-card{display:flex;min-width:0;flex-direction:column;background:var(--white);border:1px solid var(--line);border-radius:4px;overflow:hidden;box-shadow:none;transition:border-color .25s var(--ease),transform .25s var(--ease)}
.encounters-page .enc-card[hidden]{display:none}
.encounters-page .enc-card:hover{border-color:#9fb0a4;transform:translateY(-3px)}
.encounters-page .enc-card-media{position:relative;overflow:hidden;background:var(--line-soft)}
.encounters-page .enc-card-media img{width:100%;aspect-ratio:16/10;object-fit:cover;transition:transform .7s var(--ease)}
.encounters-page .enc-card:hover .enc-card-media img{transform:scale(1.035)}
.encounters-page .enc-badge{position:absolute;top:12px;right:12px;background:rgba(255,255,255,.94);color:var(--ink);font-family:var(--font-ui);font-size:8.5px;font-weight:600;line-height:1.6;letter-spacing:.14em;text-transform:uppercase;padding:4px 9px;border-radius:2px}
.encounters-page .enc-no{position:absolute;left:12px;bottom:12px;padding:3px 8px;border-radius:2px;background:rgba(11,58,48,.8);color:#fff;font-family:var(--font-heading);font-style:italic;font-weight:700;font-size:.86rem;line-height:1.2;letter-spacing:.02em}
.encounters-page .enc-card-body{display:flex;flex-direction:column;flex:1;padding:16px 16px 15px}
.encounters-page .enc-card-body h3{font-size:1rem;line-height:1.26;letter-spacing:-.012em}
.encounters-page .enc-card-body h3 em{display:block;margin-top:4px;font-family:var(--font-ui);font-style:normal;font-size:10.5px;font-weight:500;line-height:1.26;letter-spacing:.02em;color:var(--muted)}
.encounters-page .enc-card-body>p{margin:9px 0 0!important;font-size:.79rem;line-height:1.66;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.encounters-page .enc-card-body>p:not(.enc-metas){margin:9px 0 0!important}
.encounters-page .enc-metas{display:flex;flex-wrap:nowrap;overflow:hidden;align-items:center;gap:0 6px;margin:11px 0 0;padding:0;background:transparent;font-family:var(--font-ui);font-size:8.5px;font-weight:600;line-height:1.6;letter-spacing:.09em;text-transform:uppercase;color:#7d8f83}
.encounters-page .enc-metas span{padding:0;background:transparent;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit}
.encounters-page .enc-metas span+span::before{content:"·";margin-right:7px;color:#c3d0c6}
.encounters-page .enc-metas span{white-space:nowrap}
.encounters-page .enc-foot{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-top:12px;padding-top:11px;border-top:1px solid var(--line-soft)}
.encounters-page .enc-price b{display:block;font-family:var(--font-heading);font-size:1.08rem;font-weight:700;letter-spacing:-.02em;color:var(--forest);line-height:1.1}
.encounters-page .enc-price i{display:block;margin-top:3px;font-family:var(--font-ui);font-style:normal;font-size:8.5px;font-weight:500;line-height:1.6;letter-spacing:.1em;text-transform:uppercase;color:#8b9d92}
.encounters-page .enc-go{font-size:10.5px}
.encounters-page .enc-go svg{width:12px;height:12px}
.encounters-page .enc-note{display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:26px;align-items:start;margin-top:44px;padding:22px 26px;border:1px solid var(--line);border-radius:4px}
.encounters-page .enc-note h4,.encounters-page .enc-note .enc-kicker{font-family:var(--font-ui);font-size:9.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--forest);padding-top:2px;margin:0}
.encounters-page .enc-note p{font-size:.84rem;line-height:1.8;color:var(--muted)}
.encounters-page .enc-deciding{background:var(--cream);padding:84px 0}
.encounters-page .deciding-inner{display:grid;grid-template-columns:1.15fr .85fr auto;gap:44px;align-items:center}
.encounters-page .deciding-inner h2{margin-top:16px;font-size:clamp(1.75rem,2.9vw,2.4rem);line-height:1.14;letter-spacing:-.02em}
.encounters-page .deciding-inner>p{font-size:.94rem;line-height:1.8;color:var(--muted);max-width:38ch}
.encounters-page .deciding-inner>.btn{justify-self:end;padding:14px 25px;font-family:var(--font-ui);font-size:14px;font-weight:600;line-height:1.6;letter-spacing:.01em;text-transform:none}

@media(max-width:1080px){.encounters-page .enc-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.encounters-page .deciding-inner{grid-template-columns:1fr 1fr;gap:32px}.encounters-page .deciding-inner>.btn{grid-column:1/-1;justify-self:start}}
@media(max-width:900px){.encounters-page .enc-hero-inner{grid-template-columns:1fr;gap:0;min-height:0}.encounters-page .enc-hero-in{align-items:center;text-align:center;max-width:none;padding:34px 0}.encounters-page .enc-hero h1{max-width:22ch}.encounters-page .enc-hero-shot{min-height:0;height:clamp(220px,44vw,320px);border-left:0;border-top:1px solid rgba(255,255,255,.12)}.encounters-page .enc-hero-shot img{object-position:center 55%}.encounters-page .enc-facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;padding:22px 0}.encounters-page .enc-bar{padding:16px 0 12px}.encounters-page .enc-bar.is-stuck{padding:11px 0 9px}.encounters-page .enc-cities{overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:2px;flex-wrap:nowrap;scrollbar-width:none}.encounters-page .enc-cities::-webkit-scrollbar{display:none}.encounters-page .enc-city{flex:0 0 auto}.encounters-page .enc-list-head{margin:28px 0 24px}.encounters-page .enc-note{grid-template-columns:1fr;gap:10px;padding:20px 22px}.encounters-page .enc-deciding{padding:64px 0}.encounters-page .deciding-inner{grid-template-columns:1fr;gap:22px}.encounters-page .deciding-inner>.btn{justify-self:start}}
@media(max-width:820px){.encounters-page .enc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:680px){.encounters-page{--navh:64px}.encounters-page .enc-facts{gap:18px 16px;padding:20px 0!important}.encounters-page .enc-hero-in{padding:26px 0 28px}.encounters-page .enc-hero-shot{height:clamp(200px,52vw,260px)}.encounters-page .enc-hero h1{margin-top:14px}.encounters-page .enc-hero-cta{gap:10px;margin-top:22px}.encounters-page .enc-hero .btn{min-width:0;flex:1 1 auto}.encounters-page .enc-tab{padding:2px 0 10px;font-size:13px}.encounters-page .enc-tabs{gap:22px;padding:0}.encounters-page .enc-list{padding-bottom:78px!important}.encounters-page .enc-bar-title{font-size:1.2rem}.encounters-page .enc-card-body{padding:15px 15px 14px}}
.encounters-page .enc-bar{top:var(--enc-nav-h,var(--navh))}
@media(max-width:560px){.encounters-page .enc-grid{grid-template-columns:1fr;gap:18px}.encounters-page .enc-hero-cta{width:100%}.encounters-page .enc-hero .btn{flex:1 1 100%}}
</style>
