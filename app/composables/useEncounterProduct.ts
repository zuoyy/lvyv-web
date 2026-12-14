import type { EncounterProduct } from '~~/shared/utils/encounterProducts'
import { encounterImage, encounterProductPath } from '~~/shared/utils/encounterProducts'

export async function useEncounterProduct(
  product: EncounterProduct,
  seo: { title: string; description: string; hero?: string },
  skuCodes: readonly string[] = ['DEFAULT'],
) {
  const event = import.meta.server ? useRequestEvent() : undefined
  const commerce = useCommerce()
  const request = useAsyncData('encounter-product:' + product.code, async () => {
    if (!product.ready) return { catalog: null }
    try {
      return { catalog: await commerce.product(product.code) }
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 1005000000) return { catalog: null }
      throw error
    }
  })
  const productName = computed(() => request.data.value?.catalog?.product.name || product.title)
  const skus = computed(() => request.data.value?.catalog?.skus.filter(item => skuCodes.includes(item.skuCode)) ?? [])
  const sku = computed(() => skus.value[0])
  useLvyvSeo(() => ({
    title: productName.value === product.title ? seo.title : productName.value + ' · ' + product.city + ' | LVYV',
    description: seo.description,
    image: encounterImage(seo.hero ?? product.image),
    path: encounterProductPath(product),
    noindex: !sku.value,
    jsonLd: [
      webPageJsonLd(productName.value, seo.description, encounterProductPath(product)),
      breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Encounters', path: '/encounters' },
        { name: productName.value, path: encounterProductPath(product) }]),
      ...(sku.value && request.data.value?.catalog?.product.currency && Number.isFinite(sku.value.price) ? [{
        '@context': 'https://schema.org', '@type': 'Product', name: productName.value,
        image: absoluteUrl(encounterImage(seo.hero ?? product.image)), description: seo.description,
        offers: { '@type': 'Offer', url: absoluteUrl(encounterProductPath(product)),
          price: sku.value.price, priceCurrency: request.data.value.catalog.product.currency }
      }] : [])
    ],
  }))
  const { status, refresh } = await request
  if (import.meta.server && product.ready) {
    if (event && !sku.value) setResponseStatus(event, status.value === 'error' ? 503 : 404)
  }
  return { productName, sku, skus, status, refresh }
}
