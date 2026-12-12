<template>
  <section class="wishes-panel">
    <header class="toolbar">
      <div><h2>My Wishes <span>{{ total }}</span></h2><p>Track your request, review your quotation, and confirm payment.</p></div>
      <NuxtLink class="create-button" to="/wish">＋ Create a Wish</NuxtLink>
    </header>
    <div v-if="submitted" class="success-banner" role="status">Your wish was submitted. We’ll keep you updated as it progresses.</div>
    <nav class="filters" aria-label="Filter wishes">
      <button v-for="item in filters" :key="item.value" type="button" :aria-pressed="filter === item.value" @click="setFilter(item.value)">{{ item.label }}</button>
    </nav>
    <div v-if="loading" class="wish-list" aria-busy="true"><article v-for="n in 3" :key="n" class="wish-card skeleton"><i /><span /><span /><span /></article></div>
    <div v-else-if="loadError" class="state"><p>{{ loadError }}</p><button type="button" @click="fetchWishes">Try again</button></div>
    <div v-else-if="!wishes.length" class="state"><h3>Your first wish starts here</h3><p>Tell us what you are looking for and receive a quotation tailored to your request.</p><NuxtLink to="/wish">Create a Wish</NuxtLink></div>
    <div v-else class="wish-list">
      <article v-for="wish in wishes" :key="wish.id" class="wish-card" :class="{ highlighted: String(wish.id) === submittedWishId }">
        <div class="card-head"><div><strong>{{ wish.wishNo || `Wish #${wish.id}` }}</strong><span class="type-badge">{{ typeName(wish.wishType) }}</span></div><span class="status" :class="statusClass(wish.status)">{{ statusName(wish.status) }}</span></div>
        <time>{{ formatDate(wish.createTime || wish.createdAt) }}</time>
        <p class="description">{{ wish.description || preferenceSummary(wish) }}</p>
        <div class="facts">
          <div><small>Destination</small><span>{{ destinations(wish) }}</span></div>
          <div><small>Timing</small><span>{{ timing(wish) }}</span></div>
          <div><small>Travelers</small><span>{{ travelers(wish) }}</span></div>
          <div v-if="wish.wishType !== 'HEALTH'"><small>Budget</small><span>{{ wish.budgetLevel || 'Help me decide' }}</span></div>
        </div>
        <div class="tags"><span v-for="tag in preferenceTags(wish)" :key="tag">{{ tag }}</span></div>
        <div v-if="wish.latestOrderNo" class="quotation-summary"><span>{{ wish.latestQuotationNo || 'Quotation' }}</span><strong>{{ money(wish.latestQuotationAmount) }}</strong><small>{{ quotationStatus(wish.latestQuotationStatus) }}<template v-if="wish.latestQuotationStatus === 'PENDING_PAYMENT' && wish.latestOrderExpireTime"> · Pay by {{ formatDateTime(wish.latestOrderExpireTime) }}</template></small></div>
        <footer><button type="button" @click="showDetails(wish)">View Details</button><NuxtLink v-if="wish.latestOrderNo" class="quotation-link" :to="`/orders/${encodeURIComponent(wish.latestOrderNo)}`">{{ wish.latestQuotationStatus === 'PENDING_PAYMENT' ? 'View Quotation & Pay →' : 'View Quotation →' }}</NuxtLink></footer>
      </article>
    </div>
    <AccountPagination :page="page" :size="size" :total="total" :loading="loading" @change="changePage" />

    <dialog ref="detailDialog" class="detail-dialog">
      <div class="dialog-head"><div><h3>{{ selected?.wishNo || `Wish #${selected?.id || ''}` }}</h3><span>{{ selected ? typeName(selected.wishType) : '' }}</span></div><button type="button" aria-label="Close details" @click="detailDialog?.close()">×</button></div>
      <div v-if="detailLoading" class="detail-content"><p>Loading wish details…</p></div>
      <div v-else-if="detailError" class="detail-content"><p>{{ detailError }}</p><button type="button" @click="selected && showDetails(selected)">Try again</button></div>
      <div v-else-if="selected" class="detail-content">
        <section><h4>Travel</h4><p><b>Wish</b>{{ selected.description || 'No description provided.' }}</p><p><b>Destination</b>{{ destinations(selected) }}</p><p><b>Timing</b>{{ timing(selected) }}</p><p><b>Travelers</b>{{ travelers(selected) }}</p><p v-if="selected.wishType !== 'HEALTH'"><b>Budget</b>{{ selected.budgetLevel || 'Help me decide' }}</p><p v-if="selected.wishType !== 'HEALTH'"><b>Interests</b>{{ (selected.interests || []).join(', ') || 'None selected' }}</p></section>
        <section v-if="selected.wishType !== 'TRAVEL'"><h4>Health &amp; Care</h4><p><b>Consent</b>{{ selected.healthConsent ? 'Accepted' : 'Not accepted' }}</p><p><b>Care preferences</b>{{ (selected.careTypes || []).join(', ') || 'None selected' }}</p></section>
        <section><h4>Additional Details</h4><template v-if="selected.wishType !== 'HEALTH'"><p><b>Travel pace</b>{{ selected.travelPace || 'Not specified' }}</p><p><b>Who it’s for</b>{{ (selected.travelFit || []).join(', ') || 'Not specified' }}</p><p><b>Activity level</b>{{ selected.activityLevel || 'Not specified' }}</p><p><b>Preferred setting</b>{{ selected.preferredSetting || 'Not specified' }}</p></template><p><b>Services</b>{{ (selected.extraServices || []).join(', ') || 'None selected' }}</p><p><b>Notes</b>{{ selected.specialNotes || 'None' }}</p></section>
        <section><h4>Progress</h4><p><b>Status</b>{{ statusName(selected.status) }}</p><p><b>Team</b>{{ teamForType(selected.wishType) }}</p></section>
        <section v-if="selected.latestOrderNo && !selected.quotations?.length"><h4>Latest quotation</h4><p><b>{{ selected.latestQuotationNo || 'Quotation' }}</b>{{ money(selected.latestQuotationAmount) }}</p><p><b>Status</b>{{ quotationStatus(selected.latestQuotationStatus) }}</p><p v-if="selected.latestQuotationStatus === 'PENDING_PAYMENT' && selected.latestOrderExpireTime"><b>Pay by</b>{{ formatDateTime(selected.latestOrderExpireTime) }}</p><NuxtLink class="quotation-link" :to="`/orders/${encodeURIComponent(selected.latestOrderNo)}`">{{ selected.latestQuotationStatus === 'PENDING_PAYMENT' ? 'View Quotation & Pay →' : 'View Quotation →' }}</NuxtLink></section>
        <section v-if="selected.quotations?.length"><h4>Quotation history</h4><div v-for="quotation in selected.quotations" :key="quotation.quotationNo" class="quotation-history"><div><strong>{{ quotation.quotationNo }}</strong><span>{{ quotation.name }} · {{ money(quotation.amount, quotation.currency) }}</span><small>{{ quotationStatus(quotation.displayStatus) }}<template v-if="quotation.displayStatus === 'PENDING_PAYMENT' && (quotation.validUntil || quotation.expireTime)"> · Pay by {{ formatDateTime(quotation.validUntil || quotation.expireTime || '') }}</template></small></div><NuxtLink v-if="quotation.orderNo" :to="`/orders/${encodeURIComponent(quotation.orderNo)}`">{{ quotation.displayStatus === 'PENDING_PAYMENT' ? 'View & Pay' : 'View' }} →</NuxtLink></div></section>
      </div>
      <div class="dialog-actions"><button type="button" @click="detailDialog?.close()">Close</button></div>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import AccountPagination from '~/components/profile/AccountPagination.vue'
import { optionLabel, wishDestinationsLabel, wishTimingLabel } from '~/utils/wishPoolOptions'
interface WishRecord {
  id: number | string; wishNo?: string; wishType?: string; description?: string; status: string; statusLabel?: string
  latestQuotationNo?: string; latestQuotationStatus?: string; latestQuotationAmount?: number; latestOrderNo?: string; latestOrderExpireTime?: string
  quotations?: Array<{ quotationNo: string; name: string; amount: number; currency: string; displayStatus: string; orderNo?: string; validUntil?: string; expireTime?: string; publishedTime?: string }>
  createTime?: string; createdAt?: string; cities?: Array<string | { label?: string; name?: string; code?: string }>; cityItems?: Array<string | { label?: string; name?: string; code?: string }>; cityCodes?: string[]
  otherCity?: string; dateMode?: 'EXACT' | 'FLEXIBLE' | 'UNDECIDED' | null; startDate?: string; endDate?: string; preferredMonth?: string; durationCode?: string; tripDays?: number | string
  paxUnknown?: boolean; paxAdults?: number; paxChildren?: number; budgetLevel?: string; interests?: string[]; careTypes?: string[]
  healthConsent?: boolean; travelPace?: string; travelFit?: string[]; activityLevel?: string; preferredSetting?: string
  extraServices?: string[]; specialNotes?: string; assignedTeam?: string; teamName?: string
}
interface PageData { list: WishRecord[]; total: number; page: number; size: number }
const route = useRoute()
const auth = useMemberAuth()
const wishes = ref<WishRecord[]>([])
const total = ref(0)
const page = ref(1)
const size = 8
const filter = ref('ALL')
const loading = ref(true)
const loadError = ref('')
const selected = ref<WishRecord | null>(null)
const detailDialog = ref<HTMLDialogElement | null>(null)
const detailLoading = ref(false)
const detailError = ref('')
const submitted = computed(() => route.query.submitted === '1')
const submittedWishId = computed(() => typeof route.query.wishId === 'string' ? route.query.wishId : '')
const filters = [{ label: 'All', value: 'ALL' }, { label: 'Submitted', value: 'SUBMITTED' }, { label: 'In Progress', value: 'IN_PROGRESS' }, { label: 'Completed', value: 'COMPLETED' }]
const statusGroups: Record<string, string[]> = { IN_PROGRESS: ['QUOTING', 'WAITING_PAYMENT', 'PAID'], COMPLETED: ['DELIVERED', 'CLOSED', 'CANCELLED'] }
const fetchWishes = async () => {
  loading.value = true; loadError.value = ''
  try {
    const query = new URLSearchParams({ page: String(page.value), size: String(size) })
    if (filter.value === 'SUBMITTED') query.set('status', 'SUBMITTED')
    else if (statusGroups[filter.value]) query.set('statuses', statusGroups[filter.value]!.join(','))
    const result = await auth.request<PageData>(`/tour/wishes/page?${query}`, undefined, 'GET')
    wishes.value = (result.list || []).map(normalizeWish)
    total.value = result.total || 0
    if (submittedWishId.value && !submitted.value) await openRequestedWish(submittedWishId.value)
    const highlighted = wishes.value.find(w => String(w.id) === submittedWishId.value)
    if (highlighted) await nextTick(() => document.querySelector('.highlighted')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  } catch (e) { loadError.value = e instanceof Error ? e.message : 'Unable to load your wishes.' }
  finally { loading.value = false }
}
const setFilter = (value: string) => { filter.value = value; page.value = 1; void fetchWishes() }
const changePage = (value: number) => { page.value = value; void fetchWishes() }
const normalizeOption = (group: 'budget' | 'careTypes' | 'interests' | 'duration' | 'pace' | 'fit' | 'level' | 'setting' | 'extras', value: any) => {
  const candidate = typeof value === 'object' && value ? value.code || value.value || value.label : value
  return optionLabel(group, candidate) || (typeof value === 'object' && value ? value.label || value.value || '' : value || '')
}
const normalizeWish = (raw: any): WishRecord => ({ ...raw,
  description: raw.description ?? raw.story ?? '', specialNotes: raw.specialNotes ?? raw.specialRequirement ?? '',
  cities: raw.cities || [], cityItems: raw.cityItems || [], cityCodes: raw.cityCodes || [],
  paxUnknown: raw.paxUnknown ?? (raw.paxAdults == null && raw.paxChildren == null),
  budgetLevel: normalizeOption('budget', raw.budgetLevel),
  careTypes: (raw.careTypes || []).map((value: any) => normalizeOption('careTypes', value)),
  interests: (raw.interests || raw.interestCodes || []).map((value: any) => normalizeOption('interests', value)),
  durationCode: normalizeOption('duration', raw.durationCode),
  travelPace: normalizeOption('pace', raw.travelPace),
  travelFit: (raw.travelFit || []).map((value: any) => normalizeOption('fit', value)),
  activityLevel: normalizeOption('level', raw.activityLevel),
  preferredSetting: normalizeOption('setting', raw.preferredSetting),
  extraServices: (raw.extraServices || []).map((value: any) => normalizeOption('extras', value)),
})
const showDetails = async (wish: WishRecord) => {
  selected.value = normalizeWish(wish)
  detailLoading.value = true
  detailError.value = ''
  detailDialog.value?.showModal()
  try {
    const result = await auth.request<{ wish?: WishRecord; quotations?: WishRecord['quotations'] } & Partial<WishRecord>>(`/tour/wishes/${wish.id}`, undefined, 'GET')
    const detail = result?.wish || result
    if (detail) {
      const listWish = selected.value || wish
      selected.value = normalizeWish({
        ...listWish,
        ...detail,
        quotations: result?.quotations ?? detail?.quotations ?? listWish.quotations,
      })
    }
  } catch (error) { detailError.value = error instanceof Error ? error.message : 'Unable to load wish details.' }
  finally { detailLoading.value = false }
}
const openRequestedWish = async (id: string) => {
  if (!id || submitted.value) return
  const wish = wishes.value.find(item => String(item.id) === id)
  await showDetails(wish || { id, status: 'SUBMITTED' })
}
const typeName = (type?: string) => type === 'HEALTH' ? 'Health & Care' : type === 'BOTH' ? 'Travel + Care' : 'Travel'
const statusNames: Record<string, string> = { SUBMITTED: 'Submitted', QUOTING: 'Preparing Quotation', WAITING_PAYMENT: 'Quotation Ready', PAID: 'Paid', DELIVERED: 'Delivered', CLOSED: 'Closed', CANCELLED: 'Cancelled', ITINERARY_PLANNING: 'In Design', WAITING_CONFIRMATION: 'Ready to Review', REVISION_REQUESTED: 'Revision Requested', REVISING: 'In Revision' }
const teamForType = (wishType?: string) => ({ TRAVEL: 'Travel Design Team', HEALTH: 'Care Coordination Team', BOTH: 'Lead Coordinator + Travel & Care Teams' }[wishType || 'TRAVEL'] || 'Travel Design Team')
const statusName = (value: string) => statusNames[value] || value || 'Submitted'
const statusClass = (value: string) => ({ green: ['PAID', 'DELIVERED'].includes(value), lime: ['QUOTING', 'WAITING_PAYMENT'].includes(value), muted: ['CLOSED', 'CANCELLED'].includes(value) })
const formatDate = (value?: string) => value ? new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently submitted'
const destinations = (w: WishRecord) => wishDestinationsLabel(w.cities?.length ? w.cities : w.cityCodes, w.cityItems, w.otherCity)
const timing = (w: WishRecord) => wishTimingLabel(w)
const travelers = (w: WishRecord) => w.paxUnknown ?? (w.paxAdults == null && w.paxChildren == null) ? 'Not sure yet' : `${w.paxAdults ?? 1} adult${w.paxAdults === 1 ? '' : 's'}${w.paxChildren ? ` · ${w.paxChildren} ${w.paxChildren === 1 ? 'child' : 'children'}` : ''}`
const preferenceTags = (w: WishRecord) => w.wishType === 'HEALTH' ? w.careTypes || [] : w.interests || []
const preferenceSummary = (w: WishRecord) => preferenceTags(w).join(' · ') || 'A personalized request for LVYV designers.'
const quotationStatus = (value?: string) => ({ PENDING_PAYMENT: 'Awaiting payment', PAYMENT_PROCESSING: 'Payment Processing', PAYMENT_REVIEW: 'Payment Under Review', PAID: 'Paid', COMPLETED: 'Completed', EXPIRED: 'Expired', CANCELLED: 'Cancelled', VOIDED: 'Voided', REFUNDED: 'Refunded' }[value || ''] || value || 'Published')
const money = (amount?: number, currency = 'USD') => amount == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
const formatDateTime = (value: string) => new Date(value).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
watch(submittedWishId, async id => { if (id && !submitted.value) await openRequestedWish(id) })
onMounted(fetchWishes)
</script>

<style scoped>
.wishes-panel{padding:26px;color:#1c2925}.toolbar{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;margin-bottom:20px}.toolbar h2{margin:0;color:#203d33;font:600 27px/1.2 'Playfair Display',Georgia,serif}.toolbar h2 span{margin-left:8px;color:#73827b;font:500 13px Inter,sans-serif}.toolbar p{margin:7px 0;color:#75817b;font-size:13px}.create-button,.state a,.dialog-actions a{display:inline-flex;align-items:center;justify-content:center;padding:10px 15px;border-radius:4px;background:#105446;color:#fff;text-decoration:none;font-size:13px;font-weight:650;white-space:nowrap}.success-banner{margin:0 0 18px;padding:12px 15px;border:1px solid #c9ddbf;background:#f4faeb;color:#275840;font-size:13px}.filters{display:flex;gap:8px;overflow-x:auto;padding-bottom:16px}.filters button{flex:none;border:1px solid #d7e0da;border-radius:999px;padding:7px 13px;background:#fff;color:#46584f;font:13px Inter,sans-serif;cursor:pointer}.filters button[aria-pressed=true]{border-color:#105446;background:#105446;color:#fff}.wish-list{display:grid;gap:13px}.wish-card{padding:17px;border:1px solid #e0e7e2;border-radius:4px;background:#fff}.wish-card.highlighted{border-color:#7eae64;box-shadow:0 0 0 2px #c0f17766}.card-head,.card-head>div{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.card-head{justify-content:space-between}.card-head strong{font-size:14px;color:#203d33}.type-badge,.status{display:inline-flex;align-items:center;padding:4px 9px;border-radius:999px;background:#edf4ee;color:#315b49;font-size:11px}.status{background:#f2f3f2;color:#69746e}.status.green{background:#e4f4cf;color:#28532e}.status.lime{background:#f3f8dd;color:#6b6823}.status.muted{background:#f1f1f1;color:#707070}.wish-card time{display:block;margin-top:9px;color:#829089;font-size:11px}.description{margin:12px 0;color:#34463e;font-size:14px;line-height:1.55}.facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:12px 0;border-block:1px solid #edf0ed}.facts div{min-width:0;display:grid;gap:4px}.facts small{color:#89958f;font-size:10px;text-transform:uppercase}.facts span{font-size:12px;overflow-wrap:anywhere}.tags{display:flex;gap:6px;flex-wrap:wrap;padding:10px 0}.tags span{padding:4px 8px;border-radius:999px;background:#f2f6f1;color:#446a56;font-size:11px}.wish-card footer{display:flex;align-items:center;gap:15px;margin-top:7px}.wish-card footer button{padding:0;border:0;background:none;color:#105446;font:650 12px Inter,sans-serif;text-decoration:underline;cursor:pointer}.itinerary{margin-left:auto;color:#105446;font-size:12px;font-weight:650;text-decoration:none}.state{display:grid;justify-items:center;gap:10px;min-height:220px;align-content:center;text-align:center;color:#68776f}.state h3{margin:0;color:#203d33;font:600 22px 'Playfair Display',Georgia,serif}.state p{margin:0;font-size:13px}.state button{padding:8px 12px;border:1px solid #105446;background:white;color:#105446;cursor:pointer}.skeleton{display:grid;gap:10px}.skeleton i,.skeleton span{height:13px;border-radius:3px;background:#edf1ed}.skeleton i{height:90px}.skeleton span:last-child{width:50%}.detail-dialog{position:fixed;inset:0;margin:auto;width:min(700px,calc(100vw - 28px));max-height:88vh;overflow:auto;padding:0;border:1px solid #dce4dd;border-radius:20px;background:#fff;color:#24352d}.detail-dialog::backdrop{background:#13271f88}.dialog-head{display:flex;justify-content:space-between;align-items:center;padding:19px 22px;border-bottom:1px solid #e8ede9}.dialog-head h3{margin:0;color:#203d33;font:600 23px 'Playfair Display',Georgia,serif}.dialog-head span{font-size:12px;color:#738079}.dialog-head button{width:34px;height:34px;display:grid;place-items:center;border:0;border-radius:50%;background:#eef3ec;color:#105446;font-size:23px;cursor:pointer}.detail-content{display:grid;gap:12px;padding:20px 22px}.detail-content section{padding-bottom:12px;border-bottom:1px solid #edf0ed}.detail-content h4{margin:0 0 10px;color:#105446;font-size:13px}.detail-content p{display:grid;grid-template-columns:130px 1fr;gap:10px;margin:7px 0;font-size:12px;overflow-wrap:anywhere}.detail-content b{color:#7b8982;font-weight:500}.dialog-actions{display:flex;justify-content:flex-end;gap:10px;padding:15px 22px;border-top:1px solid #e8ede9}.dialog-actions button,.dialog-actions a{min-height:38px;display:inline-flex;align-items:center;justify-content:center;padding:9px 15px;border:1px solid #cad3ce;border-radius:999px;background:#fff;color:#105446;text-decoration:none;font:600 12px Inter,sans-serif;cursor:pointer}.dialog-actions a{border-color:#105446;background:#105446;color:#fff}@media(max-width:650px){.detail-dialog{inset:auto 0 0;margin:0;width:100%;max-width:none;max-height:90dvh;border:0;border-radius:20px 20px 0 0}.dialog-head{padding:17px 18px}.detail-content{padding:17px 18px}.dialog-actions{padding:12px 18px max(12px,env(safe-area-inset-bottom))}}
@media(max-width:650px){.facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}.filters{flex-wrap:wrap;overflow-x:visible}}
.quotation-summary{display:grid;grid-template-columns:1fr auto;gap:3px 12px;padding:12px 0;border-top:1px solid #edf0ed}.quotation-summary span{font-size:12px;font-weight:650}.quotation-summary strong{grid-column:2;grid-row:1/3;color:#203d33}.quotation-summary small{color:#75817b;font-size:11px}.quotation-link{margin-left:auto;color:#105446;font-size:12px;font-weight:650;text-decoration:none}.quotation-history{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 0;border-top:1px solid #edf0ed}.quotation-history div{display:grid;gap:4px;min-width:0}.quotation-history strong,.quotation-history span{overflow-wrap:anywhere;font-size:12px}.quotation-history small{color:#75817b;font-size:11px}.quotation-history a{flex:none;color:#105446;font-size:12px;font-weight:650;text-decoration:none}
@media(max-width:560px){.wishes-panel{padding:18px}.toolbar{flex-direction:column;gap:10px}.toolbar h2{font-size:24px}.create-button{width:100%;box-sizing:border-box}.wish-card{padding:14px}.wish-card footer{align-items:stretch;flex-direction:column;gap:12px}.wish-card footer button,.quotation-link{margin:0;text-align:left}.detail-dialog{max-height:calc(100dvh - env(safe-area-inset-top));padding-bottom:env(safe-area-inset-bottom)}.dialog-head>div{min-width:0}.dialog-head h3{font-size:20px;overflow-wrap:anywhere}.detail-content p{grid-template-columns:minmax(0,1fr);gap:3px}.dialog-actions{flex-direction:column-reverse}.dialog-actions>*{width:100%;box-sizing:border-box}}
</style>
