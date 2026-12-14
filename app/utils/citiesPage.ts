export type CitiesCatalogStatus = 'idle' | 'pending' | 'success' | 'error'

export interface SignatureRoute {
  code: string
  slug: string
  name: string
  titlePrefix?: string
  titleEmphasis?: string
  image: string
  alt: string
  days: string
  tag: string
  tagTone?: 'amber'
  subtitle?: string
  quote: string
  chips?: string[]
  priceNote: string
  layout: 'hero' | 'tall' | 'mini'
}

export interface TourProduct {
  productCode: string
  name?: string
  subtitle?: string
  summary?: string
  tags?: string | string[]
  category?: string
  landingPath?: string
  lowestPrice?: number
  currency?: string
}

export interface CitiesActivity {
  activityCode: string
  language?: string
  title?: string
  shareTitle?: string
  shareImageUrl?: string
  archiveImageUrl?: string
  city?: string
  durationDescription?: string
  priceDescription?: string
}

export const signatureRoutes: SignatureRoute[] = [
  {
    code: 'ENC-XA-ANCIENT-PHARMACY', slug: 'xian-ancient-pharmacy', name: 'A 2,000-year-old pharmacy', titlePrefix: 'A 2,000-year-old ', titleEmphasis: 'pharmacy',
    image: 'hero-museum.webp', alt: 'Close-up of the terracotta warriors in their pit, Xi’an', days: '3 days', tag: 'Signature',
    quote: '“I walked into a chemist older than my country and came out holding a prescription that worked. Herb market, moxibustion, Tang-dynasty tea, a pulse reading. Then the warriors and a city wall at sunset.”',
    chips: ['Herb market', 'Moxibustion', 'Pulse reading', 'Tang tea $21', 'Terracotta'], priceNote: 'per person · two nights included', layout: 'hero',
  },
  {
    code: 'ENC-BJ-CHINA-RITUAL', slug: 'beijing-china-ritual', name: 'China ritual', titlePrefix: 'China ', titleEmphasis: 'ritual', image: 'hero-wall.webp',
    alt: 'The Great Wall running along green ridgelines, two walkers below', days: '3 days', tag: 'Signature',
    quote: '“I flew to China for a dentist, glasses and a doctor — and paid less than my rent. The savings covered the flight.”',
    chips: ['Dental', 'Glasses', 'Check-up', 'TCM', 'English report'], priceNote: 'per person · two nights included', layout: 'tall',
  },
  {
    code: 'ENC-XA-WRIST-PHARMACY-DAY', slug: 'xian-wrist-pharmacy-day', name: 'The doctor who reads your wrist',
    image: 'enc-real-pulse.webp', alt: 'A practitioner reading a patient’s pulse at the wrist', days: '1 day', tag: 'New', tagTone: 'amber',
    subtitle: 'Pharmacy · old herbal shop', quote: '“Fifty seconds of silence. Three fingers on my wrist, then she named symptoms I had never told anyone.”',
    priceNote: 'per person · one day', layout: 'mini',
  },
  {
    code: 'ENC-XA-SILK-ROAD-FIX', slug: 'xian-silk-road-fix', name: 'The Silk Road repair', titlePrefix: 'The Silk Road ', titleEmphasis: 'repair',
    image: 'enc-real-cupping.webp', alt: 'Cupping glasses being placed on a patient’s back', days: '1 day', tag: 'Editor’s pick', tagTone: 'amber',
    quote: '“Thirty kilometres in three days. One TCM session and it was gone.” Acupuncture, cupping, tui na and a herbal bath.',
    priceNote: 'per person · one day', layout: 'mini',
  },
  {
    code: 'ENC-BJ-WRIST-TCM-DAY', slug: 'beijing-wrist-tcm-day', name: 'The doctor who reads your wrist',
    image: 'enc-real-checkup.webp', alt: 'A doctor and a patient talking through a checkup in a clinic room', days: '1 day', tag: 'New', tagTone: 'amber',
    subtitle: 'Hospital · TCM wing', quote: '“Fifty seconds of pulse reading told a doctor more about me than ten years with my GP.”',
    priceNote: 'per person · one day', layout: 'mini',
  },
  {
    code: 'ENC-BJ-NEW-FACE-SAME-DAY', slug: 'beijing-new-face-same-day', name: 'New face, same day', titlePrefix: 'New face, ', titleEmphasis: 'same day',
    image: 'enc-real-eye.webp', alt: 'A patient at an eye test in an optometry clinic', days: '1 day', tag: 'Editor’s pick', tagTone: 'amber',
    quote: '“One afternoon: a cleaning, an eye test, three pairs of glasses. Forty-seven dollars.”',
    priceNote: 'per person · one day', layout: 'mini',
  },
]

export function signatureContent(route: SignatureRoute, product?: TourProduct) {
  if (!product) {
    return { title: route.name, subtitle: route.subtitle || '', summary: route.quote, tags: route.chips || [] }
  }
  const tags = Array.isArray(product.tags)
    ? product.tags
    : typeof product.tags === 'string' ? product.tags.split('|') : []
  return {
    title: product.name?.trim() || route.name,
    subtitle: product.subtitle?.trim() || '',
    summary: product.summary?.trim() || '',
    tags: tags.map(tag => tag.trim()).filter(Boolean),
  }
}

export function citiesCatalogStartState(hasCatalog: boolean): CitiesCatalogStatus {
  return hasCatalog ? 'success' : 'pending'
}

export function citiesCatalogResultState(hasCatalog: boolean, ok: boolean): CitiesCatalogStatus {
  return ok || hasCatalog ? 'success' : 'error'
}

export function citiesPriceView(status: CitiesCatalogStatus, product?: TourProduct) {
  if (status === 'idle' || status === 'pending') return { value: 'Checking price…', available: false }
  if (!product || typeof product.lowestPrice !== 'number' || !Number.isFinite(product.lowestPrice) || product.lowestPrice < 0) {
    return { value: status === 'error' ? 'Price unavailable' : 'Currently unavailable', available: false }
  }
  const digits = Number.isInteger(product.lowestPrice) ? 0 : 2
  const options: Intl.NumberFormatOptions = {
    style: 'currency', currency: product.currency || 'USD', minimumFractionDigits: digits, maximumFractionDigits: 2,
  }
  try {
    return { value: `From ${new Intl.NumberFormat('en-US', options).format(product.lowestPrice)}`, available: true }
  } catch {
    return { value: `From ${new Intl.NumberFormat('en-US', { ...options, currency: 'USD' }).format(product.lowestPrice)}`, available: true }
  }
}

export function signatureLandingPath(route: SignatureRoute, product?: TourProduct): string {
  const view = citiesPriceView('success', product)
  if (!view.available) return '/wish'
  const landingPath = product?.landingPath
  const safeLandingPath = typeof landingPath === 'string'
    && !/^\/cities\//i.test(landingPath)
    && /^\/(?!\/)/.test(landingPath)
    && !/^[a-z][a-z\d+.-]*:/i.test(landingPath)
    && !/[\\\u0000-\u001f\u007f]/.test(landingPath)
  return safeLandingPath ? landingPath : `/product/${route.slug}`
}

export function signatureCardDetails(route: SignatureRoute, status: CitiesCatalogStatus, product?: TourProduct) {
  const price = citiesPriceView(status, product)
  return {
    ...price,
    priceNote: price.available ? route.priceNote : '',
    action: price.available ? 'View details' : 'Write your wish',
  }
}

export function mapClassicActivity(activity: CitiesActivity) {
  const language = activity.language?.trim().toLowerCase()
  if (language && !['en', 'en-us', 'english'].includes(language)) return null
  const title = activity.title || activity.shareTitle || ''
  if (!language && /[\u3400-\u9fff]/.test(title)) return null
  return {
    code: activity.activityCode,
    image: activity.shareImageUrl || activity.archiveImageUrl || '/images/cities/route-xian.webp',
    days: activity.durationDescription?.trim() || '',
    city: activity.city || '',
    title,
    price: activity.priceDescription?.trim() || '',
    href: `/activity/${encodeURIComponent(activity.activityCode)}`,
  }
}
