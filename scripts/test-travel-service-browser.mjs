// Run against a local Nuxt server. Authentication and POST responses here are fixtures.
import assert from 'node:assert/strict'
import test from 'node:test'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const base = new URL(process.env.SERVICE_FORM_BASE || 'http://127.0.0.1:3000')
assert.ok(['localhost', '127.0.0.1'].includes(base.hostname))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE })
test.after(() => browser.close())
async function form(t, slug) {
  const page = await browser.newPage({ viewport: { width: 390, height: 900 } })
  page.setDefaultTimeout(7000)
  t.after(() => page.context().close())
  await page.goto(new URL(`/product/${slug}`, base).href, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#submitBtn')
  const input = (k) => page.locator(`#lvvyForm :is(input,select,textarea)[data-key="${k}"]`)
  const button = (k, v) => page.locator(`#lvvyForm button[data-key="${k}"][data-val="${v}"]`)
  const pick = (k, v) => button(k, v).click()
  const tbd = (k) => page.click(`#lvvyForm button[data-key="${k}"][data-act^=tbd]`)
  const step = (k) => page.click(`#lvvyForm button[data-key="${k}"][data-dir="1"]`)
  const invalid = (k) => page.locator(`.field.has-err[data-key="${k}"]`).isVisible()
  return { page, input, button, pick, tbd, step, invalid }
}

test('flight branches, date lock, room cap and chronological validation', async (t) => {
  const { page, input, pick, step, invalid } = await form(t, 'flights-hotels')
  assert.equal(await page.locator('.sect:visible').count(), 1)
  await page.click('#submitBtn')
  assert.ok(await invalid('service_combo'))
  await pick('service_combo', 'both')
  await input('depart.date').fill('2027-09-12')
  await input('return_date').fill('2027-09-10')
  assert.ok(await invalid('return_date'))
  assert.ok(await input('hotel_checkin').isDisabled())
  await input('return_date').fill('2027-09-14')
  assert.equal(await input('hotel_checkout').inputValue(), '2027-09-14')
  await input('same_as_flight').uncheck()
  await input('hotel_checkout').fill('2027-09-12')
  assert.ok(await invalid('stay'))
  for (let i = 0; i < 4; i++) await step('rooms')
  assert.ok(await page.locator('button[data-key=rooms][data-dir="1"]').isDisabled())
  await pick('service_combo', 'flight')
  assert.ok(await input('hotel_checkin').isHidden())
  await pick('trip_type', 'oneway')
  assert.ok(await input('return_date').isHidden())
  await pick('trip_type', 'multi')
  assert.ok(await input('date_flexible').isHidden())
  await pick('service_combo', 'hotel')
  assert.ok(await input('origin').isHidden())
  assert.ok(await input('hotel_checkin').isEnabled())
})

test('airport changes, return address override, undecided and oversize party', async (t) => {
  const { page, input, pick, button, step, invalid } = await form(t, 'airport-pickup')
  await input('city').selectOption('Beijing')
  await pick('airport', 'PEK')
  await input('city').selectOption('Shanghai')
  assert.equal(await button('airport', 'PEK').count(), 0)
  await pick('airport', 'PVG')
  await input('city').selectOption('__other')
  assert.ok(await input('manual_city').isVisible())
  assert.equal(await button('airport', 'PVG').count(), 0)
  await pick('type', 'round')
  await input('address').fill('A')
  assert.equal(await input('return_address').inputValue(), 'A')
  await input('return_address').fill('B')
  await input('address').fill('C')
  assert.equal(await input('return_address').inputValue(), 'B')
  await input('use.date').fill('2027-10-01')
  await input('use.time').fill('19:00')
  await input('return_use.date').fill('2027-10-01')
  await input('return_use.time').fill('09:00')
  assert.ok(await invalid('return_use'))
  await input('return_tbd').check()
  assert.ok(await input('return_use.date').isHidden())
  await page.click('#optToggle')
  await pick('vehicle', 'sedan')
  await step('pax.children')
  await step('pax.adults')
  assert.ok(await button('vehicle', 'sedan').isDisabled())
  await pick('type', 'dropoff')
  assert.ok(await page.locator('[data-key=meet_greet]').first().isHidden())
})

test('charter multi-city, single and multi-day, first pickup and long text restored', async (t) => {
  const { page, input, tbd } = await form(t, 'private-charter')
  await page.fill('[data-cityinput]', 'Beijing / Suzhou、Beijing')
  await page.press('[data-cityinput]', 'Enter')
  assert.equal(await page.locator('[data-act=citydel]').count(), 2)
  await page.click('[data-act=citydel][data-val=Suzhou]')
  await input('duration').selectOption('full8')
  await input('use.date').fill('2027-09-10')
  await input('use.time').fill('08:45')
  await input('duration').selectOption('d2')
  assert.ok(await input('use.date').isHidden())
  assert.equal(await input('date_range.start').inputValue(), '2027-09-10')
  await tbd('date_range')
  await tbd('pickup')
  await input('itinerary').fill('y'.repeat(1000))
  await input('notes').fill('z'.repeat(1000))
  await page.reload()
  await page.waitForSelector('#submitBtn')
  assert.equal(await input('use.time').inputValue(), '08:45')
  assert.equal(await input('hours').inputValue(), '8')
  assert.equal(await input('itinerary').inputValue(), 'y'.repeat(1000))
  assert.equal(await input('notes').inputValue(), 'z'.repeat(1000))
  assert.ok(await input('date_range.start').isHidden())
  assert.ok(await input('hours').isVisible())
})

test('guide hotel requirement reopens preferences and multi-selects survive reload', async (t) => {
  const { page, input, pick, button, invalid } = await form(t, 'local-guide?lang=zh')
  assert.equal(await input('guide_lang').inputValue(), 'zh')
  await input('city').fill('西安')
  await input('travel.start').fill('2027-10-01')
  await input('travel.end').fill('2027-10-03')
  assert.match(await page.innerText('[data-days]'), /3 天/)
  await page.click('#optToggle')
  await pick('guide_type', 'museum')
  await pick('guide_type', 'photo')
  await pick('accessibility', 'baby')
  await pick('pickup_mode', 'hotel')
  await page.click('#optToggle')
  await page.click('#submitBtn')
  assert.ok(await invalid('pickup_hotel'))
  await page.reload()
  await page.waitForSelector('#submitBtn')
  for (const value of ['museum', 'photo'])
    assert.equal(await button('guide_type', value).getAttribute('aria-pressed'), 'true')
  await pick('pickup_mode', 'point')
  assert.ok(await input('pickup_hotel').isHidden())
})

test('concierge review, retry and double-click guard, success clears the draft', async (t) => {
  const { page, input, pick, tbd, invalid } = await form(t, 'dedicated-concierge-consulting-assistance')
  await page.route('**/web-api/auth/info', (r) =>
    r.fulfill({
      json: { code: 200, data: { id: 100, email: 'member@example.test', nickname: 'Example', timezoneMode: 1 } },
    })
  )
  await page.context().addCookies([{ url: base.href, name: 'token', value: 'browser-test-fixture' }])
  await page.reload()
  await page.waitForSelector('#submitBtn')
  await input('city').fill('Shanghai')
  await tbd('service')
  await pick('help', 'tickets')
  await pick('help', 'referral')
  await input('notes').fill('Too short')
  await page.click('#submitBtn')
  assert.ok(await invalid('notes'))
  await input('notes').fill('Detailed request for theatre tickets')
  await input('email').fill('custom@example.test')
  await page.click('#submitBtn')
  await page.waitForSelector('dialog[open] dd')
  assert.match(await page.innerText('dialog[open]'), /Detailed request/)
  let attempts = 0,
    body
  await page.route('**/web-api/tour/service-requests', async (r) => {
    attempts++
    body = r.request().postDataJSON()
    if (attempts === 1) return r.abort('failed')
    await new Promise((resolve) => setTimeout(resolve, 180))
    return r.fulfill({ json: { code: 200, data: { id: 100, requestNo: 'SR_TEST' } } })
  })
  const confirm = page.locator('#lvvyCard dialog button:last-child')
  await confirm.click()
  await page.waitForSelector('dialog [role=alert]')
  await confirm.evaluate((el) => {
    el.click()
    el.click()
  })
  await page.waitForSelector('#lvvyCard dialog a')
  assert.equal(attempts, 2)
  assert.equal(body.contactEmail, 'custom@example.test')
  assert.equal(body.serviceDetails.services, 'tickets')
  assert.equal(body.serviceDetails.onsitePartner, 'yes')
  assert.equal(body.serviceDetails.budget, 'any')
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#lvvyCard > p a').isVisible())
  assert.equal(
    await page.evaluate(() => Object.keys(sessionStorage).some((k) => k.startsWith('lvyv_service_request_draft'))),
    false
  )
})

test('session expiry returns to the same review and never submits automatically', async (t) => {
  const { page, input, pick, tbd } = await form(t, 'local-guide')
  await page.route('**/web-api/auth/info', (r) =>
    r.fulfill({
      json: { code: 200, data: { id: 1, email: 'member@example.test', nickname: 'Guest', timezoneMode: 1 } },
    })
  )
  const signIn = () => page.context().addCookies([{ url: base.href, name: 'token', value: 'local-test-fixture' }])
  await signIn()
  await page.reload()
  await page.waitForSelector('#submitBtn')
  await input('city').fill('Shanghai')
  await tbd('travel')
  await pick('guide_days', 'd2')
  await input('email').fill('traveller@example.test')
  await page.click('#submitBtn')
  let attempted = 0
  await page.route('**/web-api/tour/service-requests', (r) => {
    attempted++
    return r.fulfill({ status: 401, json: { code: 401 } })
  })
  await page.click('#lvvyCard dialog button:last-child')
  await page.waitForURL('**/login/**')
  const redirect = new URL(page.url()).searchParams.get('redirect')
  assert.match(redirect, /^\/product\/local-guide/)
  await signIn()
  await page.goto(new URL(redirect, base).href)
  await page.waitForSelector('#lvvyCard dialog[open] dd')
  assert.match(await page.innerText('#lvvyCard dialog'), /traveller@example.test/)
  assert.equal(attempted, 1)
})

test('Travel cities and charter packages render, navigate and prefill the standard quote request', async (t) => {
  const productCode = 'TRAVEL-PRIVATE-CHARTER-BJ'
  const shCode = 'TRAVEL-PRIVATE-CHARTER-SH'
  const product = (code, name, fields = {}) => ({ productCode: code, name, category: 'travel',
    landingPath: '/product/private-charter', summary: 'Private vehicle and dedicated local chauffeur.', tags: 'Private driver|Door to door', ...fields })
  const nationwide = product('TRAVEL-PRIVATE-CHARTER', 'Private Charter')
  const beijing = product(productCode, 'Beijing Private Charter', { cityCode: 'BJ', cityLabel: 'Beijing', citySort: 1, minPrice: 128, landingPath: '/product/private-charter/beijing?ref=catalog' })
  const shanghai = product(shCode, 'Shanghai Private Charter', { cityCode: 'SH', cityLabel: 'Shanghai', citySort: 2, lowestPrice: 138 })
  const pickup = product('TRAVEL-AIRPORT-PICKUP', 'Airport Pickup & Drop-off', { landingPath: '/product/airport-pickup', cityCode: 'SH', cityLabel: 'Shanghai', citySort: 2, coverUrl: '/images/encounters/catalog/pickup.webp' })
  const guide = product('TRAVEL-LOCAL-GUIDE', 'Local Guide Booking', { landingPath: '/product/local-guide' })
  const sku = (code, name, vehicle, price, sort, enabled = true) => ({ skuCode: code, name, price, sort, enabled, specifications: [
    { key: 'vehicle', label: 'Vehicle type', value: vehicle }, { key: 'duration', label: 'Duration', value: 'per vehicle · 8 hours' },
    { key: 'luggage', label: 'Luggage', value: '2 large bags' }, { key: 'vehicleId', label: 'Internal ID', value: 'not for display' },
  ] })
  const skus = [sku('S5', 'Comfort Sedan', '5-seat sedan', 128, 1), sku('S7', 'Executive MPV', '7-seat MPV', 158, 2),
    sku('S9', 'Luxury Sprinter', '9-seat Sprinter', 198, 3), sku('OFF', 'Disabled package', '10-seat van', 218, 4, false)]
  let submitted
  for (const [width, height, size] of [[1440, 1030, 'desktop'], [390, 890, 'mobile']]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
    t.after(() => page.context().close())
    await page.context().addCookies([{ url: base.href, name: 'token', value: 'charter-browser-fixture' }])
    const reply = (r, data) => r.fulfill({ json: { code: 200, data } })
    await page.route('**/web-api/auth/info', r => reply(r, { email: 'traveller@example.test', nickname: 'Traveler', timezoneMode: 1 }))
    await page.route('**/web-api/commerce/catalog/products', r => reply(r, [nationwide, shanghai, pickup, guide, beijing]))
    await page.route('**/web-api/commerce/catalog/products/*', r => {
      const code = new URL(r.request().url()).pathname.split('/').at(-1)
      return reply(r, code === productCode ? { product: beijing, skus } : { product: shanghai, skus: [] })
    })
    await page.route('**/web-api/tour/service-requests', r => {
      submitted = r.request().postDataJSON()
      return reply(r, { id: 238, requestNo: 'SR_CHAR_TEST' })
    })
    const shot = async (name, selector, top) => {
      if (!process.env.TRAVEL_SCREENSHOT_DIR) return
      await page.evaluate(async ([sel, offset]) => {
        await document.fonts.ready
        window.scrollTo({ top: document.querySelector(sel).getBoundingClientRect().top + scrollY - offset, behavior: 'instant' })
      }, [selector, top])
      await page.screenshot({ path: join(process.env.TRAVEL_SCREENSHOT_DIR, `after-${name}-${size}.png`), animations: 'disabled' })
    }
    await page.goto(new URL('/encounters?category=travel&city=BJ#list', base).href)
    const cards = page.locator('.enc-card h3')
    await page.getByRole('button', { name: 'Beijing 1' }).waitFor()
    assert.deepEqual(await cards.allTextContents(), ['Beijing Private Charter'])
    assert.equal(await page.getByRole('tab', { name: 'Travel services' }).getAttribute('aria-selected'), 'true')
    await page.reload()
    await page.getByRole('button', { name: 'Beijing 1' }).waitFor()
    assert.deepEqual(await cards.allTextContents(), ['Beijing Private Charter'])
    await page.getByRole('button', { name: 'Nationwide 2' }).click({ force: true })
    assert.deepEqual(await cards.allTextContents(), ['Private Charter', 'Local Guide Booking'])
    await shot('encounters-nationwide', '.enc-bar', 88)
    await page.getByRole('button', { name: 'Shanghai 2' }).click()
    assert.deepEqual(await cards.allTextContents(), ['Airport Pickup & Drop-off', 'Shanghai Private Charter'])
    await page.getByRole('button', { name: 'Beijing 1' }).click()
    assert.deepEqual(await cards.allTextContents(), ['Beijing Private Charter'])
    const beijingCard = page.getByRole('link', { name: 'View details for Beijing Private Charter' })
    assert.equal(await beijingCard.locator('img').getAttribute('src'), '/images/encounters/catalog/charter.webp')
    assert.equal(await beijingCard.locator('.enc-badge').textContent(), 'Beijing')
    await shot('encounters-beijing', '.enc-bar', 88)
    await beijingCard.click()
    const shelf = page.locator('.bookable')
    await page.getByRole('heading', { name: 'Beijing · 3 Vehicle Options' }).waitFor()
    assert.equal(new URL(page.url()).searchParams.get('ref'), 'catalog')
    assert.equal(await shelf.locator('.bk-card').count(), 3)
    assert.doesNotMatch(await shelf.innerText(), /Internal ID|Disabled package|\bS[579]\b/)
    assert.equal(await shelf.locator('.bk-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), size === 'desktop' ? 4 : 1)
    assert.equal(await page.locator('.bk-cities, .bookable-steps').count(), 0)
    const detailsLink = page.getByRole('link', { name: /See Product Details/ })
    assert.equal(await detailsLink.getAttribute('href'), '#bookable')
    if (size === 'mobile') {
      await detailsLink.focus()
      await page.keyboard.press('Enter')
      await detailsLink.click()
    } else {
      await detailsLink.click()
    }
    await page.waitForFunction(() => {
      const section = document.querySelector('#bookable')
      const navbar = document.querySelector('.navbar')
      const top = section?.getBoundingClientRect().top
      const navBottom = navbar?.getBoundingClientRect().bottom
      const offset = section && parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(section).scrollMarginTop)
      return location.hash === '#bookable' && top !== undefined && navBottom !== undefined && offset !== undefined && top >= navBottom && Math.abs(top - offset) < 3
    })
    const bookableTitle = await page.locator('.bk-shelf-title').boundingBox()
    const navbarBottom = await page.locator('.navbar').evaluate(el => el.getBoundingClientRect().bottom)
    assert.ok(bookableTitle && bookableTitle.y >= navbarBottom && bookableTitle.y + bookableTitle.height <= height,
      'bookable heading is covered by the fixed navbar or outside the viewport')
    if (process.env.TRAVEL_SCREENSHOT_DIR) {
      await page.screenshot({ path: join(process.env.TRAVEL_SCREENSHOT_DIR, `after-product-details-${size}.png`), animations: 'disabled' })
    }
    await shot('charter', '.bookable', size === 'desktop' ? 260 : 90)
    await shelf.getByRole('button', { name: 'Dates not set? Request a quote' }).first().click()
    await page.getByRole('button', { name: 'Remove Beijing' }).waitFor()
    const input = key => page.locator(`#lvvyForm :is(input,select,textarea)[data-key="${key}"]`)
    assert.match(await input('notes').inputValue(), /Comfort Sedan · 5-seat sedan/)
    assert.equal(await page.locator('[data-counter="notes"]').innerText(), `${(await input('notes').inputValue()).length} / 1000`)
    assert.equal(await page.locator('button[data-key=vehicle][data-val=sedan]').getAttribute('aria-pressed'), 'true')
    await shelf.getByRole('button', { name: 'Dates not set? Request a quote' }).nth(1).click()
    await page.getByRole('button', { name: 'Remove Beijing' }).waitFor()
    assert.match(await input('notes').inputValue(), /Executive MPV · 7-seat MPV/)
    assert.equal(await page.locator('button[data-key=vehicle][data-val=mpv]').getAttribute('aria-pressed'), 'true')
    await shot('charter-quote', '#request', 86)
    await input('duration').selectOption('full8')
    await input('use.date').fill('2028-09-11')
    await input('use.time').fill('09:00')
    await input('pickup').fill('Hotel lobby')
    await input('email').fill('traveller@example.test')
    await page.click('#submitBtn')
    await page.click('#lvvyCard dialog button:last-child')
    await page.getByText('SR_CHAR_TEST', { exact: false }).first().waitFor()
    assert.equal(submitted.serviceCode, 'TRAVEL-PRIVATE-CHARTER')
    assert.equal(submitted.city, 'Beijing')
    assert.equal(submitted.serviceDetails.vehicle, 'mpv')
    assert.match(submitted.notes, /Executive MPV/)
    await page.keyboard.press('Escape')
    await shelf.getByRole('link', { name: 'Buy Now →' }).nth(1).click()
    await page.waitForURL(`**/checkout?product=${productCode}&sku=S7&quantity=1`)
  }
})

test('private charter without active SKUs keeps See Product Details on #details', async (t) => {
  for (const [width, height, size] of [[1440, 1000, 'desktop'], [390, 844, 'mobile']]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    t.after(() => page.context().close())
    await page.route('**/web-api/commerce/catalog/products/*', r => r.fulfill({ json: {
      code: 200,
      data: { product: { productCode: 'TRAVEL-PRIVATE-CHARTER', name: 'Private Charter', category: 'travel' }, skus: [] },
    } }))
    await page.goto(new URL('/product/private-charter?product=TRAVEL-PRIVATE-CHARTER', base).href)
    await page.locator('#details').waitFor()
    const detailsLink = page.getByRole('link', { name: /See Product Details/ })
    assert.equal(await detailsLink.getAttribute('href'), '#details')
    if (size === 'mobile') {
      await detailsLink.focus()
      await page.keyboard.press('Enter')
    } else {
      await detailsLink.click()
    }
    await page.waitForFunction(() => {
      const section = document.querySelector('#details')
      const navbar = document.querySelector('.navbar')
      const top = section?.getBoundingClientRect().top
      const navBottom = navbar?.getBoundingClientRect().bottom
      const offset = section && parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(section).scrollMarginTop)
      return location.hash === '#details' && top !== undefined && navBottom !== undefined && offset !== undefined && top >= navBottom && Math.abs(top - offset) < 3
    })
  }
})

test('private charter retries a failed SSR catalog request once on the client', async (t) => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 })
  t.after(() => page.context().close())
  let attempts = 0
  const product = { productCode: 'TRAVEL-PRIVATE-CHARTER-RETRY', name: 'Retry Private Charter', category: 'travel', cityLabel: 'Beijing', landingPath: '/product/private-charter' }
  await page.route('**/web-api/commerce/catalog/products/*', r => {
    attempts++
    return r.fulfill({ json: { code: 200, data: { product, skus: [{ skuCode: 'S5', name: 'Comfort Sedan', price: 128, enabled: true, specifications: [] }] } } })
  })
  await page.goto(new URL('/product/private-charter?product=TRAVEL-PRIVATE-CHARTER-RETRY#bookable', base).href)
  await page.locator('.bookable .bk-card').first().waitFor()
  assert.equal(await page.locator('.bookable .bk-card').count(), 1)
  assert.equal(attempts, 1)
  await page.waitForFunction(() => {
    const section = document.querySelector('#bookable')
    const navbar = document.querySelector('.navbar')
    const top = section?.getBoundingClientRect().top
    const navBottom = navbar?.getBoundingClientRect().bottom
    const offset = section && parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(section).scrollMarginTop)
    return location.hash === '#bookable' && top !== undefined && navBottom !== undefined && offset !== undefined && top >= navBottom && Math.abs(top - offset) < 3
  })
})

test('private charter stops retrying after one continuous failure', async (t) => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 })
  t.after(() => page.context().close())
  let attempts = 0
  await page.route('**/web-api/commerce/catalog/products/*', r => {
    attempts++
    return r.fulfill({ status: 503, json: { code: 503, msg: 'persistent' } })
  })
  await page.goto(new URL('/product/private-charter?product=TRAVEL-PRIVATE-CHARTER-MISSING', base).href)
  await page.waitForTimeout(800)
  assert.ok(attempts <= 2, `continuous failure requested ${attempts} times`)
})
