// Builds content.json, the file the phone app reads for new content, from the web version's extra.js (events) and more.js (additions to the other sections).
// Use: node make-content.js path/to/extra.js path/to/more.js
// After a new phone version add: --app versionCode versionName [https link to it]. The app then says a newer version is out.
// Nothing that phones already have may disappear. To take something out on purpose add: --remove id,id
const fs = require('fs'), path = require('path');
const [extra, more] = process.argv.slice(2), arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv.slice(i + 1); };
if (!extra || !more || more.startsWith('--')) { console.error('Not written. Give extra.js and more.js.'); process.exit(1); }
const load = (f, n) => new Function(fs.readFileSync(f, 'utf8') + ';return ' + n)(), here = f => path.join(__dirname, f);
const EVENTS = load(extra, 'EVENTS'), CLUBS = load(extra, 'CLUBS'), MORE = load(more, 'MORE');
const bad = [], ids = new Set(), names = new Map(), isDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) == d;
const say = (x, t) => bad.push(`${x && x.id || '?'}: ${t}`), str = (v, n) => Array.isArray(v) && v.length >= n && v.every(t => typeof t == 'string') && v.slice(0, Math.min(n, 2)).every(t => t.trim()), only = (v, set) => typeof v == 'string' && v && [...v].every(c => set.includes(c));
const PH = load(here('photos.js'), 'PHOTOS'), ING = load(here('food.js'), 'ING'), CITY = load(here('en.js'), 'CITY_EN');
const ART = 'mosque castle ruins petra desert sea hills city museum jump race ball craft book falafel shawarma salad cake cup ice fish kite blocks cards balloon mug soup rice eggs pasta pot bread sweet mansaf knafeh food lab film plant pool pyramid market cave cable wheel animals canyon gift lamp'.split(' ');
// a step that starts with one of these words runs alongside the step before it, so only the longer of the two counts
const total = x => { const g = []; (x.tm || []).forEach((n, i) => { if (g.length && /^(للصلصة: )?(وبهالوقت|وبنفس الوقت|وقت السلق|وقت سلق)/.test((x.as || [])[i] || '')) g[g.length - 1][1] += n; else g.push([n, 0]); }); return g.reduce((a, b) => a + Math.max(...b), 0); };
const tomorrow = new Date(Date.now() + 27 * 36e5).toISOString().slice(0, 10), norm = s => String(s).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652"'«»؟?.،]/g, '').replace(/\s+/g, ' ').trim();
const id = x => { if (!x || !/^[a-z]\w{1,24}$/.test(x.id || '') || ids.has(x.id)) say(x, 'missing or repeated id'); else ids.add(x.id); if (/[<>]/.test(JSON.stringify(x))) say(x, 'no < or > in texts'); };
for (const v of EVENTS) {
  id(v);
  if (!isDay(v.s) || !isDay(v.f) || v.f < v.s) say(v, 'dates');
  if (!['co', 'vo', 'cf', 'th', 'kd', 'cm'].includes(v.ct)) say(v, 'kind');
  if (v.g && !['co', 'tr', 'vo', 'kd', 'cm', 'ra', 'cf', 'fa', 'th', 're', 'fe', 'sk', 'hk'].includes(v.g)) say(v, 'g'); // re occasions, fe festivals and markets, sk sky, hk hikes, ra sport
  if (v.u && !v.u.startsWith('https://')) say(v, 'link');
  if (!str(v.a, 3) || !str(v.e, 3)) say(v, 'texts');
}
const base = { places: load(here('places.js'), 'PLACES'), recipes: load(here('food.js'), 'RECIPES'), play: load(here('play.js'), 'PLAY'), gifts: load(here('gifts.js'), 'GIFTS'), clubs: CLUBS };
for (const k in base) for (const x of base[k]) { ids.add(x.id); names.set(k + norm(k == 'places' ? x.n : x.a[0]), x.id); }
const rule = {
  places(x) {
    if (!['h', 'o', 'x'].includes(x.t)) say(x, 't'); if (!CITY[x.c]) say(x, 'c is not a known city or country'); if (![1, 2, 3, 4].includes(x.h)) say(x, 'h'); if (!only(x.w, 'gbfk')) say(x, 'w'); if (!only(x.k, 'egpnrcl') || x.k.length != 1) say(x, 'k');
    if (![x.n, x.d, x.about, x.best, x.bring].every(t => typeof t == 'string' && t.trim())) say(x, 'texts'); if (!str(x.s, 2)) say(x, 's'); if (!Array.isArray(x.en) || !str(x.en.slice(0, 5), 5) || !str(x.en[5], 2) || x.en[5].length != (x.s || []).length) say(x, 'en');
    if (x.t != 'h' && !(x.q && Array.isArray(x.xy) && x.xy.length == 2 && x.xy.every(Number.isFinite))) say(x, 'q or xy'); if (x.t == 'o' && x.xy && !(x.xy[0] > 29.1 && x.xy[0] < 33.4 && x.xy[1] > 34.9 && x.xy[1] < 39.4)) say(x, 'xy is outside Jordan'); if (x.t != 'h' && !x.pk) say(x, 'a place needs a photo (pk)');
  },
  recipes(x) {
    if (!only(x.ty, 'bldaufw')) say(x, 'ty'); if (x.ty && x.ty.includes('w') && !['w', 's', 'y'].includes(x.se)) say(x, 'se'); if (!str(x.a, 2) || !str(x.e, 2) || !str(x.as, 4) || !str(x.es, 4) || x.as.length != x.es.length) say(x, 'texts');
    if (!Array.isArray(x.tm) || x.tm.length != (x.as || []).length || !x.tm.every(n => n > 0) || total(x) != x.min) say(x, `tm must have a time for every step, and min must be the total ${Array.isArray(x.tm) ? total(x) : ''}`); if (x.tip && !str(x.tip, 2)) say(x, 'tip');
    if (!Array.isArray(x.i) || x.i.length < 3 || !x.i.every(q => ING[q[0]] && q[1] > 0)) say(x, 'i: use only the names in ING of food.js');
  },
  play(x) { if (!['m', 'g'].includes(x.k) || !['i', 'o', 'b'].includes(x.pl) || !(x.age >= 1) || !(x.min > 0) || !(x.n >= 1)) say(x, 'k, pl, age, min or n'); if (!str(x.a, 2) || !str(x.e, 2) || !str(x.as, 3) || !str(x.es, 3) || x.as.length != x.es.length || !Array.isArray(x.mt) || !Array.isArray(x.me) || x.mt.length != x.me.length) say(x, 'texts'); if (x.k == 'm' && !(x.ta && x.te)) say(x, 'a toy needs a safety note (ta, te)'); },
  gifts(x) { if (!only(x.to, 'mfwhgbyrton') || !/^[esjyvkuxazd]$/.test(x.oc || '') || (x.oc == 'x' ? !/^[wmcothp]$/.test(x.h || '') : 'h' in x) || !['b', 'm', 'x'].includes(x.k)) say(x, 'to, oc (exactly one occasion), h (only with oc x: w m c o t h p) or k'); if (!str(x.a, 2) || !str(x.e, 2) || x.a.length != x.e.length || !str(x.as, 2) || !str(x.es, 2) || x.as.length != x.es.length) say(x, 'texts'); },
  clubs(x) { if (!['q', 's', 'm'].includes(x.ty) || !['f', 'p'].includes(x.fee) || !['w', 's', 'y'].includes(x.se)) say(x, 'ty, fee or se'); if (!Array.isArray(x.a) || x.a.length != 7 || !Array.isArray(x.e) || x.e.length != 7 || !x.a[0] || !x.a[2] || !x.a[5]) say(x, 'texts: 7 in a and in e'); if (!x.id.startsWith('c')) say(x, 'the id must start with c'); if (x.ph && !/^\d{8,12}$/.test(x.ph)) say(x, 'ph'); },
};
for (const k in rule) {
  if (!Array.isArray(MORE[k])) { bad.push('more.js: ' + k); continue; }
  for (const x of MORE[k]) {
    id(x); const n = k + norm(k == 'places' ? x.n : (x.a || [])[0]); if (names.has(n)) say(x, 'same name as ' + names.get(n)); names.set(n, x.id);
    if (!isDay(x.add) || x.add > tomorrow) say(x, 'add'); if (!ART.includes(x.art)) say(x, 'art');
    if (x.pk) { if (!/^[\w-]+$/.test(x.pk) || !fs.existsSync(here(`photos/${x.pk}.jpg`))) say(x, 'the photo is not in photos/'); if (!PH[x.pk] && !(Array.isArray(x.cr) && x.cr.length == 5 && x.cr[0] && x.cr[1] && /^https:\/\/commons\.wikimedia\.org\//.test(x.cr[3]) && (!x.cr[2] || x.cr[2].startsWith('https://')))) say(x, 'photo credit (cr)'); }
    rule[k](x);
  }
}
if (!Array.isArray(MORE.log)) bad.push('more.js: log'); else for (const x of MORE.log) { id(x); if (!isDay(x.d) || x.d > tomorrow || !['home', 'prog', 'cook', 'play', 'gift', 'club', 'ev', 'ram', 'know', 'wx'].includes(x.v) || !str(x.a, 2) || !str(x.e, 2)) say(x, 'log'); }
let old = {}; try { old = JSON.parse(fs.readFileSync(here('content.json'), 'utf8')); } catch {}
const out = { events: EVENTS }; for (const k in rule) out[k] = MORE[k] || [];
const gone = Object.keys(out).flatMap(k => Object.keys(old[k] || {}).filter(i => !out[k].some(x => x.id == i))).concat((old.log || []).map(x => x.id).filter(i => !(MORE.log || []).some(x => x.id == i))), may = (arg('--remove') || [''])[0].split(',');
for (const i of gone) if (!may.includes(i)) bad.push(i + ': phones have it, and it is missing here');
if (bad.length || EVENTS.length < 10) { console.error('Not written.\n' + (bad.join('\n') || 'Too few events.')); process.exit(1); }
const a = arg('--app'), app = a ? { v: +a[0], n: a[1], u: /^https:/.test(a[2] || '') ? a[2] : '' } : old.app;
if (app && !(app.v > 0 && app.n)) { console.error('Not written. --app needs a versionCode and a versionName.'); process.exit(1); }
const body = { ...(app && { app }), only: ['events'], log: MORE.log }; for (const k in out) body[k] = Object.fromEntries(out[k].map(x => [x.id, x]));
const { rev: r0, ...was } = old; if (JSON.stringify(was) == JSON.stringify(body)) { console.log('No change.'); process.exit(0); }
// rev must grow for phones to take the file. "only" means events missing here are hidden in the app.
const rev = Math.max(Math.floor(Date.now() / 1000), (r0 || 0) + 1);
fs.writeFileSync(here('content.json'), JSON.stringify({ rev, ...body }, null, 1) + '\n');
console.log('content.json rev', rev, Object.entries(out).map(([k, v]) => `${k} ${v.length}`).join(', '), 'log', MORE.log.length);
