import {
  crispMemberPayload,
  crispBottomAvoidanceOffset,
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
const CRISP_STYLE_ID = 'lvyv-crisp-layout'
const CRISP_CONTAINER_INDEX = 1050

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const websiteId = normalizeCrispWebsiteId(config.public.crispWebsiteId)
  if (!websiteId) return

  window.CRISP_WEBSITE_ID = websiteId
  const push = createCrispPush(() => window.$crisp, (queue) => { window.$crisp = queue })
  push(['config', 'container:index', [CRISP_CONTAINER_INDEX]])
  if (!document.querySelector(`script[src="${CRISP_SCRIPT_SRC}"]`)) {
    const script = document.createElement('script')
    script.src = CRISP_SCRIPT_SRC
    script.async = true
    document.head.appendChild(script)
  }

  const auth = useMemberAuth()
  const route = useRoute()
  let containerIndex = CRISP_CONTAINER_INDEX
  let loadingToken: string | null = null
  let mobileQuery: MediaQueryList | null = null
  let tabletQuery: MediaQueryList | null = null
  let observedToken = auth.token.value
  let memberToken = auth.member.value ? observedToken : null
  const controller = createCrispController(push, (index) => {
    containerIndex = index
    updateLayout()
  }, auth.token.value)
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

  const updateLayout = () => {
    const width = window.innerWidth
    const offset = crispBottomAvoidanceOffset(route.path, width)
    let style = document.getElementById(CRISP_STYLE_ID)
    if (!style) {
      style = document.createElement('style')
      style.id = CRISP_STYLE_ID
      document.head.appendChild(style)
    }
    style.textContent = `#crisp-chatbox, .crisp-client { z-index: ${containerIndex} !important; } #crisp-chatbox[data-maximized="false"], #crisp-chatbox [data-maximized="false"] { bottom: ${offset} !important; z-index: ${containerIndex} !important; }`
  }

  controller.initialize()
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
  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    mobileQuery?.removeEventListener('change', onMediaChange)
    tabletQuery?.removeEventListener('change', onMediaChange)
    document.getElementById(CRISP_STYLE_ID)?.remove()
    controller.dispose()
  }
  const unmount = nuxtApp.vueApp.unmount.bind(nuxtApp.vueApp)
  nuxtApp.vueApp.unmount = () => {
    cleanup()
    unmount()
  }
})
