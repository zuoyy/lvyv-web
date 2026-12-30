import {
  crispMemberPayload,
  createCrispController,
  createCrispPush,
  isCurrentCrispRequest,
  nextCrispRequestSequence,
  normalizeCrispWebsiteId
} from '~/utils/crisp'

declare global {
  interface Window {
    $crisp?: { push(command: unknown[]): unknown }
    CRISP_WEBSITE_ID?: string
  }
}

const CRISP_SCRIPT_SRC = 'https://client.crisp.chat/l.js'
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const websiteId = normalizeCrispWebsiteId(config.public.crispWebsiteId)
  if (!websiteId) return

  window.CRISP_WEBSITE_ID = websiteId
  const push = createCrispPush(() => window.$crisp, (queue) => { window.$crisp = queue })
  const auth = useMemberAuth()
  const chatActive = ref(false)
  const chatOpening = ref(false)
  const unreadCount = ref(0)
  let script: HTMLScriptElement | null = null
  const loadCrispScript = () => {
    if (document.querySelector(`script[src="${CRISP_SCRIPT_SRC}"]`)) return
    script = document.createElement('script')
    script.src = CRISP_SCRIPT_SRC
    script.async = true
    script.onerror = () => {
      script?.remove()
      script = null
      controller.scriptFailed()
    }
    document.head.appendChild(script)
  }
  const controller = createCrispController(
    push,
    active => { chatActive.value = active },
    auth.token.value,
    state => {
      chatActive.value = state.active
      chatOpening.value = state.opening
      unreadCount.value = state.unreadCount
    },
    loadCrispScript
  )
  controller.initialize()
  loadCrispScript()

  let loadingToken: string | null = null
  let observedToken = auth.token.value
  let memberToken = auth.member.value ? observedToken : null
  const syncState = controller.state
  const syncAuth = async (allowLoad: boolean) => {
    const token = auth.token.value
    const sequence = nextCrispRequestSequence(syncState)
    const requestToken = token
    if (token && allowLoad && !auth.member.value && loadingToken !== requestToken) {
      loadingToken = requestToken
      try { await auth.loadMember({ silentAuthError: true }) } catch { /* Chat sync must not affect page authentication. */ } finally {
        if (loadingToken === requestToken) loadingToken = null
      }
      if (auth.token.value === requestToken && auth.member.value) memberToken = requestToken
      if (!isCurrentCrispRequest(syncState, sequence, auth.token.value, requestToken)) return
    }
    const payload = token && memberToken === token ? crispMemberPayload(auth.member.value) : null
    controller.sync(token, payload)
  }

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
  onNuxtReady(() => { void syncAuth(true) })
  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    controller.dispose()
  }
  const unmount = nuxtApp.vueApp.unmount.bind(nuxtApp.vueApp)
  nuxtApp.vueApp.unmount = () => {
    cleanup()
    unmount()
  }
  return { provide: { crispChat: { active: readonly(chatActive), opening: readonly(chatOpening), unreadCount: readonly(unreadCount), open: controller.openChat } } }
})
