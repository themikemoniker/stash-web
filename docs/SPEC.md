# Spec: v1

## Goal

One static website that is (1) a web version of the Stash app and (2) a one-page cheatsheet for each book.

## Scope

- 50 core books and 5 added books, each with 10 ideas of 1–2 sentences.
- All other catalogue books appear as stubs.

## Pages

| Path | What it does |
|------|--------------|
| `/` | Vertical card feed, one idea per screen. Category filter. Save an idea. |
| `/books/` | Library. Category filter. Ready books first, stubs under "Coming soon". |
| `/books/<slug>/` | The book's 10 ideas. Save buttons. Link to the cheatsheet. |
| `/books/<slug>/cheatsheet/` | The 10 ideas on one printable page. |
| `/search/` | Search books and ideas together. |
| `/review/` | Spaced repetition over saved ideas. Stored in `localStorage`. |

## Data

```
data/cats.tsv          name, colour                 (line number = category id)
data/books.tsv         title, author, category id
data/order.txt         slugs in display order
data/notes.tsv         slug, note shown on the book page
data/ideas/<slug>.tsv  heading, text                (exactly 10 lines)
```

Build output: `dist/data/catalog.json` and `dist/data/ideas.json`.

The build fails on bad input: wrong column count, unknown category, duplicate slug,
an ideas file with no matching book, or an ideas file without exactly 10 ideas.

## Rules

- Search ignores case, accents and punctuation. Every query word must match.
- Review uses Leitner boxes with intervals of 0, 1, 3, 7, 16 and 35 days. A miss returns the card to box 0.

## Later phases (not built)

| Phase | How the design allows it |
|-------|--------------------------|
| 30-day learning paths | Add `data/paths/<name>.tsv` (day, idea id). Generate pages with the same renderer. Idea ids are stable: `<slug>:<n>`. |
| Overlap explorer | Add `data/lists/<name>.tsv` (a list of slugs per external list). Join on slug in the build. |
| Public-domain-only version | Add `data/public-domain.txt` and a build flag that filters the catalogue before rendering. |
