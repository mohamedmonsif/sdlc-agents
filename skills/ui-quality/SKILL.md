---
name: ui-quality
description: How to judge whether a screen meets a professional design bar — compare with the approved design, then check hierarchy, spacing, alignment, typography, right-to-left, states, accessibility and copy. Use when reviewing UI or self-checking a screen.
---

# UI quality

## 1. Gather
Screenshots in each supported language at phone (390 px), tablet (768 px) and desktop (1440 px), plus the
approved design and the project's UI spec.

## 2. Compare with the design
Same layout, order and grouping; same components and variants; sizes within ±2 px; colours and radii from tokens.

## 3. Check the craft
- **Hierarchy:** squint test — the most important item and the primary action stand out first.
- **Spacing:** only scale values; equal gaps between equal siblings; consistent section rhythm.
- **Alignment:** shared start edges; numbers end-aligned in tables and breakdowns.
- **Typography:** the scale from the spec; Arabic and other scripts with enough line height, no letter-spacing.
- **Right-to-left:** mirrored layout, directional icons flipped, logos, maps and media not mirrored.
- **States:** loading, empty, error, disabled and focus all designed and readable.
- **Accessibility:** contrast ≥ 4.5:1, 44 px targets, labels, keyboard use.
- **Copy:** clear verbs on buttons ("Send request", not "Submit"), no placeholder text, consistent terms.

## 4. Report
Verdict (Ready / Needs polish / Off-design). Blocking issues first: screen area, the rule or token broken,
and the fix — concrete ("title is 17 px; spec says 15 px semibold"), never vague. Then up to 5 polish items.
