---
name: ui-mocks
description: Adds a "Design vs Built" section to UI pull requests — a mock or approved design before coding, and real screenshots of the built screens in every language and screen size after. Use for any story that adds or changes screens.
---

# UI mocks and screenshots in the PR

Goal: the reviewer sees what the screen should look like next to what was built, without running the app.

## Where the look and feel comes from (in this order)
1. What the human asked for in the story, issue comments or chat ("make the cards bigger", "like screen X").
2. Approved design screens (`docs/design/screens/`, design-tool exports).
3. The project's design system and UI spec (tokens, typography, components, patterns, tone of copy).
4. Existing screens in the app, for consistency.
Never invent a new visual style. If these sources disagree, follow the higher one and note the conflict.
If the human asks for options, make 2–3 mock variants side by side and let them pick.

## 1. Before code: the target design
- **Approved design exists** (design tool export, image in the repo, linked in the story): use it.
  Ask the human once to export the screens as PNG into `docs/design/screens/` if only a link exists.
- **No approved design:** make a quick mock as a self-contained HTML page `docs/mocks/<id>/<screen>.html`
  using the project's design tokens and components (colours, fonts, spacing), real copy in every language,
  and sample data (no real personal data). Screenshot it to PNG.
- Show the mock in the plan. For new screens or big layout changes, a human approves the mock before code
  (under autopilot: note it as an assumption in the PR instead, and the reviewer decides).

## 2. After code: screenshots of what was built
- Take screenshots with the project's end-to-end tool (e.g. Playwright) from the running app with seed data:
  every new or changed screen × each supported language (e.g. Arabic RTL and English) × phone (390 px) and
  desktop (1440 px). Include the important states: loading, empty, error, and the main success state.
- Save them small (PNG, ≤ 300 KB each; crop to the relevant area) under `docs/pr-assets/<id>/`, named
  `<screen>-<lang>-<width>-<state>.png`, and commit them on the story branch.

## 3. In the PR description
Add a **Design vs Built** section. Reference images by their path on the branch so GitHub shows them:
`![home-ar-390](../blob/<branch>/docs/pr-assets/<id>/home-ar-390-default.png?raw=true)`

| Screen | Design | Built (ar, 390) | Built (en, 1440) |
| --- | --- | --- | --- |
| Home | ![](…/design/screens/home.png?raw=true) | ![](…?raw=true) | ![](…?raw=true) |

Below the table, list every intentional difference from the design and why.

## Rules
- Screenshots come from the real running app, never edited.
- No real personal data, tokens or secrets on screen.
- The `ui-reviewer` compares Design vs Built; an unexplained difference is a finding.
- After merge, `docs/pr-assets/` may be cleaned up by a periodic chore PR to keep the repo small.
