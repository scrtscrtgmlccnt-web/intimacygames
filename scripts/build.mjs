// Builds every page of theintimacygames.com into public/. Run: npm run build
import {writeFileSync, readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as G from '../content/games.mjs';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = 'https://theintimacygames.com';
const PATREON = 'https://www.patreon.com/IntimacyResources';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;

// Every game with its page address, suit and rank for the card on the home page.
export const GAMES = [
  {key: 'tower', path: '/tower', suit: '♠', rank: 'A', g: G.tower},
  {key: 'fiveDice', path: '/five-dice', suit: '♦', rank: '5', g: G.fiveDice},
  {key: 'poker', path: '/strip-poker', suit: '♣', rank: 'K', g: G.poker},
  {key: 'domSub', path: '/dom-vs-sub', suit: '♥', rank: 'Q', g: G.domSub},
  {key: 'bowl', path: '/the-bowl', suit: '♦', rank: 'J', g: G.bowl},
  {key: 'truthOrDare', path: '/truth-or-dare', suit: '♥', rank: '10', g: G.truthOrDare},
  {key: 'alphabet', path: '/alphabet', suit: '♣', rank: 'Z', g: G.alphabet},
  {key: 'unsafeWords', path: '/unsafe-words', suit: '♠', rank: '9', g: G.unsafeWords},
];
const red = s => s === '♥' || s === '♦';
const T = s => s + '\uFE0E';

const nav = [['/', 'Games'], ['/quick-games', 'Quick Games'], ['/house-rules', 'House Rules']];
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
<meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0f3b2c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/fraunces-latin-900-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css?v=${version}">
</head>
<body data-page="${page}">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="/" aria-label="The Intimacy Games home"><span class="brand__suits" aria-hidden="true">♠︎<b>♥︎</b>♣︎<b>♦︎</b></span><span class="brand__name">The Intimacy Games</span></a>
  <nav class="nav">${nav.map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="foot__inner">
    <div><p class="foot__brand">The Intimacy Games</p><p>Free games for adult couples, 18+. Nothing you play is sent anywhere.</p></div>
    <div><h2 class="foot__h">From the same people</h2>
      <p><a href="https://theintimacymenu.com/" rel="noopener" target="_blank">The Intimacy Menu: a couples questionnaire</a></p>
      <p><a href="https://intimacyroleplay.com/" rel="noopener" target="_blank">Intimacy Role Play: scenes for two</a></p>
      <p><a href="https://thekinkmap.com/" rel="noopener" target="_blank">The Kink Map: kink-friendly stays</a></p></div>
    <div><h2 class="foot__h">The fine print</h2>
      <p><a href="/house-rules">House rules</a></p><p><a href="/privacy">Privacy</a></p>
      <p><a href="${PATREON}" rel="noopener noreferrer" target="_blank">Support us on Patreon</a></p></div>
  </div>
</footer>
<script type="module" src="/app.js?v=${version}"></script>
</body>
</html>
`;

const playingCard = ({path, suit, rank, g}) => `<a class="pcard${red(suit) ? ' pcard--red' : ''}" href="${path}">
  <span class="pcard__corner" aria-hidden="true">${rank}<br>${T(suit)}</span>
  <span class="pcard__suit" aria-hidden="true">${T(suit)}</span>
  <span class="pcard__name">${esc(g.name)}</span><span class="pcard__tag">${esc(g.tag)}</span>
  <span class="pcard__corner pcard__corner--br" aria-hidden="true">${rank}<br>${T(suit)}</span></a>`;

const players = `<form class="players" data-players onsubmit="return false">
  <h2 class="h-small">At the table</h2>
  <div class="players__row">
    <label>Player one<input name="n1" maxlength="20" placeholder="Player one"></label>
    <label>Deck<select name="d1"><option value="heart">♥︎ deck</option><option value="spade">♠ deck</option></select></label>
  </div>
  <div class="players__row">
    <label>Player two<input name="n2" maxlength="20" placeholder="Player two"></label>
    <label>Deck<select name="d2"><option value="spade">♠ deck</option><option value="heart">♥︎ deck</option></select></label>
  </div>
  <p class="small">The ♥︎ deck is written for a partner with a vulva, the ♠ deck for a partner with a penis. Same-sex couples can share one deck. Names and decks are remembered on this device.</p>
</form>`;

export function render() {
  const out = {};
  out['index.html'] = layout({title: 'The Intimacy Games: sex games for couples', description: 'Free sex games for adult couples: strip poker, a dirty block tower, five dice, Dom vs. Sub, truth or dare and more, with everything you need right on your phone.', path: '/', page: 'home', body: `
<section class="felt">
  <div class="felt__inner">
    <p class="kicker">Game night, after dark</p>
    <h1 class="h-display">Deal yourselves in.</h1>
    <p class="lead">Classic games, played for clothes, kisses and a lot more. Pick one, set your phone on the table, and let it keep score.</p>
    <p><a class="btn" href="#games">Pick a game</a> <a class="btn btn--ghost" href="/house-rules">House rules</a></p>
  </div>
  <div class="fan" aria-hidden="true"><span class="fan__c">A<br>♠</span><span class="fan__c fan__c--red">Q<br>♥︎</span><span class="fan__c">K<br>♣</span><span class="fan__c fan__c--red">J<br>♦︎</span></div>
</section>
<section class="table" id="games"><h2 class="h-section">The Games</h2><div class="pcards">${GAMES.map(playingCard).join('')}</div></section>
<section class="quick-teaser"><h2 class="h-section">Quick Games</h2><p>No board, no cards, no setup. ${G.quick.length} little games for any night, from Socks to Statues to 5 Minutes in the Dungeon.</p><p><a class="btn" href="/quick-games">See them all</a></p></section>`});

  for (const {key, path, suit, g} of GAMES) {
    const tool = `<section class="tool" data-tool="${key}" aria-live="polite"></section>`;
    const needsPlayers = ['tower', 'fiveDice', 'truthOrDare', 'unsafeWords'].includes(key);
    out[`${path.slice(1)}.html`] = layout({title: `${g.name} | The Intimacy Games`, description: g.blurb, path, page: key, body: `
<section class="game-head${red(suit) ? ' game-head--red' : ''}"><span class="game-head__suit" aria-hidden="true">${T(suit)}</span><p class="kicker">${esc(g.tag)}</p><h1 class="h-display">${esc(g.name)}</h1><p class="lead">${esc(g.blurb)}</p></section>
<div class="game-body">
<details class="howto" open><summary>How to play</summary><ol>${g.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></details>
${needsPlayers ? players : ''}
${tool}
</div>`});
  }

  out['quick-games.html'] = layout({title: 'Quick Games | The Intimacy Games', description: 'Little sex games for couples that need nothing but the two of you.', path: '/quick-games', page: 'quick', body: `
<section class="game-head"><span class="game-head__suit" aria-hidden="true">♣</span><p class="kicker">No setup required</p><h1 class="h-display">Quick Games</h1><p class="lead">Little games for any night. Some need a timer, which is right here.</p></section>
<div class="game-body"><div class="quick">${G.quick.map((q, i) => `<article class="qcard"><h2>${esc(q.name)}</h2><p>${esc(q.text)}</p>${q.timer ? `<p><button class="btn btn--small" type="button" data-timer="${q.timer}">Start a ${q.timer / 60} minute timer</button> <span class="timer" aria-live="polite"></span></p>` : ''}${q.link ? `<p><a class="link" href="${q.link}" rel="noopener" target="_blank">Build the scene</a></p>` : ''}</article>`).join('')}</div></div>`});

  out['house-rules.html'] = layout({title: 'House Rules | The Intimacy Games', description: 'Consent, safewords and a few rules that make every game better.', path: '/house-rules', page: 'rules', body: `
<section class="game-head"><span class="game-head__suit" aria-hidden="true">♥</span><p class="kicker">Read before you deal</p><h1 class="h-display">House Rules</h1></section>
<div class="game-body prose">
<h2>Talk before you play</h2><p>Every game here can go further than you planned. Before you start, each say what is off the table tonight. Any card can be skipped, no reason needed.</p>
<h2>Safewords outrank the dice</h2><p>Red stops the game. Yellow means slow down. They work no matter whose turn it is or what the card says.</p>
<h2>Gags and ties need a signal</h2><p>If someone cannot speak, agree on a hand signal first, like dropping a held object. Keep safety shears nearby when anything binds, and never leave a tied partner alone.</p>
<h2>Drinks are props, not penalties</h2><p>Some cards pass a sip of your drink in a kiss. Water works just as well. Nobody plays too drunk to agree.</p>
<h2>Photos and videos belong to both of you</h2><p>Only with a yes from the person in them, only on a device you both trust, and deleted whenever either of you asks.</p>
<h2>Adults only</h2><p>These games are for consenting adults 18 and over.</p>
<h2>Aftercare</h2><p>When the game ends, check in. Water, a blanket and a few minutes of talking about your favorite moments are part of the game.</p>
</div>`});

  out['privacy.html'] = layout({title: 'Privacy | The Intimacy Games', description: 'Everything you play stays on your device.', path: '/privacy', page: 'privacy', body: `
<section class="game-head"><p class="kicker">Updated December 8, 2026</p><h1 class="h-display">Privacy</h1></section>
<div class="game-body prose">
<h2>Your games stay on your device</h2><p>Every game runs in your browser. Player names, decks and scores are saved in your browser's storage on this device and are never sent to us. There are no accounts and nothing to leak.</p>
<h2>Analytics</h2><p>We use Cloudflare Web Analytics to count visits and see which pages are popular. It uses no cookies, does not track you across other sites, and never sees your names, cards or scores.</p>
<h2>Technical information</h2><p>Our hosting provider processes technical information such as IP addresses to deliver the site. We do not use advertising trackers or cookies.</p>
</div>`});

  out['404.html'] = layout({title: 'Not found | The Intimacy Games', description: 'Page not found.', path: '/404', page: '404', noindex: true, body: `
<section class="game-head"><p class="kicker">Misdeal</p><h1 class="h-display">That card isn't in the deck.</h1><p class="lead"><a href="/">Back to the table</a></p></section>`});

  out['data.json'] = JSON.stringify({v: version, tower: G.tower, fiveDice: G.fiveDice, poker: G.poker, domSub: G.domSub, bowl: G.bowl, truthOrDare: G.truthOrDare, alphabet: G.alphabet});
  out['robots.txt'] = `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`;
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...GAMES.map(g => g.path), '/quick-games', '/house-rules', '/privacy'].map(p => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const files = render();
  for (const [f, body] of Object.entries(files)) writeFileSync(join(root, 'public', f), body);
  console.log(`Built ${Object.keys(files).length} files into public/`);
}
