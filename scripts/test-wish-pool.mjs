import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const source = readFileSync(new URL('../app/utils/wishPoolOptions.ts', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/pages/wish/index.vue', import.meta.url), 'utf8')
const wishesPanel = readFileSync(new URL('../app/components/profile/ProfileMyWishesPanel.vue', import.meta.url), 'utf8')
for (const kind of ['city', 'date', 'pax', 'budget']) {
  assert.ok(page.includes(`modal === '${kind}' && modalDraft`), `${kind} modal content branch must render`)
}
assert.match(page, /onDialogClose\s*=\s*\(\)\s*=>\s*\{\s*if\s*\(!dialog\.value\?\.open\)\s*clearModalDraft\(\)/)
assert.match(page, /I know my dates/)
assert.match(page, /name="wish-date-mode"/)
assert.match(page, /v-model="modalDraft\.startDate"/)
assert.match(page, /v-model="modalDraft\.endDate"/)
assert.match(page, /v-model="modalDraft\.preferredMonth"/)
assert.match(page, /v-model="modalDraft\.durationCode"/)
assert.match(page, /<use href="#arrow" \/>/)
assert.match(page, /\.close\s*\{[^}]*width:\s*34px;[^}]*height:\s*34px;[^}]*flex-shrink:\s*0;/)
assert.match(page, /button:focus:not\(:focus-visible\)[^{]*\{[^}]*outline:\s*none;/)
assert.doesNotMatch(page, /#eaf6d0|budget-option:has\(input:checked\)/)
assert.match(wishesPanel, /quotations:\s*result\?\.quotations\s*\?\?\s*detail\?\.quotations\s*\?\?\s*listWish\.quotations/)
assert.match(wishesPanel, /quotation\.validUntil\s*\|\|\s*quotation\.expireTime/)
assert.match(wishesPanel, /PAYMENT_PROCESSING:\s*'Payment Processing'/)
assert.match(wishesPanel, /PAYMENT_REVIEW:\s*'Payment Under Review'/)
assert.match(wishesPanel, /await showDetails\(wish\s*\|\|\s*\{\s*id,\s*status:\s*'SUBMITTED'\s*\}\)/)
assert.match(wishesPanel, /if\s*\(!id\s*\|\|\s*submitted\.value\)\s*return/)
const code = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText
const exports = {}
new Function('exports', code)(exports)
const d = exports.createWishDraft()
assert.equal(d.paxUnknown, true)
assert.equal(d.paxAdults, null)
assert.equal(d.paxChildren, null)
assert.equal(exports.wishTravelersLabel(d), 'Add travelers')
assert.equal(exports.validateWish(d), 'Please share a wish or choose at least one detail.')
const originalCities = ['Beijing']
const current = { ...d, cities: originalCities }
const temporary = exports.cloneWishDraft(current)
temporary.cities.push('Xi’an')
assert.deepEqual(current.cities, ['Beijing'])
const canceledCityEdit = exports.cloneWishDraft(current)
canceledCityEdit.otherCity = 'Chengdu'
assert.equal(current.otherCity, '')
assert.deepEqual(current.cities, ['Beijing'])
const cityCommit = exports.commitWishModalDraft(current, temporary, 'city', '2026-12-11')
assert.deepEqual(cityCommit.draft.cities, ['Beijing', 'Xi’an'])
assert.deepEqual(current.cities, ['Beijing'])
const missingExact = { ...d, dateMode: 'EXACT' }
assert.equal(exports.validateWishModal('date', missingExact, '2026-12-11'), 'Choose valid start and end dates.')
assert.equal(exports.commitWishModalDraft(d, missingExact, 'date', '2026-12-11').draft, null)
const tooLongTrip = { ...d, dateMode: 'EXACT', startDate: '2026-01-01', endDate: '2027-01-02' }
assert.equal(exports.validateWishModal('date', tooLongTrip, '2026-01-01'), 'Exact date range cannot exceed 365 days.')
assert.equal(exports.validateWishModal('date', { ...tooLongTrip, endDate: '2027-01-01' }, '2026-01-01'), '')
const invalidParty = { ...d, paxUnknown: false, paxAdults: 51, paxChildren: 0 }
assert.match(exports.validateWishModal('pax', invalidParty), /Adults must be between/)
assert.equal(exports.toggleWishSingle('Relaxed', 'Relaxed'), '')
assert.equal(exports.toggleWishSingle('', 'Relaxed'), 'Relaxed')
const sensitive = { ...d, description: 'Care details', specialNotes: 'Sensitive notes', healthConsent: true, careTypes: ['Dental Care'] }
assert.deepEqual(exports.clearWishHealthData(sensitive), { ...sensitive, description: '', specialNotes: '', healthConsent: false, careTypes: [] })
assert.equal(exports.localToday(new Date(2026, 0, 2)), '2026-01-02')
d.description = 'A China trip'
assert.equal(exports.validateWish(d), 'Please agree to the Terms of Service and Privacy Policy.')
d.termsAccepted = true
assert.equal(exports.validateWish(d), '')
d.description = 'Hi'
assert.equal(exports.validateWish(d), 'Please share a wish or choose at least one detail.')
d.description = 'A China trip'
d.wishType = 'BOTH'
assert.match(exports.validateWish(d), /health information notice/)
d.healthConsent = true
assert.equal(exports.validateWish(d), '')
const care = exports.cleanWishType({ ...d, careTypes: ['Dental Care'], interests: ['Food'] }, 'HEALTH')
assert.deepEqual(care.interests, [])
assert.deepEqual(care.careTypes, ['Dental Care'])
const serialized = exports.serializeWishDraft(d, 1000)
assert.deepEqual(exports.restoreWishDraft(serialized, 1001), { ...exports.createWishDraft(), ...d })
assert.equal(exports.restoreWishDraft(serialized, 1000 + 24 * 60 * 60 * 1000 + 1), null)
assert.equal(exports.wishTimingLabel({ dateMode: 'UNDECIDED', startDate: '', endDate: '', preferredMonth: '', durationCode: '' }), 'Just exploring')
assert.equal(exports.wishMeaningful({ ...exports.createWishDraft(), dateMode: 'EXACT', startDate: '', endDate: '' }), false)
assert.equal(exports.wishTimingLabel({ dateMode: 'EXACT', startDate: '', endDate: '', preferredMonth: '', durationCode: '' }), 'Flexible dates')
assert.equal(exports.wishTimingLabel({ dateMode: null, startDate: '2026-08-01', endDate: '2026-08-07' }), '2026-08-01 – 2026-08-07')
assert.equal(exports.wishTimingLabel({ dateMode: null, startDate: '', endDate: '', tripDays: 7 }), '7 days')
assert.equal(exports.optionLabel('budget', 'comfort'), 'Comfort')
assert.equal(exports.optionLabel('budget', 'BACKPACKER'), 'Backpacker')
assert.equal(exports.optionLabel('budget', 'PREMIUM'), 'Premium')
assert.equal(exports.optionLabel('interests', 'local_life'), 'Local Life')
assert.equal(exports.optionLabel('fit', 'solo_friendly'), 'Solo-friendly')
assert.equal(exports.wishDestinationsLabel(['BEIJING', 'XIAN'], [], 'Suzhou'), 'Beijing, Xi’an, Suzhou')
assert.equal(exports.wishDestinationsLabel([], ['CHENGDU'], ''), 'Chengdu')
assert.equal(exports.wishDestinationsLabel([{ code: 'SHANGHAI' }, { label: 'Hangzhou' }], [], ''), 'Shanghai, Hangzhou')
assert.equal(exports.wishDestinationsLabel([], [], ''), 'Anywhere in China')
assert.equal(exports.wishTravelersLabel({ paxUnknown: false, paxAdults: 2, paxChildren: 1 }), '2 adults · 1 child')
const coded = exports.wishSubmission({ ...d, description: 'A China trip', cities: ['Beijing', 'Xi’an'], dateMode: 'FLEXIBLE', durationCode: '6–10 days', budgetLevel: '$500–$1,000', interests: ['Food'], termsAccepted: true })
assert.deepEqual(coded.cities, ['BEIJING', 'XIAN'])
assert.equal(coded.durationCode, 'DAYS_6_10')
assert.equal(coded.budgetLevel, 'USD_500_1000')
assert.deepEqual(coded.interests, ['FOOD'])
assert.equal(coded.paxAdults, null)
assert.equal(coded.termsAccepted, true)
console.log('PASS: wish validation, transactional modal drafts, type cleaning, local dates, legacy labels, 24h restoration, and summary formatting')
