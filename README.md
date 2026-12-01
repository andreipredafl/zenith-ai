# Zenith AI

Subscription cancellation flow for a multi-tenant commerce platform: an Express and
TypeScript API on Postgres, with a React UI

I tried to do as much as possible for this challenge. It was a lot of work to finish

It was interesting to work on, because this year I implemented the same type of
cancellation flow for a SaaS client product, so it was interesting to start again. What
is important in this type of feature is collecting analytics and user behaviour, so you
can run custom A/B tests or adapt the flow to that specific behaviour

I implemented the code for the entire requirement, respected best practices, used AI for
code generation and reviewed everything. I tried to keep the whole solution simple,
concise and clean. We know AI loves to overcomplicate things and write unnecessary code

The bugs were interesting and I enjoyed fixing them, and I tried to do part 2 clean. For
sure not everything is finished, as you can see at the end of this file

## Run it

Needs Docker. Built and tested on Node 26

```bash
cp .env.example .env
npm install
npm install --prefix web
npm run db:up
npm run db:migrate
npm run db:seed
npm run dev                # API on http://localhost:3000
npm run dev --prefix web   # UI on http://localhost:5173
```

Tests

```bash
npm test
npm test --prefix web
npx playwright install chromium
npm run test:e2e
```

## What is where

- Part 1: the fixed route in `src/routes/orders.ts`, the bugs in `docs/BUGFIXES.md`
- Part 2: migrations in `db/migrations` with the live migration steps in
  `docs/MIGRATION.md`, the API in `src/routes` and `src/data`, the React flow in `web/src`
- Part 3: `docs/PIPELINE.md` and the workflow in `.github/workflows/ci.yml`
- Part 4: unit tests next to the code and one Playwright test in `e2e`
- Technical questions: answers in `docs/QUESTIONS.md`

## Key decisions

1. A normal Postgres instead of Supabase. I skipped Supabase intentionally. From my
   experience it creates problems during integration and takes time to set up properly,
   so I used one plain Postgres container, locally and in CI. The cost is that nothing
   specific to Supabase is exercised here. In production the database would be Supabase
   Postgres. The migrations are plain SQL, but I did not run them against a Supabase
   project
2. Tenant scoping in code. The merchant and the subscriber come only from `req.auth`,
   never from the body or the URL, and every query filters on both. It is simple and you
   can read it in each query, but it depends on every new query being written the same
   way. For production on Supabase the next step is Row Level Security as a second layer
3. Accepting an offer is idempotent without a key. A cancellation attempt has a single
   outcome. Repeating the same accept returns the stored result and a different choice
   gets a `409`. There is no key to store or send, but the guarantee is per attempt and
   not per request. Every start creates a new attempt and abandoned attempts stay without
   an outcome. That is by design, it is the simplest approach
4. The UI state is one reducer. The optimistic accept is its own step, which keeps the
   previous state, so the rollback is a transition with a test. `useOptimistic` from
   React 19 does this with less code, but then the rollback is not in the reducer

## Mocks and assumptions

- Auth is a mock. The merchant and the subscriber come from the `x-merchant-id` and
  `x-subscriber-id` headers, and the Vite dev server adds them for one seeded subscriber.
  Next would be a signed token verified in the middleware
- Only `orders` was specified. The other tables and the order statuses `pending`, `paid`
  and `refunded` are my assumptions
- The orders list is capped at 100 rows, with no pagination yet
- The UI shows the first subscription of the subscriber
- LCP is measured in the page but only logged to the console. Next would be sending it
  to analytics
- After an offer is accepted, the result screen shows the subscription computed in the
  browser. A pause shows "Paused" without the end date until the page reloads it
- The end-to-end test runs on the dev database and resets the seeded subscriber first

## How I used AI

I tried to delegate as much of the code execution as possible to agents: a main
orchestrator, with agents that propose a planned solution, write parts of the code,
services and UI elements, and agents that review in the browser, review the code for
best practices and describe better alternatives

- Proposals I rejected as overcomplicated: Row Level Security, a type guard helper for
  the order status, a 200 line bug report
- A review pass found three API bugs the first version missed. One of them: an offer
  could still be accepted on a subscription that was already canceled. Each fix has a
  test or a before and after I could run myself
- How it was checked: unit tests written first, a throwaway database for the API checks,
  the flow driven in a real browser, and the Playwright test

## For a production environment

I would use a proper ORM library like Prisma or TypeORM and keep a cleaner migration
history, move more of the code into services and reusable parts, and have better AI
support files: special patterns for the AI to respect and things to avoid

## Not finished

- `SECURITY.md`, `PERF.md` and `ON-CALL.md`
- `VERIFICATION.md`. The short version is the AI section above
- The backup and rollback plan
