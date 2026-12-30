<template>
  <NuxtLoadingIndicator color="#105446" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ClientOnly>
    <CrispChatLauncher v-if="crispEnabled" />
  </ClientOnly>
</template>

<script setup lang="ts">
import CrispChatLauncher from '~/components/common/CrispChatLauncher.vue'
import { normalizeCrispWebsiteId } from '~/utils/crisp'

const crispEnabled = Boolean(normalizeCrispWebsiteId(useRuntimeConfig().public.crispWebsiteId))
</script>
