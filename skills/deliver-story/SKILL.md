---
name: deliver-story
description: Lead procedure for delivering one story as one pull request with a team of subagents — plan, parallel implementation in worktrees, tests, reviews, spec check. Use when a project has no story workflow of its own, or when the user says "build story <ID>".
argument-hint: [story-id] [--auto]
---

# Deliver one story (you are the lead)

Project rules win: `CLAUDE.md` and the project's own skills override anything here.
Subagents cannot start other subagents, so **you** start every agent below from the main conversation.

## Save tokens
- **Never read source code yourself.** Work from subagent reports and test output.
- Give each subagent only what it needs: story ID, its plan section, the contract, its criteria, its worktree.
  Reviewers get the base branch, the criteria, the test summary and the changed-file list, never the whole plan.
- Ask for short reports (developers under 25 lines, reviewers under 30).

## Token budget (stops runaway stories; never lowers quality)
- Budget from `.claude/sdlc-settings.md` → `Token budget per story`; default **small 150k, medium or large
  300k**. Size comes from step 1 (small = no planner). `none` turns this off.
- **Count:** after every agent finishes, add the total tokens shown in its result to a running tally (your own
  lead turns are not included; they stay small because you never read code). Keep the tally in the checkpoint
  comment so a resumed session carries it on.
- **Check before starting each agent**, never in the middle of one. If the tally is at or over the budget:
  1. Commit and push the work so far; open (or keep) a **draft** PR with the label `over-budget` (create the
     label if missing), with what is done, what is next, and the tally per step.
  2. Update the checkpoint, remove `in-progress`, notify
     `Over budget: <ID> ~<used>k of <budget>k at <step> – draft #<n>`, and stop this story.
- **Never save budget by cutting quality:** do not skip a reviewer, the spec-verifier, a test round or a
  required fix to stay under it. Stopping and asking is the only budget action.
- The human resumes by removing the `over-budget` label (top-up of half the budget) or writing
  "budget +<n>k" on the issue.
- Put `Token use: ~<used>k / <budget>k (plan x, build y, test z, review w, verify v)` in the PR description
  and the final report, so budgets can be tuned from real numbers.

## 0. Prepare
- Ownership: the issue must be assigned to the current user (`gh api user -q .login`); otherwise stop.
- Read `.claude/sdlc-settings.md`. If it does not exist, run the `sdlc-setup` skill first (or, when
  nobody can answer, use everything on). **Skip every agent and extra that is turned off**; the steps
  below say what to do instead.
- **Definition of Ready** (read the issue only, not code): it has testable acceptance criteria, and every
  `Depends on:` item is done (closed by a merged PR). A dependency not done → stop (wait for it). Criteria
  missing or vague: in `decide` mode (below) write testable criteria from the spec and list them as decisions;
  in `ask` mode comment what is missing, add `needs-input`, stop. This avoids
  spending a whole run on a vague story.
- `git fetch origin`, then create the story branch from the default branch: `<id>-<slug>`.

## 1. Plan
- Small story (one part, under ~150 lines): skip the planner; write a 10-line plan into the PR description,
  with a diagram if it helps (`design-diagrams` skill).
- Otherwise run the `planner` agent (Sonnet); if the planner is off, write a short plan yourself from the
  spec (parts, files, criteria → tests, risks). Start it with the model set to Opus only for sensitive-area
  stories (money, permissions, authentication, personal data, security) or stories with 3+ parts.
- Missing dependency → stop and report.
- **Open questions** — `Planning questions` in the settings (default **decide**):
  - `decide`: take every RECOMMENDED answer and continue; never stop for a question. Record each one for
    the PR's **Decisions to check** section (step 6). If a decision fills a gap in the spec, add it to the
    story's spec file in the same PR, marked `(decided in PR, please confirm)`, so the spec stays the master.
  - `ask`: questions marked `[SENSITIVE]` → post them on the issue with the recommendations, add
    `needs-input`, stop. Other questions are decided as above.
- `--auto` (or autopilot) → continue. Otherwise show the plan and wait.

## 2. Implement
Pick the developer per part: backend → `backend-developer`, web → `frontend-developer`,
mobile → `mobile-developer`, anything else (infra, data, scripts, CI) → `developer`.
**Helper coder:** if `Helper coder` is set in the settings, decide per part with the `helper-coder` skill whether
the helper builds it instead (only when Claude usage is at the switch point). Its work then goes through
the same steps 3–6.
- **One part:** run that developer on the story branch.
- **Several parts (team mode):** create one worktree per part from the story branch yourself
  (`git worktree add -b wt/<id>-<part> ../wt-<id>-<part> <story-branch>`) and start the matching developer per part,
  all at once in the background, each with its worktree's absolute path. When all finish, merge each
  `wt/<id>-*` branch into the story branch, resolve conflicts (note them for the PR), then remove the
  worktrees and the `wt/` branches.

## 3. Test
- Run the project's formatter and linter with auto-fix, then the full check commands **once**, the quiet way
  (`testing-strategy` → Quiet runs). This is the only full run: reviewers and the spec-verifier reuse its
  summary. Run it again only if code changed after it. Style is never left for reviewers.
- Send each failure to the owning developer with only the failure lines. **Max 3 rounds.**

## 4. Review (run the needed reviewers at the same time)
- `code-reviewer` (if on), passing it the test summary.
- If the diff changes screens, styles or translation files: `ui-reviewer` (if on).
- If on, and the diff touches a sensitive area (the project's list; default: authentication, permissions, personal
  data, money, files, external calls, infrastructure, CI): `security-reviewer`. Otherwise write
  "security review skipped: no sensitive paths" in the PR.
- Send BLOCKERs to the owning developer; re-run only that part's tests and only the reviewer that raised it.
  **Max 2 rounds**, then open a draft PR listing what remains.
- `qa-engineer` (if on) runs **only** when one of these is true, never by default:
  the spec-verifier (or your criteria check) finds a criterion without a test; a developer reports a
  criterion as not tested; the story has 3+ parts; or the story touches money. Then run it once, telling it
  exactly which criteria or paths lack tests, so it adds only those.

## 5. Verify
If on, run `spec-verifier`, passing it the latest test summary and the developers' CRITERIA lines so it
does not re-run tests or re-derive the mapping. Any `[ ]` goes back to its developer once; still unmet → draft PR. If it is off, list each criterion with the test the developer reported for it.

## 6. Pull request (`open-pr` skill)
If `ui-mocks` is on, for UI stories take the Built screenshots and add the Design vs Built section (`ui-mocks` skill).
Add each developer's NEW REUSABLE lines to `.claude/repo-map.md` → Code map in the same PR (one line each,
no other map changes), so the next story starts with a current map.
If `design-diagrams` is on, first update the plan's diagrams with the developers' reported changes (`design-diagrams` skill), so they match what was built.
If any decisions were made: put a **Decisions to check** section at the top of the PR description, one
line each (`<question> → <chosen> — <why>; alternative: <other>`), `[SENSITIVE]` ones first, and end it with
"Disagree? Request changes and comment on the decision; the agent will change the code and the spec."
Add the label `decisions-to-check`.
Push and `gh pr create` with: summary, a **Design** section with the diagrams, `Closes #<issue>`, spec-verifier checklist, test summary,
reviewer findings and fixes, assumptions, rollout and rollback notes, the ADR draft if the plan has one,
`[manual]` steps, and a 3–5 point review guide.
End the PR description with one metrics line for the delivery dashboard (one line, valid JSON, no personal data):
`<!-- sdlc-metrics {"story":"<ID>","size":"small|medium|large","tokens_k":{"plan":0,"build":0,"test":0,"review":0,"verify":0},"budget_k":0,"test_rounds":0,"review_rounds":0,"blockers":{"code":0,"security":0,"ui":0},"helper":"none|agy|opencode","decisions":0,"criteria":0,"criteria_met":0} -->`
Never merge, approve, deploy, force-push or push to the default branch.

Final report (under 15 lines): PR link, criteria met, manual checks, rounds used per step, token use.
## 7. After merge: learn from the review (if `learn-from-reviews` is on; autopilot batches this every 5 merges)
Read the human review comments on the merged PR (`gh pr view <n> --comments`). For each kind of mistake a
human pointed out, propose a one-line rule for the right project skill or `CLAUDE.md`, so it does not happen
again. A decision from **Decisions to check** that the human overturned becomes a rule too (so the planner
recommends the right thing next time). Put the proposals in one small PR titled `chore: rules from review of #<n>`; never weaken existing rules.
Suggest `/update-knowledge` every few merges so the next story starts faster.
