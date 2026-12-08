// Checks game content and that built pages are current. Run: npm run validate
import {readFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {render, root} from './build.mjs';
import * as G from '../content/games.mjs';

const errors = [], bad = m => errors.push(m);
const BANNED = /\b(teen|teenager|underage|minor|child|kid|kids|schoolgirl|schoolboy|high school|daddy|age play|ageplay|knife|blood|needle|drugged|asleep|unconscious|passed out|shots?|narcotics|stranger[s]? (?:discover|watch)|public restroom)\b/i;
const strings = [];
const walk = (v, path) => { if (typeof v === 'string') strings.push([path, v]); else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`); };
for (const [k, v] of Object.entries(G)) walk(v, k);
for (const [p, s] of strings) {
  if (/[—–]/.test(s)) bad(`${p}: no em or en dashes`);
  if (BANNED.test(s) && !/link$/.test(p)) bad(`${p}: banned word in "${s}"`);
}
for (const d of ['heart', 'spade']) {
  if (G.tower.decks[d].length !== 26 || G.tower.decks[d].some(c => c.length !== 2 || !c[0] || !c[1])) bad(`tower ${d} deck needs 26 cards with a base and a double-down`);
  if (G.fiveDice.decks[d].length !== 39) bad(`five dice ${d} deck needs 39 cards`);
}
if (G.domSub.stages.length !== 10 || G.domSub.stages.some(s => s.actions.length !== 6)) bad('dom vs sub needs 10 stages of 6 actions');
for (const h of ['flirty', 'hot', 'wild']) for (const k of ['truths', 'dares']) if ((G.truthOrDare[k][h] || []).length < 10) bad(`truth or dare ${k} ${h} needs at least 10`);
if (Object.keys(G.alphabet.ideas).length !== 26) bad('alphabet needs all 26 letters');
for (const [f, body] of Object.entries(render())) { const p = join(root, 'public', f); if (!existsSync(p) || readFileSync(p, 'utf8') !== body) bad(`public/${f} is out of date: run npm run build`); }
for (const f of ['app.js', 'site.css', 'favicon.svg', 'og.png']) if (!existsSync(join(root, 'public', f))) bad(`public/${f} is missing`);
if (errors.length) { console.error(errors.map(e => 'FAIL: ' + e).join('\n')); process.exit(1); }
console.log(`OK: ${strings.length} lines of game content checked`);
