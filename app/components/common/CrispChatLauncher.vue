<script setup lang="ts">
import { crispBottomAvoidance, isCrispLauncherVisible } from '~/utils/crisp'

const { $crispChat } = useNuxtApp()
const route = useRoute()
const scrollY = ref(0)
const avoidance = computed(() => crispBottomAvoidance(route.path))
const visible = computed(() => isCrispLauncherVisible(scrollY.value, $crispChat.active.value))
const updateScroll = () => { scrollY.value = window.scrollY }

watch(() => route.fullPath, updateScroll, { flush: 'post' })
onMounted(() => {
  updateScroll()
  window.addEventListener('scroll', updateScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', updateScroll))
</script>

<template>
  <button
    type="button"
    class="crisp-chat-launcher"
    :class="{ 'is-visible': visible }"
    :data-avoidance="avoidance"
    :disabled="!visible"
    :aria-hidden="!visible"
    aria-label="Chat with a designer"
    @click="$crispChat.open"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 01-8.5 8.5 8.9 8.9 0 01-3.7-.8L3 21l1.8-5.4A8.4 8.4 0 0112 3a8.4 8.4 0 019 8.5z" />
    </svg>
    <span>Chat with a designer</span>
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
.crisp-chat-launcher svg { width: 17px; height: 17px; color: #cff380; }

@media (max-width: 680px) {
  .crisp-chat-launcher { right: 14px; bottom: 14px; padding: 12px; }
  .crisp-chat-launcher span { display: none; }
}

.crisp-chat-launcher[data-avoidance='travel'] { bottom: 104px; }

@media (max-width: 900px) {
  .crisp-chat-launcher[data-avoidance='travel'] { bottom: calc(188px + env(safe-area-inset-bottom)); }
}

@media (max-width: 650px) {
  .crisp-chat-launcher[data-avoidance='wish'] { bottom: calc(112px + env(safe-area-inset-bottom)); }
}
</style>
