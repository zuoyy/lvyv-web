export type CatalogStatus = 'idle' | 'pending' | 'success' | 'error'

export type CatalogRefreshResult = 'success' | 'error'

interface PriceProduct {
  lowestPrice?: number
  currency?: string
}

export interface EncounterPriceView {
  value: string
  showUnit: boolean
}

export function catalogRefreshState(hasCatalog: boolean, result: CatalogRefreshResult): CatalogStatus {
  if (result === 'success') return 'success'
  return hasCatalog ? 'success' : 'error'
}

export function catalogRefreshStartState(hasCatalog: boolean): CatalogStatus {
  return hasCatalog ? 'success' : 'pending'
}

export function encounterCardAction(price: EncounterPriceView): string {
  return price.value === 'Currently unavailable' ? 'View details' : 'Book this one'
}

export function encounterPriceView(quoted: boolean, status: CatalogStatus, product?: PriceProduct): EncounterPriceView {
  if (quoted) return { value: 'Quoted', showUnit: true }
  if (status === 'idle' || status === 'pending') return { value: 'Checking price…', showUnit: false }

  if (typeof product?.lowestPrice === 'number' && Number.isFinite(product.lowestPrice) && product.lowestPrice >= 0) {
    const maximumFractionDigits = Number.isInteger(product.lowestPrice) ? 0 : 2
    const options: Intl.NumberFormatOptions = {
      style: 'currency',
      currency: product.currency || 'USD',
      minimumFractionDigits: maximumFractionDigits,
      maximumFractionDigits,
    }

    try {
      return { value: new Intl.NumberFormat('en-US', options).format(product.lowestPrice), showUnit: true }
    } catch {
      return { value: new Intl.NumberFormat('en-US', { ...options, currency: 'USD' }).format(product.lowestPrice), showUnit: true }
    }
  }

  return { value: status === 'error' ? 'Price unavailable' : 'Currently unavailable', showUnit: false }
}
