<template>
  <main aria-hidden="true" />
</template>

<script setup lang="ts">
await navigateTo({ path: '/en/faq/', query: useRoute().query }, { redirectCode: 302 })
</script>
