import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { encounterCardPath, encounterProductPath, encounterProducts, encounterSitemapPaths } from '../shared/utils/encounterProducts.ts'
import { encounterCardAction, encounterPriceView } from '../app/utils/encounterPrice.ts'

const reserved = [
  { number: 18, code: 'TRAVEL-FLIGHTS-HOTELS', slug: 'flights-hotels', image: '/images/encounters/catalog/hotel.webp' },
  { number: 19, code: 'TRAVEL-AIRPORT-PICKUP', slug: 'airport-pickup', image: '/images/encounters/catalog/pickup.webp' },
  { number: 20, code: 'TRAVEL-PRIVATE-CHARTER', slug: 'private-charter', image: '/images/encounters/catalog/charter.webp' },
  { number: 21, code: 'TRAVEL-LOCAL-GUIDE', slug: 'local-guide', image: '/images/encounters/catalog/guide.webp' },
  { number: 22, code: 'TRAVEL-24H-SUPPORT', slug: '24-hour-support', image: '/images/encounters/catalog/support.webp' },
]
const nginxConfig = readFileSync(new URL('../web.conf', import.meta.url), 'utf8')
const defaultLayout = readFileSync(new URL('../app/layouts/default.vue', import.meta.url), 'utf8')

test('Travel services map to reserved landing pages and preserve quoted encounter cards', () => {
  for (const expected of reserved) {
    const product = encounterProducts.find(item => item.code === expected.code)
    assert.ok(product)
    assert.equal(product.serviceNumber, expected.number)
    assert.equal(product.slug, expected.slug)
    assert.equal(product.ready, expected.number !== 18)
    assert.equal(product.kind, 'service')
    assert.equal(product.city, 'Nationwide')
    assert.equal(product.image, expected.image)
    assert.equal(encounterProductPath(product), `/product/${expected.slug}`)
    assert.equal(encounterCardPath({ productCode: expected.code, slug: expected.slug }), expected.number === 18 ? '/wish' : `/product/${expected.slug}`)
    assert.equal(encounterCardAction(encounterPriceView(true, 'success')), 'Book this one')
    assert.deepEqual(encounterPriceView(true, 'success'), { value: 'Quoted', showUnit: true })
  }
})

test('Ready encounter card paths switch to the mapped landing page and reserved paths stay out of sitemap URLs', () => {
  const existing = encounterProducts.find(item => item.code === 'ENC-BJ-CHINA-RITUAL')
  assert.ok(existing)
  assert.equal(encounterCardPath({ slug: existing.slug, productCode: existing.code }), '/product/beijing-china-ritual')

  const paths = encounterSitemapPaths([
    ...reserved.map(item => ({ landingPath: `/product/${item.slug}` })),
    { landingPath: '/product/beijing-china-ritual' },
  ])
  assert.deepEqual(paths, ['/product/airport-pickup', '/product/private-charter', '/product/local-guide', '/product/24-hour-support', '/product/beijing-china-ritual'])
})

test('Reserved flights-hotels keeps Encounters navigation active without hiding the default footer', () => {
  assert.match(defaultLayout, /const servicePaths = new Set\(encounterProducts\.filter\(product => product\.kind === 'service'\)/)
  assert.match(defaultLayout, /const isEncountersExperience = computed\(\(\) =>[\s\S]*servicePaths\.has\(currentPath\.value\)\)/)
  assert.match(defaultLayout, /const hidesFooter = computed\(\(\) =>[\s\S]*isLiveServicePath\.value\)/)
  assert.doesNotMatch(defaultLayout.match(/const hidesFooter = computed\(\(\) =>([\s\S]*?)\n/)?.[1] ?? '', /servicePaths/)
})

test('Nginx sends launched travel services to indexable SSR and keeps flights-hotels reserved', () => {
  const liveRule = nginxConfig.match(/location ~ \^\/product\/\((airport-pickup\|private-charter\|local-guide\|24-hour-support)\)\/\?\$ \{([\s\S]*?)\n    \}/)
  assert.ok(liveRule, 'launched service routes have a dedicated Nginx location rule')
  assert.match(liveRule[2], /try_files\s+""\s+@encounter_ssr;/)
  assert.doesNotMatch(liveRule[2], /X-Robots-Tag/)
  const reservedStart = nginxConfig.indexOf('location ~ ^/product/flights-hotels/?$ {')
  assert.notEqual(reservedStart, -1, 'flights-hotels remains reserved')
  const reservedRule = nginxConfig.slice(reservedStart, nginxConfig.indexOf('\n    }', reservedStart))
  assert.match(reservedRule, /try_files\s+""\s+@encounter_ssr;/)
  assert.match(reservedRule, /add_header\s+X-Robots-Tag\s+"noindex, nofollow"\s+always;/)

  const routePattern = new RegExp(`^/product/(?:${liveRule[1].split('|').join('|')})/?$`)
  for (const { slug } of reserved) {
    if (slug === 'flights-hotels') continue
    assert.equal(routePattern.test(`/product/${slug}`), true, `${slug} without trailing slash`)
    assert.equal(routePattern.test(`/product/${slug}/`), true, `${slug} with trailing slash`)
  }
  assert.equal(routePattern.test('/product/flights-hotels'), false)
})
