import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { encounterCardPath, encounterProducts } from '../shared/utils/encounterProducts.ts'
import { serializeJsonLd } from '../shared/utils/seoJson.ts'
import { formPayload, restoreValues } from '../app/components/travel-services/form/submission.ts'
import { serviceRequestDetailRows, readServiceRequestDraft, serviceRequestDraftKey, serviceRequestPayload } from '../app/utils/serviceRequestOptions.ts'

const slugs = ['airport-pickup', 'private-charter', 'local-guide', 'dedicated-concierge-consulting-assistance', 'flights-hotels']
const root = new URL('../', import.meta.url)

test('five launched services have thin route files and ready catalog mappings', () => {
  for (const slug of slugs) {
    const route = readFileSync(new URL(`app/pages/product/${slug}.vue`, root), 'utf8')
    const page = JSON.parse(readFileSync(new URL(`app/data/travel-services/${slug}.json`, root), 'utf8'))
    const product = encounterProducts.find(item => item.slug === slug)
    assert.match(route, new RegExp(`slug="${slug}"`))
    assert.equal(page.slug, slug)
    assert.equal(product?.ready, true)
    assert.equal(encounterCardPath({ slug, productCode: product?.code }), `/product/${slug}`)
    assert.equal(page.code, product?.code)
    assert.equal(page.css.includes('.travel-service-page'), true)
    assert.match(page.markup, /<main class="travel-service-detail">/)
    assert.doesNotMatch(page.markup + page.css, /encounter-experience-detail/)
    assert.match(page.css, /overflow-x:clip/)
    assert.match(page.markup, /id="reqModalCopyAct"/)
  }
})

test('prototype assets are local WebP files and every converted file is referenced', () => {
  const referenced = new Set()
  for (const slug of slugs) {
    const page = JSON.parse(readFileSync(new URL(`app/data/travel-services/${slug}.json`, root), 'utf8'))
    assert.doesNotMatch(page.markup + page.css, /lvyv-travel-home\.app\.workbuddy\.host|assets\/[^\s)]+\.(?:jpe?g|png)/i)
    for (const match of (page.markup + page.css).matchAll(/\/images\/travel-services\/((?:[a-z0-9-]+\/)*[a-z0-9-]+\.webp)/gi)) referenced.add(match[1])
    assert.ok(existsSync(new URL(`public${page.heroImage}`, root)), `${slug} hero exists`)
  }
  const files = readdirSync(new URL('public/images/travel-services/', root), { recursive: true }).filter(file => file.endsWith('.webp'))
  assert.deepEqual([...files].sort(), [...referenced].sort(), 'no missing or unreferenced WebP files')
  assert.equal(files.filter(file => file.startsWith('flights-hotels/')).length, 18)
})

test('five service pages mount the shared form while preserving page navigation and lifecycle', () => {
  const component = readFileSync(new URL('app/components/travel-services/TravelServicePage.vue', root), 'utf8')
  assert.match(component, /<EncounterHomeFooter \/>/)
  assert.match(component, /querySelectorAll<HTMLElement>\('\.faq-q'\)/)
  const requestForm = readFileSync(new URL('app/components/travel-services/TravelServiceRequestForm.vue', root), 'utf8')
  assert.match(requestForm, /\/tour\/service-requests/)
  assert.match(component, /TravelServiceRequestForm/)
  assert.match(component, /route\.query\.resume === '1'/)
  assert.match(component, /<Teleport v-if="formHost" :to="formHost">/)
  assert.match(component, /id="req-form-mount"/)
  assert.match(component, /id="reqModal"/)
  assert.match(requestForm, /mountServiceForm\(/)
  assert.match(requestForm, /readServiceRequestDraft\(/)
  assert.match(requestForm, /serviceRequestDraftKey\(props\.slug\)/)
  assert.match(requestForm, /path:\s*'\/login\//)
  assert.match(requestForm, /formPayload\(props\.slug,\s*values\)/)
  assert.match(component, /new IntersectionObserver/)
  assert.match(component, /bookObserver\?\.disconnect\(\)/)
  assert.match(component, /window\.clearTimeout\(focusTimer\)/)
  assert.match(component, /position:fixed;left:0;right:0;bottom:0/)
  assert.doesNotMatch(component, /\.travel-service-page\.travel-service-page/)
  assert.match(requestForm, /<dialog/)
  assert.match(component, /\.travel-service-page \.tl-phase\{vertical-align:top\}/)
  for (const slug of slugs) {
    const page = JSON.parse(readFileSync(new URL(`app/data/travel-services/${slug}.json`, root), 'utf8'))
    assert.match(page.markup, /class="req-formwrap"/)
    assert.doesNotMatch(page.markup, /<header|<footer|data-lang-toggle/i)
  }
})

test('service request payloads use the redesigned field keys and omit empty values', () => {
  const common = { name: 'Lin', email: 'lin@example.com', chat: '', city: 'Beijing', dates: '', pax: '2', notes: 'Window seat' }
  const cases = [
    ['flights-hotels', { bookingType: 'both', origin: 'PVG', destination: 'LHR', cabin: 'Business class', hotelCategory: 'Boutique', contactChannel: 'Email' }, 'TRAVEL-FLIGHTS-HOTELS', { bookingType: 'both', origin: 'PVG', destination: 'LHR', cabin: 'Business class', hotelCategory: 'Boutique', contactChannel: 'Email' }],
    ['airport-pickup', { airport: 'Beijing', transferType: 'From airport', flightNumber: 'CA123', adults: '2', children: '1', contactChannel: 'WhatsApp' }, 'TRAVEL-AIRPORT-PICKUP', { airport: 'Beijing', transferType: 'From airport', flightNumber: 'CA123', adults: '2', children: '1', contactChannel: 'WhatsApp' }],
    ['private-charter', { duration: '2 days', vehicle: '7-seat MPV', adults: '2', children: '0' }, 'TRAVEL-PRIVATE-CHARTER', { duration: '2 days', vehicle: '7-seat MPV', adults: '2', children: '0' }],
    ['local-guide', { startDate: '2027-01-01', endDate: '2027-01-02', language: 'Japanese', adults: '2' }, 'TRAVEL-LOCAL-GUIDE', { startDate: '2027-01-01', endDate: '2027-01-02', adults: '2', language: 'Japanese' }],
    ['dedicated-concierge-consulting-assistance', { startDate: '2027-01-01', endDate: '2027-01-02', language: 'French', services: ['dining', 'tickets'], onsitePartner: 'yes' }, 'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE', { startDate: '2027-01-01', endDate: '2027-01-02', services: 'dining|tickets', onsitePartner: 'yes', language: 'French' }],
  ]
  for (const [slug, service, serviceCode, serviceDetails] of cases) {
    const result = serviceRequestPayload(slug, { ...common, ...service })
    assert.equal(result.serviceCode, serviceCode)
    assert.deepEqual(result.serviceDetails, serviceDetails)
    assert.equal(result.contactName, 'Lin')
    assert.equal(result.contactEmail, 'lin@example.com')
    assert.equal(result.contactChat, undefined)
    assert.equal(result.dates, undefined)
  }
  assert.equal(serviceRequestDraftKey('private-charter'), 'lvyv_service_request_draft_v1:private-charter')
  assert.deepEqual(readServiceRequestDraft(JSON.stringify({ savedAt: 500, values: { lang: 'vehicle' } }), 600), { lang: 'vehicle' })
  assert.equal(readServiceRequestDraft(JSON.stringify({ savedAt: 0, values: { lang: 'vehicle' } }), 86_400_000), undefined)
  assert.equal(readServiceRequestDraft('{bad'), undefined)
})

test('auth, profile and orders keep service request return paths and cross-links', () => {
  const login = readFileSync(new URL('app/pages/login.vue', root), 'utf8')
  const register = readFileSync(new URL('app/pages/register.vue', root), 'utf8')
  const profile = readFileSync(new URL('app/pages/profile.vue', root), 'utf8')
  const sidebar = readFileSync(new URL('app/components/profile/ProfileSidebar.vue', root), 'utf8')
  const panel = readFileSync(new URL('app/components/profile/ProfileMyServiceRequestsPanel.vue', root), 'utf8')
  const accountShell = readFileSync(new URL('app/components/profile/AccountPageShell.vue', root), 'utf8')
  const orderList = readFileSync(new URL('app/pages/orders/index.vue', root), 'utf8')
  const orderDetail = readFileSync(new URL('app/pages/orders/[orderNo]/index.vue', root), 'utf8')
  assert.match(login, /returnTo: returnTo\.value/)
  assert.match(register, /returnQuery\.value\.redirect \?\? '\/wish'/)
  assert.match(profile, /ProfileMyServiceRequestsPanel/)
  assert.match(sidebar, /icon-service-requests/)
  assert.match(accountShell, /section === 'my-service-requests'/)
  assert.match(panel, /const \{ serviceRequest, quotations: history \} = result/)
  assert.match(panel, /quotation\.validUntil/)
  assert.match(panel, /item\.latestQuotationStatus === 'PENDING_PAYMENT' && item\.latestOrderExpireTime/)
  assert.match(panel, /quotation\.displayStatus === 'PENDING_PAYMENT' && quotation\.validUntil/)
  assert.match(panel, /openedRequestIds\.add\(id\)/)
  assert.match(panel, /if \(!id \|\| openedRequestIds\.has\(id\)\) return/)
  assert.match(orderList, /Service Request \{\{ row\.serviceRequestNo \}\}/)
  assert.match(orderDetail, /Related Service Request · \{\{ order\.serviceRequestNo \}\}/)
})

test('flights and hotels retains English sections, brand logos and reusable confirmation controls', () => {
  const page = JSON.parse(readFileSync(new URL('app/data/travel-services/flights-hotels.json', root), 'utf8'))
  const servicePage = readFileSync(new URL('app/components/travel-services/TravelServicePage.vue', root), 'utf8')
  assert.match(page.markup, /href="#brands" class="btn-book"/)
  assert.match(servicePage, /\.hero-btns \.btn-book\[href="#details"\], \.hero-btns \.btn-book\[href="#bookable"\]/)
  assert.equal([...page.markup.matchAll(/<section\b/g)].length, 9)
  for (const id of ['hero', 'brands', 'details', 'service-flow', 'onboarding', 'compare', 'faq', 'request', 'reqConfirm', 'reqCancel', 'reqModalCopyAct']) {
    assert.match(page.markup, new RegExp(`id="${id}"`))
  }
  assert.equal([...page.markup.matchAll(/<img\b[^>]*\/brands\//g)].length, 12)
  assert.doesNotMatch(page.markup, /<script|\son\w+=|data-zh|workbuddy|https?:\/\//i)
  assert.match(page.css, /hero-courtyard-sm\.webp/)
  assert.doesNotMatch(page.css, /width:\s*(?:93\.484375|58\.453125)px|\.travel-service-detail\+\.encounter-home-footer|\.travel-service-page html\.lang-zh/)
  const cabinOptions = page.markup.match(/<select id="fCabin"[^>]*>([\s\S]*?)<\/select>/)[1]
  assert.deepEqual([...cabinOptions.matchAll(/<option value="([^"]+)">([^<]+)<\/option>/g)].map(([, value, label]) => [value, label]), [
    ['recommend', "Concierge's recommendation"],
    ['business', 'Business class'],
    ['first', 'First class'],
    ['tbd', 'TBD'],
  ])
  const hotelOptions = page.markup.match(/<select id="fHotel"[^>]*>([\s\S]*?)<\/select>/)[1]
  assert.deepEqual([...hotelOptions.matchAll(/<option value="([^"]+)">([^<]+)<\/option>/g)].map(([, value, label]) => [value, label]), [
    ['recommend', "Concierge's recommendation"],
    ['luxury', 'Luxury 4- or 5-star hotel'],
    ['tbd', 'TBD'],
  ])
  assert.match(page.markup, /<select id="fBundle"[\s\S]*?<option value="both">Flights \+ hotel \(recommended\)<\/option>/)
})

test('SEO JSON-LD serializer escapes script-breaking characters', () => {
  assert.equal(serializeJsonLd({ value: '</script>&\u2028' }), '{"value":"\\u003c/script\\u003e\\u0026\\u2028"}')
})

test('active branch serialisation keeps zero, negative choices, pending and complete long text', () => {
  const common = { city: 'X', name: 'Guest', email: 'qa@example.test', contact_pref: 'email', pax: { adults: 1, children: 0 } }
  const guide = formPayload('local-guide', { ...common, travel: { start: '2028-02-28', end: '2028-03-01' }, guide_type: ['history','museum'], accessibility: ['none'], pickup_mode: 'point', pickup_hotel: 'Hidden', need_car: 'no' })
  assert.equal(guide.serviceDetails.guideDays, '3')
  assert.equal(guide.serviceDetails.guideType, 'history|museum')
  assert.equal(guide.serviceDetails.needCar, 'no')
  assert.equal(guide.serviceDetails.children, '0')
  assert.ok(!Object.hasOwn(guide.serviceDetails,'pickupHotel'))
  assert.match(serviceRequestDetailRows(guide.serviceCode, guide.serviceDetails, true).find(row=>row.key==='guideType').value,/历史.*博物馆/)
  const transfer = formPayload('airport-pickup', { ...common, type: 'dropoff', use: { tbd:true }, address:'Hotel', return_address:'Hidden', meet_greet:true })
  assert.equal(transfer.serviceDetails.flightDateTime, 'TBD')
  assert.equal(transfer.serviceDetails.pickupAddress, 'Hotel')
  for (const key of ['meetGreet','returnAddress','dropoffAddress']) assert.ok(!Object.hasOwn(transfer.serviceDetails,key))
  const charter = formPayload('private-charter', { ...common, duration:'d3', date_range:{ tbd:true }, use:{ date:'', time:'08:00' }, itinerary:'a'.repeat(1000), notes:'b'.repeat(1000) })
  assert.equal(charter.serviceDetails.serviceDateTime,'08:00')
  assert.equal(charter.notes, `Itinerary & attractions\n${'a'.repeat(1000)}\n\nAdditional notes\n${'b'.repeat(1000)}`)
})

test('draft restoration validates nested state and preserves unambiguous legacy choices', () => {
  const defaults = { pax:{adults:2,children:0}, travel:{start:'',end:'',tbd:false}, guide_type:[], contact_pref:'email' }
  const fields = [{key:'guide_type',multi:true,options:[{v:'museum',l:'Museums / Exhibitions'},{v:'food',l:'Food'}]}]
  const old = restoreValues(defaults,fields,{ adults:'4', guideType:'Museums / Exhibitions', contactChannel:'WhatsApp' })
  assert.deepEqual(old.guide_type,['museum'])
  assert.equal(old.contact_pref,'whatsapp')
  assert.equal(old.pax.adults,4)
  const draft=readServiceRequestDraft(JSON.stringify({version:2,savedAt:500,open:true,values:{pax:{adults:99},guide_type:['food','food','museum'],travel:{start:'2027-02-30'}}}),600)
  assert.equal(draft.open,true)
  const restored=restoreValues(defaults,fields,draft)
  assert.deepEqual(restored.guide_type,['food','museum'])
  assert.equal(restored.travel.start,'')
  assert.equal(restored.pax.adults,2)
  assert.equal(defaults.pax.adults,2)
})
