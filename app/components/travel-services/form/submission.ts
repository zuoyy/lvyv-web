import type { DateRange, DateTime, FormField, FormState } from './engine.js'
import { serviceRequestPayload, type ServiceSlug } from '../../../utils/serviceRequestOptions.ts'

export const formLines = {
  'flights-hotels': 'booking',
  'private-charter': 'charter',
  'airport-pickup': 'transfer',
  'local-guide': 'guide',
  'dedicated-concierge-consulting-assistance': 'concierge',
} as const
const flag = (value: boolean) => (value ? 'yes' : 'no')
const dateTime = (v: DateTime) => (v.tbd ? 'TBD' : `${v.date} ${v.time}`.trim())
const range = (v: DateRange) => (v.tbd ? 'TBD' : `${v.start} to ${v.end}`)

// Only serialize the active branch. A draft may still contain values from another choice.
export function formPayload(slug: ServiceSlug, s: FormState) {
  const data: Record<string, unknown> = {
    name: s.name,
    email: s.email,
    chat: s.chat,
    contactChannel: s.contact_pref,
    city: s.city,
    notes: s.notes,
    ...s.pax,
    pax: `${s.pax.adults} adults, ${s.pax.children} children`,
  }
  const line = formLines[slug]
  if (line === 'booking') {
    const air = s.service_combo !== 'hotel',
      hotel = s.service_combo !== 'flight',
      round = s.trip_type === 'round'
    const start = s.depart.tbd ? 'TBD' : s.depart.date
    Object.assign(data, {
      city: s.destination,
      destination: s.destination,
      bookingType: s.service_combo,
      pax: `${data.pax}, ${s.pax.infants} infants`,
      dates: air
        ? [start, round && s.return_date].filter(Boolean).join(' to ')
        : `${s.hotel_checkin} to ${s.hotel_checkout}`,
    })
    if (air)
      Object.assign(data, {
        origin: s.origin,
        departureDate: start,
        tripType: s.trip_type,
        returnDate: round ? s.return_date : '',
        dateFlexible: s.trip_type === 'multi' ? '' : flag(s.date_flexible),
        cabin: s.cabin,
      })
    if (hotel)
      Object.assign(data, {
        checkIn: s.hotel_checkin,
        checkOut: s.hotel_checkout,
        sameAsFlight: air && round ? flag(s.same_as_flight) : '',
        rooms: s.rooms,
        roomType: s.room_type,
        hotelCategory: s.hotel_pref,
        hotelArea: s.hotel_area,
        budget: s.budget,
      })
  } else if (line === 'charter' || line === 'transfer') {
    Object.assign(data, { vehicle: s.vehicle, luggage: s.luggage, childSeats: s.child_seat })
    if (line === 'charter') {
      const multi = ['d2', 'd3', 'd46', 'd7'].includes(s.duration)
      Object.assign(data, {
        duration: s.duration,
        serviceDateTime: dateTime(s.use),
        dates: multi ? range(s.date_range) : dateTime(s.use),
        pickupLocation: s.pickup,
        dropoffLocation: s.dropoff,
        tripScope: s.trip_scope,
        driverLanguage: s.driver_lang,
        itinerary: s.itinerary,
      })
      if (multi) Object.assign(data, { dateRange: range(s.date_range), hours: s.hours })
    } else {
      const manual = s.city === '__other'
      Object.assign(data, {
        city: manual ? s.manual_city : s.city,
        transferType: s.type,
        airport: manual ? '' : s.airport,
        manualCity: manual ? s.manual_city : '',
        terminal: s.terminal,
        flightNumber: s.flight,
        dates: dateTime(s.use),
        flightDateTime: dateTime(s.use),
      })
      if (s.type === 'dropoff') data.pickupAddress = s.address
      else Object.assign(data, { dropoffAddress: s.address, meetGreet: flag(s.meet_greet) })
      if (s.type === 'round') {
        data.returnUndecided = flag(s.return_tbd)
        if (!s.return_tbd)
          Object.assign(data, {
            returnFlightNumber: s.return_flight,
            returnFlightDateTime: dateTime(s.return_use),
            returnAddress: s.return_address,
          })
      }
    }
  } else {
    const dates = line === 'guide' ? s.travel : s.service
    Object.assign(data, {
      dates: range(dates),
      startDate: dates.tbd ? 'TBD' : dates.start,
      endDate: dates.tbd ? 'TBD' : dates.end,
    })
    if (line === 'guide')
      Object.assign(data, {
        language: s.guide_lang,
        guideDays: dates.tbd ? s.guide_days : 1 + (Date.parse(dates.end) - Date.parse(dates.start)) / 86400000,
        guideType: s.guide_type.join('|'),
        pace: s.pace,
        needCar: s.need_car,
        pickupMode: s.pickup_mode,
        pickupHotel: s.pickup_mode === 'hotel' ? s.pickup_hotel : '',
        accessibility: s.accessibility.join('|'),
      })
    else
      Object.assign(data, {
        language: s.service_lang,
        services: s.help.filter((v) => v !== 'referral').join('|'),
        onsitePartner: flag(s.help.includes('referral')),
        budget: s.budget,
      })
  }
  return serviceRequestPayload(slug, data)
}

// Read the flat draft used before grouped controls were introduced. Only recognised
// option codes/labels can be recovered unambiguously from old multi-select strings.
function legacyDraft(draft: Record<string, unknown>, fields: FormField[]) {
  const d = { ...draft }
  const aliases: Record<string, string> = {
    bookingType: 'service_combo',
    tripType: 'trip_type',
    returnDate: 'return_date',
    checkIn: 'hotel_checkin',
    checkOut: 'hotel_checkout',
    hotelCategory: 'hotel_pref',
    hotelArea: 'hotel_area',
    roomType: 'room_type',
    contactChannel: 'contact_pref',
    transferType: 'type',
    airportCity: 'city',
    flightNumber: 'flight',
    manualCity: 'manual_city',
    pickupLocation: 'pickup',
    dropoffLocation: 'dropoff',
    childSeats: 'child_seat',
    driverLanguage: 'driver_lang',
    tripScope: 'trip_scope',
    guideDays: 'guide_days',
    guideType: 'guide_type',
    pickupMode: 'pickup_mode',
    pickupHotel: 'pickup_hotel',
    needCar: 'need_car',
    services: 'help',
    returnAddress: 'return_address',
    returnFlightNumber: 'return_flight',
  }
  for (const [key, target] of Object.entries(aliases)) if (d[key] != null) d[target] = d[key]
  if (d.service_combo === 'flights') d.service_combo = 'flight'
  if (typeof d.contact_pref === 'string') d.contact_pref = d.contact_pref.toLowerCase()
  if (d.rooms) d.rooms = Number(d.rooms)
  d.pax = Object.fromEntries(['adults', 'children', 'infants'].filter((k) => d[k]).map((k) => [k, Number(d[k])]))
  d.address = d.pickupAddress || d.dropoffAddress || d.address
  for (const [key, old] of Object.entries({
    date_flexible: 'dateFlexible',
    same_as_flight: 'sameAsFlight',
    return_tbd: 'returnUndecided',
    meet_greet: 'meetGreet',
  })) {
    if (typeof d[old] === 'string') d[key] = /^(yes|true|1)$/i.test(String(d[old]))
  }
  if (typeof d.dateRange === 'string') {
    const [start, end] = d.dateRange.split(' to ')
    d.date_range = { start, end, tbd: d.dateRange === 'TBD' }
  }
  d.guide_lang = d.guide_lang || d.language
  d.service_lang = d.service_lang || d.language
  d.travel = d.service = { start: d.startDate, end: d.endDate, tbd: d.startDate === 'TBD' }
  d.depart = { date: d.departureDate, tbd: d.departureDate === 'TBD' }
  for (const [field, input] of [
    ['use', d.serviceDateTime || d.flightDateTime],
    ['return_use', d.returnFlightDateTime],
  ] as const) {
    if (typeof input !== 'string') continue
    const [date, time] = input.split(/[ T]/)
    d[field] = { date, time, tbd: input === 'TBD' }
  }
  for (const f of fields) {
    const input = d[f.key]
    if (!f.multi || typeof input !== 'string') continue
    const whole = f.options?.find((o) => o.l === input || o.v === input)
    d[f.key] = whole ? [whole.v] : input.split(/\s*(?:\||\/)\s*/)
  }
  if (d.onsitePartner === 'yes') d.help = [...(Array.isArray(d.help) ? d.help : []), 'referral']
  return d
}

export function restoreValues(initial: FormState, fields: FormField[], draft: Record<string, unknown>) {
  // Copy only keys present in this service's defaults, including nested dates and counters.
  function merge(base: Record<string, unknown>, saved: Record<string, unknown>) {
    for (const [key, value] of Object.entries(base)) {
      const input = saved[key]
      if (Array.isArray(value)) {
        if (Array.isArray(input) && input.every((item) => typeof item === 'string')) base[key] = input
      } else if (typeof value === 'object' && value) {
        if (input && typeof input === 'object' && !Array.isArray(input))
          merge(value as Record<string, unknown>, input as Record<string, unknown>)
      } else if (typeof value === typeof input) base[key] = input
    }
  }
  const base = structuredClone(initial) as unknown as Record<string, unknown>
  merge(base, typeof draft.pax === 'object' ? draft : legacyDraft(draft, fields))
  for (const value of [base, base.travel, base.service, base.use, base.date_range, base.depart, base.return_use]) {
    if (!value || typeof value !== 'object') continue
    const group = value as Record<string, unknown>
    for (const key of ['date', 'start', 'end', 'return_date', 'hotel_checkin', 'hotel_checkout']) {
      const date = group[key]
      if (
        typeof date === 'string' &&
        date &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
          !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date)
      )
        group[key] = ''
    }
    if (typeof group.time === 'string' && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(group.time)) group.time = ''
  }
  for (const f of fields) {
    const options = f.options
    if (!options) continue
    const code = (v: unknown) => options.find((o) => o.v === v || o.l === v)?.v
    const v = base[f.key]
    base[f.key] =
      f.multi && Array.isArray(v)
        ? [...new Set(v.map(code).filter(Boolean))]
        : code(v) ?? (initial as unknown as Record<string, unknown>)[f.key]
  }
  const pax = base.pax as FormState['pax']
  for (const [key, limit] of [
    ['adults', 20],
    ['children', 10],
    ['infants', 5],
  ] as const) {
    const v = pax[key]
    if (v != null && (!Number.isInteger(v) || v < (key === 'adults' ? 1 : 0) || v > limit))
      pax[key] = key === 'adults' ? 2 : 0
  }
  if ('rooms' in base && (!Number.isInteger(base.rooms) || Number(base.rooms) < 1 || Number(base.rooms) > 5))
    base.rooms = 1
  return base as unknown as FormState
}
