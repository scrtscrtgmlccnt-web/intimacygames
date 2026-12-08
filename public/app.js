// The Intimacy Games: every game runs in the browser. Names, decks and scores live only on this device.
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const KEY = 'tig-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = st => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const st = load();
const rand = n => Math.floor(Math.random() * n);
const die = () => rand(6) + 1;
const PIPS = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const SUIT = {heart: '♥\uFE0E', spade: '♠\uFE0E'};

// Players: names and decks, shared by every game.
st.players ??= {n1: '', d1: 'heart', n2: '', d2: 'spade'};
const pname = i => st.players[`n${i}`] || (i === 1 ? 'Player one' : 'Player two');
const pdeck = i => st.players[`d${i}`] || (i === 1 ? 'heart' : 'spade');
const form = $('[data-players]');
if (form) {
  for (const k of ['n1', 'd1', 'n2', 'd2']) form.elements[k].value = st.players[k] || form.elements[k].value;
  form.addEventListener('input', () => { for (const k of ['n1', 'd1', 'n2', 'd2']) st.players[k] = form.elements[k].value.trim(); save(st); render(); });
}

const card = (body, {suit = '', kicker = '', foot = ''} = {}) => `<div class="draw${suit.startsWith('♥') || suit.startsWith('♦') ? ' draw--red' : ''}"><span class="draw__corner">${suit && !suit.includes('\uFE0E') ? suit + '\uFE0E' : suit}</span>${kicker ? `<p class="draw__kicker">${esc(kicker)}</p>` : ''}<p class="draw__text">${body}</p>${foot ? `<p class="draw__foot">${foot}</p>` : ''}<span class="draw__corner draw__corner--br">${suit && !suit.includes('\uFE0E') ? suit + '\uFE0E' : suit}</span></div>`;

const tool = $('[data-tool]');
let data = null, render = () => {};
fetch('/data.json').then(r => r.json()).then(d => { data = d; const k = tool?.dataset.tool; if (k && games[k]) { render = () => games[k](d[k]); render(); } });

const games = {
  tower(g) {
    const s = st.tower ??= {i1: 0, i2: 0, last: null};
    const next = (p, gap) => {
      const deck = g.decks[pdeck(p)], i = s[`i${p}`];
      if (i >= deck.length) { s.last = {p, text: 'You have played every card on your deck. Keep pulling for wild cards: you pick the activity, 60 seconds or less.'}; }
      else { const [base, mod] = deck[i]; s.last = {p, n: i + 1, text: gap ? `${base} <strong>Double down:</strong> ${mod}` : base}; s[`i${p}`] = i + 1; }
      save(st); render();
    };
    tool.innerHTML = `<div class="duo">${[1, 2].map(p => `<div class="seat"><p class="seat__name">${esc(pname(p))} <span class="seat__deck">${SUIT[pdeck(p)]}</span></p><p class="seat__count">${s[`i${p}`]} of ${g.decks[pdeck(p)].length}</p><button class="btn" data-a="pull" data-p="${p}">Clean pull</button> <button class="btn btn--ghost" data-a="gap" data-p="${p}">Pull from a gap row</button></div>`).join('')}</div>
      <div class="stage">${s.last ? card(s.last.text, {suit: SUIT[pdeck(s.last.p)], kicker: `${pname(s.last.p)} pulled${s.last.n ? `: card ${s.last.n}` : ''}. ${pname(s.last.p === 1 ? 2 : 1)} does this:`}) : card('Pull a block to draw your first card.', {suit: '♠', kicker: 'Ready'})}</div>
      <p class="actions"><button class="btn btn--ghost btn--small" data-a="fell">The tower fell</button> <button class="btn btn--ghost btn--small" data-a="reset">New game</button></p>`;
    tool.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'pull' || b.dataset.a === 'gap') next(+b.dataset.p, b.dataset.a === 'gap');
      if (b.dataset.a === 'fell') { s.last = {p: 1, text: 'Whoever knocked it over owes the winner one request. Winner: name it.'}; save(st); render(); }
      if (b.dataset.a === 'reset' && confirmReset()) { st.tower = {i1: 0, i2: 0, last: null}; save(st); render(); }
    };
  },

  fiveDice(g) {
    const s = st.fiveDice ??= {i1: 0, i2: 0, last: null, dice: [1, 1, 1, 1, 1], held: [0, 0, 0, 0, 0], rolls: 0};
    tool.innerHTML = `<div class="roller"><h2 class="h-small">Dice</h2><div class="dice">${s.dice.map((d, i) => `<button class="dice__d${s.held[i] ? ' is-held' : ''}" data-a="hold" data-i="${i}" aria-pressed="${!!s.held[i]}" aria-label="Die ${i + 1}: ${d}${s.held[i] ? ', held' : ''}">${PIPS[d]}</button>`).join('')}</div>
      <p><button class="btn" data-a="roll"${s.rolls >= 3 ? ' disabled' : ''}>Roll${s.rolls ? ` (${3 - s.rolls} left)` : ''}</button> <button class="btn btn--ghost btn--small" data-a="newturn">Next turn</button></p><p class="small">Tap a die to hold it. Three rolls per turn.</p></div>
      <div class="duo">${[1, 2].map(p => `<div class="seat"><p class="seat__name">${esc(pname(p))} <span class="seat__deck">${SUIT[pdeck(p)]}</span></p><p class="seat__count">${s[`i${p}`]} of ${g.decks[pdeck(p)].length} claimed</p><button class="btn" data-a="claim" data-p="${p}">I won a box: claim</button></div>`).join('')}</div>
      <div class="stage">${s.last ? card(esc(s.last.text), {suit: SUIT[pdeck(s.last.p)], kicker: `${pname(s.last.p)} claims card ${s.last.n}. ${pname(s.last.p === 1 ? 2 : 1)} does this:`}) : card('Win a scoring box to claim your first card.', {suit: '♦', kicker: 'Ready'})}</div>
      <p class="actions"><button class="btn btn--ghost btn--small" data-a="reset">New game</button></p>`;
    tool.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'hold' && s.rolls) s.held[+b.dataset.i] ^= 1;
      if (a === 'roll' && s.rolls < 3) { s.dice = s.dice.map((d, i) => s.held[i] ? d : die()); s.rolls++; }
      if (a === 'newturn') { s.held = [0, 0, 0, 0, 0]; s.rolls = 0; }
      if (a === 'claim') { const p = +b.dataset.p, deck = g.decks[pdeck(p)], i = s[`i${p}`]; s.last = i < deck.length ? {p, n: i + 1, text: deck[i]} : {p, n: i + 1, text: 'Wild card: you pick the activity, 60 seconds or less.'}; s[`i${p}`] = i + 1; }
      if (a === 'reset') { if (!confirmReset()) return; st.fiveDice = undefined; save(st); return render(); }
      save(st); render();
    };
  },

  poker(g) {
    const s = st.poker ??= {r: 0};
    tool.innerHTML = `<div class="stage">${card(esc(g.rounds[s.r]), {suit: '♣', kicker: `Round ${s.r + 1} of ${g.rounds.length}. The loser of the hand:`})}</div>
      <p class="actions"><button class="btn btn--ghost" data-a="back"${s.r ? '' : ' disabled'}>Back</button> <button class="btn" data-a="next"${s.r < g.rounds.length - 1 ? '' : ' disabled'}>Next round</button> <button class="btn btn--ghost btn--small" data-a="reset">Start over</button></p>
      <ol class="rounds">${g.rounds.map((r, i) => `<li${i === s.r ? ' class="is-now"' : ''}>${esc(r)}</li>`).join('')}</ol>`;
    tool.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; if (a === 'next') s.r = Math.min(g.rounds.length - 1, s.r + 1); if (a === 'back') s.r = Math.max(0, s.r - 1); if (a === 'reset') s.r = 0; save(st); render(); };
  },

  domSub(g) {
    const s = st.domSub ??= {dom: null, stage: 0, roll: null, doubles: 0, vetoUsed: false};
    const who = s.dom ? `<p class="roles"><strong>${esc(s.dom === 1 ? pname(1) : pname(2))}</strong> is the Dom. <strong>${esc(s.dom === 1 ? pname(2) : pname(1))}</strong> is the Sub. Veto ${s.vetoUsed ? 'used' : 'available'}.</p>` : '';
    const st0 = g.stages[s.stage];
    let stage;
    if (!s.dom) stage = card('Each player rolls one die. High roll is the Dom.', {suit: '♥', kicker: 'Roll for power', foot: s.powerTie ? `${PIPS[s.powerTie[0]]} ${esc(pname(1))} &nbsp; ${PIPS[s.powerTie[1]]} ${esc(pname(2))}: a tie. Roll again.` : ''});
    else if (!s.roll) stage = card(esc(st0.title), {suit: '♥', kicker: `Stage ${s.stage + 1} of ${g.stages.length}. Both lose one piece of clothing, then roll.`, foot: st0.note ? esc(st0.note) : ''});
    else {
      const [a, b] = s.roll, dbl = a === b;
      const lines = dbl && a === 6 ? st0.actions.map(esc).join('<br>') : esc(st0.actions[a - 1]);
      stage = card(lines, {suit: '♥', kicker: `Stage ${s.stage + 1}: ${st0.title}. Dom rolled ${PIPS[a]}, Sub rolled ${PIPS[b]}.`, foot: dbl ? (a === 6 ? 'Double sixes: the Sub does every action on this stage.' : (s.doubles >= 2 ? 'Second doubles in a row: roles switch now, and the new Sub does this stage.' : 'Doubles: re-roll for power after this.')) : ''});
    }
    tool.innerHTML = `${who}<div class="stage">${stage}</div>
      <p class="actions">${!s.dom ? '<button class="btn" data-a="power">Roll for power</button>' : !s.roll ? '<button class="btn" data-a="roll">Roll</button>' : `${s.roll[0] === s.roll[1] && s.doubles > 0 && !s.reRolled ? '<button class="btn btn--ghost" data-a="power">Re-roll for power</button> ' : ''}${s.powerTie && s.roll ? '<span class="small">Tie on the power roll: try again. </span>' : ''}<button class="btn" data-a="next"${s.stage >= g.stages.length - 1 ? ' disabled' : ''}>Next stage</button>`}
      ${s.dom ? ' <button class="btn btn--ghost btn--small" data-a="veto"' + (s.vetoUsed ? ' disabled' : '') + '>Sub uses veto</button>' : ''} <button class="btn btn--ghost btn--small" data-a="reset">New game</button></p>
      <ol class="rounds">${g.stages.map((x, i) => `<li${i === s.stage && s.dom ? ' class="is-now"' : ''}>${esc(x.title)}</li>`).join('')}</ol>`;
    tool.onclick = e => {
      const a = e.target.closest('button')?.dataset.a; if (!a) return;
      if (a === 'power') { const r = [die(), die()]; if (r[0] === r[1]) s.powerTie = r; else { const nd = r[0] > r[1] ? 1 : 2; if (nd !== s.dom) s.vetoUsed = false; s.dom = nd; s.powerTie = null; if (s.roll) s.reRolled = true; } }
      if (a === 'roll') { s.reRolled = false; s.roll = [die(), die()]; if (s.roll[0] === s.roll[1]) { s.doubles++; if (s.doubles >= 2) { s.dom = s.dom === 1 ? 2 : 1; s.vetoUsed = false; s.doubles = 0; } } else s.doubles = 0; }
      if (a === 'next') { s.stage = Math.min(g.stages.length - 1, s.stage + 1); s.roll = null; s.reRolled = false; s.powerTie = null; }
      if (a === 'veto') { s.vetoUsed = true; s.roll = null; }
      if (a === 'reset') { if (!confirmReset()) return; st.domSub = undefined; save(st); return render(); }
      save(st); render();
    };
  },

  bowl(g) {
    const s = st.bowl ??= {used: [], seen: {}, act: null, twist: null};
    const left = g.activities.map((_, i) => i).filter(i => !s.used.includes(i));
    const tw = s.twist != null ? g.twists[s.twist] : null;
    const twText = tw ? (tw.levels ? `${esc(tw.text)} <strong>${esc(tw.levels[Math.min(tw.levels.length - 1, (s.seen[s.twist] || 1) - 1)])}.</strong>` : esc(tw.text)) : '';
    tool.innerHTML = `<div class="stage stage--two">${s.act != null ? card(esc(g.activities[s.act]), {suit: '♦', kicker: 'From the bowl'}) : card('Draw a slip to see what tonight holds.', {suit: '♦', kicker: `${left.length} slips in the bowl`})}${tw ? card(twText, {suit: '♠', kicker: `Twist${tw.levels ? `, drawn ${s.seen[s.twist]} time${s.seen[s.twist] > 1 ? 's' : ''}` : ''}`}) : ''}</div>
      <p class="actions"><button class="btn" data-a="draw"${left.length ? '' : ' disabled'}>Draw a slip</button> <button class="btn btn--ghost" data-a="twist">Add a twist</button> <button class="btn btn--ghost btn--small" data-a="back">Put it back</button> <button class="btn btn--ghost btn--small" data-a="reset">Refill the bowl</button></p>`;
    tool.onclick = e => {
      const a = e.target.closest('button')?.dataset.a; if (!a) return;
      if (a === 'draw' && left.length) { s.act = left[rand(left.length)]; s.used.push(s.act); s.twist = null; }
      if (a === 'twist') { s.twist = rand(g.twists.length); s.seen[s.twist] = (s.seen[s.twist] || 0) + 1; }
      if (a === 'back' && s.act != null) { s.used = s.used.filter(i => i !== s.act); s.act = null; s.twist = null; }
      if (a === 'reset') { if (!confirmReset()) return; s.used = []; s.act = null; s.twist = null; }
      save(st); render();
    };
  },

  truthOrDare(g) {
    const s = st.tod ??= {turn: 1, heat: 'flirty', lastTruth: {1: false, 2: false}, pass: {1: false, 2: false}, shown: null};
    const p = s.turn;
    tool.innerHTML = `<p class="heat">${['flirty', 'hot', 'wild'].map(h => `<button class="chip${s.heat === h ? ' is-on' : ''}" data-a="heat" data-h="${h}">${h[0].toUpperCase() + h.slice(1)}</button>`).join('')}</p>
      <p class="roles"><strong>${esc(pname(p))}</strong>, truth or dare?</p>
      <div class="stage">${s.shown ? card(esc(s.shown.text), {suit: s.shown.kind === 'truth' ? '♥' : '♠', kicker: `${pname(s.shown.p)}: ${s.shown.kind}${s.shown.kind === 'truth' ? '. Answer, then lose one piece of clothing.' : '. 60 seconds, tops.'}`}) : card('Pick truth or dare to draw a card.', {suit: '♥', kicker: s.heat})}</div>
      <p class="actions"><button class="btn" data-a="truth"${s.lastTruth[p] ? ' disabled title="No truth twice in a row"' : ''}>Truth</button> <button class="btn" data-a="dare">Dare</button> <button class="btn btn--ghost btn--small" data-a="pass"${s.pass[p] ? ' disabled' : ''}>Pass (once a game)</button> <button class="btn btn--ghost btn--small" data-a="reset">New game</button></p>
      ${s.lastTruth[p] ? '<p class="small">You picked truth last time, so it is a dare this turn.</p>' : ''}`;
    tool.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'heat') s.heat = b.dataset.h;
      if (a === 'truth' || a === 'dare') { const pool = g[a === 'truth' ? 'truths' : 'dares'][s.heat]; s.shown = {p, kind: a, text: pool[rand(pool.length)]}; s.lastTruth[p] = a === 'truth'; s.turn = p === 1 ? 2 : 1; }
      if (a === 'pass') { s.pass[p] = true; s.shown = null; s.turn = p === 1 ? 2 : 1; }
      if (a === 'reset') { st.tod = undefined; save(st); return render(); }
      save(st); render();
    };
  },

  alphabet(g) {
    const s = st.alpha ??= {done: [], cur: null};
    const letters = Object.keys(g.ideas), left = letters.filter(l => !s.done.includes(l));
    tool.innerHTML = `<div class="letters">${letters.map(l => `<button class="letter${s.done.includes(l) ? ' is-done' : ''}${s.cur === l ? ' is-now' : ''}" data-a="pick" data-l="${l}" aria-pressed="${s.cur === l}">${l}</button>`).join('')}</div>
      <div class="stage">${s.cur ? card(`<span class="big-letter">${s.cur}</span>`, {suit: '♣', kicker: 'This week\'s letter', foot: `Ideas: ${g.ideas[s.cur].map(esc).join(' · ')}`}) : card('Draw a letter, or tap one to start there.', {suit: '♣', kicker: `${left.length} letters left`})}</div>
      <p class="actions"><button class="btn" data-a="draw"${left.length ? '' : ' disabled'}>Draw a letter</button> ${s.cur ? '<button class="btn btn--ghost" data-a="done">We did it</button> ' : ''}<button class="btn btn--ghost btn--small" data-a="reset">Start over</button></p>`;
    tool.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'draw' && left.length) s.cur = left[rand(left.length)];
      if (a === 'pick') s.cur = b.dataset.l;
      if (a === 'done' && s.cur) { if (!s.done.includes(s.cur)) s.done.push(s.cur); s.cur = null; }
      if (a === 'reset') { if (!confirmReset()) return; s.done = []; s.cur = null; }
      save(st); render();
    };
  },

  unsafeWords() {
    const s = st.unsafe ??= {1: 0, 2: 0, f1: '', f2: ''};
    tool.innerHTML = `<div class="duo">${[1, 2].map(p => `<div class="seat"><p class="seat__name">${esc(pname(p))}</p><p class="seat__big">${s[p]}</p><p class="small">fantasies earned</p><button class="btn" data-a="up" data-p="${p}">They said it</button> <button class="btn btn--ghost btn--small" data-a="down" data-p="${p}">Cash one in</button>
      <label class="note">${esc(pname(p))}'s fantasy list<textarea data-f="${p}" rows="4" placeholder="Only visible on this device">${esc(s['f' + p])}</textarea></label></div>`).join('')}</div>
      <p class="actions"><button class="btn btn--ghost btn--small" data-a="reset">Reset scores</button></p>`;
    tool.onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, p = b.dataset.p; if (a === 'up') s[p]++; if (a === 'down') s[p] = Math.max(0, s[p] - 1); if (a === 'reset') { s[1] = 0; s[2] = 0; } save(st); render(); };
    tool.oninput = e => { const f = e.target.dataset.f; if (f) { s['f' + f] = e.target.value; save(st); } };
  },
};

function confirmReset() { return true; }

// After any move, bring the newly drawn card into view (matters on phones).
tool?.addEventListener('click', e => { if (!e.target.closest('button')) return; setTimeout(() => { const d = $('.draw', tool); if (!d) return; const r = d.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) d.scrollIntoView({block: 'center', behavior: 'smooth'}); }, 30); });

// Print button: prints the rules and cards only.
document.addEventListener('click', e => { if (e.target.closest('[data-print]')) window.print(); });

// Quick game timers
document.addEventListener('click', e => {
  const b = e.target.closest('[data-timer]'); if (!b) return;
  const out = b.parentElement.querySelector('.timer'); let left = +b.dataset.timer;
  clearInterval(b._t); b.textContent = 'Restart timer';
  const tick = () => { out.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Time! Switch.'; left--; if (left < -1) clearInterval(b._t); };
  tick(); b._t = setInterval(tick, 1000);
});
