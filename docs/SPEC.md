# Build specification: sample book quote prototype

## 1. What to build
A single-screen web app. A Pike Textiles designer enters a sample book job and sees a proposed quote that updates as they type. Rules and costing data are kept outside the interface code.

## 2. Tech stack
- Next.js (App Router), React, TypeScript in strict mode
- Tailwind CSS for styling
- React Hook Form for the form
- Zod for checking the data files and the request shape
- decimal.js for all money and time arithmetic
- Jest and React Testing Library for tests; one Playwright test if time allows
- Configure Jest with the `next/jest` helper. Engine and API tests run in the node environment; screen tests run in the jsdom environment.
- ESLint, including an import restriction rule (section 3)
- npm as the package manager
- No database, no authentication, no environment variables. Deployable to Vercel with default settings.

## 3. Structure and import rules
```
src/
  app/
    page.tsx                  the screen
    api/catalogue/route.ts    GET
    api/quote/route.ts        POST
  ui/                         screen components
  contract/                   request and response types shared by API and screen (types only)
  engine/                     rules and calculation, plain TypeScript
  data/                       the three JSON files, their Zod schemas, and the loader
```
- `engine/` imports nothing from React, Next.js, `app/`, `ui/` or the file system. It receives the job, the data and today's date as arguments.
- `app/page.tsx` and `ui/` import nothing from `engine/` or `data/`. They may import types from `contract/` and call the two APIs. Enforce this with an ESLint `no-restricted-imports` rule.
- The loader in `data/` imports the three JSON files as modules, so they are bundled with the server, and checks them once when the server starts. It does not read them from disk at run time. A file that fails its schema, or contains a repeated id, stops the server with a clear error.
- API routes are thin: read the request, take the loaded data and today's date, call the engine, return the result.

## 4. Data files
Money is in whole pence. Time is in minutes. Percentages are whole numbers. All values are estimates.

### `src/data/catalogue.json`
```json
{
  "fabrics": [
    { "id": "plain-weave", "name": "Plain weave", "handling": "easy", "costPerMetrePence": 0 },
    { "id": "linen-blend", "name": "Linen blend", "handling": "easy", "costPerMetrePence": 0 },
    { "id": "chenille", "name": "Chenille", "handling": "moderate", "costPerMetrePence": 0 },
    { "id": "velvet", "name": "Velvet", "handling": "moderate", "costPerMetrePence": 0 },
    { "id": "boucle", "name": "Bouclé", "handling": "hard", "costPerMetrePence": 0 },
    { "id": "leather", "name": "Leather", "handling": "hard", "costPerMetrePence": 0 }
  ],
  "bookSizes": [
    { "id": "small", "name": "Small", "swatchSize": "10 × 10 cm", "baseMaterialPence": 150, "fabricPerSwatchMetres": 0.01, "booksPerCarton": 16 },
    { "id": "medium", "name": "Medium", "swatchSize": "15 × 15 cm", "baseMaterialPence": 220, "fabricPerSwatchMetres": 0.02, "booksPerCarton": 12 },
    { "id": "large", "name": "Large", "swatchSize": "20 × 20 cm", "baseMaterialPence": 300, "fabricPerSwatchMetres": 0.03, "booksPerCarton": 8 }
  ],
  "coverTypes": [
    { "id": "standard", "name": "Standard", "materialPence": 120,
      "setup": { "workerMinutes": 10, "machineMinutes": 0 }, "run": { "workerMinutes": 2, "machineMinutes": 0 } },
    { "id": "custom-print", "name": "Custom print", "materialPence": 280,
      "setup": { "workerMinutes": 30, "machineMinutes": 0 }, "run": { "workerMinutes": 5, "machineMinutes": 0 } }
  ],
  "edgeFinishes": [
    { "id": "straight-cut", "name": "Straight cut",
      "setup": { "workerMinutes": 0, "machineMinutes": 0 }, "run": { "workerMinutes": 0, "machineMinutes": 0 } },
    { "id": "pinked", "name": "Pinked",
      "setup": { "workerMinutes": 10, "machineMinutes": 10 }, "run": { "workerMinutes": 0.1, "machineMinutes": 0.2 } },
    { "id": "overlocked", "name": "Overlocked",
      "setup": { "workerMinutes": 15, "machineMinutes": 15 }, "run": { "workerMinutes": 0.5, "machineMinutes": 0.5 } }
  ]
}
```

### `src/data/costing-data.json`
```json
{
  "rates": { "workerPencePerHour": 1800, "machinePencePerHour": 3000 },
  "labelPencePerSwatch": 5,
  "cartonPence": 1200,
  "productionSteps": [
    { "id": "cutting", "name": "Cutting swatches", "per": "swatch", "timeFrom": "step",
      "setup": { "workerMinutes": 20, "machineMinutes": 20 }, "run": { "workerMinutes": 0.2, "machineMinutes": 0.2 } },
    { "id": "edge-finishing", "name": "Edge finishing", "per": "swatch", "timeFrom": "edgeFinish" },
    { "id": "labelling", "name": "Labelling", "per": "swatch", "timeFrom": "step",
      "setup": { "workerMinutes": 10, "machineMinutes": 0 }, "run": { "workerMinutes": 0.15, "machineMinutes": 0 } },
    { "id": "assembling", "name": "Assembling and binding", "per": "book", "timeFrom": "step",
      "setup": { "workerMinutes": 15, "machineMinutes": 0 }, "run": { "workerMinutes": 3, "machineMinutes": 0 } },
    { "id": "cover-making", "name": "Making the cover", "per": "book", "timeFrom": "coverType" },
    { "id": "checking-packing", "name": "Checking and packing", "per": "book", "timeFrom": "step",
      "setup": { "workerMinutes": 5, "machineMinutes": 0 }, "run": { "workerMinutes": 1, "machineMinutes": 0 } }
  ]
}
```
A step with `timeFrom` of `edgeFinish` or `coverType` takes its setup and run times from the option chosen on the job.

### `src/data/rules.json`
```json
{
  "bookCapacity": 40,
  "leadTimeDays": { "minimum": 7, "standard": 15 },
  "rushPercentOfWorkerCost": 20,
  "margin": { "defaultPercent": 30, "minPercent": 20, "maxPercent": 50 },
  "complexity": {
    "swatchGroups": [ { "id": "few", "max": 12 }, { "id": "some", "max": 24 }, { "id": "many", "max": null } ],
    "bandTable": {
      "few":  { "easy": "low",    "moderate": "low",    "hard": "medium" },
      "some": { "easy": "low",    "moderate": "medium", "hard": "high" },
      "many": { "easy": "medium", "moderate": "high",   "hard": "high" }
    },
    "runTimeIncreasePercent": { "low": 0, "medium": 15, "high": 30 }
  }
}
```

## 5. API

### `GET /api/catalogue`
Returns only what the screen displays. It must not include any cost, time, rate or handling rating.
```json
{
  "fabrics": [ { "id": "velvet", "name": "Velvet" } ],
  "bookSizes": [ { "id": "medium", "name": "Medium", "swatchSize": "15 × 15 cm" } ],
  "coverTypes": [ { "id": "standard", "name": "Standard" } ],
  "edgeFinishes": [ { "id": "pinked", "name": "Pinked" } ],
  "margin": { "defaultPercent": 30, "minPercent": 20, "maxPercent": 50 },
  "minimumLeadDays": 7
}
```

### `POST /api/quote`
Request. Any field may be null, because the screen sends the job on every change.
```json
{
  "fabricLines": [ { "fabricId": "velvet", "colours": 8 } ],
  "bookSizeId": "medium",
  "coverTypeId": "standard",
  "edgeFinishId": "pinked",
  "numberOfBooks": 100,
  "dateRequired": "2027-01-15",
  "notes": "",
  "marginPercent": null
}
```
- A null `marginPercent` means the default margin.
- `notes` is accepted and ignored.
- Today's date is taken on the server as a calendar date in the Europe/London time zone and passed to the engine.
- Every field must be present; a field that is left out returns HTTP 400. An empty string means nothing has been entered, the same as null; the API turns it into null before calling the engine.

Responses. Both kinds return HTTP 200 and always include `summary`.
```json
{ "valid": false,
  "summary": { "distinctSwatches": 45, "bookCapacity": 40 },
  "issues": [ { "field": "fabricLines.1.colours", "rule": "B3", "kind": "missing", "message": "Enter the number of colours." } ] }
```
```json
{ "valid": true,
  "summary": { "distinctSwatches": 18, "bookCapacity": 40 },
  "quote": {
    "complexity": { "band": "medium", "reason": "18 distinct swatches; hardest fabric rating: moderate" },
    "materials": 43000, "fabric": 0,
    "workerMinutes": 1691.5, "workerCost": 50745,
    "machineMinutes": 858, "machineCost": 42900,
    "rushCharge": 0, "basePrice": 136645,
    "marginPercent": 30, "margin": 40994, "price": 177639, "pricePerBook": 1776,
    "cartons": 9, "shipping": 10800, "total": 188439 } }
```
A body that is not JSON, or has fields of the wrong type, returns HTTP 400 with `{ "error": "..." }`.

`field` is a path in React Hook Form's format: `fabricLines.1.colours` is the colours field on the second line, `fabricLines` is the list as a whole, and `bookSizeId` is a single field.

## 6. Engine

### Functions
- One function per configuration rule, each returning zero or more issues
- `countDistinctSwatches(job)`
- `validateJob(job, data, today)`: runs every rule and collects the issues
- `calculateComplexity(job, data)`: returns the band and the reason
- `calculateBasePrice(job, data, today)`: returns the cost breakdown
- `buildQuote(job, breakdown, data)`: adds margin and shipping
- `quoteJob(job, data, today)`: the single entry point. Always returns the summary; returns issues if there are any, otherwise the quote.
- `roundPence(value)`: the only place an amount of money is rounded. The one other rounding is the number of cartons in step 9, which is rounded up to a whole carton.

### Distinct swatches
The sum of `colours` over all fabric lines. A line whose colours value is missing or not a whole number of at least 1 counts as zero.

### Configuration rules
`kind` is `missing` when nothing has been entered and `invalid` when the entry is wrong.
Each field gets at most one issue. When more than one check fails on the same field, only the first matching row in this table applies.

| Rule | Check | Field | Kind and message |
|---|---|---|---|
| B1 | No fabric lines | `fabricLines` | missing: "Add a fabric and its colours." |
| B1 | A line has no fabric | `fabricLines.N.fabricId` | missing: "Choose a fabric." |
| B1 | A fabric id is not in the catalogue | `fabricLines.N.fabricId` | invalid: "Choose a fabric from the list." |
| B2 | A fabric repeats an earlier line | `fabricLines.N.fabricId` (the later line) | invalid: "This fabric is already on the job. Change its number of colours instead." |
| B3 | Colours is empty | `fabricLines.N.colours` | missing: "Enter the number of colours." |
| B3 | Colours is not a whole number of at least 1 | `fabricLines.N.colours` | invalid: "The number of colours must be a whole number of at least 1." |
| B4 | Distinct swatches is more than the book capacity | `fabricLines` | invalid: "A book can hold at most {capacity} distinct swatches. This one has {count}." |
| B5 | Number of books is empty | `numberOfBooks` | missing: "Enter the number of books." |
| B5 | Number of books is not a whole number of at least 1 | `numberOfBooks` | invalid: "The number of books must be a whole number of at least 1." |
| B6 | Book size, cover type or edge finish is empty | `bookSizeId`, `coverTypeId`, `edgeFinishId` | missing: "Choose a book size." / "Choose a cover type." / "Choose an edge finish." |
| B6 | One of those ids is not in the catalogue | the same field | invalid: "Choose an option from the list." |
| B7 | Date required is empty | `dateRequired` | missing: "Enter the date required." |
| B7 | Date required is not a real date in the form YYYY-MM-DD | `dateRequired` | invalid: "Enter a valid date." |
| B7 | Date required is fewer than the minimum lead days after today | `dateRequired` | invalid: "Too soon. The earliest possible date is {date}." with the date as, for example, 22 Dec 2026 |
| B8 | Margin is outside the allowed range | `marginPercent` | invalid: "The margin must be between {min}% and {max}%." |
| B8 | Margin has more than one decimal place | `marginPercent` | invalid: "The margin can have at most one decimal place." |

Days are whole calendar days between today and the date required.

### Complexity
1. Find the swatch group for the number of distinct swatches.
2. Find the hardest handling rating among the fabrics on the job (hard above moderate above easy).
3. Look up the band in `bandTable`.
4. The reason text is "{count} distinct swatches; hardest fabric rating: {rating}".

### Calculation
Use decimal.js for every step. Build decimal values directly from the job and data values; do no arithmetic with native numbers first. `roundPence` rounds to a whole penny with half a penny rounded up, and the rounding mode is passed explicitly.

Let S be the distinct swatches per book, N the number of books, and P = S × N the swatch pieces. Let m = 1 + (run time increase percent for the band ÷ 100).

1. **Materials** = N × base material for the size + N × cover material + P × label cost.
2. **Fabric** = roundPence of the sum, over the fabric lines, of colours × N × fabric per swatch for the size × the fabric's cost per metre.
3. **Time.** For each production step, units = P for a per-swatch step and N for a per-book step.
   - worker minutes = setup worker minutes + run worker minutes × units × m
   - machine minutes = setup machine minutes + run machine minutes × units × m
   - Setup time is not multiplied by m. Total the worker minutes and the machine minutes over the six steps without rounding.
4. **Worker cost** = roundPence(worker minutes ÷ 60 × worker rate). **Machine cost** = roundPence(machine minutes ÷ 60 × machine rate).
5. **Rush charge.** If minimum lead days ≤ days until the date required < standard lead days, rush charge = roundPence(worker cost × rush percent ÷ 100). Otherwise zero.
6. **Base price** = materials + fabric + worker cost + machine cost + rush charge.
7. **Margin** = roundPence(base price × margin percent ÷ 100). **Price** = base price + margin.
8. **Price per book** = roundPence(price ÷ N).
9. **Cartons** = N ÷ books per carton for the size, rounded up. **Shipping** = cartons × carton cost.
10. **Total** = price + shipping. It excludes VAT.

Every amount after step 4 is calculated from the rounded amounts before it.

### Worked examples (use as tests)
Example 1: plain weave 4, chenille 6, velvet 8; medium; standard cover; pinked; 100 books; date 15 or more days away; default margin.

| Value | Expected |
|---|---|
| Distinct swatches, band | 18, medium |
| Materials | 43000 |
| Fabric | 0 |
| Worker minutes, worker cost | 1691.5, 50745 |
| Machine minutes, machine cost | 858, 42900 |
| Rush charge | 0 |
| Base price | 136645 |
| Margin (exactly 40993.5 before rounding) | 40994 |
| Price | 177639 |
| Price per book | 1776 |
| Cartons, shipping | 9, 10800 |
| Total | 188439 |

Example 2: the same job with the date 10 days away. Rush charge 10149, base price 146794, margin 44038, price 190832, price per book 1908, shipping 10800, total 201632.

## 7. The screen
Two columns: the job form on the left, the proposed quote on the right.
The layout follows the wireframes in `docs/wireframes/` (empty, invalid and valid states). Where a wireframe and this specification disagree, this specification wins.

**Form, top to bottom**
- Fabrics: a list of lines, each with a fabric dropdown, a colours number box and a remove button. An "Add fabric" button. A counter "{count} of {capacity} swatches" from the response summary. The form opens with one empty line.
- Book size, cover and edge finish: radio groups built from the catalogue. Nothing is selected in advance.
- Number of books (number box) and date required (date box).
- Notes (text area).
- "Clear job" button, which resets the form to its opening state.
- A line's colours box is disabled until a fabric is chosen on that line; a chosen fabric can be changed but not set back to none. The remove button is hidden while there is only one line.

**Behaviour**
- On load, fetch the catalogue, then send the empty job to the quote API.
- Send the job to the quote API after every change, with a short delay of about 250 ms so typing does not send a request per keystroke, and about 600 ms after a change to the margin box, where a part-typed margin is usually below the minimum. Use only the response to the most recent request and discard older ones.
- The screen does no rule checking and no price arithmetic. Everything shown comes from the two APIs. Amounts arrive in pence and are formatted as pounds with `Intl.NumberFormat` for en-GB.
- A field shows its error message beside it only after the designer has used that field. An error for `fabricLines` shows under the fabric list.
- When the response is not valid, the quote area shows no figures. It lists the issue messages: "To see a quote:" above missing items and "Fix these first:" above invalid ones.
- When the response is valid, the quote area shows: the complexity band and reason; materials; fabric; worker time with hours to one decimal place; machine time with hours; the rush charge only when it is not zero; base price; the margin with a number box and the allowed range; price; price per book; shipping with the number of cartons; and "Total excluding VAT".
- The margin box starts at the default from the catalogue. Changing it resends the job.
- Every field has a visible label and works with the keyboard alone.
- The margin box stays on screen in the quote area at all times, with its error message beside it. An invalid margin hides the figures but not the box.
- If the catalogue or the quote API cannot be reached, or answers with anything but HTTP 200, the quote area shows "The quote could not be loaded. Refresh the page to try again." in place of the quote or the issues. If the catalogue fails, the job is not sent.

## 8. Tests
**Engine**
- Each rule: a passing case and a failing case, with the edges: 40 and 41 swatches; 6, 7, 14 and 15 days; margins of 19, 20, 50 and 51; 32.5 passes and 32.25 fails.
- A repeated fabric, a missing colours value on the second of three lines (path `fabricLines.1.colours`), and unknown ids.
- Complexity: all nine cells of the table, and the group edges at 12, 13, 24 and 25.
- Both worked examples, with every value in the tables above.
- Rounding: base price 136645 at 30% gives a margin of 40994.
- Cartons: 12 medium books give 1 carton and 13 give 2.
- Straight cut adds no edge finishing time and no setup.
- Setup time is unchanged by the complexity band.
- The loader rejects a file with a repeated id or a missing field.

**API**
- The catalogue response contains no cost, time, rate or handling fields.
- The quote route returns the valid and invalid shapes, always with the summary, and 400 for a malformed body.

**Screen** (API calls mocked)
- The opening state shows the list of what is missing and no error messages.
- A valid response shows "Total excluding VAT" with £1,884.39.
- An error appears beside a field only after the field has been used.
- Changing the margin sends a new request.
- "Clear job" returns the form to its opening state.
- A failed API call shows "The quote could not be loaded. Refresh the page to try again."

## 9. Scripts and README
- `npm run dev`, `npm run build`, `npm start`, `npm test`, `npm run lint`, `npm run typecheck`
- `npm run typecheck` checks the types without building anything (`tsc --noEmit`).
- The README gives the one command to start the app locally (`npm install && npm run dev`), how to run the tests, the folder structure, and where the rules and costing data live.

## 10. Out of scope
Logging in; saving or sending quotes; a customer-facing quote; a screen for editing rules and data; lead time based on order size; overriding the complexity band; delivery outside the UK; several book designs in one job; other products.

## 11. Requirements

### A. Entering the job
| ID | Requirement |
|---|---|
| A1 | The designer can add one or more fabric lines, each with a fabric type chosen from the catalogue and a number of colours. |
| A2 | The designer can change or remove a fabric line. |
| A3 | The system shows the total number of distinct swatches in a book, next to the book capacity, as the lines are entered. |
| A4 | The designer can choose the book size: small, medium or large. |
| A5 | The designer can choose the cover type: standard or custom print. |
| A6 | The designer can choose one edge finish for all swatches: straight cut, pinked or overlocked. |
| A7 | The designer can enter the number of sample books. Every book in the order is an identical copy containing all the swatches listed. |
| A8 | The designer can enter the date required. |
| A9 | The designer can add free-text notes, which do not change the price. |
| A10 | The designer can clear the job and start a new one. |

### B. Configuration rules
| ID | Requirement |
|---|---|
| B1 | A job must have at least one fabric line. |
| B2 | A fabric type can appear on only one line of a job. |
| B3 | The number of colours on a line must be a whole number of at least 1. |
| B4 | The total number of distinct swatches in a book must not be more than the book capacity. |
| B5 | The number of sample books must be a whole number of at least 1. |
| B6 | The designer must choose a book size, a cover type and an edge finish. None is selected in advance. |
| B7 | The date required must be at least the minimum lead time from today. If it is sooner, the system shows the earliest possible date. |
| B8 | The margin can only be set within the allowed range, to at most one decimal place. |
| B9 | While any entry is missing or invalid, the system shows no quote. |
| B10 | An invalid entry shows a message beside its field saying what is wrong and what is allowed. |
| B11 | In place of the quote, the system lists what is still missing or invalid. |
| B12 | A field shows an error only after the designer has used it, so a new, empty form shows no errors. |

### C. Costing
| ID | Requirement |
|---|---|
| C1 | The system calculates the cost of a job in three parts: materials, worker time and machine time. |
| C2 | Material cost is the cost of the book components: the book's base materials for its size, the cover for its type, and one label for every swatch. |
| C3 | Fabric cost is the fabric needed multiplied by the fabric's cost per metre, which is zero for customer-supplied fabric. |
| C4 | Time is calculated for six production steps. Each step has a setup time counted once per job and a run time counted per swatch or per book. |
| C5 | The run time for edge finishing depends on the edge finish chosen, and the run time for making the cover depends on the cover type. |
| C6 | Time is turned into cost using one hourly rate for a worker and one for a machine. |
| C7 | The system works out a complexity band (low, medium or high) from the number of distinct swatches in a book and the hardest fabric on the job. |
| C8 | The complexity band increases the run time of every step by the percentage set for that band. Setup time is not changed. |
| C9 | When the date required falls between the minimum and the standard lead time, the system adds a rush charge, as a percentage of the worker time cost. |
| C10 | The base price is the total of materials, worker time cost, machine time cost and any rush charge. |
| C11 | Amounts are shown in pounds and pence. Each amount shown on the quote is rounded to the nearest penny when it is calculated, with half a penny rounded up, and later amounts are calculated from the rounded amounts, so the lines always add up to the totals. Steps that are not shown are not rounded. |

### D. The quote
| ID | Requirement |
|---|---|
| D1 | The system adds a margin to the base price to give the price. The margin is a percentage of the base price and starts at the default value. |
| D2 | The designer can change the margin, and the quote updates. |
| D3 | The system calculates shipping in cartons: the number of books divided by the carton capacity for the book size, rounded up to whole cartons, multiplied by the rate per carton. |
| D4 | Shipping is added after the margin, at cost. |
| D5 | The total is the price plus shipping, shown excluding VAT. |
| D6 | The quote shows the price per book, which is the price before shipping divided by the number of books. |
| D7 | The job stays visible beside the quote while the quote is shown, so the designer can see what was priced. |
| D8 | The quote shows the complexity band and the reason for it. |
| D9 | The quote shows the cost breakdown: materials, worker time, machine time and any rush charge, adding up to the base price. |
| D10 | The quote updates as the designer changes the job, without pressing a button. |

### E. Non-functional requirements
| ID | Requirement |
|---|---|
| E1 | Configuration rules, costing rules and costing data are held outside the interface code. Changing a limit, a rate or a cost does not require changing the screens. |
| E2 | The choices offered to the designer (fabrics, book sizes, cover types, edge finishes) come from the data. |
| E3 | Every configuration rule and costing rule is covered by automated tests, and the screen has automated tests for entering a job and seeing a quote. |
| E4 | The app runs in a current desktop web browser with nothing to install. |
| E5 | The quote updates immediately after any change is made. |
| E6 | Basic accessibility: every field has a visible label and can be used with the keyboard alone. |
| E7 | The app can be started on a developer's machine with one documented command, and is deployed at a public web address. |
| E8 | The prototype stores no job data and no personal data. |