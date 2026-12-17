---
name: ui-build
description: How to build a web or mobile screen — design system only, approved design, all states, i18n and right-to-left, accessibility, privacy, performance and screenshots. Use for any UI story.
---

# Building a screen

- **Design first:** build from the approved design or the mock in the plan (`ui-mocks` skill).
- **Design system only:** the project's components and tokens; no raw colours, sizes or fonts; no one-off
  copies of shared components.
- **Text:** every string in the translation files for each supported language; no hard-coded text.
- **Right-to-left** (if supported): logical properties (start/end), direction from the locale, mirror only
  directional icons.
- **Numbers, dates, money:** formatted for the locale.
- **States:** loading (skeleton matching the layout), empty (with a next action), error (with retry), offline.
- **Accessibility:** labelled inputs, visible focus, 4.5:1 contrast, 44 px touch targets, names for icon buttons.
- **Forms:** inline validation; API error codes shown as friendly translated messages.
- **Privacy:** never show data the viewer's role may not see.
- **Performance (web):** server rendering where it helps, optimised images, keep LCP under 2.5 s.

## Done
Self-check with `ui-quality`; end-to-end test per UI criterion; visual snapshots per language; accessibility
check passes; the PR has a **Design vs Built** section with screenshots (`ui-mocks` skill).
