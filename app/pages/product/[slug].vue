<template>
  <main v-if="!product.ready" class="coming-soon-page">
    <section class="coming-soon-hero">
      <div class="coming-soon-copy">
        <nav aria-label="Breadcrumb">
          <NuxtLink to="/encounters">Encounters</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>{{ product.categoryLabel || 'Travel services' }}</span>
        </nav>
        <p class="coming-soon-kicker">Service #{{ product.serviceNumber }} <span aria-hidden="true">·</span> {{ product.categoryLabel }} · Coming soon</p>
        <h1>{{ product.title }}</h1>
        <p class="coming-soon-intro">{{ product.description }}</p>
        <div class="coming-soon-tags" aria-label="Service highlights">
          <span v-for="highlight in product.highlights" :key="highlight">{{ highlight }}</span>
        </div>
        <div class="coming-soon-actions">
          <NuxtLink class="coming-soon-primary" to="/wish">Write your wish</NuxtLink>
          <NuxtLink class="coming-soon-secondary" to="/encounters">Back to Encounters</NuxtLink>
        </div>
      </div>
      <figure class="coming-soon-image">
        <img :src="encounterImage(product.image)" :alt="product.title" fetchpriority="high">
        <figcaption>{{ product.city }} <span aria-hidden="true">·</span> {{ product.duration }}</figcaption>
      </figure>
    </section>
    <section class="coming-soon-note" aria-label="Availability">
      <span class="coming-soon-note-mark" aria-hidden="true"></span>
      <div>
        <h2>Landing page in development</h2>
        <p>This service is currently arranged by custom quote. Tell us what you need and our team will help plan the details.</p>
      </div>
    </section>
  </main>
  <main v-else class="encounter-detail">
    <header class="detail-hero">
      <img :src="encounterImage(content?.hero ?? product.image)" alt="" fetchpriority="high">
      <div class="hero-inner">
        <nav aria-label="Breadcrumb">
          <NuxtLink to="/encounters">Encounters</NuxtLink>
          <span aria-hidden="true">/</span>
          <NuxtLink :to="'/encounters?city=' + (product.city === 'Beijing' ? 'beijing' : 'xian') + '#list'">{{ product.city }}</NuxtLink>
        </nav>
        <p class="eyebrow">{{ product.city }} · {{ product.duration }}</p>
        <h1>{{ productName === product.title ? content?.heading || productName : productName }}</h1>
        <p v-if="content" class="intro">{{ content.description }}</p>
        <a v-if="sku" class="hero-book" href="#book">Book this {{ product.kind === 'route' ? 'route' : 'experience' }} · {{ usd(sku.price) }} / person</a>
      </div>
    </header>

    <div class="detail-body">
      <template v-if="content">
        <div v-if="content.gallery.length" class="gallery">
          <figure v-for="photo in content.gallery" :key="photo.image + photo.caption">
            <img :src="encounterImage(photo.image)" alt="" loading="lazy">
            <figcaption>{{ photo.caption }}</figcaption>
          </figure>
        </div>

        <section v-if="product.kind === 'experience' && content.highlights.length" class="detail-section">
          <h2>What you’ll experience</h2>
          <div class="highlights">
            <article v-for="highlight in content.highlights" :key="highlight.title">
              <img v-if="highlight.image" :src="encounterImage(highlight.image)" alt="" loading="lazy">
              <div><h3>{{ highlight.title }}</h3><p>{{ highlight.description }}</p></div>
            </article>
          </div>
        </section>

        <section v-if="content.days.some(day => day.steps.length)" class="detail-section">
          <h2>{{ product.kind === 'route' ? 'Your itinerary' : 'Your visit' }}</h2>
          <article v-for="(day, index) in content.days" :key="day.title" class="day">
            <h3><span v-if="content.days.length > 1">Day {{ index + 1 }} · </span>{{ day.title }}</h3>
            <ol>
              <li v-for="step in day.steps" :key="step.time + step.description">
                <span class="step-time">{{ step.time }}</span>
                <div><strong v-if="step.title">{{ step.title }}</strong><p>{{ step.description }}</p></div>
              </li>
            </ol>
          </article>
        </section>

        <section v-if="product.kind === 'route' && content.highlights.length" class="detail-section">
          <h2>Route highlights</h2>
          <div class="highlights">
            <article v-for="highlight in content.highlights" :key="highlight.title">
              <img v-if="highlight.image" :src="encounterImage(highlight.image)" alt="" loading="lazy">
              <div><h3>{{ highlight.title }}</h3><p>{{ highlight.description }}</p></div>
            </article>
          </div>
        </section>

        <div v-if="content.included.length || content.excluded.length" class="inclusions detail-section">
          <section v-if="content.included.length">
            <h2>What’s included</h2>
            <ul><li v-for="item in content.included" :key="item">{{ item }}</li></ul>
          </section>
          <section v-if="content.excluded.length">
            <h2>Additional costs</h2>
            <ul><li v-for="item in content.excluded" :key="item">{{ item }}</li></ul>
          </section>
        </div>

        <section v-if="content.faq.length" class="detail-section">
          <h2>Common questions</h2>
          <details v-for="item in content.faq" :key="item.question">
            <summary>{{ item.question }}</summary>
            <p>{{ item.answer }}</p>
          </details>
        </section>
      </template>

      <EncounterBooking :key="product.code" :product="product" :product-name="productName" :sku="sku" :status="status" @retry="refresh()" />
      <p v-if="product.kind === 'experience'" class="related">
        <NuxtLink :to="relatedRoute">Explore the full {{ product.city }} route →</NuxtLink>
      </p>
    </div>
  </main>
</template>

<script setup lang="ts">
import { encounterImage, encounterProducts } from '~~/shared/utils/encounterProducts'
import { encounterContent } from '~/data/encounterContent'
import { useLvyvSeo } from '~/composables/useSeo'

definePageMeta({ key: route => route.path })

const slug = String(useRoute().params.slug)
const product = encounterProducts.find(item => item.slug === slug)
if (!product) throw createError({ statusCode: 404, statusMessage: 'Product not found' })
const content = encounterContent[slug]
const booking = product.ready ? await useEncounterProduct(product, {
  title: product.title + ' · ' + product.city + ' | LVYV',
  description: content?.description || product.title + ' in ' + product.city + '. ' + product.duration + '.',
  hero: content?.hero,
}) : null
if (!product.ready) {
  useLvyvSeo({
    title: product.title + ' · Coming Soon | LVYV',
    description: product.description || product.title + ' · ' + product.duration,
    image: encounterImage(product.image),
    path: '/product/' + product.slug,
    noindex: true,
  })
}
const productName = computed(() => booking?.productName.value ?? product.title)
const sku = computed(() => booking?.sku.value)
const status = computed(() => booking?.status.value ?? 'success')
const refresh = () => booking?.refresh()
const relatedRoute = product.city === 'Beijing' ? '/product/beijing-china-ritual' : '/product/xian-ancient-pharmacy'
</script>

<style scoped src="~/assets/css/encounter-detail.css"></style>
<style scoped>
.coming-soon-page {
  --soon-paper: #fcfbf7;
  --soon-ink: #1e3a2f;
  --soon-green: #145447;
  --soon-muted: #61736a;
  --soon-line: #dce6dd;
  padding: 88px max(24px, calc((100vw - 1120px) / 2)) 76px;
  background: var(--soon-paper);
  color: var(--soon-ink);
  font-family: Inter, "Inter Tight App", sans-serif;
}
.coming-soon-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(320px, .92fr);
  align-items: center;
  gap: clamp(36px, 7vw, 92px);
  max-width: 1120px;
  margin: 0 auto;
}
.coming-soon-copy nav { display: flex; flex-wrap: wrap; gap: 10px; color: var(--soon-muted); font-size: 12px; }
.coming-soon-copy nav a:hover { color: var(--soon-green); text-decoration: underline; }
.coming-soon-kicker {
  margin: 42px 0 12px;
  color: #a47532;
  font: 700 10px/1.5 "Inter Tight App", Inter, sans-serif;
  letter-spacing: 0;
  text-transform: uppercase;
}
.coming-soon-copy h1 {
  max-width: 620px;
  margin: 0;
  color: var(--soon-ink);
  font: 500 clamp(42px, 5vw, 68px)/1.04 "Cormorant Garamond", "Playfair Display", Georgia, serif;
}
.coming-soon-intro { max-width: 570px; margin: 20px 0 0; color: #43574d; font-size: 15px; line-height: 1.8; }
.coming-soon-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
.coming-soon-tags span { padding: 6px 10px; border: 1px solid #d8e2d9; color: #40594c; font-size: 11px; line-height: 1.4; }
.coming-soon-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; margin-top: 30px; }
.coming-soon-primary { display: inline-flex; min-height: 46px; align-items: center; justify-content: center; padding: 0 22px; background: var(--soon-green); color: #fff; font-size: 12px; font-weight: 600; }
.coming-soon-primary:hover { background: #0f4439; }
.coming-soon-secondary { color: var(--soon-green); font-size: 12px; font-weight: 600; }
.coming-soon-secondary:hover { text-decoration: underline; text-underline-offset: 4px; }
.coming-soon-image { position: relative; min-width: 0; margin: 0; }
.coming-soon-image img { display: block; width: 100%; aspect-ratio: 4 / 4.4; object-fit: cover; }
.coming-soon-image figcaption { position: absolute; right: 0; bottom: 0; padding: 10px 14px; background: rgba(252, 251, 247, .94); color: #40594c; font-size: 10px; }
.coming-soon-note { display: flex; max-width: 1120px; align-items: flex-start; gap: 18px; margin: 54px auto 0; padding: 22px 0 0; border-top: 1px solid var(--soon-line); }
.coming-soon-note-mark { flex: 0 0 2px; width: 2px; min-height: 22px; background: #ad7b39; }
.coming-soon-note h2 { margin: 0; color: var(--soon-ink); font: 600 17px/1.4 "Playfair Display", Georgia, serif; }
.coming-soon-note p { max-width: 720px; margin: 6px 0 0; color: var(--soon-muted); font-size: 12px; line-height: 1.7; }
@media (max-width: 760px) {
  .coming-soon-page { padding: 76px 20px 52px; }
  .coming-soon-hero { grid-template-columns: 1fr; gap: 30px; }
  .coming-soon-kicker { margin-top: 28px; }
  .coming-soon-copy h1 { max-width: 500px; font-size: 46px; }
  .coming-soon-image { grid-row: 1; }
  .coming-soon-image img { aspect-ratio: 16 / 10; }
  .coming-soon-note { margin-top: 38px; }
}
@media (max-width: 420px) {
  .coming-soon-page { padding-inline: 16px; }
  .coming-soon-copy h1 { font-size: 40px; }
  .coming-soon-actions { gap: 14px; }
}
</style>
