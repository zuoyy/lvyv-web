import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { encounterCardPath, encounterProductPath, encounterProducts, encounterSitemapPaths } from '../shared/utils/encounterProducts.ts'
import { encounterCardAction, encounterPriceView } from '../app/utils/encounterPrice.ts'

const services = [
  { number: 18, code: 'TRAVEL-FLIGHTS-HOTELS', slug: 'flights-hotels', image: '/images/encounters/catalog/hotel.webp' },
  { number: 19, code: 'TRAVEL-AIRPORT-PICKUP', slug: 'airport-pickup', image: '/images/encounters/catalog/pickup.webp' },
  { number: 20, code: 'TRAVEL-PRIVATE-CHARTER', slug: 'private-charter', image: '/images/encounters/catalog/charter.webp' },
  { number: 21, code: 'TRAVEL-LOCAL-GUIDE', slug: 'local-guide', image: '/images/encounters/catalog/guide.webp' },
  { number: 22, code: 'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE', slug: 'dedicated-concierge-consulting-assistance', image: '/images/encounters/catalog/support.webp' },
]
const nginxConfig = readFileSync(new URL('../web.conf', import.meta.url), 'utf8')
const defaultLayout = readFileSync(new URL('../app/layouts/default.vue', import.meta.url), 'utf8')

test('Travel services map to launched landing pages and preserve quoted encounter cards', () => {
  for (const expected of services) {
    const product = encounterProducts.find(item => item.code === expected.code)
    assert.ok(product)
    assert.equal(product.serviceNumber, expected.number)
    assert.equal(product.slug, expected.slug)
    assert.equal(product.ready, true)
    assert.equal(product.kind, 'service')
    assert.equal(product.city, 'Nationwide')
    assert.equal(product.image, expected.image)
    assert.equal(encounterProductPath(product), `/product/${expected.slug}`)
    assert.equal(encounterCardPath({ productCode: expected.code, slug: expected.slug }), `/product/${expected.slug}`)
    assert.equal(encounterCardAction(encounterPriceView(true, 'success')), 'Book this one')
    assert.deepEqual(encounterPriceView(true, 'success'), { value: 'Quoted', showUnit: true })
  }
})

test('Ready encounter card paths switch to the mapped landing page and reserved paths stay out of sitemap URLs', () => {
  const existing = encounterProducts.find(item => item.code === 'ENC-BJ-CHINA-RITUAL')
  assert.ok(existing)
  assert.equal(encounterCardPath({ slug: existing.slug, productCode: existing.code }), '/product/beijing-china-ritual')

  const launched = [...services.map(item => `/product/${item.slug}`), '/product/beijing-china-ritual']
  const reserved = { ...existing, slug: 'reserved-fixture', code: 'TEST-RESERVED', ready: false }
  encounterProducts.push(reserved)
  try {
    assert.equal(encounterCardPath({ slug: reserved.slug, productCode: reserved.code }), '/wish')
    assert.deepEqual(encounterSitemapPaths([...launched, encounterProductPath(reserved)].map(landingPath => ({ landingPath }))), launched)
  } finally {
    encounterProducts.pop()
  }
})

test('Launched services keep Encounters navigation active and use their own footer', () => {
  assert.match(defaultLayout, /const servicePaths = new Set\(encounterProducts\.filter\(product => product\.kind === 'service'\)/)
  assert.match(defaultLayout, /const isEncountersExperience = computed\(\(\) =>[\s\S]*servicePaths\.has\(currentPath\.value\)\)/)
  assert.match(defaultLayout, /const hidesFooter = computed\(\(\) =>[\s\S]*isLiveServicePath\.value\)/)
  assert.match(defaultLayout, /product\.kind === 'service' && product\.ready/)
  assert.doesNotMatch(defaultLayout.match(/const hidesFooter = computed\(\(\) =>([\s\S]*?)\n/)?.[1] ?? '', /servicePaths/)
})

test('The dynamic product page preserves its coming-soon fallback', () => {
  const fallback = readFileSync(new URL('../app/pages/product/[slug].vue', import.meta.url), 'utf8')
  assert.match(fallback, /v-if="!product.ready" class="coming-soon-page"/)
  assert.match(fallback, /if \(!product\.ready\)[\s\S]*?noindex: true/)
})

test('Nginx sends all five launched travel services to indexable SSR', () => {
  const liveRule = nginxConfig.match(/location ~ \^\/product\/\((airport-pickup\|[^)]+)\)\/\?\$ \{([\s\S]*?)\n    \}/)
  assert.ok(liveRule, 'launched service routes have a dedicated Nginx location rule')
  assert.match(liveRule[2], /try_files\s+""\s+@encounter_ssr;/)
  assert.doesNotMatch(liveRule[2], /X-Robots-Tag/)
  assert.doesNotMatch(nginxConfig, /location ~ \^\/product\/flights-hotels/)

  const routePattern = new RegExp(`^/product/(?:${liveRule[1].split('|').join('|')})/?$`)
  for (const { slug } of services) {
    assert.equal(routePattern.test(`/product/${slug}`), true, `${slug} without trailing slash`)
    assert.equal(routePattern.test(`/product/${slug}/`), true, `${slug} with trailing slash`)
  }
  assert.match(nginxConfig, /location = \/product\/24-hour-support \{ return 301 \/product\/dedicated-concierge-consulting-assistance\$is_args\$args; \}/)
  assert.match(nginxConfig, /location = \/product\/24-hour-support\/ \{ return 301 \/product\/dedicated-concierge-consulting-assistance\$is_args\$args; \}/)
})
