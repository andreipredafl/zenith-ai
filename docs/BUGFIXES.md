# Orders route bug fixes

Problems found in `GET /v1/orders` and the code around it, and how each was fixed

1. The query was not awaited, so the endpoint always returned `{"orders":{}}`. It
   now awaits the query and returns the rows
2. The query did not filter by merchant, and every merchant got everyone's orders.
   It now filters by the authenticated merchant's id from `req.auth`
3. `status` was concatenated into the SQL string, which allowed SQL injection: a
   caller could read any table in the database. The query is parameterised, so the
   value can never run as SQL
4. `status` was not validated. A missing or misspelled value returned an empty list,
   as if there were no orders. It must be `pending`, `paid` or `refunded`, and
   anything else gets a `400`
5. A failed query returned an HTML page with a stack trace. One error handler now
   logs the error and returns a JSON `500` with no details
6. The list had no limit and no order, so one request could return every order a
   merchant has. It is sorted by `id` and capped at 100 rows. Pagination comes next
7. A database restart crashed the API, because the connection pool had no `error`
   listener. With the listener in place the error is logged and the pool reconnects
   on the next query
8. A merchant id that is not a UUID caused a `500`. The auth middleware now rejects
   it with a `401`
9. Unknown routes returned an HTML page, and every response had an `X-Powered-By`
   header. Unknown routes return a JSON `404`, and the header is turned off
