// Flags any idea that shares a run of N words with another idea file.
// Usage: node scripts/check-originality.js path/to/upstream/ideas.tsv [N=6]
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { normalize } from '../src/lib/search.js';

function runs(text, n) {
  const words = normalize(text).split(' ');
  return Array.from({ length: Math.max(0, words.length - n + 1) }, (_, i) => words.slice(i, i + n).join(' '));
}

export function sharedRuns(ideas, otherTexts, n = 6) {
  const theirs = new Set(otherTexts.flatMap((t) => runs(t, n)));
  return ideas.flatMap((idea) => {
    const hit = runs(idea.t, n).find((r) => theirs.has(r));
    return hit ? [{ id: idea.id, run: hit }] : [];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [file, n = '6'] = process.argv.slice(2);
  if (!file) throw new Error('Give the path of the file to compare against.');
  const { loadData } = await import('./build.js');
  const { ideas } = await loadData();
  const others = (await readFile(file, 'utf8')).split('\n').map((l) => l.split('\t')[1] ?? '');
  const found = sharedRuns(ideas, others, Number(n));
  for (const f of found) console.log(`${f.id}: "${f.run}"`);
  console.log(`${found.length} of ${ideas.length} ideas share a run of ${n} words.`);
  process.exitCode = found.length ? 1 : 0;
}
