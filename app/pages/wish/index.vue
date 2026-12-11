<template>
  <main class="wish-pool-page">
    <svg class="icon-library" aria-hidden="true"><symbol id="spark" viewBox="0 0 24 24"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z" /></symbol><symbol id="pin" viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.8" /></symbol><symbol id="calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18" /></symbol><symbol id="users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3" /><path d="M2 20v-2a7 7 0 0 1 14 0v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v1" /></symbol><symbol id="wallet" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="15" rx="3" /><path d="M21 10h-6a3 3 0 0 0 0 6h6m-6-3h.01" /></symbol><symbol id="map" viewBox="0 0 24 24"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15" /></symbol><symbol id="heart" viewBox="0 0 24 24"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z" /><path d="M3 12h5l2-4 3 7 2-3h6" /></symbol><symbol id="person" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></symbol><symbol id="chat" viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4Z" /></symbol><symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" /></symbol></svg>
    <div class="main">
      <div v-if="restored" class="banner" role="status">Your wish details have been restored. Review and click Send My Wish when ready.</div>
      <section class="hero">
        <div class="eyebrow">YOUR WISH · YOUR CHINA</div>
        <h1>You don't need a plan.<br>Just a wish.</h1>
        <p>Tell us what you have in mind. A real local travel designer will help bring it to life.</p>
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

        <section class="group intent">
          <div class="labelrow"><strong>What are you planning?</strong><span class="optional">Choose a type</span></div>
          <div class="chips">
            <button v-for="choice in typeChoices" :key="choice.value" type="button" class="chip" :aria-pressed="draft.wishType === choice.value" @click="setType(choice.value)"><svg class="icon" aria-hidden="true"><use :href="`#${choice.icon}`" /></svg>{{ choice.label }}</button>
          </div>
        </section>

        <section v-if="!isTravel" class="care-block group">
          <div class="consent">
            <label class="checkline"><input v-model="draft.healthConsent" type="checkbox" @change="onHealthConsentChange"><span>I separately consent to the processing of health-related preferences for the purpose of coordinating this request. <button type="button" class="textbtn" @click.stop="showLegal('health')">Read notice</button></span></label>
            <p class="notice">For planned, non-emergency care only. Do not enter symptoms, medical records, diagnoses or detailed medical history.</p>
          </div>
          <div v-if="draft.healthConsent" class="group">
            <div class="labelrow"><strong>What kind of care are you looking for?</strong><span class="optional">Optional</span></div>
            <div class="chips"><button v-for="item in wishOptions.careTypes" :key="item" type="button" class="chip" :aria-pressed="draft.careTypes.includes(item)" @click="toggleCare(item)">{{ item }}</button></div>
          </div>
        </section>

        <div class="rule" />
        <section class="group">
          <div class="labelrow"><strong>A few quick details</strong><span class="optional">All optional</span></div>
          <div class="quickgrid" :class="{ 'quickgrid--care': draft.wishType === 'HEALTH' }">
            <button type="button" class="quick" @click="openQuick('city')"><span class="quicktop"><svg class="icon"><use href="#pin" /></svg>Where to?</span><span class="quickval">{{ citySummary }}<i class="chev">⌄</i></span></button>
            <button type="button" class="quick" @click="openQuick('date')"><span class="quicktop"><svg class="icon"><use href="#calendar" /></svg>When?</span><span class="quickval">{{ timingSummary }}<i class="chev">⌄</i></span></button>
            <button type="button" class="quick" @click="openQuick('pax')"><span class="quicktop"><svg class="icon"><use href="#users" /></svg>{{ draft.wishType === 'HEALTH' ? 'Travel party' : "Who's coming?" }}</span><span class="quickval">{{ travelersSummary }}<i class="chev">⌄</i></span></button>
            <button v-if="draft.wishType !== 'HEALTH'" type="button" class="quick" @click="openQuick('budget')"><span class="quicktop"><svg class="icon"><use href="#wallet" /></svg>Budget</span><span class="quickval">{{ draft.budgetLevel || 'Help me decide' }}<i class="chev">⌄</i></span></button>
          </div>
        </section>

        <section v-if="isTravel" class="group">
          <div class="labelrow"><strong>What do you enjoy?</strong><span class="optional">Optional</span></div>
          <div class="chips"><button v-for="item in wishOptions.interests" :key="item" type="button" class="chip" :aria-pressed="draft.interests.includes(item)" @click="toggleValue('interests', item)">{{ item }}</button></div>
        </section>

        <details class="more" :open="hydrated && draft.moreDetailsOpen" @toggle="setMoreOpen">
          <summary><span class="plus">＋</span> Add more details <span class="optional">Optional</span><span class="chev">⌄</span></summary>
          <div v-if="isTravel" class="group"><strong class="sectionlabel">Travel pace</strong><div class="chips"> <button v-for="item in wishOptions.pace" :key="item" type="button" class="chip" :aria-pressed="draft.travelPace === item" @click="draft.travelPace = toggleWishSingle(draft.travelPace, item)">{{ item }}</button></div></div>
          <div v-if="isTravel" class="group"><strong class="sectionlabel">Who is it for?</strong><div class="chips"><button v-for="item in wishOptions.fit" :key="item" type="button" class="chip" :aria-pressed="draft.travelFit.includes(item)" @click="toggleValue('travelFit', item)">{{ item }}</button></div></div>
          <div v-if="isTravel" class="group"><strong class="sectionlabel">Activity level</strong><div class="chips"><button v-for="item in wishOptions.level" :key="item" type="button" class="chip" :aria-pressed="draft.activityLevel === item" @click="draft.activityLevel = toggleWishSingle(draft.activityLevel, item)">{{ item }}</button></div></div>
          <div v-if="isTravel" class="group"><strong class="sectionlabel">Preferred setting</strong><div class="chips"><button v-for="item in wishOptions.setting" :key="item" type="button" class="chip" :aria-pressed="draft.preferredSetting === item" @click="draft.preferredSetting = toggleWishSingle(draft.preferredSetting, item)">{{ item }}</button></div></div>
          <div class="group"><strong class="sectionlabel">Additional services</strong><div class="chips"><button v-for="item in wishOptions.extras" :key="item" type="button" class="chip" :aria-pressed="draft.extraServices.includes(item)" @click="toggleValue('extraServices', item)">{{ item }}</button></div></div>
          <div class="group"><label class="sectionlabel" for="special">Anything else we should know?</label><textarea id="special" v-model="draft.specialNotes" class="field" maxlength="1000" rows="3" :disabled="careLocked" /><p class="notice">Please do not provide passport details, medical records, or children's personal details here.</p></div>
        </details>

        <div class="consent">
          <label class="checkline"><input v-model="draft.termsAccepted" type="checkbox"><span>I agree to the <a href="/terms" target="_blank" rel="noopener">Terms of Service</a> and acknowledge the <button type="button" class="textbtn" @click="showLegal('privacy')">Privacy Policy</button>.</span></label>
        </div>
        <p v-if="error" class="err" role="alert">{{ error }}</p>
        <div class="submitarea"><button class="btn primary send" type="submit" :disabled="submitting">{{ submitting ? 'Sending your wish…' : 'Send My Wish　→' }}</button><p class="footnote">Free to submit. No payment required. No booking commitment.</p></div>
        <p class="footnote">Your information is handled according to our <button type="button" class="textbtn" @click="showLegal('privacy')">Privacy Policy</button>.</p>
      </form>
      <div class="trust"><span><svg class="icon"><use href="#person" /></svg>Real Local Designers</span><span><svg class="icon"><use href="#heart" /></svg>Made Around You</span><span><svg class="icon"><use href="#chat" /></svg>Personal Support</span></div>
    </div>

    <dialog ref="dialog" class="modal" @click.self="closeDialog" @close="onDialogClose">
      <div class="modalhead"><h2>{{ modalTitle }}</h2><button type="button" class="close" aria-label="Close dialog" @click="closeDialog">×</button></div>
      <div class="modalbody">
        <template v-if="modal === 'legal'">
          <p>{{ legalBody }}</p><a href="/terms" target="_blank" rel="noopener">Read Terms of Service</a>
        </template>
        <template v-else-if="modal === 'city' && modalDraft"><p>Choose one or more cities, or let us help you decide.</p><div class="chips"><button v-for="item in wishOptions.cities" :key="item" type="button" class="chip" :aria-pressed="modalDraft.cities.includes(item)" @click="toggleModalValue('cities', item)">{{ item }}</button><button type="button" class="chip" :aria-pressed="!modalDraft.cities.length && !modalDraft.otherCity" @click="modalDraft.cities = []; modalDraft.otherCity = ''">I'm open to suggestions</button></div><label>Other city (optional)<input v-model="modalDraft.otherCity" class="field" maxlength="100" placeholder="Type a city"></label></template>
        <template v-else-if="modal === 'date' && modalDraft"><p>Exact dates are not required.</p><div class="chips"><button v-for="(label, mode) in dateModes" :key="mode" type="button" class="chip" :aria-pressed="modalDraft.dateMode === mode" @click="modalDraft.dateMode = mode; modalError = ''">{{ label }}</button></div><div v-if="modalDraft.dateMode === 'EXACT'" class="twocol"><label>Start date<input v-model="modalDraft.startDate" type="date" class="field" :min="today"></label><label>End date<input v-model="modalDraft.endDate" type="date" class="field" :min="modalDraft.startDate || today"></label></div><template v-else-if="modalDraft.dateMode === 'FLEXIBLE'"><label>Preferred month (optional)<input v-model="modalDraft.preferredMonth" type="month" class="field" :min="today.slice(0, 7)"></label><label>Estimated duration (optional)<select v-model="modalDraft.durationCode" class="field"><option value="">Not decided</option><option v-for="item in wishOptions.duration" :key="item">{{ item }}</option></select></label></template><p v-if="modalError" class="err" role="alert">{{ modalError }}</p></template>
        <template v-else-if="modal === 'pax' && modalDraft">
          <p class="pax-intro">Initial travel party only. No names or passport information needed.</p>
          <div class="pax-rows">
            <div v-for="item in [{ key: 'paxAdults', label: 'Adults', sub: 'Adult travelers', min: 1, max: 50 }, { key: 'paxChildren', label: 'Children', sub: 'Traveling with children', min: 0, max: 50 }]" :key="item.key" class="countrow">
              <div class="countcopy"><strong>{{ item.label }}</strong><p>{{ item.sub }}</p></div>
              <div class="counter"><button type="button" :aria-label="`Remove ${item.label}`" :disabled="modalDraft.paxUnknown || Number(modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0)) <= item.min" @click="modalDraft[item.key] = Number(modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0)) - 1">−</button><output>{{ modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0) }}</output><button type="button" :aria-label="`Add ${item.label}`" :disabled="modalDraft.paxUnknown || Number(modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0)) >= item.max" @click="modalDraft[item.key] = Number(modalDraft[item.key] ?? (item.key === 'paxAdults' ? 2 : 0)) + 1">+</button></div>
            </div>
          </div>
          <label class="checkline pax-unknown"><input v-model="modalDraft.paxUnknown" type="checkbox" @change="setPartyUnknown(modalDraft)"><span>I'm not sure yet</span></label>
          <p v-if="modalError" class="err" role="alert">{{ modalError }}</p>
        </template>
        <template v-else-if="modal === 'budget' && modalDraft">
          <p class="budget-intro">USD per person, for your overall trip in China, excluding international flights and medical expenses. These are preference ranges, not quotes.</p>
          <div class="radios"><label v-for="item in wishOptions.budget" :key="item" class="budget-option"><input v-model="modalDraft.budgetLevel" type="radio" name="wish-budget" :value="item"><span>{{ item }}</span></label></div>
        </template>
        <template v-else-if="modal === 'sample'"><p>Replace your current text with this editable example?</p></template>
      </div>
      <div class="modalfoot"><button type="button" class="btn" @click="closeDialog">{{ modal === 'legal' ? 'Close' : 'Cancel' }}</button><button v-if="modal !== 'legal'" type="button" class="btn primary" @click="confirmDialog">{{ modal === 'sample' ? 'Replace' : 'Done' }}</button></div>
    </dialog>
    <div v-if="toast" class="toast" role="status">{{ toast }}</div>
  </main>
  <EncounterHomeFooter />
</template>

<script setup lang="ts">
import { clearWishHealthData, cleanWishType, cloneWishDraft, commitWishModalDraft, createWishDraft, localToday, restoreWishDraft, serializeWishDraft, toggleWishSingle, validateWish, wishOptions, wishSubmission, wishTimingLabel, wishTravelersLabel, type WishDraft, type WishType } from '~/utils/wishPoolOptions'

useNoIndex()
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
useLvyvSeo({ title: 'The Wish Pool - LVYV Travel', description: 'Tell us what you have in mind. A real local travel designer will help bring it to life.', path: '/wish' })
</script>

<style scoped>
.wish-pool-page{--green:#105446;--lime:#cff380;--ink:#16332a;--bg:#f8f8f8;--muted:#54685c;--line:#e2e9e0;--soft:#eef3ec;box-sizing:border-box;background:var(--bg);color:var(--ink);font:15px/1.55 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:78px 0 12px}
.wish-pool-page *{box-sizing:border-box}.main{max-width:870px;margin:0 auto;padding:36px 24px 22px;animation:arrive .45s ease both}.hero{text-align:center;margin:0 0 24px}.eyebrow{font-size:11px;font-weight:700;color:var(--green);letter-spacing:2.2px;display:flex;justify-content:center;align-items:center;gap:8px}.eyebrow:before{content:"";height:8px;width:8px;background:var(--lime);border-radius:50%;border:1px solid #89b350}.hero h1,.modal h2{font-family:Didot,"Bodoni Moda","Playfair Display",Georgia,serif;color:var(--green);font-weight:400;line-height:1.13;letter-spacing:-1px}.hero h1{font-size:56px;margin:10px 0 12px}.hero p{color:var(--muted);font-size:15px;margin:0 auto;max-width:570px}.panel{background:#fff;border:1px solid #e0e6df;border-radius:20px;box-shadow:0 10px 35px rgba(30,64,46,.055);padding:26px 30px 22px}.labelrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}.labelrow strong,.sectionlabel{font-size:14px;color:var(--green);font-weight:700}.optional,.hint{font-size:12px;color:var(--muted)}.labelleft{display:flex;align-items:center;gap:10px}.roundicon{display:grid;place-items:center;background:var(--green);color:var(--lime);width:32px;height:32px;border-radius:50%;flex:none}.field{display:block;width:100%;border:1px solid #cfdcd1;border-radius:10px;background:#fff;padding:12px 13px;color:var(--ink);font:inherit}.field:focus{outline:3px solid #6a9e53;outline-offset:2px;border-color:#709780}textarea.field{resize:vertical;min-height:113px;line-height:1.6}.field:disabled{opacity:.55}.field::placeholder{color:#839087}.textmeta{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px}.examples{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:12px 0 18px}.example{font-size:12px;color:#446a56;background:#f2f6f1;border:1px solid #dfe9db;border-radius:999px;padding:6px 10px;cursor:pointer}.example:hover{background:#e7f1da}.group{margin-top:16px}.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:#fff;border:1px solid #cddacf;padding:8px 13px;border-radius:999px;color:#345a49;font:13px Inter,sans-serif;min-height:38px;transition:background .18s,border .18s;cursor:pointer}.chip:hover{border-color:#82a775;background:#f3f8ed}.chip[aria-pressed=true]{background:#e4f4cf;border-color:#83ad62;color:#154d36;font-weight:650}.chip[aria-pressed=true]:after{content:'✓';font-size:12px}.intent .chip{padding:8px 17px}.rule{height:1px;background:#e5eae5;margin:20px 0}.quickgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.quickgrid--care{grid-template-columns:repeat(3,minmax(0,1fr))}.quick{position:relative;display:flex;min-width:0;min-height:85px;flex-direction:column;align-items:flex-start;justify-content:center;gap:5px;padding:12px 30px 12px 13px;border:1px solid #dce5dc;border-radius:11px;background:#fbfcfa;color:var(--green);text-align:left;cursor:pointer}.quick span:first-child{font-size:12px;color:var(--muted)}.quick b{font-size:13px;overflow-wrap:anywhere}.quick .chev{position:absolute;right:12px;top:50%;transform:translateY(-50%)}.more{margin-top:19px;border-top:1px solid #e5eae5}.more summary{padding:15px 2px;color:var(--green);font-size:14px;font-weight:700;cursor:pointer}.more .group{padding:0 2px}.checkline{display:flex;align-items:flex-start;gap:9px;color:#344b40;font-size:13px;line-height:1.55}.checkline input{margin:4px 0 0;accent-color:var(--green)}.checkline a{color:var(--green)}.consent{margin-top:20px;padding-top:16px;border-top:1px solid #e5eae5}.textbtn{padding:0;border:0;background:none;color:var(--green);text-decoration:underline;font:inherit;cursor:pointer}.notice,.footnote{font-size:12px;color:var(--muted)}.notice{margin:9px 0}.submitarea{text-align:center;margin-top:18px}.btn{border:1px solid var(--line);border-radius:999px;padding:10px 19px;background:white;color:var(--green);font:650 14px Inter,sans-serif;cursor:pointer}.btn.primary{background:var(--green);border-color:var(--green);color:#fff}.send{min-width:220px}.footnote{text-align:center;margin:9px 0}.trust{display:flex;justify-content:center;gap:30px;padding:21px 5px 5px;color:#446a56;font-size:13px}.banner{margin:0 0 18px;padding:11px 15px;border:1px solid #cddfc6;border-radius:9px;background:#f5faeb;color:var(--green);font-size:13px}.err{margin:16px 0 0;padding:10px 13px;border:1px solid #e8b9ae;border-radius:8px;background:#fff5f2;color:#9b3627}.care-block{padding:15px;border:1px solid #e0e6df;border-radius:12px;background:#fbfcfa}.quickgrid--care .quick{min-height:85px}.modal{width:min(560px,calc(100vw - 32px));max-height:85vh;padding:0;border:1px solid #dce4dd;border-radius:14px;background:#fff;color:var(--ink);box-shadow:0 20px 80px #102e2340}.modal::backdrop{background:#10251d88}.modalhead,.modalfoot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1px solid #e5eae5}.modalhead h2{margin:0;font-size:24px}.modalfoot{justify-content:flex-end;border-top:1px solid #e5eae5;border-bottom:0}.modalbody{padding:20px;display:grid;gap:14px}.modalbody label{display:grid;gap:7px;font-size:13px;color:var(--green)}.close{border:0;background:none;color:var(--green);font-size:25px;cursor:pointer}.twocol{display:grid;grid-template-columns:1fr 1fr;gap:12px}.toast{position:fixed;z-index:1200;left:50%;bottom:24px;transform:translateX(-50%);border-radius:8px;padding:11px 17px;background:var(--green);color:#fff;font-size:13px}@keyframes arrive{from{opacity:.6;transform:translateY(5px)}to{opacity:1;transform:none}}@media(max-width:680px){.main{padding:28px 16px 18px}.hero h1{font-size:42px}.panel{padding:21px 18px}.quickgrid,.quickgrid--care{grid-template-columns:repeat(2,minmax(0,1fr))}.trust{gap:12px;flex-wrap:wrap;font-size:11px}.textmeta{align-items:flex-start}.twocol{grid-template-columns:1fr}}
.wish-pool-page .icon-library{position:absolute;width:0;height:0;overflow:hidden}.wish-pool-page .icon{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:none}.wish-pool-page .roundicon .icon{width:18px;height:18px}.wish-pool-page .hero h1{font-family:"Didot","Bodoni Moda","Playfair Display",Georgia,serif;font-weight:700;letter-spacing:-.018em;color:var(--ink)}.wish-pool-page .quick{min-height:79px;padding:13px 11px;border-radius:12px;background:#fff;gap:0}.wish-pool-page .quicktop{display:flex;align-items:center;gap:7px;color:var(--green);font-size:12px;font-weight:700}.wish-pool-page .quicktop .icon{width:18px;height:18px}.wish-pool-page .quickval{display:flex;align-items:center;justify-content:space-between;gap:4px;width:100%;margin-top:8px;color:var(--muted);font-size:13px;font-weight:400}.wish-pool-page .quickval .chev{font-style:normal;color:#8b9d92}.wish-pool-page .intent .chip .icon{width:18px;height:18px}.wish-pool-page .more summary{list-style:none;display:flex;align-items:center;gap:8px;padding:15px 0;color:var(--green);font-weight:650}.wish-pool-page .more summary::-webkit-details-marker{display:none}.wish-pool-page .more summary .optional{margin-left:auto;font-weight:400}.wish-pool-page .more summary .plus{transition:transform .2s}.wish-pool-page .more[open] summary .plus{transform:rotate(45deg)}.wish-pool-page .more summary .chev{color:#8b9d92}.wish-pool-page .consent{background:#f4f8ef;border:0;border-radius:10px;padding:12px 13px;color:var(--muted);font-size:13px;margin-top:13px}.wish-pool-page .consent .notice{margin:9px 0 0}.wish-pool-page .care-block{padding:0;border:0;background:transparent}.wish-pool-page .care-block>.consent{margin:0}.wish-pool-page .textbtn,.wish-pool-page .consent a{color:var(--green);text-decoration:underline}.wish-pool-page .textmeta #charCount{white-space:nowrap;flex-shrink:0}.wish-pool-page .send{width:100%;min-width:0;font-size:16px;padding:15px 20px;display:flex;align-items:center;justify-content:center;gap:14px}.wish-pool-page .send .icon{color:var(--lime)}.wish-pool-page .trust{display:flex;justify-content:center;flex-wrap:wrap;gap:26px;margin:23px 0 3px;color:#446854;font-size:12px}.wish-pool-page .trust span{display:flex;align-items:center;gap:7px}.wish-pool-page .trust .icon{width:17px;height:17px}.wish-pool-page .modal{position:fixed;inset:0;margin:auto;width:min(530px,calc(100% - 30px));max-height:calc(100dvh - 28px);border:0;border-radius:20px;overflow:auto;box-shadow:0 20px 70px #14332940}.wish-pool-page .modalhead{padding:22px 24px 10px;border:0}.wish-pool-page .modalbody{padding:4px 24px 20px}.wish-pool-page .modalfoot{position:sticky;bottom:0;justify-content:flex-end;gap:10px;padding:14px 24px;border-top:1px solid var(--line);background:#fff}.wish-pool-page .modalfoot .primary{min-width:112px}.wish-pool-page .close{width:34px;height:34px;border-radius:50%;background:var(--soft);color:var(--green);border:0;font-size:23px}.wish-pool-page .modal::backdrop{background:rgba(16,45,37,.45);backdrop-filter:blur(2px)}@media(max-width:650px){.wish-pool-page .quickgrid,.wish-pool-page .quickgrid--care{grid-template-columns:repeat(2,minmax(0,1fr))}.wish-pool-page .quick{min-height:77px}.wish-pool-page .modal{inset:auto 0 0;margin:0;width:100%;max-width:none;border-radius:19px 19px 0 0;max-height:90dvh}.wish-pool-page .modalhead{padding:20px 17px 8px}.wish-pool-page .modalbody{padding:4px 17px 18px}.wish-pool-page .modalfoot{padding:12px 17px max(12px,env(safe-area-inset-bottom))}.wish-pool-page .submitarea .send{padding:12px}}
</style>

<style scoped>
.wish-pool-page .quickval .chev{position:static;transform:none;font-style:normal;color:#8b9d92}
.wish-pool-page .modal{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d1d1d}
.wish-pool-page .modal button,.wish-pool-page .modal input,.wish-pool-page .modal textarea,.wish-pool-page .modal select,.wish-pool-page .modal label,.wish-pool-page .modal a,.wish-pool-page .modal p,.wish-pool-page .modal span,.wish-pool-page .modal output,.wish-pool-page .modal strong{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:0;text-transform:none}
.wish-pool-page .modalhead h2{font-family:Didot,"Bodoni MT",Georgia,serif;color:#16332a;font-size:29px;font-weight:700;line-height:1.13;letter-spacing:-.6px}
.wish-pool-page .close{width:34px;height:34px;min-width:34px;flex:0 0 34px;aspect-ratio:1;border-radius:50%;background:var(--soft);color:var(--green);border:0;font-size:23px;line-height:1;outline:none}
.wish-pool-page .close:focus-visible{outline:3px solid #6a9e53;outline-offset:3px}
.wish-pool-page .modalbody p.pax-intro,.wish-pool-page .modalbody p.budget-intro{margin:12px 0;color:#54685c;font-size:12px;line-height:1.55}
.wish-pool-page .pax-unknown{display:flex;align-items:center;gap:9px;margin:0;color:#345a49;font-size:13px}
.wish-pool-page .pax-unknown input{accent-color:#105446}
.wish-pool-page .pax-rows{display:grid;gap:0}
.wish-pool-page .countrow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 0;border-bottom:1px solid #dce4dd}
.wish-pool-page .countcopy strong{display:block;color:#105446;font-size:14px;font-weight:700}
.wish-pool-page .countcopy p{margin:12px 0;color:#54685c;font-size:12px;line-height:1.55}
.wish-pool-page .counter{display:flex;align-items:center;gap:12px}
.wish-pool-page .counter button{width:35px;height:35px;padding:0;border:1px solid #b8cdbd;border-radius:50%;background:#fff;color:#105446;font-size:20px;line-height:1}
@media(max-width:650px){.wish-pool-page .counter button{border-color:#c3d2c8}}
.wish-pool-page .counter button:disabled{opacity:.4;cursor:not-allowed}
.wish-pool-page .counter output{min-width:24px;text-align:center;color:#1d1d1d;font-size:15px;font-weight:400}
.wish-pool-page .budget-intro{margin-bottom:4px!important}
.wish-pool-page .modalfoot .btn{font-size:15px;line-height:normal}
.wish-pool-page .radios{display:grid;gap:8px}
.wish-pool-page .budget-option{display:flex;align-items:center;gap:9px;padding:10px;border:1px solid #cddacf;border-radius:10px;color:#16332a;font-size:13px;font-weight:500;line-height:1.55;cursor:pointer}
.wish-pool-page .budget-option:has(input:checked){border-color:var(--line);background:#fff;color:var(--ink);font-weight:500}
.wish-pool-page .budget-option input{margin:0;accent-color:#105446}
@media(max-width:650px){.wish-pool-page .main{padding-bottom:105px}.wish-pool-page .submitarea{position:fixed;bottom:0;left:0;right:0;z-index:8;margin:0;padding:10px 15px max(10px,env(safe-area-inset-bottom));border-top:1px solid var(--line);background:#fff;box-shadow:0 -5px 18px #2343310a}.wish-pool-page .submitarea .send{padding:12px}.wish-pool-page .submitarea .footnote{font-size:10px;margin:4px 0 0}}
</style>
