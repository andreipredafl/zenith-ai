# Pipeline debug notes

A pull request run failed with three errors. The first and the third are separate causes.
The second is a consequence of the first

1. `npm run db:migrate` failed with `password authentication failed for user "ci"`. The
   credentials in `DATABASE_URL` were not the ones the Postgres service was started with
2. `npm run test:integration` failed with `relation "cancellation_offers" does not exist`.
   The migrations create that table and they never ran
3. `npm run typecheck` failed because a `string | undefined` value was passed where a
   `string` is required. A bug in the code, unrelated to the database

The credentials have to be fixed first. Changing the test or creating the table by hand
does not help, because the migrations still cannot connect. Once they run, the second
error is gone. The type error is fixed separately, by checking the value before the call

The corrected workflow is `.github/workflows/ci.yml`:

```yaml
    env:
      DATABASE_URL: postgres://postgres:postgres@localhost:5432/zenith
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: zenith
    steps:
      - run: npm run typecheck
      - run: npm run db:migrate
      - run: npm run db:seed
      - run: npm run test:e2e
```

`DATABASE_URL` is set once for the job, with the same user and password as the service.
The type check runs first because it needs no database. A failed step stops the run, so
a broken migration no longer shows up as a missing table in the tests. Here the
end-to-end test is the one that needs the migrated database
