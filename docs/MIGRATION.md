# Live migration: subscription status

`subscriptions` is in use, so the change ships in four steps. Each one is deployed on
its own and the app keeps working in between

1. Expand, `0003_add_cancellation_tables.sql`. Adds the cancellation tables and three
   nullable columns on `subscriptions`: `status`, `paused_until`, `discount_percent`.
   Nothing existing changes, so the running code is not affected
2. Backfill, `0004_backfill_subscription_status.sql`. Sets `status` on existing rows
   from `canceled_at`. It only touches rows where `status` is empty, so it is safe to
   run again
3. Switch, the cancellation endpoints. The app starts reading and writing `status`
4. Contract, `0005_require_subscription_status.sql`. Fills any row that still has no
   `status`, then makes the column required with a default of `active`. Older code
   that does not know the column can still insert rows

On a large table two steps would change. The backfill would run in batches instead of
one `UPDATE`. The `NOT NULL` would go in through a check constraint added as
`NOT VALID` and validated separately, so the table is never locked for a full scan
