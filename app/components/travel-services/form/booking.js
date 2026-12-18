import { hasFlight, hasHotel, comboPicked, lockable } from './helpers.js'
export function booking({ T, contactFields }) {
  return {
    id: 'booking',
    label: T('k198'),
    one: T('k199'),
    condTitle: 'Conditions & preferences',
    condNote: '',
    init: function () {
      return {
        service_combo: '',
        trip_type: 'round',
        origin: '',
        destination: '',
        depart: { date: '', tbd: false },
        pax: { adults: 2, children: 0, infants: 0 },
        return_date: '',
        date_flexible: false,
        cabin: 'auto',
        same_as_flight: true,
        hotel_checkin: '',
        hotel_checkout: '',
        rooms: 1,
        room_type: 'auto',
        hotel_pref: 'auto',
        hotel_area: '',
        budget: 'auto',
        name: '',
        email: '',
        chat: '',
        contact_pref: 'email',
      }
    },
    fields: [
      {
        key: 'service_combo',
        sec: 'decision',
        ctrl: 'seg',
        group: 'req',
        label: T('k202'),
        req: true,
        options: [
          { v: 'both', l: T('k203') },
          { v: 'flight', l: T('k204') },
          { v: 'hotel', l: T('k205') },
        ],
        msg: T('k206'),
        hint: function (st) {
          return { '': T('k207'), both: T('k208'), flight: T('k209'), hotel: T('k210') }[st.service_combo || '']
        },
      },

      {
        key: 'trip_type',
        sec: 'depart',
        ctrl: 'seg',
        group: 'req',
        label: T('k211'),
        req: true,
        show: function (st) {
          return hasFlight(st)
        },
        options: [
          { v: 'round', l: T('k212') },
          { v: 'oneway', l: T('k213') },
          { v: 'multi', l: T('k214') },
        ],
        msg: T('k215'),
        hint: function (st) {
          return st.trip_type === 'multi' ? T('k216') : T('k217')
        },
      },
      {
        key: 'origin',
        sec: 'depart',
        ctrl: 'city',
        group: 'req',
        label: T('k218'),
        req: true,
        show: function (st) {
          return hasFlight(st)
        },
        max: 100,
        ph: T('k219'),
        msg: T('k220'),
        hint: T('k221'),
      },
      {
        key: 'destination',
        sec: 'arrive',
        ctrl: 'city',
        group: 'req',
        label: function (st) {
          return hasFlight(st) ? T('k222') : T('k223')
        },
        req: true,
        show: function (st) {
          return comboPicked(st)
        },
        max: 100,
        ph: T('k224'),
        msg: function (st) {
          return hasFlight(st) ? T('k225') : T('k226')
        },
        hint: function (st) {
          return hasFlight(st) ? T('k227') : T('k228')
        },
      },
      {
        key: 'depart',
        sec: 'depart',
        ctrl: 'datetbd',
        group: 'req',
        label: T('k229'),
        req: true,
        show: function (st) {
          return hasFlight(st)
        },
        msg: T('k230'),
        hint: T('k231'),
        tbdNote: T('k232'),
      },
      {
        key: 'pax',
        sec: 'arrive',
        ctrl: 'pax',
        group: 'req',
        label: T('k233'),
        req: true,
        show: function (st) {
          return comboPicked(st)
        },
        items: [
          { key: 'pax.adults', label: T('k092'), sub: T('k234'), min: 1, max: 20 },
          { key: 'pax.children', label: T('k094'), sub: T('k235'), min: 0, max: 10 },
          { key: 'pax.infants', label: T('k236'), sub: T('k237'), min: 0, max: 5 },
        ],
        hint: function (st) {
          return hasFlight(st) ? T('k238') : T('k239')
        },
      },

      {
        key: 'return_date',
        sec: 'depart',
        ctrl: 'date',
        group: 'cond',
        label: T('k240'),
        req: function (st) {
          return hasFlight(st) && st.trip_type === 'round'
        },
        show: function (st) {
          return hasFlight(st) && st.trip_type === 'round'
        },
        msg: T('k241'),
        hint: T('k242'),
      },
      {
        key: 'date_flexible',
        sec: 'depart',
        ctrl: 'checkbox',
        group: 'cond',
        label: T('k243'),
        req: false,
        show: function (st) {
          return hasFlight(st) && st.trip_type !== 'multi'
        },
        text: T('k244'),
        hint: T('k245'),
      },
      {
        key: 'cabin',
        sec: 'depart',
        ctrl: 'select',
        group: 'cond',
        label: T('k246'),
        req: false,
        show: function (st) {
          return hasFlight(st)
        },
        def: 'auto',
        options: [
          { v: 'auto', l: T('k108') },
          { v: 'economy', l: T('k247') },
          { v: 'premium', l: T('k248') },
          { v: 'business', l: T('k249') },
          { v: 'first', l: T('k250') },
        ],
        hint: T('k251'),
      },

      {
        key: 'stay',
        sec: 'hotel',
        ctrl: 'stay',
        group: 'cond',
        label: T('k252'),
        req: function (st) {
          return hasHotel(st)
        },
        show: function (st) {
          return hasHotel(st)
        },
        msg: T('k253'),
        hint: function (st) {
          return hasFlight(st) ? T('k254') : T('k255')
        },
      },
      {
        key: 'rooms',
        sec: 'hotel',
        ctrl: 'stepper',
        group: 'cond',
        label: T('k256'),
        req: function (st) {
          return hasHotel(st)
        },
        show: function (st) {
          return hasHotel(st)
        },
        min: 1,
        max: 5,
        def: 1,
        suffix: T('k257'),
        hint: T('k258'),
      },
      {
        key: 'room_type',
        sec: 'hotel',
        ctrl: 'chips',
        group: 'cond',
        label: T('k259'),
        req: false,
        show: function (st) {
          return hasHotel(st)
        },
        def: 'auto',
        options: [
          { v: 'auto', l: T('k108') },
          { v: 'king', l: T('k260') },
          { v: 'twin', l: T('k261') },
          { v: 'suite', l: T('k262') },
          { v: 'family', l: T('k263') },
        ],
        hint: T('k264'),
      },
      {
        key: 'hotel_pref',
        sec: 'hotel',
        ctrl: 'chips',
        group: 'cond',
        label: T('k265'),
        req: false,
        show: function (st) {
          return hasHotel(st)
        },
        def: 'auto',
        options: [
          { v: 'auto', l: T('k108') },
          { v: 'lux5', l: T('k266') },
          { v: 'lux5b', l: T('k267') },
          { v: 'boutique', l: T('k268') },
          { v: 'resort', l: T('k269') },
          { v: 'apartment', l: T('k270') },
        ],
        hint: T('k271'),
      },
      {
        key: 'hotel_area',
        sec: 'hotel',
        ctrl: 'text',
        group: 'cond',
        label: T('k272'),
        req: false,
        show: function (st) {
          return hasHotel(st)
        },
        max: 100,
        ph: T('k273'),
        hint: T('k274'),
      },
      {
        key: 'budget',
        sec: 'hotel',
        ctrl: 'chips',
        group: 'cond',
        label: T('k275'),
        req: false,
        show: function (st) {
          return hasHotel(st)
        },
        def: 'auto',
        options: [
          { v: 'auto', l: T('k108') },
          { v: 'b1', l: T('k276') },
          { v: 'b2', l: '¥1500–3000' },
          { v: 'b3', l: '¥3000–5000' },
          { v: 'b4', l: T('k277') },
        ],
        hint: T('k278'),
      },
    ].concat(contactFields()),
    after: function (st, fk) {
      if (fk === 'service_combo') {
        if (!hasFlight(st)) {
          st.origin = ''
          st.depart = { date: '', tbd: false }
          st.return_date = ''
          st.date_flexible = false
          st.cabin = 'auto'
        }
        if (!hasHotel(st)) {
          st.same_as_flight = false
          st.hotel_checkin = ''
          st.hotel_checkout = ''
          st.rooms = 1
          st.room_type = 'auto'
          st.hotel_pref = 'auto'
          st.hotel_area = ''
          st.budget = 'auto'
        }
      }
      if (fk === 'service_combo' || fk === 'trip_type') {
        if (!lockable(st)) st.same_as_flight = false
        else if (!st.hotel_checkin && !st.hotel_checkout) st.same_as_flight = true
      }
      if (lockable(st) && st.same_as_flight) {
        if (st.trip_type === 'round') {
          st.hotel_checkin = st.depart.tbd ? '' : st.depart.date || ''
          st.hotel_checkout = st.return_date || ''
        } else {
          st.hotel_checkin = st.depart.tbd ? '' : st.depart.date || ''
          st.hotel_checkout = st.hotel_checkout || ''
        }
      }
    },
  }
}
