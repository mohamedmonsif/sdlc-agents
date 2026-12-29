# sdlc-agents (v0.8.7)

A reusable AI development team for any project: a lead that plans, builds in parallel, tests, reviews and
opens one PR per story, plus the quality rules it works by.

## What's inside
**Skills**
| Skill | Use |
| --- | --- |
| `sdlc-setup` | Asks which agents and extras to use in this project, saves `.claude/sdlc-settings.md` |
| `autopilot` | Works through your story queue, 2 stories per run, notifies your phone |
| `deliver-story` | One story → one PR, with a team of agents (`/deliver-story <ID> [--auto]`) |
| `update-knowledge` | After merges: refreshes `.claude/repo-map.md` so agents stop re-exploring |
| `repo-map` | What the repo map is and what goes in it |
| `ui-mocks` | Design vs Built screenshots in UI PRs (mock first if no design) |
| `design-diagrams` | Sequence, class, ER, state and flow diagrams in Mermaid, in the plan and the PR |
| `engineering-standards` | The bar every change must meet: simplicity, errors, operability, performance, compatibility |
| `testing-strategy`, `review-checklist`, `security-checklist`, `open-pr`, `db-migrations`, `api-design`, `money-handling`, `ui-build`, `ui-quality` | Quality rules the agents follow |

**Agents** (all with turn limits, so a stuck agent stops instead of burning usage)
| Agent | Model / effort | Job |
| --- | --- | --- |
| planner | Sonnet / high (Opus for money) | Plan split into parallel parts, contract between parts, open questions. Has memory |
| backend-developer, frontend-developer, mobile-developer | Sonnet / medium | One part each, in its own worktree, tests first. Separate memory per layer |
| developer | Sonnet / medium | Any other part: infra, data, scripts, CI |
| qa-engineer | Sonnet / medium | Adds missing tests only. Has memory |
| code-reviewer | Sonnet / medium | Bugs, tests, spec match. Read-only |
| security-reviewer | Opus / high | Only when sensitive paths change. Read-only |
| ui-reviewer | Sonnet / medium | Only when screens change. Read-only |
| spec-verifier | Haiku / low | Ticks every acceptance criterion, runs all tests once |
| chores | Haiku / low | Repo map lines, missing translations, update-knowledge |

## How it saves tokens and works alone
- Planning questions never stop a story: Claude picks its recommendation and lists it under **Decisions to check** in the PR; you overturn any of them in the review (`Planning questions: ask` restores stopping on sensitive questions).
- Token budget per story (default 150k small, 350k medium, 500k large): over it, the story is parked as a draft PR and you are notified; checks are never skipped, and the spec-verifier always runs before parking.
- The lead never reads code; agents return reports under 25–30 lines.
- Agents read `.claude/repo-map.md` instead of exploring; `/update-knowledge` keeps it current.
- Agents with memory save repo lessons in `.claude/agent-memory/` (commit this folder).
- Quiet test output, round limits (3 test rounds, 2 review rounds), then a draft PR instead of looping.
- Security and UI reviewers run only when their paths change.
- Tests run the quiet way: the full log goes to a file and agents read only failures and the summary.
  The full suite runs once per story; reviewers and the verifier reuse its result.
- Every PR adds its new modules and helpers to the repo map, so the next story doesn't have to explore.

## Hybrid mode (optional)
When Claude plan usage reaches 70%, developer work goes to Antigravity CLI (`agy`); from 90%, OpenCode with a
free model is the last option and only the current story is finished. Claude keeps planning, reviewing and
verifying. At 97% autopilot pauses until usage resets. PC only.
Setup: `skills/helper-coder/SKILL.md` → One-time setup, then `/sdlc-setup`.

## Token savers (v0.8.7)
- Planner: 20 turns, reads only the story, its spec lines and the repo map (aim ~60k). Opus only for money.
- Reviewers read one diff file, not the repo; re-reviews see only the fixes. Security review sees only
  sensitive files (set `Security paths:` in the settings to choose them).
- Size rule: small, medium or large by parts and criteria, so the budget means something.
- `chores` agent on Haiku: repo map lines, missing translations, update-knowledge.
- PR description is kept true after fixes (checklist, findings, metrics).

## Review only critical stories (optional)
Set `Auto-merge: non-critical` (or answer "critical stories only" in `/sdlc-setup`). Stories in sensitive
areas, with sensitive decisions, CI, infrastructure or dependency changes, or anything that went wrong
(over budget, CI failing, unmet criterion) get `needs-human-review` and wait for you. The rest are merged by
the agents (squash, REST API) once CI and every reviewer agent pass, labelled `auto-merged`. Comment on an
auto-merged PR to get a follow-up fix PR. If main's CI goes red, auto-merging stops until it is fixed.
A project `CLAUDE.md` that says "never merge" wins: change that line to turn this on.

## How it layers with a project
The plugin holds rules true in any project. Each project keeps only what is special to it in `CLAUDE.md`,
`.claude/repo-map.md`, `.claude/sdlc-settings.md`, `.claude/skills` and `.claude/agents`. Project rules win;
a project agent with the same name takes priority.

Note: plugin agents ignore `permissionMode`, so you may get more permission prompts. Allow your test
and git commands in the project's `.claude/settings.json` to work with fewer prompts.

## Install on your PC (all projects)
```
/plugin marketplace add mohamedmonsif/sdlc-agents
/plugin install sdlc-agents@mm-tools
```
Update later with `/plugin marketplace update mm-tools`.

## Turn it on for a project (also in cloud sessions)
Add to the project's `.claude/settings.json`:
```json
{
  "extraKnownMarketplaces": {
    "mm-tools": { "source": { "source": "github", "repo": "mohamedmonsif/sdlc-agents" } }
  },
  "enabledPlugins": { "sdlc-agents@mm-tools": true }
}
```

## First run in a new project
The first `autopilot` or `/deliver-story` asks which agents and extras you want (or run `/sdlc-setup`).
1. `/update-knowledge` to create `.claude/repo-map.md`.
2. Optional `.claude/sdlc-settings.md` (queue order, check commands, quiet test commands, sensitive areas, limits).
3. `autopilot`, or `/deliver-story <ID>` for a single story.

Example `.claude/sdlc-settings.md` for Rasya:
```
Agents: planner on; qa-engineer on; spec-verifier on; code-reviewer on; security-reviewer on; ui-reviewer on
Parts: backend, web, mobile
Extras: design-diagrams on; ui-mocks on; learn-from-reviews on; repo-map on
Notifications: ntfy
Queue order: follow docs/specs/08-delivery-plan.md, then docs/specs/04-workstreams.md
Story procedure: story-workflow skill
Check commands: ./gradlew check; ./gradlew integrationTest; pnpm -r test
Quiet test command per part: backend ./gradlew :backend:test -q; web pnpm --filter web test --silent
Planning questions: decide
Sensitive areas: money, KYC, identity, permissions, personal data, security, CI
Skip labels: needs-input, in-progress, parked, spec-removed
Stories per run: 2
Max PRs waiting for review: 3
```

## Story dependencies
Add one line to each story in your specs (and so in its issue): `Depends on: M03-S00, C05` (story IDs,
contract IDs or `#issue` numbers), or `Depends on: none`. Autopilot then only starts stories whose
dependencies are merged and works on the next ready story meanwhile.

## Notifications
Install the ntfy app, subscribe to a private topic, and set `CLAUDE_NTFY_TOPIC` on your PC
(or as an environment variable in your cloud environment, with `ntfy.sh` allowed).
