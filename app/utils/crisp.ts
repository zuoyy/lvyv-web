export interface CrispMember {
  id: number | string
  email?: string | null
  nickname?: string | null
  firstName?: string | null
  lastName?: string | null
  avatarUrl?: string | null
}

export interface CrispMemberPayload {
  email?: string
  nickname?: string
  avatar?: string
  memberId: string
}

export const normalizeCrispWebsiteId = (value: unknown) => String(value ?? '').trim()

export const isValidCrispEmail = (value: unknown) => {
  const email = String(value ?? '').trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export const isValidCrispAvatarUrl = (value: unknown) => {
  const avatar = String(value ?? '').trim()
  try {
    return ['http:', 'https:'].includes(new URL(avatar).protocol)
  } catch {
    return false
  }
}

export const crispMemberPayload = (member: CrispMember | null | undefined): CrispMemberPayload | null => {
  if (!member || member.id === null || member.id === undefined || String(member.id).trim() === '') return null
  const email = String(member.email ?? '').trim()
  const nickname = String(member.nickname ?? '').trim()
    || [member.firstName, member.lastName].filter(Boolean).join(' ').trim()
    || (email ? email.split('@')[0] : '')
  const avatar = String(member.avatarUrl ?? '').trim()
  return {
    ...(isValidCrispEmail(email) ? { email } : {}),
    ...(nickname ? { nickname } : {}),
    ...(isValidCrispAvatarUrl(avatar) ? { avatar } : {}),
    memberId: String(member.id)
  }
}

export const crispMemberChanged = (previous: CrispMemberPayload | null, next: CrispMemberPayload | null) =>
  previous?.memberId !== next?.memberId

export const shouldResetCrispSession = (wasAuthenticated: boolean, previousToken: unknown, nextToken: unknown, previousMemberId: unknown, nextMemberId: unknown) =>
  wasAuthenticated && ((Boolean(previousToken) && !Boolean(nextToken)) ||
    (previousMemberId !== undefined && nextMemberId !== undefined && String(previousMemberId) !== String(nextMemberId)))

const crispAvoidanceRoutes = new Set([
  '/wish',
  '/product/flights-hotels',
  '/product/airport-pickup',
  '/product/private-charter',
  '/product/local-guide',
  '/product/dedicated-concierge-consulting-assistance'
])

export const crispNeedsMobileBottomAvoidance = (path: string) => {
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path
  return crispAvoidanceRoutes.has(normalized)
}
