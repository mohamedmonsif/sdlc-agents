---
name: review-checklist
description: Checklist for reviewing a pull request — spec match, tests, architecture, security, data, money, UI, hygiene. Used by reviewer agents and humans.
---

# Review checklist

Report blocking issues first, each with `file:line`, why it matters, and the fix.

## Spec and tests
- [ ] Implements exactly the acceptance criteria — nothing missing, nothing extra.
- [ ] Each criterion has a test that would fail without the change; tests assert behaviour.
- [ ] Unhappy paths are tested.

## Architecture
- [ ] Follows existing patterns and module boundaries; no reach into another module's internals.
- [ ] Contracts match the published API; breaking changes are called out.
- [ ] No hard-coded configuration (rates, limits, durations, URLs).

## Engineering (`engineering-standards`)
- [ ] Simplest design that meets the criteria; no speculative abstraction; no new pattern without a reason.
- [ ] Every error path handled; no swallowed errors; idempotent where retried.
- [ ] Logs and metrics for new events, without personal data; timeouts on external calls.
- [ ] No N+1 queries; lists paginated; loops and sizes bounded.
- [ ] Backward compatible (API, database, config), or the break is planned and called out.

## Security and privacy
- [ ] Permission and ownership checks on every endpoint; permission tests for every role.
- [ ] No personal data or secrets in responses that don't need them, logs or errors.

## Data
- [ ] Migrations follow `db-migrations`: named correctly, backward compatible, indexed.

## Money (if touched)
- [ ] Follows `money-handling`.

## UI (if touched)
- [ ] Follows `ui-quality`; screenshots attached.

## Hygiene
- [ ] Plan or design note updated; PR description complete; size reasonable; checks green.

Verdict: **Ready for human review** only when no blocking items remain; otherwise **Needs changes**.
