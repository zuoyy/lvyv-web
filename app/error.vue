<script setup lang="ts">
import type { NuxtError } from '#app'
import NuxtErrorPage from '#app/components/nuxt-error-page.vue'
import notFoundPage from '~~/public/not-found.html?raw'

const props = defineProps<{ error: NuxtError }>()
const isNotFound = props.error.statusCode === 404
// 直接复用 Nginx 的离线错误页。只读取打包时的固定模板，不插入请求地址或错误消息。
const content = notFoundPage.split('<body>')[1]?.split('</body>')[0]
if (isNotFound) {
  useHead({
    title: '404 · Page not found | LVYV',
    meta: [{ name: 'robots', content: 'noindex' }],
    style: [{ textContent: notFoundPage.split('<style>')[1]?.split('</style>')[0] }],
  })
}
</script>

<template>
  <div v-if="isNotFound && content" v-html="content" />
  <NuxtErrorPage v-else :error="error" />
</template>
