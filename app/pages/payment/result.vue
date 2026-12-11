<template>
  <main class="result-page"><section class="result-panel">
    <div v-if="loading" class="result-icon pending"><font-awesome-icon :icon="['fas','spinner']" spin /></div>
    <div v-else-if="succeeded" class="result-icon success"><font-awesome-icon :icon="['fas','check']" /></div>
    <div v-else-if="terminalFailure" class="result-icon failed"><font-awesome-icon :icon="['fas','xmark']" /></div>
    <div v-else class="result-icon pending"><font-awesome-icon :icon="['fas','clock']" /></div>
    <p class="eyebrow">Payment result</p><h1>{{ title }}</h1><p>{{ message }}</p>
    <dl v-if="payment"><div><dt>Payment</dt><dd>{{ payment.paymentNo }}</dd></div><div><dt>Amount</dt><dd>{{ payment.currency }} {{ payment.amount }}</dd></div><div><dt>Status</dt><dd>{{ payment.status }}</dd></div></dl>
    <dl v-else-if="paidOrder"><div><dt>Order</dt><dd>{{ paidOrder.orderNo }}</dd></div><div><dt>Amount</dt><dd>{{ paidOrder.currency }} {{ paidOrder.totalAmount }}</dd></div></dl>
    <div class="actions"><NuxtLink :to="returnPath">{{ actionLabel }}</NuxtLink></div>
  </section></main>
</template>
<script setup lang="ts">
import type { StoreOrder } from '~/composables/useCommerce'
import type { PaymentView } from '~/composables/useTourCommerce'
import { cardPaymentFailureMessage } from '~/utils/paymentMessages'
import { christmasReturnPath, isChristmasOrder } from '~/utils/christmas'
definePageMeta({ middleware: 'member-auth' })
useNoIndex()
const route = useRoute()
const commerce = useTourCommerce()
const store = useCommerce()
const payment = ref<PaymentView>()
const paidOrder = ref<StoreOrder>()
const loading = ref(true)
const loadError = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let attempts = 0
let disposed = false
const succeeded = computed(() => !loadError.value && (payment.value?.status === 'SUCCEEDED' || paidOrder.value?.status === 'PAID'))
const bookingPending = computed(() => paidOrder.value?.status === 'PAID'
  && Boolean(paidOrder.value.requestedTravelDate) && !paidOrder.value.confirmedTravelDate)
const terminalFailure = computed(() => ['FAILED','EXPIRED','REVIEW_REQUIRED'].includes(payment.value?.status || ''))
const retryableFailure = computed(() => ['FAILED','EXPIRED'].includes(payment.value?.status || ''))
const returnPath = computed(() => {
  if (succeeded.value) return christmasReturnPath(paidOrder.value, route.query.returnTo) || { path: '/orders' }
  const order = payment.value?.orderNo
  if (retryableFailure.value && order) return { path: `/orders/${encodeURIComponent(order)}/pay`, query: isChristmasOrder(paidOrder.value) && route.query.returnTo === '/campaigns/christmas' ? { returnTo: '/campaigns/christmas' } : {} }
  return { path: '/orders', query: order ? { order } : {} }
})
const actionLabel = computed(() => {
  if (succeeded.value) return christmasReturnPath(paidOrder.value, route.query.returnTo) ? 'Return to the bundle' : 'View my orders'
  return retryableFailure.value ? 'Try another payment method' : 'View order status'
})
const title = computed(() => {
  if (loading.value) return 'Checking your payment'
  if (loadError.value) return 'Payment status unavailable'
  if (succeeded.value) return bookingPending.value ? 'Paid · Awaiting booking confirmation' : 'Payment confirmed'
  return terminalFailure.value ? 'Payment was not completed' : 'Payment is still processing'
})
const failureMessage = computed(() => payment.value?.provider === 'OCEANPAYMENT' && payment.value.status === 'FAILED'
  ? cardPaymentFailureMessage(payment.value.failureCode, payment.value.failureMessage)
  : payment.value?.failureMessage)
const message = computed(() => loadError.value ? 'Open My orders to check the latest status.' : succeeded.value ? 'You can find details and updates in My orders.' : payment.value?.status === 'REVIEW_REQUIRED' ? 'Our team is verifying this payment.' : terminalFailure.value ? (failureMessage.value || 'No charge has been confirmed. You can try another payment method.') : 'Waiting for payment confirmation.')
async function load() {
  const no = typeof route.query.paymentNo === 'string' ? route.query.paymentNo : ''
  try {
    if (!no) {
      const orderNo = typeof route.query.orderNo === 'string' ? route.query.orderNo : ''
      const order = orderNo ? await store.order(orderNo) : undefined
      paidOrder.value = order?.status === 'PAID' ? order : undefined
      loadError.value = !paidOrder.value
      return
    }
    payment.value = await commerce.getPayment(no)
    loadError.value = false
    if (payment.value.orderNo) {
      paidOrder.value = await store.order(payment.value.orderNo).catch(() => undefined)
    }
    if (!disposed && ['CREATED', 'PENDING', 'UNKNOWN'].includes(payment.value.status) && attempts++ < 40)
      timer = setTimeout(load, 3000)
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
}
onMounted(load)
onBeforeUnmount(() => {
  disposed = true
  if (timer) clearTimeout(timer)
})
</script>
<style scoped>
.result-page{min-height:calc(100dvh - 70px);display:grid;place-items:center;padding:32px 20px;background:#f4f7f4}.result-panel{width:min(560px,100%);padding:42px;border:1px solid #d8e2dc;background:#fff;text-align:center}.result-icon{width:54px;height:54px;display:grid;place-items:center;margin:0 auto 20px;border-radius:50%;font-size:21px}.result-icon.success{background:#e5f3e8;color:#17603f}.result-icon.pending{background:#eef1ed;color:#5f7067}.result-icon.failed{background:#f8e9e7;color:#a63a31}.eyebrow{margin:0 0 8px;color:#819087;font-size:9px;font-weight:800;text-transform:uppercase}.result-panel h1{margin:0;color:#173f34;font:600 31px/1.2 'Playfair Display',Georgia,serif}.result-panel>p:not(.eyebrow){color:#68776f;line-height:1.6}.result-panel dl{margin:25px 0;text-align:left}.result-panel dl div{display:flex;justify-content:space-between;gap:18px;padding:11px 0;border-top:1px solid #e1e7e3}.result-panel dt{color:#849087}.result-panel dd{margin:0;color:#31453b;font-weight:700;word-break:break-all}.actions a{min-height:44px;display:inline-flex;align-items:center;padding:0 20px;background:#174d40;color:#fff;text-decoration:none;font-weight:800}
.result-page { padding-top: 96px; }
.result-panel h1 { margin-bottom: 8px; }
.actions { margin-top: 24px; }
@media (max-width: 600px) {
  .result-panel { padding: 28px 20px; }
  .result-panel h1 { font-size: 26px; }
}
</style>
