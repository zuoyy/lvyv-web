<script setup lang="ts">
import { encounterProductPath, encounterProducts } from '~~/shared/utils/encounterProducts'
import { productCatalogErrorStatus } from '~~/shared/utils/productCatalogError'

definePageMeta({ key: route => route.path })

const code = String(useRoute().params.productCode)
const migratedPaths: Record<string, string> = {
  'china-sim': '/product/china-sim',
  chengdu_2: '/chengdu-pandas-and-tea',
  xian_2: '/xian-terracotta-and-tang',
}
const encounter = encounterProducts.find(product => product.code === code.toUpperCase())
const migrated = migratedPaths[code.toLowerCase()]
const commerce = useCommerce()
const { data, error } = await useAsyncData('landing-redirect:' + code, async () => {
  try {
    return {
      path: encounter ? encounterProductPath(encounter) : migrated ?? (await commerce.product(code)).product.landingPath,
      errorStatus: undefined as 404 | 503 | undefined,
    }
  } catch (error) {
    return { path: undefined, errorStatus: productCatalogErrorStatus(error) }
  }
})
if (error.value) throw createError({ statusCode: productCatalogErrorStatus(error.value), statusMessage: 'Product catalog unavailable' })
if (data.value?.errorStatus) {
  const statusCode = data.value.errorStatus
  throw createError({ statusCode, statusMessage: statusCode === 404 ? 'Product not found' : 'Product catalog unavailable' })
}
const destination = data.value?.path
if (!destination || !/^\/(?:product\/[a-z0-9-]+|campaigns\/[a-z0-9-]+|chengdu-pandas-and-tea|xian-terracotta-and-tang)$/.test(destination)) throw createError({ statusCode: 404, statusMessage: 'Product not found' })
await navigateTo(destination, { redirectCode: 301, replace: true })
</script>
<template><div /></template>
