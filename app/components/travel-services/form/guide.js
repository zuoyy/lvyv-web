import { totalPax } from './helpers.js'
export function guide({ T, contactFields, LANGS, locale }) {
  return {
    id: 'guide',
    label: T('k281'),
    one: T('k282'),
    init: function () {
      return {
        city: '',
        travel: { start: '', end: '', tbd: false },
        pax: { adults: 2, children: 0 },
        guide_lang: locale,
        guide_days: '',
        guide_type: [],
        pace: '',
        need_car: '',
        pickup_mode: '',
        pickup_hotel: '',
        accessibility: [],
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
        ctrl: 'city',
        group: 'req',
        label: T('k283'),
        req: true,
        max: 100,
        ph: T('k284'),
        msg: T('k285'),
        hint: T('k286'),
      },
      {
        key: 'travel',
        ctrl: 'daterange',
        group: 'req',
        label: T('k287'),
        req: true,
        msg: T('k288'),
        partialMsg: T('k289'),
        tbdNote: T('k290'),
        hint: function (st) {
          return st.travel.tbd ? T('k291') : T('k292')
        },
      },
      {
        key: 'pax',
        ctrl: 'pax',
        group: 'req',
        label: T('k233'),
        req: true,
        items: [
          { key: 'pax.adults', label: T('k092'), sub: T('k093'), min: 1, max: 20 },
          { key: 'pax.children', label: T('k094'), sub: T('k095'), min: 0, max: 10 },
        ],
        hint: function (st) {
          if (locale === 'zh') return '共 ' + totalPax(st) + ' 位乘客。'
          return (
            totalPax(st) +
            " passengers in total; travelling with kids? Add that in “Who's travelling” and the guide will slow the pace."
          )
        },
      },
      {
        key: 'guide_lang',
        ctrl: 'select',
        group: 'req',
        label: T('k293'),
        req: true,
        options: LANGS.slice().sort(function (a, b) {
          return (a.v === 'zh' ? -1 : a.v === 'en' ? 1 : 0) - (b.v === 'zh' ? -1 : b.v === 'en' ? 1 : 0)
        }),
        msg: T('k294'),
        hint: T('k295'),
      },

      {
        key: 'guide_days',
        ctrl: 'chips',
        group: 'opt',
        label: T('k296'),
        req: function (st) {
          return st.travel.tbd
        },
        show: function (st) {
          return st.travel.tbd
        },
        reqTagText: T('k101'),
        def: '',
        msg: T('k297'),
        options: [
          { v: 'half', l: T('k298') },
          { v: 'd1', l: T('k299') },
          { v: 'd2', l: T('k300') },
          { v: 'd3', l: T('k076') },
          { v: 'd46', l: T('k077') },
          { v: 'd7', l: T('k078') },
        ],
        hint: T('k301'),
      },
      {
        key: 'guide_type',
        ctrl: 'chips',
        multi: true,
        exclusive: 'any',
        group: 'opt',
        label: T('k302'),
        req: false,
        def: '',
        options: [
          { v: 'history', l: T('k303') },
          { v: 'museum', l: T('k304') },
          { v: 'food', l: T('k305') },
          { v: 'family', l: T('k306') },
          { v: 'photo', l: T('k307') },
          { v: 'craft', l: T('k308') },
          { v: 'night', l: T('k309') },
          { v: 'any', l: T('k310') },
        ],
        hint: T('k311'),
      },
      {
        key: 'pace',
        ctrl: 'chips',
        group: 'opt',
        label: T('k312'),
        req: false,
        def: '',
        options: [
          { v: 'relaxed', l: T('k313') },
          { v: 'normal', l: T('k314') },
          { v: 'packed', l: T('k315') },
        ],
        hint: T('k316'),
      },
      {
        key: 'need_car',
        ctrl: 'chips',
        group: 'opt',
        label: T('k317'),
        req: false,
        def: '',
        options: [
          { v: 'no', l: T('k318') },
          { v: 'yes', l: T('k319') },
          { v: 'auto', l: T('k320') },
        ],
        hint: T('k321'),
      },
      {
        key: 'pickup_mode',
        ctrl: 'chips',
        group: 'opt',
        label: T('k322'),
        req: false,
        def: '',
        options: [
          { v: 'hotel', l: T('k323') },
          { v: 'point', l: T('k324') },
          { v: 'TBD', l: T('k045') },
        ],
        hint: T('k325'),
      },
      {
        key: 'pickup_hotel',
        ctrl: 'text',
        group: 'opt',
        label: T('k326'),
        req: function (st) {
          return st.pickup_mode === 'hotel'
        },
        show: function (st) {
          return st.pickup_mode === 'hotel'
        },
        reqTagText: T('k327'),
        max: 100,
        ph: T('k328'),
        msg: T('k329'),
        hint: T('k330'),
      },
      {
        key: 'accessibility',
        ctrl: 'chips',
        multi: true,
        exclusive: 'none',
        group: 'opt',
        label: T('k331'),
        req: false,
        def: '',
        options: [
          { v: 'elder', l: T('k332') },
          { v: 'baby', l: T('k333') },
          { v: 'wheelchair', l: T('k334') },
          { v: 'diet', l: T('k335') },
          { v: 'none', l: T('k336') },
        ],
        hint: T('k337'),
      },
      {
        key: 'notes',
        ctrl: 'textarea',
        group: 'opt',
        label: T('k338'),
        req: false,
        max: 1000,
        ph: T('k339'),
        hint: T('k340'),
      },
    ].concat(contactFields()),
  }
}
