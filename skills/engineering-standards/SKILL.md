---
name: engineering-standards
description: The engineering bar every change must meet — simplicity, correctness, error handling, observability, performance, compatibility and maintainability. Used by developers while building and by reviewers while judging. Project rules in CLAUDE.md win.
---

# Engineering standards

## Design
- **Simplest thing that meets the acceptance criteria.** No speculative abstraction, options or layers
  "for later" (YAGNI). Three similar lines beat a premature helper.
- Follow the existing architecture and the closest existing code. A new pattern, library or data store
  needs a reason in the PR (and an ADR if the project keeps them).
- One responsibility per unit; small functions; names say intent; no boolean flag parameters that switch behaviour.
- Pure business rules, side effects at the edges (I/O, clock, randomness injected).

## Correctness
- Validate input at the boundary; trust nothing from clients or other services.
- Handle every error path explicitly: no empty catch, no swallowed errors, no catch-all that hides the cause.
  Errors returned to users are stable codes plus a safe message; details go to logs.
- Idempotent handlers for retries, webhooks, queues and scheduled jobs. Transactions around multi-step writes.
- Think about concurrency for every "only one may…" rule (unique constraints, optimistic locking).
- Time: store UTC, convert at display; inject the clock.

## Operability
- Log events that matter (state changes, external calls, failures) with context ids, never personal data or secrets.
- Metrics for new business events and external calls; timeouts and retries with backoff on every external call.
- Feature flag anything risky to switch on gradually; know how to roll back.

## Performance
- No N+1 queries; paginate every list; index what you filter and sort on.
- Bound everything: sizes, loops, retries, fan-out, queue concurrency, cloud spend.
- Cache only with a clear invalidation rule.

## Compatibility
- APIs: additive changes; breaking changes need a version or a migration plan.
- Database: expand → migrate → contract (`db-migrations`).
- Config: new settings have safe defaults.

## Maintainability
- A new teammate understands the change in five minutes from the code, tests and PR.
- Comments explain *why*, not *what*. No dead code, commented-out code, debug output or stray TODOs
  (a TODO needs an issue number).
- Formatter and linter clean; let tools fix style before review.
