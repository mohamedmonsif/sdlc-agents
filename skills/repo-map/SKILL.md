---
name: repo-map
description: Explains the project knowledge file `.claude/repo-map.md` that lets agents start knowing the repo instead of exploring it. Use when starting work in a repo, or when the map is missing or stale.
---

# Repo map

Every project should have `.claude/repo-map.md`: a short, factual map that saves agents from opening files.
Agents read it first and do not explore to rediscover what it says.

## What it contains (keep under ~150 lines)
1. **Hand-written part** (top, never overwritten): product in two lines, parts of the repo, golden rules,
   where specs and decisions live.
2. **`## Code map (generated)`**: per part, the key modules, classes, services, pages and components —
   one line each with its path and what to reuse it for.
3. **`## Conventions (generated)`**: package and folder layout, how tests are set up, test helpers and
   fixtures, shared utilities, how to run one part's tests quietly.

## Rules
- Facts only: names, paths, what to reuse. No explanations of standard frameworks.
- No secrets, personal data or copied business data.
- If the file is missing, run `/update-knowledge` to create it.
