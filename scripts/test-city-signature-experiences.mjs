import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { cityBookingAction, cityPriceLabel, citySignatureExperienceIds, citySignatureExperiences, resolveCityPriceStatus } from '../app/utils/citySignatureExperiences.ts'

test('all signature routes have valid local assets, products and three different recommendations', () => {
  assert.equal(citySignatureExperienceIds.length, 6)
  const slugs = new Set(citySignatureExperienceIds.map(id => citySignatureExperiences[id].slug))
  const codes = new Set(citySignatureExperienceIds.map(id => citySignatureExperiences[id].productCode))
  assert.equal(slugs.size, 6)
  assert.equal(codes.size, 6)
  for (const id of citySignatureExperienceIds) {
    const route = citySignatureExperiences[id]
    assert.match(route.image, /^\/images\/cities\/[\w/-]+\.webp$/)
    assert.ok(existsSync(resolve('public', route.image.slice(1))), route.image)
    assert.ok(route.productCode && route.slug && route.lead && route.quote)
    assert.equal(route.otherIds.length, 3)
    assert.ok(!route.otherIds.includes(id))
    for (const otherId of route.otherIds) assert.ok(citySignatureExperiences[otherId])
    assert.doesNotMatch(JSON.stringify(route), /workbuddy\.host/i)
    assert.ok(route.includes.length && route.days.length && route.notes.length && route.facts.length)
  }
})

test('price labels cover pending, available, unavailable and error states', () => {
  assert.equal(cityPriceLabel('pending'), 'Checking price…')
  assert.equal(cityPriceLabel('available', 504), '$504')
  assert.equal(cityPriceLabel('available', 504.5), '$504.5')
  assert.equal(cityPriceLabel('unavailable'), 'Currently unavailable')
  assert.equal(cityPriceLabel('error'), 'Price unavailable')
})

test('price status preserves a loaded SKU through refresh errors and recovers after initial error', () => {
  assert.equal(resolveCityPriceStatus('pending', false), 'pending')
  assert.equal(resolveCityPriceStatus('success', false), 'unavailable')
  assert.equal(resolveCityPriceStatus('error', false), 'error')
  assert.equal(resolveCityPriceStatus('error', true), 'available')
  assert.equal(resolveCityPriceStatus('success', true), 'available')
})

test('booking action switches to wish when there is no bookable SKU', () => {
  assert.deepEqual(cityBookingAction(true), { label: 'Book this route', wish: false })
  assert.deepEqual(cityBookingAction(false), { label: 'Write your wish', wish: true })
})

test('template renders the unit only with a live SKU and routes unavailable CTAs to /wish', async () => {
  const { readFile } = await import('node:fs/promises')
  const source = await readFile(new URL('../app/components/CitySignatureExperiencePage.vue', import.meta.url), 'utf8')
  assert.match(source, /<small v-if="sku">\{\{ experience\.priceUnit \}\}<\/small>/)
  assert.match(source, /v-else class="btn xp-cta" to="\/wish"/)
  assert.match(source, /@click="booking\?\.open\(\)"/)
  assert.match(source, /experience\.value\.slug/)
})
