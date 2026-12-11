export const CHRISTMAS_PRODUCT_CODE = 'CHRISTMAS-2027-BUNDLE'
export const CHRISTMAS_SKU_CODE = 'CHRISTMAS-2027-BUNDLE-STD'
export const CHRISTMAS_FALLBACK_PRICE = 69

export interface ChristmasSku {
  skuCode: string
  price: number
  enabled?: boolean
}

export function selectChristmasSku(skus: readonly ChristmasSku[] = []) {
  return skus.find(sku => sku.skuCode === CHRISTMAS_SKU_CODE && sku.enabled !== false)
}

export function christmasInitialStep(isAuthenticated: boolean) {
  return isAuthenticated ? 2 : 1
}

export function christmasOrderPayload(input: {
  price: number
  contact: Record<string, string>
  checkoutRequestId: string
}) {
  return {
    productCode: CHRISTMAS_PRODUCT_CODE,
    skuCode: CHRISTMAS_SKU_CODE,
    quantity: 1,
    confirmedAmount: input.price,
    contact: input.contact,
    checkoutRequestId: input.checkoutRequestId,
  }
}
