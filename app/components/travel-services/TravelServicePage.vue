<template>
  <div>
    <div ref="pageRoot" class="travel-service-page" v-html="page.markup" />
    <EncounterHomeFooter />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useLvyvSeo, webPageJsonLd } from '~/composables/useSeo'
import { readServiceRequestDraft, serviceRequestDraftKey, serviceRequestPayload } from '~/utils/serviceRequestOptions'

const pageLoaders = {
  'airport-pickup': () => import('~/data/travel-services/airport-pickup.json').then(module => module.default),
  'private-charter': () => import('~/data/travel-services/private-charter.json').then(module => module.default),
  'local-guide': () => import('~/data/travel-services/local-guide.json').then(module => module.default),
  'dedicated-concierge-consulting-assistance': () => import('~/data/travel-services/dedicated-concierge-consulting-assistance.json').then(module => module.default),
  'flights-hotels': () => import('~/data/travel-services/flights-hotels.json').then(module => module.default),
}
const props = defineProps<{ slug: keyof typeof pageLoaders }>()
const page = await pageLoaders[props.slug]()
const pageRoot = ref<HTMLElement | null>(null)
const auth = useMemberAuth()
const route = useRoute()
const router = useRouter()
let cleanup: (() => void) | undefined
const layoutCalibration = `
.travel-service-page .hero-eyebrow{display:table}
.travel-service-page .tl-time{display:block;width:max-content}
.travel-service-page .tl-phase{vertical-align:top}
.travel-service-page .book-bar{position:fixed;left:0;right:0;bottom:0;z-index:1100}
.travel-service-page .req-modal-copy-act{display:none;margin-top:18px}
.travel-service-page .req-modal-box[data-state="success"] .req-modal-copy-act{display:grid;gap:10px}
.travel-service-page .req-modal-copy-act button{width:100%}
.travel-service-page .req-profile-link{text-align:center;text-decoration:none}
.travel-service-page .req-modal-box[data-state="success"] #reqModalCopyAct{display:grid!important}
.travel-service-page .req-modal-pre{display:grid;gap:0;padding:0;overflow:auto;border:1px solid #dfe5d9;border-radius:8px;background:#fff;color:inherit;font:inherit;white-space:normal}
.travel-service-page .req-summary-row{display:grid;grid-template-columns:minmax(130px,.8fr) minmax(0,1.4fr);gap:16px;padding:12px 16px;border-bottom:1px solid #edf0e9}
.travel-service-page .req-summary-row:last-child{border-bottom:0}
.travel-service-page .req-summary-label{font-size:12px;font-weight:650;line-height:1.55;color:#617166}
.travel-service-page .req-summary-value{min-width:0;font-size:13px;font-weight:550;line-height:1.6;color:#183d30;overflow-wrap:anywhere}
@media(max-width:560px){.travel-service-page .req-summary-row{grid-template-columns:minmax(0,1fr);gap:3px;padding:11px 13px}}
.travel-service-page .req-resume{margin:0 0 16px;padding:12px 15px;border:1px solid #c9ddbf;background:#f4faeb;color:#275840}
.travel-service-page #reqConfirm:disabled{opacity:.65;cursor:wait}
`

useLvyvSeo({
  title: `${page.title} · LVYV Travel Services`,
  description: page.description,
  path: `/product/${page.slug}`,
  image: page.heroImage,
  imageAlt: page.title,
  jsonLd: webPageJsonLd(page.title, page.description, `/product/${page.slug}`),
})
useHead({
  style: [{ key: `travel-service-${page.slug}`, innerHTML: `${page.css}${layoutCalibration}` }],
})

onMounted(() => {
  const root = pageRoot.value
  if (!root) return
  const form = root.querySelector<HTMLFormElement>('#reqForm')
  const modal = root.querySelector<HTMLElement>('#reqModal')
  const modalBox = root.querySelector<HTMLElement>('#reqModalBox')
  const modalSummary = root.querySelector<HTMLElement>('#reqModalPre')
  const errorBox = root.querySelector<HTMLElement>('#reqErr')
  const modalError = root.querySelector<HTMLElement>('#reqModalError')
  const confirmButton = root.querySelector<HTMLButtonElement>('#reqConfirm')
  const draftKey = serviceRequestDraftKey(page.slug)
  const requestSection = root.querySelector<HTMLElement>('#request')
  const values = () => Object.fromEntries([...new FormData(form ?? undefined)].map(([name, raw]) => {
    const input = field(name)
    const value = input instanceof HTMLSelectElement
      ? (input.selectedOptions[0]?.hasAttribute('value') ? input.value : input.selectedOptions[0]?.textContent?.trim() ?? '')
      : typeof raw === 'string' ? raw : ''
    return [name, value]
  }))
  const saveDraft = () => {
    try { sessionStorage.setItem(draftKey, JSON.stringify({ savedAt: Date.now(), values: values() })) } catch { /* Storage is optional. */ }
  }
  const field = (name: string) => form?.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${name}"]`)
  const edited = new Set<string>()
  let payload: ReturnType<typeof serviceRequestPayload> | undefined
  let submitting = false
  let mounted = true
  let summary = ''
  let previousOverflow = ''
  let overflowLocked = false
  let focusTimer: number | undefined
  let bookObserver: IntersectionObserver | undefined
  const previousScrollBehavior = document.documentElement.style.scrollBehavior
  const previousScrollPadding = document.documentElement.style.scrollPaddingTop
  document.documentElement.style.scrollBehavior = 'smooth'
  document.documentElement.style.scrollPaddingTop = '80px'

  const openModal = (state: 'confirm' | 'success') => {
    if (!modal || !modalBox) return
    const wasOpen = modal.dataset.open === 'true'
    modalBox.dataset.state = state
    modal.dataset.open = 'true'
    modal.setAttribute('aria-hidden', 'false')
    if (!wasOpen) {
      previousOverflow = document.documentElement.style.overflow
      overflowLocked = true
    }
    document.documentElement.style.overflow = 'hidden'
    const copyActions = root.querySelector<HTMLElement>('#reqModalCopyAct')
    if (state === 'success') {
      modal.setAttribute('aria-labelledby', 'reqOk')
      modalBox.scrollTop = 0
      copyActions?.removeAttribute('hidden')
      const copyButton = root.querySelector<HTMLButtonElement>('#reqCopy')
      if (copyButton) copyButton.textContent = 'Copy request summary'
      root.querySelector<HTMLButtonElement>('.req-modal-x')?.focus()
    } else {
      modal.setAttribute('aria-labelledby', 'reqModalHead')
      copyActions?.setAttribute('hidden', '')
      root.querySelector<HTMLElement>('#reqConfirm')?.focus()
    }
  }
  const closeModal = () => {
    if (!modal || submitting) return
    modal.dataset.open = 'false'
    modal.setAttribute('aria-hidden', 'true')
    if (overflowLocked) {
      document.documentElement.style.overflow = previousOverflow
      overflowLocked = false
    }
  }
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && modal?.dataset.open === 'true') closeModal()
  }
  const setCopiedText = async (button: HTMLButtonElement) => {
    try {
      await navigator.clipboard.writeText(summary)
    } catch {
      const text = document.createElement('textarea')
      text.value = summary
      text.style.position = 'fixed'
      text.style.opacity = '0'
      document.body.append(text)
      text.select()
      document.execCommand('copy')
      text.remove()
    }
    button.textContent = 'Summary copied'
  }
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    if (!form || submitting) return
    errorBox?.setAttribute('hidden', '')
    errorBox && (errorBox.textContent = '')
    form.querySelectorAll('.is-bad').forEach(element => element.classList.remove('is-bad'))
    const invalid = [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[required]')]
      .filter(field => !field.value.trim() || (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(field.value.trim())))
    if (invalid.length) {
      invalid.forEach(field => field.classList.add('is-bad'))
      const labels = invalid.map(field => form.querySelector<HTMLLabelElement>(`label[for="${field.id}"]`)?.textContent?.replace(/\*/g, '').trim() || field.name)
      if (errorBox) {
        errorBox.textContent = `Please check: ${labels.join(' · ')}`
        errorBox.removeAttribute('hidden')
        errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
      invalid[0]?.focus()
      return
    }
    saveDraft()
    const formValues = values()
    if (!auth.token.value) {
      const path = `/product/${page.slug}`
      void router.push({ path: '/login/', query: { redirect: `${path}?resume=1#request`, returnTo: path, email: String(formValues.email ?? '').trim() } })
      return
    }
    payload = serviceRequestPayload(props.slug, formValues)
    const fieldLabels = new Map([...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[name]')].map((field) => {
      const label = form.querySelector<HTMLLabelElement>(`label[for="${field.id}"]`)?.textContent?.replace(/\*/g, '').trim()
      return [field.name, label || field.name]
    }))
    summary = [`[LVYV ${page.title} Request]`, ...Object.entries(formValues).filter(([, value]) => String(value).trim()).map(([key, value]) => {
      const field = form.elements.namedItem(key)
      const readableValue = field instanceof HTMLSelectElement
        ? field.options[field.selectedIndex]?.textContent?.replace(/\s+/g, ' ').trim()
        : String(value).trim()
      return `${fieldLabels.get(key) || key}: ${readableValue}`
    })].join('\n')
    if (modalSummary) {
      modalSummary.replaceChildren()
      for (const line of summary.split('\n').slice(1)) {
        const separator = line.indexOf(':')
        if (separator < 0) continue
        const row = document.createElement('div')
        row.className = 'req-summary-row'
        const label = document.createElement('span')
        label.className = 'req-summary-label'
        label.textContent = line.slice(0, separator).trim()
        const value = document.createElement('span')
        value.className = 'req-summary-value'
        value.textContent = line.slice(separator + 1).trim()
        row.append(label, value)
        modalSummary.append(row)
      }
    }
    if (modalError) modalError.hidden = true
    openModal('confirm')
  }
  const confirm = async () => {
    if (!payload || !confirmButton || submitting) return
    submitting = true
    confirmButton.disabled = true
    confirmButton.textContent = 'Submitting…'
    if (modalError) modalError.hidden = true
    try {
      const result = await auth.request<{ id: number; requestNo: string }>('/tour/service-requests', payload, 'POST')
      try { sessionStorage.removeItem(draftKey) } catch { /* Storage is optional. */ }
      if (!mounted) return
      payload = undefined
      const requestNumber = root.querySelector<HTMLElement>('#reqNumber')
      if (requestNumber) requestNumber.textContent = `Request number: ${result.requestNo}`
      const profileLink = root.querySelector<HTMLAnchorElement>('#reqProfileLink')
      if (profileLink) profileLink.href = `/profile?tab=my-service-requests&submitted=1&requestId=${encodeURIComponent(result.id)}`
      summary = `${result.requestNo}\n${summary}`
      form?.reset()
      const resumeBanner = root.querySelector<HTMLElement>('#reqResume')
      if (resumeBanner) resumeBanner.hidden = true
      openModal('success')
    } catch (error) {
      if (modalError && auth.token.value) {
        modalError.textContent = error instanceof Error ? `Could not submit your request. ${error.message}` : 'Could not submit your request. Please try again.'
        modalError.hidden = false
      }
    } finally {
      submitting = false
      confirmButton.disabled = false
      confirmButton.textContent = 'Confirm'
    }
  }
  const copyButton = root.querySelector<HTMLButtonElement>('#reqCopy')
  const copyListener = () => { if (copyButton) void setCopiedText(copyButton) }
  copyButton?.addEventListener('click', copyListener)
  const onInput = (event: Event) => {
    if (event.target instanceof HTMLElement) event.target.classList.remove('is-bad')
    if (event.target instanceof HTMLInputElement) edited.add(event.target.name)
    saveDraft()
  }
  let restored = false
  try {
    const draft = readServiceRequestDraft(sessionStorage.getItem(draftKey))
    for (const [name, value] of Object.entries(draft ?? {})) {
      if (!/^[a-z]+$/.test(name)) continue
      const input = field(name)
      if (input instanceof HTMLSelectElement) {
        const index = [...input.options].findIndex(option => option.value === value || option.textContent?.trim() === value)
        if (index >= 0) { input.selectedIndex = index; restored = true }
      } else if (input) {
        input.value = value
        restored = true
      }
    }
  } catch { /* Storage is optional. */ }
  if (restored && route.query.resume === '1') {
    const banner = root.querySelector<HTMLElement>('#reqResume')
    if (banner) banner.hidden = false
    requestAnimationFrame(() => { if (mounted) requestSection?.scrollIntoView({ block: 'start' }) })
  }
  const prefill = (member: typeof auth.member.value) => {
    if (!mounted || !auth.token.value || !member) return
    for (const [name, value] of [['name', member.nickname], ['email', member.email]] as const) {
      const input = field(name)
      if (input && !input.value.trim() && !edited.has(name) && value) input.value = value
    }
  }
  if (auth.token.value) {
    if (auth.member.value) prefill(auth.member.value)
    else void auth.loadMember().then(prefill).catch(() => { /* An account lookup is not required to edit the form. */ })
  }
  const faqButtons = [...root.querySelectorAll<HTMLElement>('.faq-q')]
  const faqListeners = faqButtons.map(button => {
    const listener = () => {
      const item = button.closest('.faq-item')
      const wasOpen = item?.classList.contains('open') ?? false
      root.querySelectorAll('.faq-item').forEach(open => {
        open.classList.remove('open')
        open.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false')
      })
      if (!wasOpen && item) {
        item.classList.add('open')
        button.setAttribute('aria-expanded', 'true')
      }
    }
    button.addEventListener('click', listener)
    return () => button.removeEventListener('click', listener)
  })
  const requestButtons = [...root.querySelectorAll<HTMLElement>('[data-open-req]')]
  const requestListeners = requestButtons.map(button => {
    const listener = () => {
      root.querySelector('#request')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (focusTimer !== undefined) window.clearTimeout(focusTimer)
      focusTimer = window.setTimeout(() => root.querySelector<HTMLInputElement>('#fName')?.focus({ preventScroll: true }), 460)
    }
    button.addEventListener('click', listener)
    return () => button.removeEventListener('click', listener)
  })
  const closeButtons = [...root.querySelectorAll<HTMLElement>('[data-modal-close]')]
  closeButtons.forEach(button => button.addEventListener('click', closeModal))
  const hero = root.querySelector<HTMLElement>('#hero')
  const bookBar = root.querySelector<HTMLElement>('.book-bar')
  if (hero && requestSection && bookBar && 'IntersectionObserver' in window) {
    const intersections = new Map<Element, boolean>()
    bookObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => intersections.set(entry.target, entry.isIntersecting))
      bookBar.classList.toggle('is-off', intersections.get(hero) === true || intersections.get(requestSection) === true)
    }, { threshold: 0.01 })
    bookObserver.observe(hero)
    bookObserver.observe(requestSection)
  }
  form?.addEventListener('submit', submit)
  form?.addEventListener('input', onInput)
  form?.addEventListener('change', onInput)
  confirmButton?.addEventListener('click', confirm)
  document.addEventListener('keydown', closeOnEscape)

  cleanup = () => {
    mounted = false
    faqListeners.forEach(remove => remove())
    requestListeners.forEach(remove => remove())
    closeButtons.forEach(button => button.removeEventListener('click', closeModal))
    form?.removeEventListener('submit', submit)
    form?.removeEventListener('input', onInput)
    form?.removeEventListener('change', onInput)
    confirmButton?.removeEventListener('click', confirm)
    copyButton?.removeEventListener('click', copyListener)
    document.removeEventListener('keydown', closeOnEscape)
    bookObserver?.disconnect()
    if (focusTimer !== undefined) window.clearTimeout(focusTimer)
    if (overflowLocked) document.documentElement.style.overflow = previousOverflow
    document.documentElement.style.scrollBehavior = previousScrollBehavior
    document.documentElement.style.scrollPaddingTop = previousScrollPadding
  }
})
onBeforeUnmount(() => cleanup?.())
</script>
