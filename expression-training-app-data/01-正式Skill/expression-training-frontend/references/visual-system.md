# Visual System

## Contents

1. Observed visual direction
2. Design tokens
3. Typography
4. Surfaces and cards
5. Core components
6. Module accents
7. Dark focus shell
8. Visual QA

## 1. Observed visual direction

The recording shows a soft, mobile learning UI with a nearly white blue-gray canvas, white cards, dark navy text, thin separators, generous rounded corners, compact filters, and low-noise shadows. It alternates to a near-black navy focus mode for timed reading and speaking. Home/progress pages are information-dense but calm; focus pages remove navigation and emphasize a single task.

Use the following as a style direction, not a copy target:

- light neutral canvas and white surfaces;
- dark, almost-black heading text;
- blue progress and primary action;
- distinct pink, green, orange, and violet capability accents;
- capsule chips with filled active states;
- cards with 12-16 px rounding;
- icon tiles with lightly tinted backgrounds;
- sparse shadows and 1 px separators;
- large numerical progress and short uppercase micro-labels such as TODAY, CENTER, REVIEW.

Do not reproduce an observed logo, product name, exact content, or exact screen composition.

## 2. Design tokens

Use CSS variables or an equivalent theme object. Adjust hue for an original brand while preserving role relationships.

### Light shell

```css
:root {
  --color-canvas: #f4f6f8;
  --color-surface: #ffffff;
  --color-surface-muted: #f0f3f6;
  --color-surface-active: #eaf3ff;
  --color-ink: #141722;
  --color-ink-soft: #68707f;
  --color-ink-muted: #9aa2ad;
  --color-line: #e9edf1;
  --color-primary: #4f91dc;
  --color-primary-strong: #2d74c7;
  --color-primary-soft: #e8f2ff;
  --color-success: #55bd85;
  --color-success-soft: #e0f6e9;
  --color-warning: #e49a48;
  --color-warning-soft: #fff0dc;
  --color-danger: #ed7188;
  --color-danger-soft: #ffe8ed;
  --color-violet: #9c7be4;
  --color-violet-soft: #f0eaff;
}
```

### Dark focus shell

```css
[data-shell="focus"] {
  --color-canvas: #0d0e17;
  --color-surface: #191c29;
  --color-surface-raised: #202433;
  --color-ink: #fbfcff;
  --color-ink-soft: #a8afbf;
  --color-ink-muted: #747b8a;
  --color-line: #2f3444;
  --color-primary: #4f91dc;
  --color-record: #f1494d;
  --color-record-soft: #6d2935;
}
```

### Spacing, sizing, and motion

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-pill: 999px;
  --page-gutter: 16px;
  --header-height: 48px;
  --tabbar-height: 56px;
  --tap-target: 44px;
  --shadow-card: 0 2px 12px rgba(28, 45, 70, 0.05);
  --duration-fast: 160ms;
  --duration-standard: 240ms;
}
```

Use 4 px increments for vertical rhythm. Do not introduce arbitrary 7, 13, or 19 px gaps unless aligning to platform chrome or an asset.

## 3. Typography

Use the platform Chinese sans-serif stack and avoid custom fonts unless the product supplies a licensed font.

```css
--font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
```

Recommended roles at a 375 px viewport:

| Role | Size | Weight | Line height | Use |
|---|---:|---:|---:|---|
| Display score | 32-40 px | 700 | 1.05 | score, countdown, large progress |
| Page title | 24-28 px | 700 | 1.2 | module title |
| Section title | 18-20 px | 700 | 1.3 | card group and result sections |
| Card title | 16-18 px | 700 | 1.35 | exercise title |
| Body | 14-16 px | 400-500 | 1.55 | descriptions and content |
| Metadata | 12-13 px | 400-500 | 1.4 | duration, word count, tags |
| Micro-label | 11-12 px | 600 | 1.2 | TODAY, CENTER, REVIEW, status |

Keep letter spacing at 0. Use font weight, line height, and color to establish hierarchy. Do not scale font size with viewport width.

### Content reading card

- 18-22 px Chinese body text in focus mode;
- 1.8-2.0 line height;
- 24-28 px horizontal padding;
- visible title and compact structure hint;
- internal scroll only when the exercise explicitly requires long text;
- avoid justified text and dense multi-column layouts.

## 4. Surfaces and cards

### Page canvas

Use `--color-canvas` on the full scroll container. Reserve white for actionable surfaces, content cards, result cards, and intentional empty-state blocks.

### Standard card

```css
.card {
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  padding: var(--space-4);
  box-shadow: var(--shadow-card);
}
```

Use a 1 px line instead of a heavy shadow where the page already has many cards. Do not nest cards inside cards. Page sections should be unframed unless the content is a repeated item or a genuinely bounded tool.

### Card variants

- **Hero progress card**: one large progress number or ring, one support line, up to four task rows.
- **Capability card**: tinted icon tile, level badge, title, one-line method descriptor, progress cue.
- **Exercise card**: difficulty pill, duration/word count, title, excerpt, topic, circular play icon, right-aligned action.
- **Result card**: module pill, title, score ring or bars, evaluation status, next action.
- **Tool row**: 44-56 px icon tile, label, secondary description, right action.
- **Focus panel**: dark raised surface with timer, waveform, and fixed recording controls.

## 5. Core components

### Header

- 48-56 px content height plus top safe-area inset;
- centered page title for mini-program subpages;
- left back/close affordance;
- right reserved for platform menu or one low-priority action;
- avoid mixing several header actions.

### Bottom tab bar

Use four destinations, for example `首页 / 训练 / 成长 / 我的`. Each item has a 20-22 px icon and 11-12 px label. Active state uses the primary color and a slightly heavier label; inactive state is muted gray. Keep the bar opaque with a top border and safe-area padding.

### Level badge

Use a compact rectangular or pill badge, not a large decorative emblem. Pair `L1-L4` with an accent color and a human-readable capability title so the code is never the only information.

### Icon tile

44-52 px square with 10-12 px rounding and a pale module tint. Use one recognizable line icon or simple glyph. The tile carries category identity; do not add decorative illustrations that compete with the title.

### Chip and filter

```css
.chip {
  min-height: 36px;
  padding: 0 14px;
  border-radius: var(--radius-pill);
  white-space: nowrap;
}
.chip[aria-selected="true"] {
  background: var(--color-ink);
  color: var(--color-surface);
}
```

Use two rows only when the first is difficulty and the second is topic/scene. If a row exceeds the viewport, scroll horizontally and keep the selected item visible.

### Progress ring and bars

- Ring: 72-104 px on a hero card; 2-5 px stroke; center the numeric value.
- Inline bar: 4-8 px track height, 999 px radius, no animated layout shift.
- Use a legend or visible label; never encode status by color alone.

### Play action

Use a 44-52 px circular outline play control at the card edge. Pair it with a text action such as “开始训练” for clarity and accessibility. Do not make the entire card an ambiguous tap target without pressed feedback.

### Fixed result actions

Use a two-column bottom action row above the safe area: low-emphasis `再练一次` and primary `返回首页` or `查看复盘`. Keep both buttons equal in height, with the primary action visually stronger.

### Recording control

Use a large red circular control only during active recording. Surround it with a subtle active halo, and show explicit text states: `点击开始`, `录音中`, `已暂停`, `录音完成`. Provide separate `重录`, `暂停`, and `提交/下一步` controls in a stable bottom panel.

## 6. Module accents

Use one accent per capability across icon tile, badge, active progress, and small action label. Keep text contrast high by using a darker text role when the accent is pale.

| Capability role | Suggested accent | Light tint | Typical icon concept |
|---|---|---|---|
| Precise retelling | coral/pink | `--color-danger-soft` | book / document |
| Logical framework | mint green | `--color-success-soft` | nodes / flow |
| Situational response | amber/orange | `--color-warning-soft` | prompt / speech |
| Impromptu expression | violet | `--color-violet-soft` | spark / debate |
| Shared progress | blue | `--color-primary-soft` | chart / history |

The source UI uses pink, green, orange, violet, and blue in this role-based manner. The exact hues are replaceable; the semantic mapping is what makes the product scannable.

## 7. Dark focus shell

### Composition

1. Full-height navy background.
2. Close button at top left.
3. Centered stage title such as `READ · L1`, using an original label system in production.
4. Three-step progress indicator near the top: active red stage, neutral future stages, thin connectors.
5. One instruction line with a bold action phrase and muted qualifier.
6. Progress bar with a white circular remaining-time value at the right.
7. Large white reading card or dark bordered prompt panel.
8. Bottom button or raised recording panel.

### Focus rules

- Hide bottom navigation and nonessential platform content.
- Use a single dominant reading/speaking task.
- Preserve stage position when scrolling or changing timer values.
- Make the “skip” or “exit” action visible but secondary.
- Keep text and controls above the home indicator/safe area.
- Use red for recording state, blue for time/progress, white for content, and muted gray for future stages.

### Focus panel controls

The recording panel should be a stable 220-260 px high surface on a 375-430 px viewport, with:

- numeric elapsed time;
- short status/helper text;
- waveform placeholder or live amplitude;
- one large central record/stop button;
- two side actions with fixed widths;
- explicit disabled state while processing.

## 8. Visual QA

Check a 320 px, 375 px, and 430 px viewport. Confirm:

- long Chinese titles wrap within cards without changing action alignment;
- chips do not shrink text below readable size;
- score rings and timers keep stable dimensions;
- muted text remains readable against the pale canvas;
- dark focus card text has at least a comfortable high-contrast treatment;
- focus mode does not accidentally inherit the light-shell tab bar;
- bottom buttons do not hide the last list item;
- all accent colors remain distinguishable for color-vision differences through labels/icons;
- loading skeletons use the same radii and vertical rhythm as loaded cards.
