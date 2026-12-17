---
name: sdlc-setup
description: Asks the user which agents and features of the SDLC team to use in this project (and the limits), then saves the answers in `.claude/sdlc-settings.md`. Runs automatically the first time autopilot or deliver-story is used in a project; run `/sdlc-setup` any time to change the choices.
---

# SDLC setup

Ask, save, confirm. Never change code. If `.claude/sdlc-settings.md` exists, show the current choices as
the defaults and change only what the user changes.

## 1. Ask (use the AskUserQuestion tool; in plain text if it is not available)
Ask in two rounds of at most 4 questions each. Use multi-select for the agent and feature questions,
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
4. "Which areas must always stop and ask you?" — money and payments, identity and permissions,
   personal data, security and CI (multi-select, all selected by default).

If the user turns off `code-reviewer` or `security-reviewer`, say once, in one line, what is lost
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
Notifications: ntfy
Always ask about: money, identity and permissions, personal data, security and CI
```

Commit it in the next PR the agents open (or a small `chore: sdlc settings` PR if none is coming).

## 3. Confirm
One short summary of what is on and off, and: "Run `/sdlc-setup` any time to change this."
