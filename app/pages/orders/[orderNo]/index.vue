<template>
  <AccountPageShell active-page="orders" title="Private quotation" :ready="ready">
    <NuxtLink to="/orders" class="back-link">← My orders</NuxtLink>
    <p v-if="loading" role="status">Loading your quotation…</p>
    <div v-else-if="error" role="alert"><p>{{ error }}</p><button type="button" @click="load">Try again</button></div>
    <template v-else-if="order">
      <header class="quote-header"><div><p class="muted">{{ order.quotationNo || order.orderNo }}</p><NuxtLink v-if="order.serviceRequestNo && order.serviceRequestId" class="wish-link" :to="`/profile?tab=my-service-requests&requestId=${order.serviceRequestId}`">Related Service Request · {{ order.serviceRequestNo }}</NuxtLink><NuxtLink v-else-if="order.wishNo && order.wishId" class="wish-link" :to="`/profile?tab=my-wishes&wishId=${order.wishId}`">Related Wish · {{ order.wishNo }}</NuxtLink><h2>{{ order.productName }}</h2></div><strong>{{ money(order.totalAmount) }}</strong></header>
      <div class="quote-layout">
        <article class="quote-content faq-markdown" v-html="order.quotationHtml" />
        <aside class="quote-summary">
          <h3>Payment summary</h3>
          <dl><div><dt>Total</dt><dd>{{ money(order.totalAmount) }}</dd></div><div><dt>Status</dt><dd>{{ statusLabel }}</dd></div><div><dt>Pay by</dt><dd>{{ localTime(order.expireTime) }}</dd></div></dl>
          <p v-if="reviewing" role="status">We are confirming your payment. Please do not pay again. Contact your advisor if you need help.</p>
          <p v-else-if="!payable && order.status === 'PENDING_PAYMENT'">This quotation is no longer available for payment. Contact your advisor for an updated quotation.</p>
          <p v-if="order.deliveryNote">{{ order.deliveryNote }}</p><p v-if="order.refundReason">{{ order.refundReason }}</p>
          <form v-if="payable" @submit.prevent="pay">
            <fieldset v-if="order.billingRequired" :disabled="saving" class="billing-fields">
              <legend>Confirm your contact and billing details</legend>
              <label>First name<input v-model.trim="contact.firstName" required autocomplete="given-name" maxlength="100"></label>
              <label>Last name<input v-model.trim="contact.lastName" required autocomplete="family-name" maxlength="100"></label>
              <label>Email<input v-model.trim="contact.email" type="email" required autocomplete="email" maxlength="254"></label>
              <label>Phone<input v-model.trim="contact.phone" type="tel" required autocomplete="tel" maxlength="40"></label>
              <label>Country<SearchCodeSelect v-model="contact.country" input-id="quotation-country" placeholder="Search country" :options="countryOptions" required /></label>
              <label>State or province<SearchCodeSelect v-if="stateOptions.length || !contact.country" v-model="contact.state" input-id="quotation-state" placeholder="Search state or province" :options="stateOptions" :disabled="!contact.country" required /><input v-else v-model.trim="contact.state" required pattern="[A-Za-z0-9]{1,6}" placeholder="Enter state or province code" autocomplete="address-level1" maxlength="6"></label>
            </fieldset>
            <button class="primary" :disabled="saving" type="submit">{{ saving ? 'Please wait…' : 'Continue to secure payment' }}</button>
          </form>
          <button v-if="order.canCancel" :disabled="saving" type="button" @click="cancelOrder">Cancel order</button>
          <p v-if="actionError" class="error" role="alert">{{ actionError }}</p>
        </aside>
      </div>
    </template>
  </AccountPageShell>
</template>
<script setup lang="ts">
import { allCountries } from 'country-region-data'
import AccountPageShell from '~/components/profile/AccountPageShell.vue'
import SearchCodeSelect from '~/components/payment/SearchCodeSelect.vue'
import type { StoreOrder } from '~/composables/useCommerce'
import '~/assets/css/faq-markdown.css'
definePageMeta({ middleware: 'member-auth' })
useSeoMeta({ title: 'Private quotation | Lvyv', robots: 'noindex, nofollow, noarchive' })
const route = useRoute()
const orderNo = computed(() => String(route.params.orderNo))
const { auth, ready, initializeAccount } = useAccountPage(`/orders/${encodeURIComponent(orderNo.value)}`)
const commerce = useCommerce()
const order = ref<StoreOrder>()
const loading = ref(true)
const error = ref('')
const actionError = ref('')
const saving = ref(false)
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
let polling = false
let ticks = 0
const contact = reactive({ firstName: '', lastName: '', email: '', phone: '', country: '', state: '' })
const countryOptions = allCountries.map(([name, code]) => ({ name, code }))
const regions = computed(() => allCountries.find(country => country[1] === contact.country)?.[2] || [])
const shortRegionCode = (code: string, country: string) => {
  const normalized = code.toUpperCase()
  return normalized.startsWith(`${country}-`) ? normalized.slice(country.length + 1) : normalized
}
const stateOptions = computed(() => regions.value
  .map(([name, code]) => ({ name, code: shortRegionCode(code, contact.country) }))
  .filter(({ code }) => /^[A-Za-z0-9]{1,6}$/.test(code))
  .sort((a, b) => a.name.localeCompare(b.name, 'en')))
watch(() => contact.country, () => {
  if (!stateOptions.value.some(({ code }) => code === contact.state)) contact.state = ''
}, { flush: 'sync' })
const reviewing = computed(() => ['PAYMENT_REVIEW', 'PAYMENT_PROCESSING'].includes(order.value?.displayStatus || ''))
const payable = computed(() => Boolean(order.value?.canPay && Date.parse(order.value.expireTime) > now.value && !reviewing.value))
const statusLabel = computed(() => {
  if (!order.value) return ''
  const state = order.value.displayStatus || order.value.status
  if (state === 'PENDING_PAYMENT' && !payable.value) return 'Expired'
  if (order.value.status === 'PAID') return order.value.deliveredTime ? 'Completed' : 'Paid · Processing'
  return ({ PENDING_PAYMENT: 'Awaiting payment', PAYMENT_REVIEW: 'Payment under review', PAYMENT_PROCESSING: 'Payment processing', EXPIRED: 'Expired', VOIDED: 'Voided', CANCELLED: 'Cancelled', REFUNDED: 'Refunded' } as Record<string, string>)[state] || state
})
const money = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: order.value?.currency || 'USD' }).format(amount)
const localTime = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'long' }).format(new Date(value))
async function load() {
  loading.value = true; error.value = ''
  try {
    order.value = await commerce.order(orderNo.value)
    if (order.value.orderType !== 'QUOTATION') await navigateTo(`/orders?order=${encodeURIComponent(orderNo.value)}`, { replace: true })
  } catch (e) { error.value = e instanceof Error ? e.message : 'Could not load quotation.' }
  finally { loading.value = false }
}
async function pay() {
  if (!order.value || !payable.value || saving.value) return
  saving.value = true; actionError.value = ''
  try {
    if (order.value.billingRequired) {
      order.value = await commerce.saveBilling(orderNo.value, { ...contact, city: '', address: '', zip: '' })
    }
    else order.value = await commerce.order(orderNo.value)
    if (!order.value.canPay) return
    await navigateTo(`/orders/${encodeURIComponent(orderNo.value)}/pay`)
  } catch (e) { actionError.value = e instanceof Error ? e.message : 'Could not prepare payment. Please try again.'; await refreshStatus() }
  finally { saving.value = false }
}
async function refreshStatus() {
  try { order.value = await commerce.order(orderNo.value) } catch { /* Keep the visible error and entered contact details. */ }
}
async function cancelOrder() {
  if (saving.value || !window.confirm('Cancel this order?')) return
  saving.value = true; actionError.value = ''
  try {
    const quotationHtml = order.value?.quotationHtml
    order.value = { ...await commerce.cancel(orderNo.value), quotationHtml }
  }
  catch (e) { actionError.value = e instanceof Error ? e.message : 'Could not cancel the order.'; await refreshStatus() }
  finally { saving.value = false }
}
onMounted(async () => {
  if (await initializeAccount()) {
    const member = auth.member.value
    if (member) {
      Object.assign(contact, {
        firstName: member.firstName || '',
        lastName: member.lastName || '',
        email: member.email,
        phone: member.mobile || '',
        country: member.country || '',
        state: member.stateProvince ? shortRegionCode(member.stateProvince, member.country || '') : ''
      })
    }
    await load()
  }
  timer = setInterval(async () => {
    now.value = Date.now()
    if (++ticks % 10 === 0 && reviewing.value && !polling && !saving.value) { polling = true; try { await refreshStatus() } finally { polling = false } }
  }, 1000)
})
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
</script>
<style scoped>
.back-link { color: #255b47; display: inline-block; margin-bottom: 20px; }
.quote-header { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 24px; }
.quote-header h2 { margin: 4px 0; font-size: 26px; }.quote-header strong { font-size: 24px; white-space: nowrap; }.muted { color: #65746c; }
.wish-link { display: inline-block; margin-top: 5px; color: #105446; font-size: 12px; text-decoration: underline; }
.quote-layout { display: grid; grid-template-columns: minmax(0,1fr) 340px; gap: 24px; align-items: start; }
.quote-content,.quote-summary { padding: 24px; border: 1px solid #d5ded7; border-radius: 12px; background: white; min-width: 0; }
.quote-summary { position: sticky; top: 24px; }.quote-summary h3 { margin-top: 0; }.quote-summary dl>div { margin-bottom: 14px; }.quote-summary dd { margin: 4px 0 0; font-weight: 600; overflow-wrap: anywhere; }
.billing-fields { border: 0; padding: 0; margin: 24px 0; display: grid; gap: 12px; }.billing-fields legend { font-weight: 600; margin-bottom: 12px; }.billing-fields label { display: grid; gap: 5px; font-size: 14px; }
input,select,button { padding: 10px 12px; border: 1px solid #cad3ce; border-radius: 5px; font: inherit; width: 100%; box-sizing: border-box; background: white; }button { cursor: pointer; margin-top: 12px; }button.primary { background: #174d40; color: white; }button:disabled { opacity: .6; cursor: wait; }.error { color: #b42318; }
@media(max-width: 1000px) { .quote-layout { grid-template-columns: minmax(0,1fr); }.quote-summary { position: static; }.quote-header { align-items: start; flex-direction: column; } }
</style>
