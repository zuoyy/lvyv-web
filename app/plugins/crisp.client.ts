import {
  crispMemberChanged,
  crispMemberPayload,
  crispNeedsMobileBottomAvoidance,
  normalizeCrispWebsiteId,
  shouldResetCrispSession,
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

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const websiteId = normalizeCrispWebsiteId(config.public.crispWebsiteId)
  if (!websiteId) return

  window.$crisp = window.$crisp || []
  window.CRISP_WEBSITE_ID = websiteId
  if (!document.querySelector(`script[src="${CRISP_SCRIPT_SRC}"]`)) {
    const script = document.createElement('script')
    script.src = CRISP_SCRIPT_SRC
    script.async = true
    document.head.appendChild(script)
  }

  const auth = useMemberAuth()
  let previousToken = auth.token.value
  let syncedMember: CrispMemberPayload | null = null
  let authenticatedSession = false
  let loadingToken: string | null = null

  const push = (command: unknown[]) => window.$crisp?.push(command)
  const syncMember = (payload: CrispMemberPayload) => {
    if (crispMemberChanged(syncedMember, payload)) {
      if (syncedMember) push(['do', 'session:reset'])
      syncedMember = null
    }
    if (syncedMember?.email !== payload.email && payload.email) push(['set', 'user:email', [payload.email]])
    if (syncedMember?.nickname !== payload.nickname && payload.nickname) push(['set', 'user:nickname', [payload.nickname]])
    if (syncedMember?.avatar !== payload.avatar && payload.avatar) push(['set', 'user:avatar', [payload.avatar]])
    if (syncedMember?.memberId !== payload.memberId) push(['set', 'session:data', [[['member_id', payload.memberId]]]])
    syncedMember = payload
    authenticatedSession = true
  }

  const syncAuth = async () => {
    const token = auth.token.value
    if (shouldResetCrispSession(authenticatedSession, previousToken, token, syncedMember?.memberId, auth.member.value?.id)) {
      push(['do', 'session:reset'])
      syncedMember = null
      authenticatedSession = false
    }
    previousToken = token
    if (!token) return
    if (!auth.member.value && loadingToken !== token) {
      loadingToken = token
      try { await auth.loadMember() } catch { /* Chat sync must not affect page authentication. */ } finally { loadingToken = null }
    }
    const payload = crispMemberPayload(auth.member.value)
    if (payload) syncMember(payload)
  }

  const updateLayout = () => {
    const mobile = window.matchMedia('(max-width: 767px)').matches
    const route = useRoute()
    const offset = mobile && crispNeedsMobileBottomAvoidance(route.path) ? '112px' : '20px'
    let style = document.getElementById(CRISP_STYLE_ID)
    if (!style) {
      style = document.createElement('style')
      style.id = CRISP_STYLE_ID
      document.head.appendChild(style)
    }
    style.textContent = `#crisp-chatbox, .crisp-client { z-index: 1200 !important; } #crisp-chatbox [data-pop="minimized:open"] { bottom: ${offset} !important; z-index: 1200 !important; }`
  }

  watch([auth.token, () => auth.member.value], () => { void syncAuth() }, { immediate: true, deep: true })
  const route = useRoute()
  watch(() => route.path, updateLayout, { immediate: true })
  window.addEventListener('resize', updateLayout, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('resize', updateLayout))
})
