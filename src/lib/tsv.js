/** Parse tab-separated text into rows of exactly `columns` non-empty cells. */
export function parseTsv(text, columns, file = 'tsv') {
  const rows = [];
  text.replace(/^﻿/, '').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const cells = line.split('\t').map((c) => c.trim());
    if (cells.length !== columns || cells.some((c) => !c)) {
      throw new Error(`${file}:${i + 1}: expected ${columns} non-empty columns`);
    }
    rows.push(cells);
  });
  return rows;
}
