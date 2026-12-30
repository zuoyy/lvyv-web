import type { CatalogProduct, CatalogSku } from '../composables/useCommerce'

export const charterProductCode = 'TRAVEL-PRIVATE-CHARTER'
export const charterPath = '/product/private-charter'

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

export function travelLandingPath(productCode: string, landingPath?: string | null) {
  if (productCode.toUpperCase() === charterProductCode) return charterPath
  if (!landingPath || !/^\/(?![\\/])/.test(landingPath)) return undefined
  const url = new URL(landingPath, 'https://catalog.invalid')
  if (url.origin !== 'https://catalog.invalid') return undefined
  if (url.pathname !== charterPath && !url.pathname.startsWith(charterPath + '/')) return url.pathname + url.search + url.hash
  if (productCode.toUpperCase() === charterProductCode) return charterPath
  url.pathname = charterPath
  url.searchParams.set('product', productCode)
  return url.pathname + url.search + url.hash
}

export function activeCharterSkus(skus: readonly CatalogSku[] = []) {
  return skus.filter(sku => sku.enabled !== false).sort((a, b) => (a.sort ?? Infinity) - (b.sort ?? Infinity))
}

export function charterSkuCopy(sku: CatalogSku) {
  const specs = (sku.specifications ?? []).filter((spec) => {
    if (!spec || typeof spec.key !== 'string' || !spec.key.trim()) return false
    if (typeof spec.label !== 'string' || !spec.label.trim() || typeof spec.value !== 'string' || !spec.value.trim()) return false
    const key = spec.key.trim()
    return !/(?:^|[_\s-])(?:id|code|sku|internal)(?:$|[_\s-])|^(?:sku|internal)/i.test(key)
      && !/(?:Id|Code|ID|Sku)$/.test(key)
  })
  const get = (...keys: string[]) => keys.map(key => specs.find(spec => spec.key.trim().toLowerCase() === key)?.value.trim()).find(Boolean)
  const subtitle = get('subtitle', 'summary', 'description')
  const badge = get('vehicle', 'vehicle_type', 'vehicletype', 'model', 'seats', 'capacity', 'spec', 'badge')
  const unit = get('unit', 'basis', 'duration') ?? 'per vehicle · 8H standard'
  const usedKeys = new Set<string>()
  const extra = specs.filter(spec => {
    const key = spec.key.trim().toLowerCase()
    if (usedKeys.has(key) || [subtitle, badge, unit].includes(spec.value.trim())) return false
    usedKeys.add(key)
    return true
  }).slice(0, 3)
  return { subtitle, badge, unit, extra }
}
