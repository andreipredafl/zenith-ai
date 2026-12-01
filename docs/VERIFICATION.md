# Verification

The part where I relied most on coding agents was the cancellation flow in part 2, the
API and the React UI

The agent helped me with the implementation plan and the alternatives, then with the
endpoints, the queries, the reducer, the screens and the tests. I reviewed the decisions
and changed what did not fit the requirements or was harder to maintain than it had to be

One thing I rejected was Row Level Security for tenant scoping. It worked on a test
database, but it was too much setup and complexity for this task, so I kept the checks in
the application code. A review also flagged the reducer: loading and error were two
separate booleans, and that can end up in states that contradict each other. I replaced
them with one request status

Before committing I checked each bug fix with a before and after that I can run again.
For the fixes and for the optimistic accept I wrote the tests first and saw them fail,
and only then verified the changes. The API I tested on a throwaway database. A review
pass there caught three bugs, and one of them let an offer be accepted after its
subscription had been canceled

For the optimistic flow I used a real browser, with the API mocked and the request held
open on purpose, so I could see the UI update right away, then the rollback when the
request fails, and the retry. There is also a Playwright test for the whole cancellation
flow
