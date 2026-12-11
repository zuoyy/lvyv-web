import assert from 'node:assert/strict'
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

test('Travel services map to reserved landing pages and preserve quoted encounter cards', () => {
  for (const expected of reserved) {
    const product = encounterProducts.find(item => item.code === expected.code)
    assert.ok(product)
    assert.equal(product.serviceNumber, expected.number)
    assert.equal(product.slug, expected.slug)
    assert.equal(product.ready, false)
    assert.equal(product.kind, 'service')
    assert.equal(product.city, 'Nationwide')
    assert.equal(product.image, expected.image)
    assert.equal(encounterProductPath(product), `/product/${expected.slug}`)
    assert.equal(encounterCardPath({ productCode: expected.code, slug: expected.slug }), '/wish/create')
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
  assert.deepEqual(paths, ['/product/beijing-china-ritual'])
})
