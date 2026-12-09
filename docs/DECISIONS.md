# Decisions

The build did not wait for answers. Each open question has a default. Change any of them.

## Open questions for Jordan

| # | Question | Default used in v1 |
|---|----------|--------------------|
| 1 | Site name and branding? | "Stash Web". Dark theme, category colours from upstream. |
| 2 | Custom domain? | None. GitHub Pages project URL. |
| 3 | Quiz / spaced repetition in v1 or v1.1? | In v1, as a small Leitner review page (about 100 lines). |
| 4 | How to sequence the other 180 books? | By category, largest first: Business (27 left), Philosophy (19), Money (16), Psychology (13), then the rest. |
| 5 | Licence for the summary text? | None granted yet. `LICENSE` (MIT) covers the code. Decide if the text should be CC BY, CC BY-NC, or reserved. |

## Content

- Idea text is written new for this project. Upstream `ideas.tsv` is **not** imported.
- Only the upstream catalogue (titles, authors, categories) is reused.
- No Deepstash content is scraped or copied.
- Ideas are paraphrases. The site does not present them as quotations.
- A book with no `data/ideas/<slug>.tsv` file ships as a stub page with no summary text.
- *Conversation* (Van Edwards, October 2026) is summarised from the author's book page
  (scienceofpeople.com/conversation) and a published interview about the book, not from the full text.
  Its pages say so.
- *Dopamine Detox* is by Thibaut Meurisse. It is a different book from *Dopamine Nation* (Lembke), which is in the catalogue.

## How the text was checked

- A second AI agent reviewed all 550 ideas. It found no factual errors and six minor wording or precision problems, now fixed.
- It checked most books from memory only. *Conversation* was checked against its two sources.
  *Dopamine Detox*, *Can't Hurt Me*, *The Toyota Way*, *Stolen Focus*, *Ikigai* and
  *The Art of Thinking Clearly* were partly checked online.
- No idea shares a run of 6 words with upstream `ideas.tsv` (`scripts/check-originality.js`).
- No person has checked the summaries against the books.

## Visual design

- Redesigned with the written guidance of [Impeccable](https://github.com/pbakaus/impeccable). Its binary tooling was not run.
- Idea: a shelf of paperbacks. Each category colour is a solid book jacket with one dark ink.
- Fonts: Bricolage Grotesque (headings) and Source Serif 4 (reading), self-hosted, SIL Open Font License.
- Dark or light follows the device setting. Jacket colours are the same in both.

## Technical

- Plain JavaScript (ES modules), no dependencies, Node's built-in test runner.
- No Rust. The data is a few hundred kilobytes, so a Node build step is enough.
- TSV in `data/` is what people edit. The build turns it into JSON, which is what the site reads.
- Every book gets its own static HTML page and cheatsheet page. They are linkable and work without JavaScript.
- Feed, search and review use JavaScript and read the JSON.
- All links are relative, so the site works at any base path.
