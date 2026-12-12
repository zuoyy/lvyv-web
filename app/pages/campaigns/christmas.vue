<template>
  <main class="christmas-page" :style="{ '--navh': `${navHeight}px`, '--hero-navh': `${heroNavHeight}px` }">
    <section class="xm-hero" id="top">
      <svg class="xm-hero-bg" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#d8b04c" stroke-width="1.4"><line x1="180" y1="0" x2="180" y2="120"/><line x1="620" y1="0" x2="620" y2="78"/><line x1="980" y1="0" x2="980" y2="130"/><line x1="1300" y1="0" x2="1300" y2="64"/></g><g><circle cx="180" cy="132" r="15" fill="#c9a34a"/><circle cx="620" cy="90" r="12" fill="#e8c15c"/><circle cx="980" cy="142" r="16" fill="#c9a34a"/><circle cx="1300" cy="76" r="11" fill="#b9e45c"/><path d="M180 117l5 10 11 1-8 7 2 11-10-5-10 5 2-11-8-7 11-1z" fill="#e8c15c"/><path d="M980 126l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#f4d98a"/></g><path d="M0 620Q240 560 520 620T1000 600T1440 620V760H0Z" fill="#0b3a30"/><path d="M0 672Q360 632 720 676T1440 660V760H0Z" fill="#082a23"/><g fill="#fff" opacity=".5"><circle cx="120" cy="240" r="1.6"/><circle cx="340" cy="180" r="1.2"/><circle cx="560" cy="270" r="1.5"/><circle cx="760" cy="150" r="1.3"/><circle cx="930" cy="230" r="1.7"/><circle cx="1120" cy="190" r="1.2"/><circle cx="1330" cy="250" r="1.5"/><circle cx="250" cy="360" r="1.2"/><circle cx="700" cy="340" r="1.4"/><circle cx="1040" cy="320" r="1.2"/><circle cx="1380" cy="350" r="1.6"/></g><g transform="translate(30 692)"><rect y="10" width="58" height="58" fill="#b3402f"/><rect x="24" y="4" width="12" height="72" fill="#f4d98a"/><rect y="33" width="58" height="12" fill="#f4d98a"/><rect x="70" y="34" width="42" height="42" fill="#125d4d"/><rect x="85" y="28" width="10" height="56" fill="#c9a34a"/><rect x="64" y="50" width="54" height="10" fill="#c9a34a"/></g></svg>
      <div class="xm-snow" aria-hidden="true"><i v-for="i in 10" :key="i" /></div>
      <div class="container"><div class="xm-hero-in">
        <span class="xm-kicker"><span class="dot"/>Christmas · 2027 presale</span>
        <h1>This Christmas,<br><em>book your</em> <span class="xm-title-accent"><em class="yr">2027</em><em>China</em><svg class="xm-title-tree" viewBox="0 0 40 44" aria-hidden="true"><path d="M20 3L28 15 20 11 12 15z" fill="#cff380"/><path d="M20 13L30 27 20 22 10 27z" fill="#b9e45c"/><path d="M20 24L32 40 20 34 8 40z" fill="#9fcf4b"/><rect x="18" y="40" width="4" height="4" fill="#8a5a2b"/><circle cx="20" cy="4" r="2.2" fill="#f4d98a"/></svg><em>trip.</em></span></h1>
        <p class="xm-hand">One Christmas, one trip in 2027.</p>
        <p class="xm-lead">For <b>$69</b>, lock in a China trip bundle worth <b>$171</b> — a SIM card that works on landing, one airport transfer, a route planned by a person, and a travel concierge.</p>
        <div class="xm-acts"><a class="btn btn-fill" href="#claim" @click.prevent="scrollTo('claim')">Get the bundle · $69 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="btn btn-ghost" href="#gift" @click.prevent="scrollTo('gift')">What's inside</a></div>
        <ul class="xm-facts"><li><b>One order</b><span>4 usable benefits</span></li><li><b>$171</b><span>of value</span></li><li><b>$69</b><span>one-time payment</span></li></ul>
      </div></div>
      <aside class="xm-gift"><div class="xm-gb-top"><span>Gift box · 4 benefits</span><span>Christmas only</span></div><div class="xm-gb-body"><div class="xm-gb-price"><b>$69</b><s>$171</s><em>save $102</em></div><ul class="xm-gb-list"><li><span>China travel SIM card</span><b>$21</b></li><li><span>Airport transfer</span><b>$70</b></li><li><span>Route plan by a person</span><b>$20</b></li><li><span>Travel concierge</span><b>$60</b></li></ul><div class="xm-gb-foot">Each one usable on its own</div></div></aside>
      <svg class="xm-tree" viewBox="0 0 170 260" aria-hidden="true"><path d="M85 8L28 85h34L12 148h45L0 210h170l-57-62h45L108 85h34z" fill="#105446"/><path d="M74 205h22v48H74z" fill="#8a5a2b"/><circle cx="85" cy="35" r="7" fill="#cff380"/><circle cx="50" cy="104" r="6" fill="#f4d98a"/><circle cx="119" cy="160" r="6" fill="#b3402f"/></svg>
    </section>
    <nav class="xm-jump" ref="jump" aria-label="On this page"><div class="x-wrap xm-jump-in"><a v-for="item in sections" :key="item.id" :href="`#${item.id}`" :class="{ on: activeSection === item.id }" @click.prevent="scrollTo(item.id)">{{ item.label }}</a></div></nav>
    <section class="xm-sec" id="gift"><div class="x-wrap"><div class="xm-head"><span class="xm-eyebrow">What's in the bundle</span><h2>Four things,<br><em>each usable on its own.</em></h2><p>$171 bought separately. $69 in one Christmas bundle order. Each of the four benefits can be booked or redeemed on its own.</p></div>
      <div class="xm-gift-grid"><article v-for="(benefit, i) in benefits" :key="benefit.title" class="xm-gcard"><div class="xm-gcard-top"><div class="xm-gicon" aria-hidden="true">
        <svg v-if="i === 0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="6" y="9" width="12" height="9" rx="1.5"/><path d="M9 9V7a3 3 0 0 1 6 0v2M6 13h12M9.5 15.5h5"/></svg>
        <svg v-else-if="i === 1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 16l4.5-6 3.5 4 3-3.5L20 16H4z"/><path d="M3 17h18M5 17l1 3h12l1-3"/></svg>
        <svg v-else-if="i === 2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 20V9l7-5 7 5v11"/><path d="M9 20v-6h6v6"/></svg>
      </div><span class="xm-gval">Value {{ benefit.value }}</span></div><span class="xm-gnum">0{{ i + 1 }}</span><h3>{{ benefit.title }}</h3><p>{{ benefit.description }}</p><div class="note">{{ benefit.note }}</div></article></div>
      <div class="xm-band"><span class="lb">Bought separately</span><div class="nums"><span class="old">$171</span><span class="arr">→</span><span class="new">$69</span></div><span class="save">Save $102</span></div><p class="xm-band-note">One <b>$69 bundle order</b> includes four benefits. Use each separately — no need to book them together or all at once.</p>
    </div></section>
    <section class="xm-sec xm-sec--cream" id="perks"><div class="x-wrap">
      <div class="xm-head xm-perks"><span class="xm-eyebrow">On the house</span><h2>Two more things,<br><em>on the house.</em></h2><div class="xm-perks-tags"><span class="xm-perks-pill">No extra charge</span><span class="xm-perks-sub">Included on top of the $69 — not counted in the $171 above.</span></div></div>
      <div class="xm-perks-grid">
        <article class="xm-perk-card"><span class="gift-tag">gift 01</span><h3>500 points, credited straight to your account</h3><p class="desc">1 point takes $0.01 off. Every LVYV service counts — flights, hotels, private charters, local guides, SIM cards, health and medical experiences, custom routes and more. Each booking can knock that little bit off the price.</p><p class="foot">Not tied to one product or one route — <b>usable across the whole site</b>. Credited the moment your order is placed, deducted automatically at your next checkout.</p></article>
        <article class="xm-perk-card"><span class="gift-tag">gift 02</span><h3>China Arrival Guide: one read the night before you fly</h3><p class="desc">Three things in one file, <b>delivered to your account the moment your order is placed</b>: a <b>practical Chinese handbook</b> (asking directions, ordering, haggling, seeing a doctor — enough to get by), an <b>arrival checklist</b> (what to do first after landing, what to prepare beforehand), and <b>city picks</b> (not a ranking — the places we go ourselves).</p></article>
      </div>
      <div class="xm-perks-band">In one line: our services get things done — <b>these two keep you calm.</b></div>
    </div></section>
    <section class="xm-sec xm-sec--forest-texture" id="who"><div class="x-wrap"><div class="xm-head"><span class="xm-eyebrow">Who LVYV is</span><h2>A China-based custom travel company.<br><em>One thing only: foreigners coming to China.</em></h2><p>We don't sell attraction tickets, and we don't wholesale itineraries. From the data, payments and pickup waiting the moment you land, to a craft class, a traditional treatment, a meal eaten with locals, to a multi-day, multi-city route — we turn what a foreign visitor actually runs into in China into services that are bookable one by one, or threaded into a single journey. What we sell isn't an itinerary — it's certainty.</p></div>
      <div class="xm-mrow"><article class="xm-mitem"><span class="cnt">Individual services</span><h3>Buy one at a time — no bundles</h3><p class="sub">Three categories, each item priced and bookable alone.</p><ul class="xm-mlist"><li><b>Health &amp; Care</b><span>Dental · optometry · check-up · TCM and moxibustion</span></li><li><b>Local Experience</b><span>Gongfu tea · dumplings · tai chi · calligraphy</span></li><li><b>Travel Services</b><span>SIM card · pickup · charter · flights · guide</span></li></ul></article><article class="xm-mitem"><span class="cnt">Custom routes</span><h3>Designed from scratch around your days</h3><p class="sub">From one craft or one cuisine to a full multi-city journey.</p><ul class="xm-mlist"><li><b>City route</b><span>Beijing, Xi'an, Chengdu, Shanghai and Sanya — tell us your dates</span></li><li><b>Experience route</b><span>Built around one craft, one cuisine or one stretch of history</span></li></ul></article></div><div class="xm-wish-note"><p>Neither fits? Tell us the wish and a real person starts from a blank page.</p><NuxtLink class="link-arrow" to="/wish">Make a wish →</NuxtLink></div>
    </div></section>
    <section class="xm-sec" id="steps"><div class="x-wrap"><div class="xm-head"><span class="xm-eyebrow">How to get it</span><h2>Four steps,<br><em>and the bundle is yours.</em></h2></div><div class="xm-steps"><article v-for="step in steps" :key="step.n" class="xm-step"><span class="n">{{ step.n }}</span><b>{{ step.title }}</b><span>{{ step.copy }}</span></article></div></div></section>
    <section class="xm-sec xm-sec--cream" id="claim"><div class="x-wrap"><div class="xm-claim-head"><span class="xm-eyebrow">Claim the bundle</span><h2>One bundle order,<br><em>four usable benefits.</em></h2></div><div class="xm-box">
      <div class="xm-tabs"><span :class="{ on: step === 1 }">1 · Sign up</span><span :class="{ on: step === 2 }">2 · Pay</span></div>
      <div v-if="step === 1"><div class="xm-price-line"><div class="p">{{ usd(price) }} <small>/ bundle</small></div><div class="tag">4 benefits · $171 of value<br>bought separately</div></div>
        <button type="button" class="xm-google" :disabled="busy" @click="auth.googleLogin('/campaigns/christmas#claim')"><span class="g">G</span> Continue with Google</button><div class="xm-or">{{ loginMode ? 'or log in with email' : 'or register with email' }}</div>
        <form v-if="!loginMode" @submit.prevent="register"><div class="xm-field"><label for="christmas-email">Email address</label><input id="christmas-email" v-model.trim="form.email" type="email" autocomplete="email" placeholder="you@example.com" required></div><div class="xm-field"><label for="christmas-code">Email code</label><div class="xm-code-row"><input id="christmas-code" v-model="form.code" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit code" maxlength="6" required><button type="button" :disabled="busy || cooldown > 0" @click="requestCode">{{ cooldown ? `00:${String(cooldown).padStart(2,'0')}` : 'Get code' }}</button></div></div><div class="xm-field"><label for="christmas-password">Password</label><input id="christmas-password" v-model="form.password" type="password" autocomplete="new-password" placeholder="Create a password" minlength="8" maxlength="32" required></div><div class="xm-field"><label for="christmas-confirm">Confirm password</label><input id="christmas-confirm" v-model="form.confirmPassword" type="password" autocomplete="new-password" placeholder="Re-enter your password" minlength="8" maxlength="32" required></div><button class="btn xm-cta" type="submit" :disabled="busy">{{ busy ? 'Creating account…' : `Next: pay ${usd(price)}` }}</button></form>
        <form v-else class="xm-login-form" @submit.prevent="login"><div class="xm-field"><label for="existing-email">Email address</label><input id="existing-email" v-model.trim="loginForm.email" type="email" autocomplete="username" placeholder="you@example.com" required></div><div class="xm-field"><label for="existing-password">Password</label><input id="existing-password" v-model="loginForm.password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div><button class="btn xm-cta" type="submit" :disabled="busy">{{ busy ? 'Signing in…' : 'Log in to continue' }}</button></form>
        <p v-if="message" class="xm-error" role="alert">{{ message }}</p>
        <p class="xm-fine">Secure checkout · No subscription · One-time payment</p><p class="xm-switch">{{ loginMode ? 'New here?' : 'Already have an account?' }} <button type="button" @click="loginMode = !loginMode; message = ''">{{ loginMode ? 'Sign up' : 'Log in' }}</button></p>
      </div>
      <div v-else-if="step === 2"><div v-if="auth.token.value && auth.member.value" class="xm-account"><span>Signed in as <b>{{ auth.member.value.email }}</b></span><button type="button" @click="switchAccount">Switch account</button></div><div class="xm-price-line"><div class="p">{{ usd(price) }} <small>/ bundle</small></div><div class="tag">4 benefits<br>One bundle order</div></div><div class="xm-summary"><div v-for="benefit in benefits" :key="benefit.title"><span>{{ benefit.title }}</span><span class="ok">Included</span></div><div class="total"><span>Total · worth $171 separately</span><b>{{ usd(price) }}</b></div></div>
        <form class="xm-billing" @submit.prevent="placeOrder"><h3>Billing details</h3><div class="xm-form-grid">
          <div class="xm-field"><label for="billing-first-name">First name</label><input id="billing-first-name" v-model.trim="billing.firstName" required autocomplete="given-name"></div>
          <div class="xm-field"><label for="billing-last-name">Last name</label><input id="billing-last-name" v-model.trim="billing.lastName" required autocomplete="family-name"></div>
          <div class="xm-field"><label for="billing-email">Email</label><input id="billing-email" v-model.trim="billing.email" type="email" required autocomplete="email"></div>
          <div class="xm-field"><label for="billing-phone">Phone</label><input id="billing-phone" v-model.trim="billing.phone" type="tel" required autocomplete="tel"></div>
          <div class="xm-field"><label for="billing-country">Country</label><select id="billing-country" v-model="billing.country" required autocomplete="country"><option value="">Select country</option><option v-for="country in countries" :key="country[1]" :value="country[1]">{{ country[0] }}</option></select></div>
          <div class="xm-field"><label for="billing-state">State / province</label><select v-if="stateOptions.length" id="billing-state" v-model="billing.state" required autocomplete="address-level1"><option value="">Select region</option><option v-for="region in stateOptions" :key="region.code" :value="region.code">{{ region.name }}</option></select><input v-else id="billing-state" v-model.trim="billing.state" autocomplete="address-level1" required maxlength="6" pattern="[A-Za-z0-9]{1,6}" placeholder="Region code"></div>
        </div>
          <p v-if="!catalogReady" class="xm-error" role="alert">{{ catalogMessage }}</p><p v-if="message" class="xm-error" role="alert">{{ message }}</p><button class="btn xm-cta" type="submit" :disabled="busy || !catalogReady">{{ busy ? 'Preparing secure checkout…' : `Pay ${usd(price)} · checkout now` }}</button></form><button v-if="!auth.token.value" type="button" class="xm-back" @click="step = 1">← Back</button>
      </div>
      <div v-else class="xm-success" id="claimDone"><div class="tick">✓</div><h3>Your bundle order is confirmed</h3><p>Your {{ usd(verifiedOrder?.totalAmount || price) }} payment is confirmed. The four benefits are included in one bundle order and can each be redeemed on their own.</p><NuxtLink class="btn xm-cta" to="/orders">View my orders</NuxtLink></div>
    </div></div></section>
    <section class="xm-sec xm-sec--forest xm-end"><div class="x-wrap"><span class="xm-eyebrow">Not ready yet?</span><h2>Take a look at what<br><em>we do in China first.</em></h2><p>No rush. Browse the services and the cities — and when a trip takes shape, the bundle will still be here.</p><div class="xm-end-acts"><NuxtLink class="btn btn-fill" to="/cities">See our services</NuxtLink><NuxtLink class="btn btn-ghost" to="/wish">Make a wish</NuxtLink></div></div></section>
  </main>
</template>

<script setup lang="ts">
import '~/assets/css/christmas.css'
import { allCountries } from 'country-region-data'
import { randomRegistrationAvatar } from '~/utils/avatars'
import { CHRISTMAS_FALLBACK_PRICE, CHRISTMAS_PRODUCT_CODE, CHRISTMAS_SKU_CODE, christmasInitialStep, christmasOrderPayload, christmasStateOptions, normalizeChristmasMemberRegion, selectChristmasSku, submitChristmasCheckout, verifyChristmasReturn } from '~/utils/christmas'
import type { CatalogDetail } from '~/composables/useCommerce'
import type { StoreOrder } from '~/composables/useCommerce'
import { absoluteUrl, useLvyvSeo, webPageJsonLd } from '~/composables/useSeo'
import { detectMemberTimeZone } from '~/composables/useMemberTimeZone'

const PRODUCT = CHRISTMAS_PRODUCT_CODE
const SKU = CHRISTMAS_SKU_CODE
const route = useRoute()
const auth = useMemberAuth()
const commerce = useCommerce()
const catalog = ref<CatalogDetail>()
const busy = ref(false)
const step = ref<1 | 2 | 3>(1)
const loginMode = ref(false)
const message = ref('')
const cooldown = ref(0)
const verifiedOrder = ref<StoreOrder>()
const quotedAmount = ref<number>()
const activeSection = ref('gift')
const navHeight = ref(78)
const heroNavHeight = ref(78)
const jump = ref<HTMLElement>()
const sections = [{ id: 'gift', label: "What's inside" }, { id: 'who', label: 'Who we are' }, { id: 'steps', label: 'How it works' }, { id: 'claim', label: 'Claim the bundle' }]
const benefits = [
  { title: 'China travel SIM card', value: '$21', icon: '▣', description: 'CHINAFUN 30G: 15 days, 30GB of data and 60 minutes of calls, one card each. Installed face to face at arrivals and activated with your passport — maps, ride-hailing and mobile payment from the moment you land.', note: 'Ready on arrival · ID rules confirmed at pickup' },
  { title: 'Airport transfer', value: '$70', icon: '⌁', description: 'One pickup or one drop-off within the designated airport and city area, standard car, 1–3 people recommended. Someone at the exit holding your name; heavy bags or a late landing, agreed in advance.', note: 'Charged per car · book 48 hours ahead' },
  { title: 'Route plan by a real person', value: '$20', icon: '☷', description: 'A real designer sets your city route, nights, daily highlights and intercity transport — up to 15 days, with one round of reasonable changes. Not a template; built around your dates.', note: 'Up to 15 days · one revision' },
  { title: 'Travel concierge', value: '$60', icon: '⌂', description: 'A dedicated main contact plus a shift team for your trip: itinerary questions, basic communication, help with the unexpected. No ticket queue, no bots.', note: 'Covers one trip · no in-person escort' },
]
const steps = [{ n: '1', title: 'Create an account', copy: 'Google one-tap or email. Your orders and usage details live in your account.' }, { n: '2', title: 'Pay $69', copy: 'One-time secure checkout. Not a subscription — no later charges.' }, { n: '3', title: 'Get one bundle order', copy: 'One order includes four benefits, each usable on its own.' }, { n: '4', title: 'Ask us to redeem one', copy: 'Tell us which benefit you want to use and our team will help.' }]
const form = reactive({ email: '', code: '', password: '', confirmPassword: '' })
const loginForm = reactive({ email: '', password: '' })
const billing = reactive({ firstName: '', lastName: '', email: '', phone: '', country: '', state: '' })
watch(() => billing.country, () => { if (stateOptions.value.length && !stateOptions.value.some(({ code }) => code === billing.state)) billing.state = '' })
const countries = allCountries
const regions = computed(() => countries.find(country => country[1] === billing.country)?.[2] || [])
const stateOptions = computed(() => christmasStateOptions(regions.value, billing.country))
const selectedSku = computed(() => selectChristmasSku(catalog.value?.skus || []))
const price = computed(() => quotedAmount.value ?? selectedSku.value?.price ?? catalog.value?.product.lowestPrice ?? CHRISTMAS_FALLBACK_PRICE)
const catalogReady = computed(() => Boolean(catalog.value?.product.productCode === PRODUCT && selectedSku.value))
const catalogMessage = 'This presale is not available to purchase right now. Please try again later.'
const usd = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger' }).format(amount)
const checkoutState: { payloadKey?: string; requestId?: string } = {}
useLvyvSeo({ title: 'LVYV 2027 Presale · A $69 China Trip Bundle Worth $171', description: 'This Christmas, book your 2027 China trip early. One $69 bundle order includes four independently redeemable travel benefits.', path: '/campaigns/christmas', image: '/images/home/foot-hills.webp', jsonLd: webPageJsonLd('LVYV 2027 Presale', 'One $69 bundle order with four travel benefits.', '/campaigns/christmas') })

async function loadCatalog() {
  try { catalog.value = await commerce.product(PRODUCT) }
  catch { catalog.value = undefined }
}
async function requestCode() {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { message.value = 'Enter a valid email address first.'; return }
  busy.value = true; message.value = ''
  try { await auth.sendRegistrationCode(form.email); cooldown.value = 60; if (codeTimer) clearInterval(codeTimer); codeTimer = setInterval(() => { cooldown.value--; if (!cooldown.value && codeTimer) { clearInterval(codeTimer); codeTimer = undefined } }, 1000) }
  catch (error) { message.value = error instanceof Error ? error.message : 'Unable to send a code. Please try again.' }
  finally { busy.value = false }
}
function validPassword() { return form.password.length >= 8 && form.password.length <= 32 && /[a-z]/.test(form.password) && /[A-Z]/.test(form.password) && /\d/.test(form.password) }
async function register() {
  message.value = ''
  if (!/^\d{6}$/.test(form.code)) { message.value = 'Enter the 6-digit email code.'; return }
  if (!validPassword()) { message.value = 'Use 8–32 characters with an uppercase letter, lowercase letter and number.'; return }
  if (form.password !== form.confirmPassword) { message.value = 'Passwords do not match.'; return }
  busy.value = true
  try {
    await auth.register({ email: form.email, password: form.password, verificationCode: form.code, avatarObjectKey: randomRegistrationAvatar(), timezone: detectMemberTimeZone() })
    await signIn(form.email, form.password)
  } catch (error) { message.value = error instanceof Error ? error.message : 'Could not create your account. Please try again.' }
  finally { busy.value = false }
}
async function signIn(email: string, password: string) { await auth.login(email, password); await auth.loadMember(); applyMember(); step.value = 2 }
async function login() {
  busy.value = true; message.value = ''
  try { await signIn(loginForm.email, loginForm.password) }
  catch (error) { message.value = error instanceof Error ? error.message : 'Unable to sign in. Please try again.' }
  finally { busy.value = false }
}
function applyMember() {
  const member = auth.member.value
  if (!member) return
  const country = (member.country || '').toUpperCase()
  Object.assign(billing, { firstName: member.firstName || '', lastName: member.lastName || '', email: member.email, phone: member.mobile || '', country, state: normalizeChristmasMemberRegion(member.stateProvince || '', country) })
}
async function switchAccount() { await auth.logout(); step.value = 1; loginMode.value = true; message.value = '' }
async function placeOrder() {
  if (!auth.token.value) { step.value = 1; return }
  if (!catalogReady.value) { await loadCatalog(); if (!catalogReady.value) return }
  busy.value = true; message.value = ''
  try {
    const clickedPrice = price.value
    const result = await submitChristmasCheckout({
      payload: christmasOrderPayload({ price: clickedPrice, contact: { ...billing }, checkoutRequestId: '' }),
      displayedPrice: clickedPrice,
      quote: () => commerce.quote(PRODUCT, SKU, 1),
      create: payload => commerce.create(payload),
      state: checkoutState,
      createRequestId: () => crypto.randomUUID().replaceAll('-', '')
    })
    if (result.kind === 'price-changed') { quotedAmount.value = result.amount; message.value = `The price has changed to ${usd(result.amount)}. Please review the updated price and click pay again.`; return }
    if (result.kind === 'failed') throw new Error('The order could not be created. Please try again.')
    await navigateTo(`/orders/${encodeURIComponent(result.order.orderNo!)}/pay?returnTo=${encodeURIComponent('/campaigns/christmas')}`)
  } catch (error) { message.value = error instanceof Error ? error.message : 'Unable to start checkout. Please try again.' }
  finally { busy.value = false }
}
function scrollTo(id: string) {
  const section = document.getElementById(id)
  if (!section) return
  if (window.location.hash !== `#${id}`) history.pushState(null, '', `#${id}`)
  window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' })
}
function syncNav() { navHeight.value = document.querySelector('.navbar')?.getBoundingClientRect().height || 78 }
let observer: IntersectionObserver | undefined
let resizeObserver: ResizeObserver | undefined
let codeTimer: ReturnType<typeof setInterval> | undefined
onMounted(async () => {
  syncNav()
  heroNavHeight.value = navHeight.value
  const navbar = document.querySelector('.navbar')
  if (navbar && 'ResizeObserver' in window) { resizeObserver = new ResizeObserver(syncNav); resizeObserver.observe(navbar) }
  observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) activeSection.value = entry.target.id }, { rootMargin: '-25% 0px -65% 0px' })
  for (const item of sections) { const section = document.getElementById(item.id); if (section) observer.observe(section) }
  if (auth.token.value) { const member = await auth.loadMember().catch(() => null); if (member) { applyMember(); step.value = christmasInitialStep(true) } }
  await loadCatalog()
  const paymentNo = typeof route.query.paymentNo === 'string' ? route.query.paymentNo : ''
  const orderNo = typeof route.query.orderNo === 'string' ? route.query.orderNo : ''
  if (paymentNo || orderNo) {
    try {
      verifiedOrder.value = await verifyChristmasReturn({
        paymentNo: paymentNo || undefined,
        orderNo: orderNo || undefined,
        getPayment: no => useTourCommerce().getPayment(no),
        getOrder: no => commerce.order(no)
      }) as StoreOrder | undefined
      if (verifiedOrder.value) { step.value = 3; history.replaceState({}, '', '/campaigns/christmas#claim') }
    } catch { verifiedOrder.value = undefined }
  }
})
onBeforeUnmount(() => { observer?.disconnect(); resizeObserver?.disconnect(); if (codeTimer) clearInterval(codeTimer) })
watch(() => route.query, async query => {
  const redirect = typeof query.redirect === 'string' ? query.redirect : ''
  if (redirect.startsWith('/campaigns/christmas') && auth.token.value) { const member = await auth.loadMember().catch(() => null); if (member) { applyMember(); step.value = 2 } }
}, { deep: true })
watch(() => auth.member.value, member => { if (member) applyMember() }, { immediate: true })
</script>
