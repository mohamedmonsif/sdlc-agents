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
  Reviewers get a diff file, the criteria, the test summary and the plan's diagrams, never the whole plan.
- Ask for short reports (developers under 25 lines, reviewers under 30).

## Token budget (stops runaway stories; never lowers quality)
- Budget from `.claude/sdlc-settings.md` → `Token budget per story`; default **small 150k, medium 350k,
  large 500k**. `none` turns this off.
- **Size** (the planner reports it; you check it): **small** = one part, under ~150 changed lines (no planner);
  **medium** = one or two parts and at most 5 criteria; **large** = 3+ parts, 6+ criteria, or money moves.
  Never call a story large just because it is important.
- **Count:** after every agent finishes, add the total tokens shown in its result to a running tally (your own
  lead turns are not included; they stay small because you never read code). Keep the tally in the checkpoint
  comment so a resumed session carries it on.
- **The final check always runs:** about 40k of the budget is kept for the spec-verifier. The spec-verifier
  is never held back by the budget; it runs even when the tally is over, so a parked story has always had
  its final check (park after it, with its result in the draft PR).
- **Check before starting each other agent**, never in the middle of one. If the tally plus the 40k kept
  for the spec-verifier is at or over the budget: run the spec-verifier now if the code is complete
  (otherwise skip it), then:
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
  spec (parts, files, criteria → tests, risks). Start it with the model set to Opus only when the story moves
  money; otherwise Sonnet. Pass the planner only the story ID and its spec path.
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
**Diff files (you make them; you do not read them):**
`git diff -U10 <base>...HEAD -- . ':(exclude)*lock*' ':(exclude)**/generated/**' ':(exclude)**/__snapshots__/**' ':(exclude)docs/pr-assets/**' > /tmp/<id>-review.diff`.
For the security reviewer, the same command limited to the **sensitive files** → `/tmp/<id>-security.diff`.
Sensitive files: those matching `Security paths` in the settings; if not set, files whose path names
authentication, login, session, token, permission, role, security, crypto, payment, money, price, tax, ledger,
sync, upload or import, plus migrations, CI, Docker and infrastructure files. A file is not sensitive just
because it carries a tenant id or an ownership check that follows an existing pattern.
- `code-reviewer` (if on): the review diff, the criteria, the test summary, the plan's diagrams.
- If the diff changes screens, styles or translation files: `ui-reviewer` (if on), with only those files' diff.
- If on, and the security diff is not empty: `security-reviewer` with the security diff. Otherwise write
  "security review skipped: no sensitive files" in the PR.
- Send BLOCKERs to the owning developer; re-run only that part's tests. **Re-review only the fixes:** note the
  commit each reviewer saw, give the reviewer that raised a blocker only `git diff <that commit>..HEAD` (same
  exclusions), never the whole diff again. **Max 2 rounds**, then open a draft PR listing what remains.
- `qa-engineer` (if on) runs **only** when one of these is true, never by default:
  the spec-verifier (or your criteria check) finds a criterion without a test; a developer reports a
  criterion as not tested; the story has 3+ parts; or the story touches money. Then run it once, telling it
  exactly which criteria or paths lack tests, so it adds only those.

## 5. Verify
If on, run `spec-verifier`, passing it the latest test summary and the developers' CRITERIA lines so it
does not re-run tests or re-derive the mapping. Any `[ ]` goes back to its developer once; still unmet → draft PR. If it is off, list each criterion with the test the developer reported for it.

## 6. Pull request (`open-pr` skill)
If `ui-mocks` is on, for UI stories take the Built screenshots and add the Design vs Built section (`ui-mocks` skill).
Run the `chores` agent (Haiku) once, before pushing, with: the developers' NEW REUSABLE lines (it adds them to
`.claude/repo-map.md` → Code map, one line each) and the list of translation keys added in this story (it fills
the project's other languages from the English text). Skip it when there is nothing for it to do.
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
**Keep the PR true:** whenever code changes after the PR is opened (review fixes, CI fixes, human comments),
re-run the spec-verifier on the changes only, then update the criteria checklist, the reviewer findings, the
Token use line and the metrics line in the PR description (`gh api -X PATCH repos/<o>/<r>/pulls/<n> -f body=…`).
A PR must never show unticked criteria or open blockers that are already fixed.
Never approve, deploy, force-push or push to the default branch. Never merge, except in step 6b.

## 6b. Who reviews: auto-merge of non-critical stories (only if `Auto-merge: non-critical`)
With `Auto-merge: off` (default), stop after step 6: the human reviews and merges every PR. Auto-merge also
needs `code-reviewer` and `spec-verifier` on; if either is off, every story counts as critical.

**Critical → the human reviews.** A story is critical if any of these is true:
- it touches a sensitive area (the `Sensitive areas` setting), or the security-reviewer ran on it;
- it has a `[SENSITIVE]` decision in Decisions to check;
- it changes CI workflows, deployment or infrastructure, `.claude/`, `CLAUDE.md`, `AGENTS.md`, code owners,
  or the check commands;
- it adds or upgrades a dependency, or has a migration that drops, renames or rewrites existing data;
- the last-resort helper (free model) built any of it;
- it is parked over budget, a criterion is unmet, or a reviewer blocker is still open;
- its issue has the label `critical`, or it is listed in `Always review` (story IDs, milestones or labels).
Then: add the label `needs-human-review`, mark the PR ready, and notify
`Review needed: <ID> #<n> – <reason it is critical> (<k> decisions to check)`. Stop; never merge it.

**Not critical → the agents finish it.** Merge only when every one of these holds on the latest commit:
1. code-reviewer (and ui-reviewer for UI changes) report no open blockers, and the spec-verifier ticked
   every criterion with the full suite green;
2. CI: every check on the PR is green. Wait for it (`gh api repos/<o>/<r>/commits/<sha>/check-runs`,
   every 2 minutes, at most 30 minutes). A failure goes back to its developer (max 2 rounds), then the story
   becomes critical with reason "CI failing". If the repo has no CI checks, the spec-verifier's full run counts;
3. the branch is up to date with the default branch; if not, update it
   (`gh api -X PUT repos/<o>/<r>/pulls/<n>/update-branch`) and go back to 2;
4. no human has requested changes or commented since the PR opened (a human comment makes it critical).
Then merge with the REST API (works in cloud sessions where GraphQL is blocked):
`gh api -X PUT repos/<o>/<r>/pulls/<n>/merge -f merge_method=squash`, delete the branch, add the label
`auto-merged`, and notify `Merged: <ID> #<n> – <summary> (<k> decisions to check)`. Decisions to check stay in
the merged PR so the human can read them later. If GitHub refuses the merge, treat it as critical with the
refusal as the reason. Never use admin or bypass merges, never disable or skip a check to get a merge.

**After each auto-merge:** watch the default branch's CI for that commit (same polling). If it fails, stop
auto-merging, notify `Main is red after #<n>: <failing check>`, and make the fix the next piece of work
(its PR is critical).

Final report (under 15 lines): PR link, merged or waiting for review (and why), criteria met, manual checks, rounds used per step, token use.
## 7. After merge: learn from the review (if `learn-from-reviews` is on; autopilot batches this every 5 merges)
Read the human review comments on the merged PR (`gh pr view <n> --comments`); for auto-merged PRs, also the human comments added after the merge. For each kind of mistake a
human pointed out, propose a one-line rule for the right project skill or `CLAUDE.md`, so it does not happen
again. A decision from **Decisions to check** that the human overturned becomes a rule too (so the planner
recommends the right thing next time). Put the proposals in one small PR titled `chore: rules from review of #<n>`; never weaken existing rules.
Suggest `/update-knowledge` every few merges so the next story starts faster.
