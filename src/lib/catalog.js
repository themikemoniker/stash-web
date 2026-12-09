import { parseTsv } from './tsv.js';

export const IDEAS_PER_BOOK = 10;

export const slugify = (title) =>
  title
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Turn the raw text of the files in data/ into the site's JSON.
 * `ideas` maps a book slug to the text of data/ideas/<slug>.tsv.
 */
export function buildCatalog({ cats, books, ideas, order = '', notes = '' }) {
  const categories = parseTsv(cats, 2, 'cats.tsv').map(([name, color], id) => ({ id, name, color }));
  const bySlug = new Map();
  for (const [title, author, catId] of parseTsv(books, 3, 'books.tsv')) {
    const cat = Number(catId);
    if (!categories[cat]) throw new Error(`books.tsv: unknown category "${catId}" for ${title}`);
    const slug = slugify(title);
    if (bySlug.has(slug)) throw new Error(`books.tsv: duplicate slug "${slug}"`);
    bySlug.set(slug, { slug, title, author, cat, ready: false });
  }

  const lookup = (slug, file) => {
    const book = bySlug.get(slug);
    if (!book) throw new Error(`${file}: no book with slug "${slug}"`);
    return book;
  };

  const first = order.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((s) => lookup(s, 'order.txt'));
  const sorted = [...new Set([...first, ...bySlug.values()])];

  for (const slug of Object.keys(ideas)) lookup(slug, `ideas/${slug}.tsv`);
  for (const [slug, note] of parseTsv(notes, 2, 'notes.tsv')) lookup(slug, 'notes.tsv').note = note;

  const allIdeas = [];
  for (const book of sorted) {
    if (!(book.slug in ideas)) continue;
    const file = `ideas/${book.slug}.tsv`;
    const rows = parseTsv(ideas[book.slug], 2, file);
    if (rows.length !== IDEAS_PER_BOOK) {
      throw new Error(`${file}: expected ${IDEAS_PER_BOOK} ideas, found ${rows.length}`);
    }
    book.ready = true;
    rows.forEach(([h, t], i) => allIdeas.push({ id: `${book.slug}:${i + 1}`, book: book.slug, h, t }));
  }

  return { catalog: { categories, books: sorted }, ideas: allIdeas };
}
