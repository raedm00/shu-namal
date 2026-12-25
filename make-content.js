// Builds content.json, the file the phone app reads for new events, from the web version's extra.js.
// Use: node make-content.js path/to/extra.js
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const EVENTS = new Function(src + ';return EVENTS')();
const bad = [], ids = new Set(), day = /^\d{4}-\d\d-\d\d$/;
for (const v of EVENTS) {
  if (!v.id || ids.has(v.id)) bad.push(`${v.id}: missing or repeated id`);
  ids.add(v.id);
  if (!day.test(v.s) || !day.test(v.f) || isNaN(Date.parse(v.s)) || isNaN(Date.parse(v.f)) || v.f < v.s) bad.push(`${v.id}: dates`);
  if (!['co', 'vo', 'cf', 'th', 'kd', 'cm'].includes(v.ct)) bad.push(`${v.id}: kind`);
  if (v.u && !v.u.startsWith('https://')) bad.push(`${v.id}: link`);
  if (![v.a, v.e].every(t => Array.isArray(t) && t.length >= 3 && t.every(x => typeof x == 'string'))) bad.push(`${v.id}: texts`);
}
if (bad.length || EVENTS.length < 10) { console.error('Not written.', bad.join('; ') || 'Too few events.'); process.exit(1); }
const events = Object.fromEntries(EVENTS.map(v => [v.id, v]));
let old = {}; try { old = JSON.parse(fs.readFileSync(__dirname + '/content.json', 'utf8')); } catch {}
if (JSON.stringify(old.events) == JSON.stringify(events)) { console.log('No change.'); process.exit(0); }
// rev must grow for phones to take the file. "only" means events missing here are hidden in the app.
const rev = Math.max(Math.floor(Date.now() / 1000), (old.rev || 0) + 1);
fs.writeFileSync(__dirname + '/content.json', JSON.stringify({ rev, only: ['events'], events }, null, 1) + '\n');
console.log('content.json', EVENTS.length, 'events, rev', rev);
