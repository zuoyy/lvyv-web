import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  CHRISTMAS_FALLBACK_PRICE,
  CHRISTMAS_PRODUCT_CODE,
  CHRISTMAS_SKU_CODE,
  christmasInitialStep,
  christmasOrderPayload,
  selectChristmasSku,
} from '../app/utils/christmas.ts'

const webConfig = await readFile(new URL('../web.conf', import.meta.url), 'utf8')
const sitemap = await readFile(new URL('../server/routes/sitemaps/static.xml.get.ts', import.meta.url), 'utf8')
const page = await readFile(new URL('../app/pages/campaigns/christmas.vue', import.meta.url), 'utf8')
const nuxtConfig = await readFile(new URL('../nuxt.config.ts', import.meta.url), 'utf8')

test('Christmas route uses generated page with SSR fallback and is indexed', () => {
  assert.match(webConfig, /location = \/campaigns\/christmas \{[^}]*try_files \/campaigns\/christmas\/index\.html \/campaigns\/christmas\.html @encounter_ssr/s)
  assert.match(webConfig, /location \^~ \/campaigns\/ \{[^}]*try_files \$uri \$uri\/ @encounter_ssr/s)
  assert.match(nuxtConfig, /'\/campaigns\/\*\*': \{ prerender: false \}/)
  assert.match(nuxtConfig, /'\/campaigns\/christmas': \{ prerender: true \}/)
  assert.match(sitemap, /\{ path: '\/campaigns\/christmas', priority: '0\.8' \}/)
  assert.match(page, /path: '\/campaigns\/christmas'/)
})

test('Christmas contract selects only the enabled default SKU', () => {
  assert.equal(CHRISTMAS_PRODUCT_CODE, 'CHRISTMAS-2027-BUNDLE')
  assert.equal(CHRISTMAS_SKU_CODE, 'CHRISTMAS-2027-BUNDLE-STD')
  assert.equal(CHRISTMAS_FALLBACK_PRICE, 69)
  assert.equal(selectChristmasSku([{ skuCode: CHRISTMAS_SKU_CODE, price: 71, enabled: true }])?.price, 71)
  assert.equal(selectChristmasSku([{ skuCode: CHRISTMAS_SKU_CODE, price: 69, enabled: false }]), undefined)
})

test('order payload quotes one $69 item with complete contact and idempotency fields', () => {
  const contact = { firstName: 'Alex', lastName: 'Traveler', email: 'alex@example.com', phone: '+14155550123', country: 'US', state: 'CA' }
  assert.deepEqual(christmasOrderPayload({ price: 69, contact, checkoutRequestId: '1234567890abcdef' }), {
    productCode: CHRISTMAS_PRODUCT_CODE,
    skuCode: CHRISTMAS_SKU_CODE,
    quantity: 1,
    confirmedAmount: 69,
    contact,
    checkoutRequestId: '1234567890abcdef',
  })
})

test('sign-in, registration and payment paths preserve real server confirmation', () => {
  assert.equal(christmasInitialStep(false), 1)
  assert.equal(christmasInitialStep(true), 2)
  assert.match(page, /await auth\.register\([\s\S]*?avatarObjectKey: randomRegistrationAvatar\(\)[\s\S]*?\)\s*\n\s*await signIn/)
  assert.match(page, /await auth\.login\(email, password\)/)
  assert.match(page, /commerce\.quote\(PRODUCT, SKU, 1\)/)
  assert.match(page, /commerce\.create\(christmasOrderPayload/)
  assert.match(page, /commerce\.order\(payment\.orderNo\).*status === 'PAID'/)
})
