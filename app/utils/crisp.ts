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

export const normalizeCrispWebsiteId = (value: unknown) => typeof value === 'string' ? value.trim() : ''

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
    || (isValidCrispEmail(email) ? email.split('@')[0] : '')
  const avatar = String(member.avatarUrl ?? '').trim()
  return {
    ...(isValidCrispEmail(email) ? { email } : {}),
    ...(nickname ? { nickname } : {}),
    ...(isValidCrispAvatarUrl(avatar) ? { avatar } : {}),
    memberId: String(member.id).trim()
  }
}

export const shouldResetCrispSession = (wasAuthenticated: boolean, previousToken: unknown, nextToken: unknown, previousMemberId: unknown, nextMemberId: unknown) => {
  if (!Boolean(previousToken)) return false
  if (!Boolean(nextToken)) return true
  if (wasAuthenticated && String(previousToken) !== String(nextToken)) return true
  return previousMemberId !== undefined && nextMemberId !== undefined && String(previousMemberId) !== String(nextMemberId)
}

export interface CrispSyncState {
  previousToken: string | null
  syncedMember: CrispMemberPayload | null
  authenticatedSession: boolean
  pendingMember: CrispMemberPayload | null
  resetPending: boolean
  requestSequence: number
}

export const createCrispSyncState = (token: unknown): CrispSyncState => ({
  previousToken: token ? String(token) : null,
  syncedMember: null,
  authenticatedSession: false,
  pendingMember: null,
  resetPending: false,
  requestSequence: 0
})

export const nextCrispRequestSequence = (state: CrispSyncState) => ++state.requestSequence

export const isCurrentCrispRequest = (state: CrispSyncState, sequence: number, token: unknown, expectedToken: unknown) =>
  state.requestSequence === sequence && String(token || '') === String(expectedToken || '')

export const crispSessionResetStarted = (state: CrispSyncState, payload: CrispMemberPayload | null) => {
  state.pendingMember = payload
  state.resetPending = true
  state.syncedMember = null
  state.authenticatedSession = false
}

export const crispSessionLoaded = (state: CrispSyncState) => {
  const payload = state.pendingMember
  state.pendingMember = null
  state.resetPending = false
  return payload
}

export const crispMemberCommands = (previous: CrispMemberPayload | null, payload: CrispMemberPayload) => [
  ...(previous?.email !== payload.email && payload.email ? [['set', 'user:email', [payload.email]]] : []),
  ...(previous?.nickname !== payload.nickname && payload.nickname ? [['set', 'user:nickname', [payload.nickname]]] : []),
  ...(previous?.avatar !== payload.avatar && payload.avatar ? [['set', 'user:avatar', [payload.avatar]]] : []),
  ...(previous?.memberId !== payload.memberId ? [['set', 'session:data', [[['member_id', payload.memberId]]]]] : [])
] as unknown[][]

export const planCrispSync = (state: CrispSyncState, token: unknown, payload: CrispMemberPayload | null) => {
  const commands: unknown[][] = []
  const nextToken = token ? String(token) : null
  const reset = !state.resetPending && shouldResetCrispSession(
    state.authenticatedSession, state.previousToken, nextToken,
    state.syncedMember?.memberId, payload?.memberId
  )
  state.previousToken = nextToken
  if (reset) {
    crispSessionResetStarted(state, nextToken ? payload : null)
    commands.push(['do', 'session:reset'])
    return { commands, registerLoaded: true }
  }
  if (!nextToken) {
    if (state.resetPending) state.pendingMember = null
    return { commands, registerLoaded: false }
  }
  if (state.resetPending) {
    state.pendingMember = payload
    return { commands, registerLoaded: false }
  }
  if (!payload) return { commands, registerLoaded: false }
  commands.push(...crispMemberCommands(state.syncedMember, payload))
  state.syncedMember = payload
  state.authenticatedSession = true
  return { commands, registerLoaded: false }
}

const crispTravelAvoidanceRoutes = new Set([
  '/product/flights-hotels',
  '/product/airport-pickup',
  '/product/private-charter',
  '/product/local-guide',
  '/product/dedicated-concierge-consulting-assistance'
])

const normalizeCrispPath = (path: string) => {
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path
  return normalized
}

export const crispNeedsMobileBottomAvoidance = (path: string) => {
  const normalized = normalizeCrispPath(path)
  return normalized === '/wish' || crispTravelAvoidanceRoutes.has(normalized)
}

export const crispBottomAvoidanceOffset = (path: string, width: number) => {
  const normalized = normalizeCrispPath(path)
  if (crispTravelAvoidanceRoutes.has(normalized)) return width <= 900 ? 'calc(188px + env(safe-area-inset-bottom))' : '104px'
  if (normalized === '/wish' && width <= 650) return 'calc(112px + env(safe-area-inset-bottom))'
  return '20px'
}
