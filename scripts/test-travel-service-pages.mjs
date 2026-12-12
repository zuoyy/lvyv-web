import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { encounterCardPath, encounterProducts } from '../shared/utils/encounterProducts.ts'
import { serializeJsonLd } from '../shared/utils/seoJson.ts'
import { readServiceRequestDraft, serviceRequestDraftKey, serviceRequestPayload } from '../app/utils/serviceRequestOptions.ts'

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

test('prototype shell is removed and shared page handles site footer and request interactions', () => {
  const component = readFileSync(new URL('app/components/travel-services/TravelServicePage.vue', root), 'utf8')
  assert.match(component, /<EncounterHomeFooter \/>/)
  assert.match(component, /querySelectorAll<HTMLElement>\('\.faq-q'\)/)
  assert.match(component, /\/tour\/service-requests/)
  assert.match(component, /serviceRequestPayload\(props\.slug, formValues\)/)
  assert.match(component, /route\.query\.resume === '1'/)
  assert.match(component, /readServiceRequestDraft\(/)
  assert.match(component, /serviceRequestDraftKey\(page\.slug\)/)
  assert.match(component, /router\.push\(\{ path: '\/login\//)
  assert.match(component, /navigator\.clipboard\.writeText/)
  assert.match(component, /replaceChildren\(\)/)
  assert.match(component, /req-summary-label/)
  assert.match(component, /req-summary-value/)
  assert.match(component, /new IntersectionObserver/)
  assert.match(component, /bookObserver\?\.disconnect\(\)/)
  assert.match(component, /fieldLabels\.get\(key\)/)
  assert.match(component, /overflowLocked/)
  assert.match(component, /window\.clearTimeout\(focusTimer\)/)
  assert.match(component, /position:fixed;left:0;right:0;bottom:0/)
  assert.doesNotMatch(component, /\.travel-service-page\.travel-service-page/)
  assert.match(component, /field\.options\[field\.selectedIndex\]\?\.textContent\?\.replace\(\/\\s\+\/g, ' '\)\.trim\(\)/)
  assert.match(component, /\.travel-service-page \.tl-phase\{vertical-align:top\}/)
  for (const slug of slugs) {
    const page = JSON.parse(readFileSync(new URL(`app/data/travel-services/${slug}.json`, root), 'utf8'))
    assert.match(page.markup, /id="reqResume"/)
    assert.match(page.markup, /id="reqModalError"/)
    assert.match(page.markup, /id="reqProfileLink"/)
    assert.doesNotMatch(page.markup, /<header|<footer|data-lang-toggle/i)
  }
})

test('service request payloads match backend whitelist and omit empty values', () => {
  const common = { name: 'Lin', email: 'lin@example.com', chat: '', city: 'Beijing', dates: '', pax: '2', notes: 'Window seat' }
  const cases = [
    ['flights-hotels', { route: 'PVG-LHR', cabin: 'business', hotel: 'design', bundle: 'both' }, 'TRAVEL-FLIGHTS-HOTELS', { route: 'PVG-LHR', cabin: 'business', hotel: 'design', bundle: 'both' }],
    ['airport-pickup', { flight: 'CA123', type: 'Airport pickup', luggage: '3–4 pieces', vehicle: '7-seat business MPV (4–6 pax)' }, 'TRAVEL-AIRPORT-PICKUP', { flight: 'CA123', transferType: 'Airport pickup', luggage: '3–4 pieces', vehicle: '7-seat business MPV (4–6 pax)' }],
    ['private-charter', { days: '2 days', lang: 'Executive 7-Seater MPV (4–6)' }, 'TRAVEL-PRIVATE-CHARTER', { days: '2 days', vehicle: 'Executive 7-Seater MPV (4–6)' }],
    ['local-guide', { days: '3 days', lang: 'Japanese' }, 'TRAVEL-LOCAL-GUIDE', { days: '3 days', language: 'Japanese' }],
    ['dedicated-concierge-consulting-assistance', { days: '14 days', lang: 'French Français' }, 'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE', { days: '14 days', language: 'French Français' }],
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
  assert.match(panel, /if \(!id \|\| submitted\.value \|\| openedRequestIds\.has\(id\)\) return/)
  assert.match(orderList, /Service Request \{\{ row\.serviceRequestNo \}\}/)
  assert.match(orderDetail, /Related Service Request · \{\{ order\.serviceRequestNo \}\}/)
})

test('flights and hotels retains English sections, brand logos and reusable confirmation controls', () => {
  const page = JSON.parse(readFileSync(new URL('app/data/travel-services/flights-hotels.json', root), 'utf8'))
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
