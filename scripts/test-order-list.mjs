import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'
const source = readFileSync(new URL('../app/pages/orders/index.vue', import.meta.url), 'utf8').match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1]
const compiled = ts.transpileModule(source + '\nObject.assign(exports, { statusKey, statusLabel, now })', { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
function setup() {
  const exports = {}
  runInNewContext(compiled, {
    exports, require: () => ({}), ref: value => ({ value }),
    useAccountPage: () => ({ ready: { value: true }, initializeAccount: async () => true }),
    useCommerce: () => ({}), useRoute: () => ({ query: {} }), useRouter: () => ({}),
    onBeforeUnmount: () => {}, onMounted: () => {}, watch: () => {}, Date,
  })
  return exports
}
const quotation = { status: 'PENDING_PAYMENT', displayStatus: 'PENDING_PAYMENT', orderType: 'QUOTATION', expireTime: '2099-12-31T00:00:00Z' }
test('报价到期时状态文字和样式状态同步切换', () => {
  const page = setup()
  const row = { ...quotation, expireTime: '2026-11-29T12:00:00Z' }
  page.now.value = Date.parse('2026-11-29T11:59:59Z')
  assert.equal(page.statusKey(row), 'PENDING_PAYMENT')
  assert.equal(page.statusLabel(row), 'Awaiting payment')
  page.now.value = Date.parse(row.expireTime)
  assert.equal(page.statusKey(row), 'EXPIRED')
  assert.equal(page.statusLabel(row), 'Expired')
})
test('待核对和处理中的报价使用独立样式，过期不能覆盖支付风险状态', () => {
  const page = setup()
  const row = { ...quotation, expireTime: '2020-01-01T00:00:00Z' }
  for (const [displayStatus, label] of [['PAYMENT_REVIEW', 'Payment under review'], ['PAYMENT_PROCESSING', 'Payment processing']]) {
    assert.equal(page.statusKey({ ...row, displayStatus }), displayStatus)
    assert.equal(page.statusLabel({ ...row, displayStatus }), label)
  }
})
test('作废报价与普通已取消订单保持不同样式和文案', () => {
  const page = setup()
  const row = { ...quotation, status: 'CANCELLED', displayStatus: 'VOIDED' }
  assert.equal(page.statusKey(row), 'VOIDED')
  assert.equal(page.statusLabel(row), 'Voided')
  assert.equal(page.statusKey({ ...row, displayStatus: undefined }), 'CANCELLED')
  assert.equal(page.statusLabel({ ...row, displayStatus: undefined }), 'Cancelled')
})
test('普通已支付预约订单保留既有履约状态展示', () => {
  const page = setup()
  const row = { ...quotation, orderType: 'CATALOG', status: 'PAID', displayStatus: 'PAID', requestedTravelDate: '2099-12-31' }
  assert.equal(page.statusKey(row), 'PAID')
  assert.equal(page.statusLabel(row), 'Paid · Awaiting booking confirmation')
  assert.equal(page.statusLabel({ ...row, confirmedTravelDate: '2099-12-31' }), 'Booking confirmed')
})
