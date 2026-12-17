---
name: db-migrations
description: Rules for database migrations — naming, immutability, backward-compatible changes, types for money and enums, constraints, indexes and tests. Use whenever a table, column or index changes.
---

# Database migrations

- Use the project's migration tool and folder. Name with a UTC timestamp and a clear description.
- Never edit or reuse a merged migration; fix forward with a new one.
- Every table: primary key, created/updated timestamps; add optimistic-lock version where records are edited.
- Money: exact decimals (`numeric(14,2)`) plus a currency code. Never float types.
- Enums: store as text (never ordinal numbers) with a CHECK constraint, or a lookup table if non-developers
  must add values.
- Backward compatible (expand → migrate → contract): add nullable columns, backfill, then add constraints later;
  never drop or rename a column in the same release that stops using it.
- Index every foreign key and every column used for filtering or sorting.
- No foreign keys across module boundaries in a modular system; store the other module's id.
- ORM schema auto-generation off in real environments (validate only); migrations own the schema.
- A test runs all migrations from an empty database on the real engine.
