import assert from 'node:assert/strict'
import test from 'node:test'
import { activeTravelSkus, charterSkuCopy, guideSkuCopy, safeTravelCoverUrl, travelCardsForCity, travelCategoryForProducts, travelCities, travelCoverFamilyCode, travelLandingPath, travelPriceUnit, travelProductQuery } from '../app/utils/travelCatalog.ts'

test('Travel cities come from displayed cards, with strict nationwide and city filtering', () => {
  const cards = [
    { name: 'Nationwide A' },
    { name: 'Shanghai', cityCode: 'SH', cityLabel: 'Shanghai', citySort: 2 },
    { name: 'Nationwide B', cityCode: null },
    { name: 'Beijing Charter', cityCode: 'BJ', cityLabel: 'Beijing', citySort: 2 },
    { name: 'Beijing Guide', cityCode: 'BJ', cityLabel: 'Beijing', citySort: 2 },
    { name: 'Chengdu', cityCode: 'CD', cityLabel: 'Chengdu' },
    { name: 'Unlabeled', cityCode: 'XA' },
  ]
  assert.deepEqual(travelCities(cards).map(city => city.id), ['BJ', 'SH', 'CD', 'XA'])
  assert.deepEqual(travelCardsForCity(cards, '').map(card => card.name), ['Nationwide A', 'Nationwide B'])
  assert.deepEqual(travelCardsForCity(cards, 'BJ').map(card => card.name), ['Beijing Charter', 'Beijing Guide'])
  assert.deepEqual(travelCardsForCity([{ name: 'Beijing', cityCode: ' BJ ' }, { name: 'Shanghai', cityCode: 'SH' }], ' BJ '), [{ name: 'Beijing', cityCode: ' BJ ' }])
  assert.deepEqual(travelCardsForCity(cards, 'UNKNOWN'), [])
  assert.deepEqual(travelCardsForCity([{ name: 'City', cityCode: 'BJ' }], ''), [])
  assert.deepEqual(travelCardsForCity([{ name: 'Nationwide', cityCode: '   ' }], '   '), [{ name: 'Nationwide', cityCode: '   ' }])
  assert.deepEqual(travelCardsForCity([], 'BJ'), [])
  assert.equal(travelCities([{ cityCode: 'BJ', cityLabel: 'Beijing', citySort: 2 }, { cityCode: 'BJ', citySort: 1 }])[0].label, 'Beijing')
  assert.equal(travelCities([{ cityCode: 'BJ', cityLabel: 'BJ', citySort: 1 }, { cityCode: 'BJ', cityLabel: 'Beijing', citySort: 2 }])[0].label, 'Beijing')
})

test('Travel landing links preserve other query parameters and fragments', () => {
  assert.equal(travelLandingPath('TRAVEL-PRIVATE-CHARTER', '/product/private-charter?unused=1'), '/product/private-charter')
  assert.equal(travelLandingPath('CHARTER/BJ', '/product/private-charter/bj?ref=1&product=stale#details'), '/product/private-charter?ref=1&product=CHARTER%2FBJ#details')
  assert.equal(travelLandingPath('GUIDE/BJ', '/product/local-guide?ref=1&product=stale#details'), '/product/local-guide?ref=1&product=GUIDE%2FBJ#details')
  assert.equal(travelLandingPath('OTHER', '//elsewhere.test/path'), undefined)
  assert.equal(travelLandingPath('TRAVEL-LOCAL-GUIDE', '/product/local-guide?ref=1'), '/product/local-guide')
  assert.equal(travelLandingPath('TRAVEL-LOCAL-GUIDE'), '/product/local-guide')
  assert.equal(travelLandingPath('CHINA-SIM', '/product/china-sim'), '/product/china-sim')
  assert.equal(travelLandingPath('TRAVEL-AIRPORT-PICKUP', '/product/airport-pickup'), '/product/airport-pickup')
  assert.equal(travelLandingPath('GUIDE/BJ', '/\t/['), undefined)
  assert.equal(travelCoverFamilyCode('GUIDE/BJ', '/product/local-guide'), 'TRAVEL-LOCAL-GUIDE')
  assert.equal(travelCoverFamilyCode('TRAVEL-LOCAL-GUIDE'), 'TRAVEL-LOCAL-GUIDE')
  assert.equal(travelCoverFamilyCode('CHARTER/BJ', '/product/private-charter'), 'TRAVEL-PRIVATE-CHARTER')
  assert.equal(travelCoverFamilyCode('OTHER', '//elsewhere.test/product/local-guide'), 'TRAVEL-PRIVATE-CHARTER')
  assert.equal(safeTravelCoverUrl('//evil.example/x'), undefined)
  assert.equal(safeTravelCoverUrl('/images/card.webp'), '/images/card.webp')
  assert.equal(travelProductQuery([' GUIDE/BJ ', 'ignored']), 'GUIDE/BJ')
  assert.equal(travelProductQuery('  '), '')
})

test('Charter retains legacy SKUs without an enabled flag and hides internal specifications', () => {
  const old = { skuCode: 'LEGACY', name: 'Legacy', price: 128, specifications: [] }
  const enabled = { ...old, skuCode: 'FIRST', sort: 1, enabled: true }
  const disabled = { ...enabled, skuCode: 'OFF', enabled: false }
  assert.deepEqual(activeTravelSkus([old, disabled, enabled]), [enabled, old])
  assert.equal(charterSkuCopy(old).unit, 'per vehicle · 8H standard')
  const specs = [
    { key: 'vehicleType', label: 'Vehicle', value: 'Executive MPV' },
    { key: 'duration', label: 'Duration', value: '8 hours' },
    { key: 'vehicleId', label: 'ID', value: 'secret' },
    { key: 'luggage', label: 'Luggage', value: '4 bags' },
  ]
  assert.deepEqual(charterSkuCopy({ ...enabled, specifications: specs }), {
    subtitle: undefined, badge: 'Executive MPV', unit: '8 hours', extra: [specs[3]],
  })
  assert.equal(charterSkuCopy({ ...enabled, specifications: [{ key: 'hybrid', label: 'Hybrid', value: 'Yes' }, { key: 'valid', label: 'Valid', value: 'Yes' }, { key: 'paid', label: 'Paid', value: 'Yes' }, { key: 'kid', label: 'Kid', value: 'No' }] }).extra.length, 3)
  assert.equal(travelPriceUnit(true, 'per plan, from'), 'per plan, from')
  assert.equal(travelPriceUnit(true, ''), 'from')
  assert.equal(travelCategoryForProducts([
    { productCode: 'CHINA-SIM', category: 'SIM' },
    { productCode: 'TRAVEL-PRIVATE-CHARTER-BJ', category: 'travel' },
  ], ['CHINA-SIM', 'TRAVEL-PRIVATE-CHARTER-BJ']), 'travel')
})

test('Guide uses language specs, preserves subtitle and duration priority, and ignores internal keys', () => {
  const sku = { skuCode: 'QA-GUIDE', name: 'Private guide', price: 168 }
  const specs = [
    { key: 'subtitle', label: 'Subtitle', value: 'Private walking tour' },
    { key: ' LANG ', label: 'Language', value: ' ES · Spanish ' },
    { key: 'basis', label: 'Billing', value: 'per party' },
    { key: 'duration', label: 'Duration', value: '8 hours' },
    { key: 'group_size', label: 'Group size', value: 'Up to 6' },
    { key: 'languageCode', label: 'Internal language', value: 'internal' },
  ]
  assert.deepEqual(guideSkuCopy({ ...sku, specifications: specs }), {
    subtitle: 'Private walking tour', badge: 'ES · Spanish', unit: '8 hours', extra: [specs[2], specs[4]],
  })
  assert.equal(guideSkuCopy({ ...sku, specifications: [{ key: 'spec', label: 'Language', value: 'ZH · Mandarin' }] }).badge, 'ZH · Mandarin')
  assert.equal(guideSkuCopy(sku).unit, 'per day · 8H standard')
  assert.equal(travelCategoryForProducts([
    { productCode: 'CHINA-SIM', category: 'sim' },
    { productCode: 'TRAVEL-LOCAL-GUIDE', category: 'city-services' },
  ], ['CHINA-SIM', 'TRAVEL-PRIVATE-CHARTER', 'TRAVEL-LOCAL-GUIDE']), 'city-services')
})
