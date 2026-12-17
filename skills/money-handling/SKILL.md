---
name: money-handling
description: Rules for code that calculates, stores, moves or shows money — types, rounding, rates, ledgers, idempotency, webhooks, payouts, reconciliation. Use for any change touching prices, fees, payments or balances.
---

# Money handling

## Types and rounding
- A Money type with exact decimals (e.g. `BigDecimal`, scale 2, HALF_EVEN) and a currency; mixing currencies fails.
- Database `numeric(14,2)`; JSON decimal strings. Never float or double, anywhere.
- Compute each line (fee, tax, commission) separately, round each, store each, then sum.

## Rates
- Read rates from configuration, never hard-code. Snapshot the rates used when a deal is agreed;
  later calculations use the snapshot.

## Ledger (if the project has one)
- Double-entry and append-only; every business event posts balanced entries.
- Corrections are reversal entries that reference the original — never update or delete.
- Property-based test: any sequence of operations keeps the books balanced.

## Payments
- Idempotency key on every money-moving request; replay the stored response on retries.
- Webhooks: verify the signature, dedupe by provider event id, process in a transaction.
- Payouts: maker-checker — the preparer and approver are different people; both audited.
- Daily reconciliation with the provider; any mismatch raises an alert.

## Quality
- Table tests: input → every line → total, including worked examples from the spec.
- Mutation testing on money code. Use the strongest model for money stories and reviews.
