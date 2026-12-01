# Technical questions

## Q1. React rendering

The input and the list live in the same component, so when you type the whole component
re-renders, list included. I would move the input into its own component, wrap the list
in `React.memo`, or pass the list as `children`

## Q2. TypeScript

`any` tells TS not to check, so data from outside comes in unvalidated. I use
`unknown` instead, check the value, and then give it a precise type

## Q3. Indexing

I would add an index on `(merchant_id, status)`, plus `id` at the end for the route's
`ORDER BY id`. `merchant_id` goes first because every query filters on it. To confirm it
I run `EXPLAIN ANALYZE` and the plan has to name the index. I measured it on 500k orders:
6 ms before, 0.28 ms after

## Q4. N+1

This is N+1: one query for the list, then one more for every row. I fix it with a `JOIN`
when the data is in the same database. If it lives in another service, I use one query
with all the ids

## Q5. Auth and tenancy

I would use a short-lived JWT over a session: a signed token that carries the merchant,
and it fits Supabase. The tenant comes only from the token, on the server. The last
barrier is the database, with Row Level Security

## Q6. Idempotency

The same request can arrive twice and the discount would be applied twice. I store a
unique key in the database, the attempt id or the webhook id, and the second time I
return the result already stored
