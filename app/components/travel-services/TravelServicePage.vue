<template>
  <div>
    <div ref="pageRoot" class="travel-service-page" v-html="page.markup" />
    <EncounterHomeFooter />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useLvyvSeo, webPageJsonLd } from '~/composables/useSeo'
import { serializeJsonLd } from '~~/shared/utils/seoJson'

const pageLoaders = {
  'airport-pickup': () => import('~/data/travel-services/airport-pickup.json').then(module => module.default),
  'private-charter': () => import('~/data/travel-services/private-charter.json').then(module => module.default),
  'local-guide': () => import('~/data/travel-services/local-guide.json').then(module => module.default),
  '24-hour-support': () => import('~/data/travel-services/24-hour-support.json').then(module => module.default),
}
const props = defineProps<{ slug: keyof typeof pageLoaders }>()
const page = await pageLoaders[props.slug]()
const pageRoot = ref<HTMLElement | null>(null)
let cleanup: (() => void) | undefined
const layoutCalibration = `
.travel-service-page .hero-eyebrow{display:table}
.travel-service-page .tl-time{display:block;width:max-content}
.travel-service-page .tl-phase{vertical-align:top}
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
  let summary = ''
  let previousOverflow = ''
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
    if (!wasOpen) previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    if (state === 'confirm') root.querySelector<HTMLElement>('#reqConfirm')?.focus()
  }
  const closeModal = () => {
    if (!modal) return
    modal.dataset.open = 'false'
    modal.setAttribute('aria-hidden', 'true')
    document.documentElement.style.overflow = previousOverflow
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
    if (!form) return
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
    summary = [`[LVYV ${page.title} Request]`, ...[...new FormData(form).entries()].map(([key, value]) => `${key}: ${value || 'TBD'}`), '', '(No payment on this page — formal quote and contract apply.)'].join('\n')
    if (modalSummary) modalSummary.textContent = summary
    openModal('confirm')
  }
  const confirm = () => {
    const mailto = `mailto:lin@lvyv.com?subject=${encodeURIComponent(`${page.title} request`)}&body=${encodeURIComponent(summary)}`
    openModal('success')
    window.location.href = mailto
    const actions = root.querySelector<HTMLElement>('#reqModalAct')
    if (actions) {
      actions.style.display = 'flex'
      actions.replaceChildren()
      const copy = document.createElement('button')
      copy.type = 'button'
      copy.className = 'req-submit'
      copy.textContent = 'Copy request summary'
      copy.addEventListener('click', () => void setCopiedText(copy))
      actions.append(copy)
    }
  }
  const onInput = (event: Event) => {
    if (event.target instanceof HTMLElement) event.target.classList.remove('is-bad')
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
      window.setTimeout(() => root.querySelector<HTMLInputElement>('#fName')?.focus({ preventScroll: true }), 460)
    }
    button.addEventListener('click', listener)
    return () => button.removeEventListener('click', listener)
  })
  const closeButtons = [...root.querySelectorAll<HTMLElement>('[data-modal-close]')]
  closeButtons.forEach(button => button.addEventListener('click', closeModal))
  const confirmButton = root.querySelector('#reqConfirm')
  form?.addEventListener('submit', submit)
  form?.addEventListener('input', onInput)
  form?.addEventListener('change', onInput)
  confirmButton?.addEventListener('click', confirm)
  document.addEventListener('keydown', closeOnEscape)

  cleanup = () => {
    faqListeners.forEach(remove => remove())
    requestListeners.forEach(remove => remove())
    closeButtons.forEach(button => button.removeEventListener('click', closeModal))
    form?.removeEventListener('submit', submit)
    form?.removeEventListener('input', onInput)
    form?.removeEventListener('change', onInput)
    confirmButton?.removeEventListener('click', confirm)
    document.removeEventListener('keydown', closeOnEscape)
    document.documentElement.style.overflow = previousOverflow
    document.documentElement.style.scrollBehavior = previousScrollBehavior
    document.documentElement.style.scrollPaddingTop = previousScrollPadding
  }
})
onBeforeUnmount(() => cleanup?.())
</script>
