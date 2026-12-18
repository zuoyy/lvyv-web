const esc = function (s) {
  return String(s == null ? '' : s)
    .replace(/&(?!(amp|lt|gt|quot|#39);)/g, '&amp;')
    .replace(/[<>"]/g, function (c) {
      return { '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
}
var getPath = function (o, p) {
  return p.split('.').reduce(function (a, k) {
    return a == null ? a : a[k]
  }, o)
}
var setPath = function (o, p, v) {
  var ks = p.split('.')
  var c = o
  for (var i = 0; i < ks.length - 1; i++) {
    if (c[ks[i]] == null) c[ks[i]] = {}
    c = c[ks[i]]
  }
  c[ks[ks.length - 1]] = v
}
var dDiff = function (a, b) {
  return Math.round((new Date(b) - new Date(a)) / 864e5)
}
var multiDay = function (v) {
  return ['d2', 'd3', 'd46', 'd7'].indexOf(v) >= 0
}
var cityList = function (st) {
  return String(st.city || '')
    .split(/[\/、]/)
    .map(function (x) {
      return x.trim()
    })
    .filter(Boolean)
}
var cityStr = function (arr) {
  return arr.join(' / ')
}
var totalPax = function (st) {
  return (st.pax.adults || 0) + (st.pax.children || 0)
}
var vehCap = function (v) {
  return { sedan: 3, mpv: 6, van: 7, bus: 15 }[v] || 99
}
var comboPicked = function (st) {
  return ['both', 'flight', 'hotel'].indexOf(st.service_combo) >= 0
}
var hasFlight = function (st) {
  return st.service_combo === 'both' || st.service_combo === 'flight'
}
var hasHotel = function (st) {
  return st.service_combo === 'both' || st.service_combo === 'hotel'
}
var lockable = function (st) {
  return hasFlight(st) && hasHotel(st) && st.trip_type === 'round'
}
// Large luggage needs the next vehicle class even with a small party.
const vehicleLoad = (st) => Math.max(totalPax(st), { '3_4': 4, '5_6': 7, '6p': 8, bulky: 4 }[st.luggage] || 0)
export {
  esc,
  getPath,
  setPath,
  dDiff,
  multiDay,
  cityList,
  cityStr,
  totalPax,
  vehCap,
  vehicleLoad,
  comboPicked,
  hasFlight,
  hasHotel,
  lockable,
}
