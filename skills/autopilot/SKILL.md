---
name: autopilot
description: Work through a project's story queue automatically, one story after another, one PR per story, notifying the human only when needed. Works in any git repo with GitHub issues. Use when the user says "autopilot", "continue autopilot", "work on the next stories" or "run the queue".
---

# Autopilot (generic)

You are the lead. You never write or read feature code yourself: planner, developer, reviewer and verifier
agents do the work, and you work from their short reports. That keeps your context small across stories.

## 0. Load the project's settings
Read `.claude/sdlc-settings.md`. If it does not exist and the user is present, run the `sdlc-setup` skill
first (it asks which agents and features to use). If nobody is there to answer (scheduled run), use the
defaults below with everything on, and say so in the first notification.

Defaults for anything the file does not set:

| Setting | Default |
| --- | --- |
| Agents | All on: planner, qa-engineer, spec-verifier, code-reviewer, security-reviewer, ui-reviewer |
| Parts | Detected from the repo (backend, web, mobile, other) |
| Extras | All on: design-diagrams, ui-mocks, learn-from-reviews, repo-map |
| Queue order | Issue milestone order, then oldest issue first |
| Story procedure | The project's own story skill if it has one; otherwise `deliver-story` |
| Check commands | The commands in `CLAUDE.md` or the README; ask once if none are found |
| Quiet test command per part | The check commands with quiet flags (only failures and summaries) |
| Planning questions | decide: choose Claude's recommendation, continue, list it in the PR's Decisions to check (`ask` = stop on sensitive questions) |
| Sensitive areas | Money, identity and permissions, personal data, security and CI (their decisions are listed first) |
| Security paths | Detected by file name (`deliver-story` step 4): auth, permissions, security, money, tax, sync, uploads, migrations, CI, infrastructure |
| Skip labels | `needs-input`, `in-progress`, `blocked`, `wontfix`, plus any listed |
| Stories per run | 2 |
| Max PRs waiting for review | 3 |
| Auto-merge | off (every PR waits for the human). `non-critical`: agents merge stories that are not critical (`deliver-story` step 6b) |
| Always review | none (story IDs, milestones or labels that always wait for the human) |
| Token budget per story | small 150k; medium 350k; large 500k (`deliver-story` → Token budget) |
| Helper coder | off (`helper-coder` skill: Antigravity CLI from 70% Claude usage, OpenCode free model from 90%) |
| Notifications | ntfy if `CLAUDE_NTFY_TOPIC` is set, otherwise chat only |

Only use agents and extras that are on. Never start an agent that is off.

## 1. Finish open work first (before any new story)
In this order, at most 2 items per run (they count toward the stories-per-run limit):
1. The user's open PRs with **changes requested** by a human: read the review comments, send them to the
   matching developer agent on that PR's branch, re-run the affected tests, push, reply to each comment.
   A comment that overturns a decision: change the code, the tests and the spec line, and update the
   Decisions to check line to `<question> → <human's answer> (changed by reviewer)`.
2. If `Auto-merge` is on: human comments on **auto-merged PRs** since the last run (one call:
   `gh api "repos/<o>/<r>/issues/comments?since=<last run time>"`, keep those on PRs labelled `auto-merged`).
   Each requested change becomes a small follow-up PR on a new branch (`fix-<ID>-<slug>`, `Fixes` the
   comment's PR), handled like an overturned decision. Follow-up PRs are critical: the human reviews them.
   Also, if the default branch's CI is red, fixing it comes first.
3. The user's open PRs with **failing CI**: send only the failing lines to the matching developer, fix, push.
   Max 2 rounds per PR, then notify.

## 1b. Build the queue (dependency-aware)
1. Take the open issues assigned to the current user (`gh api user -q .login`), in the queue order.
   Drop issues with a skip label or with an open PR that closes them.
2. **Read each story's dependencies** without opening code: a `Depends on:` line in the issue body or in
   the story's spec (story IDs, contract IDs, or `#issue` numbers), plus GitHub's "blocked by"
   relationships if the repo uses them. A contract ID counts as done when the story that delivers it is done.
3. **A story is ready only when every dependency is done:** its issue is closed by a merged PR (or the
   contract is marked merged in the spec). An open PR is not done.
4. Order ready stories by the queue order. Never start a story whose dependency is in progress or waiting
   for review; note it as "waiting for <ID> (#N)" and take the next ready one.
5. If dependencies form a loop, or point to a story that does not exist, notify the user and skip those stories.
6. Stories with no `Depends on:` line are treated as having none; the planner's readiness check is the
   safety net. Suggest adding `Depends on:` lines to the spec if this causes a wasted run.
7. When the queue has nothing ready, notify: "Autopilot: nothing ready. Waiting for: <IDs and PRs>."


## 2. Limits (check before each story)
- PRs waiting for the human's review ≥ the max (auto-merged PRs and PRs the agents will still merge do not count) → stop and notify "Autopilot paused: N PRs waiting for your review: …".
- Stories done this run = the limit → stop, notify a summary, and tell the user:
  "Type /clear, then autopilot, to start the next batch with a fresh context."
- If `Helper coder` is on: Claude usage at 90% or more → do not start a new story (the current one is
  finished with the last-resort helper); at 97% pause and notify `Autopilot paused: Claude at <n>%, resets <time>`
  (`helper-coder` → The ladder).
- A story that hits its token budget is parked as a draft PR labelled `over-budget` (`deliver-story` →
  Token budget). It counts as waiting for review, and autopilot goes on to the next ready story.
- Stop at once if continuing would mean weakening or skipping a test, disabling a check, or breaking any
  rule in the project's `CLAUDE.md`.

## 3. For each story
Subagents cannot start other subagents, so you are the lead for every story and start each agent yourself.
1. Add the `in-progress` label to the issue (create it if missing), so a second autopilot (another
   machine or a cloud session) never takes the same story. Remove it when the PR is open or the story stops.
   **Stale lock:** an `in-progress` issue with no commits on its branch for 6 hours is treated as abandoned:
   resume it from its checkpoint instead of skipping it.
   **Checkpoint:** after the plan and after each step, update one issue comment ("Autopilot checkpoint:
   step, branch, what's done, what's next"), so any session can resume without redoing work.
Before starting, re-check its dependencies (another session may have changed them).
2. Deliver the story with the project's own story procedure if it has one, otherwise the `deliver-story`
   skill in `--auto` mode. Stay a thin lead: never read source code yourself; work from agent reports.
3. Questions do not stop a story in `decide` mode. Only in `ask` mode: a sensitive question → it is on the
   issue with `needs-input`; notify and move to the next story that does not depend on it.
4. Notify the result, then continue.

## 4. Notify
Push only for: `PR ready: <ID> #<n> – <summary> (<k> decisions to check)` (with auto-merge on: `Review needed: …` or `Merged: …`, `deliver-story` step 6b), `Main is red after #<n>: …`, `Question on <ID>: <question>`, `Over budget: <ID> ~<used>k of <budget>k at <step> – draft #<n>`, `Helper failed on <ID>: <reason>`, `Autopilot paused: <reason>`,
`Autopilot finished: <m> merged, <r> waiting for your review`.
If `CLAUDE_NTFY_TOPIC` is set: `curl -s -H "Title: <repo name>" -d "<message>" https://ntfy.sh/$CLAUDE_NTFY_TOPIC`.
Always print the message in the chat too.

## 5. "continue autopilot"
Check merged PRs and answered questions (remove `needs-input` once the human answered on the issue),
rebuild the queue and go on. A draft PR whose `over-budget` label the human removed is resumed from its
checkpoint with a top-up of half the budget (or the amount the human wrote on the issue, e.g. "budget +200k");
while the label is still on, leave it alone.

## 6. Maintenance (batched to save tokens)
After every 5 merged stories (count from the last `chore: maintenance` PR), do one maintenance pass in a
single PR titled `chore: maintenance`: rules from the human review comments of those merged PRs (step 7 of `deliver-story`), then
`/update-knowledge`. Never do these after every single merge.

## Never
Approve, push to the default branch, force-push, or edit the project's Claude settings or code-owner files.
Merge only a non-critical story's own PR under `deliver-story` step 6b, with `Auto-merge: non-critical` set;
never a critical one, a PR a human opened, or one with changes requested. Never run two developers on the same files.
