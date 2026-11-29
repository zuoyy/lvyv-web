import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

const source = readFileSync(new URL('../app/pages/orders/[orderNo]/index.vue', import.meta.url), 'utf8').match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1]
const compiled = ts.transpileModule(source + '\nObject.assign(exports, { order, contact, saving, actionError, payable, pay, cancelOrder, statusLabel })', { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
function setup(api = {}) {
  const exports = {}, calls = [], redirects = []
  const ref = value => ({ value })
  const computed = read => ({ get value() { return read() } })
  runInNewContext(compiled, {
    exports, require: () => ({ allCountries: [] }),
    ref, computed, reactive: value => value, watch: () => {}, onMounted: () => {}, onBeforeUnmount: () => {},
    definePageMeta: () => {}, useSeoMeta: () => {},
    useRoute: () => ({ params: { orderNo: 'ORD_QUO' } }),
    useAccountPage: () => ({ ready: ref(true), initializeAccount: async () => true }),
    useCommerce: () => ({
      saveBilling: async (...args) => { calls.push(['billing', ...args]); return api.saveBilling(...args) },
      order: async (...args) => { calls.push(['order']); return api.order?.(...args) || exports.order.value },
      cancel: async (...args) => { calls.push(['cancel']); return api.cancel(...args) },
    }),
    navigateTo: async path => redirects.push(path), window: { confirm: () => true },
    setInterval: () => 1, clearInterval: () => {}, Date, Intl, Error,
  })
  exports.order.value = { orderNo: 'ORD_QUO', orderType: 'QUOTATION', status: 'PENDING_PAYMENT', displayStatus: 'PENDING_PAYMENT', canPay: true, canCancel: true, billingRequired: true, expireTime: new Date(Date.now() + 60000).toISOString() }
  return { ...exports, calls, redirects }
}
test('报价付款先保存真实资料，成功后进入已有支付页', async () => {
  const page = setup({ saveBilling: async () => ({ ...page.order.value, billingRequired: false }) })
  Object.assign(page.contact, { firstName: 'Jane', email: 'jane@example.com' })
  await page.pay()
  assert.equal(page.calls[0][0], 'billing')
  assert.equal(page.calls[0][2].email, 'jane@example.com')
  assert.deepEqual(page.redirects, ['/orders/ORD_QUO/pay'])
})
test('账单请求未完成时连续点击只发送一次，不重复导航', async () => {
  let resolve
  const pending = new Promise(done => { resolve = done })
  const page = setup({ saveBilling: () => pending })
  const first = page.pay(); await page.pay()
  assert.equal(page.calls.filter(([name]) => name === 'billing').length, 1)
  resolve({ ...page.order.value, billingRequired: false }); await first
  assert.equal(page.redirects.length, 1)
})
test('账单保存失败保留已输入资料并显示可重试错误', async () => {
  const page = setup({ saveBilling: async () => { throw new Error('Offline') } })
  page.contact.firstName = 'Jane'; await page.pay()
  assert.equal(page.contact.firstName, 'Jane'); assert.equal(page.actionError.value, 'Offline')
  assert.equal(page.redirects.length, 0); assert.equal(page.saving.value, false)
})
test('报价过期或支付待核对时不能跳转付款', async () => {
  const page = setup()
  page.order.value = { ...page.order.value, expireTime: new Date(Date.now() - 1000).toISOString() }
  await page.pay(); assert.equal(page.statusLabel.value, 'Expired')
  page.order.value = { ...page.order.value, displayStatus: 'PAYMENT_REVIEW', canPay: false }
  await page.pay(); assert.equal(page.statusLabel.value, 'Payment under review')
  assert.equal(page.calls.length, 0); assert.equal(page.redirects.length, 0)
})
test('已有资料的报价付款前重新查询，后台作废后不继续付款', async () => {
  const page = setup({ order: async () => ({ ...page.order.value, status: 'CANCELLED', displayStatus: 'VOIDED', canPay: false }) })
  page.order.value.billingRequired = false
  await page.pay(); assert.equal(page.calls[0][0], 'order'); assert.equal(page.redirects.length, 0)
})

test('取消报价后保留已加载的冻结正文', async () => {
  const page = setup({ cancel: async () => ({ ...page.order.value, status: 'CANCELLED', displayStatus: 'CANCELLED', quotationHtml: null, canPay: false }) })
  page.order.value.quotationHtml = '<h2>Frozen terms</h2>'
  await page.cancelOrder()
  assert.equal(page.order.value.status, 'CANCELLED')
  assert.equal(page.order.value.quotationHtml, '<h2>Frozen terms</h2>')
})
