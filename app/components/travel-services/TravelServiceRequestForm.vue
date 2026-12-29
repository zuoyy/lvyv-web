<template>
  <div ref="root" id="lvvyCard">
    <p v-if="resume && restored && !result" role="status">
      {{ zh ? '已恢复您的需求。' : 'Your request has been restored.' }}
    </p>
    <p v-if="result" role="status">
      {{ result.requestNo }} ·
      <NuxtLink :to="requestLink">{{ zh ? '查看我的服务需求' : 'View in My Service Requests →' }}</NuxtLink>
    </p>
    <datalist id="cities" />
    <form id="lvvyForm" novalidate />
    <dialog
      ref="dialog"
      aria-labelledby="review-title"
      @cancel="busy && $event.preventDefault()"
      @close="endReview"
    >
      <h2 id="review-title">
        {{ result ? (zh ? '需求已提交' : 'Request submitted') : zh ? '请确认需求' : 'Review your request' }}
      </h2>
      <template v-if="result">
        <p>{{ zh ? '需求编号' : 'Request number' }} · {{ result.requestNo }}</p>
        <NuxtLink :to="requestLink">{{ zh ? '查看我的服务需求' : 'View in My Service Requests →' }}</NuxtLink>
      </template>
      <template v-else-if="payload">
        <dl>
          <template v-for="[label, value] in summary" :key="label"
            ><dt>{{ label }}</dt>
            <dd>{{ value }}</dd></template
          >
        </dl>
        <p v-if="error" role="alert">{{ error }}</p>
        <button type="button" :disabled="busy" @click="dialog?.close()">{{ zh ? '返回修改' : 'Edit' }}</button>
        <button type="button" :disabled="busy" @click="confirm">
          {{ busy ? '…' : zh ? '确认提交' : 'Confirm request' }}
        </button>
      </template>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { mountServiceForm, type FormState } from './form/engine.js'
import { formLines, formPayload, restoreValues } from './form/submission'
import {
  readServiceRequestDraft,
  serviceRequestDraftKey,
  serviceRequestDetailRows,
  type ServiceSlug,
} from '~/utils/serviceRequestOptions'
import './form/form.css'

const props = defineProps<{ slug: ServiceSlug; resume: boolean; zh: boolean }>()
const auth = useMemberAuth()
const router = useRouter()
const route = useRoute()
const root = ref<HTMLElement>()
const dialog = ref<HTMLDialogElement>()
const restored = ref(false)
const busy = ref(false)
const error = ref('')
const payload = shallowRef<ReturnType<typeof formPayload>>()
const result = ref<{ id: number | string; requestNo: string }>()
const requestLink = computed(() => `/profile?tab=my-service-requests&submitted=1&requestId=${result.value?.id}`)
const key = serviceRequestDraftKey(props.slug)
let open = false
let pendingReview = false
let currentValues: FormState | undefined
let mountedForm: ReturnType<typeof mountServiceForm> | undefined
defineExpose({
  prefillCharter(city: string, packageName: string, vehicle: string) {
    if (props.slug === 'private-charter' && !result.value) mountedForm?.prefillCharter(city, packageName, vehicle)
  },
})
function endReview() {
  if (currentValues && !busy.value && !result.value) save(currentValues, open)
}
const summary = computed(() => {
  const p = payload.value
  if (!p) return []
  const zh = props.zh
  return [
    [zh ? '称呼' : 'Name', p.contactName],
    [zh ? '联系邮箱' : 'Email', p.contactEmail],
    ['WeChat / WhatsApp', p.contactChat],
    [zh ? '城市' : 'City', p.city],
    [zh ? '服务日期' : 'Travel dates', zh ? p.dates?.replaceAll('TBD', '待定').replace(' to ', ' 至 ') : p.dates],
    [
      zh ? '出行人数' : 'Travellers',
      zh ? p.pax?.replace('adults', '成人').replace('children', '儿童').replace('infants', '婴儿') : p.pax,
    ],
    ...serviceRequestDetailRows(p.serviceCode, p.serviceDetails, zh).map((row) => [row.label, row.value]),
    [zh ? '详细说明' : 'Notes', p.notes],
  ].filter((row) => row[1])
})
function save(values: FormState, expanded: boolean, reviewAfterLogin = false) {
  currentValues = values
  open = expanded
  if (result.value) return
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({ version: 2, savedAt: Date.now(), values, open, reviewAfterLogin })
    )
  } catch {
    /* Storage may be disabled. */
  }
}
function review(values: FormState) {
  if (busy.value || result.value) return
  save(values, open, true)
  if (!auth.token.value) {
    const path = `/product/${props.slug}`
    const queryProduct = Array.isArray(route.query.product) ? route.query.product[0] : route.query.product
    const product = typeof queryProduct === 'string' ? queryProduct.trim() : ''
    const redirectQuery = new URLSearchParams({ resume: '1' })
    if (props.zh) redirectQuery.set('lang', 'zh')
    if (product) redirectQuery.set('product', product)
    void router.push({
      path: '/login/',
      query: { redirect: `${path}?${redirectQuery}#request`, returnTo: `${path}${product ? `?product=${encodeURIComponent(product)}` : ''}` },
    })
    return
  }
  payload.value = formPayload(props.slug, values)
  error.value = ''
  dialog.value?.showModal()
}
async function confirm() {
  if (busy.value || result.value || !payload.value) return
  busy.value = true
  error.value = ''
  try {
    result.value = await auth.request<{ id: number | string; requestNo: string }>(
      '/tour/service-requests',
      payload.value,
      'POST'
    )
    try {
      sessionStorage.removeItem(key)
    } catch {
      /* Storage may be disabled. */
    }
    const form = root.value?.querySelector('form')
    if (form) form.hidden = true
    await nextTick()
    dialog.value?.scrollTo(0, 0)
    root.value?.scrollIntoView({ block: 'center' })
  } catch {
    error.value = props.zh ? '提交失败，请重试。' : 'Unable to submit your request. Please try again.'
  } finally {
    busy.value = false
  }
}
onMounted(() => {
  if (!root.value) return
  const form = mountedForm = mountServiceForm(root.value, formLines[props.slug], props.zh ? 'zh' : 'en', {
    restore(initial, fields) {
      let draft
      try {
        draft = readServiceRequestDraft(sessionStorage.getItem(key))
      } catch {
        /* Storage may be disabled. */
      }
      pendingReview = draft?.reviewAfterLogin === true
      restored.value = !!draft
      open = draft?.open === true
      return { values: draft ? restoreValues(initial, fields, draft) : initial, open }
    },
    save,
    review,
  })
  const prefill = () => {
    const m = auth.member.value
    if (!root.value || !auth.token.value) return
    if (m) form.prefill(m.nickname || [m.firstName, m.lastName].filter(Boolean).join(' '), m.email)
    if ((props.resume || pendingReview) && restored.value) {
      root.value.scrollIntoView({ block: 'start' })
      root.value.querySelector('form')?.requestSubmit()
    }
  }
  if (auth.token.value && !auth.member.value)
    void auth
      .loadMember()
      .then(prefill)
      .catch(() => {})
  else prefill()
})
</script>

<style scoped>
dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  padding: 26px;
  width: min(560px, 92vw);
  max-height: 85dvh;
  border: 1px solid var(--line);
  background: white;
  color: var(--ink);
  border-radius: 4px;
}
dialog::backdrop {
  background: #10251db3;
}
dialog h2 {
  font: 600 22px/1.25 var(--font-heading);
  margin-bottom: 16px;
}
dialog dl {
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: 12px;
  margin: 20px 0;
  font-size: 14px;
}
dialog dd {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
dialog dt {
  color: var(--muted);
}
dialog button,
dialog a {
  display: inline-block;
  padding: 12px 16px;
  background: var(--green);
  color: white;
  cursor: pointer;
  border: 0;
  margin: 12px 8px 0 0;
}
dialog button:first-of-type {
  background: var(--lime-pale);
  color: var(--green);
}
dialog [role='alert'] {
  color: var(--coral);
}
</style>
