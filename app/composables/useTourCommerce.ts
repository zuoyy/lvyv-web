export interface AccountPage<T> { list: T[]; total: number; page: number; size: number }

export type PaymentChannel = 'GOOGLE_PAY' | 'APPLE_PAY' | 'CREDIT_CARD' | 'WECHAT_PAY' | 'ALIPAY'
export type PaymentStatus = 'CREATED' | 'PENDING' | 'UNKNOWN' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED' | 'REVIEW_REQUIRED'
export interface PaymentChannelView { channel: PaymentChannel; name: string; enabled: boolean }
export interface PaymentChannelOptionView {
  channel: PaymentChannel
  name: string
  enabled: boolean
  sdkUrl: string
  sandbox: boolean
  initConfig: Record<string, unknown>
}
export interface PaymentOptionsView {
  billingRequired?: boolean
  activePayment?: PaymentView | null
  channels: PaymentChannelOptionView[]
}
export interface BillingDetails {
  firstName: string
  lastName: string
  email: string
  phone: string
  country: string
  state: string
  city?: string
  address?: string
  zip?: string
}
export interface PaymentView {
  orderNo?: string
  paymentNo: string
  provider: string
  channel: string
  methods?: string
  currency: string
  amount: string | number
  status: PaymentStatus
  providerPaymentId?: string
  redirectUrl?: string
  billingMasked?: string
  failureCode?: string
  failureMessage?: string
  paidTime?: string
  expireTime?: string
  createTime?: string
  updateTime?: string
  session?: { sdkUrl: string; sdkType: 'CREDIT_CARD' | 'GOOGLE_PAY' | 'APPLE_PAY'; sandbox: boolean; fields: Record<string, string>; initConfig: Record<string, unknown>; threeDsUrl?: string | null }
}

export const useTourCommerce = () => {
  const auth = useMemberAuth()
  return {
    listPaymentChannels: (clientType = 'DESKTOP_WEB') => auth.request<PaymentChannelView[]>(`/commerce/payments/channels?clientType=${encodeURIComponent(clientType)}`, undefined, 'GET'),
    createPayment: (orderNo: string, channel: PaymentChannel, clientType: 'DESKTOP_WEB' | 'MOBILE_WEB' | 'WECHAT_BROWSER') =>
      auth.request<PaymentView>(`/commerce/orders/${encodeURIComponent(orderNo)}/payments`, { channel, clientType }),
    currentOrderPayment: (orderNo: string) => auth.request<PaymentView | null>(`/commerce/orders/${encodeURIComponent(orderNo)}/payments/current`, undefined, 'GET'),
    getPaymentOptions: (orderNo: string, clientType = 'DESKTOP_WEB') =>
      auth.request<PaymentOptionsView>(`/commerce/orders/${encodeURIComponent(orderNo)}/payments/options?clientType=${encodeURIComponent(clientType)}`, undefined, 'GET'),
    issueEmbeddedSession: (paymentNo: string) => auth.request<PaymentView>(`/commerce/payments/${encodeURIComponent(paymentNo)}/embedded-session`, {}),
    abortEmbeddedSession: (paymentNo: string) => auth.request<PaymentView>(`/commerce/payments/${encodeURIComponent(paymentNo)}/embedded-session/abort`, {}),
    getPayment: (paymentNo: string) => auth.request<PaymentView>(`/commerce/payments/${encodeURIComponent(paymentNo)}`, undefined, 'GET'),
  }
}
