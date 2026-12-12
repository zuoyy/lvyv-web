import assert from 'node:assert/strict'
import test from 'node:test'
import {
  citiesCatalogResultState,
  citiesCatalogStartState,
  citiesPriceView,
  mapClassicActivity,
  signatureCardDetails,
  signatureContent,
  signatureLandingPath,
  signatureRoutes,
} from '../app/utils/citiesPage.ts'

test('Signature routes keep the six agreed product mappings and prototype layout', () => {
  assert.deepEqual(signatureRoutes.map(route => route.code), [
    'ENC-XA-ANCIENT-PHARMACY',
    'ENC-BJ-CHINA-RITUAL',
    'ENC-XA-WRIST-PHARMACY-DAY',
    'ENC-XA-SILK-ROAD-FIX',
    'ENC-BJ-WRIST-TCM-DAY',
    'ENC-BJ-NEW-FACE-SAME-DAY',
  ])
  assert.deepEqual(signatureRoutes.map(route => route.layout), ['hero', 'tall', 'mini', 'mini', 'mini', 'mini'])
  assert.deepEqual(signatureRoutes.map(route => route.titleEmphasis || ''), ['pharmacy', 'ritual', '', 'repair', '', 'same day'])
})

test('Signature catalog price status covers loading, available, unavailable, refresh retention and recovery', () => {
  const product = { productCode: 'ENC-BJ-CHINA-RITUAL', lowestPrice: 532, currency: 'USD', landingPath: '/product/beijing-china-ritual' }
  assert.equal(citiesCatalogStartState(false), 'pending')
  assert.equal(citiesPriceView('pending').value, 'Checking price…')
  assert.deepEqual(citiesPriceView('success', product), { value: 'From $532', available: true })
  assert.deepEqual(citiesPriceView('success', { ...product, lowestPrice: 532.25 }), { value: 'From $532.25', available: true })
  assert.equal(signatureLandingPath(signatureRoutes[1], product), product.landingPath)
  assert.equal(citiesCatalogStartState(true), 'success')
  assert.equal(citiesCatalogResultState(true, false), 'success')
  assert.deepEqual(citiesPriceView('success', product), { value: 'From $532', available: true })
  assert.equal(citiesCatalogResultState(false, false), 'error')
  assert.deepEqual(citiesPriceView('error'), { value: 'Price unavailable', available: false })
  assert.equal(citiesCatalogResultState(false, true), 'success')
  assert.deepEqual(citiesPriceView('success'), { value: 'Currently unavailable', available: false })
  assert.equal(signatureLandingPath(signatureRoutes[1]), '/wish')
  assert.equal(signatureLandingPath(signatureRoutes[1], { ...product, lowestPrice: undefined }), '/wish')
  assert.equal(signatureLandingPath(signatureRoutes[1], { ...product, landingPath: '', lowestPrice: 532 }), '/product/beijing-china-ritual')
  for (const landingPath of ['https://evil.com', '//evil.com', 'javascript:alert(1)']) {
    assert.equal(signatureLandingPath(signatureRoutes[1], { ...product, landingPath }), '/product/beijing-china-ritual')
  }
  assert.equal(signatureLandingPath(signatureRoutes[1], { ...product, landingPath: '/product/safe\npath' }), '/product/beijing-china-ritual')
  assert.equal(signatureLandingPath(signatureRoutes[1], { ...product, landingPath: '/custom/route?from=cities#details' }), '/custom/route?from=cities#details')
  assert.deepEqual(signatureCardDetails(signatureRoutes[1], 'success'), {
    value: 'Currently unavailable', available: false, priceNote: '', action: 'Write your wish',
  })
  assert.deepEqual(signatureCardDetails(signatureRoutes[1], 'pending'), {
    value: 'Checking price…', available: false, priceNote: '', action: 'Write your wish',
  })
  assert.deepEqual(signatureCardDetails(signatureRoutes[1], 'error'), {
    value: 'Price unavailable', available: false, priceNote: '', action: 'Write your wish',
  })
  assert.deepEqual(signatureCardDetails(signatureRoutes[1], 'success', product), {
    value: 'From $532', available: true, priceNote: 'per person · two nights included', action: 'View details',
  })
})

test('Signature route cards use backend title, subtitle, summary and pipe-delimited tags', () => {
  const route = signatureRoutes[0]
  assert.deepEqual(signatureContent(route, {
    productCode: route.code,
    name: '后台标题',
    subtitle: '后台副标题',
    summary: '后台简介',
    tags: '标签一| 标签二 ||',
  }), {
    title: '后台标题', subtitle: '后台副标题', summary: '后台简介', tags: ['标签一', '标签二'],
  })
  assert.deepEqual(signatureContent(route, { productCode: route.code, name: '后台标题', tags: [] }), {
    title: '后台标题', subtitle: '', summary: '', tags: [],
  })
})

test('Classic activity mapping uses localized fields, hides empty metadata and rejects known non-English records', () => {
  assert.deepEqual(mapClassicActivity({
    activityCode: 'activity_1', language: 'en-US', city: 'Xi’an', title: 'Old City Walk', shareTitle: 'Fallback title',
    shareImageUrl: 'https://cdn.example.com/share.webp', archiveImageUrl: 'https://cdn.example.com/archive.webp',
    durationDescription: '  3 days  ', priceDescription: 'From $800 / person',
  }), {
    code: 'activity_1', image: 'https://cdn.example.com/share.webp', days: '3 days', city: 'Xi’an',
    title: 'Old City Walk', price: 'From $800 / person', href: '/activity/activity_1',
  })
  assert.deepEqual(mapClassicActivity({
    activityCode: 'activity_2', language: 'English', shareTitle: 'English title', archiveImageUrl: 'archive.webp',
  }), {
    code: 'activity_2', image: 'archive.webp', days: '', city: '', title: 'English title', price: '', href: '/activity/activity_2',
  })
  assert.equal(mapClassicActivity({ activityCode: 'activity_3', language: 'zh-CN', title: '中文' }), null)
  assert.equal(mapClassicActivity({ activityCode: 'activity_3', title: '中文行程' }), null)
  assert.equal(mapClassicActivity({ activityCode: 'activity_3', title: 'English title' })?.title, 'English title')
  assert.equal(mapClassicActivity({ activityCode: 'activity/4', title: 'Name' })?.href, '/activity/activity%2F4')
})
