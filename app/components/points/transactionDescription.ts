import type { Transaction } from './types'

type Locale = 'en-US' | 'zh-CN'
type LocalizedDescription = Record<Locale, string>

const rewardDescriptions: Record<string, LocalizedDescription> = {
  DAILY_LOGIN: { 'en-US': 'Points reward: Daily login', 'zh-CN': '积分奖励：每日登录' },
  REGISTER_SUCCESS: { 'en-US': 'Points reward: Registration completed', 'zh-CN': '积分奖励：完成注册' },
  WISH_SUBMITTED: { 'en-US': 'Points reward: Wish submitted', 'zh-CN': '积分奖励：提交愿望' },
  PAYMENT_SUCCESS: { 'en-US': 'Points reward: Payment completed', 'zh-CN': '积分奖励：完成支付' },
  CHRISTMAS_BUNDLE_FIRST_PURCHASE: {
    'en-US': 'Points reward: Christmas bundle first purchase',
    'zh-CN': '积分奖励：首次购买圣诞套餐',
  },
  ITINERARY_COMPLETED: { 'en-US': 'Points reward: Trip completed', 'zh-CN': '积分奖励：完成行程' },
}

const revokeDescriptions: Record<string, LocalizedDescription> = {
  CHRISTMAS_BUNDLE_FIRST_PURCHASE: {
    'en-US': 'Points revoked: Christmas bundle refund',
    'zh-CN': '积分追回：圣诞套餐退款',
  },
}

const transactionTitle = (transaction: Transaction, locale: Locale) => {
  if (transaction.changeType === 4) {
    const localizedRevoke = revokeDescriptions[transaction.bizType]
    if (localizedRevoke) return localizedRevoke[locale]
  }

  const localizedReward = transaction.ruleCode ? rewardDescriptions[transaction.ruleCode] : undefined
  if (localizedReward) return localizedReward[locale]
  if (transaction.changeType === 1) return locale === 'zh-CN' ? '积分增加' : 'Points earned'
  if (transaction.changeType === 2) return locale === 'zh-CN' ? '积分使用' : 'Points used'
  return locale === 'zh-CN' ? '积分调整' : 'Points adjustment'
}

export const transactionDescription = (transaction: Transaction, locale: string) => {
  const normalizedLocale: Locale = locale === 'zh-CN' ? 'zh-CN' : 'en-US'
  const localizedRevoke = transaction.changeType === 4 ? revokeDescriptions[transaction.bizType] : undefined
  if (localizedRevoke) return localizedRevoke[normalizedLocale]

  const localizedReward = transaction.ruleCode ? rewardDescriptions[transaction.ruleCode] : undefined
  if (localizedReward) return localizedReward[normalizedLocale]
  return transaction.remark || transactionTitle(transaction, normalizedLocale)
}
