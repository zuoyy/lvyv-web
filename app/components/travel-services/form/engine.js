import { charter } from './charter.js'
import { transfer } from './transfer.js'
import { booking } from './booking.js'
import { guide } from './guide.js'
import { concierge } from './concierge.js'
import {
  esc,
  getPath,
  setPath,
  dDiff,
  multiDay,
  cityList,
  cityStr,
  totalPax,
  hasFlight,
  hasHotel,
  lockable,
} from './helpers.js'
import messages from './messages.json'
import { localizeControls } from './localize.js'

// The design's field renderers are scoped to this single product instance.
export function mountServiceForm(root, line, locale, { restore, save, review }) {
  const zh = locale === 'zh'
  const T = (key) => messages[key][zh ? 1 : 0]
  var $ = function (s, r) {
    return (r || root).querySelector(s)
  }
  var $$ = function (s, r) {
    return Array.prototype.slice.call((r || root).querySelectorAll(s))
  }
  var CHIP_GROUPS = { remote: T('k006'), refer: T('k007') }
  var CITY_SUGGEST = [
    T('k008'),
    T('k009'),
    T('k010'),
    T('k011'),
    T('k012'),
    T('k013'),
    T('k014'),
    T('k015'),
    T('k016'),
    T('k017'),
    T('k018'),
    T('k019'),
    T('k020'),
    T('k021'),
  ]
  var AIRPORTS = {
    [T('k008')]: [
      { v: 'PEK', l: T('k022') },
      { v: 'PKX', l: T('k023') },
    ],
    [T('k009')]: [
      { v: 'PVG', l: T('k024') },
      { v: 'SHA', l: T('k025') },
    ],
    [T('k012')]: [{ v: 'CAN', l: T('k026') }],
    [T('k013')]: [{ v: 'SZX', l: T('k027') }],
    [T('k011')]: [{ v: 'TFU', l: T('k028') }],
    [T('k010')]: [{ v: 'XIY', l: T('k029') }],
    [T('k018')]: [{ v: 'SYX', l: T('k030') }],
  }
  var CITY_NAMES = [T('k008'), T('k009'), T('k012'), T('k013'), T('k011'), T('k010'), T('k018')]
  var CITY_OPTS =
    CITY_NAMES.map(function (c) {
      return '<option value="' + c + '">' + c + '</option>'
    }).join('') + T('k031')
  var TERM_OPTS = [
    ['T1', 'T1'],
    ['T2', 'T2'],
    ['T3', 'T3'],
    ['unknown', T('k032')],
  ]
    .map(function (a) {
      return (
        '<button type="button" class="chip" data-act="chip" data-key="terminal" data-val="' +
        a[0] +
        '">' +
        a[1] +
        '</button>'
      )
    })
    .join('')
  var LANGS = [
    { v: 'en', l: T('k033') },
    { v: 'zh', l: T('k034') },
    { v: 'ja', l: T('k035') },
    { v: 'ko', l: T('k036') },
    { v: 'fr', l: T('k037') },
    { v: 'es', l: T('k038') },
    { v: 'de', l: T('k039') },
  ]
  var LUGGAGE = [
    { v: '0_2', l: T('k040') },
    { v: '3_4', l: T('k041') },
    { v: '5_6', l: T('k042') },
    { v: '6p', l: T('k043') },
    { v: 'bulky', l: T('k044') },
    { v: 'TBD', l: T('k045') },
  ]
  var HOT_CITIES = [
    T('k008'),
    T('k009'),
    T('k010'),
    T('k011'),
    T('k016'),
    T('k012'),
    T('k013'),
    T('k014'),
    T('k019'),
    T('k018'),
    T('k015'),
    T('k046'),
  ]
  var vehRec = function (n) {
    return n <= 3 ? T('k047') : n <= 6 ? T('k048') : n <= 15 ? T('k049') : T('k050')
  }
  var contactFields = function () {
    return [
      {
        key: 'name',
        ctrl: 'text',
        group: 'contact',
        label: T('k051'),
        req: true,
        max: 50,
        ph: T('k052'),
        msg: T('k053'),
        hint: T('k054'),
      },
      {
        key: 'email',
        ctrl: 'email',
        group: 'contact',
        label: T('k055'),
        req: true,
        max: 100,
        ph: 'name@example.com',
        msg: T('k056'),
        hint: T('k057'),
      },
      {
        key: 'chat',
        ctrl: 'text',
        group: 'contact',
        label: T('k058'),
        req: false,
        max: 100,
        ph: T('k059'),
        hint: T('k060'),
      },
      {
        key: 'contact_pref',
        ctrl: 'seg',
        group: 'contact',
        label: T('k061'),
        req: false,
        def: 'email',
        options: [
          { v: 'email', l: T('k062') },
          { v: 'whatsapp', l: 'WhatsApp' },
          { v: 'wechat', l: T('k063') },
        ],
        hint: T('k064'),
      },
    ]
  }

  const factories = { charter, transfer, booking, guide, concierge }
  const durationLabel = (value) =>
    curLine()
      .fields.find((f) => f.key === 'duration')
      .options.find((o) => o.v === value)?.l
  const LINES = {
    [line]: factories[line]({ T, locale, contactFields, vehRec, LUGGAGE, LANGS, AIRPORTS, durationLabel }),
  }
  var state = {
    line,
    data: {},
    open: {},
    touched: {},
    submitted: {},
    reqPrev: {},
  }
  function curLine() {
    return LINES[state.line]
  }
  function dataOf(id) {
    if (!state.data[id]) state.data[id] = LINES[id].init()
    return state.data[id]
  }
  function curData() {
    return dataOf(state.line)
  }
  function touchedOf(id) {
    if (!state.touched[id]) state.touched[id] = {}
    return state.touched[id]
  }
  var evalReq = function (f, st) {
    return typeof f.req === 'function' ? !!f.req(st) : !!f.req
  }
  var vis = function (f, st) {
    return !f.show || !!f.show(st)
  }
  function labelOf(f, st) {
    return typeof f.label === 'function' ? f.label(st) : f.label
  }

  /* ================= validation ================= */
  function validateField(f, st) {
    if (f.show && !f.show(st)) return ''
    if (f.ctrl === 'citymulti' && st.city.length > 200)
      return zh ? '城市合计不能超过 200 字符' : 'City list cannot exceed 200 characters.'
    if (f.max && typeof st[f.key] === 'string' && st[f.key].length > f.max)
      return zh ? '超出长度限制' : 'Maximum length: ' + f.max
    var req = evalReq(f, st)
    var v = getPath(st, f.key)
    switch (f.ctrl) {
      case 'city':
      case 'citymulti':
      case 'text':
        if (req && !(v || '').trim() && v !== 'TBD')
          return (typeof f.msg === 'function' ? f.msg(st) : f.msg) || T('k414')
        return ''
      case 'email': {
        var t = (v || '').trim()
        if (req && !t) return f.msg || T('k056')
        if (t && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return T('k415')
        return ''
      }
      case 'datetime': {
        var o = v || {}
        if (o.tbd) return ''
        if (f.key === 'use' && multiDay(st.duration)) {
          if (o.time) return ''
          if (!req && !o.time) return ''
          return T('k416')
        }
        if (
          f.key === 'return_use' &&
          !st.use.tbd &&
          o.date &&
          o.time &&
          st.use.date &&
          st.use.time &&
          o.date + ' ' + o.time < st.use.date + ' ' + st.use.time
        )
          return zh ? '返程时间不能早于去程。' : 'Return cannot be earlier than arrival.'
        if (o.date && o.time) return ''
        if (!req && !o.date && !o.time) return ''
        return o.date || o.time ? T('k417') : typeof f.msg === 'function' ? f.msg(st) : f.msg || T('k418')
      }
      case 'datetbd': {
        var o = v || {}
        if (o.tbd) return ''
        if (o.date) return ''
        return req ? f.msg || T('k419') : ''
      }
      case 'daterange': {
        var o = v || {}
        if (o.tbd) return ''
        if (!o.start && !o.end) return req ? f.msg || T('k420') : ''
        if (o.start && o.end) return o.end < o.start ? T('k421') : ''
        if (!req) return ''
        return f.partialMsg || T('k289')
      }
      case 'date': {
        if (!v) return req ? f.msg || T('k422') : ''
        if (f.key === 'return_date' && st.depart && st.depart.date && !st.depart.tbd && v < st.depart.date)
          return T('k423')
        return ''
      }
      case 'stay': {
        if (!hasHotel(st)) return ''
        if (lockable(st) && st.same_as_flight) {
          if (st.depart.tbd) return T('k424')
          if (st.hotel_checkin && st.hotel_checkout) return st.hotel_checkout > st.hotel_checkin ? '' : T('k425')
          return f.msg || T('k253')
        }
        if (!st.hotel_checkin || !st.hotel_checkout) return f.msg || T('k253')
        if (st.hotel_checkout <= st.hotel_checkin) return T('k425')
        return ''
      }
      case 'select':
      case 'seg':
        return req && !v ? f.msg || T('k426') : ''
      case 'chips': {
        if (f.multi) {
          if (req && (!Array.isArray(v) || v.length === 0)) return f.msg || T('k427')
          return ''
        }
        return req && !v ? f.msg || T('k426') : ''
      }
      case 'textarea': {
        var t = (v || '').trim()
        if (!t) return req ? f.msg || T('k414') : ''
        var min = f.minLen || 1
        if (req && t.length < min)
          return f.minMsg
            ? f.minMsg.replace('{n}', t.length)
            : 'Please write at least ' + min + ' characters (currently ' + t.length + ')'
        return ''
      }
      case 'airport': {
        if (!st.city) return req ? T('k428') : ''
        if (st.city === '__other') {
          return req && !(st.manual_city || '').trim() ? T('k429') : ''
        }
        if (!st.airport) return req ? T('k430') : ''
        return ''
      }
      default:
        return ''
    }
  }

  /* ================= control HTML ================= */
  function ctrlHTML(f) {
    switch (f.ctrl) {
      case 'city':
        return (
          '<input class="inp" type="text" data-key="' +
          f.key +
          '" list="cities" autocomplete="off" maxlength="' +
          (f.max || 100) +
          '" placeholder="' +
          esc(f.ph || '') +
          '">'
        )
      case 'citymulti': {
        var chips = HOT_CITIES.map(function (c) {
          return (
            '<button type="button" class="chip" data-act="citychip" data-val="' +
            esc(c) +
            '">' +
            esc(c) +
            '</button>'
          )
        }).join('')
        return (
          '<div class="cm"><input type="hidden" data-key="' +
          f.key +
          '">' +
          '<div class="cm-tags" data-citytags></div>' +
          '<div><div class="cm-lbl">Common cities · pick several</div><div class="chips">' +
          chips +
          '</div></div>' +
          '<div class="cm-add"><input class="inp" type="text" data-cityinput maxlength="30" autocomplete="off" placeholder="Other cities — press Enter or click Add"><button type="button" class="cm-addbtn" data-act="cityadd">Add</button></div>' +
          '</div>'
        )
      }
      case 'text':
        if (f.allowTbd)
          return (
            '<div class="inp-inline"><input class="inp" type="text" data-key="' +
            f.key +
            '" autocomplete="off" maxlength="' +
            (f.max || 200) +
            '" placeholder="' +
            esc(f.ph || '') +
            '"><button type="button" class="tbd-mini" data-act="tbd" data-key="' +
            f.key +
            '">TBD</button></div>'
          )
        return (
          '<input class="inp" type="text" data-key="' +
          f.key +
          '" autocomplete="off" maxlength="' +
          (f.max || 200) +
          '" placeholder="' +
          esc(f.ph || '') +
          '">'
        )
      case 'email':
        return (
          '<input class="inp" type="email" data-key="' +
          f.key +
          '" autocomplete="off" maxlength="' +
          (f.max || 100) +
          '" placeholder="' +
          esc(f.ph || '') +
          '">'
        )
      case 'date':
        return '<input class="inp" type="date" data-key="' + f.key + '">'
      case 'select': {
        var opts = (f.options || [])
          .map(function (o) {
            return '<option value="' + esc(o.v) + '">' + esc(o.l) + '</option>'
          })
          .join('')
        return (
          '<select class="inp sel" data-key="' +
          f.key +
          '"><option value="">' +
          esc(f.ph || 'Please select') +
          '</option>' +
          opts +
          '</select>'
        )
      }
      case 'seg': {
        var opts = (f.options || [])
          .map(function (o) {
            return (
              '<button type="button" data-act="seg" data-key="' +
              f.key +
              '" data-val="' +
              esc(o.v) +
              '">' +
              esc(o.l) +
              '</button>'
            )
          })
          .join('')
        return '<div class="seg" role="group">' + opts + '</div>'
      }
      case 'chips': {
        var btn = function (o) {
          return (
            '<button type="button" class="chip" data-act="chip" data-key="' +
            f.key +
            '" data-val="' +
            esc(o.v) +
            '"' +
            (o.cap ? ' data-cap="' + o.cap + '"' : '') +
            '>' +
            esc(o.l) +
            '</button>'
          )
        }
        if (
          (f.options || []).some(function (o) {
            return o.g
          })
        ) {
          var order = [],
            map = {}
          ;(f.options || []).forEach(function (o) {
            var grp = o.g || ''
            if (!map[grp]) {
              map[grp] = []
              order.push(grp)
            }
            map[grp].push(o)
          })
          return order
            .map(function (grp) {
              return (
                '<div class="chip-group ' +
                (grp === 'refer' ? 'refer' : '') +
                '"><div class="chip-glabel">' +
                esc(CHIP_GROUPS[grp] || grp) +
                '</div><div class="chips">' +
                map[grp].map(btn).join('') +
                '</div></div>'
              )
            })
            .join('')
        }
        return '<div class="chips">' + (f.options || []).map(btn).join('') + '</div>'
      }
      case 'pax':
        return (
          '<div class="pax-grid">' +
          f.items
            .map(function (it) {
              return (
                '<div class="stepper-wrap"><div class="step-lbl">' +
                esc(it.label) +
                '<span>' +
                esc(it.sub || '') +
                '</span></div><div class="stepper"><button type="button" data-act="step" data-key="' +
                it.key +
                '" data-dir="-1" aria-label="Reduce ' +
                esc(it.label) +
                '">−</button><input class="step-val" type="text" readonly tabindex="-1" data-stepval="' +
                it.key +
                '"><button type="button" data-act="step" data-key="' +
                it.key +
                '" data-dir="1" aria-label="Increase ' +
                esc(it.label) +
                '">+</button></div></div>'
              )
            })
            .join('') +
          '</div>'
        )
      case 'stepper':
        return (
          '<div class="stepper-inline"><div class="stepper"><button type="button" data-act="step" data-key="' +
          f.key +
          '" data-dir="-1" aria-label="Reduce">−</button><input class="step-val" type="text" readonly tabindex="-1" data-stepval="' +
          f.key +
          '"><button type="button" data-act="step" data-key="' +
          f.key +
          '" data-dir="1" aria-label="Increase">+</button></div><span>' +
          esc(f.suffix || '') +
          '</span></div>'
        )
      case 'datetime':
        return (
          '<div class="dt" data-dt="' +
          f.key +
          '"><div class="dt-inputs"><input class="inp dt-date" type="date" data-key="' +
          f.key +
          '.date"><input class="inp dt-time" type="time" data-key="' +
          f.key +
          '.time"></div><button type="button" class="tbd-toggle" data-act="tbdobj" data-key="' +
          f.key +
          '">TBD</button><div class="tbd-note">Date &amp; time TBD · we will contact you first to confirm<br><span>After choosing “To be decided”, the date and time fields are hidden</span></div></div>'
        )
      case 'datetbd':
        return (
          '<div class="dt dt-single" data-dt="' +
          f.key +
          '"><div class="dt-inputs"><input class="inp dt-date" type="date" data-key="' +
          f.key +
          '.date"></div><button type="button" class="tbd-toggle" data-act="tbdobj" data-key="' +
          f.key +
          '">TBD</button><div class="tbd-note">' +
          esc(f.tbdNote || 'Date TBD · we will contact you first to confirm') +
          '</div></div>'
        )
      case 'daterange':
        return (
          '<div class="dt dt-range" data-dt="' +
          f.key +
          '"><div class="dt-inputs"><input class="inp dt-date" type="date" data-key="' +
          f.key +
          '.start" aria-label="Start date"><span class="dt-sep">to</span><input class="inp dt-date" type="date" data-key="' +
          f.key +
          '.end" aria-label="End date"></div><span class="pill-days" data-days hidden></span><button type="button" class="tbd-toggle" data-act="tbdobj" data-key="' +
          f.key +
          '">TBD</button><div class="tbd-note">' +
          esc(f.tbdNote || 'Date TBD · we will contact you first to confirm') +
          '</div></div>'
        )
      case 'textarea': {
        var max = f.max || 1000
        return (
          '<div class="ta"><textarea class="ta-inp" data-key="' +
          f.key +
          '" rows="3" maxlength="' +
          max +
          '" placeholder="' +
          esc(f.ph || '') +
          '"></textarea><div class="ta-foot"><span>' +
          esc(f.footNote || '') +
          '</span><span class="counter" data-counter="' +
          f.key +
          '">0 / ' +
          max +
          '</span></div></div>'
        )
      }
      case 'checkbox':
        return (
          '<label class="check"><input type="checkbox" data-key="' +
          f.key +
          '"><span>' +
          esc(f.text || '') +
          '</span></label>'
        )
      case 'switch':
        return (
          '<div class="switch-row"><button type="button" class="switch" role="switch" aria-checked="false" data-act="switch" data-key="' +
          f.key +
          '"><span class="knob"></span></button><span class="switch-state" data-switchlabel></span></div>'
        )
      case 'airport':
        return (
          '<div class="ap"><div class="ap-row"><select class="inp sel" data-key="city"><option value="">Please select a city</option>' +
          CITY_OPTS +
          '</select><div class="chips" data-chips="airport"></div></div><input class="inp ap-manual" data-key="manual_city" maxlength="60" hidden placeholder="Enter city / airport, e.g. Qingdao TAO"><div class="ap-term"><span class="mini-lbl">Terminal (optional)</span><div class="chips" data-chips="terminal">' +
          TERM_OPTS +
          '</div></div></div>'
        )
      case 'stay':
        return '<div class="stay"><div class="stay-row"><label class="mini-field"><span>Check-in</span><input class="inp" type="date" data-key="hotel_checkin"></label><label class="mini-field"><span>Check-out</span><input class="inp" type="date" data-key="hotel_checkout"></label><span class="pill-days" data-nights hidden></span></div><label class="check small"><input type="checkbox" data-key="same_as_flight"><span>Same as flight dates</span></label></div>'
    }
    return ''
  }

  /* ================= build ================= */
  function formHead(L) {
    return (
      '<div class="line-head"><div><h1>' +
      esc(L.label) +
      '</h1><p>' +
      esc(L.one) +
      '</p></div><div class="lh-badge" id="lhBadge">' +
      esc(T('k469')) +
      '</div></div>'
    )
  }
  function formFoot() {
    return (
      '<div class="submitbar"><div class="submitnote">' +
      esc(T('k470')) +
      '</div><button class="btn btn-primary" id="submitBtn" type="submit">' +
      esc(T('k471')) +
      '</button></div>'
    )
  }
  var BK_SECTIONS = [
    { k: 'depart', no: '01', title: T('k431'), desc: T('k432') },
    { k: 'arrive', no: '02', title: T('k433'), desc: T('k434') },
    { k: 'hotel', no: '03', title: T('k435'), desc: T('k436') },
  ]
  function bookingFormHTML(L) {
    var by = function (sec, group) {
      return L.fields.filter(function (f) {
        return group ? f.group === group : f.sec === sec
      })
    }
    var html = formHead(L)
    html +=
      '<div class="sect decision" data-sect="decision">' +
      '<div class="sect-head"><span class="sect-no">00</span><div class="sect-tt"><h3 id="reqTitle">' +
      esc(T('k455')) +
      '</h3><p>' +
      esc(T('k472')) +
      '</p></div><span class="sect-meta">' +
      esc(T('k473')) +
      '</span></div>' +
      '<div class="sect-body">' +
      by('decision').map(fieldHTML).join('') +
      '</div>' +
      '</div>'
    BK_SECTIONS.forEach(function (sc) {
      var fs = by(sc.k)
      var body = fs.map(fieldHTML).join('')
      if (sc.k === 'depart') {
        var rf = fs.find(function (f) {
          return f.key === 'return_date'
        })
        body =
          fs
            .filter(function (f) {
              return f.key !== 'return_date'
            })
            .map(fieldHTML)
            .join('') +
          '<div class="subleg" id="returnLeg" hidden>' +
          '<div class="subleg-head"><span class="subleg-kicker">' +
          esc(T('k474')) +
          '</span><span class="subleg-badge" id="returnLegBadge">' +
          esc(T('k447')) +
          '</span></div>' +
          fieldHTML(rf) +
          '<div class="subleg-note">' +
          T('k475') +
          '</div>' +
          '</div>'
      }
      html +=
        '<div class="sect" data-sect="' +
        sc.k +
        '" hidden>' +
        '<div class="sect-head"><span class="sect-no">' +
        sc.no +
        '</span><div class="sect-tt"><h3 id="' +
        sc.k +
        'Title">' +
        sc.title +
        '</h3><p id="' +
        sc.k +
        'Desc">' +
        sc.desc +
        '</p></div><span class="sect-meta" data-sectmeta></span></div>' +
        '<div class="sect-body">' +
        body +
        '</div>' +
        '</div>'
    })
    html +=
      '<div class="gtitle"><span class="dot"></span>' +
      esc(T('k476')) +
      ' <small>' +
      esc(T('k477')) +
      '</small></div>' +
      by(null, 'contact').map(fieldHTML).join('')
    html += formFoot()
    return html
  }
  function fieldHTML(f) {
    // 不渲染"字段用途"彩色标签（Quote/Fulfil/Match 是原型自检用，对用户是干扰）
    return (
      '<div class="field" data-key="' +
      f.key +
      '" hidden>' +
      '<div class="fhead"><span class="flabel" data-label></span><span class="ftags"><span class="req-tag" data-reqtag hidden></span></span></div>' +
      '<div class="fctl">' +
      ctrlHTML(f) +
      '</div>' +
      '<div class="fhint" data-hint></div>' +
      '<div class="ferr" data-err></div>' +
      '</div>'
    )
  }
  function buildForm(L) {
    if (L.id === 'booking') return bookingFormHTML(L)
    var G = { req: [], cond: [], back: [], opt: [], extra: [], contact: [] }
    L.fields.forEach(function (f) {
      G[f.group || 'req'].push(f)
    })
    var html = formHead(L)
    if (G.req.length)
      html +=
        '<div class="gtitle"><span class="dot"></span><span id="reqTitle">' +
        esc(L.reqTitle || T('k145')) +
        '</span><small id="reqSub">' +
        esc(L.reqSub || '') +
        '</small></div>' +
        G.req.map(fieldHTML).join('')
    if (G.cond.length)
      html +=
        '<div class="gtitle"><span class="dot"></span>' +
        esc(L.condTitle || T('k9479')) +
        '</div><div class="gnote">' +
        esc(L.condNote || '') +
        '</div>' +
        G.cond.map(fieldHTML).join('')
    if (G.back.length) {
      html +=
        '<div class="leg" id="legBack" hidden>' +
        '<div class="leg-head"><div><div class="leg-kicker">' +
        esc(T('k478')) +
        '</div><h3>' +
        esc(T('k454')) +
        '</h3><p>' +
        esc(T('k479')) +
        '</p></div><span class="leg-badge" id="legBadge">' +
        esc(T('k464')) +
        '</span></div>' +
        '<label class="leg-tbd"><input type="checkbox" data-key="return_tbd"><span>' +
        esc(T('k9478')) +
        '</span></label>' +
        '<div class="leg-note" id="legNote" hidden>' +
        esc(T('k480')) +
        '</div>' +
        '<div class="leg-body" id="legBody">' +
        G.back.map(fieldHTML).join('') +
        '</div>' +
        '</div>'
    }
    if (G.opt.length || G.extra.length) {
      var optInner = G.opt.map(fieldHTML).join('')
      if (G.extra.length) {
        optInner +=
          '<div class="gtitle"><span class="dot"></span>' +
          esc(T('k136')) +
          '</div>' +
          G.extra.map(fieldHTML).join('')
      }
      html +=
        '<div class="opt">' +
        '<button type="button" class="opt-toggle" id="optToggle" data-act="toggle-opt" aria-expanded="false">' +
        '<span class="ot-l">' +
        esc(T('k481')) +
        '<small>' +
        esc(T('k482')) +
        '</small></span>' +
        '<span class="ot-r"><span class="opt-meta" id="optMeta">' +
        esc(T('k445')) +
        '</span><svg class="opt-chev" viewBox="0 0 20 20" fill="none"><path d="M5 8l5 5 5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
        '</button>' +
        '<div class="opt-body" id="optBody" hidden>' +
        optInner +
        '<div class="opt-foot">' +
        esc(T('k483')) +
        '</div></div>' +
        '</div>'
    }
    if (G.contact.length)
      html +=
        '<div class="gtitle"><span class="dot"></span>' +
        esc(T('k476')) +
        ' <small>' +
        esc(T('k477')) +
        '</small></div>' +
        G.contact.map(fieldHTML).join('')
    html += formFoot()
    return html
  }

  /* ================= sync ================= */
  function hydrate() {
    var st = curData()
    $$('input[data-key],select[data-key],textarea[data-key]', form).forEach(function (el) {
      var v = getPath(st, el.dataset.key)
      if (el.type === 'checkbox') {
        el.checked = !!v
      } else if (v === 'TBD' && el.tagName === 'INPUT') {
        el.value = ''
      } else {
        el.value = v == null ? '' : v
      }
    })
  }
  function syncAirport(f, st, fe) {
    var sel = fe.querySelector('select[data-key="city"]')
    if (sel && document.activeElement !== sel) sel.value = st.city || ''
    var manual = fe.querySelector('.ap-manual')
    var isOther = st.city === '__other'
    manual.hidden = !isOther
    var apWrap = fe.querySelector('[data-chips="airport"]')
    if (!isOther) {
      apWrap.hidden = !st.city
      var list = Object.hasOwn(AIRPORTS, st.city) ? AIRPORTS[st.city] : []
      if (
        st.airport &&
        !list.some(function (a) {
          return a.v === st.airport
        })
      )
        st.airport = ''
      apWrap.innerHTML = list
        .map(function (a) {
          return (
            '<button type="button" class="chip ' +
            (st.airport === a.v ? 'on' : '') +
            '" data-act="chip" data-key="airport" data-val="' +
            a.v +
            '">' +
            esc(a.l) +
            '</button>'
          )
        })
        .join('')
    } else {
      apWrap.hidden = true
      apWrap.replaceChildren()
    }
    var term = fe.querySelector('[data-chips="terminal"]')
    term.hidden = !(st.city && (isOther ? !!(st.manual_city || '').trim() : !!st.airport)) && !isOther
    term.querySelectorAll('.chip').forEach(function (b) {
      b.classList.toggle('on', st.terminal === b.dataset.val)
    })
  }
  function syncStay(f, st, fe) {
    var cbWrap = fe.querySelector('.check')
    var canLock = lockable(st)
    cbWrap.hidden = !canLock
    var locked = canLock && st.same_as_flight
    var cin = fe.querySelector('input[data-key="hotel_checkin"]')
    var cout = fe.querySelector('input[data-key="hotel_checkout"]')
    if (locked) {
      var dd = st.depart.tbd ? '' : st.depart.date || ''
      var rd = st.trip_type === 'round' && st.return_date ? st.return_date : ''
      st.hotel_checkin = dd
      st.hotel_checkout = st.trip_type === 'round' ? rd : ''
      if (document.activeElement !== cin) cin.value = st.hotel_checkin
      if (document.activeElement !== cout) cout.value = st.hotel_checkout
    }
    cin.disabled = locked
    cout.disabled = locked
    var nightsEl = fe.querySelector('[data-nights]')
    if (st.hotel_checkin && st.hotel_checkout && st.hotel_checkout > st.hotel_checkin) {
      nightsEl.hidden = false
      nightsEl.textContent = dDiff(st.hotel_checkin, st.hotel_checkout) + (zh ? ' 晚' : ' nights')
    } else nightsEl.hidden = true
    var cb = fe.querySelector('input[data-key="same_as_flight"]')
    cb.checked = !!st.same_as_flight
  }
  function syncCtrl(f, st, fe) {
    switch (f.ctrl) {
      case 'citymulti': {
        var arr = cityList(st)
        var hid = fe.querySelector('input[type="hidden"]')
        if (hid) hid.value = st.city || ''
        $$('[data-act="citychip"]', fe).forEach(function (b) {
          b.classList.toggle('on', arr.indexOf(b.dataset.val) >= 0)
        })
        var box = fe.querySelector('[data-citytags]')
        if (box) {
          box.innerHTML = arr.length
            ? '<span class="cm-taglbl">' +
              arr.length +
              (zh ? ' 个城市已选</span>' : ' cities selected</span>') +
              arr
                .map(function (c) {
                  return (
                    '<span class="cm-tag">' +
                    esc(c) +
                    '<button type="button" data-act="citydel" data-val="' +
                    esc(c) +
                    '" aria-label="Remove ' +
                    esc(c) +
                    '">×</button></span>'
                  )
                })
                .join('')
            : T('k437')
        }
        break
      }
      case 'seg':
        $$('[data-act="seg"]', fe).forEach(function (b) {
          b.classList.toggle('on', getPath(st, f.key) === b.dataset.val)
        })
        break
      case 'chips': {
        var cur = getPath(st, f.key)
        $$('[data-act="chip"]', fe).forEach(function (b) {
          var val = b.dataset.val
          b.classList.toggle('on', f.multi ? Array.isArray(cur) && cur.indexOf(val) >= 0 : cur === val)
          if (b.dataset.cap) {
            var dis = +b.dataset.cap < totalPax(st)
            b.disabled = dis
            b.title = dis ? 'Currently ' + totalPax(st) + " pax — over this vehicle's capacity" : ''
          }
        })
        break
      }
      case 'pax':
        f.items.forEach(function (it) {
          var v = getPath(st, it.key)
          var inp = fe.querySelector('[data-stepval="' + it.key + '"]')
          if (inp) inp.value = v
          $$('[data-act="step"][data-key="' + it.key + '"]', fe).forEach(function (b) {
            var d = +b.dataset.dir
            b.disabled = d < 0 ? v <= it.min : v >= it.max
          })
        })
        break
      case 'stepper': {
        var v = getPath(st, f.key)
        var inp = fe.querySelector('[data-stepval="' + f.key + '"]')
        if (inp) inp.value = v
        $$('[data-act="step"]', fe).forEach(function (b) {
          var d = +b.dataset.dir
          b.disabled = d < 0 ? v <= (f.min || 0) : v >= (f.max || 99)
        })
        break
      }
      case 'switch': {
        var on = !!getPath(st, f.key)
        var b = fe.querySelector('.switch')
        b.classList.toggle('on', on)
        b.setAttribute('aria-checked', on ? 'true' : 'false')
        var lb = fe.querySelector('[data-switchlabel]')
        if (lb) lb.innerHTML = '<b>' + esc((f.labels || [T('k438'), T('k439')])[on ? 1 : 0]) + '</b>'
        break
      }
      case 'checkbox': {
        var cb = fe.querySelector('input[type="checkbox"]')
        if (cb) cb.checked = !!getPath(st, f.key)
        break
      }
      case 'datetime':
      case 'datetbd': {
        var o = getPath(st, f.key) || {}
        var wrap = fe.querySelector('.dt')
        var btn = fe.querySelector('.tbd-toggle')
        wrap.classList.toggle('is-tbd', !!o.tbd)
        btn.classList.toggle('on', !!o.tbd)
        btn.textContent = o.tbd ? T('k440') : T('k045')
        var di = fe.querySelector('input[data-key="' + f.key + '.date"]')
        var timeOnly = f.key === 'use' && multiDay(st.duration)
        if (di) {
          di.parentElement.hidden = timeOnly
          di.hidden = timeOnly
          if (document.activeElement !== di) di.value = o.date || ''
        }
        var ti = fe.querySelector('input[data-key="' + f.key + '.time"]')
        if (ti && document.activeElement !== ti) ti.value = o.time || ''
        var note = fe.querySelector('.tbd-note')
        if (note && f.key === 'use') {
          note.innerHTML = timeOnly ? T('k441') : T('k442')
        }
        break
      }
      case 'daterange': {
        var o = getPath(st, f.key) || {}
        var wrap = fe.querySelector('.dt')
        var btn = fe.querySelector('.tbd-toggle')
        wrap.classList.toggle('is-tbd', !!o.tbd)
        btn.classList.toggle('on', !!o.tbd)
        btn.textContent = o.tbd ? T('k440') : T('k045')
        var si = fe.querySelector('input[data-key="' + f.key + '.start"]')
        if (si && document.activeElement !== si) si.value = o.start || ''
        var ei = fe.querySelector('input[data-key="' + f.key + '.end"]')
        if (ei && document.activeElement !== ei) ei.value = o.end || ''
        var pill = fe.querySelector('[data-days]')
        if (!o.tbd && o.start && o.end && o.end >= o.start) {
          pill.hidden = false
          pill.textContent = dDiff(o.start, o.end) + 1 + (zh ? ' 天' : ' days')
        } else pill.hidden = true
        break
      }
      case 'textarea': {
        var el = fe.querySelector('textarea')
        var c = fe.querySelector('[data-counter]')
        var max = f.max || 1000
        var len = (el.value || '').length
        c.textContent = len + ' / ' + max
        c.classList.toggle('warn', len >= max * 0.9)
        break
      }
      case 'airport':
        syncAirport(f, st, fe)
        break
      case 'stay':
        syncStay(f, st, fe)
        break
      default: {
        if (f.allowTbd) {
          var inp = fe.querySelector('input[data-key="' + f.key + '"]')
          var btn = fe.querySelector('.tbd-mini')
          var tbd = getPath(st, f.key) === 'TBD'
          if (inp) {
            inp.disabled = tbd
            inp.placeholder = tbd ? T('k443') : f.ph || ''
            if (tbd) inp.value = ''
            else if (document.activeElement !== inp) inp.value = getPath(st, f.key) || ''
          }
          if (btn) {
            btn.classList.toggle('on', tbd)
            btn.textContent = tbd ? T('k444') : T('k045')
          }
        }
      }
    }
  }
  function hydrateField(f, st, fe) {
    $$('input[data-key],select[data-key],textarea[data-key]', fe).forEach(function (el) {
      var v = getPath(st, el.dataset.key)
      if (el.type === 'checkbox') {
        el.checked = !!v
      } else if (v === 'TBD' && el.tagName === 'INPUT') {
        el.value = ''
      } else {
        el.value = v == null ? '' : v
      }
    })
  }
  function syncField(f, L, st) {
    var fe = form.querySelector('.field[data-key="' + f.key + '"]')
    if (!fe) return
    var shown = vis(f, st)
    fe.hidden = !shown
    if (!shown) {
      fe.classList.remove('has-err')
      hydrateField(f, st, fe)
      return
    }
    var lb = fe.querySelector('[data-label]')
    lb.textContent = labelOf(f, st)
    var req = evalReq(f, st)
    var rt = fe.querySelector('[data-reqtag]')
    if (f.group !== 'req') {
      rt.hidden = false
      rt.textContent = f.reqTagText || (req ? T('k327') : T('k445'))
      rt.className = 'req-tag ' + (req ? 'must' : 'opt')
    } else {
      rt.hidden = true
    }
    var h = typeof f.hint === 'function' ? f.hint(st) : f.hint || ''
    var hi = fe.querySelector('[data-hint]')
    hi.innerHTML = h || ''
    hi.hidden = !h
    var err = validateField(f, st)
    var showErr = !!err && (!!touchedOf(L.id)[f.key] || !!state.submitted[L.id])
    var er = fe.querySelector('[data-err]')
    er.setAttribute('role', 'alert')
    er.textContent = showErr ? err : ''
    fe.classList.toggle('has-err', showErr)
    syncCtrl(f, st, fe)
    fe.querySelectorAll('input:not([type=hidden]),textarea,select').forEach((el) => {
      if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', lb.textContent)
      el.setAttribute('aria-invalid', String(showErr))
      er.id = 'lvvy-error-' + f.key
      if (showErr) el.setAttribute('aria-describedby', er.id)
      else el.removeAttribute('aria-describedby')
    })
    fe.querySelectorAll('[data-act="chip"],[data-act="seg"],[data-act="citychip"]').forEach((el) =>
      el.setAttribute('aria-pressed', String(el.classList.contains('on')))
    )
  }
  function syncSections(L, st) {
    if (L.id !== 'booking') return
    var rfAll = L.fields.find(function (x) {
        return x.key === 'return_date'
      }),
      retVis = !!(rfAll && vis(rfAll, st))
    $$('.sect[data-sect]', form).forEach(function (sec) {
      if (sec.dataset.sect === 'decision') return
      var bd = sec.querySelector('.sect-body')
      var fes =
        sec.dataset.sect === 'depart' && bd
          ? Array.prototype.slice.call(bd.children).filter(function (e) {
              return e.classList.contains('field')
            })
          : $$('.field', sec)
      var fs = fes
        .map(function (fe) {
          return L.fields.find(function (f) {
            return f.key === fe.dataset.key
          })
        })
        .filter(function (f) {
          return f && vis(f, st)
        })
      sec.hidden = !(fs.length || (sec.dataset.sect === 'depart' && retVis))
      var m = sec.querySelector('[data-sectmeta]')
      if (m) {
        var rq = fs.filter(function (f) {
          return evalReq(f, st)
        }).length
        m.textContent = zh ? fs.length + ' 项 · ' + rq + ' 项必填' : fs.length + ' items · ' + rq + ' required'
      }
    })
    var rl = $('#returnLeg')
    if (rl) {
      rl.hidden = !retVis
      var b = $('#returnLegBadge')
      if (b) b.textContent = retVis ? T('k446') : T('k447')
    }
    var at = $('#arriveTitle'),
      ad = $('#arriveDesc'),
      dd = $('#departDesc'),
      hd = $('#hotelDesc')
    if (at) at.textContent = hasFlight(st) ? T('k433') : T('k448')
    if (ad) ad.textContent = hasFlight(st) ? T('k434') : T('k449')
    if (dd) dd.textContent = st.trip_type === 'round' ? T('k450') : T('k451')
    if (hd) hd.textContent = hasFlight(st) ? T('k452') : T('k436')
  }
  function syncAll() {
    var L = curLine(),
      st = curData()
    L.fields.forEach(function (f) {
      syncField(f, L, st)
    })
    syncSections(L, st)
    $$('input[type=date]', form).forEach(syncDatePh)
    var meta = $('#optMeta')
    if (meta) {
      var c = filledOptCount(L, st)
      meta.textContent = c ? (zh ? '已填 ' + c + ' 项' : c + ' filled') : T('k445')
    }
    var body = $('#optBody'),
      tog = $('#optToggle')
    if (body) body.hidden = !state.open[L.id]
    if (tog) {
      tog.classList.toggle('open', !!state.open[L.id])
      tog.setAttribute('aria-expanded', state.open[L.id] ? 'true' : 'false')
    }
    var badge = $('#lhBadge', form)
    if (badge) {
      var rc = L.fields.filter(function (f) {
        return f.group !== 'contact' && vis(f, st) && evalReq(f, st)
      }).length
      badge.textContent = zh ? rc + ' 项必填 · 其余选填' : rc + ' required · the rest optional'
    }
    var rt = $('#reqTitle')
    if (rt && L.id === 'transfer') {
      rt.textContent = st.type === 'round' ? T('k453') : st.type === 'dropoff' ? T('k454') : T('k144')
    }
    if (rt && L.id === 'booking') {
      rt.textContent =
        { '': T('k455'), both: T('k456'), flight: T('k457'), hotel: T('k458') }[st.service_combo || ''] ||
        T('k455')
    }
    var leg = $('#legBack')
    if (leg) {
      leg.hidden = !(L.id === 'transfer' && st.type === 'round')
      var cb = leg.querySelector('input[data-key="return_tbd"]')
      if (cb) cb.checked = !!st.return_tbd
      var lb2 = $('#legBody')
      if (lb2) lb2.hidden = !!st.return_tbd
      var note = $('#legNote')
      if (note) note.hidden = !st.return_tbd
      var lb = $('#legBadge')
      if (lb) lb.textContent = st.return_tbd ? T('k463') : T('k464')
    }
  }

  function filledOptCount(L, st) {
    var n = 0
    L.fields.forEach(function (f) {
      if (f.group !== 'opt') return
      if (f.show && !f.show(st)) return
      if (f.ctrl === 'pax' || f.ctrl === 'stepper' || f.ctrl === 'stay' || f.ctrl === 'airport') return
      var v = getPath(st, f.key)
      if (f.multi) {
        if (Array.isArray(v) && v.length && !(v.length === 1 && v[0] === f.exclusive)) n++
        return
      }
      if (f.ctrl === 'switch' || f.ctrl === 'checkbox') {
        if (v !== f.def) n++
        return
      }
      if (v != null && v !== '' && v !== f.def) n++
    })
    return n
  }

  /* ================= events ================= */
  const form = $('#lvvyForm')

  function touch(fk) {
    touchedOf(state.line)[fk] = true
  }
  function afterChange(fk) {
    var L = curLine(),
      st = curData()
    if (L.after) L.after(st, fk)
    var needOpt = L.fields.some(function (f) {
      return f.group === 'opt' && vis(f, st) && evalReq(f, st)
    })
    if (needOpt && !state.reqPrev[L.id]) state.open[L.id] = true
    state.reqPrev[L.id] = needOpt
    syncAll()
    save(st, !!state.open[L.id])
  }
  function handleInput(el) {
    var L = curLine(),
      st = curData()
    var fe = el.closest('.field')
    var fk = fe ? fe.dataset.key : el.dataset.key
    if (!fk) return
    var val
    if (el.type === 'checkbox') val = el.checked
    else val = el.value
    if (
      fk === 'flight' ||
      fk === 'return_flight' ||
      el.dataset.key === 'flight' ||
      el.dataset.key === 'return_flight'
    ) {
      val = String(val).toUpperCase()
      if (el.value !== val) el.value = val
    }
    if (fk === 'geo' && el.dataset.key === 'city') {
      st.terminal = ''
      st.airport = ''
      st.manual_city = ''
      fe.querySelector('.ap-manual').value = ''
    }
    setPath(st, el.dataset.key, val)
    if (el.dataset.key === 'return_address') st._rauto = val === st.address && val !== ''
    touch(fk)
    afterChange(fk)
  }
  function renderLine() {
    var L = curLine()
    form.innerHTML = buildForm(L)
    if (zh) localizeControls(form)
    decorateDatePlaceholders(form)
    hydrate()

    syncAll()
  }

  function decorateDatePlaceholders(root) {
    var inputs = $$('input[type=date]', root)
    inputs.forEach(function (inp) {
      if (inp.parentElement && inp.parentElement.classList.contains('dph')) {
        syncDatePh(inp)
        return
      }
      var wrap = document.createElement('span')
      wrap.className = 'dph'
      inp.parentNode.insertBefore(wrap, inp)
      wrap.appendChild(inp)
      var ph = document.createElement('span')
      ph.className = 'dph-ph'
      ph.textContent = 'YYYY/MM/DD'
      wrap.appendChild(ph)
      syncDatePh(inp)
    })
  }
  function syncDatePh(inp) {
    var wrap = inp.parentElement
    if (!wrap || !wrap.classList.contains('dph')) return
    wrap.classList.toggle('has-val', !!inp.value)
    inp.classList.toggle('has-val', !!inp.value)
  }

  /* ================= boot ================= */
  function init() {
    if (!form) {
      return
    }
    var dl = $('#cities')
    if (dl)
      dl.innerHTML = CITY_SUGGEST.map(function (c) {
        return '<option value="' + esc(c) + '"></option>'
      }).join('')

    form.addEventListener('input', function (e) {
      var el = e.target.closest('input[data-key],select[data-key],textarea[data-key]')
      if (!el) return
      if (el.type === 'checkbox') return
      handleInput(el)
    })
    form.addEventListener('change', function (e) {
      var el = e.target.closest('input[data-key],select[data-key],textarea[data-key]')
      if (!el) return
      if (el.type !== 'checkbox') return
      handleInput(el)
    })
    form.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.isComposing) return
      var inp = e.target.closest('[data-cityinput]')
      if (!inp) return
      e.preventDefault()
      var fe = inp.closest('.field'),
        st = curData(),
        arr = cityList(st)
      var raw = inp.value.trim().replace(/^[\/、,，\s]+|[\/、,，\s]+$/g, '')
      ;(raw
        ? raw
            .split(/[\/、,，]/)
            .map(function (x) {
              return x.trim()
            })
            .filter(Boolean)
        : []
      ).forEach(function (v) {
        if (v && arr.indexOf(v) < 0) arr.push(v)
      })
      st.city = cityStr(arr)
      inp.value = ''
      touch(fe.dataset.key)
      afterChange(fe.dataset.key)
      inp.focus()
    })
    form.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]')
      if (!btn || btn.tagName === 'FORM') return
      var act = btn.dataset.act
      var L = curLine(),
        st = curData()
      if (act === 'toggle-opt') {
        state.open[L.id] = !state.open[L.id]
        syncAll()
        save(st, !!state.open[L.id])
        return
      }
      if (act === 'citychip' || act === 'cityadd' || act === 'citydel') {
        var cfe = btn.closest('.field')
        var arr = cityList(st)
        if (act === 'citychip') {
          var v = btn.dataset.val,
            i = arr.indexOf(v)
          if (i >= 0) arr.splice(i, 1)
          else arr.push(v)
        } else if (act === 'cityadd') {
          var inp = cfe.querySelector('[data-cityinput]')
          var raw = (inp ? inp.value : '').trim().replace(/^[\/、,，\s]+|[\/、,，\s]+$/g, '')
          ;(raw
            ? raw
                .split(/[\/、,，]/)
                .map(function (x) {
                  return x.trim()
                })
                .filter(Boolean)
            : []
          ).forEach(function (v) {
            if (v && arr.indexOf(v) < 0) arr.push(v)
          })
          if (inp) inp.value = ''
        } else {
          var v2 = btn.dataset.val,
            i2 = arr.indexOf(v2)
          if (i2 >= 0) arr.splice(i2, 1)
        }
        st.city = cityStr(arr)
        touch(cfe.dataset.key)
        afterChange(cfe.dataset.key)
        if (act === 'cityadd') {
          var inp2 = cfe.querySelector('[data-cityinput]')
          if (inp2) inp2.focus()
        }
        return
      }
      var fe = btn.closest('.field')
      var fk = fe ? fe.dataset.key : btn.dataset.key
      var field = L.fields.find(function (x) {
        return x.key === fk
      })
      if (act === 'seg') {
        setPath(st, btn.dataset.key, btn.dataset.val)
        touch(fk)
        afterChange(fk)
      } else if (act === 'chip') {
        if (btn.disabled) return
        var key = btn.dataset.key,
          val = btn.dataset.val
        if (field && field.ctrl === 'airport') {
          setPath(st, key, getPath(st, key) === val ? '' : val)
          touch(fk)
          afterChange(fk)
          return
        }
        if (field && field.multi) {
          var arr = getPath(st, key)
          if (!Array.isArray(arr)) arr = []
          if (field.exclusive) {
            if (val === field.exclusive) arr = arr.indexOf(val) >= 0 ? [] : [val]
            else
              arr =
                arr.indexOf(val) >= 0
                  ? arr.filter(function (x) {
                      return x !== val
                    })
                  : arr
                      .filter(function (x) {
                        return x !== field.exclusive
                      })
                      .concat(val)
          } else {
            arr =
              arr.indexOf(val) >= 0
                ? arr.filter(function (x) {
                    return x !== val
                  })
                : arr.concat(val)
          }
          setPath(st, key, arr)
        } else {
          var cur = getPath(st, key)
          var next = cur === val && !field.def ? '' : val
          setPath(st, key, next)
        }
        touch(fk)
        afterChange(fk)
      } else if (act === 'step') {
        var key = btn.dataset.key,
          dir = +btn.dataset.dir
        var item =
          field && field.items
            ? field.items.find(function (it) {
                return it.key === key
              })
            : { min: field ? field.min : 0, max: field ? field.max : 99 }
        var v = +getPath(st, key) || 0
        var nv = Math.max(item.min, Math.min(item.max, v + dir))
        if (nv !== v) {
          setPath(st, key, nv)
          touch(fk)
          afterChange(fk)
        }
      } else if (act === 'tbd') {
        var key2 = btn.dataset.key
        setPath(st, key2, getPath(st, key2) === 'TBD' ? '' : 'TBD')
        if (key2 === 'return_address') st._rauto = false
        touch(fk)
        afterChange(fk)
      } else if (act === 'tbdobj') {
        var key3 = btn.dataset.key
        var o = getPath(st, key3) || { date: '', time: '', tbd: false }
        o.tbd = !o.tbd
        setPath(st, key3, o)
        touch(fk)
        afterChange(fk)
      } else if (act === 'switch') {
        var key4 = btn.dataset.key
        setPath(st, key4, !getPath(st, key4))
        touch(fk)
        afterChange(fk)
      }
    })
    form.addEventListener('submit', function (e) {
      e.preventDefault()
      var L = curLine()
      state.submitted[L.id] = true
      syncAll()
      var firstErr = form.querySelector('.field.has-err')
      if (firstErr) {
        if (form.querySelector('#optBody .field.has-err')) {
          state.open[L.id] = true
          syncAll()
        }
        save(curData(), !!state.open[L.id])
        firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' })
        var inp = firstErr.querySelector(
          'input:not([readonly],[disabled],[type=hidden]),select,textarea,button[data-act]:not([disabled])'
        )
        if (inp)
          setTimeout(function () {
            try {
              inp.focus({ preventScroll: true })
            } catch (_) {}
          }, 380)
        return
      }
      review(curData())
    })
    const initial = curLine().init()
    if (line === 'charter') initial.date_range = { start: '', end: '', tbd: false }
    const restored = restore(initial, curLine().fields)
    state.data[line] = restored.values
    state.open[line] = restored.open
    curLine().after?.(restored.values, 'restore')
    state.reqPrev[line] = curLine().fields.some(
      (f) => f.group === 'opt' && vis(f, restored.values) && evalReq(f, restored.values)
    )
    renderLine()
  }
  init()
  return {
    prefillPackage(city, packageName, badge) {
      if (line !== 'charter' && line !== 'guide') return
      const data = curData()
      const packageText = [badge, packageName].filter(Boolean).join(' ')
      if (city) {
        data.city = city.slice(0, line === 'guide' ? 100 : 200)
        const cityInput = form.querySelector('input[data-key="city"]')
        if (cityInput) cityInput.value = data.city
      }
      if (line === 'guide') {
        const names = { english: 'en', mandarin: 'zh', chinese: 'zh', japanese: 'ja', korean: 'ko', french: 'fr', spanish: 'es', german: 'de' }
        const fullLanguagePattern = /\b(?:english|mandarin|chinese|japanese|korean|french|spanish|german)\b/i
        const shortLanguagePattern = /\b(?:en|zh|ja|ko|fr|es|de)\b/i
        const match = [badge, packageName].map(value => value.match(fullLanguagePattern)?.[0].toLowerCase()).find(Boolean)
          ?? [badge, packageName].map(value => value.match(shortLanguagePattern)?.[0].toLowerCase()).find(Boolean)
        const language = names[match] || match
        const languageSelect = form.querySelector('select[data-key="guide_lang"]')
        if (languageSelect && LANGS.some(option => option.v === language)) {
          data.guide_lang = language
          languageSelect.value = language
        }
      } else {
        data.vehicle = /\b(?:sprinter|van)\b/i.test(packageText) ? 'van'
          : /\b(?:mpv|suv)\b/i.test(packageText) ? 'mpv'
          : /\b(?:sedan|saloon)\b/i.test(packageText) ? 'sedan'
          : /\b(?:bus|coach)\b/i.test(packageText) ? 'bus' : 'auto'
      }
      const label = line === 'guide' ? 'Guide package: ' : 'Vehicle package: '
      const packageLine = label + [...new Set([packageName, badge].filter(Boolean))].join(' · ')
      const notes = data.notes.startsWith(label) ? data.notes.replace(/^[^\n]*(?:\n|$)/, '') : data.notes
      data.notes = [packageLine.slice(0, 200), notes].filter(Boolean).join('\n').slice(0, 1000)
      state.open[line] = true
      var notesInput = form.querySelector('textarea[data-key="notes"]')
      if (notesInput) notesInput.value = data.notes
      afterChange(line === 'guide' ? 'guide_lang' : 'vehicle')
    },
    prefill(name, email) {
      const data = curData()
      for (const [key, value] of Object.entries({ name, email }))
        if (!data[key] && value) {
          data[key] = value
          form.querySelector('input[data-key="' + key + '"]').value = value
        }
      syncAll()
    },
  }
}
