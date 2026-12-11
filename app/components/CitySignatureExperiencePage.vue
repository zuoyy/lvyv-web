<template>
  <div>
  <main class="experience-page">
    <section class="xp-hero">
      <img :src="experience.image" :alt="experience.alt" fetchpriority="high">
      <div class="container xp-hero-in">
        <nav class="xp-crumb" aria-label="Breadcrumb">
          <NuxtLink to="/cities">Cities</NuxtLink><span>/</span><NuxtLink to="/cities#signature">Signature</NuxtLink>
        </nav>
        <h1>{{ experience.titleParts[0] }}<em>{{ experience.titleParts[1] }}</em></h1>
        <ul class="xp-meta">
          <li>{{ experience.city }}</li><li>{{ experience.duration }}</li>
          <li><b>{{ metaPrice }}</b></li><li>{{ experience.group }}</li>
        </ul>
      </div>
    </section>

    <section class="xp-body">
      <div class="container xp-grid">
        <div class="xp-main">
          <p class="xp-lead">{{ experience.lead }}</p>
          <blockquote class="xp-quote">{{ experience.quote }}</blockquote>
          <h2>What’s included<span>All of it is in the price</span></h2>
          <ul class="xp-inc"><li v-for="item in experience.includes" :key="item[0]"><span><b>{{ item[0] }}</b> — {{ item[1] }}</span></li></ul>
          <h2>How the days run<span>Day by day</span></h2>
          <dl class="xp-days"><div v-for="day in experience.days" :key="day[0]"><dt>{{ day[0] }}</dt><dd><b>{{ day[1] }}</b>{{ day[2] }}</dd></div></dl>
          <h2>Good to know<span>Before you book</span></h2>
          <ul class="xp-notes"><li v-for="note in experience.notes" :key="note">{{ note }}</li></ul>
        </div>

        <aside class="xp-book" aria-label="Booking">
          <span class="k">{{ experience.kicker }}</span>
          <p class="xp-price">{{ priceText }}<small v-if="sku">{{ experience.priceUnit }}</small></p>
          <ul class="xp-facts"><li v-for="fact in experience.facts" :key="fact[0]"><span>{{ fact[0] }}</span><b>{{ fact[1] }}</b></li></ul>
          <button v-if="isBookable" class="btn xp-cta" type="button" @click="booking?.open()">{{ action.label }}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h14"/><path d="M12.5 6.5L18 12l-5.5 5.5"/></svg></button>
          <NuxtLink v-else class="btn xp-cta" to="/wish">{{ action.label }}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h14"/><path d="M12.5 6.5L18 12l-5.5 5.5"/></svg></NuxtLink>
          <NuxtLink class="xp-alt" :to="questionPath">Ask a question first</NuxtLink>
          <p class="xp-fine">{{ isBookable ? 'Your preferred date is confirmed with our team once payment is received.' : 'Tell us what you have in mind and our team will help plan it.' }}</p>
        </aside>
      </div>
    </section>

    <section class="xp-more">
      <div class="container">
        <div class="xp-more-h"><h2>Other signature routes</h2><NuxtLink to="/cities#signature">All six</NuxtLink></div>
        <div class="xp-swap">
          <NuxtLink v-for="other in otherExperiences" :key="other.id" :to="`/product/${other.slug}`">
            <img :src="other.image" :alt="other.alt" loading="lazy">
            <h3>{{ other.titleParts[0] }}<em>{{ other.titleParts[1] }}</em></h3>
            <span>{{ other.city }} · {{ other.duration }}</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <EncounterBookingDialog v-if="product" ref="booking" :product="product" :product-name="bookingName" :sku="sku" :status="status" @retry="refresh()" />
  </main>
  <EncounterHomeFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { cityBookingAction, cityPriceLabel, citySignatureExperiences, resolveCityPriceStatus, type CitySignatureExperienceId } from '~/utils/citySignatureExperiences'
import { encounterProducts } from '~~/shared/utils/encounterProducts'
import { webPageJsonLd } from '~/composables/useSeo'

const props = defineProps<{ routeId: CitySignatureExperienceId }>()
const experience = computed(() => citySignatureExperiences[props.routeId])
const product = encounterProducts.find(item => item.code === experience.value.productCode)
if (!product) throw createError({ statusCode: 404, statusMessage: 'City route not found' })
const { productName, sku, status, refresh } = await useEncounterProduct(product, {
  title: `${experience.value.titleParts.join('')} · ${experience.value.city} | LVYV`,
  description: experience.value.lead,
  hero: experience.value.image,
})
const booking = useTemplateRef('booking')
const isBookable = computed(() => !!sku.value)
const priceStatus = computed(() => resolveCityPriceStatus(status.value, !!sku.value))
const priceText = computed(() => cityPriceLabel(priceStatus.value, sku.value?.price, 'USD'))
const metaPrice = computed(() => priceStatus.value === 'available' ? `From ${priceText.value}` : priceText.value)
const action = computed(() => cityBookingAction(isBookable.value))
const otherExperiences = computed(() => experience.value.otherIds.map(id => citySignatureExperiences[id as CitySignatureExperienceId]))
const questionPath = '/#contact'
const bookingName = computed(() => productName.value || experience.value.titleParts.join(''))
onMounted(() => {
  if (status.value === 'error' && !sku.value) void refresh()
})
useHead(() => ({
  script: [{ key: 'city-route-jsonld', type: 'application/ld+json', innerHTML: JSON.stringify(webPageJsonLd(
    `${bookingName.value} · ${experience.value.city} | LVYV`, experience.value.lead, `/product/${experience.value.slug}`,
  )) }],
}))
</script>

<style scoped>
@font-face{font-family:'Inter Tight';src:url('../../node_modules/@fontsource/inter-tight/files/inter-tight-latin-400-normal.woff2') format('woff2');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:'Inter Tight';src:url('../../node_modules/@fontsource/inter-tight/files/inter-tight-latin-500-normal.woff2') format('woff2');font-style:normal;font-weight:500;font-display:swap}
@font-face{font-family:'Inter Tight';src:url('../../node_modules/@fontsource/inter-tight/files/inter-tight-latin-600-normal.woff2') format('woff2');font-style:normal;font-weight:600;font-display:swap}
@font-face{font-family:'Inter Tight';src:url('../../node_modules/@fontsource/inter-tight/files/inter-tight-latin-700-normal.woff2') format('woff2');font-style:normal;font-weight:700;font-display:swap}
.experience-page{--white:#fff;--paper:#f8f8f8;--lime:#cff380;--lime-deep:#b9e45c;--forest:#105446;--forest-deep:#0b3a30;--forest-ink:#0d2c25;--ink:#16332a;--muted:#54685c;--line:#e2e9e0;--line-soft:#eef3ec;--font-heading:'Didot','Bodoni Moda','Playfair Display',Georgia,'Songti SC',serif;--font-body:'Inter','Source Han Sans SC','Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;--font-ui:'Inter Tight','Inter','PingFang SC','Microsoft YaHei',sans-serif;--navh:78px;color:var(--ink);font-family:var(--font-body);font-size:16px;line-height:1.6;background:var(--white);-webkit-font-smoothing:antialiased}
.experience-page *{box-sizing:border-box}
.experience-page section{padding:0}
.experience-page h1,.experience-page h2,.experience-page h3,.experience-page h4{margin:0;font-family:var(--font-heading);font-weight:700;color:var(--ink)}
.experience-page h1,.experience-page h2,.experience-page h3,.experience-page h4{letter-spacing:-.018em}
.experience-page p,.experience-page ul,.experience-page dl,.experience-page blockquote{margin:0;padding:0}
.experience-page ul{list-style:none}
.experience-page a{color:inherit;text-decoration:none}
.experience-page button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.experience-page .container{position:relative;width:90%;max-width:1200px;margin:0 auto}
.experience-page .xp-hero{position:relative;height:calc(430px + var(--navh));padding:var(--navh) 0 120px;overflow:hidden;background:var(--forest-ink)}
.experience-page .xp-hero>img{position:absolute;inset:var(--navh) 0 0;width:100%;height:calc(100% - var(--navh));object-fit:cover}
.experience-page .xp-hero::after{content:"";position:absolute;inset:var(--navh) 0 0;background:rgba(7,24,19,.52);pointer-events:none}
.experience-page .xp-hero-in{position:absolute;left:0;right:0;bottom:0;z-index:2;padding-bottom:38px}
.experience-page .xp-crumb{display:flex;gap:9px;align-items:center;color:rgba(255,255,255,.78);font-family:var(--font-ui);font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.experience-page .xp-crumb a{color:inherit;border-bottom:1px solid rgba(255,255,255,.4);padding-bottom:2px}
.experience-page .xp-hero h1{margin-top:16px;color:#fff;font-size:clamp(1.7rem,3vw,2.5rem);line-height:1.12;max-width:22ch;letter-spacing:-.015em}
.experience-page .xp-hero h1 em,.experience-page .xp-swap h3 em{font-style:italic;color:var(--lime)}
.experience-page .xp-meta{display:flex;flex-wrap:wrap;gap:10px 26px;margin-top:18px}
.experience-page .xp-meta li{font-family:var(--font-ui);font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#fff;opacity:.9}
.experience-page .xp-meta li b{font-weight:600}
.experience-page .xp-body{background:var(--paper);padding:62px 0 78px;border-bottom:1px solid var(--line)}
.experience-page .xp-grid{display:grid;grid-template-columns:1.6fr .84fr;gap:clamp(28px,4.5vw,64px);align-items:start}
.experience-page .xp-lead{font-size:1rem;line-height:1.82;color:var(--ink);max-width:58ch}
.experience-page .xp-quote{margin-top:24px;padding-left:20px;border-left:3px solid var(--lime-deep);font-family:var(--font-heading);font-style:italic;font-size:1.02rem;line-height:1.62;color:var(--forest);max-width:56ch}
.experience-page .xp-main h2{margin-top:46px;font-size:1.02rem;line-height:1.6;letter-spacing:0;color:var(--ink)}
.experience-page .xp-main h2 span{display:block;margin-top:6px;font-family:var(--font-ui);font-size:9px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#8b9d92}
.experience-page .xp-inc{margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:0 30px}
.experience-page .xp-inc li{display:flex;gap:9px;padding:11px 0;border-top:1px solid var(--line);font-size:.86rem;line-height:1.5;color:var(--muted)}
.experience-page .xp-inc li b{color:var(--ink);font-weight:600}
.experience-page .xp-inc li::before{content:"";flex:0 0 5px;width:5px;height:5px;margin-top:.55em;background:var(--lime-deep)}
.experience-page .xp-days{margin-top:20px;border-top:1px solid var(--line)}
.experience-page .xp-days>div{display:grid;grid-template-columns:62px 1fr;gap:20px;padding:15px 0;border-bottom:1px solid var(--line)}
.experience-page .xp-days dt{font-family:var(--font-ui);font-size:9.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--forest);padding-top:3px}
.experience-page .xp-days dd{font-size:.88rem;line-height:1.62;color:var(--muted)}
.experience-page .xp-days dd b{display:block;color:var(--ink);font-weight:600;font-size:.92rem;margin-bottom:3px}
.experience-page .xp-notes{margin-top:18px}
.experience-page .xp-notes li{position:relative;padding-left:15px;margin-top:10px;font-size:.83rem;line-height:1.65;color:var(--muted)}
.experience-page .xp-notes li::before{content:"";position:absolute;left:0;top:.6em;width:5px;height:5px;background:var(--line)}
.experience-page .xp-book{position:sticky;top:calc(var(--navh) + 24px);background:var(--white);border:1px solid var(--line);border-radius:6px;padding:26px 24px 24px}
.experience-page .xp-book .k{font-family:var(--font-ui);font-size:9px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8b9d92}
.experience-page .xp-price{margin-top:12px;font-family:var(--font-heading);font-size:1.72rem;line-height:1.1;color:var(--ink);letter-spacing:.01em}
.experience-page .xp-price small{display:block;margin-top:7px;font-family:var(--font-ui);font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#8b9d92}
.experience-page .xp-facts{margin:20px 0 22px;border-top:1px solid var(--line)}
.experience-page .xp-facts li{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--line-soft);font-size:.79rem;color:var(--muted)}
.experience-page .xp-facts b{color:var(--ink);font-weight:600}
.experience-page .xp-cta{width:100%;display:inline-flex;align-items:center;gap:9px;justify-content:center;background:var(--forest);color:#fff;border-radius:3px;font-family:var(--font-ui);font-size:11px;font-weight:600;letter-spacing:.16em;text-align:start;text-transform:uppercase;padding:15px 18px}
.experience-page .xp-cta:hover{background:var(--forest-deep)}
.experience-page .xp-cta svg{width:15px;height:15px;flex:0 0 15px}
.experience-page .xp-alt{display:block;margin-top:12px;text-align:center;font-family:var(--font-ui);font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--forest)}
.experience-page .xp-fine{margin-top:14px;font-size:.7rem;line-height:1.6;color:#8b9d92;text-align:center}
.experience-page .xp-more{background:var(--white);padding:64px 0 76px}
.experience-page .xp-more-h{display:flex;align-items:baseline;justify-content:space-between;gap:20px}
.experience-page .xp-more h2{font-size:clamp(1.15rem,1.8vw,1.5rem);line-height:1.6;letter-spacing:-.01em}
.experience-page .xp-more-h>a{font-family:var(--font-ui);font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--forest);border-bottom:1.5px solid var(--lime-deep);padding-bottom:4px;white-space:nowrap}
.experience-page .xp-swap{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:26px}
.experience-page .xp-swap>a{display:block;border-radius:6px;overflow:hidden;background:var(--white);text-decoration:none;color:inherit}
.experience-page .xp-swap img{display:block;width:100%;height:210px;object-fit:cover;transition:transform .55s cubic-bezier(.22,.7,.2,1)}
.experience-page .xp-swap>a:hover img{transform:scale(1.03)}
.experience-page .xp-swap h3{margin-top:13px;font-size:.98rem;line-height:1.25}
.experience-page .xp-swap h3 em{color:var(--ink)}
.experience-page .xp-swap span{display:block;margin-top:5px;font-family:var(--font-ui);font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#8b9d92}
@media(max-width:1080px){.experience-page .xp-grid{grid-template-columns:1.4fr .9fr}.experience-page .xp-swap{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:900px){.experience-page .xp-hero{height:auto;min-height:340px;padding:var(--navh) 0 0}.experience-page .xp-hero-in{position:relative;left:auto;right:auto;bottom:auto;padding:34px 0 40px}.experience-page .xp-hero>img,.experience-page .xp-hero::after{inset:var(--navh) 0 0;height:auto}.experience-page .xp-body{padding:44px 0 56px}.experience-page .xp-grid{grid-template-columns:1fr;gap:34px}.experience-page .xp-book{position:static}.experience-page .xp-inc{grid-template-columns:1fr}.experience-page .xp-more{padding:48px 0 56px}}
@media(max-width:680px){.experience-page .xp-hero h1{font-size:clamp(1.35rem,6vw,1.7rem)}.experience-page .xp-meta{gap:8px 18px}.experience-page .xp-swap{grid-template-columns:1fr}.experience-page .xp-swap img{height:190px}.experience-page .xp-lead,.experience-page .xp-quote{font-size:.92rem}}
</style>
