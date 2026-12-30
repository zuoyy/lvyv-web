import {
  crispMemberPayload,
  crispBottomAvoidanceOffset,
  createCrispSyncState,
  crispSessionLoaded,
  crispMemberCommands,
  isCurrentCrispRequest,
  nextCrispRequestSequence,
  normalizeCrispWebsiteId,
  planCrispSync,
  type CrispMemberPayload
} from '~/utils/crisp'

declare global {
  interface Window {
    $crisp?: unknown[]
    CRISP_WEBSITE_ID?: string
  }
}

const CRISP_SCRIPT_SRC = 'https://client.crisp.chat/l.js'
const CRISP_STYLE_ID = 'lvyv-crisp-layout'
const CRISP_CONTAINER_INDEX = 950

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const websiteId = normalizeCrispWebsiteId(config.public.crispWebsiteId)
  if (!websiteId) return

  const crispQueue = (window.$crisp = window.$crisp || [])
  window.CRISP_WEBSITE_ID = websiteId
  crispQueue.push(['config', 'container:index', [CRISP_CONTAINER_INDEX]])
  if (!document.querySelector(`script[src="${CRISP_SCRIPT_SRC}"]`)) {
    const script = document.createElement('script')
    script.src = CRISP_SCRIPT_SRC
    script.async = true
    document.head.appendChild(script)
  }

  const auth = useMemberAuth()
  const route = useRoute()
  const state = createCrispSyncState(auth.token.value)
  let loadingToken: string | null = null
  let sessionLoadedRegistered = false
  let mobileQuery: MediaQueryList | null = null
  let tabletQuery: MediaQueryList | null = null
  let observedToken = auth.token.value
  let memberToken = auth.member.value ? observedToken : null
  let sessionLoadedListener: (() => void) | null = null

  const push = (command: unknown[]) => crispQueue.push(command)
  const applyMember = (payload: CrispMemberPayload) => {
    for (const command of crispMemberCommands(state.syncedMember, payload)) push(command)
    state.syncedMember = payload
    state.authenticatedSession = true
  }
  const flushAfterReset = () => {
    const payload = crispSessionLoaded(state)
    if (payload) applyMember(payload)
  }
  const ensureSessionLoadedListener = () => {
    if (sessionLoadedRegistered) return
    sessionLoadedRegistered = true
    sessionLoadedListener = flushAfterReset
    push(['on', 'session:loaded', sessionLoadedListener])
  }
  const syncAuth = async (allowLoad: boolean) => {
    const token = auth.token.value
    const sequence = nextCrispRequestSequence(state)
    const requestToken = token
    if (token && allowLoad && !auth.member.value && loadingToken !== requestToken) {
      loadingToken = requestToken
      try { await auth.loadMember({ silentAuthError: true }) } catch { /* Chat sync must not affect page authentication. */ } finally {
        if (loadingToken === requestToken) loadingToken = null
      }
      if (auth.token.value === requestToken && auth.member.value) memberToken = requestToken
      if (!isCurrentCrispRequest(state, sequence, auth.token.value, requestToken)) return
    }
    const payload = token && memberToken === token ? crispMemberPayload(auth.member.value) : null
    const transition = planCrispSync(state, token, payload)
    if (transition.registerLoaded) ensureSessionLoadedListener()
    transition.commands.forEach(push)
    if (state.resetPending && payload) state.pendingMember = payload
    if (!transition.commands.length && payload && state.syncedMember?.memberId === payload.memberId && !state.resetPending) {
      state.syncedMember = payload
    }
  }

  const updateLayout = () => {
    const width = window.innerWidth
    const offset = crispBottomAvoidanceOffset(route.path, width)
    let style = document.getElementById(CRISP_STYLE_ID)
    if (!style) {
      style = document.createElement('style')
      style.id = CRISP_STYLE_ID
      document.head.appendChild(style)
    }
    style.textContent = `#crisp-chatbox, .crisp-client { z-index: ${CRISP_CONTAINER_INDEX} !important; } #crisp-chatbox [data-pop="minimized:open"] { bottom: ${offset} !important; z-index: ${CRISP_CONTAINER_INDEX} !important; }`
  }

  mobileQuery = window.matchMedia('(max-width: 650px)')
  tabletQuery = window.matchMedia('(max-width: 900px)')
  const onMediaChange = () => updateLayout()
  mobileQuery.addEventListener('change', onMediaChange)
  tabletQuery.addEventListener('change', onMediaChange)
  watch([auth.token, () => auth.member.value], ([token, member], [previousToken, previousMember]) => {
    if (token !== observedToken) {
      observedToken = token
      memberToken = null
    } else if (token && member !== previousMember && member) {
      memberToken = token
    }
    if (previousToken === undefined && token && member) memberToken = token
    void syncAuth(false)
  }, { immediate: true, deep: true })
  watch(() => route.path, updateLayout, { immediate: true })
  onNuxtReady(() => { void syncAuth(true) })
  nuxtApp._scope.run(() => onScopeDispose(() => {
    mobileQuery?.removeEventListener('change', onMediaChange)
    tabletQuery?.removeEventListener('change', onMediaChange)
    if (sessionLoadedListener) push(['off', 'session:loaded', sessionLoadedListener])
  }))
})
