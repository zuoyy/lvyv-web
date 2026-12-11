export type WishType = 'TRAVEL' | 'HEALTH' | 'BOTH'
export type DateMode = 'EXACT' | 'FLEXIBLE' | 'UNDECIDED'

export interface WishDraft {
  wishType: WishType
  description: string
  cities: string[]
  otherCity: string
  dateMode: DateMode
  startDate: string
  endDate: string
  preferredMonth: string
  durationCode: string
  paxUnknown: boolean
  paxAdults: number | null
  paxChildren: number | null
  budgetLevel: string
  interests: string[]
  healthConsent: boolean
  careTypes: string[]
  travelPace: string
  travelFit: string[]
  activityLevel: string
  preferredSetting: string
  extraServices: string[]
  specialNotes: string
  termsAccepted: boolean
  moreDetailsOpen: boolean
}

export const WISH_DRAFT_KEY = 'lvyv_wish_draft_v3'
export const wishOptions = {
  cities: ['Beijing', 'Xi’an', 'Shanghai', 'Chengdu', 'Chongqing', 'Guangzhou'],
  interests: ['History', 'Food', 'Culture', 'Nature', 'Nightlife', 'Local Life', 'Adventure', 'Art'],
  careTypes: ['Health Checkup', 'Dental Care', 'Eye & Vision', 'Specialist Care', 'Medical Imaging', 'Rehabilitation', 'Not Sure Yet'],
  budget: ['Under $500', '$500–$1,000', '$1,000–$2,000', '$2,000–$3,000', '$3,000–$5,000', '$5,000+', 'Help me decide'],
  duration: ['3–5 days', '6–10 days', '11–15 days', '16+ days', 'Not decided'],
  pace: ['Relaxed', 'Balanced', 'Packed with experiences'],
  fit: ['Solo-friendly', 'Couple-friendly', 'Family-friendly', 'Senior-friendly'],
  level: ['Easy', 'Moderate', 'Active', 'Challenging'],
  setting: ['Indoor', 'Outdoor', 'Mixed'],
  extras: ['Accommodation', 'Airport Pickup', 'Private Car', 'Local Guide', 'China SIM Card', 'Train Arrangements'],
} as const

const legacyLabels: Partial<Record<OptionGroup, Record<string, string>>> = {
  budget: { backpacker: 'Backpacker', comfort: 'Comfort', premium: 'Premium' },
  interests: { local_life: 'Local Life', solo_friendly: 'Solo-friendly', couple_friendly: 'Couple-friendly', family_friendly: 'Family-friendly', senior_friendly: 'Senior-friendly' },
  fit: { solo_friendly: 'Solo-friendly', couple_friendly: 'Couple-friendly', family_friendly: 'Family-friendly', senior_friendly: 'Senior-friendly' },
}

const codes = {
  cities: ['BEIJING', 'XIAN', 'SHANGHAI', 'CHENGDU', 'CHONGQING', 'GUANGZHOU'],
  interests: ['HISTORY', 'FOOD', 'CULTURE', 'NATURE', 'NIGHTLIFE', 'LOCAL_LIFE', 'ADVENTURE', 'ART'],
  careTypes: ['HEALTH_CHECKUP', 'DENTAL_CARE', 'EYE_VISION', 'SPECIALIST_CARE', 'MEDICAL_IMAGING', 'REHABILITATION', 'NOT_SURE_YET'],
  budget: ['UNDER_500', 'USD_500_1000', 'USD_1000_2000', 'USD_2000_3000', 'USD_3000_5000', 'USD_5000_PLUS'],
  duration: ['DAYS_3_5', 'DAYS_6_10', 'DAYS_11_15', 'DAYS_16_PLUS'],
  pace: ['RELAXED', 'BALANCED', 'PACKED'],
  fit: ['SOLO', 'COUPLE', 'FAMILY', 'SENIOR'],
  level: ['EASY', 'MODERATE', 'ACTIVE', 'CHALLENGING'],
  setting: ['INDOOR', 'OUTDOOR', 'MIXED'],
  extras: ['ACCOMMODATION', 'AIRPORT_PICKUP', 'PRIVATE_CAR', 'LOCAL_GUIDE', 'CHINA_SIM_CARD', 'TRAIN_ARRANGEMENTS'],
} as const

type OptionGroup = keyof typeof codes
const codeFor = (group: OptionGroup, label: string) => {
  const values = wishOptions[group] as readonly string[]
  const index = values.findIndex(value => value.toLocaleLowerCase() === label.toLocaleLowerCase())
  return codes[group][index] ?? null
}
const codesFor = (group: OptionGroup, labels: string[]) => labels.map(label => codeFor(group, label)).filter(code => code !== null)
export const optionLabel = (group: OptionGroup, value?: string | null) => {
  if (!value) return ''
  const normalized = value.trim().toLocaleLowerCase()
  const values = wishOptions[group] as readonly string[]
  const index = (codes[group] as readonly string[]).findIndex(code => code.toLocaleLowerCase() === normalized)
  if (index >= 0) return values[index]
  const labelIndex = values.findIndex(label => label.toLocaleLowerCase() === normalized)
  if (labelIndex >= 0) return values[labelIndex]
  return legacyLabels[group]?.[normalized] || value
}

export const localToday = (date = new Date()) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const cloneWishDraft = (draft: WishDraft): WishDraft => ({
  ...draft,
  cities: [...draft.cities], interests: [...draft.interests], careTypes: [...draft.careTypes],
  travelFit: [...draft.travelFit], extraServices: [...draft.extraServices],
})

export const toggleWishSingle = (current: string, value: string) => current === value ? '' : value

export const clearWishHealthData = (draft: WishDraft): WishDraft => ({
  ...draft, healthConsent: false, careTypes: [], description: '', specialNotes: '',
})

export const validateWishModal = (kind: 'city' | 'date' | 'pax' | 'budget', draft: WishDraft, today = localToday()) => {
  if (kind === 'date') {
    if (draft.dateMode === 'EXACT' && (!draft.startDate || !draft.endDate || draft.startDate < today || draft.endDate < draft.startDate)) return 'Choose valid start and end dates.'
    if (draft.dateMode === 'EXACT' && draft.startDate && draft.endDate) {
      const start = Date.parse(`${draft.startDate}T00:00:00`)
      const end = Date.parse(`${draft.endDate}T00:00:00`)
      if ((end - start) / 86_400_000 > 365) return 'Exact date range cannot exceed 365 days.'
    }
    if (draft.dateMode === 'FLEXIBLE' && draft.preferredMonth && draft.preferredMonth < today.slice(0, 7)) return 'Choose this month or a future month.'
  }
  if (kind === 'pax' && !isValidWishParty(draft)) return 'Adults must be between 1 and 50 and children between 0 and 50.'
  return ''
}

export const wishDestinationsLabel = (
  cities: Array<string | { code?: string; name?: string; label?: string }> = [],
  cityItems: Array<string | { code?: string; name?: string; label?: string }> = [],
  otherCity = '',
) => {
  const selected = cities.length ? cities : cityItems
  const labels = selected.map(city => typeof city === 'string'
    ? optionLabel('cities', city)
    : city?.label || city?.name || optionLabel('cities', city?.code))
  return [...labels, otherCity].filter(Boolean).join(', ') || 'Anywhere in China'
}

export const commitWishModalDraft = (current: WishDraft, temporary: WishDraft, kind: 'city' | 'date' | 'pax' | 'budget', today = localToday()) => {
  const error = validateWishModal(kind, temporary, today)
  if (error) return { draft: null, error }
  const fields: Record<typeof kind, (keyof WishDraft)[]> = {
    city: ['cities', 'otherCity'], date: ['dateMode', 'startDate', 'endDate', 'preferredMonth', 'durationCode'],
    pax: ['paxUnknown', 'paxAdults', 'paxChildren'], budget: ['budgetLevel'],
  }
  const next = cloneWishDraft(current)
  for (const field of fields[kind]) Object.assign(next, { [field]: temporary[field] })
  return { draft: next, error: '' }
}

export const wishSubmission = (draft: WishDraft) => {
  const d = cleanWishType(draft, draft.wishType)
  return {
    wishType: d.wishType, description: d.description.trim(), cities: codesFor('cities', d.cities), otherCity: d.otherCity.trim(),
    dateMode: d.dateMode, startDate: d.dateMode === 'EXACT' ? d.startDate : null, endDate: d.dateMode === 'EXACT' ? d.endDate : null,
    preferredMonth: d.dateMode === 'FLEXIBLE' ? d.preferredMonth || null : null,
    durationCode: d.dateMode === 'FLEXIBLE' ? codeFor('duration', d.durationCode) : null,
    paxUnknown: d.paxUnknown, paxAdults: d.paxUnknown ? null : d.paxAdults, paxChildren: d.paxUnknown ? null : d.paxChildren,
    budgetLevel: codeFor('budget', d.budgetLevel), interests: codesFor('interests', d.interests),
    healthConsent: d.healthConsent, careTypes: codesFor('careTypes', d.careTypes), travelPace: codeFor('pace', d.travelPace),
    travelFit: codesFor('fit', d.travelFit), activityLevel: codeFor('level', d.activityLevel), preferredSetting: codeFor('setting', d.preferredSetting),
    extraServices: codesFor('extras', d.extraServices), specialNotes: d.specialNotes.trim(), termsAccepted: d.termsAccepted,
  }
}

export const createWishDraft = (): WishDraft => ({
  wishType: 'TRAVEL', description: '', cities: [], otherCity: '', dateMode: 'FLEXIBLE', startDate: '', endDate: '',
  preferredMonth: '', durationCode: '', paxUnknown: true, paxAdults: null, paxChildren: null, budgetLevel: '',
  interests: [], healthConsent: false, careTypes: [], travelPace: '', travelFit: [], activityLevel: '',
  preferredSetting: '', extraServices: [], specialNotes: '', termsAccepted: false, moreDetailsOpen: false,
})

export const wishMeaningful = (d: WishDraft) => Boolean(
  d.description.trim().length >= 5 || d.specialNotes.trim().length >= 5 || d.cities.length || d.otherCity.trim()
  || (d.dateMode === 'EXACT' && Boolean(d.startDate && d.endDate)) || (d.dateMode === 'FLEXIBLE' && (d.preferredMonth || codeFor('duration', d.durationCode))) || (!d.paxUnknown && d.paxAdults !== null)
  || d.interests.length || d.careTypes.some(item => item !== 'Not Sure Yet') || codeFor('budget', d.budgetLevel) || d.travelPace
  || d.travelFit.length || d.activityLevel || d.preferredSetting || d.extraServices.length,
)

export const validateWish = (d: WishDraft) => {
  if (d.wishType !== 'TRAVEL' && !d.healthConsent) return 'Please accept the health information notice to continue.'
  if (!wishMeaningful(d)) return 'Please share a wish or choose at least one detail.'
  if (!d.termsAccepted) return 'Please agree to the Terms of Service and Privacy Policy.'
  const today = localToday()
  const dateError = validateWishModal('date', d, today)
  if (dateError) return dateError
  if (!isValidWishParty(d)) return 'Adults must be between 1 and 50 and children between 0 and 50.'
  return ''
}

export const cleanWishType = (d: WishDraft, wishType: WishType): WishDraft => {
  const next = { ...d, wishType }
  if (wishType === 'TRAVEL') {
    next.healthConsent = false
    next.careTypes = []
  }
  if (wishType === 'HEALTH') {
    next.interests = []
    next.travelPace = ''
    next.travelFit = []
    next.activityLevel = ''
    next.preferredSetting = ''
    next.budgetLevel = ''
  }
  return next
}

export const serializeWishDraft = (draft: WishDraft, now = Date.now()) => JSON.stringify({ savedAt: now, draft })

export const restoreWishDraft = (serialized: string | null, now = Date.now()): WishDraft | null => {
  if (!serialized) return null
  try {
    const stored = JSON.parse(serialized) as { savedAt?: number; draft?: Partial<WishDraft> }
    if (!stored.savedAt || now - stored.savedAt > 24 * 60 * 60 * 1000 || now < stored.savedAt || !stored.draft) return null
    const base = createWishDraft()
    return { ...base, ...stored.draft }
  } catch {
    return null
  }
}

export const wishTypeLabel = (type: WishType) => type === 'TRAVEL' ? 'Travel' : type === 'HEALTH' ? 'Health & Care' : 'Travel + Care'

export const wishTimingLabel = (d: { dateMode?: DateMode | null; startDate?: string | null; endDate?: string | null; preferredMonth?: string | null; durationCode?: string | null; tripDays?: number | string | null }) => {
  if (d.dateMode === 'EXACT') return d.startDate && d.endDate ? `${d.startDate} – ${d.endDate}` : 'Flexible dates'
  if (!d.dateMode && d.startDate && d.endDate) return `${d.startDate} – ${d.endDate}`
  if (!d.dateMode && d.tripDays) return `${d.tripDays} days`
  if (d.dateMode === 'UNDECIDED') return 'Just exploring'
  return [d.preferredMonth || 'Flexible dates', d.durationCode && d.durationCode !== 'Not decided' ? d.durationCode : ''].filter(Boolean).join(' · ')
}

export const wishTravelersLabel = (d: Pick<WishDraft, 'paxUnknown' | 'paxAdults' | 'paxChildren'>) => d.paxUnknown
  ? 'Add travelers'
  : `${d.paxAdults} adult${d.paxAdults === 1 ? '' : 's'}${d.paxChildren ? ` · ${d.paxChildren} ${d.paxChildren === 1 ? 'child' : 'children'}` : ''}`

export const isValidWishParty = (d: Pick<WishDraft, 'paxUnknown' | 'paxAdults' | 'paxChildren'>) => d.paxUnknown || (
  d.paxAdults !== null && Number.isInteger(d.paxAdults) && d.paxAdults >= 1 && d.paxAdults <= 50
  && Number.isInteger(d.paxChildren ?? 0) && (d.paxChildren ?? 0) >= 0 && (d.paxChildren ?? 0) <= 50
)
