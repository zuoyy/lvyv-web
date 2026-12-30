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

export const normalizeCrispWebsiteId = (value: unknown) => {
  const id = typeof value === 'string' ? value.trim() : ''
  return id === 'false' ? '' : id
}

export const isCrispLauncherVisible = (scrollY: number, chatActive: boolean, _opening = false, unreadCount = 0) =>
  !chatActive && (_opening || scrollY > 620 || unreadCount > 0)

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
  lastLoadedSessionId: string | null
  resetFromSessionId: string | null
  requestSequence: number
}

export const createCrispSyncState = (token: unknown): CrispSyncState => ({
  previousToken: token ? String(token) : null,
  syncedMember: null,
  authenticatedSession: false,
  pendingMember: null,
  resetPending: false,
  lastLoadedSessionId: null,
  resetFromSessionId: null,
  requestSequence: 0
})

export const nextCrispRequestSequence = (state: CrispSyncState) => ++state.requestSequence

export const isCurrentCrispRequest = (state: CrispSyncState, sequence: number, token: unknown, expectedToken: unknown) =>
  state.requestSequence === sequence && String(token || '') === String(expectedToken || '')

export const crispSessionResetStarted = (state: CrispSyncState, payload: CrispMemberPayload | null) => {
  state.resetFromSessionId = state.lastLoadedSessionId
  state.pendingMember = payload
  state.resetPending = true
  state.syncedMember = null
  state.authenticatedSession = false
}

export const crispSessionLoaded = (state: CrispSyncState, sessionId: unknown) => {
  const id = typeof sessionId === 'string' || typeof sessionId === 'number' ? String(sessionId) : ''
  if (!id) return null
  state.lastLoadedSessionId = id
  if (!state.resetPending || (state.resetFromSessionId !== null && id === state.resetFromSessionId)) return null
  const payload = state.pendingMember
  state.pendingMember = null
  state.resetPending = false
  state.resetFromSessionId = null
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
    return { commands }
  }
  if (!nextToken) {
    if (state.resetPending) state.pendingMember = null
    return { commands }
  }
  if (state.resetPending) {
    state.pendingMember = payload
    return { commands }
  }
  if (!payload) return { commands }
  commands.push(...crispMemberCommands(state.syncedMember, payload))
  state.syncedMember = payload
  state.authenticatedSession = true
  return { commands }
}

export type CrispQueue = { push(command: unknown[]): unknown }

export const createCrispPush = (getQueue: () => unknown, setQueue: (queue: unknown[]) => void) => (command: unknown[]) => {
  let queue = getQueue() as CrispQueue | null | undefined
  if (!queue || typeof queue.push !== 'function') {
    queue = [] as unknown as CrispQueue
    setQueue(queue as unknown as unknown[])
  }
  queue.push(command)
}

export const createCrispController = (
  push: (command: unknown[]) => void,
  onChatActive: (active: boolean) => void = () => {},
  initialToken: unknown = null,
  onChatState: (state: { active: boolean, opening: boolean, unreadCount: number }) => void = () => {},
  beforeOpen: () => void = () => {}
) => {
  const state = createCrispSyncState(initialToken)
  let initialized = false
  let disposed = false
  let chatActive = false
  let opening = false
  let unreadCount = 0
  let openTimer: ReturnType<typeof setTimeout> | null = null
  const emitState = () => onChatState({ active: chatActive, opening, unreadCount })
  const setChatActive = (active: boolean) => {
    chatActive = active
    onChatActive(active)
    emitState()
  }
  const setOpening = (value: boolean) => { opening = value; emitState() }
  const clearOpenTimer = () => {
    if (openTimer) clearTimeout(openTimer)
    openTimer = null
  }
  const setIndex = (index: number) => {
    push(['config', 'container:index', [index]])
  }
  const onSessionLoaded = (sessionId: unknown) => {
    if (disposed) return
    const payload = crispSessionLoaded(state, sessionId)
    if (!payload) return
    for (const command of crispMemberCommands(state.syncedMember, payload)) push(command)
    state.syncedMember = payload
    state.authenticatedSession = true
  }
  const onChatOpened = () => {
    if (disposed) return
    clearOpenTimer()
    setOpening(false)
    unreadCount = 0
    setIndex(1150)
    setChatActive(true)
  }
  const onMessageReceived = () => {
    if (disposed || chatActive || opening) return
    unreadCount += 1
    push(['do', 'chat:hide'])
    emitState()
  }
  const hideChat = () => push(['do', 'chat:hide'])
  const onChatClosed = () => {
    if (disposed) return
    clearOpenTimer()
    setOpening(false)
    hideChat()
    setIndex(1050)
    setChatActive(false)
  }
  const rollbackOpening = () => {
    if (disposed) return
    clearOpenTimer()
    if (!opening) return
    setOpening(false)
    setChatActive(false)
    push(['do', 'chat:close'])
    hideChat()
    setIndex(1050)
  }
  return {
    state,
    initialize() {
      if (initialized || disposed) return
      initialized = true
      push(['do', 'chat:close'])
      hideChat()
      setIndex(1050)
      push(['on', 'session:loaded', onSessionLoaded])
      push(['on', 'chat:opened', onChatOpened])
      push(['on', 'chat:closed', onChatClosed])
      push(['on', 'message:received', onMessageReceived])
      emitState()
    },
    openChat() {
      if (!initialized || disposed || chatActive || opening) return
      beforeOpen()
      setIndex(1150)
      setOpening(true)
      push(['do', 'chat:show'])
      push(['do', 'chat:open'])
      openTimer = setTimeout(rollbackOpening, 5000)
    },
    scriptFailed() {
      if (disposed) return
      rollbackOpening()
    },
    sync(token: unknown, payload: CrispMemberPayload | null) {
      if (disposed) return
      const transition = planCrispSync(state, token, payload)
      transition.commands.forEach(push)
      return transition
    },
    dispose() {
      if (!initialized || disposed) return
      disposed = true
      clearOpenTimer()
      push(['off', 'session:loaded'])
      push(['off', 'chat:opened'])
      push(['off', 'chat:closed'])
      push(['off', 'message:received'])
    }
  }
}

const crispTravelAvoidanceRoutes = new Set([
  '/product/flights-hotels',
  '/product/airport-pickup',
  '/product/private-charter',
  '/product/local-guide',
  '/product/dedicated-concierge-consulting-assistance'
])
const crispEncounterAvoidanceRoutes = new Set([
  '/product/beijing-basic-health-checkup',
  '/product/beijing-calligraphy-ink-brush',
  '/product/beijing-dental-cleaning',
  '/product/beijing-dumpling-master-class',
  '/product/beijing-eye-exam-custom-glasses',
  '/product/beijing-gongfu-tea-ceremony',
  '/product/beijing-tcm-pulse-acupuncture',
  '/product/beijing-temple-of-heaven-tai-chi',
  '/product/xian-biang-biang-noodles',
  '/product/xian-direct-moxibustion',
  '/product/xian-hanfu-city-wall-walk',
  '/product/xian-herbal-foot-soak-massage',
  '/product/xian-herbal-market-walk',
  '/product/xian-tang-dynasty-tea-ritual',
  '/product/xian-tcm-pulse-acupuncture',
  '/product/xian-terracotta-clay-craft'
])

export const crispBottomAvoidance = (path: string) => {
  const normalized = path.replace(/\/+$/, '')
  if (crispTravelAvoidanceRoutes.has(normalized)) return 'travel'
  if (crispEncounterAvoidanceRoutes.has(normalized)) return 'encounter'
  if (normalized === '/wish') return 'wish'
  return undefined
}
