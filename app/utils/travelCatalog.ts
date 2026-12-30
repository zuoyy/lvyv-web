import type { CatalogProduct, CatalogSku } from '../composables/useCommerce'

export const charterProductCode = 'TRAVEL-PRIVATE-CHARTER'
export const charterPath = '/product/private-charter'
export const guideProductCode = 'TRAVEL-LOCAL-GUIDE'
export const guidePath = '/product/local-guide'

const bookableFamilies = [
  { code: charterProductCode, path: charterPath },
  { code: guideProductCode, path: guidePath },
]

type TravelCity = Pick<CatalogProduct, 'cityCode' | 'cityLabel' | 'citySort'>

export function safeTravelCoverUrl(value: unknown) {
  const url = typeof value === 'string' ? value.trim() : ''
  return /^https?:\/\//i.test(url) || /^\/(?![\\/])/.test(url) ? url : undefined
}

export function travelPriceUnit(hasPrice: boolean, existing?: string | null) {
  return existing?.trim() || (hasPrice ? 'from' : 'per day')
}

export function travelCategoryForProducts(
  products: readonly Pick<CatalogProduct, 'productCode' | 'category'>[],
  localCodes: readonly (string | undefined)[],
) {
  const charter = products.find(product => product.productCode.toUpperCase() === charterProductCode)?.category?.trim()
  if (charter) return charter
  for (const code of localCodes) {
    if (!code || !/^TRAVEL-/i.test(code) || code.toUpperCase() === charterProductCode) continue
    const category = products.find(product => product.productCode.toUpperCase() === code.toUpperCase())?.category?.trim()
    if (category) return category
  }
  return 'travel'
}

export function normalizedTravelCity(card: TravelCity) {
  const cityCode = typeof card.cityCode === 'string' ? card.cityCode.trim() : ''
  const cityLabel = typeof card.cityLabel === 'string' ? card.cityLabel.trim() : ''
  return { cityCode, cityLabel: cityLabel || cityCode }
}

export function travelCities(cards: readonly TravelCity[]) {
  const cities = new Map<string, { id: string; label: string; sort: number }>()
  for (const card of cards) {
    const { cityCode, cityLabel } = normalizedTravelCity(card)
    if (!cityCode || !cityLabel) continue
    const citySort = card.citySort
    const sort = typeof citySort === 'number' && Number.isFinite(citySort) ? citySort : Infinity
    const existing = cities.get(cityCode)
    if (!existing) cities.set(cityCode, { id: cityCode, label: cityLabel, sort })
    else if (existing.label === cityCode && cityLabel !== cityCode) cities.set(cityCode, { ...existing, label: cityLabel, sort: Math.min(existing.sort, sort) })
    else if (sort < existing.sort) {
      const label = cityLabel === cityCode && existing.label !== cityCode ? existing.label : cityLabel
      cities.set(cityCode, { id: cityCode, label, sort })
    }
  }
  return [...cities.values()].sort((a, b) => a.sort - b.sort || a.label.localeCompare(b.label, 'en'))
}

export function travelCardsForCity<T extends TravelCity>(cards: readonly T[], city: string) {
  const target = city.trim()
  return target ? cards.filter(card => normalizedTravelCity(card).cityCode === target) : cards.filter(card => !normalizedTravelCity(card).cityCode)
}

function localTravelUrl(landingPath?: string | null) {
  if (!landingPath || !/^\/(?![\\/])/.test(landingPath)) return undefined
  if (/[\u0000-\u001f\u007f]/.test(landingPath)) return undefined
  try {
    const url = new URL(landingPath, 'https://catalog.invalid')
    return url.origin === 'https://catalog.invalid' ? url : undefined
  } catch {
    return undefined
  }
}

function bookableFamily(productCode: string, pathname?: string) {
  return bookableFamilies.find(family => family.code === productCode.toUpperCase())
    ?? bookableFamilies.find(family => pathname === family.path || pathname?.startsWith(family.path + '/'))
}

export function travelCoverFamilyCode(productCode: string, landingPath?: string | null) {
  return bookableFamily(productCode, localTravelUrl(landingPath)?.pathname)?.code ?? charterProductCode
}

export function travelLandingPath(productCode: string, landingPath?: string | null) {
  const url = localTravelUrl(landingPath)
  const family = bookableFamily(productCode, url?.pathname)
  if (family?.code === productCode.toUpperCase()) return family.path
  if (!url) return undefined
  if (family) {
    url.pathname = family.path
    url.searchParams.set('product', productCode)
  }
  return url.pathname + url.search + url.hash
}

export function travelProductQuery(value: string | null | (string | null)[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() || ''
}

export function activeTravelSkus(skus: readonly CatalogSku[] = []) {
  return skus.filter(sku => sku.enabled !== false).sort((a, b) => (a.sort ?? Infinity) - (b.sort ?? Infinity))
}

export function charterSkuCopy(sku: CatalogSku) {
  return travelSkuCopy(sku, ['vehicle', 'vehicle_type', 'vehicletype', 'model', 'seats', 'capacity', 'spec', 'badge'], ['unit', 'basis', 'duration'], 'per vehicle · 8H standard')
}

export function guideSkuCopy(sku: CatalogSku) {
  return travelSkuCopy(sku, ['language', 'lang', 'spec'], ['unit', 'duration', 'basis'], 'per day · 8H standard')
}

function travelSkuCopy(sku: CatalogSku, badgeKeys: string[], unitKeys: string[], fallbackUnit: string) {
  const specs = (sku.specifications ?? []).filter((spec) => {
    if (!spec || typeof spec.key !== 'string' || !spec.key.trim()) return false
    if (typeof spec.label !== 'string' || !spec.label.trim() || typeof spec.value !== 'string' || !spec.value.trim()) return false
    const key = spec.key.trim()
    return !/(?:^|[_\s-])(?:id|code|sku|internal)(?:$|[_\s-])|^(?:sku|internal)/i.test(key)
      && !/(?:Id|Code|ID|Sku)$/.test(key)
  })
  const get = (...keys: string[]) => keys.map(key => specs.find(spec => spec.key.trim().toLowerCase() === key)?.value.trim()).find(Boolean)
  const subtitle = get('subtitle', 'summary', 'description')
  const badge = get(...badgeKeys)
  const unit = get(...unitKeys) ?? fallbackUnit
  const usedKeys = new Set<string>()
  const extra = specs.filter(spec => {
    const key = spec.key.trim().toLowerCase()
    if (usedKeys.has(key) || [subtitle, badge, unit].includes(spec.value.trim())) return false
    usedKeys.add(key)
    return true
  }).slice(0, 3)
  return { subtitle, badge, unit, extra }
}
