export interface DateTime {
  date: string
  time: string
  tbd: boolean
}
export interface DateRange {
  start: string
  end: string
  tbd: boolean
}
export interface FormState {
  name: string
  email: string
  chat: string
  contact_pref: string
  city: string
  notes: string
  pax: { adults: number; children: number; infants?: number }
  service_combo: string
  trip_type: string
  origin: string
  destination: string
  depart: DateTime
  return_date: string
  date_flexible: boolean
  cabin: string
  same_as_flight: boolean
  hotel_checkin: string
  hotel_checkout: string
  rooms: number
  room_type: string
  hotel_pref: string
  hotel_area: string
  budget: string
  type: string
  airport: string
  manual_city: string
  terminal: string
  flight: string
  use: DateTime
  address: string
  return_use: DateTime
  return_address: string
  return_flight: string
  return_tbd: boolean
  meet_greet: boolean
  luggage: string
  vehicle: string
  child_seat: string
  duration: string
  date_range: DateRange
  hours: string
  pickup: string
  dropoff: string
  trip_scope: string
  driver_lang: string
  itinerary: string
  travel: DateRange
  guide_lang: string
  guide_days: string
  guide_type: string[]
  pace: string
  need_car: string
  pickup_mode: string
  pickup_hotel: string
  accessibility: string[]
  service: DateRange
  service_lang: string
  help: string[]
}
export interface FormField {
  key: string
  options?: { v: string; l: string }[]
  multi?: boolean
}
export function mountServiceForm(
  root: HTMLElement,
  line: string,
  locale: string,
  hooks: {
    restore: (initial: FormState, fields: FormField[]) => { values: FormState; open: boolean }
    save: (values: FormState, open: boolean) => void
    review: (values: FormState) => void
  }
): {
  prefill: (name: string, email: string) => void
  prefillCharter: (city: string, packageName: string, vehicle: string) => void
}
