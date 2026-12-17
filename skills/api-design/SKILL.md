---
name: api-design
description: How to design and change API contracts — REST/OpenAPI conventions, errors, pagination, money and dates, internal interfaces, events, fakes and versioning. Use for any new or changed endpoint, interface or event.
---

# API design

## HTTP APIs
- Describe every endpoint in the project's schema file (e.g. OpenAPI) before or with the code.
- Each operation: id, summary, auth and permission, request and response schemas, examples, and error responses.
- Errors: one standard format (RFC 9457 problem details) with stable UPPER_SNAKE codes.
- Pagination: cursor-based (`cursor`, `limit` ≤ 100 → `items`, `nextCursor`).
- Money as decimal strings with a currency; dates and times ISO-8601 with time zone.
- Lint the schema and regenerate clients and mocks after every change.

## Internal interfaces and events
- Expose a small public interface per module; never share entities or internal types.
- Provide a fake implementation for other modules' tests.
- Events are past tense (`OrderApproved`), carry ids and plain values, never personal data,
  and document producer, consumers and idempotency key.

## Changes
- Prefer additive changes (new optional fields). Breaking changes are marked in the PR title
  (`CONTRACT CHANGE:`), explained, and agreed with consumers first.
