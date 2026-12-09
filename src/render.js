// Build-time HTML. All data goes through esc(). All links are relative.
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENTITIES[c]);

const NAV = [
  ['feed', '', 'Feed'],
  ['library', 'books/', 'Books'],
  ['search', 'search/', 'Search'],
  ['review', 'review/', 'Review'],
];

function layout({ title, root, page, body }) {
  const nav = NAV.map(([id, path, label]) => `<a href="${root}${path || './'}"${id === page ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<link rel="preload" href="${root}fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<title>${esc(title)}</title>
<link rel="stylesheet" href="${root}styles.css">
<link rel="icon" href="data:,">
<script type="module" src="${root}app.js"></script>
</head>
<body data-page="${page}" data-root="${root}">
<header><a class="brand" href="${root || './'}">Stash Web</a><nav>${nav}</nav></header>
<main>
${body}
</main>
</body>
</html>
`;
}

const chips = (categories) =>
  `<div class="chips" role="group" aria-label="Category">
<button type="button" data-cat="" aria-pressed="true">All</button>
${categories.map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="false" style="--c:${esc(c.color)}">${esc(c.name)}</button>`).join('\n')}
</div>`;

export const feedPage = ({ categories }) =>
  layout({
    title: 'Stash Web: one idea at a time',
    root: '',
    page: 'feed',
    body: `${chips(categories)}
<div id="feed" class="feed" tabindex="0" aria-label="Idea feed"><p class="empty">Loading ideas…</p></div>
<noscript><p class="empty">The feed needs JavaScript. <a href="books/">Browse the books</a> instead.</p></noscript>`,
  });

export function libraryPage({ categories, books }) {
  const row = (b, i) =>
    `<li class="cover v${i % 4}" data-cat="${b.cat}" style="--c:${esc(categories[b.cat].color)}"><a href="${b.slug}/"><strong>${esc(b.title)}</strong><span>${esc(b.author)}</span></a></li>`;
  const ready = books.filter((b) => b.ready);
  const soon = books.filter((b) => !b.ready);
  return layout({
    title: 'Books · Stash Web',
    root: '../',
    page: 'library',
    body: `<h1>Books</h1>
${chips(categories)}
<ul class="books">${ready.map(row).join('\n')}</ul>
<details><summary>Coming soon (${soon.length})</summary><ul class="books soon">${soon.map(row).join('\n')}</ul></details>`,
  });
}

const heading = (book, category) =>
  `<div class="jacket" style="--c:${esc(category.color)}">
<h1>${esc(book.title)}</h1>
<p class="byline"><span class="author">${esc(book.author)}</span><span>${esc(category.name)}</span></p>
</div>
${book.note ? `<p class="note">${esc(book.note)}</p>` : ''}`;

export function bookPage(book, category, ideas) {
  const body = book.ready
    ? `<p><a class="button" href="cheatsheet/">One-page cheatsheet</a></p>
<ol class="ideas" style="--c:${esc(category.color)}">
${ideas.map((i) => `<li><h2>${esc(i.h)}</h2><p>${esc(i.t)}</p><button type="button" class="save" data-save="${esc(i.id)}" aria-pressed="false">Save for review</button></li>`).join('\n')}
</ol>`
    : `<p class="empty">The summary for this book is not written yet.</p>`;
  return layout({ title: `${book.title} · Stash Web`, root: '../../', page: 'book', body: `${heading(book, category)}\n${body}` });
}

export const cheatsheetPage = (book, category, ideas) =>
  layout({
    title: `${book.title}: cheatsheet · Stash Web`,
    root: '../../../',
    page: 'cheatsheet',
    body: `<p class="actions no-print"><a href="../">← Back to book</a> <button type="button" id="print" class="button">Print</button></p>
<article class="sheet" style="--c:${esc(category.color)}">
${heading(book, category)}
<ol>
${ideas.map((i) => `<li><h2>${esc(i.h)}</h2><p>${esc(i.t)}</p></li>`).join('\n')}
</ol>
<footer>Summarised in our own words. Read the book for the full argument.</footer>
</article>`,
  });

export const searchPage = ({ categories }) =>
  layout({
    title: 'Search · Stash Web',
    root: '../',
    page: 'search',
    body: `<h1>Search</h1>
<input id="q" type="search" placeholder="Books, authors, ideas" aria-label="Search books and ideas" autocomplete="off">
${chips(categories)}
<div id="results" aria-live="polite"></div>`,
  });

export const reviewPage = () =>
  layout({
    title: 'Review · Stash Web',
    root: '../',
    page: 'review',
    body: `<h1>Review</h1><div id="review" aria-live="polite"><p class="empty">Loading…</p></div>`,
  });
