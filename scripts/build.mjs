// Builds every page of theintimacygames.com into public/. Run: npm run build
import {writeFileSync, readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as G from '../content/games.mjs';
import {loadArticles, articleBody, articlesIndex, statsBody} from './articles.mjs';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = 'https://theintimacygames.com';
const PATREON = 'https://www.patreon.com/IntimacyResources';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const T = s => s + '︎';
const FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export const GAMES = [
  {key: 'tower', path: '/tower', num: 'I', g: G.tower},
  {key: 'fiveDice', path: '/five-dice', num: 'II', g: G.fiveDice},
  {key: 'poker', path: '/strip-poker', num: 'III', g: G.poker},
  {key: 'domSub', path: '/dom-vs-sub', num: 'IV', g: G.domSub},
  {key: 'bowl', path: '/the-bowl', num: 'V', g: G.bowl},
  {key: 'truthOrDare', path: '/truth-or-dare', num: 'VI', g: G.truthOrDare},
  {key: 'alphabet', path: '/alphabet', num: 'VII', g: G.alphabet},
  {key: 'unsafeWords', path: '/unsafe-words', num: 'VIII', g: G.unsafeWords},
];

// A laurel wreath drawn from leaves along two arcs. Original artwork.
export function laurel(cls = 'laurel') {
  const leaves = [];
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const deg = 110 + i * 17, a = deg * Math.PI / 180;
    const x = 50 + side * Math.cos(a) * 38, y = 50 + Math.sin(a) * 38;
    const rot = side * (deg - 90) + (side < 0 ? 180 : 0) + side * 28;
    leaves.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.2" ry="8.5" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
  }
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor">${leaves.join('')}</g></svg>`;
}

// Impact affiliate network site verification, shown on the home page only.
const IMPACT = 'b05b32b3-4d74-4956-907a-0b8ffa599858';
const nav = [['/', 'The Games'], ['/quick-games', 'Quick Games'], ['/articles', 'Articles'], ['/resources', 'Resources'], ['/house-rules', 'House Rules']];
const layout = ({title, description, path, page, body, noindex}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/og.png?v=${version}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0d0b09">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/cinzel-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css?v=${version}">
${page === 'home' ? `<meta name="impact-site-verification" value="${IMPACT}">\n` : ''}</head>
<body data-page="${page}">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="/" aria-label="The Intimacy Games home"><img class="brand__logo" src="/logo-sm.webp" alt="The Intimacy Games" width="240" height="172"></a>
  <nav class="nav">${nav.map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="foot__inner">
    <div>${laurel('foot__laurel')}<p class="foot__brand">The Intimacy Games</p><p>Free games for adult couples, 18+. Nothing you play is sent anywhere.</p></div>
    <div><h2 class="foot__h">From the same house</h2>
      <p><a href="https://theintimacymenu.com/" rel="noopener" target="_blank">The Intimacy Menu</a></p>
      <p><a href="https://intimacyroleplay.com/" rel="noopener" target="_blank">Intimacy Roleplay</a></p>
      <p><a href="https://thekinkmap.com/" rel="noopener" target="_blank">The Kink Map</a></p></div>
    <div><h2 class="foot__h">The fine print</h2>
      <p><a href="/house-rules">House rules</a></p><p><a href="/articles">Articles</a></p><p><a href="/couples-games-stats">Research</a></p><p><a href="/privacy">Privacy</a></p>
      <p><a href="${PATREON}" rel="noopener noreferrer" target="_blank">Support us on Patreon</a></p></div>
  </div>
</footer>
${page === 'home' ? `<p style="text-align:center;font-size:11px;color:#888;margin:0 0 16px">Impact-Site-Verification: ${IMPACT}</p>\n` : ''}<script type="module" src="/app.js?v=${version}"></script>
</body>
</html>
`;

const coin = ({path, num, g}) => `<a class="coin" href="${path}"><span class="coin__face"><span class="coin__num">${num}</span></span><span class="coin__name">${esc(g.name)}</span><span class="coin__tag">${esc(g.tag)}</span></a>`;

// The printable cards for each game: everything needed to play with the page alone.
const deckHead = {heart: `${T('♥')} Deck`, spade: `${T('♠')} Deck`};
const deckNote = {heart: 'For a partner with a vulva', spade: 'For a partner with a penis'};
const cards = {
  tower: g => `<p class="cards__lead">When you pull a block cleanly, your partner does the next card on your deck. Pulled from a row already missing a block? Add the double down.</p><div class="decks">${['heart', 'spade'].map(d => `<section class="deck"><h3>${deckHead[d]}</h3><p class="deck__note">${deckNote[d]}</p><ol class="cardlist">${g.decks[d].map(([a, b]) => `<li>${esc(a)}<span class="dd"><b>Double down:</b> ${esc(b)}</span></li>`).join('')}</ol><p class="deck__end"><b>Tower falls:</b> whoever knocked it over owes the winner one request.</p></section>`).join('')}</div>`,
  fiveDice: g => `<p class="cards__lead">Each time you win a scoring box, your partner does the next card on your deck.</p><div class="decks">${['heart', 'spade'].map(d => `<section class="deck"><h3>${deckHead[d]}</h3><p class="deck__note">${deckNote[d]}</p><ol class="cardlist">${g.decks[d].map(a => `<li>${esc(a)}</li>`).join('')}</ol></section>`).join('')}</div>`,
  poker: g => `<p class="cards__lead">The loser of each hand does the current round, then move down the list.</p><ol class="cardlist cardlist--wide">${g.rounds.map(r => `<li>${esc(r)}</li>`).join('')}</ol>`,
  domSub: g => `<p class="cards__lead">The Dom rolls one die each stage. The Sub does the matching line.</p><div class="stages">${g.stages.map((s, i) => `<section class="stagebox"><h3><span>${ROMAN[i]}</span> ${esc(s.title)}</h3>${s.note ? `<p class="deck__note">${esc(s.note)}</p>` : ''}<ul class="faces">${s.actions.map((a, j) => `<li><span class="face" aria-label="${j + 1}">${FACES[j + 1]}</span>${esc(a)}</li>`).join('')}</ul></section>`).join('')}</div>`,
  bowl: g => `<p class="cards__lead">Print this page and cut along the dotted lines. Activities go in one bowl, twists in another.</p><h3 class="cards__h">The Slips</h3><ul class="slips">${g.activities.map(a => `<li>${esc(a)}</li>`).join('')}</ul><h3 class="cards__h">The Twists</h3><ul class="slips slips--twist">${g.twists.map(t => `<li>${esc(t.text)}${t.levels ? `<span class="dd">First time: ${esc(t.levels[0])}. ${t.levels.slice(1).map((l, i) => `${['Second', 'Third', 'Fourth'][i]} time: ${esc(l)}.`).join(' ')}</span>` : ''}</li>`).join('')}</ul>`,
  truthOrDare: g => `<p class="cards__lead">Pick a heat level together. Read from the matching list, or roll two dice and count down.</p>${['flirty', 'hot', 'wild'].map(h => `<section class="heatbox"><h3 class="cards__h">${h[0].toUpperCase() + h.slice(1)}</h3><div class="decks"><div class="deck"><h4>Truths</h4><ol class="cardlist">${g.truths[h].map(t => `<li>${esc(t)}</li>`).join('')}</ol></div><div class="deck"><h4>Dares</h4><ol class="cardlist">${g.dares[h].map(t => `<li>${esc(t)}</li>`).join('')}</ol></div></div></section>`).join('')}`,
  alphabet: g => `<p class="cards__lead">Work through the alphabet or pick letters at random. Check them off as you go.</p><ul class="alpha">${Object.entries(g.ideas).map(([l, ideas]) => `<li><span class="alpha__l">${l}</span><span class="alpha__i">${ideas.map(esc).join(' · ')}</span><span class="alpha__box" aria-hidden="true"></span></li>`).join('')}</ul>`,
  unsafeWords: () => `<p class="cards__lead">Fill these in and keep them somewhere private.</p><div class="decks">${[1, 2].map(n => `<section class="deck"><h3>Player ${n}</h3><p class="line">My unsafe word for my partner:</p><p class="line">My fantasies:</p><p class="line">1.</p><p class="line">2.</p><p class="line">3.</p><p class="line">4.</p><p class="line">5.</p><p class="line">Claimed so far:</p></section>`).join('')}</div>`,
};

export function render() {
  const out = {};
  out['index.html'] = layout({title: 'The Intimacy Games: sex games for couples', description: 'Free sex games for adult couples, ready to print or play on your phone: strip poker, a dirty block tower, five dice, Dom vs. Sub, truth or dare and more.', path: '/', page: 'home', body: `
<section class="hero">
  <h1 class="hero__logo"><img src="/logo.webp" alt="The Intimacy Games" width="600" height="431" fetchpriority="high"></h1>
  <p class="kicker">Game night for two</p>
  <p class="lead">Eight classic games, rewritten to be played for clothes, kisses and a lot more. Print the rules and cards, or deal straight from your phone.</p>
  <p><a class="btn" href="#games">Choose a game</a> <a class="btn btn--ghost" href="/house-rules">House rules</a></p>
</section>
<section class="floor" id="games"><h2 class="h-section">The Games</h2><div class="coins">${GAMES.map(coin).join('')}</div></section>
<section class="marble"><div class="marble__inner">
  <div><h2 class="h-section">Two ways to play</h2><p>Every game has its full rules and every card on one page. Print it, cut out the slips and play with real dice and a real deck. Or set your phone on the table and let it deal, roll and keep score.</p></div>
  <div><h2 class="h-section">Quick Games</h2><p>No setup at all. ${G.quick.length} little games for any night, from Socks to Statues to 5 Minutes in the Dungeon.</p><p><a class="btn btn--dark" href="/quick-games">See them all</a></p></div>
</div></section>`});

  for (const {key, path, num, g} of GAMES) {
    const needsPlayers = ['tower', 'fiveDice', 'truthOrDare', 'unsafeWords'].includes(key);
    out[`${path.slice(1)}.html`] = layout({title: `${g.name} | The Intimacy Games`, description: g.blurb, path, page: key, body: `
<section class="game-head"><span class="game-head__coin" aria-hidden="true"><span>${num}</span></span><div><p class="kicker">${esc(g.tag)}</p><h1 class="h-display">${esc(g.name)}</h1><p class="lead">${esc(g.blurb)}</p></div></section>
<nav class="jump" aria-label="On this page"><a href="#need">What you need</a><a href="#how">How to play</a><a href="#cards">The cards</a><a href="#phone">Play on your phone</a><button type="button" class="jump__print" data-print>Print</button></nav>
<div class="game-body">
<section id="need" class="block"><h2 class="h-block">What you need</h2><ul class="need">${g.need.map(n => `<li>${esc(n)}</li>`).join('')}</ul></section>
<section id="how" class="block"><h2 class="h-block">How to play</h2><ol class="rules">${g.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></section>
<section id="cards" class="block block--cards"><h2 class="h-block">The cards</h2>${cards[key](g)}</section>
<section id="phone" class="block block--phone"><h2 class="h-block">Play on your phone</h2><p class="small">Prefer not to print? The phone deals the same cards and keeps score. Nothing is sent anywhere.</p>
${needsPlayers ? `<form class="players" data-players onsubmit="return false">
  <div class="players__row"><label>Player one<input name="n1" maxlength="20" placeholder="Player one"></label><label>Deck<select name="d1"><option value="heart">${T('♥')} deck</option><option value="spade">${T('♠')} deck</option></select></label></div>
  <div class="players__row"><label>Player two<input name="n2" maxlength="20" placeholder="Player two"></label><label>Deck<select name="d2"><option value="spade">${T('♠')} deck</option><option value="heart">${T('♥')} deck</option></select></label></div>
  ${key === 'tower' || key === 'fiveDice' ? `<p class="small">The ${T('♥')} deck is written for a partner with a vulva, the ${T('♠')} deck for a partner with a penis. Same-sex couples can share one deck.</p>` : ''}
</form>` : ''}
<div class="tool" data-tool="${key}" aria-live="polite"></div></section>
</div>`});
  }

  out['quick-games.html'] = layout({title: 'Quick Games | The Intimacy Games', description: 'Little sex games for couples that need nothing but the two of you.', path: '/quick-games', page: 'quick', body: `
<section class="game-head"><span class="game-head__coin" aria-hidden="true"><span>∞</span></span><div><p class="kicker">No setup required</p><h1 class="h-display">Quick Games</h1><p class="lead">Little games for any night. A few need a timer, which is right here.</p></div></section>
<nav class="jump" aria-label="On this page"><button type="button" class="jump__print" data-print>Print</button></nav>
<div class="game-body"><div class="quick">${G.quick.map(q => `<article class="qcard"><h2>${esc(q.name)}</h2><p>${esc(q.text)}</p>${q.timer ? `<p class="qcard__t"><button class="btn btn--small" type="button" data-timer="${q.timer}">Start a ${q.timer / 60} minute timer</button> <span class="timer" aria-live="polite"></span></p>` : ''}${q.link ? `<p><a class="link" href="${q.link}" rel="noopener" target="_blank">Build the scene</a></p>` : ''}</article>`).join('')}</div></div>`});

  out['house-rules.html'] = layout({title: 'House Rules | The Intimacy Games', description: 'Consent, safewords and a few rules that make every game better.', path: '/house-rules', page: 'rules', body: `
<section class="game-head"><span class="game-head__coin" aria-hidden="true"><span>§</span></span><div><p class="kicker">Read before you deal</p><h1 class="h-display">House Rules</h1></div></section>
<div class="game-body prose">
<h2>Talk before you play</h2><p>Every game here can go further than you planned. Before you start, each say what is off the table tonight. Any card can be skipped, no reason needed.</p>
<h2>Safewords outrank the dice</h2><p>Red stops the game. Yellow means slow down. They work no matter whose turn it is or what the card says.</p>
<h2>Gags and ties need a signal</h2><p>If someone cannot speak, agree on a hand signal first, like dropping a held object. Keep safety shears nearby when anything binds, and never leave a tied partner alone.</p>
<h2>Drink like adults</h2><p>Plenty of cards call for a drink or a shot. Pace yourselves: a yes only counts from someone sober enough to give it.</p>
<h2>Photos and videos belong to both of you</h2><p>Only with a yes from the person in them, only on a device you both trust, and deleted whenever either of you asks.</p>
<h2>Adults only</h2><p>These games are for consenting adults 18 and over.</p>
<h2>Aftercare</h2><p>When the game ends, check in. Water, a blanket and a few minutes of talking about your favorite moments are part of the game.</p>
</div>`});

  out['privacy.html'] = layout({title: 'Privacy | The Intimacy Games', description: 'Everything you play stays on your device.', path: '/privacy', page: 'privacy', body: `
<section class="game-head"><div><p class="kicker">Updated December 8, 2026</p><h1 class="h-display">Privacy</h1></div></section>
<div class="game-body prose">
<h2>Your games stay on your device</h2><p>Every game runs in your browser. Player names, decks and scores are saved in your browser's storage on this device and are never sent to us. There are no accounts and nothing to leak.</p>
<h2>Analytics</h2><p>We use Cloudflare Web Analytics to count visits and see which pages are popular. It uses no cookies, does not track you across other sites, and never sees your names, cards or scores.</p>
<h2>Technical information</h2><p>Our hosting provider processes technical information such as IP addresses to deliver the site. We do not use advertising trackers or cookies.</p>
</div>`});

  out['404.html'] = layout({title: 'Not found | The Intimacy Games', description: 'Page not found.', path: '/404', page: '404', noindex: true, body: `
<section class="game-head"><div><p class="kicker">Misdeal</p><h1 class="h-display">That card is not in the deck.</h1><p class="lead"><a href="/">Back to the table</a></p></div></section>`});

  const articles = loadArticles(root);
  const stats = JSON.parse(readFileSync(join(root, 'content/stats.json'), 'utf8'));
  const cta = `<p><strong>Ready to deal?</strong> Pick a game from <a href="/">the table</a>, print the cards, and read <a href="/house-rules">the house rules</a> before the first hand.</p>`;
  const head = (mark, kicker, h1, lead = '') => `<section class="game-head"><span class="game-head__coin" aria-hidden="true"><span>${mark}</span></span><div><p class="kicker">${kicker}</p><h1 class="h-display">${h1}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</div></section>`;
  for (const a of articles) out[`${a.slug}.html`] = layout({title: a.title, description: a.description, path: `/${a.slug}`, page: 'article', body: `<div class="game-body read">${articleBody(a, {site: SITE, siteName: 'The Intimacy Games', all: articles, cta})}</div>`});
  out['articles.html'] = layout({title: 'Sex Game Articles for Couples | The Intimacy Games', description: 'Guides for couples who play: why games build desire, planning a game night for two, strip poker rules, truth or dare questions and more.', path: '/articles', page: 'articles', body: `
${head('✎', 'From the library', 'Articles', 'How to plan a game night, play the classics and turn any game on your shelf into something better.')}
<div class="game-body">${articlesIndex(articles)}</div>`});
  out['couples-games-stats.html'] = layout({title: stats.title, description: stats.description, path: '/couples-games-stats', page: 'stats', body: `
${head('%', 'The research', esc(stats.h1))}
<div class="game-body read">${statsBody(stats)}</div>`});
  out['resources.html'] = layout({title: 'Couples Game Resources | The Intimacy Games', description: 'Every game, guide and sister site in one place: printable sex games, quick games, house rules, research, roleplay and kink-friendly stays.', path: '/resources', page: 'resources', body: `
${head('❦', 'Everything in the house', 'Resources')}
<div class="game-body"><div class="res">
  <section class="res__group"><h2 class="h-block">The games</h2><ul>
    ${GAMES.map(({path, g}) => `<li><a href="${path}">${esc(g.name)}</a>: ${esc(g.tag)}</li>`).join('\n    ')}
    <li><a href="/quick-games">Quick Games</a>: ${G.quick.length} games with no setup</li>
    <li><a href="/house-rules">House Rules</a>: consent, safewords and drinking like adults</li></ul></section>
  <section class="res__group"><h2 class="h-block">Read</h2><ul>
    ${articles.map(a => `<li><a href="/${a.slug}">${esc(a.h1 || a.title)}</a></li>`).join('\n    ')}
    <li><a href="/couples-games-stats">${esc(stats.h1)}</a></li></ul></section>
  <section class="res__group"><h2 class="h-block">Intimacy Resources</h2><ul>
    <li><a href="https://theintimacymenu.com/" rel="noopener" target="_blank">The Intimacy Menu</a>: a private questionnaire that shows what you both want to try.</li>
    <li><a href="https://intimacyroleplay.com/" rel="noopener" target="_blank">Intimacy Roleplay</a>: a roleplay quiz and scene builder for couples.</li>
    <li><a href="https://thekinkmap.com/" rel="noopener" target="_blank">The Kink Map</a>: kink-friendly stays with play rooms in the US, Canada and Mexico.</li>
    <li><a href="${PATREON}" rel="noopener noreferrer" target="_blank">Support all four sites on Patreon</a></li></ul></section>
</div></div>`});

  out['data.json'] = JSON.stringify({v: version, tower: G.tower, fiveDice: G.fiveDice, poker: G.poker, domSub: G.domSub, bowl: G.bowl, truthOrDare: G.truthOrDare, alphabet: G.alphabet});
  out['robots.txt'] = `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`;
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...GAMES.map(g => g.path), '/quick-games', '/house-rules', '/privacy', '/articles', '/resources', '/couples-games-stats', ...articles.map(a => '/' + a.slug)].map(p => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const files = render();
  for (const [f, body] of Object.entries(files)) writeFileSync(join(root, 'public', f), body);
  console.log(`Built ${Object.keys(files).length} files into public/`);
}
