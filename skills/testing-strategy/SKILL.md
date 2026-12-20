---
name: testing-strategy
description: How to test a story — map acceptance criteria to tests, choose test levels, keep tests deterministic, cover permissions and unhappy paths. Use before writing code and when judging test quality.
---

# Testing strategy

## Start from acceptance criteria
Each criterion gets at least one test whose name says what it proves
(`order_expiresAfter8Hours_withoutDecision`). Record the mapping in the plan or design note.

## Levels (use the project's tools)
| Level | Use for |
| --- | --- |
| Unit | Business rules, state machines, calculations, parsers |
| Integration (real DB via containers) | Repositories, migrations, queues, event consumers |
| Contract | API responses match the published schema |
| Permission | Every endpoint × every role, allowed and denied |
| End-to-end | User-visible acceptance criteria |
| Mutation | Money, permissions and other critical logic |

## Rules
- **Proven red:** run each new test once before the implementation and confirm it fails for the right reason.
- **Mostly unit tests**, fewer integration, a handful of end-to-end; fast tests run on every change.
- Builders or fixtures for test data, not copy-pasted setup; one behaviour per test; Arrange-Act-Assert.
- No flaky tests: fix the cause (time, order, shared state); never retry or quarantine to get green.
- Deterministic: inject the clock, seed data, never `sleep`; poll with a timeout for async work.
- Test the unhappy paths: invalid input, expiry, duplicates, concurrency, missing permissions.
- Concurrency tests for every "only one may…" rule.
- Use realistic data, including non-English text and number formats the product supports.
- Assert behaviour, not just "no exception". Coverage alone is not proof.
- Never delete, skip or loosen a failing test to get green. If a test is wrong, explain why in the PR.

## Quiet runs (saves tokens, loses nothing)
Never print or read a whole build or test log. Every run:
```
<test command> > /tmp/<part>-test.log 2>&1; echo "exit=$?"
grep -E -i -A 15 'FAIL|ERROR|Exception|✗' /tmp/<part>-test.log | head -80   # only if exit≠0
tail -n 15 /tmp/<part>-test.log                                            # the summary
```
- Pass the failure lines on, not the log. If 80 lines are not enough, read the next block of the file, not all of it.
- Use the stack's quiet flags too (Gradle `--console=plain`, Vitest or Jest `--reporter=dot`, `flutter test -r compact`)
  and the project's own quiet commands from `.claude/repo-map.md` → Conventions when listed.
- Results are the same as a loud run: every failure is still seen; only "passed" noise is skipped.
