<template>
  <main class="wish-pool-page">
    <svg class="icon-library" aria-hidden="true"><symbol id="spark" viewBox="0 0 24 24"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z" /></symbol><symbol id="pin" viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.8" /></symbol><symbol id="calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18" /></symbol><symbol id="users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3" /><path d="M2 20v-2a7 7 0 0 1 14 0v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v1" /></symbol><symbol id="wallet" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="15" rx="3" /><path d="M21 10h-6a3 3 0 0 0 0 6h6m-6-3h.01" /></symbol><symbol id="map" viewBox="0 0 24 24"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15" /></symbol><symbol id="heart" viewBox="0 0 24 24"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z" /><path d="M3 12h5l2-4 3 7 2-3h6" /></symbol><symbol id="person" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></symbol><symbol id="chat" viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4Z" /></symbol><symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></symbol></svg>
    <div class="main">
      <div v-if="restored" class="banner" role="status">Your wish details have been restored. Review and click Send My Wish when ready.</div>
      <section class="hero">
        <div class="eyebrow">YOUR WISH · YOUR CHINA</div>
        <h1>You don't need a plan.<br>Just a wish.</h1>
        <p>Share what matters to you. We’ll prepare a personal quotation around your wishes.</p>
      </section>

      <form class="panel" novalidate @submit.prevent="submit">
        <div class="labelrow">
          <div class="labelleft"><span class="roundicon" aria-hidden="true"><svg class="icon"><use href="#spark" /></svg></span><label class="sectionlabel" for="wishText">{{ wishLabel }}</label></div>
          <span class="optional">Optional if you select details</span>
        </div>
        <textarea id="wishText" v-model="draft.description" class="field" rows="4" maxlength="2000" :disabled="careLocked" :placeholder="wishPlaceholder" />
        <div class="textmeta"><span class="hint">{{ careLocked ? 'Read and accept the separate notice below before entering a care request.' : 'Tell us as much or as little as you like. Please avoid private medical details.' }}</span><span id="charCount" class="hint">{{ draft.description.length }} / 2000</span></div>

        <div v-if="isTravel" class="examples">
          <span class="hint">Need inspiration?</span>
          <button v-for="sample in samples" :key="sample.label" type="button" class="example" @click="applySample(sample.text)">{{ sample.label }}</button>
        </div>

        <div class="labelrow"><strong>What are you planning?</strong><span class="optional">Choose a type</span></div>
        <div class="chips intent">
          <button v-for="choice in typeChoices" :key="choice.value" type="button" class="chip" :aria-pressed="draft.wishType === choice.value" @click="setType(choice.value)"><svg class="icon" aria-hidden="true"><use :href="`#${choice.icon}`" /></svg>{{ choice.label }}</button>
        </div>

        <div v-if="!isTravel" class="fade">
          <div class="consent">
            <label class="checkline"><input v-model="draft.healthConsent" type="checkbox" @change="onHealthConsentChange"><span>I separately consent to the processing of health-related preferences for the purpose of coordinating this request. <button type="button" class="textbtn" @click.stop="showLegal('health')">Read notice</button></span></label>
            <p class="notice">For planned, non-emergency care only. Do not enter symptoms, medical records, diagnoses or detailed medical history.</p>
          </div>
          <div v-if="draft.healthConsent" class="group">
            <div class="labelrow"><strong>What kind of care are you looking for?</strong><span class="optional">Optional</span></div>
            <div class="chips"><button v-for="item in wishOptions.careTypes" :key="item" type="button" class="chip" :aria-pressed="draft.careTypes.includes(item)" @click="toggleCare(item)">{{ item }}</button></div>
          </div>
        </div>

        <div class="rule" />
        <div class="labelrow"><strong>A few quick details</strong><span class="optional">All optional</span></div>
        <div class="quickgrid" :class="{ 'quickgrid--care': draft.wishType === 'HEALTH' }">
          <button type="button" class="quick" :title="citySummary" @click="openQuick('city')">
            <div class="quicktop"><svg class="icon" aria-hidden="true"><use href="#pin" /></svg><span>Where to?</span></div>
            <div class="quickval"><span>{{ citySummary }}</span><span class="chev">⌄</span></div>
          </button>
          <button type="button" class="quick" :title="timingSummary" @click="openQuick('date')">
            <div class="quicktop"><svg class="icon" aria-hidden="true"><use href="#calendar" /></svg><span>When?</span></div>
            <div class="quickval"><span>{{ timingSummary }}</span><span class="chev">⌄</span></div>
          </button>
          <button type="button" class="quick" :title="travelersSummary" @click="openQuick('pax')">
            <div class="quicktop"><svg class="icon" aria-hidden="true"><use href="#users" /></svg><span>{{ draft.wishType === 'HEALTH' ? 'Travel party' : "Who's coming?" }}</span></div>
            <div class="quickval"><span>{{ travelersSummary }}</span><span class="chev">⌄</span></div>
          </button>
          <button v-if="draft.wishType !== 'HEALTH'" type="button" class="quick" :title="draft.budgetLevel || 'Help me decide'" @click="openQuick('budget')">
            <div class="quicktop"><svg class="icon" aria-hidden="true"><use href="#wallet" /></svg><span>Budget</span></div>
            <div class="quickval"><span>{{ draft.budgetLevel || 'Help me decide' }}</span><span class="chev">⌄</span></div>
          </button>
        </div>

        <div v-if="isTravel" class="group">
          <div class="labelrow"><strong>What do you enjoy?</strong><span class="optional">Optional</span></div>
          <div class="chips"><button v-for="item in wishOptions.interests" :key="item" type="button" class="chip" :aria-pressed="draft.interests.includes(item)" @click="toggleValue('interests', item)">{{ item }}</button></div>
        </div>

        <details class="more" :open="hydrated && draft.moreDetailsOpen" @toggle="setMoreOpen">
          <summary><span class="plus" aria-hidden="true">＋</span> Add more details <span class="optional">Optional</span><span class="chev">⌄</span></summary>
          <div class="morebody">
            <div v-if="isTravel">
              <div class="group"><div class="labelrow"><strong>Travel pace</strong></div><div class="chips"><button v-for="item in wishOptions.pace" :key="item" type="button" class="chip" :aria-pressed="draft.travelPace === item" @click="draft.travelPace = toggleWishSingle(draft.travelPace, item)">{{ item }}</button></div></div>
              <div class="group"><div class="labelrow"><strong>Who is it for?</strong></div><div class="chips"><button v-for="item in wishOptions.fit" :key="item" type="button" class="chip" :aria-pressed="draft.travelFit.includes(item)" @click="toggleValue('travelFit', item)">{{ item }}</button></div></div>
              <div class="group"><div class="labelrow"><strong>Activity level</strong></div><div class="chips"><button v-for="item in wishOptions.level" :key="item" type="button" class="chip" :aria-pressed="draft.activityLevel === item" @click="draft.activityLevel = toggleWishSingle(draft.activityLevel, item)">{{ item }}</button></div></div>
              <div class="group"><div class="labelrow"><strong>Preferred setting</strong></div><div class="chips"><button v-for="item in wishOptions.setting" :key="item" type="button" class="chip" :aria-pressed="draft.preferredSetting === item" @click="draft.preferredSetting = toggleWishSingle(draft.preferredSetting, item)">{{ item }}</button></div></div>
            </div>
            <div class="group"><div class="labelrow"><strong>Additional services</strong></div><div class="chips"><button v-for="item in wishOptions.extras" :key="item" type="button" class="chip" :aria-pressed="draft.extraServices.includes(item)" @click="toggleValue('extraServices', item)">{{ item }}</button></div></div>
            <div class="group"><label class="sectionlabel" for="special">Anything else we should know?</label><textarea id="special" v-model="draft.specialNotes" class="field" maxlength="1000" rows="2" :disabled="careLocked" placeholder="Non-medical preferences, accessibility arrangements, or other ideas..." /><p class="notice">Please do not provide passport details, medical records, or children's personal details here.</p></div>
          </div>
        </details>

        <div class="consent">
          <label class="checkline"><input v-model="draft.termsAccepted" type="checkbox"><span>I agree to the <a href="/terms" target="_blank" rel="noopener">Terms of Service</a> and acknowledge the <button type="button" class="textbtn" @click="showLegal('privacy')">Privacy Policy</button>.</span></label>
        </div>
        <p v-if="error" class="err" role="alert">{{ error }}</p>
        <div class="submitarea">
          <button class="btn primary send" type="submit" :disabled="submitting">
            <template v-if="submitting">Sending your wish…</template>
            <template v-else>Send My Wish <svg class="icon" aria-hidden="true"><use href="#arrow" /></svg></template>
          </button>
          <p class="footnote">Free to submit. No payment required. No booking commitment.</p>
        </div>
        <p class="footnote">Your information is handled according to our <button type="button" class="textbtn" @click="showLegal('privacy')">Privacy Policy</button>.</p>
      </form>
      <div class="trust"><span><svg class="icon" aria-hidden="true"><use href="#person" /></svg> Real Local Designers</span><span><svg class="icon" aria-hidden="true"><use href="#heart" /></svg> Made Around You</span><span><svg class="icon" aria-hidden="true"><use href="#chat" /></svg> Personal Support</span></div>
    </div>

    <dialog ref="dialog" class="modal" @click.self="closeDialog" @close="onDialogClose">
      <div class="modalhead"><h2>{{ modalTitle }}</h2><button type="button" class="close" aria-label="Close dialog" @click="closeDialog">×</button></div>
      <div class="modalbody">
        <template v-if="modal === 'legal'">
          <p class="hint">{{ legalBody }}</p><a href="/terms" target="_blank" rel="noopener">Read Terms of Service</a>
        </template>
        <template v-else-if="modal === 'city' && modalDraft">
          <p class="hint">Choose one or more cities, or let us help you decide.</p>
          <div class="chips">
            <button v-for="item in wishOptions.cities" :key="item" type="button" class="chip" :aria-pressed="modalDraft.cities.includes(item)" @click="toggleModalValue('cities', item)">{{ item }}</button>
            <button type="button" class="chip" :aria-pressed="!modalDraft.cities.length && !modalDraft.otherCity.trim()" @click="modalDraft.cities = []; modalDraft.otherCity = ''">I'm open to suggestions</button>
          </div>
          <label>Other city (optional)<input v-model="modalDraft.otherCity" type="text" class="field" maxlength="100" placeholder="Type a city"></label>
        </template>
        <template v-else-if="modal === 'date' && modalDraft">
          <p class="hint">Exact dates are not required.</p>
          <div class="radios">
            <label v-for="(label, mode) in dateModes" :key="mode">
              <input v-model="modalDraft.dateMode" type="radio" name="wish-date-mode" :value="mode" @change="modalError = ''">
              {{ label }}
            </label>
          </div>
          <div>
            <div v-if="modalDraft.dateMode === 'EXACT'" class="twocol">
              <label>Start date<input v-model="modalDraft.startDate" type="date" class="field" :min="today"></label>
              <label>End date<input v-model="modalDraft.endDate" type="date" class="field" :min="modalDraft.startDate || today"></label>
            </div>
            <template v-else-if="modalDraft.dateMode === 'FLEXIBLE'">
              <label>Preferred month (optional)<input v-model="modalDraft.preferredMonth" type="month" class="field" :min="today.slice(0, 7)"></label>
              <label>Estimated duration (optional)<select v-model="modalDraft.durationCode" class="field"><option value="">Not decided</option><option v-for="item in durationChoices" :key="item" :value="item">{{ item }}</option></select></label>
            </template>
          </div>
          <p v-if="modalError" class="err" role="alert">{{ modalError }}</p>
        </template>
        <template v-else-if="modal === 'pax' && modalDraft">
          <p class="hint">Initial travel party only. No names or passport information needed.</p>
          <div>
            <div v-for="item in [{ key: 'paxAdults', label: 'Adults', sub: 'Adult travelers', min: 1, max: 50 }, { key: 'paxChildren', label: 'Children', sub: 'Traveling with children', min: 0, max: 50 }]" :key="item.key" class="countrow">
              <div><strong>{{ item.label }}</strong><p class="hint">{{ item.sub }}</p></div>
              <div class="counter"><button type="button" :aria-label="`Remove ${item.label}`" :disabled="modalDraft.paxUnknown || Number(modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0)) <= item.min" @click="modalDraft[item.key] = Number(modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0)) - 1">−</button><output>{{ modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0) }}</output><button type="button" :aria-label="`Add ${item.label}`" :disabled="modalDraft.paxUnknown || Number(modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0)) >= item.max" @click="modalDraft[item.key] = Number(modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0)) + 1">+</button></div>
            </div>
          </div>
          <label class="checkline"><input v-model="modalDraft.paxUnknown" type="checkbox" @change="setPartyUnknown(modalDraft)">I'm not sure yet</label>
          <p v-if="modalError" class="err" role="alert">{{ modalError }}</p>
        </template>
        <template v-else-if="modal === 'budget' && modalDraft">
          <p class="hint">USD per person, for your overall trip in China, excluding international flights and medical expenses. These are preference ranges, not quotes.</p>
          <div class="radios">
            <label v-for="item in wishOptions.budget" :key="item">
              <input v-model="modalDraft.budgetLevel" type="radio" name="wish-budget" :value="item">
              {{ item }}
            </label>
          </div>
        </template>
        <template v-else-if="modal === 'sample'">
          <p class="hint">Replace your current text with this editable example?</p>
          <p class="sample-preview">{{ samplePending }}</p>
        </template>
      </div>
      <div class="modalfoot"><button type="button" class="btn" @click="closeDialog">{{ modal === 'legal' ? 'Close' : 'Cancel' }}</button><button v-if="modal !== 'legal'" type="button" class="btn primary" @click="confirmDialog">{{ modal === 'sample' ? 'Replace' : 'Done' }}</button></div>
    </dialog>
    <div v-if="toast" class="toast" role="status">{{ toast }}</div>
  </main>
  <EncounterHomeFooter />
</template>

<script setup lang="ts">
import { clearWishHealthData, cleanWishType, cloneWishDraft, commitWishModalDraft, createWishDraft, localToday, restoreWishDraft, serializeWishDraft, toggleWishSingle, validateWish, wishOptions, wishSubmission, wishTimingLabel, wishTravelersLabel, type WishDraft, type WishType } from '~/utils/wishPoolOptions'

const route = useRoute()
const auth = useMemberAuth()
const draft = reactive<WishDraft>(createWishDraft())
const hydrated = ref(false)
const restored = ref(false)
const error = ref('')
const submitting = ref(false)
const modal = ref('')
const modalTitle = ref('')
const modalDraft = ref<WishDraft | null>(null)
const modalError = ref('')
const samplePending = ref('')
const toast = ref('')
const dialog = ref<HTMLDialogElement | null>(null)
const today = localToday()
const dateModes = { EXACT: 'I know my dates', FLEXIBLE: 'My dates are flexible', UNDECIDED: "I'm just exploring for now" }
const durationChoices = wishOptions.duration.filter(item => item !== 'Not decided')
const typeChoices: Array<{ value: WishType; label: string; icon: string }> = [{ value: 'TRAVEL', label: 'Travel', icon: 'map' }, { value: 'HEALTH', label: 'Health & Care', icon: 'heart' }, { value: 'BOTH', label: 'Both', icon: 'spark' }]
const samples = [
  { label: 'First trip to China', text: "It's my first time in China. I'm interested in history, local food and everyday life, but I'm not sure which cities to visit." },
  { label: 'A family holiday', text: "We're planning a family trip to China. We'd love a relaxed itinerary with cultural experiences and activities we can enjoy together." },
  { label: 'Something beyond the usual', text: "I'd like to experience China beyond the tourist attractions, meet local people and discover places that aren't on the usual itinerary." },
]
const isTravel = computed(() => draft.wishType !== 'HEALTH')
const careLocked = computed(() => draft.wishType !== 'TRAVEL' && !draft.healthConsent)
const wishLabel = computed(() => draft.wishType === 'TRAVEL' ? "What's your China wish?" : draft.wishType === 'HEALTH' ? 'What kind of support do you need?' : 'Tell us about your travel and care plans.')
const wishPlaceholder = computed(() => draft.wishType === 'TRAVEL' ? "I've always wanted to visit China. I'd love to explore local food, history and everyday life, but I'm not sure where to start..." : draft.wishType === 'HEALTH' ? "I'd like help arranging a planned healthcare visit in China. I'm flexible about the destination..." : "I'd like to combine a China trip with planned healthcare support...")
const citySummary = computed(() => [...draft.cities, draft.otherCity].filter(Boolean).join(', ') || 'Anywhere in China')
const timingSummary = computed(() => wishTimingLabel(draft))
const travelersSummary = computed(() => wishTravelersLabel(draft))
const legalBody = computed(() => modalTitle.value === 'Health Information Notice'
  ? 'We use the care preferences you provide only to assess and coordinate your planned request with our care coordination team. Do not include diagnoses, medical records, passport data, or other sensitive documents. Access is limited to staff and service partners who need it to respond; information is protected with administrative and technical safeguards and retained only as needed for the request and applicable obligations. You may withdraw this optional consent by contacting LVYV.'
  : 'LVYV collects the travel and care preferences you submit to review your request, contact you, and coordinate relevant travel or care services. Information is shared only with authorized staff and service providers as needed to fulfill your request, protected using access controls and security safeguards, and retained only as long as necessary for these purposes and legal obligations. Avoid submitting medical records, identity documents, or information about children. See our Terms of Service for service conditions.')

const saveDraft = () => {
  if (!import.meta.client) return
  try { sessionStorage.setItem('lvyv_wish_draft_v3', serializeWishDraft({ ...draft, cities: [...draft.cities], interests: [...draft.interests], careTypes: [...draft.careTypes], travelFit: [...draft.travelFit], extraServices: [...draft.extraServices] })) } catch {}
}
watch(draft, saveDraft, { deep: true })
const toggleValue = (key: 'cities' | 'interests' | 'careTypes' | 'travelFit' | 'extraServices', value: string) => {
  const values = draft[key]
  const index = values.indexOf(value)
  if (index < 0) values.push(value)
  else values.splice(index, 1)
}
const toggleCare = (value: string) => {
  if (value === 'Not Sure Yet') draft.careTypes = draft.careTypes.includes(value) ? [] : [value]
  else { toggleValue('careTypes', value); draft.careTypes = draft.careTypes.filter(item => item !== 'Not Sure Yet') }
}
const setPartyUnknown = (party: Pick<WishDraft, 'paxUnknown' | 'paxAdults' | 'paxChildren'>) => {
  if (party.paxUnknown) { party.paxAdults = null; party.paxChildren = null }
  else { party.paxAdults = 2; party.paxChildren = 0 }
}
const setType = (value: WishType) => {
  if (value === draft.wishType) return
  Object.assign(draft, value === 'TRAVEL' ? clearWishHealthData(cleanWishType({ ...draft }, value)) : cleanWishType({ ...draft }, value))
  if (value === 'TRAVEL') {
    draft.description = ''
    draft.specialNotes = ''
    toast.value = 'Care-related text cleared for privacy'
    setTimeout(() => { toast.value = '' }, 2600)
  }
  error.value = ''
}
const setMoreOpen = (event: Event) => { draft.moreDetailsOpen = (event.currentTarget as HTMLDetailsElement).open }
const openDialog = (kind: string, title: string) => { modal.value = kind; modalTitle.value = title; modalError.value = ''; dialog.value?.showModal() }
const openQuick = (kind: 'city' | 'date' | 'pax' | 'budget') => {
  modalDraft.value = cloneWishDraft(draft)
  if (kind === 'budget' && !modalDraft.value.budgetLevel) modalDraft.value.budgetLevel = 'Help me decide'
  openDialog(kind, ({ city: 'Where would you like to go?', date: 'When are you planning to visit?', pax: "Who's joining your journey?", budget: "What's your estimated travel budget?" })[kind])
}
const toggleModalValue = (key: 'cities', value: string) => {
  if (!modalDraft.value) return
  const values = modalDraft.value[key]
  const index = values.indexOf(value)
  if (index < 0) values.push(value)
  else values.splice(index, 1)
}
const showLegal = (kind: 'privacy' | 'health') => openDialog('legal', kind === 'privacy' ? 'Privacy Policy' : 'Health Information Notice')
const clearModalDraft = () => { modalDraft.value = null; modalError.value = '' }
const closeDialog = () => { dialog.value?.close(); clearModalDraft() }
const onDialogClose = () => { if (!dialog.value?.open) clearModalDraft() }
const confirmDialog = () => {
  if (modal.value === 'sample' && samplePending.value) draft.description = samplePending.value
  if (modalDraft.value && ['city', 'date', 'pax', 'budget'].includes(modal.value)) {
    const result = commitWishModalDraft(draft, modalDraft.value, modal.value as 'city' | 'date' | 'pax' | 'budget', today)
    modalError.value = result.error
    if (modalError.value) return
    Object.assign(draft, result.draft)
  }
  closeDialog()
}
const onHealthConsentChange = () => {
  if (!draft.healthConsent) {
    Object.assign(draft, clearWishHealthData(draft))
  }
}
const applySample = (text: string) => {
  if (careLocked.value) return
  if (draft.description.trim() && draft.description !== text) { samplePending.value = text; openDialog('sample', 'Use this example?') }
  else draft.description = text
}
const submit = async () => {
  error.value = validateWish(draft)
  if (error.value) return
  saveDraft()
  if (!auth.token.value) { await navigateTo('/login/?redirect=%2Fwish%3Fresume%3D1'); return }
  submitting.value = true
  try {
    const result = await auth.request<number | { id?: number; wishNo?: string }>('/tour/wishes', wishSubmission(draft))
    const id = typeof result === 'object' ? result?.id : result
    sessionStorage.removeItem('lvyv_wish_draft_v3')
    await navigateTo({ path: '/profile', query: { tab: 'my-wishes', submitted: '1', ...(id ? { wishId: String(id) } : {}) } })
  } catch (caught) {
    error.value = caught instanceof Error ? caught.message : 'Unable to submit your wish. Please try again.'
  } finally { submitting.value = false }
}
onMounted(() => {
  const saved = restoreWishDraft(sessionStorage.getItem('lvyv_wish_draft_v3'))
  if (saved) { Object.assign(draft, saved); restored.value = route.query.resume === '1' }
  const city = typeof route.query.city === 'string' ? route.query.city.toLowerCase() : ''
  const cityMap: Record<string, string> = { beijing: 'Beijing', xian: 'Xi’an', 'xi-an': 'Xi’an', shanghai: 'Shanghai', chengdu: 'Chengdu', chongqing: 'Chongqing', guangzhou: 'Guangzhou' }
  if (cityMap[city] && !draft.cities.includes(cityMap[city])) draft.cities.push(cityMap[city])
  if (route.query.resume === '1' && !saved) restored.value = false
  hydrated.value = true
})
const wishTitle = 'The Wish Pool - LVYV Travel'
const wishDescription = 'Share what matters to you and receive a personal quotation tailored to your wishes.'
useLvyvSeo({
  title: wishTitle,
  description: wishDescription,
  path: '/wish',
  jsonLd: [
    organizationJsonLd(),
    webPageJsonLd(wishTitle, wishDescription, '/wish'),
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'The Wish Pool', path: '/wish' },
    ]),
  ],
})
</script>

<style scoped>
.wish-pool-page {
  --green: #105446;
  --lime: #cff380;
  --ink: #16332a;
  --bg: #f8f8f8;
  --muted: #54685c;
  --line: #e2e9e0;
  --soft: #eef3ec;
  --white: #fff;
  box-sizing: border-box;
  background: var(--bg);
  color: var(--ink);
  font: 15px/1.55 "Inter", "Source Han Sans SC", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  padding: 78px 0 12px;
}

.wish-pool-page *,
.wish-pool-page *::before,
.wish-pool-page *::after {
  box-sizing: border-box;
}

section {
  padding: 0;
}

button,
input,
textarea,
select,
label,
a {
  font: inherit;
}

button {
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: .5;
}

button:focus:not(:focus-visible),
a:focus:not(:focus-visible),
input:focus:not(:focus-visible),
textarea:focus:not(:focus-visible),
select:focus:not(:focus-visible),
summary:focus:not(:focus-visible) {
  outline: none;
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
textarea:focus-visible,
select:focus-visible,
summary:focus-visible {
  outline: 3px solid var(--green);
  outline-offset: 3px;
}

a {
  color: var(--green);
}

.icon-library {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}

.main {
  max-width: 870px;
  margin: 0 auto;
  padding: 36px 24px 22px;
  animation: arrive .45s ease both;
}

.hero {
  text-align: center;
  margin: 0 0 24px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 700;
  color: var(--green);
  letter-spacing: 2.2px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
}

.eyebrow::before {
  content: "";
  height: 8px;
  width: 8px;
  background: var(--lime);
  border-radius: 50%;
  border: 1px solid #b9e45c;
}

.hero h1,
.modalhead h2 {
  font-family: "Didot", "Bodoni Moda", "Playfair Display", Georgia, "Songti SC", serif;
  color: var(--ink);
  font-weight: 700;
  line-height: 1.13;
  letter-spacing: -.018em;
}

.hero h1 {
  font-size: clamp(36px, 5vw, 56px);
  margin: 10px 0 12px;
}

.hero p {
  color: var(--muted);
  font-size: 15px;
  margin: 0 auto;
  max-width: 570px;
}

.panel {
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: 20px;
  box-shadow: 0 10px 35px rgba(16, 84, 70, .05);
  padding: 26px 30px 22px;
}

.labelrow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 9px;
}

.labelrow strong,
.sectionlabel {
  font-size: 14px;
  color: var(--green);
  font-weight: 700;
}

.optional,
.hint {
  font-size: 12px;
  color: var(--muted);
}

.labelleft {
  display: flex;
  align-items: center;
  gap: 10px;
}

.roundicon {
  display: grid;
  place-items: center;
  background: var(--green);
  color: var(--lime);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex: none;
}

.icon {
  width: 20px;
  height: 20px;
  stroke: currentColor;
  stroke-width: 1.6;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  vertical-align: middle;
  flex: none;
}

.field {
  display: block;
  width: 100%;
  border: 1px solid #cfd9d1;
  border-radius: 10px;
  background: #fff;
  padding: 12px 13px;
  color: var(--ink);
}

textarea.field {
  resize: vertical;
  min-height: 113px;
  line-height: 1.6;
  background: #fff;
}

.field::placeholder {
  color: #8b9d92;
}

.field:focus {
  background: #fff;
  border-color: #105446;
}

.field:disabled {
  opacity: .55;
}

.textmeta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 6px;
}

.textmeta #charCount {
  white-space: nowrap;
}

.examples {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  margin: 12px 0 18px;
}

.example {
  font-size: 12px;
  color: var(--green);
  background: #f4f8ef;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 6px 10px;
}

.example:hover {
  background: #eef7dc;
}

.group {
  margin-top: 16px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: #fff;
  border: 1px solid #d8e2d8;
  padding: 8px 13px;
  border-radius: 999px;
  color: var(--ink);
  font-size: 13px;
  min-height: 38px;
  transition: background .18s, border .18s, transform .18s;
}

.chip:hover {
  border-color: #9fb0a4;
  background: #f6f9f2;
}

.chip[aria-pressed="true"] {
  background: #e6f6c3;
  border-color: #b9e45c;
  color: var(--green);
  font-weight: 650;
}

.chip[aria-pressed="true"]::after {
  content: '✓';
  font-size: 12px;
}

.intent .chip {
  padding: 8px 17px;
}

.rule {
  height: 1px;
  background: var(--line);
  margin: 20px 0;
}

.quickgrid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.quickgrid--care {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.quick {
  background: #fff;
  border: 1px solid var(--line);
  text-align: left;
  padding: 13px 11px;
  border-radius: 12px;
  min-width: 0;
  color: #000;
  transition: background .15s, border .15s, transform .15s;
}

.quick:hover {
  background: #f6f9f2;
  border-color: #9fb0a4;
  transform: translateY(-2px);
}

.quicktop {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--green);
  font-size: 12px;
  font-weight: 700;
}

.quickval {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin-top: 8px;
  color: var(--muted);
  font-size: 13px;
}

.quickval span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chev {
  font-size: 15px;
  color: #8b9d92;
}

.more {
  margin-top: 19px;
  border-top: 1px solid #e5eae5;
}

.more summary {
  list-style: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--green);
  padding: 15px 0;
  font-weight: 650;
}

.more summary::-webkit-details-marker {
  display: none;
}

.more summary .optional {
  margin-left: auto;
  font-weight: 400;
}

.more summary .plus {
  transition: transform .2s;
}

.more[open] .plus {
  transform: rotate(45deg);
}

.morebody {
  padding: 0 0 13px;
  animation: arrive .25s ease both;
}

.morebody .group {
  margin: 13px 0;
}

.morebody textarea {
  min-height: 75px;
}

.consent {
  background: #f4f8ef;
  border-radius: 10px;
  padding: 12px 13px;
  color: var(--muted);
  font-size: 13px;
  margin-top: 13px;
}

.consent a {
  color: var(--green);
  text-decoration: underline;
}

.checkline {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  cursor: pointer;
}

.checkline input {
  accent-color: var(--green);
  margin: 4px 0 0;
  min-width: 17px;
  height: 17px;
}

.notice {
  color: var(--muted);
  font-size: 12px;
  margin: 9px 0;
}

.err {
  color: #a33d2b;
  font-size: 13px;
  margin: 8px 0;
  font-weight: 600;
}

.btn {
  border: 1px solid var(--line);
  background: #fff;
  border-radius: 999px;
  padding: 10px 19px;
  color: var(--green);
  font-weight: 650;
  transition: background .15s, transform .15s, border .15s;
}

.btn:hover {
  background: var(--soft);
  border-color: #c2d1c6;
}

.btn.primary {
  background: var(--green);
  border-color: var(--green);
  color: white;
}

.btn.primary:hover {
  background: #0b3a30;
}

.btn:active {
  transform: scale(.98);
}

.textbtn {
  background: none;
  border: 0;
  color: var(--green);
  text-decoration: underline;
  padding: 3px;
  font-size: 13px;
}

.submitarea {
  margin-top: 7px;
}

.send {
  width: 100%;
  font-size: 16px;
  padding: 15px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.send .icon {
  color: var(--lime);
}

.footnote {
  text-align: center;
  color: #7d8e84;
  font-size: 12px;
  margin: 8px 0 0;
}

.trust {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 26px;
  margin: 23px 0 3px;
  padding: 0;
  color: var(--muted);
  font-size: 12px;
}

.trust span {
  display: flex;
  gap: 7px;
  align-items: center;
}

.trust .icon {
  width: 17px;
  height: 17px;
}

.fade {
  animation: arrive .25s ease both;
}

.banner {
  background: #f4f8ef;
  border-radius: 10px;
  border: 1px solid var(--line);
  padding: 13px;
  margin: 0 0 18px;
  display: flex;
  gap: 10px;
  align-items: center;
  color: var(--green);
}

.modal {
  border: 0;
  padding: 0;
  margin: auto;
  border-radius: 20px;
  width: min(530px, calc(100% - 30px));
  max-height: calc(100dvh - 28px);
  background: #fff;
  color: var(--ink);
  box-shadow: 0 20px 70px #14332940;
  overflow: auto;
}

.modal[open] {
  animation: pop .2s ease both;
}

.modal::backdrop {
  background: rgba(16, 45, 37, .45);
  backdrop-filter: blur(2px);
}

.modalhead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 22px 24px 10px;
}

.modalhead h2 {
  margin: 0;
  font-size: 29px;
  letter-spacing: -.6px;
}

.close {
  border: 0;
  background: var(--soft);
  color: var(--green);
  border-radius: 50%;
  width: 34px;
  height: 34px;
  flex: none;
  flex-shrink: 0;
  padding: 1px 6px;
  font-size: 23px;
  line-height: 1;
}

.modalbody {
  padding: 4px 24px 20px;
}

.modalbody p.hint {
  margin: 12px 0;
}

.sample-preview {
  margin: 16px 0 0;
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--soft);
  color: var(--ink);
  white-space: pre-wrap;
}

.modalbody label:not(.checkline) {
  display: block;
  font-size: 13px;
  font-weight: 650;
  color: var(--green);
  margin: 10px 0 5px;
}

.modalfoot {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding: 14px 24px;
  border-top: 1px solid var(--line);
  background: #fff;
  position: sticky;
  bottom: 0;
}

.modalfoot .primary {
  min-width: 112px;
}

.radios {
  display: grid;
  gap: 8px;
}

.modalbody .radios label {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 9px;
  margin: 0;
  font-weight: 500;
  color: var(--ink);
  cursor: pointer;
}

.radios input {
  accent-color: var(--green);
  margin: 3px 3px 0 5px;
}

.twocol {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.countrow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 0;
  border-bottom: 1px solid var(--line);
}

.counter {
  display: flex;
  align-items: center;
  gap: 12px;
}

.counter button {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  border: 1px solid #c3d2c8;
  color: var(--green);
  background: white;
  padding: 1px 6px;
  font-size: 20px;
}

.counter output {
  min-width: 24px;
  text-align: center;
}

.toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 20px;
  background: #0b3a30;
  color: white;
  border-radius: 999px;
  z-index: 20;
  box-shadow: 0 4px 20px #0002;
  font-size: 13px;
  max-width: calc(100% - 24px);
}

@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(9px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes pop {
  from {
    opacity: 0;
    transform: scale(.97);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (max-width: 650px) {
  .main {
    padding: 25px 12px 105px;
    animation: none;
    transform: none;
  }

  .hero {
    margin-bottom: 19px;
    padding: 0 6px;
  }

  .hero p {
    font-size: 13px;
  }

  .panel {
    padding: 18px 15px 12px;
    border-radius: 15px;
  }

  .quickgrid,
  .quickgrid--care {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quick {
    min-height: 77px;
  }

  .chips {
    gap: 6px;
  }

  .chip {
    padding: 7px 10px;
    min-height: 39px;
    font-size: 12px;
  }

  .examples {
    margin-bottom: 14px;
  }

  .example {
    font-size: 11px;
  }

  .submitarea {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 8;
    background: #fff;
    border-top: 1px solid var(--line);
    padding: 10px 15px max(10px, env(safe-area-inset-bottom));
    box-shadow: 0 -5px 18px #2343310a;
  }

  .submitarea .send {
    padding: 12px;
  }

  .submitarea .footnote {
    font-size: 10px;
    margin-top: 4px;
  }

  .trust {
    gap: 10px;
    margin-top: 17px;
  }

  .trust span {
    font-size: 10px;
  }

  .modal {
    position: fixed;
    inset: auto 0 0;
    margin: 0;
    width: 100%;
    max-width: none;
    border-radius: 19px 19px 0 0;
    max-height: 90dvh;
  }

  .modalhead {
    padding: 20px 17px 8px;
  }

  .modalbody {
    padding: 4px 17px 18px;
  }

  .modalfoot {
    padding: 12px 17px max(12px, env(safe-area-inset-bottom));
  }

  .toast {
    bottom: 100px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wish-pool-page *,
  .wish-pool-page *::before,
  .wish-pool-page *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
</style>
