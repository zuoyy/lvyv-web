import { serviceOptions } from './serviceOptions.ts'

export const serviceRequestCodes = {
  'flights-hotels': 'TRAVEL-FLIGHTS-HOTELS',
  'airport-pickup': 'TRAVEL-AIRPORT-PICKUP',
  'private-charter': 'TRAVEL-PRIVATE-CHARTER',
  'local-guide': 'TRAVEL-LOCAL-GUIDE',
  'dedicated-concierge-consulting-assistance': 'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE',
} as const

export type ServiceSlug = keyof typeof serviceRequestCodes
type FieldDefinition = { key: string; label: string; options?: Record<string, string> }

const fields: Record<ServiceSlug, FieldDefinition[]> = {
  'flights-hotels': [
    {
      key: 'bookingType',
      label: 'Booking type',
      options: {
        both: 'Flights + Hotel (recommended)',
        flights: 'Flights only',
        hotel: 'Hotel only',
        multi: 'Multi-city',
      },
    },
    { key: 'origin', label: 'Departure city / airport' },
    { key: 'destination', label: 'Arrival city / airport' },
    { key: 'departureDate', label: 'Departure date' },
    { key: 'returnDate', label: 'Return date' },
    { key: 'tripType', label: 'Trip type' },
    { key: 'dateFlexible', label: 'Dates flexible' },
    { key: 'multiCitySegments', label: 'Multi-city segments' },
    { key: 'cabin', label: 'Cabin class', options: { recommend: 'Concierge’s recommendation', tbd: 'TBD' } },
    { key: 'hotelCategory', label: 'Hotel preference' },
    { key: 'rooms', label: 'Rooms' },
    { key: 'checkIn', label: 'Hotel check-in' },
    { key: 'checkOut', label: 'Hotel check-out' },
    { key: 'sameAsFlight', label: 'Hotel dates follow flights' },
    { key: 'adults', label: 'Adults' },
    { key: 'children', label: 'Children 2–11' },
    { key: 'infants', label: 'Infants under 2' },
    { key: 'roomType', label: 'Room type' },
    { key: 'hotelArea', label: 'Location preference' },
    { key: 'budget', label: 'Hotel budget' },
    { key: 'contactChannel', label: 'Preferred contact channel' },
  ],
  'airport-pickup': [
    { key: 'transferType', label: 'Transfer type' },
    { key: 'airport', label: 'City and airport' },
    { key: 'terminal', label: 'Terminal' },
    { key: 'flightNumber', label: 'Flight number' },
    { key: 'flightDateTime', label: 'Flight date and time' },
    { key: 'pickupAddress', label: 'Pickup location' },
    { key: 'dropoffAddress', label: 'Drop-off location' },
    { key: 'adults', label: 'Adults' },
    { key: 'children', label: 'Children under 12' },
    { key: 'luggage', label: 'Luggage' },
    { key: 'vehicle', label: 'Vehicle preference' },
    { key: 'childSeats', label: 'Child seats' },
    { key: 'meetGreet', label: 'Meet and greet' },
    { key: 'returnUndecided', label: 'Return not decided yet', options: { Yes: 'Skip for now' } },
    { key: 'returnFlightNumber', label: 'Return flight number' },
    { key: 'returnFlightDateTime', label: 'Return flight date and time' },
    { key: 'returnAddress', label: 'Return pickup / drop-off address' },
    { key: 'manualCity', label: 'Other city' },
    { key: 'contactChannel', label: 'Preferred contact channel' },
  ],
  'private-charter': [
    { key: 'duration', label: 'Hire duration' },
    { key: 'serviceDateTime', label: 'Hire date and pickup time' },
    { key: 'dateRange', label: 'Multi-day dates' },
    { key: 'hours', label: 'Daily hours' },
    { key: 'adults', label: 'Adults' },
    { key: 'children', label: 'Children under 12' },
    { key: 'pickupLocation', label: 'Pickup location' },
    { key: 'dropoffLocation', label: 'Drop-off location' },
    { key: 'luggage', label: 'Luggage pieces' },
    { key: 'vehicle', label: 'Vehicle preference' },
    { key: 'childSeats', label: 'Child seats' },
    { key: 'tripScope', label: 'Trip scope' },
    { key: 'driverLanguage', label: 'Driver language' },
    { key: 'contactChannel', label: 'Preferred contact channel' },
  ],
  'local-guide': [
    { key: 'startDate', label: 'Start date' },
    { key: 'endDate', label: 'End date' },
    { key: 'adults', label: 'Adults' },
    { key: 'children', label: 'Children under 12' },
    { key: 'language', label: 'Guiding language' },
    { key: 'guideDays', label: 'Guide duration' },
    { key: 'guideType', label: 'Tour interests' },
    { key: 'pace', label: 'Pace' },
    { key: 'needCar', label: 'Car preference' },
    { key: 'pickupMode', label: 'Meeting point' },
    { key: 'pickupHotel', label: 'Pickup hotel' },
    { key: 'accessibility', label: 'Traveller needs' },
    { key: 'guideStyle', label: 'Guide style' },
    { key: 'contactChannel', label: 'Preferred contact channel' },
  ],
  'dedicated-concierge-consulting-assistance': [
    { key: 'startDate', label: 'Start date' },
    { key: 'endDate', label: 'End date' },
    { key: 'services', label: 'Requested assistance' },
    { key: 'onsitePartner', label: 'On-site local partner' },
    { key: 'adults', label: 'Adults' },
    { key: 'children', label: 'Children under 12' },
    { key: 'language', label: 'Service language' },
    { key: 'budget', label: 'Budget range' },
    { key: 'contactChannel', label: 'Preferred contact channel' },
  ],
}

const legacyFields: Record<string, FieldDefinition[]> = {
  'TRAVEL-FLIGHTS-HOTELS': [
    { key: 'route', label: 'Flight route' },
    { key: 'cabin', label: 'Cabin class', options: { recommend: 'Concierge’s recommendation', tbd: 'TBD' } },
    {
      key: 'hotel',
      label: 'Hotel preference',
      options: {
        luxury: 'Luxury five-star',
        chain: 'International chain, club floor',
        design: 'Boutique design hotel',
        aironly: 'Flights only, no hotel',
        recommend: 'Concierge’s recommendation',
        tbd: 'TBD',
      },
    },
    {
      key: 'bundle',
      label: 'Service bundle',
      options: {
        both: 'Flights + hotel',
        air: 'Flights only',
        hotel: 'Hotel only',
        multi: 'Multi-city segments',
        tbd: 'TBD',
      },
    },
    { key: 'travelers', label: 'Air passengers' },
    { key: 'hotelCity', label: 'Hotel city' },
    { key: 'hotelName', label: 'Hotel name' },
  ],
  'TRAVEL-AIRPORT-PICKUP': [
    { key: 'flight', label: 'Flight number' },
    { key: 'transferType', label: 'Transfer type' },
    { key: 'luggage', label: 'Luggage' },
    { key: 'vehicle', label: 'Vehicle' },
  ],
  'TRAVEL-PRIVATE-CHARTER': [
    { key: 'days', label: 'Charter duration' },
    { key: 'vehicle', label: 'Vehicle' },
  ],
  'TRAVEL-LOCAL-GUIDE': [
    { key: 'days', label: 'Guide days' },
    { key: 'language', label: 'Language' },
  ],
  'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE': [
    { key: 'days', label: 'Support days' },
    { key: 'language', label: 'Language' },
  ],
}

export const serviceRequestDetailDefinitions = (code?: string) => {
  const slug = (Object.entries(serviceRequestCodes).find(([, value]) => value === code)?.[0] ?? '') as ServiceSlug
  return slug ? fields[slug] : []
}

function stringValue(value: unknown) {
  if (Array.isArray(value))
    return value
      .map((item) => String(item).trim())
      .filter(Boolean)
      .join('|')
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
}

export function serviceRequestPayload(slug: ServiceSlug, values: Record<string, unknown>) {
  const serviceCode = serviceRequestCodes[slug]
  const defs = fields[slug]
  const serviceDetails = Object.fromEntries(
    defs.flatMap(({ key }) => {
      const value = stringValue(values[key])
      return value ? [[key, value]] : []
    })
  )
  const itinerary = stringValue(values.itinerary)
  const extra = stringValue(values.notes)
  const notes = [
    itinerary && `Itinerary & attractions\n${itinerary}`,
    itinerary && extra ? `Additional notes\n${extra}` : extra,
  ]
    .filter(Boolean)
    .join('\n\n')
  return {
    serviceCode,
    contactName: stringValue(values.name),
    contactEmail: stringValue(values.email),
    contactChat: stringValue(values.chat) || undefined,
    city: stringValue(values.city),
    dates: stringValue(values.dates) || undefined,
    pax: stringValue(values.pax) || undefined,
    notes: notes || undefined,
    serviceDetails,
  }
}

export const serviceRequestName = (code?: string) =>
  ((
    {
      'TRAVEL-FLIGHTS-HOTELS': 'Flights & Hotels',
      'TRAVEL-AIRPORT-PICKUP': 'Airport Transfer',
      'TRAVEL-PRIVATE-CHARTER': 'Private Charter',
      'TRAVEL-LOCAL-GUIDE': 'Local Guide',
      'TRAVEL-DEDICATED-CONCIERGE-CONSULTING-ASSISTANCE': 'Dedicated Concierge',
    } as Record<string, string>
  )[code ?? ''] ?? 'Travel service')

const chineseLabels: Record<string, string> = {
  bookingType: '预订类型',
  tripType: '行程类型',
  origin: '出发地',
  destination: '目的地',
  departureDate: '出发日期',
  returnDate: '返程日期',
  dateFlexible: '日期灵活',
  cabin: '舱位',
  adults: '成人',
  children: '儿童',
  infants: '婴儿',
  checkIn: '入住日期',
  checkOut: '退房日期',
  sameAsFlight: '与航班日期同步',
  rooms: '房间数',
  roomType: '房型',
  hotelCategory: '酒店等级',
  hotelArea: '区域偏好',
  budget: '预算',
  contactChannel: '首选联系渠道',
  transferType: '接送类型',
  airport: '机场',
  manualCity: '其他城市',
  terminal: '航站楼',
  flightNumber: '航班号',
  flightDateTime: '航班日期和时间',
  pickupAddress: '上车地址',
  dropoffAddress: '送达地址',
  returnUndecided: '返程未定',
  returnFlightNumber: '返程航班号',
  returnAddress: '返程上车地址',
  returnFlightDateTime: '返程航班日期和时间',
  luggage: '行李',
  vehicle: '车型',
  childSeats: '儿童座椅',
  meetGreet: '举牌接机',
  duration: '用车时长',
  serviceDateTime: '取车日期和时间',
  dateRange: '用车日期区间',
  hours: '每日用车时长',
  pickupLocation: '上车地点',
  dropoffLocation: '下车地点',
  tripScope: '行程范围',
  driverLanguage: '司机语言',
  startDate: '开始日期',
  endDate: '结束日期',
  guideDays: '向导服务天数',
  language: '服务语言',
  guideType: '游览兴趣',
  pace: '游览节奏',
  needCar: '是否需要用车',
  pickupMode: '集合方式',
  pickupHotel: '酒店名称',
  accessibility: '同行需求',
  services: '远程协助',
  onsitePartner: '现场协助',
}

export function serviceRequestDetailRows(code: string | undefined, values?: Record<string, string>, zh = false) {
  if (!values) return []
  const definitions = [...serviceRequestDetailDefinitions(code), ...(legacyFields[code ?? ''] ?? [])]
  return [...new Map(definitions.map((field) => [field.key, field])).values()].flatMap(
    ({ key, label, options }) => {
      const raw = values[key]?.trim()
      if (!raw) return []
      const choices =
        serviceOptions[
          key === 'vehicle' && code === serviceRequestCodes['airport-pickup'] ? 'transferVehicle' : key
        ]
      const parts = ['guideType', 'accessibility', 'services'].includes(key) ? raw.split('|') : [raw]
      const value = parts
        .map((v) => {
          if (v === 'TBD') return zh ? '待定' : 'TBD'
          if (choices && Object.hasOwn(choices, v)) return choices[v]![zh ? 1 : 0]
          if (zh && key === 'dateRange') return v.replace(' to ', ' 至 ')
          return options && Object.hasOwn(options, v) ? options[v] : v
        })
        .join(zh ? '、' : ', ')
      return [{ key, label: zh ? chineseLabels[key] ?? label : label, value }]
    }
  )
}

export const serviceRequestDraftKey = (slug: string) => `lvyv_service_request_draft_v1:${slug}`

export function readServiceRequestDraft(
  raw: string | null,
  now = Date.now()
): Record<string, unknown> | undefined {
  if (!raw) return
  try {
    const { savedAt, values, version, open, reviewAfterLogin } = JSON.parse(raw)
    if (!Number.isFinite(savedAt) || savedAt > now || now - savedAt >= 86_400_000) return
    if (!values || typeof values !== 'object' || Array.isArray(values) || !Object.keys(values).length) return
    if (version === 2) return { ...values, open: open === true, reviewAfterLogin: reviewAfterLogin === true }
    if (Object.values(values).some((v) => typeof v !== 'string')) return
    return values
  } catch {
    return
  }
}
