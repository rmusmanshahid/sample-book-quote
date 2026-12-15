# Sample book quote

A single-screen prototype for the Pike Textiles quoting scenario. A designer enters a sample book job and sees a proposed quote that updates as they type. The rules and the costing data are kept outside the interface code, so any of them can be changed without touching the screen: for example the book capacity, the lead times, the margin range, the complexity table, an hourly rate, a material cost, or the list of fabrics on offer.

Every cost, time and limit in the data is an estimate (see [Assumptions](docs/planning/assumption.md)).

**Live address:** https://sample-book-quote.vercel.app

**Code:** https://github.com/rmusmanshahid/sample-book-quote

## Where each part of the task is answered

| Task | Where |
|---|---|
| 1. Requirements | [Requirements](docs/planning/requirements.md) and [Assumptions](docs/planning/assumption.md) |
| 2. Architectural diagram | [System diagram](docs/diagrams/system_diagram.md) and [Quote process diagram](docs/diagrams/quote_process_diagram.md) |
| 3. User interface sketch | Wireframes in `docs/wireframes/`: empty, invalid and valid states |
| 4. A coded and tested screen | The live address above, the code in `src/`, and `npm test` |
| 5. Rules and data separate from the interface, and at scale | "Folder structure" and "Where the rules and costing data live" below, and [At scale](docs/planning/scale.md) |

AI tools used: Claude (chat) and Claude Code. Details are under Documents.

## Run it locally

You need Node.js 20.9 or later.

```
npm install && npm run dev
```

To run the production build instead:

npm install && npm run build && npm start

Then open http://localhost:3000.

## Tests and checks

```
npm test            # engine, API and screen tests (Jest and React Testing Library)
npm run lint        # ESLint, including the import rule described below
npm run typecheck   # TypeScript types, without building
npm run build       # production build
```

To run one test file: `npm test -- src/engine/basePrice.test.ts`. GitHub Actions runs all four on every push and pull request.

## Folder structure

```
src/
  app/
    page.tsx                  the screen
    api/catalogue/route.ts    GET /api/catalogue: the choices to show, with no costs
    api/quote/route.ts        POST /api/quote: checks the job, returns its issues or its quote
  ui/                         screen components: job form, issue list, quote panel, margin box
  contract/                   request and response types shared by the API and the screen (types only)
  engine/                     rules and calculation, in plain TypeScript
  data/                       the three JSON data files, their Zod schemas and the loader
docs/                         specification, backlog, planning documents, diagrams, wireframes, AI use log
```

Two import rules keep the layers apart:

- `src/engine/` imports nothing from React, Next.js, `app/`, `ui/` or the file system. It is given the job, the data and today's date.
- The screen (`src/app/page.tsx` and `src/ui/`) imports nothing from `engine/` or `data/`. It only calls the two APIs, so it does no rule checking and no price arithmetic. An ESLint rule enforces this.

## Where the rules and costing data live

| File | What it holds |
|---|---|
| `src/data/catalogue.json` | Fabrics (handling rating, cost per metre), book sizes (base material, fabric per swatch, books per carton), cover types (material, setup and run times) and edge finishes (setup and run times) |
| `src/data/costing-data.json` | Worker and machine hourly rates, label cost per swatch, carton cost, and the six production steps with their setup and run times |
| `src/data/rules.json` | Book capacity, lead times, rush percentage, margin default and range, and the complexity groups, band table and run-time increases |

Money is in whole pence and time in minutes. The loader in `src/data/loader.ts` imports the three files and checks them against their schemas once, when the server starts. A file with a missing field, a repeated id or a gap in the band table stops the server with an error that names the file and the field.

The engine applies the data: the configuration rules B1 to B8 are in `src/engine/rules.ts`, and the costing is in `src/engine/basePrice.ts` and `src/engine/buildQuote.ts`.

### Example: changing a cost without touching the screen

Say the cost of a shipping carton rises from £12 to £15. In `src/data/costing-data.json`, change `"cartonPence": 1200` to `"cartonPence": 1500`, then restart `npm run dev` (or push, and Vercel redeploys).

Worked example 1 from the specification (plain weave 4, chenille 6, velvet 8; medium; standard cover; pinked; 100 books; default margin) then shows "Shipping, 9 cartons" at £135.00 instead of £108.00, and "Total excluding VAT" at £1,911.39 instead of £1,884.39. No file in `src/app/` or `src/ui/` changes.

The engine and API tests check both worked examples against the real data files, so after a change like this they fail until their expected values are updated. This is deliberate: a cost should change only on purpose.

## Diagrams and wireframes

The diagrams are drawn from the Mermaid code in `docs/diagrams/`, and the wireframes are pictures of the HTML wireframes in `docs/wireframes/`. Select a picture to see it full size.

### System

![System diagram. The quote screen in the browser calls GET /api/catalogue when the page loads and POST /api/quote on every change. On the server, the data loader reads and checks catalogue.json, costing-data.json and rules.json at start-up. The quote API passes the job, the data and today's date to quoteJob in the engine, which calls validateJob, countDistinctSwatches, calculateComplexity, calculateBasePrice and buildQuote, and returns a summary with a quote or with issues.](docs/diagrams/system_diagram.png)

### Quote process

<img src="docs/diagrams/quote_process_diagram.png" width="540" alt="Quote process diagram. The screen sends the job and the API adds today's date. The swatches are counted and rules B1 to B8 are checked. If any entry is missing or invalid, the summary and the list of issues are returned and the screen shows them. Otherwise the complexity band, the worker and machine time for the six production steps, and the materials, fabric and time costs are worked out; a rush charge is added if the date is sooner than the standard lead time; then come the base price, the margin and price, shipping in cartons, and the total excluding VAT and price per book, which are returned and shown.">

### Wireframes

**Empty:** nothing entered yet, with a list of what the quote still needs.

![Empty wireframe: the job form with no fabric, size, cover, edge finish, books or date chosen; the quote area lists the seven entries still needed and shows the margin box at 30%.](docs/wireframes/quote_screen_empty_state.png)

**Invalid:** each problem is shown beside its field and listed in the quote area.

![Invalid wireframe: velvet 30, chenille with no colours and leather 15 make 45 swatches, over the limit of 40, and the date 18/12/2026 is too soon. The quote area lists both problems under "Fix these first" and the missing colours under "To see a quote".](docs/wireframes/quote_screen_invalid_state.png)

**Valid:** worked example 1 from the specification, with a total of £1,884.39.

![Valid wireframe: plain weave 4, chenille 6 and velvet 8 make 18 swatches, medium, standard cover, pinked, 100 books, due 15/01/2027. The quote shows medium complexity, materials £430.00, fabric £0.00, worker time £507.45, machine time £429.00, base price £1,366.45, margin 30% £409.94, price £1,776.39, price per book £17.76, shipping for 9 cartons £108.00 and a total excluding VAT of £1,884.39.](docs/wireframes/quote_screen_valid_state.png)

## Documents

The requirements, assumptions, diagrams and wireframes were drafted before development. The specification turned them into a plan for the build, and the backlog was written from the specification as the list of build tasks. During development the wireframes were updated where the design changed, and the at-scale page was written up at the end from an outline agreed at the design stage.

There are two AI logs, of different kinds. AI usage holds every prompt I gave Claude in chat, word for word, from understanding the task through to checking results and documents during the build. AI use during the build has one summary entry for each build task done with Claude Code.

- [Requirements](docs/planning/requirements.md): what the prototype does, A to E
- [Assumptions](docs/planning/assumption.md): the decisions made where the task left points open
- [System diagram](docs/diagrams/system_diagram.md): the interface, the API and engine on the server, and the data files
- [Quote process diagram](docs/diagrams/quote_process_diagram.md): how a job becomes a list of issues or a quote
- Wireframes of the screen, as HTML to open in a browser: [empty](docs/wireframes/quote_screen_empty_state.html), [invalid](docs/wireframes/quote_screen_invalid_state.html) and [valid](docs/wireframes/quote_screen_valid_state.html) states
- [Separating rules and data from the interface, at scale](docs/planning/scale.md): how the separation would work as the system grows
- [AI usage](docs/planning/AI_USAGE.md): the AI tools used, and every prompt I gave Claude in chat, word for word, grouped by topic
- [Specification](docs/SPEC.md): written from the requirements, assumptions, diagrams and wireframes, for development: scope, data files, API, engine, screen and tests
- [Backlog](docs/BACKLOG.md): written from the specification; the task list the build followed, one task at a time
- [AI use during the build](docs/ai-use.md): the development log, with a summary for each build task of what Claude Code was asked, what it produced, and my review

## Out of scope

Logging in; saving or sending quotes; a customer-facing quote; a screen for editing rules and data; lead time based on order size; overriding the complexity band; delivery outside the UK; several book designs in one job; other products. The prototype has no database and stores nothing.