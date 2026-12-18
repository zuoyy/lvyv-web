<template>
  <section class="requests-panel">
    <header class="toolbar">
      <h2>My Service Requests <span>{{ total }}</span></h2>
      <p>Track your requests, review private quotations, and pay securely.</p>
    </header>
    <p v-if="submitted" class="success-banner" role="status">Your service request was submitted. You can track its progress here.</p>
    <nav class="filters" aria-label="Filter service requests">
      <button v-for="item in filters" :key="item.label" type="button" :aria-pressed="filter === item.label" @click="setFilter(item.label)">{{ item.label }}</button>
    </nav>
    <div v-if="loading" class="request-list" aria-label="Loading service requests" aria-busy="true">
      <article v-for="n in 3" :key="n" class="request-card skeleton"><i /><span /><span /></article>
    </div>
    <div v-else-if="loadError" class="state" role="alert">
      <p>{{ loadError }}</p><button type="button" @click="fetchRequests">Try again</button>
    </div>
    <div v-else-if="!requests.length" class="state">
      <h3>No service requests {{ filter === 'All' ? 'yet' : 'in this status' }}</h3>
      <p>{{ filter === 'All' ? 'Your travel service requests will appear here after you submit them.' : 'Choose another filter to see more requests.' }}</p>
    </div>
    <div v-else class="request-list">
      <article v-for="item in requests" :key="item.id" class="request-card" :class="{ highlighted: submitted && String(item.id) === requestId }">
        <div class="card-head">
          <div><strong>{{ item.requestNo }}</strong><span class="type-badge">{{ serviceRequestName(item.serviceCode) }}</span></div>
          <span class="status" :class="statusClass(item.status)">{{ statusName(item.status) }}</span>
        </div>
        <time v-if="item.createTime">{{ formatDateTime(item.createTime) }}</time>
        <dl class="facts">
          <div><dt>City</dt><dd>{{ item.city || 'Not specified' }}</dd></div>
          <div><dt>Travel dates</dt><dd>{{ item.dates || 'TBD' }}</dd></div>
          <div><dt>Travelers</dt><dd>{{ item.pax || 'Not specified' }}</dd></div>
        </dl>
        <div v-if="item.latestOrderNo" class="quotation-summary">
          <span>{{ item.latestQuotationNo || 'Quotation' }}</span><strong>{{ money(item.latestQuotationAmount) }}</strong>
          <small>{{ quotationStatus(item.latestQuotationStatus) }}<template v-if="item.latestQuotationStatus === 'PENDING_PAYMENT' && item.latestOrderExpireTime"> · Pay by {{ formatDateTime(item.latestOrderExpireTime) }}</template></small>
        </div>
        <footer>
          <button type="button" @click="showDetails(item.id, item)">View Details</button>
          <NuxtLink v-if="item.latestOrderNo" class="quotation-link" :to="orderPath(item.latestOrderNo)">{{ quotationAction(item.latestQuotationStatus) }}</NuxtLink>
        </footer>
      </article>
    </div>
    <AccountPagination :page="page" :size="size" :total="total" :loading="loading" @change="changePage" />

    <dialog ref="detailDialog" class="detail-dialog" aria-labelledby="service-request-detail-title" @close="invalidateDetails">
      <header class="dialog-head">
        <div><h3 id="service-request-detail-title">{{ selected?.requestNo || 'Service request details' }}</h3><span v-if="selected">{{ serviceRequestName(selected.serviceCode) }}</span></div>
        <button type="button" aria-label="Close details" @click="detailDialog?.close()">×</button>
      </header>
      <div v-if="detailLoading" class="detail-content" role="status">Loading service request details…</div>
      <div v-else-if="detailError" class="detail-content state" role="alert">
        <p>{{ detailError }}</p><button type="button" @click="showDetails(selectedId, selected)">Try again</button>
      </div>
      <div v-else-if="selected" class="detail-content">
        <section><h4>Request progress</h4><span class="status" :class="statusClass(selected.status)">{{ statusName(selected.status) }}</span></section>
        <section>
          <h4>Request details</h4>
          <dl class="detail-facts">
            <div v-for="[label, value] in commonRows" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
            <div v-for="row in serviceRows" :key="row.key"><dt>{{ row.label }}</dt><dd>{{ row.value }}</dd></div>
          </dl>
        </section>
        <section>
          <h4>Quotation history</h4>
          <p v-if="!quotations.length" class="empty-history">No quotations have been published yet.</p>
          <article v-for="quotation in quotations" :key="quotation.quotationNo" class="quotation-history">
            <div>
              <strong>{{ quotation.quotationNo }}</strong>
              <span>{{ money(quotation.amount, quotation.currency) }} · {{ quotationStatus(quotation.displayStatus) }}</span>
              <small v-if="quotation.displayStatus === 'PENDING_PAYMENT' && quotation.validUntil">Pay by {{ formatDateTime(quotation.validUntil) }}</small>
            </div>
            <NuxtLink v-if="quotation.orderNo" class="quotation-link" :to="orderPath(quotation.orderNo)">{{ quotationAction(quotation.displayStatus) }}</NuxtLink>
          </article>
        </section>
      </div>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import AccountPagination from './AccountPagination.vue'
import { serviceRequestDetailRows, serviceRequestName } from '~/utils/serviceRequestOptions'

interface ServiceRequest {
  id: number
  requestNo: string
  serviceCode: string
  status: string
  city?: string
  dates?: string
  pax?: string
  contactName?: string
  contactEmail?: string
  contactChat?: string
  notes?: string
  serviceDetails?: Record<string, string>
  createTime?: string
  latestOrderNo?: string
  latestOrderExpireTime?: string
  latestQuotationNo?: string
  latestQuotationAmount?: number
  latestQuotationStatus?: string
}
interface Quotation {
  quotationNo: string
  orderNo?: string
  amount: number
  currency?: string
  displayStatus: string
  validUntil?: string
}

const filters = [
  { label: 'All', query: {} },
  { label: 'Submitted', query: { status: 'SUBMITTED' } },
  { label: 'In Progress', query: { statuses: 'QUOTING,WAITING_PAYMENT,PAID' } },
  { label: 'Completed', query: { statuses: 'DELIVERED,CLOSED,CANCELLED' } },
] as const
type Filter = typeof filters[number]['label']
const route = useRoute()
const auth = useMemberAuth()
const requests = ref<ServiceRequest[]>([])
const page = ref(1)
const size = 8
const total = ref(0)
const filter = ref<Filter>('All')
const loading = ref(true)
const loadError = ref('')
const selected = ref<ServiceRequest | null>(null)
const selectedId = ref<string | number>('')
const quotations = ref<Quotation[]>([])
const detailDialog = ref<HTMLDialogElement | null>(null)
const detailLoading = ref(false)
const detailError = ref('')
const submitted = computed(() => route.query.submitted === '1')
const requestId = computed(() => typeof route.query.requestId === 'string' && /^[1-9]\d*$/.test(route.query.requestId) ? route.query.requestId : '')
const openedRequestIds = new Set<string>()
let listRun = 0
let detailRun = 0

const fetchRequests = async () => {
  const run = ++listRun
  loading.value = true
  loadError.value = ''
  const query = new URLSearchParams({ page: String(page.value), size: String(size), ...filters.find(item => item.label === filter.value)?.query })
  try {
    const result = await auth.request<{ list: ServiceRequest[]; total: number }>(`/tour/service-requests/page?${query}`, undefined, 'GET')
    if (run !== listRun) return
    requests.value = result.list ?? []
    total.value = result.total ?? 0
  } catch (error) {
    if (run === listRun) loadError.value = error instanceof Error ? error.message : 'Unable to load your service requests.'
  } finally {
    if (run === listRun) loading.value = false
  }
}
const setFilter = (value: Filter) => {
  if (filter.value === value) return
  filter.value = value
  page.value = 1
  void fetchRequests()
}
const changePage = (value: number) => {
  page.value = value
  void fetchRequests()
}

const invalidateDetails = () => { detailRun++ }
const showDetails = async (id: string | number, item: ServiceRequest | null = null) => {
  const run = ++detailRun
  selectedId.value = id
  selected.value = item
  quotations.value = []
  detailError.value = ''
  detailLoading.value = true
  if (!detailDialog.value?.open) detailDialog.value?.showModal()
  try {
    const result = await auth.request<{ serviceRequest: ServiceRequest; quotations: Quotation[] }>(`/tour/service-requests/${id}`, undefined, 'GET')
    if (run !== detailRun) return
    const { serviceRequest, quotations: history } = result
    selected.value = serviceRequest
    quotations.value = history ?? []
  } catch (error) {
    if (run === detailRun) detailError.value = error instanceof Error ? error.message : 'Unable to load service request details.'
  } finally {
    if (run === detailRun) detailLoading.value = false
  }
}
const openLinkedRequest = () => {
  const id = requestId.value
  if (!id || openedRequestIds.has(id)) return
  openedRequestIds.add(id)
  void showDetails(id, requests.value.find(item => String(item.id) === id))
}

const commonRows = computed(() => {
  const item = selected.value
  return [['Name', item?.contactName], ['Email', item?.contactEmail], ['WeChat / WhatsApp', item?.contactChat], ['City', item?.city], ['Travel dates', item?.dates], ['Travelers', item?.pax], ['Notes', item?.notes]].filter(([, value]) => value)
})
const serviceRows = computed(() => serviceRequestDetailRows(selected.value?.serviceCode, selected.value?.serviceDetails))
const requestStatuses: Record<string, string> = { SUBMITTED: 'Submitted', QUOTING: 'Preparing Quotation', WAITING_PAYMENT: 'Quotation Ready', PAID: 'Paid', DELIVERED: 'Delivered', CLOSED: 'Closed', CANCELLED: 'Cancelled' }
const quotationStatuses: Record<string, string> = { PENDING_PAYMENT: 'Awaiting payment', PAYMENT_PROCESSING: 'Payment Processing', PAYMENT_REVIEW: 'Payment Under Review', PAID: 'Paid', EXPIRED: 'Expired', VOIDED: 'Voided', CANCELLED: 'Cancelled', REFUNDED: 'Refunded' }
const statusName = (status: string) => requestStatuses[status] ?? status
const statusClass = (status: string) => ({ green: ['PAID', 'DELIVERED'].includes(status), lime: ['QUOTING', 'WAITING_PAYMENT'].includes(status) })
const quotationStatus = (status?: string) => quotationStatuses[status ?? ''] ?? status ?? 'Published'
const quotationAction = (status?: string) => status === 'PENDING_PAYMENT' ? 'View Quotation & Pay →' : 'View Quotation →'
const orderPath = (orderNo: string) => `/orders/${encodeURIComponent(orderNo)}`
const money = (amount?: number, currency = 'USD') => amount == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
const formatDateTime = (value: string) => new Date(value).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })

watch([requestId, submitted], openLinkedRequest, { flush: 'post' })
onMounted(() => {
  void fetchRequests()
  openLinkedRequest()
})
onBeforeUnmount(() => { listRun++; invalidateDetails() })
</script>

<style scoped>
.requests-panel { padding: 26px; color: #1c2925; }
.toolbar { margin-bottom: 20px; }
.toolbar h2 { margin: 0; color: #203d33; font: 600 27px/1.2 'Playfair Display', Georgia, serif; }
.toolbar h2 span { margin-left: 8px; color: #73827b; font: 500 13px Inter, sans-serif; }
.toolbar p { margin: 7px 0; color: #52655a; font-size: 13px; }
.success-banner { margin: 0 0 18px; padding: 12px 15px; border: 1px solid #c9ddbf; background: #f4faeb; color: #275840; font-size: 13px; }
.filters { display: flex; flex-wrap: wrap; gap: 8px; padding-bottom: 16px; }
.filters button { border: 1px solid #d7e0da; border-radius: 999px; padding: 7px 13px; background: #fff; color: #46584f; font: 13px Inter, sans-serif; cursor: pointer; }
.filters button[aria-pressed=true] { border-color: #105446; background: #105446; color: #fff; }
.request-list { display: grid; gap: 13px; }
.request-card { padding: 17px; border: 1px solid #e0e7e2; border-radius: 4px; background: #fff; }
.request-card.highlighted { border-color: #7eae64; box-shadow: 0 0 0 2px #c0f17766; }
.card-head, .card-head > div { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }
.card-head { justify-content: space-between; }
.card-head strong { font-size: 14px; color: #203d33; }
.type-badge, .status { display: inline-flex; padding: 4px 9px; border-radius: 999px; background: #edf4ee; color: #315b49; font-size: 11px; }
.status { background: #f2f3f2; color: #52645a; }
.status.green { background: #e4f4cf; color: #28532e; }
.status.lime { background: #f3f8dd; color: #5f5a1d; }
.request-card time { display: block; margin-top: 9px; color: #52655a; font-size: 11px; }
.facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 10px 0 0; padding: 12px 0; border-top: 1px solid #edf0ed; }
.facts div { min-width: 0; display: grid; gap: 4px; }
.facts dt { color: #52655a; font-size: 10px; text-transform: uppercase; }
.facts dd, .detail-facts dd { margin: 0; font-size: 12px; overflow-wrap: anywhere; }
.request-card footer { display: flex; align-items: center; justify-content: space-between; gap: 9px 15px; flex-wrap: wrap; margin-top: 7px; }
.request-card footer button, .quotation-link { padding: 0; border: 0; background: none; color: #105446; font: 650 12px Inter, sans-serif; text-decoration: underline; cursor: pointer; }
.quotation-summary { display: grid; grid-template-columns: 1fr auto; gap: 3px 12px; padding: 12px 0; border-top: 1px solid #edf0ed; }
.quotation-summary span { font-size: 12px; font-weight: 650; }
.quotation-summary strong { grid-column: 2; grid-row: 1/3; color: #203d33; }
.quotation-summary small, .quotation-history small { color: #52655a; font-size: 11px; }
.state { display: grid; justify-items: center; align-content: center; gap: 10px; min-height: 180px; text-align: center; color: #52655a; }
.state h3 { margin: 0; color: #203d33; font: 600 22px 'Playfair Display', Georgia, serif; }
.state p, .empty-history { margin: 0; font-size: 13px; }
.state button { padding: 8px 12px; border: 1px solid #105446; background: #fff; color: #105446; cursor: pointer; }
.skeleton { display: grid; gap: 10px; }
.skeleton i, .skeleton span { height: 13px; border-radius: 3px; background: #edf1ed; }
.skeleton i { height: 65px; }
.skeleton span:last-child { width: 50%; }
.detail-dialog { position: fixed; inset: 0; margin: auto; width: min(700px, calc(100vw - 28px)); max-height: 88vh; overflow: auto; padding: 0; border: 1px solid #dce4dd; border-radius: 20px; background: #fff; color: #24352d; }
.detail-dialog::backdrop { background: #13271f88; }
.dialog-head { display: flex; justify-content: space-between; align-items: center; padding: 19px 22px; border-bottom: 1px solid #e8ede9; }
.dialog-head h3 { margin: 0; color: #203d33; font: 600 23px 'Playfair Display', Georgia, serif; }
.dialog-head span { font-size: 12px; color: #52655a; }
.dialog-head button { width: 34px; height: 34px; flex: none; display: grid; place-items: center; border: 0; border-radius: 50%; background: #eef3ec; color: #105446; font-size: 23px; cursor: pointer; }
.detail-content { display: grid; gap: 14px; padding: 20px 22px; font-size: 13px; }
.detail-content section + section { padding-top: 12px; border-top: 1px solid #edf0ed; }
.detail-content h4 { margin: 0 0 10px; color: #105446; font-size: 13px; }
.detail-facts { margin: 0; }
.detail-facts div { display: grid; grid-template-columns: 125px minmax(0, 1fr); gap: 10px; margin: 7px 0; }
.detail-facts dt { color: #52655a; font-size: 12px; }
.detail-facts dd { white-space: pre-wrap; overflow-wrap: anywhere; }
.quotation-history { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px; padding: 10px 0; border-top: 1px solid #edf0ed; }
.quotation-history div { display: grid; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
@media (max-width: 650px) {
  .requests-panel { padding: 18px; }
  .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .detail-dialog { inset: auto 0 0; margin: 0; width: 100%; max-width: none; max-height: 90dvh; border: 0; border-radius: 20px 20px 0 0; }
  .dialog-head, .detail-content { padding: 17px 18px; }
}
@media (max-width: 560px) {
  .requests-panel { padding: 18px; }
  .toolbar h2 { font-size: 24px; overflow-wrap: anywhere; }
  .request-card { padding: 14px; }
  .request-card footer { align-items: stretch; flex-direction: column; gap: 12px; }
  .request-card footer button, .request-card .quotation-link { text-align: left; }
  .detail-dialog { max-height: calc(100dvh - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .dialog-head > div { min-width: 0; }
  .dialog-head h3 { font-size: 20px; overflow-wrap: anywhere; }
  .detail-facts div { grid-template-columns: minmax(0, 1fr); gap: 3px; }
}
</style>
