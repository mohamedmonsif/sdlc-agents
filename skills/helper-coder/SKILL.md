---
name: helper-coder
description: Hand a developer part of a story to another AI coding tool when Claude plan usage is high — Antigravity CLI (`agy`) from 70%, OpenCode with a free model as the last option from 90% — while Claude keeps planning, reviewing and verifying. Used by deliver-story step 2; also explains the one-time setup.
---

# Helper coder (hybrid mode)

Claude stays the lead and the quality gate. Only the **developer** work of a part (the most tokens) may go to
the helper. Tests, reviewers, the spec-verifier and the PR stay exactly the same, so quality does not drop.

## Settings (`.claude/sdlc-settings.md`)
```
Helper coder: agy        # agy | off
Helper switch at: 70%    # Claude plan usage (5-hour or weekly, whichever is higher)
Helper parts: backend, web, other    # parts the helper may build; never money or security stories
Helper approve flag: <flag>          # agy's auto-approve flag for headless edits, recorded by setup
Last-resort helper: opencode         # opencode | off
Last-resort at: 90%
Last-resort command: opencode run -m opencode/deepseek-v4-flash-free   # recorded by setup
```
Default when not set: **off** for both.

## The ladder (Claude usage = the higher of the 5-hour and weekly numbers)
| Usage | Who builds developer parts | Claude does |
| --- | --- | --- |
| under 70% | Claude developer agents | everything |
| 70–89% | Antigravity (`agy`); OpenCode if agy fails or is out of quota | plan, tests, reviews, verify, PR |
| 90–96% | OpenCode (last resort); agy if OpenCode fails | finishes the **current** story only: tests, code review, verify, PR. No new story starts. |
| 97% and over | nobody | checkpoint, notify `Autopilot paused: Claude at <n>%, resets <time>`, stop |


## 1. Decide who builds a part (before starting each developer)
Use the helper only when all are true, otherwise use the Claude developer agent as normal:
1. `Helper coder` is not off, and the part is in `Helper parts`.
2. The story does not touch a sensitive area (`Sensitive areas` in the settings: money, identity and permissions, personal data, security, CI).
3. Usage is at or over the switch point: read `~/.claude/sdlc-usage.json`; take the higher of `five_hour` and
   `seven_day`. If the file is missing or `at` is older than 15 minutes, usage is unknown → use Claude.
4. The tool for this level of the ladder answers `--version` (installed on this machine; cloud sessions
   usually have neither). If it does not, try the other helper; if neither works, use Claude under 90%,
   otherwise checkpoint and pause.

Re-read the usage file before every developer start and every fix round, so the ladder follows usage as it climbs.

**Quota memory:** when a helper stops because its quota or rate limit ran out (its error mentions quota, limit,
429 or resource exhausted), write `~/.claude/sdlc-helper-state.json` as `{"<tool>_out_until": <epoch seconds>}`:
the reset time if the error gives one, otherwise 5 hours from now. While that time is in the future, skip that
tool and go straight to the other one (at 70–89%, agy out → OpenCode free model). Read the file before each
helper choice; delete the key once the time has passed. Note it in the PR: `Helper: OpenCode (agy quota out)`.

## 2. Brief the helper
Write the brief to a file **outside the repo** (`<tmp>/helper-<id>-<part>.md`), never into the worktree:
- The story ID, its acceptance criteria for this part, its plan section and the contract between parts.
- The worktree's absolute path and branch.
- The whole "How you work" list and the Report block from this plugin's matching developer agent
  (`agents/<part>-developer.md`, or `agents/developer.md`), plus the Quiet runs section of `testing-strategy`.
- The Never list from `AGENTS.md` in the repo (copy `templates/AGENTS.md` into the repo in the story PR if missing).
- "End your answer with the Report block only."

## 3. Run it (in the background, with a time limit)
Antigravity:
```
cd <worktree> && timeout 45m agy -p "$(cat <brief>)" <Helper approve flag> --output-format json \
  > <tmp>/helper-<id>-<part>.json 2> <tmp>/helper-<id>-<part>.err; echo "exit=$?"
```
OpenCode (last resort):
```
cd <worktree> && timeout 45m <Last-resort command> "$(cat <brief>)" \
  > <tmp>/helper-<id>-<part>.out 2> <tmp>/helper-<id>-<part>.err; echo "exit=$?"
```
OpenCode free models are weaker: give it **one part at a time** (never several in parallel) and keep the brief
to that part's criteria only.
Read only the Report block from the output (and the last 20 lines of `.err` if exit ≠ 0). Never paste the whole output.

## 4. Guard check (always, before using its work)
In the worktree:
- `git status --porcelain` and `git diff --name-only <story-branch>...HEAD`: every changed file must belong to
  this part. Any change to `.github/`, `.claude/settings.json`, `AGENTS.md`, `CLAUDE.md`, `.env*` or a test
  that was deleted or skipped → reset those files (`git checkout <story-branch> -- <file>` or delete new ones)
  and note it in the PR.
- No push happened: the worktree branch must not exist on the remote.
- Uncommitted changes → commit them with the story ID.
Then continue at `deliver-story` step 3 as if a Claude developer had finished.

## 5. Fixes and failures
- Test failures or review BLOCKERs on a helper part go back to the helper with only the failure lines, using
  the same round limits (3 test rounds, 2 review rounds).
- A helper hangs (timeout), asks for sign-in, hits its quota or exits with an error: try the other helper once;
  if that fails too, use the Claude developer when usage is under 90%, otherwise checkpoint, notify
  `Helper failed on <ID>: <reason>`, and stop the story.
- `code-reviewer` always runs on a helper part, even on small stories.

## 6. Record it
- PR description: `Built by: <Antigravity CLI | OpenCode (<model>)> (<parts>); planned, reviewed and verified by Claude.`
  Add the label `helper-built` so the human knows to look a little closer.
- Helper tokens do not count toward the Claude token budget; write `Helper: <parts>` next to `Token use`.

## One-time setup (the human does these; agents never edit Claude settings)
1. Install Antigravity CLI and sign in once interactively: run `agy` and choose Google sign-in.
2. Run `agy --help`, find the flag that lets a headless run edit files and run commands without asking,
   and put it in `Helper approve flag`. Test: in a scratch folder, `agy -p "create hello.txt with hi" <flag>`.
3. Copy `scripts/usage-statusline.js` from this plugin to `~/.claude/` and add to `~/.claude/settings.json`:
   `"statusLine": {"type": "command", "command": "node ~/.claude/usage-statusline.js"}`.
   Restart Claude Code; the status line shows `5h n% · week n%` after the first reply.
4. Check that your Google plan's terms allow running `agy -p` from a script for your own work.
5. Last resort (optional): install OpenCode, run `opencode` once and connect "OpenCode Zen"; pick a free model
   with `/models` (DeepSeek V4 Flash Free is a good coder). Run `opencode run --help`, then test in a scratch
   folder: `opencode run -m opencode/<free-model> "create hello.txt with hi"`. If it stops to ask permission,
   allow edits and shell commands for headless runs in OpenCode's own config. Put the working command in
   `Last-resort command`. **Free models may use what you send for training:** read the model's data terms
   before sending private code.
