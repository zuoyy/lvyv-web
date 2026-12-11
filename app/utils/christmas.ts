export const CHRISTMAS_PRODUCT_CODE = 'CHRISTMAS-2027-BUNDLE'
export const CHRISTMAS_SKU_CODE = 'CHRISTMAS-2027-BUNDLE-STD'
export const CHRISTMAS_FALLBACK_PRICE = 69
const STATE_CODE_PATTERN = /^[A-Za-z0-9]{1,6}$/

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

export function normalizeChristmasRegionCode(code: string | null | undefined, country: string) {
  const normalized = typeof code === 'string' ? code.trim().toUpperCase() : ''
  const prefix = `${country.trim().toUpperCase()}-`
  return normalized.startsWith(prefix) ? normalized.slice(prefix.length) : normalized
}

export function christmasStateOptions(regions: readonly (readonly [string, string])[], country: string) {
  return regions
    .map(([name, code]) => ({ name, code: normalizeChristmasRegionCode(code, country) }))
    .filter(({ code }) => STATE_CODE_PATTERN.test(code))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
}

export function normalizeChristmasMemberRegion(region: string, country: string) {
  return normalizeChristmasRegionCode(region, country)
}

export function isChristmasOrder(order: { productCode?: string; skuCode?: string; status?: string } | null | undefined) {
  return order?.productCode === CHRISTMAS_PRODUCT_CODE && order.skuCode === CHRISTMAS_SKU_CODE
}

export function christmasPaymentReturnQuery(order: { productCode?: string; skuCode?: string } | undefined) {
  return isChristmasOrder(order) ? { returnTo: '/campaigns/christmas' as const } : {}
}

export function isPaidChristmasOrder(order: { productCode?: string; skuCode?: string; status?: string } | null | undefined) {
  return order?.status === 'PAID' && isChristmasOrder(order)
}

export async function verifyChristmasReturn(input: {
  paymentNo?: string
  orderNo?: string
  getPayment: (paymentNo: string) => Promise<{ status?: string; orderNo?: string }>
  getOrder: (orderNo: string) => Promise<{ orderNo?: string; productCode?: string; skuCode?: string; status?: string; totalAmount?: number }>
}) {
  let orderNo = input.orderNo
  if (input.paymentNo) {
    const payment = await input.getPayment(input.paymentNo)
    if (payment.status !== 'SUCCEEDED' || !payment.orderNo) return undefined
    orderNo = payment.orderNo
  }
  if (!orderNo) return undefined
  const order = await input.getOrder(orderNo)
  return isPaidChristmasOrder(order) ? order : undefined
}

export function christmasReturnPath(order: { orderNo?: string; productCode?: string; skuCode?: string; status?: string } | undefined, returnTo?: unknown) {
  if (returnTo !== '/campaigns/christmas' || !isPaidChristmasOrder(order)) return undefined
  return { path: '/campaigns/christmas', query: { orderNo: order?.orderNo } }
}

export interface ChristmasCheckoutState {
  payloadKey?: string
  requestId?: string
}

export async function submitChristmasCheckout<T extends { orderNo?: string | null; currentAmount?: number | null }>(input: {
  payload: ReturnType<typeof christmasOrderPayload>
  displayedPrice: number
  quote: () => Promise<{ totalAmount: number }>
  create: (payload: ReturnType<typeof christmasOrderPayload>) => Promise<T>
  state: ChristmasCheckoutState
  createRequestId: () => string
}) {
  const quote = await input.quote()
  if (quote.totalAmount !== input.displayedPrice) {
    input.state.requestId = undefined
    input.state.payloadKey = undefined
    return { kind: 'price-changed' as const, amount: quote.totalAmount }
  }

  const payload = { ...input.payload, confirmedAmount: quote.totalAmount }
  const payloadKey = JSON.stringify(payload)
  if (input.state.payloadKey !== payloadKey || !input.state.requestId) {
    input.state.payloadKey = payloadKey
    input.state.requestId = input.createRequestId()
  }
  const order = await input.create({ ...payload, checkoutRequestId: input.state.requestId })
  if (!order.orderNo && order.currentAmount != null && order.currentAmount !== input.displayedPrice) {
    input.state.requestId = undefined
    input.state.payloadKey = undefined
    return { kind: 'price-changed' as const, amount: order.currentAmount }
  }
  if (!order.orderNo) return { kind: 'failed' as const }
  input.state.requestId = undefined
  input.state.payloadKey = undefined
  return { kind: 'created' as const, order }
}
