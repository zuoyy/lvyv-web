import { totalPax, vehicleLoad, vehCap } from './helpers.js'
export function transfer({ T, contactFields, vehRec, LUGGAGE, AIRPORTS, locale }) {
  return {
    id: 'transfer',
    label: T('k142'),
    one: T('k143'),
    reqTitle: T('k144'),
    reqSub: T('k145'),
    init: function () {
      return {
        type: 'pickup',
        city: '',
        airport: '',
        manual_city: '',
        terminal: '',
        flight: '',
        use: { date: '', time: '', tbd: false },
        address: '',
        pax: { adults: 2, children: 0 },
        return_use: { date: '', time: '', tbd: false },
        return_address: '',
        return_flight: '',
        return_tbd: false,
        luggage: '',
        vehicle: 'auto',
        child_seat: 'no',
        meet_greet: true,
        _rauto: true,
        notes: '',
        name: '',
        email: '',
        chat: '',
        contact_pref: 'email',
      }
    },
    fields: [
      {
        key: 'type',
        ctrl: 'seg',
        group: 'req',
        label: T('k146'),
        req: true,
        options: [
          { v: 'pickup', l: T('k147') },
          { v: 'dropoff', l: T('k148') },
          { v: 'round', l: T('k149') },
        ],
        msg: T('k150'),
        hint: function (st) {
          return st.type === 'round' ? T('k151') : T('k152')
        },
      },
      {
        key: 'geo',
        ctrl: 'airport',
        group: 'req',
        label: T('k153'),
        req: true,
        msg: T('k154'),
        hint: function (st) {
          return st.city === '__other' ? T('k155') : T('k156')
        },
      },
      {
        key: 'flight',
        ctrl: 'text',
        group: 'req',
        label: function (st) {
          return st.type === 'dropoff' ? T('k157') : T('k158')
        },
        req: false,
        max: 20,
        upper: true,
        allowTbd: true,
        ph: T('k159'),
        hint: function (st) {
          var v = (st.flight || '').trim()
          if (v === 'TBD') return T('k160')
          if (!v) return T('k161')
          if (/^[A-Z0-9]{2}\d{1,4}$/.test(v)) return T('k162')
          return T('k163')
        },
      },
      {
        key: 'use',
        ctrl: 'datetime',
        group: 'req',
        label: function (st) {
          return st.type === 'dropoff' ? T('k164') : T('k165')
        },
        req: true,
        msg: function (st) {
          return st.type === 'dropoff' ? T('k166') : T('k167')
        },
        hint: function (st) {
          return st.type === 'dropoff' ? T('k168') : T('k169')
        },
      },
      {
        key: 'address',
        ctrl: 'text',
        group: 'req',
        label: function (st) {
          return st.type === 'dropoff' ? T('k170') : st.type === 'round' ? T('k171') : T('k172')
        },
        req: true,
        max: 200,
        allowTbd: true,
        ph: T('k097'),
        msg: T('k173'),
        hint: function (st) {
          return st.type === 'dropoff' ? T('k174') : T('k175')
        },
      },
      {
        key: 'pax',
        ctrl: 'pax',
        group: 'req',
        label: T('k091'),
        req: true,
        items: [
          { key: 'pax.adults', label: T('k092'), sub: T('k093'), min: 1, max: 20 },
          { key: 'pax.children', label: T('k094'), sub: T('k176'), min: 0, max: 10 },
        ],
        hint: function (st) {
          if (locale === 'zh') return '共 ' + totalPax(st) + ' 位乘客。'
          return (
            totalPax(st) +
            ' passengers in total; the vehicle is arranged based on passenger count and luggage for the meet and greet.'
          )
        },
      },

      {
        key: 'return_use',
        ctrl: 'datetime',
        group: 'back',
        label: T('k177'),
        req: function (st) {
          return st.type === 'round' && !st.return_tbd
        },
        show: function (st) {
          return st.type === 'round' && !st.return_tbd
        },
        reqTagText: T('k178'),
        msg: T('k179'),
        hint: T('k180'),
      },
      {
        key: 'return_address',
        ctrl: 'text',
        group: 'back',
        label: T('k181'),
        req: function (st) {
          return st.type === 'round' && !st.return_tbd
        },
        show: function (st) {
          return st.type === 'round' && !st.return_tbd
        },
        reqTagText: T('k178'),
        max: 200,
        allowTbd: true,
        ph: T('k182'),
        msg: T('k183'),
        hint: T('k184'),
      },
      {
        key: 'return_flight',
        ctrl: 'text',
        group: 'back',
        label: T('k185'),
        req: false,
        show: function (st) {
          return st.type === 'round' && !st.return_tbd
        },
        max: 20,
        upper: true,
        allowTbd: true,
        ph: T('k186'),
        hint: function (st) {
          var v = (st.return_flight || '').trim()
          if (v === 'TBD') return T('k187')
          if (!v) return T('k188')
          return /^[A-Z0-9]{2}\d{1,4}$/.test(v) ? T('k189') : T('k190')
        },
      },

      {
        key: 'luggage',
        ctrl: 'chips',
        group: 'opt',
        label: T('k105'),
        req: false,
        def: '',
        options: LUGGAGE,
        hint: T('k106'),
      },
      {
        key: 'vehicle',
        ctrl: 'chips',
        group: 'opt',
        label: T('k107'),
        req: false,
        def: 'auto',
        options: [
          { v: 'auto', l: T('k108') },
          { v: 'sedan', l: T('k109'), cap: 3 },
          { v: 'mpv', l: T('k110'), cap: 6 },
          { v: 'bus', l: T('k191'), cap: 15 },
        ],
        hint: function (st) {
          var n = totalPax(st)
          if (locale === 'zh')
            return '共 ' + n + ' 位乘客，推荐 ' + vehRec(vehicleLoad(st)) + '，超过容量的车型不可选。'
          return (
            'Recommended for ' +
            n +
            ' passengers: <b>' +
            vehRec(vehicleLoad(st)) +
            '</b>; options over capacity are greyed out (R02)'
          )
        },
      },
      {
        key: 'child_seat',
        ctrl: 'chips',
        group: 'opt',
        label: T('k113'),
        req: false,
        def: 'no',
        options: [
          { v: 'no', l: T('k114') },
          { v: '1', l: T('k115') },
          { v: '2', l: T('k116') },
          { v: 'TBD', l: T('k045') },
        ],
        hint: function (st) {
          return st.pax.children > 0 ? T('k117') : T('k118')
        },
      },
      {
        key: 'meet_greet',
        ctrl: 'switch',
        group: 'opt',
        label: T('k192'),
        req: false,
        def: true,
        show: function (st) {
          return st.type !== 'dropoff'
        },
        labels: [T('k193'), T('k194')],
        hint: function (st) {
          return st.meet_greet ? T('k195') : T('k196')
        },
      },

      {
        key: 'notes',
        ctrl: 'textarea',
        group: 'extra',
        label: T('k136'),
        req: false,
        max: 1000,
        ph: T('k197'),
        hint: T('k138'),
      },
    ].concat(contactFields()),
    after: function (st, fk) {
      if (vehCap(st.vehicle) < totalPax(st)) st.vehicle = 'auto'
      if (st.city !== '__other' && !Object.hasOwn(AIRPORTS, st.city)) st.city = ''
      if (
        st.city !== '__other' &&
        !(AIRPORTS[st.city] || []).some(function (a) {
          return a.v === st.airport
        })
      )
        st.airport = ''
      if (
        st.type === 'round' &&
        !st.return_tbd &&
        st._rauto &&
        (fk === 'address' || fk === 'type' || fk === 'return_tbd')
      ) {
        st.return_address = st.address || ''
      }
    },
  }
}
