export const normalize = (s) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/** Every query word must appear. Returns matching books and ideas, best first. */
export function search(catalog, ideas, query, { cat = null } = {}) {
  const words = normalize(query).split(' ').filter(Boolean);
  if (!words.length) return { books: [], ideas: [] };
  const matches = (text) => words.every((w) => text.includes(w));
  const inCat = (book) => cat === null || book.cat === cat;
  const bookText = new Map(catalog.books.map((b) => [b.slug, { book: b, text: normalize(`${b.title} ${b.author}`) }]));

  const books = catalog.books
    .filter((b) => inCat(b) && matches(bookText.get(b.slug).text))
    .sort((a, b) => b.ready - a.ready);

  const scored = [];
  for (const idea of ideas) {
    const { book, text } = bookText.get(idea.book);
    if (!inCat(book)) continue;
    const head = normalize(idea.h);
    const body = normalize(idea.t);
    if (!matches(`${head} ${body} ${text}`)) continue;
    const score = words.reduce((n, w) => n + (head.includes(w) ? 3 : 0) + (body.includes(w) ? 1 : 0), 0);
    scored.push({ idea, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return { books, ideas: scored.map((s) => s.idea) };
}
