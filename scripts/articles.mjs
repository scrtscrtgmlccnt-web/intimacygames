// Articles and stats: reads content/articles/*.md and content/stats.json and renders page bodies.
// Article file format:
// ---
// title: SEO title, 60 characters or fewer
// h1: On-page headline
// slug: url-slug
// description: Meta description, 120 to 160 characters
// keyword: main keyword phrase
// updated: YYYY-MM-DD
// Q: A question?
// A: A short answer.
// ---
// Markdown body: ## and ### headings, paragraphs, - lists, 1. lists, **bold**, *italic*, [links](/path).
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {join} from 'node:path';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' rel="noopener" target="_blank"' : ''}>${t}</a>`);

export function markdown(md) {
  const out = [], lines = md.split('\n');
  let list = null, para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of lines) {
    const l = raw.trimEnd();
    let m;
    if (!l.trim()) { flush(); continue; }
    if ((m = l.match(/^(#{2,3}) (.*)$/))) { flush(); const id = m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); out.push(`<h${m[1].length} id="${id}">${inline(m[2])}</h${m[1].length}>`); continue; }
    if ((m = l.match(/^- (.*)$/))) { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } if (list !== 'ul') { if (list) out.push(`</${list}>`); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    if ((m = l.match(/^\d+\. (.*)$/))) { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } if (list !== 'ol') { if (list) out.push(`</${list}>`); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    if (list) { out.push(`</${list}>`); list = null; }
    para.push(l.trim());
  }
  flush();
  return out.join('\n');
}

export function loadArticles(root) {
  const dir = join(root, 'content/articles');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => {
    const text = readFileSync(join(dir, f), 'utf8');
    const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) throw new Error(`${f}: missing front matter`);
    const meta = {file: f, faq: []};
    for (const line of m[1].split('\n')) {
      const kv = line.match(/^(\w+):\s*(.*)$/); if (!kv) continue;
      if (kv[1] === 'Q') meta.faq.push({q: kv[2]});
      else if (kv[1] === 'A') meta.faq[meta.faq.length - 1].a = kv[2];
      else meta[kv[1]] = kv[2];
    }
    meta.order = Number(meta.order || 99);
    meta.body = m[2];
    return meta;
  }).sort((a, b) => a.order - b.order);
}

// Page body for one article, with the FAQ at the top and schema for search engines and AI answers.
export function articleBody(a, {site, siteName, all, cta}) {
  const words = a.body.split(/\s+/).length;
  const related = all.filter(x => x.slug !== a.slug).slice(0, 3);
  const schema = [
    {'@context': 'https://schema.org', '@type': 'Article', headline: a.h1 || a.title, description: a.description, dateModified: a.updated, datePublished: a.updated, mainEntityOfPage: `${site}/${a.slug}`, author: {'@type': 'Organization', name: siteName}, publisher: {'@type': 'Organization', name: siteName}},
    {'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(f => ({'@type': 'Question', name: f.q, acceptedAnswer: {'@type': 'Answer', text: f.a}}))},
    {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: siteName, item: `${site}/`}, {'@type': 'ListItem', position: 2, name: 'Articles', item: `${site}/articles`}, {'@type': 'ListItem', position: 3, name: a.h1 || a.title}]},
  ];
  return `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
<article class="article">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/articles">Articles</a></nav>
<h1 class="article__h1">${esc(a.h1 || a.title)}</h1>
<p class="article__meta">Updated ${new Date(a.updated + 'T12:00:00Z').toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'})} · ${Math.max(2, Math.round(words / 230))} minute read</p>
<section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">Quick answers</h2>${a.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${inline(f.a)}</p></details>`).join('')}</section>
<div class="article__body">
${markdown(a.body)}
</div>
${cta ? `<aside class="article__cta">${cta}</aside>` : ''}
<section class="related"><h2>Keep reading</h2><ul>${related.map(r => `<li><a href="/${r.slug}">${esc(r.h1 || r.title)}</a></li>`).join('')}</ul></section>
</article>`;
}

export function articlesIndex(all) {
  return `<ul class="article-list">${all.map(a => `<li><a href="/${a.slug}"><span class="article-list__t">${esc(a.h1 || a.title)}</span><span class="article-list__d">${esc(a.description)}</span></a></li>`).join('')}</ul>`;
}

export function statsBody(stats) {
  return `<p class="stats__lead">${esc(stats.intro)}</p><p class="article__meta">Reviewed ${esc(stats.reviewed)}. Every figure links to its source.</p>
<div class="stats">${stats.items.map(s => `<figure class="stat"><p class="stat__n">${esc(s.figure)}</p><figcaption><p>${inline(s.text)}</p><p class="stat__src">Source: <a href="${s.url}" rel="noopener" target="_blank">${esc(s.source)}</a></p></figcaption></figure>`).join('')}</div>
${stats.note ? `<p class="small">${inline(stats.note)}</p>` : ''}`;
}

// Content checks shared by validate.mjs.
export function checkArticles(all, {internalPaths}) {
  const errors = [];
  const slugs = new Set();
  for (const a of all) {
    const at = `article ${a.file}`;
    for (const k of ['title', 'slug', 'description', 'keyword', 'updated']) if (!a[k]) errors.push(`${at}: missing ${k}`);
    if (slugs.has(a.slug)) errors.push(`${at}: duplicate slug`); slugs.add(a.slug);
    if (a.title && a.title.length > 62) errors.push(`${at}: title is ${a.title.length} characters, keep it to 60`);
    if (a.description && (a.description.length < 110 || a.description.length > 160)) errors.push(`${at}: description is ${a.description.length} characters, aim for 120 to 160`);
    if (a.keyword && !(a.title + ' ' + (a.h1 || '')).toLowerCase().includes(a.keyword.toLowerCase().split(' ')[0])) errors.push(`${at}: keyword should appear in the title`);
    if (a.faq.length < 3 || a.faq.some(f => !f.q || !f.a)) errors.push(`${at}: needs at least 3 FAQ questions with answers`);
    const text = [a.title, a.h1, a.description, a.body, ...a.faq.flatMap(f => [f.q, f.a])].join('\n');
    if (/[—–]/.test(text)) errors.push(`${at}: no em or en dashes`);
    if (/\b(it'?s|this is|that'?s) not (just |only |about )?[^.]{1,40}[,;] (it'?s|but)\b/i.test(text)) errors.push(`${at}: avoid "it's not X, it's Y" turns`);
    const links = [...a.body.matchAll(/\]\(([^)\s]+)\)/g)].map(m => m[1]);
    const internal = links.filter(u => u.startsWith('/'));
    if (internal.length < 3) errors.push(`${at}: needs at least 3 internal links`);
    if (!links.some(u => /theintimacymenu\.com|thekinkmap\.com|intimacyroleplay\.com|theintimacygames\.com/.test(u))) errors.push(`${at}: needs a link to a sister site`);
    for (const u of internal) { const path = u.split('#')[0].split('?')[0]; if (!internalPaths.has(path) && !all.some(x => '/' + x.slug === path)) errors.push(`${at}: broken internal link ${u}`); }
  }
  return errors;
}
