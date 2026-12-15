# Sample book quote prototype

A single-screen prototype: a Pike Textiles designer enters a sample book job and sees a proposed quote that updates as they type. Rules and costing data are kept outside the interface code. Every cost, time and limit is an estimate.

## Scope

- `docs/SPEC.md` fixes the scope and `docs/BACKLOG.md` is the task list. Do not read them at session start. Read the sections a task names when you start or check that task; `/next-task` and `/finish-task` do this.
- Build only what the current task and the spec describe. If something outside the spec seems needed (a field, endpoint, screen, dependency or config change), stop and ask.
- Stages 1 and 2 are partial on purpose. Where a task says something arrives in a later task, that gap from the spec is expected.
- Add only the dependencies the task or SPEC §2 names. Ask before any other.
- `docs/wireframes/` holds the screen in its empty, invalid and valid states. Read them when starting a screen task and follow their layout; where a wireframe and SPEC disagree, SPEC wins. Ask before changing a wireframe.

## Commands

- `npm run dev`, `npm run build`, `npm start`, `npm test`, `npm run lint`, `npm run typecheck`.
- One test file: `npm test -- <path>`.

## Gotchas

- The installed versions of Next.js, React, Tailwind CSS and Jest may be newer than your training data. Check the installed package's types or docs before relying on memory, and say when you are unsure.
- `src/engine/` is plain TypeScript. It imports nothing from React, Next.js, `app/`, `ui/` or the file system, and it never reads the clock: the job, the data and today's date are passed in.
- `src/app/page.tsx` and `src/ui/` import nothing from `engine/` or `data/`. They use types from `contract/` and call the two APIs. An ESLint rule enforces this; do not disable it.
- The loader in `src/data/` imports the three JSON files as modules. Do not read them from disk at run time.
- Today's date is taken in the quote API route, as a calendar date in Europe/London.
- Jest: engine and API tests run in the node environment, screen tests in jsdom. API routes are tested by calling the route handler with a request.
- No database, no environment variables, and nothing is stored.

## Always

- The screen does no rule checking and no price arithmetic. Everything it shows comes from the two APIs.
- `GET /api/catalogue` returns display fields only: never a cost, time, rate or handling rating.
- Money is whole pence. All arithmetic uses decimal.js, built directly from the job and data values. Money is rounded only in `roundPence`, half up, with the mode passed explicitly; the only other rounding is the carton count, rounded up (SPEC §6 step 9).
- Rule messages, field paths and kinds match the table in SPEC §6 exactly.
- Every change comes with its tests; SPEC §8 lists them. Find elements by role and label. A test must fail when the behaviour it names is removed.
- A screen change is also checked in a real browser against `npm run dev` before the task is finished: tests alone have missed problems a person sees.
- `/finish-task` appends its entry to `docs/ai-use.md` in the format at the top of that file, keeps it short, and leaves "Human review" for the human.
- The human commits and pushes. `docs/SPEC.md` and the values in the three data files are read-only to you: if one looks wrong, say so and wait.
- A suggested commit message is short, starts with the task id, and says what changed in the app or docs. It never mentions ticking a box or a task.