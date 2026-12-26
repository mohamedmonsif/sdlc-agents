---
name: open-pr
description: How to open a pull request — branch and commit names, size, description template, labels, screenshots, handling CI failures and review comments. Use when a story's code is ready for review.
---

# Opening a pull request

1. **Branch and commits:** start with the story ID (`<id>-<slug>`; commits `<id>: <summary>`), unless the
   project names them differently.
2. **Size:** one story, under ~800 changed lines excluding tests and generated code.
3. **Checks:** all local checks green first. If CI fails, fix the cause — never disable a check.
4. **Description** (use the project's template if it has one), covering:
   - summary and story link, with `Closes #<issue>`;
   - **Design:** the story's Mermaid diagrams (`design-diagrams` skill), updated to match the code;
   - acceptance criteria → test names;
   - results table of the checks you ran;
   - assumptions, shared changes, new dependencies with reasons;
   - rollout and rollback: feature flag, migration order, how to undo;
   - ADR draft if the story introduces a new pattern, library or service;
   - security checklist answers;
   - for UI: a **Design vs Built** section (`ui-mocks` skill);
   - **review guide:** the 3–5 things a human should look at.
Keep the text part under ~80 lines (diagrams and screenshots not counted): reviewers read it first.
5. **Labels:** set them when creating the PR (`gh pr create --label …`); open as draft while CI runs.
6. **Review:** reviewer agents first, then the human. Answer every comment with a change or a reason.
   Never resolve a human's thread yourself. Never approve. Never merge, except a non-critical story with
   `Auto-merge: non-critical` (`deliver-story` step 6b).
