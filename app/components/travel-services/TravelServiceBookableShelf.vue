<template>
  <TravelServicePage :slug="slug" :details-target="product && packages.length ? 'bookable' : 'details'">
    <template #after-hero="{ requestQuote }">
      <section v-if="product && packages.length" id="bookable" class="bookable" aria-labelledby="bookable-options-title">
        <div class="bookable-inner">
          <header class="bk-shelf-title">
            <p>Bookable Now · Fixed-Price Booking</p>
            <h2 id="bookable-options-title">{{ product.cityLabel?.trim() || product.name }} · {{ packages.length }} {{ family.label }} {{ packages.length === 1 ? 'Option' : 'Options' }}</h2>
          </header>
          <div class="bk-grid">
            <article v-for="{ sku, subtitle, badge, unit, extra } in packages" :key="sku.skuCode" class="bk-card">
              <div class="bk-card-top">
                <div>
                  <h3>{{ sku.name }}</h3>
                  <p v-if="product.cityLabel?.trim() || subtitle">{{ [product.cityLabel?.trim(), subtitle].filter(Boolean).join(' · ') }}</p>
                </div>
                <span v-if="badge" class="bk-spec">{{ badge }}</span>
              </div>
              <div class="bk-price"><small>From</small>{{ usd(sku.price) }} USD</div>
              <p class="bk-unit">{{ unit }}</p>
              <dl v-if="extra.length" class="bk-facts">
                <div v-for="spec in extra" :key="spec.key"><dt>{{ spec.label }}</dt><dd>{{ spec.value }}</dd></div>
              </dl>
              <NuxtLink class="bk-buy" :to="checkoutPath(product.productCode || productCode, sku.skuCode)">Buy Now →</NuxtLink>
              <button class="bk-tbd" type="button" @click="requestQuote(product.cityLabel?.trim() || product.cityCode?.trim() || '', sku.name, badge || sku.name)">Dates not set? Request a quote</button>
            </article>
          </div>
          <p class="bk-foot">Prices shown are <strong>USD reference rates</strong>; the final amount is confirmed at checkout. Your dedicated concierge responds in real time, 8:00–22:00.</p>
        </div>
      </section>
    </template>
  </TravelServicePage>
</template>

<script setup lang="ts">
import TravelServicePage from '~/components/travel-services/TravelServicePage.vue'
import { checkoutPath, usd, type CatalogDetail } from '~/composables/useCommerce'
import { activeTravelSkus, charterProductCode, charterSkuCopy, guideProductCode, guideSkuCopy, travelProductQuery } from '~/utils/travelCatalog'
import { onMounted, shallowReactive, watch } from 'vue'

const props = defineProps<{ slug: 'private-charter' | 'local-guide' }>()
const family = props.slug === 'local-guide'
  ? { code: guideProductCode, label: 'Language', skuCopy: guideSkuCopy }
  : { code: charterProductCode, label: 'Vehicle', skuCopy: charterSkuCopy }
const route = useRoute()
const commerce = useCommerce()
const productCode = computed(() => travelProductQuery(route.query.product) || family.code)
const initialCode = productCode.value
async function loadDetail(code: string) {
  try {
    return await commerce.product(code)
  } catch {
    return null
  }
}
const { data: initial } = await useAsyncData(`${props.slug}:${initialCode}`, async () => ({
  detail: await loadDetail(initialCode),
  fromServer: import.meta.server,
}))
const browserDetails = shallowReactive(new Map<string, CatalogDetail | null>())
const attemptedCodes = new Set<string>()
const detail = computed(() => browserDetails.get(productCode.value)
  ?? (productCode.value === initialCode ? initial.value?.detail : null))
const product = computed(() => detail.value?.product)
const packages = computed(() => activeTravelSkus(detail.value?.skus)
  .filter(sku => Number.isFinite(sku.price) && sku.price >= 0)
  .map(sku => ({ sku, ...family.skuCopy(sku) })))

onMounted(() => {
  watch(productCode, async (code) => {
    if (code === initialCode && (initial.value?.detail || initial.value?.fromServer === false)) return
    if (attemptedCodes.has(code)) return
    attemptedCodes.add(code)
    // Responses are stored by request code so a late response cannot replace the active shelf.
    browserDetails.set(code, await loadDetail(code))
  }, { immediate: true })
})
</script>

<style scoped>
.bookable { background: var(--paper, #fcfbf7); border-block: 1px solid var(--line, #e8e4dc); }
.bookable-inner { max-width: 1200px; margin-inline: auto; padding: 56px 48px; }
.bk-shelf-title { margin-bottom: 16px; }
.bk-shelf-title p { margin: 0 0 6px; color: var(--muted); font-size: 11px; font-weight: 700; text-transform: uppercase; }
.bk-shelf-title h2 { margin: 0; color: var(--green); font-size: 22px; font-weight: 600; }
.bk-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.bk-card { display: flex; flex-direction: column; gap: 8px; min-width: 0; background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 16px; overflow-wrap: anywhere; transition: transform .15s, border-color .15s, box-shadow .15s; }
.bk-card:hover, .bk-card:focus-within { transform: translateY(-2px); border-color: #b6d2ab; box-shadow: 0 8px 22px #1e3a2f14; }
.bk-card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.bk-card-top h3 { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.35; }
.bk-card-top p { margin: 2px 0 0; color: var(--muted); font-size: 12px; }
.bk-spec { flex-shrink: 0; max-width: 46%; color: var(--green); background: var(--lime-pale); border: 1px solid #d7e6d0; border-radius: 5px; padding: 3px 8px; font-size: 11px; font-weight: 700; }
.bk-price { margin-top: 6px; color: var(--green); font-size: 20px; font-weight: 700; line-height: 1.2; }
.bk-price small { display: block; margin-bottom: 3px; color: var(--muted); font-size: 10px; font-weight: 500; text-transform: uppercase; }
.bk-unit { margin: -4px 0 4px; color: var(--muted); font-size: 11px; }
.bk-facts { margin: 0 0 6px; color: var(--muted); font-size: 12px; }
.bk-facts div { display: flex; justify-content: space-between; gap: 8px; }
.bk-facts dd { margin: 0; text-align: right; }
.bk-buy { display: flex; align-items: center; justify-content: center; min-height: 44px; margin-top: auto; padding: 10px 16px; background: var(--green); color: #fff; border-radius: 100px; font-size: 13px; font-weight: 600; }
.bk-buy:hover { background: var(--green-deep); }
.bk-card .bk-tbd { align-self: center; padding: 4px 0 0; background: transparent; border: 0; color: var(--muted); cursor: pointer; font-size: 12px; text-decoration: underline; }
.bk-tbd:hover { color: var(--green); }
.bk-foot { margin: 18px 0 0; padding-top: 16px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12.5px; line-height: 1.6; }
.bk-foot strong { color: var(--green); }
@media (max-width: 1024px) { .bk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .bookable-inner { padding: 40px 24px; }
  .bk-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) { .bk-card { transition: none; } }
</style>
