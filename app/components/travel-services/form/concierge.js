import { totalPax } from './helpers.js'
export function concierge({ T, contactFields, LANGS, locale }) {
  return {
    id: 'concierge',
    label: T('k342'),
    one: T('k343'),
    init: function () {
      return {
        city: '',
        service: { start: '', end: '', tbd: false },
        help: [],
        pax: { adults: 2, children: 0 },
        service_lang: locale,
        notes: '',
        budget: 'any',
        name: '',
        email: '',
        chat: '',
        contact_pref: 'email',
      }
    },
    fields: [
      {
        key: 'city',
        ctrl: 'city',
        group: 'req',
        label: T('k344'),
        req: true,
        max: 100,
        ph: T('k345'),
        msg: T('k346'),
        hint: T('k347'),
      },
      {
        key: 'service',
        ctrl: 'daterange',
        group: 'req',
        label: T('k348'),
        req: true,
        msg: T('k349'),
        partialMsg: T('k350'),
        tbdNote: T('k351'),
        hint: function (st) {
          return st.service.tbd ? T('k352') : T('k353')
        },
      },
      {
        key: 'help',
        ctrl: 'chips',
        multi: true,
        group: 'req',
        label: T('k354'),
        req: true,
        def: '',
        options: [
          { v: 'plan', l: T('k355'), g: 'remote' },
          { v: 'dining', l: T('k356'), g: 'remote' },
          { v: 'tickets', l: T('k357'), g: 'remote' },
          { v: 'transport', l: T('k358'), g: 'remote' },
          { v: 'booking', l: T('k359'), g: 'remote' },
          { v: 'medical', l: T('k360'), g: 'remote' },
          { v: 'translate', l: T('k361'), g: 'remote' },
          { v: 'shopping', l: T('k362'), g: 'remote' },
          { v: 'emergency', l: T('k363'), g: 'remote' },
          { v: 'other', l: T('k364'), g: 'remote' },
          { v: 'referral', l: T('k365'), g: 'refer' },
        ],
        msg: T('k366'),
        hint: function (st) {
          var h = Array.isArray(st.help) ? st.help : []
          var parts = []
          if (h.indexOf('medical') >= 0) parts.push(T('k367'))
          if (h.indexOf('referral') >= 0) parts.push(T('k368'))
          if (parts.length) return parts.join('<br>')
          return T('k369')
        },
      },
      {
        key: 'pax',
        ctrl: 'pax',
        group: 'req',
        label: T('k370'),
        req: true,
        items: [
          { key: 'pax.adults', label: T('k092'), sub: T('k093'), min: 1, max: 20 },
          { key: 'pax.children', label: T('k094'), sub: T('k095'), min: 0, max: 10 },
        ],
        hint: function (st) {
          if (locale === 'zh') return '共 ' + totalPax(st) + ' 位乘客。'
          return (
            totalPax(st) + ' passengers in total; if elders or children are joining you, please mention it below.'
          )
        },
      },
      {
        key: 'service_lang',
        ctrl: 'select',
        group: 'req',
        label: T('k371'),
        req: true,
        options: LANGS,
        msg: T('k372'),
        hint: T('k295'),
      },
      {
        key: 'notes',
        ctrl: 'textarea',
        group: 'req',
        label: T('k373'),
        req: true,
        minLen: 10,
        max: 1000,
        ph: T('k374'),
        msg: T('k375'),
        minMsg: T('k376'),
        hint: T('k377'),
      },

      {
        key: 'budget',
        ctrl: 'chips',
        group: 'opt',
        label: T('k378'),
        req: false,
        def: 'any',
        options: [
          { v: 'any', l: T('k379') },
          { v: 'economy', l: T('k380') },
          { v: 'comfort', l: T('k381') },
          { v: 'high', l: T('k382') },
          { v: 'lux', l: T('k383') },
        ],
        hint: T('k384'),
      },
    ].concat(contactFields()),
  }
}
