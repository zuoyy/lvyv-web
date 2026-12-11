import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { encounterCardPath, encounterProducts } from '../shared/utils/encounterProducts.ts'
import { serializeJsonLd } from '../shared/utils/seoJson.ts'

const slugs = ['airport-pickup', 'private-charter', 'local-guide', '24-hour-support', 'flights-hotels']
const root = new URL('../', import.meta.url)

test('five launched services have thin route files and ready catalog mappings', () => {
  for (const slug of slugs) {
    const route = readFileSync(new URL(`app/pages/product/${slug}.vue`, root), 'utf8')
    const page = JSON.parse(readFileSync(new URL(`app/data/travel-services/${slug}.json`, root), 'utf8'))
    const product = encounterProducts.find(item => item.slug === slug)
    assert.match(route, new RegExp(`slug="${slug}"`))
    assert.equal(page.slug, slug)
    assert.equal(product?.ready, true)
    assert.equal(encounterCardPath({ slug, productCode: product?.code }), `/product/${slug}`)
    assert.equal(page.code, product?.code)
    assert.equal(page.css.includes('.travel-service-page'), true)
    assert.match(page.markup, /<main class="travel-service-detail">/)
    assert.doesNotMatch(page.markup + page.css, /encounter-experience-detail/)
    assert.match(page.css, /overflow-x:clip/)
    assert.match(page.markup, /id="reqModalCopyAct"/)
  }
})

test('prototype assets are local WebP files and every converted file is referenced', () => {
  const referenced = new Set()
  for (const slug of slugs) {
    const page = JSON.parse(readFileSync(new URL(`app/data/travel-services/${slug}.json`, root), 'utf8'))
    assert.doesNotMatch(page.markup + page.css, /lvyv-travel-home\.app\.workbuddy\.host|assets\/[^\s)]+\.(?:jpe?g|png)/i)
    for (const match of (page.markup + page.css).matchAll(/\/images\/travel-services\/((?:[a-z0-9-]+\/)*[a-z0-9-]+\.webp)/gi)) referenced.add(match[1])
    assert.ok(existsSync(new URL(`public${page.heroImage}`, root)), `${slug} hero exists`)
  }
  const files = readdirSync(new URL('public/images/travel-services/', root), { recursive: true }).filter(file => file.endsWith('.webp'))
  assert.deepEqual([...files].sort(), [...referenced].sort(), 'no missing or unreferenced WebP files')
  assert.equal(files.filter(file => file.startsWith('flights-hotels/')).length, 18)
})

test('prototype shell is removed and shared page handles site footer and request interactions', () => {
  const component = readFileSync(new URL('app/components/travel-services/TravelServicePage.vue', root), 'utf8')
  assert.match(component, /<EncounterHomeFooter \/>/)
  assert.match(component, /querySelectorAll<HTMLElement>\('\.faq-q'\)/)
  assert.match(component, /mailto:lin@lvyv\.com/)
  assert.match(component, /navigator\.clipboard\.writeText/)
  assert.doesNotMatch(component, /replaceChildren\(/)
  assert.match(component, /new IntersectionObserver/)
  assert.match(component, /bookObserver\?\.disconnect\(\)/)
  assert.match(component, /fieldLabels\.get\(key\)/)
  assert.match(component, /overflowLocked/)
  assert.match(component, /window\.clearTimeout\(focusTimer\)/)
  assert.match(component, /position:fixed;left:0;right:0;bottom:0/)
  assert.doesNotMatch(component, /\.travel-service-page\.travel-service-page/)
  assert.match(component, /field\.options\[field\.selectedIndex\]\?\.textContent\?\.replace\(\/\\s\+\/g, ' '\)\.trim\(\)/)
  assert.match(component, /\.travel-service-page \.tl-phase\{vertical-align:top\}/)
  for (const slug of slugs) {
    const page = JSON.parse(readFileSync(new URL(`app/data/travel-services/${slug}.json`, root), 'utf8'))
    assert.doesNotMatch(page.markup, /<header|<footer|data-lang-toggle/i)
  }
})

test('flights and hotels retains English sections, brand logos and reusable confirmation controls', () => {
  const page = JSON.parse(readFileSync(new URL('app/data/travel-services/flights-hotels.json', root), 'utf8'))
  assert.equal([...page.markup.matchAll(/<section\b/g)].length, 9)
  for (const id of ['hero', 'brands', 'details', 'service-flow', 'onboarding', 'compare', 'faq', 'request', 'reqConfirm', 'reqCancel', 'reqModalCopyAct']) {
    assert.match(page.markup, new RegExp(`id="${id}"`))
  }
  assert.equal([...page.markup.matchAll(/<img\b[^>]*\/brands\//g)].length, 12)
  assert.doesNotMatch(page.markup, /<script|\son\w+=|data-zh|workbuddy|https?:\/\//i)
  assert.match(page.css, /hero-courtyard-sm\.webp/)
  assert.doesNotMatch(page.css, /width:\s*(?:93\.484375|58\.453125)px|\.travel-service-detail\+\.encounter-home-footer|\.travel-service-page html\.lang-zh/)
  assert.match(page.markup, /<select id="fHotel"[\s\S]*?<option value="recommend">Concierge's recommendation<\/option>/)
  assert.match(page.markup, /<select id="fBundle"[\s\S]*?<option value="both">Flights \+ hotel \(recommended\)<\/option>/)
  assert.match(page.markup, /<option value="aironly">Flights only, no hotel<\/option>/)
})

test('SEO JSON-LD serializer escapes script-breaking characters', () => {
  assert.equal(serializeJsonLd({ value: '</script>&\u2028' }), '{"value":"\\u003c/script\\u003e\\u0026\\u2028"}')
})
