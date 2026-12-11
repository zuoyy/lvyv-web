export type CitySignatureExperience = {
  id: string
  slug: string
  productCode: string
  kicker: string
  titleParts: [string, string]
  image: string
  alt: string
  city: string
  duration: string
  group: string
  priceUnit: string
  lead: string
  quote: string
  includes: [string, string][]
  days: [string, string, string][]
  notes: string[]
  facts: [string, string][]
  otherIds: string[]
}

export const citySignatureExperienceIds = ['pharmacy', 'ritual', 'wrist', 'silk', 'hospital', 'face'] as const
export type CitySignatureExperienceId = typeof citySignatureExperienceIds[number]

export const citySignatureExperiences: Record<CitySignatureExperienceId, CitySignatureExperience> = {
  pharmacy: {
    id: 'pharmacy', slug: 'xian-ancient-pharmacy', productCode: 'ENC-XA-ANCIENT-PHARMACY', kicker: 'Signature · Xi’an',
    titleParts: ['A 2,000-year-old ', 'pharmacy'], image: '/images/cities/hero-museum.webp', alt: 'Terracotta warriors in their pit, Xi’an',
    city: 'Xi’an', duration: '3 days / 2 nights', group: 'Private, 1–4', priceUnit: 'per person · two nights included',
    lead: 'Three days in Xi’an, built around a herbal pharmacy that has filled prescriptions since before the Tang. The consultation, the herbs, the tea — plus the warriors and the wall at sunset you actually came for.',
    quote: '“I walked into a chemist older than my country and came out holding a prescription that worked. Herb market, moxibustion, Tang-dynasty tea, a pulse reading. Then the warriors and a city wall at sunset.”',
    includes: [['Licensed TCM practitioner', '60-minute consultation, pulse and tongue'], ['English coordinator', 'With you from arrival to departure'], ['Written report', 'Constitution, findings, follow-up — same day, in English'], ['Herb market walk', 'With a translator who knows the vendors'], ['Two nights', 'Courtyard hotel inside the city wall'], ['Transfers', 'Airport and every in-city move']],
    facts: [['Duration', '3 days, 2 nights'], ['City', 'Xi’an'], ['Group', 'Private, 1–4'], ['Practitioner', 'Licensed TCM']],
    days: [['Day 1', 'Land, then the pulse', 'Airport pickup and check-in inside the wall. Late afternoon consultation: pulse, tongue, constitution. The written report reaches you before dinner.'], ['Day 2', 'Herbs, moxibustion, tea', 'Morning at the herb market with the translator, an hour of moxibustion, then a Tang-dynasty tea room. Nothing is scheduled before ten.'], ['Day 3', 'Warriors, then the wall', 'Terracotta warriors early, before the coaches. City wall on a bicycle at golden hour. Transfer to the airport or the train.']],
    notes: ['A consultation and traditional treatment — not a diagnostic report you can hand to an insurer.', 'Bring your medication list in English, or send it ahead and we translate it for the practitioner.', 'Three weeks’ notice is comfortable. One week is often possible — ask before you book flights.'],
    otherIds: ['ritual', 'wrist', 'silk'],
  },
  ritual: {
    id: 'ritual', slug: 'beijing-china-ritual', productCode: 'ENC-BJ-CHINA-RITUAL', kicker: 'Signature · Beijing',
    titleParts: ['China ', 'ritual'], image: '/images/cities/hero-wall.webp', alt: 'The Great Wall on a green ridge north of Beijing',
    city: 'Beijing', duration: '3 days / 2 nights', group: 'Private, 1–4', priceUnit: 'per person · two nights included',
    lead: 'Three days in Beijing around the appointments you keep postponing: a dentist, an eye exam, a full check-up. Everything happens in international clinics with an interpreter beside you, and the rest of the days are yours.',
    quote: '“I flew to China for a dentist, glasses and a doctor — and paid less than my rent. The savings covered the flight.”',
    includes: [['Dental', 'Cleaning, check-up and X-ray'], ['Eye exam', 'Plus two pairs of glasses, usually ready in 24 hours'], ['Full check-up', 'Bloods, ECG, ultrasound, English report'], ['Interpreter', 'At every appointment, start to finish'], ['Two nights', 'Hotel near Sanlitun, walkable to both clinics'], ['Transfers', 'Airport and clinic runs']],
    facts: [['Duration', '3 days, 2 nights'], ['City', 'Beijing'], ['Group', 'Private, 1–4'], ['Clinics', 'International, English-speaking']],
    days: [['Day 1', 'Dentist', 'Land, check in, then the dental clinic: cleaning, X-ray, a plan written in English. Dinner within walking distance.'], ['Day 2', 'Check-up, then glasses', 'Morning fast for bloods and imaging; afternoon eye exam, frames chosen, lenses cut overnight.'], ['Day 3', 'Collect, then walk', 'Pick up the glasses, an hour in the hutongs, transfer out. Add a Wall day if you have one more.']],
    notes: ['Appointments are held before you fly and confirmed five days out.', 'No surgery and no orthodontics on this route — ask us and we will refer you.', 'Bring any current prescriptions; the clinics will match local equivalents.'],
    otherIds: ['pharmacy', 'wrist', 'silk'],
  },
  wrist: {
    id: 'wrist', slug: 'xian-wrist-pharmacy-day', productCode: 'ENC-XA-WRIST-PHARMACY-DAY', kicker: 'Signature · Xi’an',
    titleParts: ['The doctor who reads your ', 'wrist'], image: '/images/cities/enc-real-pulse.webp', alt: 'A practitioner reading a patient’s pulse at the wrist',
    city: 'Xi’an', duration: '1 day', group: 'Private, 1–2', priceUnit: 'per person · one day',
    lead: 'One afternoon in an old herbal shop, with a practitioner whose family has worked this counter for four generations. Fifty seconds of silence, three fingers on your wrist, then a conversation you will remember.',
    quote: '“Fifty seconds of silence. Three fingers on my wrist, then she named symptoms I had never told anyone.”',
    includes: [['Consultation', '50 minutes, pulse and tongue, in a private room'], ['One course of herbs', 'Dispensed and labelled, with brewing instructions'], ['Interpreter', 'Everything said in the room, said again in English'], ['Written summary', 'What was found and what to do next'], ['Tea', 'Because it is that kind of shop']],
    facts: [['Duration', 'One afternoon'], ['City', 'Xi’an'], ['Group', 'Private, 1–2'], ['Shop', 'Fourth-generation, since 1908']],
    days: [['Arrive', 'Herbal shop, old quarter', 'Your coordinator meets you at the door; the shop smells of dried roots and paper.'], ['Consult', 'Pulse, tongue, questions', 'Fifty minutes. No scans, no bloods — hands, eyes and a long conversation.'], ['After', 'Herbs and instructions', 'One course dispensed, brewing written down, a follow-up call scheduled for two weeks later.']],
    notes: ['Bring a list of anything you take, including supplements.', 'Not suitable during pregnancy without a note from your own doctor.', 'Herbs cannot be carried into some countries — we check your route before dispensing.'],
    otherIds: ['pharmacy', 'ritual', 'silk'],
  },
  silk: {
    id: 'silk', slug: 'xian-silk-road-fix', productCode: 'ENC-XA-SILK-ROAD-FIX', kicker: 'Signature · Xi’an',
    titleParts: ['The Silk Road ', 'repair'], image: '/images/cities/enc-real-cupping.webp', alt: 'Cupping glasses being placed on a patient’s back',
    city: 'Xi’an', duration: '1 day', group: 'Private, 1–2', priceUnit: 'per person · one day',
    lead: 'For the day after the hiking. Cupping, acupuncture, tui na and a herbal bath, in that order, with a practitioner who works on cyclists and long-distance walkers all week.',
    quote: '“Thirty kilometres in three days. One TCM session and it was gone.” Acupuncture, cupping, tui na and a herbal bath.',
    includes: [['Assessment', 'Where it actually hurts, and why'], ['Acupuncture', 'Single-use needles, 30 minutes'], ['Cupping', 'Glass cups, ten minutes, back and shoulders'], ['Tui na', 'Deep tissue, 40 minutes'], ['Herbal bath', 'Warm, bitter, and worth it']],
    facts: [['Duration', 'Half a day'], ['City', 'Xi’an'], ['Group', 'Private, 1–2'], ['Best after', 'Hiking or a long flight']],
    days: [['Before', 'Tell us what you did', 'Send the route and the mileage; the practitioner plans the session around it.'], ['Session', 'Three hours', 'Assessment, needles, cups, hands, bath. Water and silence afterwards.'], ['After', 'Walk home slowly', 'No plans for the evening. That is the point.']],
    notes: ['Not on the same day as a long hike — the day after works best.', 'Cupping leaves marks for four to seven days. Plan around swimwear and photos.', 'Tell the practitioner if you bruise easily or take blood thinners.'],
    otherIds: ['pharmacy', 'ritual', 'wrist'],
  },
  hospital: {
    id: 'hospital', slug: 'beijing-wrist-tcm-day', productCode: 'ENC-BJ-WRIST-TCM-DAY', kicker: 'Signature · Beijing',
    titleParts: ['The doctor who reads your wrist ', '· hospital'], image: '/images/cities/enc-real-checkup.webp', alt: 'A doctor and a patient talking through a check-up',
    city: 'Beijing', duration: '1 day', group: 'Private, 1–2', priceUnit: 'per person · one day',
    lead: 'The same fifty seconds, in a top-tier hospital’s TCM wing instead of a shop: senior physician, hospital records, English report, and someone with you so the queue never becomes the story.',
    quote: '“Fifty seconds of pulse reading told a doctor more about me than ten years with my GP.”',
    includes: [['Senior physician', 'TCM department, hospital appointment'], ['Hospital file', 'Records you can take with you'], ['English report', 'Signed, with the physician’s notes'], ['Coordinator', 'Registration, queue, pharmacy, all of it'], ['Follow-up', 'One video call, two weeks later']],
    facts: [['Duration', 'Half a day'], ['City', 'Beijing'], ['Group', 'Private, 1–2'], ['Setting', 'Top-tier hospital']],
    days: [['Register', 'With the coordinator', 'No queue for you: paperwork done before you arrive.'], ['Consult', 'Physician, 40 minutes', 'Pulse, tongue, history, and a written plan.'], ['Collect', 'Pharmacy and report', 'Herbs or patent medicine dispensed; report in your hand before you leave.']],
    notes: ['Bring previous test results if you have them, in any language.', 'Hospital appointments are weekday mornings only.', 'This is a consultation, not a second opinion on a serious diagnosis.'],
    otherIds: ['pharmacy', 'ritual', 'wrist'],
  },
  face: {
    id: 'face', slug: 'beijing-new-face-same-day', productCode: 'ENC-BJ-NEW-FACE-SAME-DAY', kicker: 'Signature · Beijing',
    titleParts: ['New face, ', 'same day'], image: '/images/cities/enc-real-eye.webp', alt: 'A patient at an eye test in an optometry clinic',
    city: 'Beijing', duration: '1 day', group: 'Private, 1–2', priceUnit: 'per person · one day',
    lead: 'One afternoon, three things done: teeth cleaned, eyes tested, glasses chosen and cut while you wait. The kind of errand that takes three weeks at home.',
    quote: '“One afternoon: a cleaning, an eye test, three pairs of glasses. Forty-seven dollars.”',
    includes: [['Dental cleaning', 'Ultrasonic scale and polish'], ['Eye test', 'Full refraction, pressure check'], ['Three pairs', 'Frames and lenses, cut on site'], ['Interpreter', 'At both counters'], ['Delivery', 'To your hotel, or the airport on your way out']],
    facts: [['Duration', 'One afternoon'], ['City', 'Beijing'], ['Group', 'Private, 1–2'], ['Glasses', 'Ready in 2–4 hours']],
    days: [['14:00', 'Dental', 'Scale, polish, and a look at anything that worries you.'], ['15:30', 'Eye test', 'Refraction, pressure, and a conversation about what you actually use glasses for.'], ['16:30', 'Frames', 'Chosen, measured, cut. Collect before dinner or have them sent to the hotel.']],
    notes: ['Bring your current prescription if you have one — it shortens the exam.', 'Bring the glasses you wear now, even if the lenses are scratched.', 'Crowns and implants need a second visit; this route is cleaning only.'],
    otherIds: ['pharmacy', 'ritual', 'wrist'],
  },
}

export type CityPriceStatus = 'pending' | 'available' | 'unavailable' | 'error'
export function resolveCityPriceStatus(fetchStatus: string, hasSku: boolean): CityPriceStatus {
  if (hasSku) return 'available'
  if (fetchStatus === 'pending' || fetchStatus === 'idle') return 'pending'
  if (fetchStatus === 'error') return 'error'
  return 'unavailable'
}
export function cityPriceLabel(status: CityPriceStatus, price?: number, currency = 'USD') {
  if (status === 'pending') return 'Checking price…'
  if (status === 'error') return 'Price unavailable'
  if (status === 'unavailable' || typeof price !== 'number' || !Number.isFinite(price)) return 'Currently unavailable'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: Number.isInteger(price) ? 0 : 2, maximumFractionDigits: 2 }).format(price)
}
export function cityBookingAction(status: CityPriceStatus) {
  if (status === 'pending') return { label: 'Checking price…', wish: false, disabled: true }
  if (status === 'available') return { label: 'Book this route', wish: false, disabled: false }
  return { label: 'Write your wish', wish: true, disabled: false }
}
