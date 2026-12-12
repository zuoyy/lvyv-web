export const serviceRequestCodes = {
  'flights-hotels': 'TRAVEL-FLIGHTS-HOTELS',
  'airport-pickup': 'TRAVEL-AIRPORT-PICKUP',
  'private-charter': 'TRAVEL-PRIVATE-CHARTER',
  'local-guide': 'TRAVEL-LOCAL-GUIDE',
  'dedicated-concierge-consulting-assistance': 'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE',
} as const

type ServiceSlug = keyof typeof serviceRequestCodes
type Field = [input: string, key: string, label: string, options?: Record<string, string>]

const recommendation = { recommend: "Concierge's recommendation", tbd: 'TBD' }
const languageFields: Field[] = [['days', 'days', 'Days'], ['lang', 'language', 'Service language']]
const fieldOptions = (labels: string[]) => Object.fromEntries(labels.map(label => [label, label]))
const services: Record<string, { name: string; fields: Field[] }> = {
  'TRAVEL-FLIGHTS-HOTELS': { name: 'Flights & Hotels', fields: [
    ['route', 'route', 'Flight route'],
    ['cabin', 'cabin', 'Cabin class', { ...recommendation, business: 'Business class', first: 'First class', premium: 'Premium economy', economy: 'Economy' }],
    ['hotel', 'hotel', 'Hotel preference', { ...recommendation, luxury: 'Luxury five-star (Aman / Rosewood / Four Seasons)', chain: 'International chain, club floor', design: 'Boutique design hotel', aironly: 'Flights only, no hotel' }],
    ['bundle', 'bundle', 'Service bundle', { both: 'Flights + hotel (recommended)', air: 'Flights only (business / first)', hotel: 'Hotel only', multi: 'Multi-city segments', tbd: 'TBD' }],
  ] },
  'TRAVEL-AIRPORT-PICKUP': { name: 'Airport Pickup', fields: [
    ['flight', 'flight', 'Flight number'],
    ['type', 'transferType', 'Transfer type', fieldOptions(['Airport pickup', 'Airport drop-off', 'Pickup + drop-off (round trip)', 'TBD'])],
    ['luggage', 'luggage', 'Luggage', fieldOptions(['0–2 pieces', '3–4 pieces', '5–6 pieces', '6+ pieces', 'TBD'])],
    ['vehicle', 'vehicle', 'Preferred vehicle', fieldOptions(['Let our concierge recommend', 'Comfort sedan (1–3 pax)', '7-seat business MPV (4–6 pax)', 'Minivan / luxury (6+ pax)'])],
  ] },
  'TRAVEL-PRIVATE-CHARTER': { name: 'Private Charter', fields: [['days', 'days', 'Charter duration', fieldOptions(['Half day (4h)', 'Full day (8h)', '2 days', '3 days', '4–6 days', '7+ days', 'TBD'])], ['lang', 'vehicle', 'Preferred vehicle', fieldOptions(['Comfort Sedan (1–3)', 'Executive 7-Seater MPV (4–6)', 'Luxury Sprinter', 'Let the concierge choose', 'TBD'])]] },
  'TRAVEL-LOCAL-GUIDE': { name: 'Local Guide', fields: [['days', 'days', 'Days', fieldOptions(['1 day', '2 days', '3 days', '4 days', '5 days', '6+ days / TBD'])], ['lang', 'language', 'Service language', fieldOptions(['English', 'Japanese', 'Korean', 'French', 'Spanish', 'German', 'Chinese'])]] },
  'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE': { name: 'Dedicated Concierge Consulting & Assistance', fields: [['days', 'days', 'Days', fieldOptions(['7 days', '10 days', '14 days', '21 days', '30 days', '30+ days / TBD'])], ['lang', 'language', 'Service language', fieldOptions(['English', 'Japanese 日本語', 'Korean 한국어', 'French Français', 'Spanish Español', 'German Deutsch', 'Chinese 中文'])]] },
}

const commonFields: Field[] = [
  ['name', 'contactName', 'Name'], ['email', 'contactEmail', 'Email'], ['chat', 'contactChat', 'WeChat / WhatsApp'],
  ['city', 'city', 'City'], ['dates', 'dates', 'Travel dates'], ['pax', 'pax', 'Travelers'], ['notes', 'notes', 'Notes'],
]

function mapFields(fields: Field[], values: Record<string, unknown>) {
  return Object.fromEntries(fields.flatMap(([input, key]) => {
    const raw = values[input]
    const value = typeof raw === 'string' ? raw.trim() : ''
    return value ? [[key, value]] : []
  }))
}

export function serviceRequestPayload(slug: ServiceSlug, values: Record<string, unknown>) {
  const serviceCode = serviceRequestCodes[slug]
  return { serviceCode, ...mapFields(commonFields, values), serviceDetails: mapFields(services[serviceCode]!.fields, values) }
}

export const serviceRequestName = (code?: string) => services[code ?? '']?.name ?? 'Travel service'

export function serviceRequestDetailRows(code: string | undefined, values?: Record<string, string>) {
  return (services[code ?? '']?.fields ?? []).flatMap(([, key, label, options]) => {
    const value = values?.[key]
    return value ? [{ key, label, value: options?.[value] ?? value }] : []
  })
}

export const serviceRequestDraftKey = (slug: string) => `lvyv_service_request_draft_v1:${slug}`

export function readServiceRequestDraft(raw: string | null, now = Date.now()): Record<string, string> | undefined {
  if (!raw) return
  try {
    const draft = JSON.parse(raw)
    if (!Number.isFinite(draft?.savedAt) || draft.savedAt > now || now - draft.savedAt >= 86_400_000) return
    const values = draft.values
    if (!values || typeof values !== 'object' || Array.isArray(values)) return
    const entries = Object.entries(values)
    if (!entries.length || entries.some(([, value]) => typeof value !== 'string')) return
    return values
  } catch { /* Ignore malformed drafts. */ }
}
