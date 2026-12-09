import { search } from './lib/search.js';
import { save, remove, grade, due, parseDeck } from './lib/srs.js';

const { page, root } = document.body.dataset;
const KEY = 'stash-web:deck';

// Storage can be blocked (private mode, site settings). The site still works; saves last for the page only.
let memory = {};
const loadDeck = () => {
  try { return parseDeck(localStorage.getItem(KEY)); } catch { return memory; }
};
const storeDeck = (deck) => {
  memory = deck;
  try { localStorage.setItem(KEY, JSON.stringify(deck)); } catch { /* keep in memory */ }
};

async function getJson(name) {
  const res = await fetch(`${root}data/${name}.json`);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  return res.json();
}
async function loadData() {
  const [catalog, ideas] = await Promise.all([getJson('catalog'), getJson('ideas')]);
  return { catalog, ideas, bySlug: new Map(catalog.books.map((b) => [b.slug, b])) };
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

function paintSave(button) {
  const saved = Boolean(loadDeck()[button.dataset.save]);
  button.setAttribute('aria-pressed', String(saved));
  button.textContent = saved ? 'Saved' : 'Save';
  button.setAttribute('aria-label', saved ? 'Saved for review' : 'Save for review');
}
function saveButton(id) {
  const button = el('button', { type: 'button', class: 'save', 'data-save': id });
  paintSave(button);
  return button;
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-save]');
  if (!button) return;
  const deck = loadDeck();
  const id = button.dataset.save;
  storeDeck(deck[id] ? remove(deck, id) : save(deck, id, Date.now()));
  paintSave(button);
});

function onCategory(callback) {
  const chips = document.querySelector('.chips');
  chips.addEventListener('click', (e) => {
    const chip = e.target.closest('button');
    if (!chip) return;
    for (const c of chips.children) c.setAttribute('aria-pressed', String(c === chip));
    callback(chip.dataset.cat === '' ? null : Number(chip.dataset.cat));
  });
}

function ideaCard({ catalog, bySlug }, idea, tag = 'article') {
  const book = bySlug.get(idea.book);
  const category = catalog.categories[book.cat];
  return el(tag, { class: 'card', style: `--c:${category.color}` },
    el('h2', {}, idea.h),
    el('p', { class: 'text' }, idea.t),
    el('div', { class: 'imprint' },
      el('p', { class: 'source' }, el('a', { href: `${root}books/${book.slug}/` }, book.title), `${book.author} · ${category.name}`),
      saveButton(idea.id)));
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function feed() {
  const data = await loadData();
  const box = document.getElementById('feed');
  let queue = [];
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    observer.disconnect();
    more();
  }, { root: box, rootMargin: '100%' });
  function more() {
    const cards = queue.splice(0, 10).map((idea) => ideaCard(data, idea));
    box.append(...cards);
    if (queue.length) observer.observe(cards.at(-1));
  }
  function show(cat) {
    observer.disconnect();
    queue = shuffle(data.ideas.filter((i) => cat === null || data.bySlug.get(i.book).cat === cat));
    box.replaceChildren();
    box.scrollTop = 0;
    if (queue.length) more();
    else box.append(el('p', { class: 'empty' }, 'No ideas in this category yet.'));
  }
  onCategory(show);
  show(null);
}

function library() {
  onCategory((cat) => {
    for (const li of document.querySelectorAll('.books li')) li.hidden = cat !== null && Number(li.dataset.cat) !== cat;
  });
}

async function searchPage() {
  const input = document.getElementById('q');
  const results = document.getElementById('results');
  const data = await loadData();
  let cat = null;
  function run() {
    const q = input.value;
    history.replaceState(null, '', q ? `?q=${encodeURIComponent(q)}` : location.pathname);
    results.replaceChildren();
    if (!q.trim()) return;
    const found = search(data.catalog, data.ideas, q, { cat });
    if (!found.books.length && !found.ideas.length) {
      results.append(el('p', { class: 'empty' }, 'No matches.'));
      return;
    }
    if (found.books.length) {
      results.append(el('h2', {}, `Books (${found.books.length})`), el('ul', { class: 'books' }, ...found.books.map((b) =>
        el('li', { class: b.ready ? `cover v${b.cat % 4}` : 'cover stub', style: `--c:${data.catalog.categories[b.cat].color}` },
          el('a', { href: `${root}books/${b.slug}/` }, el('strong', {}, b.title), el('span', {}, b.ready ? b.author : `${b.author} · coming soon`))))));
    }
    if (found.ideas.length) {
      const shown = found.ideas.slice(0, 50);
      const count = found.ideas.length > shown.length ? `first ${shown.length} of ${found.ideas.length}` : found.ideas.length;
      results.append(el('h2', {}, `Ideas (${count})`), ...shown.map((i) => ideaCard(data, i)));
    }
  }
  input.addEventListener('input', run);
  onCategory((c) => { cat = c; run(); });
  input.value = new URLSearchParams(location.search).get('q') ?? '';
  run();
}

async function review() {
  const data = await loadData();
  const box = document.getElementById('review');
  const byId = new Map(data.ideas.map((i) => [i.id, i]));
  function next() {
    const deck = loadDeck();
    const saved = Object.keys(deck).filter((id) => byId.has(id));
    const waiting = due(deck, Date.now()).filter((id) => byId.has(id));
    if (!saved.length) {
      box.replaceChildren(el('p', { class: 'empty' }, 'Nothing saved yet. Tap "Save for review" on any idea.'));
      return;
    }
    if (!waiting.length) {
      const soonest = new Date(Math.min(...saved.map((id) => deck[id].due)));
      box.replaceChildren(el('p', { class: 'empty' }, `All done. ${saved.length} saved. Next review: ${soonest.toLocaleDateString()}.`));
      return;
    }
    const idea = byId.get(waiting[0]);
    const book = data.bySlug.get(idea.book);
    const answer = el('div', {});
    const reveal = el('button', { type: 'button', class: 'button' }, 'Show answer');
    const grading = (label, correct) => {
      const b = el('button', { type: 'button', class: 'button' }, label);
      b.addEventListener('click', () => { storeDeck(grade(loadDeck(), idea.id, correct, Date.now())); next(); });
      return b;
    };
    reveal.addEventListener('click', () => {
      reveal.remove();
      answer.append(el('p', { class: 'text' }, idea.t), el('p', { class: 'actions' }, grading('Again', false), grading('Got it', true)));
    });
    box.replaceChildren(
      el('p', {}, `${waiting.length} due · ${saved.length} saved`),
      el('article', { class: 'card', style: `--c:${data.catalog.categories[book.cat].color}` },
        el('h2', {}, idea.h),
        el('p', {}, 'What does this idea mean?'),
        reveal, answer,
        el('p', { class: 'source' }, el('a', { href: `${root}books/${book.slug}/` }, book.title), book.author)));
  }
  next();
}

const pages = {
  feed,
  library,
  search: searchPage,
  review,
  book: () => document.querySelectorAll('[data-save]').forEach(paintSave),
  cheatsheet: () => document.getElementById('print').addEventListener('click', () => window.print()),
};

try {
  await pages[page]?.();
} catch (error) {
  console.error(error);
  const target = document.querySelector('#feed, #results, #review') ?? document.querySelector('main');
  target.replaceChildren(el('p', { class: 'empty' }, 'Could not load the ideas. Reload the page to try again.'));
}
