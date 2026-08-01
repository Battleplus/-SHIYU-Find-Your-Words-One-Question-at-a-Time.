# Information Architecture

## Contents

1. Navigation model
2. Page inventory
3. Training hierarchy
4. Taxonomy and filter grammar
5. Card content schemas
6. Layout wireframes
7. Route and state model

## 1. Navigation model

Use a four-tab primary navigation on light pages:

```text
首页 / 训练 / 成长 / 我的
```

The exact labels may be localized or renamed, but keep the user mental model:

- **Home**: what to do next today;
- **Training**: browse the complete capability library;
- **Growth**: evidence of change and review;
- **Me**: preferences, permissions, privacy, and account.

The source app's home, training, growth, and profile tabs should be understood as a useful information hierarchy, not copied labels or icons.

## 2. Page inventory

### Home / Today

Order content from immediate action to broader discovery:

1. compact top header and streak/continuity signal;
2. daily task hero card with `x/y` completion and progress ring;
3. four task rows with checked or open state and XP/reward metadata;
4. remaining attempt or entitlement line;
5. “开始训练” section header with a training-center link;
6. two-column capability cards;
7. tools or saved practice entry points;
8. fixed bottom navigation.

Use a 2-column grid only for compact capability tiles. Do not put long exercise content in two columns on a phone.

### Training center

Order from context to curriculum:

1. top header;
2. horizontally scrolling special-scene rail;
3. center section title and subtitle;
4. one full-width capability row per level;
5. recent training row or continue entry;
6. training tools grid;
7. bottom navigation.

Each capability row should show level, title, descriptor, content count or progress, a small progress cue, and a right-arrow action.

### Capability list

Use for precise retelling, scenario response, and other large catalogs.

1. back header with capability title and optional upload/import action;
2. difficulty chip row;
3. topic/scene chip row;
4. repeated exercise cards;
5. finite-list empty state or pagination marker.

The source flow uses a light gray canvas, white stacked cards, difficulty pills, topic pills, word count and duration metadata, a circular play icon, and a right-aligned “start” action. Keep this scanning pattern.

### Framework map

Use for PREP/STAR/SCQA-like structured practice:

1. map header and horizontal framework carousel;
2. context segment: workplace / campus / daily life;
3. level selector from visible scaffold to no scaffold;
4. exercise list with recommended state and estimated duration;
5. start arrows.

Show framework maturity as `keyword -> original text -> scenario -> no scaffold`, not only as a locked/unlocked level.

### Situational response

Use a scene-progress header followed by cards:

1. capability title and one-line method;
2. scene summary: total, completed, remaining;
3. scene tabs or cards, for example clarify / refuse / coordinate;
4. repeated prompt cards with type pill, title, play icon, completed state, and start/retry action.

Keep the amber/orange accent associated with situational practice, but allow an original palette.

### Impromptu expression

Use a violet-leaning debate/discussion page with an explicit recipe:

1. capability title and mode badge;
2. segmented mode control: viewpoint / keywords;
3. three-step “how to practice” card;
4. horizontally scrolling topic chips;
5. debate prompt cards with difficulty, hint, topic, and start action;
6. recent conversation entry or empty state.

Never hide the conversation recipe behind an icon. The source UI makes the 1-minute position plus AI follow-up structure visible before the list.

### Focus training

Use a separate dark route or full-screen mode. Suggested route states:

```text
/focus/read
/focus/repeat
/focus/summary
/focus/result
```

Each state owns the stage indicator and keeps a predictable next action. Do not retain the light tab bar.

### Feedback/result

Use a light review route:

1. result header;
2. module label and exercise title;
3. large score ring and outcome label;
4. AI coach row;
5. time and delivery controls;
6. recording replay actions;
7. dimension bars/cards;
8. fixed retry and return/review actions.

The source result flow reveals detail progressively as the user scrolls. Keep the score summary above the fold and advanced dimensions below it.

### Growth

Order as:

1. continuity and daily task cards;
2. history, badges, ranking, partner shortcuts;
3. level/XP progress bar;
4. review entrance: calendar, achievements, experience details.

Make “skill evidence” primary in a new product; social comparison is secondary and opt-in.

### Me

Include profile, goal, microphone/audio settings, accessibility, privacy/retention, subscription, notifications, help, and data deletion. Keep this page operational rather than promotional.

## 3. Training hierarchy

Keep four capability families visible and progressively more interactive:

| Level | UI title role | Training shape | Suggested accent |
|---|---|---|---|
| L1 | Precise retelling | timed input -> retell -> compress | coral/pink |
| L2 | Logical framework | choose structure -> speak -> check elements | green |
| L3 | Situational response | scene -> prompt -> timed response | amber/orange |
| L4 | Impromptu expression | viewpoint -> AI follow-ups -> adapt | violet |

Use the level badge consistently in home tiles, training rows, list headings, focus headers, and results. Pair it with a plain-language title.

## 4. Taxonomy and filter grammar

### Dimensions

```text
Capability: retelling / structure / situation / impromptu
Difficulty: simple / medium / advanced / difficult / expert
Context: workplace / campus / daily life
Topic: people / history / philosophy / business / psychology / literature / society / technology
Mode: text / audio / viewpoint / keywords / multi-turn
Progress: all / new / in-progress / completed / review-due
```

### Display rules

- Show difficulty before topic on content lists because it determines task choice.
- Show context before topic on scenario pages because it matches the user's real need.
- Show mode as a segmented control when it changes the exercise mechanics.
- Show progress as a filter only when the list is long enough to justify it.
- Preserve the selected chip in the scroll position and URL/page state.
- Do not show more than two horizontal chip rows above the first content card on a 375 px viewport.
- Provide a “clear filters” action once a non-default filter is selected.

### Empty and no-result states

State the filter outcome in one sentence, show a clear-filters action, and offer a nearby category. Never leave a blank canvas with only a spinner.

## 5. Card content schemas

### Daily task card

```ts
type DailyTaskCard = {
  completed: number;
  total: number;
  progress: number;
  tasks: { label: string; done: boolean; reward: string }[];
  remainingAttempts?: string;
  entitlementAction?: string;
};
```

### Capability row

```ts
type CapabilityRow = {
  level: "L1" | "L2" | "L3" | "L4";
  title: string;
  descriptor: string;
  count?: string;
  progress?: number;
  stageLabel?: string;
  action: "open" | "continue";
};
```

### Exercise card

```ts
type ExerciseCard = {
  id: string;
  difficulty: string;
  durationLabel: string;
  wordCountLabel?: string;
  title: string;
  excerpt?: string;
  context?: string;
  topic?: string;
  status: "new" | "in-progress" | "completed" | "review";
  action: "start" | "retry" | "review";
};
```

### Debate prompt card

```ts
type DebateCard = {
  title: string;
  hint?: string;
  topic: string;
  difficulty: string;
  mode: "viewpoint" | "keywords";
  action: "debate";
};
```

## 6. Layout wireframes

### Home

```text
safe-area + centered title                         [menu]
streak pill
┌──────────────────────────────────────────────┐
│ TODAY · 今日任务                 2/4   ring  │
│ completed task row                 +3         │
│ open task row                      +3         │
│ ...                                           │
│ remaining attempts             upgrade/link   │
└──────────────────────────────────────────────┘
开始训练                                      全部
┌───────────────┐  ┌───────────────┐
│ icon L1       │  │ icon L2       │
│ title         │  │ title         │
│ method        │  │ method        │
└───────────────┘  └───────────────┘
bottom tabs
```

### Content list

```text
back + page title                          upload/import
difficulty chips ->
topic chips      ->
┌──────────────────────────────────────────────┐
│ difficulty   words · duration            play │
│ exercise title                               │
│ two-line excerpt                              │
│ #topic                              start ->  │
└──────────────────────────────────────────────┘
repeat
```

### Focus

```text
close                    READ · L1             platform menu
● stage 1  —  ○ stage 2  —  ○ stage 3
bold instruction + muted explanation
progress track                            48
┌──────────────────────────────────────────────┐
│ title                                         │
│ structure hint                                │
│                                                │
│ reading content                               │
└──────────────────────────────────────────────┘
skip / bottom recording panel
```

### Result

```text
back                         feedback
┌──────────────────────────────────────────────┐
│ module pill                                  │
│ title                                        │
│ score ring       outcome                     │
└──────────────────────────────────────────────┘
┌──────────────────────────────────────────────┐
│ AI coach                                     │
└──────────────────────────────────────────────┘
recording replay controls
dimension bars
fixed retry / return
```

## 7. Route and state model

Keep URL/page parameters explicit so deep links and back navigation are deterministic:

```text
/home
/training
/training/:capability?difficulty=&topic=&progress=
/framework/:framework?context=&level=
/scenario?scene=&status=
/impromptu?mode=&topic=
/focus/:stage?attemptId=
/result/:attemptId
/growth
/me
```

For every list route, preserve filters, scroll position where practical, and a return path. For every focus route, preserve attempt ID and stage state; do not recreate an attempt on back unless the user explicitly chooses restart.
