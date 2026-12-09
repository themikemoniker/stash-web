# Stash Web

Big ideas from books, one card at a time, with a one-page cheatsheet for each book.

A static web take on [safwanpp/stash](https://github.com/safwanpp/stash), an offline Android app (MIT).

**Live site:** https://themikemoniker.github.io/stash-web/

## What shipped (v1)

- **55 books** with 10 ideas each: 50 core books and 5 additions
  (*Conversation*, *Dopamine Detox*, *Stolen Focus*, *Animal Farm*, *The Toyota Way*).
- **180 more books** as stub pages with no summary text. See [docs/BOOKS-TODO.md](docs/BOOKS-TODO.md).
- Swipe feed, category filters, search over books and ideas.
- A page per book, and a printable cheatsheet that fits one A4 or Letter sheet.
- Review: save ideas and revisit them with spaced repetition. Stored only in your browser.

## What was rewritten and what was kept

| From upstream | In this repo |
|---------------|--------------|
| Book titles, authors, categories, category colours | Kept (`data/books.tsv`, `data/cats.tsv`) |
| TSV data format | Kept, split into one ideas file per book |
| Idea text (`ideas.tsv`) | **Not used.** All 550 ideas were written new. |
| Android (Java) code | Not used. The web code is new. |

The summaries were written with an AI model (Claude) and checked by a second AI pass.
No person has checked them against the books. Treat them as a guide, not a source.

## Content rule

**No scraped or copied Deepstash content.** Do not scrape deepstash.com, its app or its API,
and do not paste its cards. The upstream MIT licence covers Stash's code, not anyone else's text.
Write every idea in your own words, and do not present a paraphrase as a quotation.
A book without our own summary ships as a stub.

## Run it

Needs Node 20 or later. There are no dependencies to install.

```sh
npm test          # data pipeline, search, review and content checks
npm run build     # TSV -> JSON and HTML, into dist/
npm run serve     # http://127.0.0.1:8080/
```

## Add a book

1. Check it is in `data/books.tsv` (`title<TAB>author<TAB>category id`).
2. Create `data/ideas/<slug>.tsv` with exactly 10 lines of `heading<TAB>text`, 1–2 sentences each.
3. Optional: add the slug to `data/order.txt` to place it, or a line to `data/notes.tsv` to show a caveat.
4. Run `npm test && npm run build`. The build test pins the number of ready books, so update it in `test/build.test.js`.

To check that new text does not copy another file:

```sh
node scripts/check-originality.js path/to/other/ideas.tsv
```

## Deploy

Every push to `main` runs the tests, builds, and deploys to GitHub Pages
(`.github/workflows/pages.yml`). In a fork, set **Settings → Pages → Source** to **GitHub Actions** once.

## Layout

```
data/        source TSVs (edit these)
src/lib/     parsing, catalogue, search, review logic (used by build and browser)
src/render.js  HTML pages, generated at build time
src/site/    browser script and styles
scripts/     build, local server, originality check
test/        node:test suites
docs/        spec, decisions, tickets, books still to write
```

## Open questions for Jordan

1. Site name and branding? Currently "Stash Web".
2. Custom domain?
3. Keep the review (spaced repetition) page, or hold it for v1.1?
4. How should the other 180 books be sequenced? Default: by category, largest first.
5. What licence should the summary text have? The MIT `LICENSE` covers the code only.

Defaults and reasons: [docs/DECISIONS.md](docs/DECISIONS.md).

## Later

Planned, not built: 30-day learning paths, an overlap explorer, and a public-domain-only version.
See [docs/SPEC.md](docs/SPEC.md#later-phases-not-built).

## Credits

Catalogue, data format and idea from [safwanpp/stash](https://github.com/safwanpp/stash), MIT © 2026 safwanpp.
The books belong to their authors.
