---
name: sdlc-setup
description: Asks the user which agents and features of the SDLC team to use in this project (and the limits), then saves the answers in `.claude/sdlc-settings.md`. Runs automatically the first time autopilot or deliver-story is used in a project; run `/sdlc-setup` any time to change the choices.
---

# SDLC setup

Ask, save, confirm. Never change code. If `.claude/sdlc-settings.md` exists, show the current choices as
the defaults and change only what the user changes.

## 1. Ask (use the AskUserQuestion tool; in plain text if it is not available)
Ask in three rounds of at most 4 questions each. Use multi-select for the agent and feature questions,
with every option selected by default (the user unticks what they do not want).

**Round 1**
1. "Which planning and checking agents should this project use?" — `planner` (plans medium and large
   stories), `qa-engineer` (adds missing tests), `spec-verifier` (ticks every acceptance criterion before the PR).
2. "Which reviewer agents should check every PR?" — `code-reviewer`, `security-reviewer`
   (only runs on sensitive changes), `ui-reviewer` (only runs on UI changes).
3. "Which extras do you want in PRs and after merges?" — design diagrams, UI mocks and Design-vs-Built
   screenshots, learning rules from review comments, repo-map refresh.
4. "Which parts does this project have?" — backend, web, mobile, other (infra, data, scripts).
   Only the matching developer agents are used. Developers cannot be turned off.

**Round 2**
1. "Stories per autopilot run?" (number, 1–5, default 2).
2. "Pause autopilot when this many PRs wait for your review?" (number, 1–6, default 3).
3. "Phone notifications?" — ntfy (needs `CLAUDE_NTFY_TOPIC`), none.
4. "When the plan has open questions?" — `Decide with Claude's recommendation and list them in the PR
   (Recommended)`: no waiting; you correct anything in the PR review. `Stop and ask on sensitive areas`:
   money, permissions, personal data and security questions wait for your answer on the issue.

**Round 3**
1. "Token budget per story? Autopilot parks a story as a draft PR and notifies you when it reaches this;
   it never skips checks to stay under it." — `150k / 350k / 500k by size (Recommended)`,
   `100k / 250k / 400k`, `200k / 450k / 650k`, `No limit`.
2. "Hand coding to Antigravity CLI when Claude usage is high? Claude still plans, reviews and verifies." —
   `Off (Recommended until set up)`, `At 70%`, `At 60%`, `At 80%`. If on, show the one-time setup from the
   `helper-coder` skill, ask which parts it may build (default: backend, web, other) and add
   `templates/AGENTS.md` to the repo in the settings PR.
3. (Only if question 2 is on) "Use OpenCode with a free model as the last option from 90%? Free models may use
   your code for training." — `Off (Recommended)`, `On`. If on, show setup step 5 of `helper-coder`.

4. "Who reviews PRs?" — `You review every PR (Recommended for a new project)`: agents never merge.
   `You review critical stories only; agents merge the rest`: stories in sensitive areas, with sensitive
   decisions, CI or dependency changes, or anything that went wrong wait for you; the others are merged by
   the agents once CI and every reviewer agent pass (`deliver-story` step 6b). If chosen, ask which stories
   must always wait for you (`Always review`: story IDs, milestones or labels; default none), and remind the
   user that a project `CLAUDE.md` line saying "never merge" overrides this until they change it.

If the user turns off `code-reviewer`, `security-reviewer` or `spec-verifier` while auto-merge is on, auto-merge is turned off (it needs them). Otherwise, if the user turns off `code-reviewer` or `security-reviewer`, say once, in one line, what is lost
("no automatic security review; you are the only check on sensitive changes") and accept the answer.

## 2. Save `.claude/sdlc-settings.md`
Keep any lines already there that the questions do not cover (queue order, check commands, quiet test
commands, story procedure, skip labels). Write the choices in this form:

```
Agents: planner on; qa-engineer on; spec-verifier on; code-reviewer on; security-reviewer on; ui-reviewer on
Parts: backend, web, mobile
Extras: design-diagrams on; ui-mocks on; learn-from-reviews on; repo-map on
Stories per run: 2
Max PRs waiting for review: 3
Token budget per story: small 150k; medium 350k; large 500k
Helper coder: off
Last-resort helper: off
Auto-merge: off
Always review: none
Notifications: ntfy
Planning questions: decide
Sensitive areas: money, identity and permissions, personal data, security and CI
```

Commit it in the next PR the agents open (or a small `chore: sdlc settings` PR if none is coming).

## 3. Confirm
One short summary of what is on and off, and: "Run `/sdlc-setup` any time to change this."
