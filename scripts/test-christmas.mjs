import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { allCountries } from 'country-region-data'
import { encounterSitemapPaths } from '../shared/utils/encounterProducts.ts'
import {
  CHRISTMAS_FALLBACK_PRICE,
  CHRISTMAS_PRODUCT_CODE,
  CHRISTMAS_SKU_CODE,
  christmasInitialStep,
  christmasOrderPayload,
  christmasPaymentReturnQuery,
  christmasReturnPath,
  christmasStateOptions,
  isPaidChristmasOrder,
  normalizeChristmasMemberRegion,
  selectChristmasSku,
  submitChristmasCheckout,
  verifyChristmasReturn,
} from '../app/utils/christmas.ts'

const webConfig = await readFile(new URL('../web.conf', import.meta.url), 'utf8')
const sitemap = await readFile(new URL('../server/routes/sitemaps/static.xml.get.ts', import.meta.url), 'utf8')
const page = await readFile(new URL('../app/pages/campaigns/christmas.vue', import.meta.url), 'utf8')
const nuxtConfig = await readFile(new URL('../nuxt.config.ts', import.meta.url), 'utf8')
const productsSitemap = await readFile(new URL('../server/routes/sitemaps/products.xml.get.ts', import.meta.url), 'utf8')
const paymentPage = await readFile(new URL('../app/pages/orders/[orderNo]/pay.vue', import.meta.url), 'utf8')
const resultPage = await readFile(new URL('../app/pages/payment/result.vue', import.meta.url), 'utf8')
const css = await readFile(new URL('../app/assets/css/christmas.css', import.meta.url), 'utf8')

test('Christmas route uses generated page with SSR fallback and is indexed', () => {
  assert.match(webConfig, /location = \/campaigns\/christmas \{[^}]*try_files \/campaigns\/christmas\/index\.html \/campaigns\/christmas\.html @encounter_ssr/s)
  assert.match(webConfig, /location \^~ \/campaigns\/ \{[^}]*try_files \$uri \$uri\/ @encounter_ssr/s)
  assert.match(webConfig, /location = \/campaigns\/christmas \{[^}]*add_header Cache-Control "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0" always/s)
  assert.match(webConfig, /location \^~ \/campaigns\/ \{[^}]*add_header Cache-Control "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0" always/s)
  assert.match(nuxtConfig, /'\/campaigns\/\*\*': \{ prerender: false \}/)
  assert.match(nuxtConfig, /'\/campaigns\/christmas': \{ prerender: true \}/)
  assert.match(sitemap, /\{ path: '\/campaigns\/christmas', priority: '0\.8' \}/)
  assert.match(page, /path: '\/campaigns\/christmas'/)
  assert.match(productsSitemap, /encounterSitemapPaths\(response\.data\)/)
  assert.deepEqual(encounterSitemapPaths([{ landingPath: '/campaigns/christmas' }, { landingPath: '/product/china-sim' }]), ['/product/china-sim'])
  assert.equal((sitemap.match(/\/campaigns\/christmas/g) || []).length, 1)
  assert.match(page, /class="xm-error" role="alert"/)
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
  assert.match(page, /submitChristmasCheckout\(/)
  assert.match(page, /verifyChristmasReturn\(/)
  assert.match(paymentPage, /christmasPaymentReturnQuery/)
  assert.doesNotMatch(paymentPage, /payment-return-to|sessionStorage/)
  assert.doesNotMatch(resultPage, /payment-return-to|sessionStorage/)
  assert.doesNotMatch(page, /chat-fab|Chat with a designer/)
  assert.match(css, /\.xm-error\{[^}]*background:#fff1ef[^}]*color:#8f2f28/)
})

test('活动回跳按订单商品和 SKU 隔离，结果页成功态仅接受已支付活动订单', async () => {
  const bundle = { orderNo: 'BUNDLE-1', productCode: CHRISTMAS_PRODUCT_CODE, skuCode: CHRISTMAS_SKU_CODE, status: 'PAID' }
  const other = { orderNo: 'SIM-1', productCode: 'CHINA-SIM', skuCode: 'SIM-02', status: 'PAID' }
  assert.deepEqual(christmasPaymentReturnQuery(bundle), { returnTo: '/campaigns/christmas' })
  assert.deepEqual(christmasPaymentReturnQuery(other), {})
  assert.deepEqual(christmasReturnPath(bundle, '/campaigns/christmas'), { path: '/campaigns/christmas', query: { orderNo: 'BUNDLE-1' } })
  assert.equal(christmasReturnPath(other, '/campaigns/christmas'), undefined)
  assert.equal(christmasReturnPath({ ...bundle, skuCode: 'WRONG' }, '/campaigns/christmas'), undefined)
  assert.equal(christmasReturnPath({ ...bundle, status: 'PENDING_PAYMENT' }, '/campaigns/christmas'), undefined)
  assert.equal(christmasReturnPath(bundle, undefined), undefined)

  for (const via of ['order', 'payment']) {
    const getOrder = async () => other
    const verified = await verifyChristmasReturn({
      orderNo: via === 'order' ? other.orderNo : undefined,
      paymentNo: via === 'payment' ? 'PAY-1' : undefined,
      getPayment: async () => ({ status: 'SUCCEEDED', orderNo: other.orderNo }),
      getOrder
    })
    assert.equal(verified, undefined, via)
  }
  const refusedSku = await verifyChristmasReturn({ orderNo: 'X', getPayment: async () => ({}), getOrder: async () => ({ ...bundle, skuCode: 'OTHER' }) })
  const refusedStatus = await verifyChristmasReturn({ orderNo: 'X', getPayment: async () => ({}), getOrder: async () => ({ ...bundle, status: 'PENDING_PAYMENT' }) })
  assert.equal(refusedSku, undefined)
  assert.equal(refusedStatus, undefined)
  const valid = await verifyChristmasReturn({ paymentNo: 'PAY-BUNDLE', orderNo: 'SIM-1', getPayment: async () => ({ status: 'SUCCEEDED', orderNo: 'BUNDLE-1' }), getOrder: async () => bundle })
  assert.equal(valid, bundle)
})

test('地区选项过滤非法码、空列表可手输，会员地区前缀标准化', () => {
  assert.deepEqual(christmasStateOptions([['A', 'undefined'], ['B', ''], ['C', 'PR-']], 'PR'), [])
  assert.deepEqual(christmasStateOptions([['A', 'MO-undefined'], ['B', 'MO-'], ['C', 'MO-MO']], 'MO'), [{ name: 'C', code: 'MO' }])
  assert.ok(christmasStateOptions([['A', 'MK-02'], ['B', 'MK-undefined']], 'MK').every(item => /^[A-Za-z0-9]{1,6}$/.test(item.code)))
  assert.equal(christmasStateOptions([['A', 'PR-undefined'], ['B', 'PR-']], 'PR').length, 0)
  assert.equal(normalizeChristmasMemberRegion('us-ca', 'US'), 'CA')
  assert.equal(normalizeChristmasMemberRegion('CA', 'US'), 'CA')
  for (const country of ['PR', 'MO', 'MK']) {
    const source = allCountries.find(([, code]) => code === country)?.[2] || []
    const options = christmasStateOptions(source, country)
    assert.ok(options.every(({ code }) => /^[A-Za-z0-9]{1,6}$/.test(code)), country)
    if (country !== 'MK') assert.equal(options.length, 0, country)
  }
})

test('报价变更中止建单，currentAmount 提示改价，弱网重试复用幂等键且载荷变化刷新', async () => {
  const contact = { firstName: 'A', lastName: 'B', email: 'a@example.com', phone: '+1', country: 'US', state: 'CA' }
  const payload = christmasOrderPayload({ price: 69, contact, checkoutRequestId: '' })
  const state = {}
  let ids = 0
  let creates = 0
  const makeId = () => `request-${++ids}`
  const changedQuote = await submitChristmasCheckout({ payload, displayedPrice: 69, quote: async () => ({ totalAmount: 70 }), create: async () => { creates++; return { orderNo: 'unexpected' } }, state, createRequestId: makeId })
  assert.deepEqual(changedQuote, { kind: 'price-changed', amount: 70 })
  assert.equal(creates, 0)

  const changedCreate = await submitChristmasCheckout({ payload, displayedPrice: 69, quote: async () => ({ totalAmount: 69 }), create: async () => ({ orderNo: null, currentAmount: 71 }), state, createRequestId: makeId })
  assert.deepEqual(changedCreate, { kind: 'price-changed', amount: 71 })
  const observedIds = []
  await assert.rejects(submitChristmasCheckout({ payload, displayedPrice: 69, quote: async () => ({ totalAmount: 69 }), create: async body => { observedIds.push(body.checkoutRequestId); throw new Error('timeout') }, state, createRequestId: makeId }), /timeout/)
  const success = await submitChristmasCheckout({ payload, displayedPrice: 69, quote: async () => ({ totalAmount: 69 }), create: async body => { observedIds.push(body.checkoutRequestId); return { orderNo: 'ORDER-1' } }, state, createRequestId: makeId })
  assert.equal(success.kind, 'created')
  assert.equal(observedIds[0], observedIds[1])

  const next = await submitChristmasCheckout({ payload: { ...payload, contact: { ...contact, state: 'NY' } }, displayedPrice: 69, quote: async () => ({ totalAmount: 69 }), create: async body => ({ orderNo: body.checkoutRequestId }), state, createRequestId: makeId })
  assert.equal(next.kind, 'created')
  assert.equal(next.order.orderNo, 'request-3')
})
