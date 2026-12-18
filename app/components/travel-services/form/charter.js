import { esc, multiDay, totalPax, vehicleLoad, vehCap, cityList, dDiff } from './helpers.js'
export function charter({ T, contactFields, vehRec, LUGGAGE, locale, durationLabel }) {
  return {
    id: 'charter',
    label: T('k065'),
    one: T('k066'),
    init: function () {
      return {
        city: '',
        use: { date: '', time: '', tbd: false },
        duration: '',
        pax: { adults: 2, children: 0 },
        pickup: '',
        hours: '8',
        luggage: '',
        vehicle: 'auto',
        child_seat: 'no',
        trip_scope: 'city',
        driver_lang: 'zh',
        dropoff: '',
        itinerary: '',
        notes: '',
        name: '',
        email: '',
        chat: '',
        contact_pref: 'email',
      }
    },
    fields: [
      {
        key: 'city',
        ctrl: 'citymulti',
        group: 'req',
        label: T('k067'),
        req: true,
        msg: T('k068'),
        hint: function (st) {
          var n = cityList(st).length
          if (locale === 'zh' && n > 1) return '已选 ' + n + ' 个城市，跨城可能产生额外费用（R03）。'
          return n > 1
            ? '<b>' +
                n +
                '</b> cities selected, separated by <code>/</code>; <span class="warn">several cities may involve an intercity surcharge — “Trip scope” below will flag it (R03)</span>'
            : T('k069')
        },
      },
      {
        key: 'duration',
        ctrl: 'select',
        group: 'req',
        label: T('k070'),
        req: true,
        ph: T('k071'),
        msg: T('k071'),
        options: [
          { v: 'half', l: T('k072') },
          { v: 'full8', l: T('k073') },
          { v: 'full10', l: T('k074') },
          { v: 'd2', l: T('k075') },
          { v: 'd3', l: T('k076') },
          { v: 'd46', l: T('k077') },
          { v: 'd7', l: T('k078') },
          { v: 'TBD', l: T('k045') },
        ],
        hint: function (st) {
          return multiDay(st.duration) ? T('k079') : T('k080')
        },
      },
      {
        key: 'use',
        ctrl: 'datetime',
        group: 'req',
        label: function (st) {
          return multiDay(st.duration) ? T('k081') : T('k082')
        },
        req: true,
        msg: T('k083'),
        hint: function (st) {
          return multiDay(st.duration) ? T('k084') : T('k085')
        },
      },
      {
        key: 'date_range',
        ctrl: 'daterange',
        group: 'req',
        label: T('k086'),
        req: true,
        show: function (st) {
          return multiDay(st.duration)
        },
        msg: T('k087'),
        partialMsg: T('k088'),
        tbdNote: T('k089'),
        hint: function (st) {
          var r = st.date_range || {}
          if (!r.tbd && r.start && r.end && r.end >= r.start) {
            var d = dDiff(r.start, r.end) + 1
            if (locale === 'zh') return '共 ' + d + ' 天，首日取车日期自动同步。'
            var dl = st.duration ? durationLabel(st.duration) : ''
            var exact = { d2: 2, d3: 3 }[st.duration]
            var warn =
              exact && exact !== d
                ? '<br><span class="warn">The date range spans ' +
                  d +
                  ' days, inconsistent with the hire duration “' +
                  esc(dl) +
                  '”; we will confirm using the date range as the basis</span>'
                : ''
            return (
              'The date range spans <b>' +
              d +
              ' days</b>; the start date is the day of the pickup time above and is carried over automatically, so no separate date is asked (R01)' +
              (dl ? ' · Current hire duration: ' + esc(dl) : '') +
              warn
            )
          }
          return T('k090')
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
          { key: 'pax.children', label: T('k094'), sub: T('k095'), min: 0, max: 10 },
        ],
        hint: function (st) {
          if (locale === 'zh') return '共 ' + totalPax(st) + ' 位乘客。'
          return (
            totalPax(st) +
            ' passengers in total; children count as passengers; vehicle capacity is checked against passenger count and luggage (R02).'
          )
        },
      },
      {
        key: 'pickup',
        ctrl: 'text',
        group: 'req',
        label: T('k096'),
        req: true,
        max: 200,
        allowTbd: true,
        ph: T('k097'),
        msg: T('k098'),
        hint: T('k099'),
      },

      {
        key: 'hours',
        ctrl: 'select',
        group: 'opt',
        label: T('k100'),
        req: function (st) {
          return multiDay(st.duration)
        },
        show: function (st) {
          return multiDay(st.duration)
        },
        reqTagText: T('k101'),
        def: '8',
        options: [
          { v: '8', l: T('k102') },
          { v: '10', l: T('k103') },
          { v: 'TBD', l: T('k045') },
        ],
        hint: T('k104'),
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
          { v: 'van', l: T('k111'), cap: 7 },
          { v: 'bus', l: T('k112'), cap: 15 },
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
        key: 'trip_scope',
        ctrl: 'chips',
        group: 'opt',
        label: T('k119'),
        req: false,
        def: 'city',
        options: [
          { v: 'city', l: T('k120') },
          { v: 'wide', l: T('k121') },
          { v: 'TBD', l: T('k045') },
        ],
        hint: function (st) {
          var multi = /[\/、]/.test(st.city || '')
          if (st.trip_scope === 'wide') return T('k122')
          if (multi) return T('k123')
          return T('k124')
        },
      },
      {
        key: 'driver_lang',
        ctrl: 'chips',
        group: 'opt',
        label: T('k125'),
        req: false,
        def: 'zh',
        options: [
          { v: 'zh', l: T('k126') },
          { v: 'en', l: T('k127') },
          { v: 'any', l: T('k128') },
        ],
        hint: T('k129'),
      },
      {
        key: 'dropoff',
        ctrl: 'text',
        group: 'opt',
        label: T('k130'),
        req: false,
        max: 200,
        ph: T('k131'),
        hint: T('k132'),
      },
      {
        key: 'itinerary',
        ctrl: 'textarea',
        group: 'opt',
        label: T('k133'),
        req: false,
        max: 1000,
        ph: T('k134'),
        hint: T('k135'),
      },

      {
        key: 'notes',
        ctrl: 'textarea',
        group: 'extra',
        label: T('k136'),
        req: false,
        max: 1000,
        ph: T('k137'),
        hint: T('k138'),
      },
    ].concat(contactFields()),
    after: function (st, fk) {
      if (st.vehicle !== 'auto' && vehCap(st.vehicle) < totalPax(st)) st.vehicle = 'auto'
      var md = multiDay(st.duration)
      var r = st.date_range || { start: '', end: '', tbd: false }
      if (fk === 'duration') {
        if (md) {
          if (!r.start && st.use && st.use.date) r.start = st.use.date
        } else {
          r = { start: '', end: '', tbd: false }
          st.hours = '8'
          if (st.use && st.use.tbd) st.use.tbd = false
        }
        st.date_range = r
      }
      if (md && st.use) {
        st.use.date = !r.tbd && r.start ? r.start : ''
      }
    },
  }
}
