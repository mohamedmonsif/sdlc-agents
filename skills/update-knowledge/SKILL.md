---
name: update-knowledge
description: Fully refresh `.claude/repo-map.md` from the real code (every PR already adds its new lines; this pass checks and trims), so agents stop re-exploring the repo and start every story faster.
---

# Update knowledge

Hand this whole pass to the `chores` agent (Haiku) when it exists; do it yourself only if it is not available.

1. `git switch <default branch> && git pull`.
2. Open `.claude/repo-map.md` (create it from the `repo-map` skill's outline if missing).
   Keep the hand-written part unchanged. Rewrite only the sections headed `(generated)`:
   - **Code map:** key modules, classes, services, pages and components per part, one line each with the path
     (max ~60 lines).
   - **Conventions:** folder layout, test setup, helpers and fixtures to reuse, quiet test commands (max ~40 lines).
3. Facts that save opening files: names, paths, what to reuse. No framework explanations, no secrets.
4. Read the agents' memory files (`.claude/agent-memory/*/MEMORY.md`): move lessons every agent needs into
   the map or `CLAUDE.md`, and remove stale or duplicate lines.
5. If `CLAUDE.md` is over ~200 lines, move workflow details into skills and keep only essentials there.
6. Commit on branch `chore/update-knowledge` and open a PR (or add to the current maintenance PR).
