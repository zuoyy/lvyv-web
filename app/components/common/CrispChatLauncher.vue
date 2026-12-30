<script setup lang="ts">
import { crispBottomAvoidance, isCrispLauncherVisible } from '~/utils/crisp'

const { $crispChat } = useNuxtApp()
const route = useRoute()
const launcher = ref<HTMLButtonElement | null>(null)
const openedByLauncher = ref(false)
const scrollY = ref(0)
const avoidance = computed(() => crispBottomAvoidance(route.path))
const visible = computed(() => isCrispLauncherVisible(scrollY.value, $crispChat.active.value, $crispChat.opening.value, $crispChat.unreadCount.value))
const updateScroll = () => { scrollY.value = window.scrollY }
const openChat = () => {
  openedByLauncher.value = true
  $crispChat.open()
}

watch(() => route.fullPath, updateScroll, { flush: 'post' })
onMounted(() => {
  updateScroll()
  window.addEventListener('scroll', updateScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', updateScroll))
watch(() => $crispChat.active.value, active => {
  if (active) return
  const wasOpenedByLauncher = openedByLauncher.value
  openedByLauncher.value = false
  if (!wasOpenedByLauncher || !visible.value) return
  nextTick(() => {
    const activeElement = document.activeElement
    if (!activeElement || activeElement === document.body || (activeElement as HTMLElement).closest('.crisp-client')) launcher.value?.focus()
  })
})
</script>

<template>
  <button
    type="button"
    class="crisp-chat-launcher"
    :class="{ 'is-visible': visible }"
    :data-avoidance="avoidance"
    :disabled="!visible"
    :aria-hidden="!visible"
    :aria-busy="$crispChat.opening.value"
    ref="launcher"
    aria-label="Chat with a designer"
    @click="openChat"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 01-8.5 8.5 8.9 8.9 0 01-3.7-.8L3 21l1.8-5.4A8.4 8.4 0 0112 3a8.4 8.4 0 019 8.5z" />
    </svg>
    <span>Chat with a designer</span>
    <span v-if="$crispChat.unreadCount.value > 0" class="unread-badge" aria-label="Unread messages">{{ $crispChat.unreadCount.value > 9 ? '9+' : $crispChat.unreadCount.value }}</span>
  </button>
</template>

<style scoped>
.crisp-chat-launcher {
  position: fixed;
  right: 26px;
  bottom: 26px;
  z-index: 1050;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border: 0;
  border-radius: 999px;
  padding: 13px 20px;
  background: #105446;
  color: #fff;
  font-family: 'Inter Tight App', 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  opacity: 0;
  transform: translateY(12px);
  pointer-events: none;
  transition: opacity .3s, transform .3s cubic-bezier(.22, .7, .2, 1), background .2s;
}

.crisp-chat-launcher.is-visible {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

.crisp-chat-launcher:hover { background: #0b3a30; }
.crisp-chat-launcher:focus-visible { outline: 2px solid #cff380; outline-offset: 2px; }
.crisp-chat-launcher svg { width: 17px; height: 17px; color: #cff380; }
.crisp-chat-launcher .unread-badge { position: absolute; top: -3px; right: -3px; min-width: 17px; height: 17px; padding: 0 4px; border: 2px solid #fff; border-radius: 999px; background: #cff380; color: #105446; font-size: 10px; line-height: 13px; text-align: center; }

@media (max-width: 680px) {
  .crisp-chat-launcher { right: 14px; bottom: 14px; padding: 12px; }
  .crisp-chat-launcher > span:not(.unread-badge) { display: none; }
}

.crisp-chat-launcher[data-avoidance='travel'] { bottom: 104px; }
.crisp-chat-launcher[data-avoidance='encounter'] { bottom: 104px; }

@media (max-width: 900px) {
  .crisp-chat-launcher[data-avoidance='travel'], .crisp-chat-launcher[data-avoidance='encounter'] { bottom: calc(188px + env(safe-area-inset-bottom)); }
}

@media (max-width: 650px) {
  .crisp-chat-launcher[data-avoidance='wish'] { bottom: calc(112px + env(safe-area-inset-bottom)); }
}
</style>
