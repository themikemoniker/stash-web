import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildCatalog } from '../src/lib/catalog.js';
import * as page from '../src/render.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFile(join(root, p), 'utf8');

export async function loadData() {
  const files = (await readdir(join(root, 'data/ideas'))).filter((f) => f.endsWith('.tsv'));
  const ideas = Object.fromEntries(
    await Promise.all(files.map(async (f) => [f.slice(0, -4), await read(`data/ideas/${f}`)])),
  );
  const [cats, books, order, notes] = await Promise.all(
    ['cats.tsv', 'books.tsv', 'order.txt', 'notes.tsv'].map((f) => read(`data/${f}`)),
  );
  return buildCatalog({ cats, books, ideas, order, notes });
}

export async function build(out = join(root, 'dist')) {
  const { catalog, ideas } = await loadData();
  const emit = async (path, content) => {
    const file = join(out, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content);
  };

  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(join(root, 'src/site'), out, { recursive: true });
  await cp(join(root, 'src/lib'), join(out, 'lib'), { recursive: true });

  await emit('.nojekyll', '');
  await emit('data/catalog.json', JSON.stringify(catalog));
  await emit('data/ideas.json', JSON.stringify(ideas));
  await emit('index.html', page.feedPage(catalog));
  await emit('books/index.html', page.libraryPage(catalog));
  await emit('search/index.html', page.searchPage(catalog));
  await emit('review/index.html', page.reviewPage());

  for (const book of catalog.books) {
    const category = catalog.categories[book.cat];
    const own = ideas.filter((i) => i.book === book.slug);
    await emit(`books/${book.slug}/index.html`, page.bookPage(book, category, own));
    if (book.ready) await emit(`books/${book.slug}/cheatsheet/index.html`, page.cheatsheetPage(book, category, own));
  }
  return { books: catalog.books.length, ready: catalog.books.filter((b) => b.ready).length, ideas: ideas.length };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const s = await build();
  console.log(`Built dist/: ${s.ready} of ${s.books} books ready, ${s.ideas} ideas.`);
}
