import assert from 'node:assert/strict'
import test from 'node:test'
import { activeCharterSkus, charterSkuCopy, safeTravelCoverUrl, travelCardsForCity, travelCategoryForProducts, travelCities, travelLandingPath, travelPriceUnit } from '../app/utils/travelCatalog.ts'

test('Travel cities come from displayed cards, with strict nationwide and city filtering', () => {
  const cards = [
    { name: 'Nationwide A' },
    { name: 'Shanghai', cityCode: 'SH', cityLabel: 'Shanghai', citySort: 2 },
    { name: 'Nationwide B', cityCode: null },
    { name: 'Beijing A', cityCode: 'BJ', cityLabel: 'Beijing', citySort: 2 },
    { name: 'Beijing B', cityCode: 'BJ', cityLabel: 'Beijing', citySort: 2 },
    { name: 'Chengdu', cityCode: 'CD', cityLabel: 'Chengdu' },
    { name: 'Unlabeled', cityCode: 'XA' },
  ]
  assert.deepEqual(travelCities(cards).map(city => city.id), ['BJ', 'SH', 'CD', 'XA'])
  assert.deepEqual(travelCardsForCity(cards, '').map(card => card.name), ['Nationwide A', 'Nationwide B'])
  assert.deepEqual(travelCardsForCity(cards, 'BJ').map(card => card.name), ['Beijing A', 'Beijing B'])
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
  assert.equal(travelLandingPath('OTHER', '/product/local-guide?ref=1'), '/product/local-guide?ref=1')
  assert.equal(travelLandingPath('OTHER', '//elsewhere.test/path'), undefined)
  assert.equal(travelLandingPath('TRAVEL-LOCAL-GUIDE', '/product/local-guide?ref=1'), '/product/local-guide?ref=1')
  assert.equal(safeTravelCoverUrl('//evil.example/x'), undefined)
  assert.equal(safeTravelCoverUrl('/images/card.webp'), '/images/card.webp')
})

test('Charter retains legacy SKUs without an enabled flag and hides internal specifications', () => {
  const old = { skuCode: 'LEGACY', name: 'Legacy', price: 128, specifications: [] }
  const enabled = { ...old, skuCode: 'FIRST', sort: 1, enabled: true }
  const disabled = { ...enabled, skuCode: 'OFF', enabled: false }
  assert.deepEqual(activeCharterSkus([old, disabled, enabled]), [enabled, old])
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
