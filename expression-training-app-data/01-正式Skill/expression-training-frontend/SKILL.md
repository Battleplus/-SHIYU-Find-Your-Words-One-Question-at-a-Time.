---
name: expression-training-frontend
description: Design or implement the frontend of a Chinese expression-training mini-program inspired by a calm, card-based learning product: light discovery and progress screens, a dark focused practice mode, modular level-based training, filters and content taxonomy, timed audio exercises, feedback pages, and mobile-first WeChat layouts. Use when Codex needs UI specifications, design tokens, page architecture, component systems, information architecture, interaction states, frontend code, prototypes, visual QA, or UX critique for this product category. Preserve the visual grammar while creating original branding, copy, content, and assets rather than cloning a competitor.
---

# Expression Training Frontend

Create a quiet, high-contrast training interface for Chinese university students and early-career users. Treat the interface as two coordinated shells:

- **Light library shell**: discovery, home, progress, lists, taxonomy, and result review.
- **Dark focus shell**: timed reading, recording, summary, and other high-attention exercises.

Read the references selectively:

- `references/visual-system.md`: colors, typography, spacing, surfaces, components, responsive tokens, and visual QA.
- `references/information-architecture.md`: navigation, page inventory, training levels, categories, card schemas, and layout wireframes.
- `references/interaction-patterns.md`: state machines, timers, recording controls, scrolling, loading, errors, accessibility, and mini-program implementation.

For a complete frontend feature, read all three.

## Build with this visual grammar

1. Start from the content shell: a pale blue-gray page background, white rounded surfaces, dark ink text, restrained shadows, and one capability accent per module.
2. Keep a stable bottom tab bar on primary light-shell pages. Reserve the full-screen dark shell for a single focused task.
3. Use a clear vertical hierarchy: page title -> section label -> one primary card or list -> one next action.
4. Use compact pills and chips for filters and taxonomy. Use filled dark pills for the active filter, pale pills for inactive filters, and a horizontal scroll when categories exceed one line.
5. Make every training card scannable in under two seconds: icon/level, title, supporting descriptor, metadata, and one obvious action.
6. Use a single strong action per state. On list cards, use an outlined circular play icon plus a text action; on results, use a fixed bottom retry/return pair.
7. Use large stable numeric progress indicators for time, score, level, and task completion. Never let number changes shift adjacent controls.
8. Keep Chinese text legible at mobile widths. Do not use microscopic gray text for essential instructions or status.
9. Recreate the interaction model, not competitor pixels. Use original names, copy, illustrations, icons, and content.

## Choose the correct page mode

Use the light shell for browsing and reflection. Use the dark shell when the user must remember, speak, or respond under a timer. Explain the mode transition with a consistent close/back affordance and a stage indicator.

For any page, specify:

- shell and safe-area treatment;
- header and bottom navigation ownership;
- content width, side gutters, and scroll region;
- primary action and fixed-action behavior;
- loading, empty, disabled, error, and completed states;
- typography hierarchy and color role;
- keyboard, microphone, network, and backgrounding behavior where relevant.

## Implement responsive constraints

- Design for WeChat mini-program widths around 320-430 CSS px; use safe-area insets.
- Use a 4 px base spacing scale, 16 px page gutters, 12-16 px card padding, and 8-16 px radii as specified in the visual reference.
- Keep bottom actions above the safe-area inset and never allow them to cover scrollable content.
- Use fixed aspect ratios or min-heights for cards, timers, play buttons, progress rings, and recording controls so dynamic text cannot reflow the layout.
- Prefer CSS/grid/flex and native mini-program components over canvas for text-heavy screens.
- Use vector icons from the existing icon library where available; provide labels or tooltips for unfamiliar icons.

## Design content categories as navigation, not decoration

Separate:

- **capability**: precise retelling, logical framework, situational response, impromptu expression;
- **difficulty**: simple, medium, advanced, difficult, expert;
- **scene**: workplace, campus, daily life, interview, presentation, collaboration;
- **topic**: psychology, history, philosophy, business, technology, literature, social life;
- **progress**: not started, in progress, completed, due for review;
- **mode**: viewpoint, keyword, timed reading, structured answer, multi-turn.

Display only the filter dimension that helps the current decision. Do not put every taxonomy in one crowded row.

## Verify frontend work

Before handoff, inspect at least one narrow and one wide mobile viewport. Verify:

- text does not clip or overlap;
- active chips remain readable;
- cards have stable height while loading and while metadata changes;
- bottom tabs and fixed actions respect safe areas;
- dark focus text has sufficient contrast;
- timer and recording states are obvious without color alone;
- skeletons and empty states preserve the final layout;
- scroll position and back behavior are predictable;
- all controls have an accessible label and a disabled/error state.

When the task is frontend implementation, run the project's existing checks and use screenshots or browser automation for visual QA when available.
