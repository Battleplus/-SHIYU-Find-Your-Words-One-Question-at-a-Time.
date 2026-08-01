# Interaction Patterns

## Contents

1. State model
2. Focus-stage behavior
3. Recording and audio
4. Lists, filters, and scrolling
5. Loading and errors
6. Accessibility and safety
7. Mini-program implementation
8. Visual QA checklist

## 1. State model

Represent UI states explicitly. Avoid making a single boolean such as `loading` control all content.

### List state

```ts
type ListState =
  | { kind: "loading" }
  | { kind: "ready"; items: ExerciseCard[]; filters: Filters }
  | { kind: "empty"; filters: Filters }
  | { kind: "error"; retryable: boolean; message: string };
```

### Attempt state

```text
idle -> permission-check -> ready -> preparing -> recording -> paused
     -> stopping -> uploading -> transcribing -> evaluating -> result
```

Terminal alternatives are `cancelled`, `technical-error`, `unscorable`, and `deleted`. Keep technical failure separate from a poor learner result.

## 2. Focus-stage behavior

### Stage shell

The source flow uses a three-step focus indicator for read, repeat, and summary. Preserve this mental model while using original labels if needed:

1. active stage uses a filled accent circle and label;
2. completed stage uses a completed/neutral state;
3. future stage uses an outlined circle;
4. connectors remain stable and never move as labels change.

### Timed reading

- Show a plain-language instruction and a numerical remaining value.
- Hide or visually reduce the reference text after the timer ends only if the exercise contract requires recall.
- Make scroll within the reading card possible without moving the stage header or timer.
- Make `跳过/结束` secondary and accessible.
- If the user backgrounds the mini-program, pause or terminate according to the exercise contract and explain the result.

### Preparation

- Show the current topic and allowed scaffold.
- Make preparation time and recording time separate states.
- Do not start recording silently after a countdown without a visible permission and state cue.

### Recording

- Central record button is the only dominant control.
- Side controls use fixed widths and labels, not icon-only controls.
- Show elapsed time and suggested range.
- Keep waveform motion subtle; audio amplitude must not resize the panel.
- Use vibration only where the platform and user settings permit.

### Completed recording

- Replace `暂停` with `下一步/提交` and keep `重录` in the same position.
- Preserve playback before submission when it helps user confidence.
- Disable submit while upload or evaluation is pending; show progress and retry options.

### AI processing

- Keep the user's prompt and recording state visible while evaluating.
- Show a determinate stage such as “正在分析录音” rather than an unexplained modal spinner.
- If analysis times out, preserve the attempt and offer retry without consuming a practice credit.

## 3. Recording and audio

### Permission

Before the first recording, use a compact explanatory panel:

- why microphone access is needed;
- whether audio is stored;
- whether audio is used for model improvement;
- how to delete it;
- a test button.

Do not ask for permission on app launch before the user understands the practice action.

### Audio quality feedback

Detect and surface silent input, clipping, excessive noise, too-short response, device interruption, and low transcription confidence. Use a non-scoring recovery state and offer rerecord. Never present a low-quality recording as a low speaking score.

### Playback

Use two labeled controls for replay variants, such as retelling and summary. Controls require a stable 44 px height and a visible play/pause state. Keep playback within the result page; do not unexpectedly navigate away.

## 4. Lists, filters, and scrolling

### Horizontal chip rows

- Use `scroll-x` with no wrapping inside each row.
- Add an end fade or partial next chip to signal horizontal scrolling, but do not obscure the selected chip.
- Restore the last scroll offset after returning from a detail page when feasible.
- Keep chip labels short; move explanations to a filter sheet or subtitle.

### Content list

- Use a stable card min-height based on the longest expected title/excerpt.
- Reserve a fixed column for play icon/action so text never collides with it.
- Mark completed and in-progress states with icon + label, not color only.
- Use finite pagination or explicit “no more” text; avoid an endless blank footer.

### Framework carousel

Use a horizontally scrollable framework card only when the neighboring card preview improves choice. Show a position indicator and preserve the selected framework in the level selector below.

### Pull-to-refresh

Keep it on light library/progress pages. Disable or make it inert in an active focus attempt.

## 5. Loading and errors

### Skeletons

Build skeletons from the same card geometry: title bar, metadata bars, excerpt lines, action circle, icon tile, level badge placeholder, and ring/bar placeholder. Avoid a full-page spinner when the header and navigation can render immediately. Use progressive section hydration and clear retry states.

### Empty states

Every empty state contains a short cause, one next action, and a nearby alternative. Examples: clear filters, choose a scene, start the baseline, or view scheduled review.

### Error states

Use a compact inline alert for recoverable list errors and a full focus recovery panel for recording/evaluation errors. Preserve user input and attempt ID.

### Entitlement/limit state

When attempts are limited, explain the remaining count near the action. Do not block the entire page with an upsell before the user sees the task. Keep upgrade CTA secondary to a legitimate free path where applicable.

## 6. Accessibility and safety

- All controls need accessible names in Chinese.
- Do not rely on red, green, orange, or violet alone for status; pair with text, icon, or pattern.
- Keep touch targets at least 44 x 44 CSS px.
- Respect reduced motion and mute settings.
- Provide a no-timer or extended-time mode where the learning goal allows it.
- Provide transcript editing and text-only practice when speech is unavailable or undesirable.
- Keep instructional copy concise and avoid shame language after low scores.
- Make destructive actions such as delete recording explicit and reversible where possible.
- Avoid public recording previews, rankings based on voice quality, or personality claims.

## 7. Mini-program implementation

### Component boundaries

Recommended component tree:

```text
AppShell
  LightShell
    MiniHeader
    ScrollPage
    SectionHeader
    ChipRow
    DailyTaskCard
    CapabilityCard/Row
    ExerciseCard
    FixedTabBar
  FocusShell
    FocusHeader
    StageStepper
    TimerBar
    ReadingCard/PromptPanel
    RecordingPanel
    FocusFooter
  ResultShell
    ScoreSummary
    CoachCard
    PlaybackControls
    DimensionList
    FixedResultActions
```

Keep shell-level safe area and navigation logic out of individual cards. Cards receive data and callbacks, not route manipulation.

### Data contracts

Use stable view models for UI rendering. Do not bind raw API response shapes directly into deeply nested components. Normalize level, status, accent, labels, and action state at the page-model layer.

### Performance

- Lazy-load long content lists and audio player code.
- Cache immutable exercise metadata and framework definitions.
- Preload only the next likely screen or audio asset.
- Avoid large canvas screenshots or background blur on low-end devices.
- Keep animations transform/opacity based; do not animate card height during score updates.
- Use server pagination for large catalogs.

### WeChat-specific behavior

- Apply `env(safe-area-inset-bottom)` or the platform equivalent to fixed bars.
- Handle `onHide`, `onShow`, and interruption events for microphone recording.
- Use platform audio APIs with explicit start/stop/error callbacks.
- Keep route transitions shallow enough for the mini-program stack; use a shared attempt store for focus stages.
- Do not assume a network connection during recording; queue upload and show recoverability.
- Keep platform menu and navigation affordances visually separate from product controls.

### Routing

Use route parameters for capability, filters, attempt ID, stage, and result. Keep stage transitions in one attempt controller so back navigation cannot create duplicate attempts.

## 8. Visual QA checklist

### Light shell

- canvas is pale and surfaces are clearly separated;
- page title and section labels have a predictable hierarchy;
- daily hero card does not become too tall on small phones;
- two-column capability tiles remain readable at 320 px;
- chip rows scroll without clipping the active state;
- exercise action column aligns across cards;
- bottom tabs do not cover content.

### Dark shell

- close control is reachable and clearly different from stop/record;
- stage indicator remains fixed while the content card scrolls;
- numeric timer does not shift the progress bar;
- reading text fits inside its white card and has comfortable line height;
- recording panel remains stable when waveform or numbers update;
- retry/next actions are always visible or reachable.

### Result

- score and outcome appear above the fold;
- feedback sections expand without changing the fixed action row position;
- replay controls expose which recording is playing;
- low-confidence and technical-failure states are distinguishable;
- all long Chinese titles wrap inside their card.
