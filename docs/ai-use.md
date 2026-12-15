# AI use during the build

One entry per backlog task, appended to the end of this file by `/finish-task` once the task has passed its checks. Claude writes the first four lines of each entry. The human writes "Human review" after reading the diff and breaking the code under each new test. The planning and design prompts are kept separately in `AI_USAGE.md`.

## Format

```
## YYYY-MM-DD · <task id> <task title>
**Asked:** one sentence.
**Produced:** the files created or changed, and every decision Claude made that the task did not specify.
**Verify before trusting:** up to three things most worth checking by hand.
**Human review:**
```

## Length limits

- **Asked:** one sentence.
- **Produced:** at most six short lines. Name files by path; group files that belong together. List every decision the task did not specify, one clause each.
- **Verify before trusting:** at most three items, one line each.
- **Human review:** Claude leaves it empty. The human writes one to three sentences: what was checked, and any mistake caught, or "none found".
- A whole entry stays under 15 lines. Plain words, no tables.

---

## 2026-12-15 · S0.1 Repository and app
**Asked:** Set up the Next.js app, tooling and SPEC §3 folders so lint, typecheck, test and build pass on the empty app.
**Produced:**
- From create-next-app 16.5.1: `package.json`, `tsconfig.json` (strict), `next.config.ts`, `.gitignore`, `src/app/`, `public/`; empty SPEC §3 folders with `.gitkeep`; `git init` on `main`.
- `eslint.config.mjs` (screen import rule) with `eslint.config.test.ts` (9 cases through the ESLint CLI); `jest.config.mjs` (node by default, jsdom for `src/app/page.test.tsx` and `src/ui/**`); `jest.setup.ts` (jest-dom).
- ESLint 9 and TypeScript 5.9 rather than the newest, to meet eslint-config-next's peer ranges; jest-dom added with approval.
- `layout.tsx` prop type written out so `tsc --noEmit` passes before any build; the rule also blocks `import type` and relative paths; Playwright folders in `.gitignore`; no README or AGENTS.md.
- Outside S0.1, at the human's request: commands moved to `.claude/skills/`, `docs/ai-use.md` created, `HEAD` dropped from `/finish-task` until the first commit.
**Verify before trusting:**
- A file in `src/ui/` importing `@/engine/x` fails `npm run lint` with `no-restricted-imports`.
- Screen tests get jsdom only at `src/app/page.test.tsx` and under `src/ui/`; one placed elsewhere runs in node.
- npm marks ESLint 9 as no longer supported: decide whether that is acceptable.
**Human review:** Review the project setup, installed packages, configurations and manually checked some tests

## 2026-12-15 · S0.2 Working agreements for Claude Code
**Asked:** Put CLAUDE.md, the spec, the backlog, `docs/ai-use.md` and the two commands in place so `/next-task` moves on to S0.3 or S1.1.
**Produced:**
- No new files: CLAUDE.md, `docs/SPEC.md` and `docs/BACKLOG.md` were already in place; `.claude/skills/` and `docs/ai-use.md` arrived with S0.1 (commit c48ef6f).
- Length limits in `docs/ai-use.md` set by Claude, as nothing specified them.
- `.claude/skills/finish-task/SKILL.md`: `HEAD` put back in `git diff --stat HEAD` now that a commit exists.
- CLAUDE.md left as is: the engine import rule sits under "Gotchas", not "Always".
**Verify before trusting:**
- `/next-task` now reports S0.3.
- Every rule S0.2 lists appears in CLAUDE.md.
**Human review:** Claude setup was already done before the setup one by myself so nothing to do in this step

## 2026-12-15 · S0.3 Accounts
**Asked:** Explain the steps for the human task, check the result, then tick it at the human's request.
**Produced:**
- Steps given for a public GitHub repository and a Vercel project deploying from `main`; the human did both.
- Checked: https://sample-book-quote.vercel.app/ returns HTTP 200 with the default page; `main` matches `origin/main`.
- `docs/BACKLOG.md`: S0.3 ticked by Claude, as asked.
- Outside S0.3, at the human's request: `CLAUDE.md` gained a rule that suggested commit messages start with the task id and never mention ticking.
**Verify before trusting:**
- The Vercel project deploys from `main` (Vercel project settings, Git).
**Human review:** setup the github repo, connected it with the project and push the main branch. imported the project in vercel and deployed it

## 2026-12-15 · S1.1 Data files, schemas and loader
**Asked:** Add the three data files from SPEC §4, their Zod schemas and a loader that checks them once and holds them in memory.
**Produced:**
- `src/data/catalogue.json`, `costing-data.json`, `rules.json`: extracted by script from SPEC §4, values unchanged.
- `src/data/schemas.ts`: the three named checks, plus whole pence and percentages, no negative minutes, known handling ratings and bands; inferred types exported.
- `src/data/loader.ts`: `parseData` throws one error listing each file and field path; `data` is built when the module is first imported (agreed with the human), with no `instrumentation.ts`.
- `src/data/loader.test.ts`: 7 tests, adding one each for the three named checks and a repeated production step id; `src/data/.gitkeep` removed.
**Verify before trusting:**
- Nothing imports the loader yet, so a bad file stopping the app is unproven until S1.3.
- `bandTable` rows are checked by custom messages, not Zod's own, so the errors read plainly.
**Human review:** Read the diff and compared the three JSON files with SPEC §4. Broke the repeated-id and bandTable checks in schemas.ts and saw their tests
  fail. No mistakes found.

## 2026-12-15 · S1.2 Engine entry point and the summary
**Asked:** Add the job, data and result types, `countDistinctSwatches` and `quoteJob` returning the summary and rule B1 for a job with no fabric lines.
**Produced:**
- `src/contract/quote.ts` (request, issue, summary, quote, response) and `src/contract/catalogue.ts` (catalogue response, added now for S1.3); the quote is optional on a valid response until S3.3, as agreed.
- `src/engine/types.ts` (`Job`, `Data` as a type-only import, `CalendarDate` as "YYYY-MM-DD", as agreed); `swatches.ts` (sum in decimal.js); `rules.ts` (`ruleB1`, no-lines check only, as agreed); `quoteJob.ts`.
- `quoteJob.ts`: a one-line lint exception for the unused `today` until rule B7 in S2.1.
- Tests: `swatches.test.ts`, `quoteJob.test.ts` (adds a test that the capacity comes from the data), helper `test-jobs.ts`; `.gitkeep` removed from `engine/` and `contract/`.
**Verify before trusting:**
- The contract types match the request and response shapes in SPEC §5, field by field.
- The B1 issue's field, kind and message match the first B1 row in SPEC §6.
**Human review:** Decided before the build: quote optional until S3.3; B1 only checks for no fabric lines, with the per-line checks in S2.1; chose "YYYY-MM-DD" for today's date to avoid time-zone issues; the engine imports the data type only. Read the diff and checked the contract types against SPEC §5 and the B1 message against SPEC §6

## 2026-12-15 · S1.3 The two API routes
**Asked:** Add `GET /api/catalogue` with display fields only, and `POST /api/quote` that checks the request, takes today's date in London and calls `quoteJob`.
**Produced:**
- `src/app/api/catalogue/route.ts` calls `buildCatalogue` in new `src/engine/catalogue.ts`, which copies each display field by name; moved out of the route to keep it thin, as agreed.
- `src/app/api/quote/route.ts`; `request-schema.ts` (every field present or 400, `""` becomes null, any date text passes on to B7: all agreed and now in SPEC); `today.ts` (`londonToday`).
- Tests for the catalogue route, the quote route, the request schema and `londonToday`; `.gitkeep` removed from both API folders.
- `next.config.ts`: `agentRules: false` and `experimental.agentUpgrade: false`, as agreed, so `next dev` stops writing `AGENTS.md`.
- Checked on a scratch copy: a broken data file fails `npm run build` and gives 500 with the clear error in dev.
**Verify before trusting:**
- `curl` the live `/api/catalogue` after the push: no cost, time, rate or handling field.
- `buildCatalogue` is an engine function that SPEC §6's list does not name.
**Human review:** Decided before and during the build: decided to include every field since left out returns 400; decision to take empty-string and null as empty, with "" turned into null on the server side; added a missing message for a badly written date; field picking moved out of the route to keep it thin; AGENTS.md turned off in next.config. Added the B7 row and the empty-string rule to SPEC myself. Read the diff and checked that the catalogue response has no costs.

## 2026-12-15 · S1.4 Screen shell
**Asked:** Replace the default page with the two-column screen that loads the catalogue, sends the empty job and shows the swatch counter and the issue messages.
**Produced:**
- `src/ui/QuoteScreen.tsx` with headings "Sample book quote", "Job data" (the human's choice), "Fabrics" and "Proposed quote"; `src/app/page.tsx` renders it.
- `src/ui/api.ts` (anything but HTTP 200 is a failure) and `src/ui/emptyJob.ts`; a response arriving after the screen has gone is ignored.
- A failed API call shows "The quote could not be loaded. Refresh the page to try again.", added to SPEC §7 and §8 by the human.
- The catalogue is fetched but not kept until S2.2, as agreed.
- `src/app/layout.tsx` tab title; Next's sample images and the empty `public/` folder removed; `src/ui/.gitkeep` removed.
- `src/app/page.test.tsx`: 6 tests with the APIs mocked, using a "7 of 30" summary.
**Verify before trusting:**
- Open `npm run dev` in a browser: "0 of 40 swatches" and "Add a fabric and its colours." (Claude checked with headless Chrome).
- In development each request shows twice in the server log, because React runs start-up effects twice there only.
**Human review:** Named the left column "Job data" and asked for a clear message when the app cannot reach the API, and updated SPEC §7 and §8 for that. Decided to leave keeping the catalogue until S2.2. Added wireframes for the three screen states, agreed the changes to match them with the SPEC, and pointed to them from CLAUDE.md and SPEC §7. Checked that the page shows "0 of 40 swatches" in the browser

## 2026-12-15 · S1.5 Continuous integration
**Asked:** Add a GitHub Actions workflow that runs lint, typecheck, tests and build on every push and pull request.
**Produced:**
- `.github/workflows/ci.yml`: one job, "Lint, typecheck, test and build", on Ubuntu: checkout, Node setup with the npm cache, `npm ci`, then the four checks in order.
- Node 26 pinned and read-only permissions (`contents: read`), both agreed; `actions/checkout@v7` and `actions/setup-node@v7`, the current majors.
- Rehearsed the steps on a clean copy before the push; the first run on GitHub (commit bd23d46) passed.
- Explained Vercel's Deployment Checks, which hold a production deployment until this job passes; optional, set up in Vercel by the human.
**Verify before trusting:**
- The Actions tab shows the run for the latest push in green.
- If Deployment Checks are on, a push with a failing test does not reach the live address.
**Human review:** Chose Node 26 and read-only permissions for the workflow. Pushed the workflow and checked that the run passed in the GitHub Actions tab. Set up Vercel's Deployment Checks with the "Lint, typecheck, test and build" job, so a deployment waits for the checks to pass before it goes live.

## 2026-12-15 · S1.6 Deploy and verify
**Asked:** Check the live address after the push, as a second check alongside the human's own.
**Produced:**
- Live page rendered in headless Chrome: "0 of 40 swatches" and "Add a fabric and its colours." are shown.
- https://sample-book-quote.vercel.app/api/catalogue: HTTP 200 with the choices and margin range, and no cost, time, rate or handling field.
- The CI run for the deployed commit bd23d46 passed; the docs-only commit 9f86f8e was not yet pushed.
- `docs/BACKLOG.md`: S1.6 ticked by Claude after the human's check.
**Verify before trusting:**
- Vercel's production deployment is the latest commit on `main` once 9f86f8e is pushed.
**Human review:** Pushed to main and opened the live address, where the page shows "0 of 40 swatches". Checked /api/catalogue on the live address and it returns the choices with no costs. Claude ran the same checks as a second check. No mistakes found.

## 2026-12-15 · S2.1 Configuration rules
**Asked:** Write one function per rule B1 to B8 exactly as SPEC §6, run them all in `validateJob`, and have `quoteJob` return every issue.
**Produced:**
- `src/engine/rules.ts` (B1 to B8), `validateJob.ts` and `dates.ts`; `quoteJob.ts` returns every issue, or `valid: true` with the summary only.
- Tests: `rules.test.ts`, `validateJob.test.ts`, `dates.test.ts`; `quoteJob.test.ts`, `route.test.ts` and `test-jobs.ts` (worked example 1, today fixed at 15 Dec 2026) updated.
- Issues follow the form order, B6 before B5; B2 skips fabrics not in the catalogue and leaves them to B1.
- Dates worked out in UTC; month names from a fixed list; no leading zero on the day; day counts with decimal.js.
- A "today" that is not a real date stops the engine with an error; the route test fixes today with `jest.mock`.
- SPEC: one issue per field and a one-decimal margin row, added by the human from Claude's proposed wording.
**Verify before trusting:**
- Each message in `rules.ts` matches the SPEC §6 table word for word.
- The "Too soon" message names the right date when today is near a month or year end.
- A margin of 19.25 shows only the range message, and 32.25 only the decimal-place message.
**Human review:** Decided that a field shows only one issue and that the margin allows one decimal place, and added both to SPEC §6, §8 and §11. Moved the range row above the decimal-place row so an out-of-range margin shows the range message first. Accepted the day without a leading zero, and asked about the engine stopping on a broken "today", which is only a safety check. Claude's first mutation run left four files changed by mistake; it restored them and ran the check again

## 2026-12-15 · S2.2 Job form
**Asked:** Build the job form from SPEC §7 with React Hook Form, sending the job about 250 ms after each change and using only the latest response.
**Produced:**
- `src/ui/JobForm.tsx` (fabric lines with Add and Remove, catalogue radio groups, number of books, date, notes, Clear job); `src/ui/formValues.ts` replaces `emptyJob.ts`.
- `src/ui/QuoteScreen.tsx` keeps the catalogue, sends 250 ms after the last change, and uses only the newest request's answer.
- Tests: six in `src/ui/QuoteScreen.test.tsx` with fake timers and held replies; `src/app/page.test.tsx` opening job has one empty line.
- Empty fields sent as null and number boxes as numbers; `marginPercent` null until S3.4; book sizes show their swatch size.
- A later success clears a load error; removing the only line is allowed; light mode only (dark block removed from `globals.css`). All agreed.
- Line fields named "Fabric for line N" and "Colours for line N" under visible column headings, as in the wireframe.
**Verify before trusting:**
- Typing in a colours box sends one request after you stop, not one per key (browser Network tab).
- Removing a middle line keeps the other lines' values in the right boxes.
- "Clear job" empties every field, radios included, and the counter returns to 0 of 40.
**Human review:** Agreed that the form opens with one empty line, that empty fields are sent as null, and that removing the only line is allowed. Decided the newest request controls the quote area, so a later success clears a load error, and kept the app in light mode to match the wireframes. Checked in the browser that the counter follows the fabric lines and that "Clear job" resets the form

## 2026-12-15 · S2.3 Showing what is missing or wrong
**Asked:** Show each API message beside its field once the field is used, put fabric-list issues under the list, and group the quote area into "Fix these first:" and "To see a quote:".
**Produced:**
- `src/ui/JobForm.tsx`: messages beside fields once used, tied to the field with `aria-describedby` and `aria-invalid`, with a red border; `fabricLines` issues under the fabric list.
- `src/ui/IssueList.tsx` (new) and `src/ui/QuoteScreen.tsx`: "Fix these first:" in red above "To see a quote:"; "No issues" for a valid response until S3.4.
- Tests: seven in `src/ui/QuoteScreen.test.tsx`; the mock API can now return any answer.
- "Used" means changed or left, so tabbing past an empty field counts; agreed.
- The fabric-list message shows once any line is used or a line added or removed; a repeated message is listed once in the quote area; agreed.
- Line messages sit on the left under their line, not right-aligned as in the wireframe.
**Verify before trusting:**
- Tabbing through the empty form shows each "missing" message as you leave its field, and "Clear job" hides them all again.
- After removing a middle line, the messages stay with the right lines.
**Human review:** Decided that a field counts as used once it is changed or left, and that the fabric-list message shows once any line is used. Kept "Fix these first:" above "To see a quote:" as in the wireframe, and listed repeated messages once in the quote area. Checked the invalid state in the browser against the wireframe, with messages beside the right fields and "Clear job" hiding them again

## 2026-12-15 · S2.3 Showing what is missing or wrong (follow-up fixes)
**Asked:** Fix the form issues the human found after S2.3: a message flashing after a field is filled, messages on newly added lines, colours entered before a fabric, and removing the only line.
**Produced:**
- `src/ui/QuoteScreen.tsx` keeps the job each answer belongs to; `src/ui/JobForm.tsx` shows a field's message only while its value still matches that job.
- "Used" now means left or filled in, so a line added with "Add fabric" stays quiet; the fabric-list message keeps its own rule.
- Colours disabled until its line has a fabric; "Choose a fabric" cannot be picked again once a fabric is chosen, so a disabled box never holds a number.
- Remove hidden while there is one line, its column kept so the boxes keep their width; reverses the S2.2 decision to allow removing the only line.
- Tests: eight new in `src/ui/QuoteScreen.test.tsx`; the helpers refuse to type into or leave a disabled box, so six tests now choose a fabric first.
- Empty-state wireframe updated to match; repeated fabrics stay with the API (B2), as the human decided.
**Verify before trusting:**
- Filling an empty box and leaving it shows no message at any point.
- After "Add fabric", the new line shows no messages until one of its boxes is left or filled.
- Line 1's Colours box stays disabled until a fabric is chosen, including after "Clear job".
**Human review:** Found by hand that a message flashed after filling a field, that new lines showed errors straight away, that colours could be entered before a fabric, and that the only line could be removed. Chose to keep repeated-fabric checking in the API instead of filtering the dropdowns. Asked for Colours to stay disabled until a fabric is chosen and for Remove to be hidden on a single line, and added both to the SPEC. Checked each fix locally in the browser. No other mistakes found.

## 2026-12-15 · S2.4 Deploy and verify
**Asked:** Check the live address after the human's push, as a second check alongside the human's own.
**Produced:**
- CI run for the deployed commit 70f611f passed; typecheck, lint, 157 tests and build pass locally.
- Live address in headless Chrome: Velvet with 45 colours shows "45 of 40 swatches" and the capacity message under the fabric list and under "Fix these first:".
- A date three days away (18 Dec 2026) shows "Too soon. The earliest possible date is 22 Dec 2026." beside the date and in the quote area.
- The S2.3 fixes are live: Colours disabled until a fabric is chosen, no Remove button on a single line.
- `docs/BACKLOG.md`: S2.4 ticked by Claude after the human's check.
**Verify before trusting:**
- Near midnight, the earliest date follows London's date, not the browser's.
**Human review:** ushed the S2.3 fixes and waited for the CI to pass before Vercel deployed. Checked on the live address that 45 swatches shows the capacity message and that a date three days away shows 22 Dec 2026 as the earliest date. Also confirmed the form fixes are live: Colours stays disabled until a fabric is chosen, and a single line has no Remove button. Claude ran the same checks as a second check.

## 2026-12-15 · S3.1 Complexity
**Asked:** Add `calculateComplexity` as in SPEC §6, returning the band and the reason, with tests for all nine table cells and the group edges.
**Produced:**
- `src/engine/complexity.ts`: `calculateComplexity(job, data)` returns `{ band, reason }`, typed as `Quote["complexity"]` so `contract/` is unchanged; `quoteJob` does not call it until S3.3.
- `src/engine/complexity.test.ts`: 15 tests covering the nine cells, the edges at 12, 13, 24 and 25, a hard fabric on the middle line, and worked example 1.
- The group is the first in `swatchGroups` with no maximum or a maximum of at least the count, so it relies on the groups being listed smallest first.
- The easy, moderate, hard order is kept in the engine rather than imported from `data/schemas.ts`, so zod stays out of the engine.
- Throws a clear error for an unknown fabric, a job with no fabrics or a missing band; validation and the loader rule all three out.
- At the human's request, ran eight more jobs against bands worked out by hand; all matched, and the scratch file was deleted.
**Verify before trusting:**
- The nine expected bands in the test match `bandTable` in `src/data/rules.json`, row by row.
- The schema does not check that `swatchGroups` is in ascending order, so reordering the groups in `rules.json` would give wrong bands without an error.
- A bouclé or leather line anywhere on the job makes the rating hard, whatever the line order.
**Human review:** Asked Claude to run the complexity calculation on more jobs and compare each band with one worked out by hand, and all eight matched. Also worked out the band for some examples myself from the band table in rules.json and got the same answers as the function.

## 2026-12-15 · S3.2 Base price
**Asked:** Add `roundPence` and `calculateBasePrice` for SPEC §6 steps 1 to 6, all in decimal.js, with tests for both worked examples, the rush edges, straight cut and setup time.
**Produced:**
- `src/engine/money.ts`: `roundPence` takes and returns a Decimal, half up, mode passed; `src/engine/basePrice.ts`: `calculateBasePrice` returns a breakdown that also carries the complexity, for S3.3 to put in the quote.
- `money.test.ts` (4 tests) and `basePrice.test.ts` (10 tests); 40994.5 gives 40995 was added because half to even also turns 40993.5 into 40994.
- Time cost is minutes × rate ÷ 60, multiplied first so an exact half penny stays exact; throws if a field it needs is null.
- Every fabric costs 0 in the data, so one test gives chenille and velvet 1001p a metre in a copy made inside the test; 840.84 rounds once to 841.
- At the human's request, ran five more jobs against values worked out by hand; all 40 values matched, and the scratch file was deleted.
**Verify before trusting:**
- Job C from the hand check (medium, custom print, pinked, 7 books, chenille 13, 7 days) gives worker cost 6286, rush 1257 and base price 15091.
- The rush charge is taken from the rounded worker cost, and fabric is rounded once on the sum over the lines, not per line.
- Only the test copy of the data shows fabric reaching the base price, since every real fabric costs 0.
**Human review:** Approve the five recommended decisions: the breakdown carries the complexity, time cost multiplies before dividing by 60, an extra rounding test tells half up apart from half to even, a test gives two fabrics a cost in a copy of the data, and a missing field throws an error. Asked Claude to run five more jobs against values worked out by hand, and all of them matched. Also worked through some examples myself from SPEC §6 and the data files and got the same results.

## 2026-12-15 · S3.3 The quote in the engine and the API
**Asked:** Add `buildQuote` for SPEC §6 steps 7 to 10 and return the full quote from `quoteJob` and `POST /api/quote` when a job has no issues.
**Produced:**
- `src/engine/buildQuote.ts` and `buildQuote.test.ts` (8 tests); `quoteJob.ts` returns the quote; `contract/quote.ts` makes `quote` required on a valid response.
- Cartons rounded up with decimal.js `ceil()`, the one rounding outside `roundPence`; SPEC line 178 (edited by the human) and CLAUDE.md line 32 (at the human's request) now say so.
- `required` and `byId` moved from `basePrice.ts` to `src/engine/lookup.ts` so both costing files share them.
- Tests beyond the task: a margin of 40, the default read from the rules data, half a penny on the price per book, and `quoteJob` using its today for the rush charge.
- `route.test.ts` checks the full SPEC §5 valid shape; the two valid mocks in `QuoteScreen.test.tsx` carry worked example 1's quote, and the screen is unchanged.
- At the human's request, ran six more jobs against quotes worked out by hand; all 48 values matched, and the scratch file was deleted.
**Verify before trusting:**
- Curl with worked example 1 (date 2027-01-15) returns a total of 188439 and the SPEC §5 body, field for field.
- Job B from the hand check (large, standard, straight cut, 20 books, leather 30, due 2026-12-25, default margin) gives a total of 52745.
- 16 large books give exactly 2 cartons, not 3.
**Human review:** Agreed to the four recommended decisions: cartons rounded up outside roundPence, worked example 1's quote in the two screen-test mocks, the shared lookup helpers, and 2027-01-15 as the curl date. Asked for the carton rounding to be written down, so edited SPEC line 178 and had Claude make the matching change to CLAUDE.md. Asked Claude to run six more jobs against quotes worked out by hand, and all of them matched. Also worked through some examples myself and got the same results.

## 2026-12-15 · S3.4 Quote panel
**Asked:** Show the quote from SPEC §7 in the quote area, with a margin box that starts at the default, stays on screen and resends the job when changed.
**Produced:**
- `src/ui/QuotePanel.tsx` (the figures, pence as pounds with `Intl.NumberFormat`, minutes shown as hours) and `src/ui/MarginField.tsx` (box, range, message); `QuoteScreen.tsx` keeps the margin and adds it to every job sent.
- Sends the number in the box (30 at the start, null when empty), so four opening-job test expectations now carry 30; Clear job resets the margin through a new `onClear` on `JobForm.tsx`.
- The margin message follows the field rules (after use, for the answered value); the band shows as "Medium"; one carton reads "1 carton".
- The box keeps one place in the quote area, so it is not rebuilt and keeps focus; its amount is an `<output>` named "Margin".
- Margin changes wait about 600 ms and form changes 250 ms, after the human found part-typed margins flashing the invalid state; SPEC line 269 edited by the human.
- Tests: 8 new in `QuoteScreen.test.tsx`, and the load-failure tests in `page.test.tsx` check the margin box; checked in headless Chrome, keyboard included.
**Verify before trusting:**
- Typing a margin slowly in the browser, the quote does not flash the invalid state and the box keeps focus.
- A margin of 60 hides the figures but keeps the box, with the message beside it and under "Fix these first:".
- Worked example 1 due 10 days away shows a rush charge of £101.49 and a total of £2,016.32.
**Human review:** Agreed to the five recommended decisions for the margin box, the hours and the wording. Checked the screen locally with worked example 1 and some other examples, and the figures matched, including £1,884.39. Noticed that the margin box seemed to send before typing was finished. Claude measured it and found the same 250 ms delay as the other fields, but a part-typed margin like 4 is below the minimum and briefly showed the invalid state. Chose a longer delay of about 600 ms for the margin box only, updated SPEC line 269, and checked the fix locally.

## 2026-12-15 · S3.5 Browser test (cut)
**Asked:** Skip the Playwright browser test for lack of time; it is first in the backlog's cut order.
**Produced:**
- Nothing built: no Playwright dependency, config or test. The box stays unticked, and the backlog line notes the cut.
- The plan before the cut: one flow in `e2e/quote.spec.ts` on its own port, with the date 30 days ahead.
- What still covers the flow: the screen tests with a mocked API, and the headless Chrome checks against the real API during S3.4.
**Verify before trusting:**
- S3.6 on the live address is now the only end-to-end check of worked example 1 with the real API.
**Human review:** Decided to cut the Playwright test because time was short, as the backlog's cut order allows. Nothing was built for it. The flow is still covered by the screen tests and by the browser checks Claude ran against the real API during S3.4.

## 2026-12-15 · S3.6 Deploy and verify
**Asked:** Check the live address after the human pushed S3.4 and the S3.5 cut, as a second check alongside the human's own.
**Produced:**
- CI passed for the pushed commit 1843b3e, and for S3.2 to S3.4 before it.
- Live `POST /api/quote` with worked example 1 returns HTTP 200 and a total of 188439.
- Live address in headless Chrome: worked example 1 shows £1,884.39; a margin of 40 gives a price of £1,913.03; due 25 Dec 2026 (10 days) shows a rush charge of £101.49 and a total of £2,016.32.
- Also live: a margin of 60 hides the figures and keeps the box with its message and focus; Tab and Arrow Up work on the margin box; Clear job resets it to 30; no page errors.
**Verify before trusting:**
- The 10-day rush check depends on today's London date: 25 Dec is 10 days away only on 15 Dec.
**Human review:** Pushed S3.4 and the S3.5 cut, and waited for CI to pass before Vercel deployed. Checked on the live address that worked example 1 shows £1,884.39, that a margin of 40 changes the price, and that a date 10 days away shows the rush charge and a total of £2,016.32. Claude ran the same checks in headless Chrome as a second check.

## 2026-12-15 · S4.1 Documents and README
**Asked:** Write the README once the human had added the planning documents and diagrams, linking every document.
**Produced:**
- `README.md`: what the app is, the live address and repo, run and test commands, folder structure, data files, a cost-change example, diagram and wireframe pictures, a task-to-document table (the human's draft), the documents with when each was written, and what is out of scope.
- Pictures, at the human's request: `docs/diagrams/*.png` drawn from the Mermaid code and `docs/wireframes/*.png` taken from the HTML wireframes.
- `docs/diagrams/*.md` given a heading and a mermaid fence so GitHub draws them; `docs/planning/requirments.md` renamed to `requirements.md`.
- `docs/BACKLOG.md`: old S4.1 and S4.2 merged; manual checks and packaging removed; `AI_USAGE.md` stays in `docs/planning/`.
- Decisions: Node.js 20.9 or later, Next.js 16's minimum; a carton rising from £12 to £15 as the example, checked in the engine on a copy of the data (total £1,911.39); a note that the worked-example tests fail after a real cost change.
**Verify before trusting:**
- The data files table against the three JSON files: it wrongly gave edge finishes a material cost until `/finish-task` caught it.
- The pictures against the Mermaid code and HTML wireframes: they are copies and must be redrawn after any change.
- The task-to-document table against the assessment's task list.
**Human review:** Added the planning documents, diagrams and AI_USAGE.md, merged the documents and README into one task, and dropped the manual checks and packaging from the backlog.
