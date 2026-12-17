---
name: design-diagrams
description: Which design diagrams to draw for a story (sequence, class, ER, state, flowchart, component) and how to write them in Mermaid so reviewers understand the design before reading code. Use when planning a story and when opening its PR.
---

# Design diagrams

Diagrams are written in Mermaid inside Markdown (```` ```mermaid ```` blocks). GitHub renders them in PRs,
issues and `.md` files. They live in the design note or plan and are copied into the PR description.

## Pick only what helps (usually 1–3 per story)
| The story changes… | Draw |
| --- | --- |
| A flow across components, services, APIs, events or external systems | `sequenceDiagram` |
| Entities, value objects, interfaces and their relations | `classDiagram` |
| Database tables, columns, keys | `erDiagram` |
| A status or lifecycle (draft → published …) | `stateDiagram-v2` |
| Business rules with branches, or a user journey across screens | `flowchart` |
| Which modules or services depend on which | `flowchart` with subgraphs (component view) |
A one-file bug fix or copy change needs no diagram: write "No diagram: <reason>".

## Rules
- **Small:** at most ~15 nodes or messages per diagram. Split rather than cram.
- **Real names:** use the class, endpoint, table, event and status names from the code and spec.
- **Show what changed:** mark new or changed items, e.g. `%% NEW` comments plus `:::new` with
  `classDef new stroke-width:3px` in flowcharts, or a note "new" in sequence diagrams.
- **Include the unhappy path** in sequence diagrams (`alt` / `else` for errors, permission denied, timeouts).
- **Privacy:** no real personal data, secrets or tokens in examples.
- **Match the code:** after implementing, update the diagrams to what was actually built. A diagram that
  disagrees with the code is a review blocker.
- Check syntax: every diagram must render (keep to standard Mermaid syntax; no custom themes).

## Templates
```mermaid
sequenceDiagram
  actor U as User
  participant W as Web
  participant API as OrderController
  participant S as PlaceOrderUseCase
  participant DB as orders
  U->>W: Submit order
  W->>API: POST /orders
  API->>S: place(cmd, actor)
  alt not allowed
    S-->>API: 403 PERMISSION_DENIED
  else ok
    S->>DB: insert order (NEW)
    S-->>API: 201 Created
  end
```

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> SUBMITTED: submit()
  SUBMITTED --> PUBLISHED: approve()
  SUBMITTED --> REJECTED: reject(reason)
```

```mermaid
erDiagram
  ORDER ||--o{ ORDER_LINE : has
  ORDER { uuid id PK
          text status
          numeric total }
```
