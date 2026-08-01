# Product Blueprint

## Contents

1. Product definition
2. Source observations
3. Audience and jobs-to-be-done
4. Product architecture
5. Complete page inventory
6. Key journeys and states
7. Experience improvements
8. Metrics and experiments
9. Roadmap

## 1. Product definition

Build a mobile-first AI expression coach for Chinese university students and professionals in their first five working years. Help learners communicate clearly under realistic academic, recruiting, and workplace pressure through short practice, evidence-backed feedback, focused retries, and spaced review.

Primary promise: **turn “I know what I mean” into “I can say it clearly when it matters.”**

Do not position the product as treatment for social anxiety, a personality changer, or a substitute for a teacher, therapist, interviewer, or manager.

Recommended initial wedge: structured answers for interviews, project presentations, meeting participation, and workplace requests. These scenes are frequent, measurable, and easier to monetize than generic “expression improvement.”

## 2. Source observations

The source recording showed a Chinese mini-program with the following confirmed structure. Treat this as competitor research, not a specification to clone.

### Home and motivation

- Daily task card with completed tasks, progress percentage, remaining attempts, XP, and membership prompt.
- Consecutive-day streak.
- Training modules and a training-center entry.
- Bottom navigation for home, training, growth, and profile.

### Training center

- Special zones such as social discomfort, gentle rebuttal, and interview-oriented practice.
- Four main capabilities: precise retelling, logical frameworks, situational response, and impromptu expression.
- Content filters by difficulty and topic.

### L1 precise retelling

- Content list shows title, excerpt, word count, estimated duration, topic, difficulty, and start action.
- Observed topic tags include introvert-oriented content, historical figures, philosophy and ethics, business and economics, psychology and life, growth reflections, literary classics, and social phenomena.
- Three-step attempt: timed silent reading, recorded retelling, then a one-sentence summary of at most 30 Chinese characters.
- Reading content becomes unavailable after the timed phase.
- Retelling suggests 40-60 seconds and provides a light reference structure.
- Summary prompts the learner to keep the core view and remove examples and detail.
- Result page includes an overall score, AI coach area, time control, filler-word statistics, recording playback, six-dimension scoring, retry, and home return.

### Growth

- Level and XP progress.
- History, badges, ranking, and partners.
- Training calendar, achievement sharing, and XP details.

### L2 logical frameworks

- Framework map including PREP and a horizontally browsable set of other frameworks.
- Context filters for workplace, campus, and daily life.
- Levels from keywords and original-text support to scenario prompts and no scaffold.
- PREP is represented as point, reason, example, and repeated point.

### L3 situational response

- Scenario groups such as “ask one more question” and “say no decisively.”
- Observed topics include clarifying customer information, analyzing data, summarizing a discussion, cross-department coordination, preparing a thesis proposal, refusing chores, and declining requests to do someone else's work.
- Practice screens show the current topic, a reference structure, timed preparation or recording, retry, and submit.

### L4 impromptu expression

- Viewpoint and keyword modes.
- One-minute position statement followed by up to three AI questions.
- Categories include business and economics, psychology and life, technology, philosophy and ethics, classic debates, social phenomena, and historical figures.
- Topics use moral dilemmas, growth debates, historical interpretation, AI ethics, recommendation algorithms, and workplace AI use.

## 3. Audience and jobs-to-be-done

### Segment A: university students

Core scenes:

- class presentation and defense;
- thesis proposal and academic reporting;
- group work and leadership;
- internship and graduate recruitment interviews;
- club recruitment and event organization;
- asking teachers or peers for help;
- refusing unreasonable requests;
- networking and self-introduction.

Common barriers:

- unclear structure despite knowing the content;
- fear of silence or challenge;
- weak examples and evidence;
- excessive filler words;
- memorized answers that collapse under follow-up;
- limited feedback outside high-stakes moments.

### Segment B: early-career professionals

Core scenes:

- concise status updates;
- meeting participation;
- project reporting;
- asking clarifying questions;
- cross-team coordination;
- handling criticism;
- saying no and negotiating priorities;
- customer and manager conversations;
- promotion, probation, and performance discussions.

Common barriers:

- excessive context before the conclusion;
- inability to distinguish fact, judgment, and request;
- weak audience adaptation;
- difficulty responding to interruptions or objections;
- anxious tone and rushed pace;
- no deliberate practice between real meetings.

### Product jobs

1. Before a high-stakes event, rehearse a realistic scenario.
2. After speaking, identify one specific weakness with evidence.
3. Retry immediately with a usable structure.
4. Track whether the same skill improves over time.
5. Build confidence from verified progress, not motivational claims.

## 4. Product architecture

### Navigation

Use four quiet, work-focused destinations:

- **Today**: next best session, scheduled review, recent progress, upcoming real-world goal.
- **Practice**: scenes, skills, frameworks, difficulty, saved exercises, and user-created practice.
- **Progress**: skill profile, baseline-to-current change, evidence, calendar, and milestones.
- **Me**: goals, privacy, voice data, accessibility, subscription, notifications, and account.

Keep rankings and community secondary. The primary home action must be “continue the next recommended practice.”

### Capability ladder

| Level | Capability | Default exercise loop | Exit evidence |
|---|---|---|---|
| Foundation | Recall and summarize | read/listen, retell, compress | preserve key propositions accurately |
| Structure | Organize an answer | prepare with PREP/STAR/SCQA, speak, retry | correct structural elements with clear transitions |
| Scenario | Respond under constraints | role, goal, context, timed response | satisfy task goal and audience needs |
| Dialogue | Handle follow-up and objection | speak, receive challenge, respond, close | maintain position, adapt, and progress the conversation |

Avoid locking advanced practice only behind XP. Let confident users take a diagnostic and enter at an appropriate level.

## 5. Complete page inventory

### Onboarding and diagnostic

- Audience and current role.
- Most urgent real-world goal.
- Self-reported challenge and confidence.
- Audio permission and microphone check.
- Two-minute baseline: self-introduction plus one scene response.
- Initial skill profile with uncertainty disclosure.
- Recommended seven-day plan.

### Today

- Continue button for the next recommended session.
- Real-world goal countdown, such as an interview in four days.
- Daily plan: one new exercise, one retry, one spaced review.
- Skill change, not only XP.
- Lightweight streak and completion status.

### Practice library

- Search, skill, scene, duration, difficulty, framework, and saved filters.
- Exercise card: outcome, skill, duration, difficulty, attempts, and review status.
- Personal practice from pasted text, uploaded notes, job descriptions, or presentation outlines, with copyright and privacy prompts.

### Exercise detail

- Why this exercise was recommended.
- Real-world scenario and role.
- Target skill and observable success criteria.
- Preparation and speaking limits.
- Optional model answer or framework, hidden during scored attempts.
- Start, save, or swap difficulty.

### Focus mode

- Current stage and progress.
- Large timer and stable recording controls.
- Preparation notes only when allowed by level.
- Live input level, connection status, and pause behavior.
- Recovery after call interruption, permission denial, upload failure, or app backgrounding.

### Result

- Overall outcome and confidence.
- Transcript synchronized to audio.
- Evidence highlights for each dimension.
- One strength and one priority correction.
- Improved example preserving user intent.
- Focused retry button with the correction displayed.
- Save, share privately, schedule review, or delete recording.

### Progress

- Skill radar or bars with uncertainty and historical trend.
- Baseline, latest, and best comparable attempt.
- Repeated-error list and resolved-error milestones.
- Practice calendar and review queue.
- Exportable weekly report.

### Multi-turn simulation

- Role, goal, counterpart persona, hidden constraints, and difficulty.
- AI voice conversation with interruption and follow-up controls.
- Post-conversation timeline showing turning points.
- Task outcome, relationship handling, clarity, and adaptability scores.

### Administration

- Exercise authoring and versioning.
- Rubric configuration.
- Expert review and model-assistance audit trail.
- Content rights, safety flags, and publication workflow.
- Model evaluation sets, score drift, user reports, and rollback.
- Optional cohort and enterprise reporting with strict data separation.

## 6. Key journeys and states

### First-session activation

`goal selection -> microphone test -> baseline attempt -> evidence-backed feedback -> 30-second retry -> visible improvement -> seven-day plan`

The activation moment is not account creation. It is the learner seeing a credible difference between the first and second attempt.

### Daily session

`scheduled review -> one new scenario -> focused retry -> next-session preview`

Keep one session within 3-8 minutes. Offer a longer simulation only when the user chooses it.

### Failure and recovery

Design explicit states for:

- microphone denied or unavailable;
- noisy or silent recording;
- strong accent or low ASR confidence;
- upload interrupted;
- scoring timeout;
- task abandoned;
- model safety refusal;
- score materially inconsistent with previous attempts;
- user disputes transcription or feedback.

Preserve recordings locally until upload confirmation when platform rules allow. Never count a technical failure as an attempt.

## 7. Experience improvements

1. Replace generic AI comments with transcript-linked coaching.
2. Replace fixed progression with diagnostic entry and adaptive recommendations.
3. Provide immediate focused retry before sending the user home.
4. Make the content-disappearing rule a scored challenge setting, not a universal punishment; support accessible modes.
5. Add preparation scaffolds that fade with mastery.
6. Show comparative progress only across equivalent tasks and conditions.
7. Cache content and use skeleton loading; avoid blocking spinners observed in the source recording.
8. Keep dark focus mode if useful, but make the transition from light library screens deliberate and accessible.
9. Make social comparison opt-in. Prefer private progress and partner practice over public ranking.
10. Let users practice their real upcoming content while protecting confidentiality.

## 8. Metrics and experiments

### Learning efficacy

- Expert-to-model score agreement by dimension.
- Same-skill improvement after focused retry.
- Delayed retention on a new but comparable prompt.
- Reduction in repeated filler words, unsupported claims, and structural omissions.
- Pre/post task success judged by blinded raters.

### Product health

- Microphone permission success.
- First attempt completion.
- Feedback viewed and understood.
- Focused retry completion.
- Seven-day return and scheduled-review completion.
- Scoring latency, failure, dispute, and deletion rates.

Do not optimize score inflation, raw speaking time, or streak length as proxies for learning.

### First falsifiable experiment

Recruit learners with an interview or presentation within two weeks. Compare generic score feedback against transcript-linked, single-correction feedback. Measure blinded-rater improvement on a new prompt after seven days. The product thesis is weakened if the explainable-feedback group does not improve more or cannot state what they changed.

## 9. Roadmap

### Phase 1: trustworthy core

- One wedge: interviews and project reporting.
- 20-30 expert-reviewed exercises.
- Recording, transcription correction, rubric scoring, evidence, retry, and deletion.
- Baseline and seven-day retest.

### Phase 2: adaptive learning

- Skill graph, mastery estimates, spaced review, and fading scaffolds.
- User-provided practice material.
- Content authoring and expert review console.

### Phase 3: realistic simulation

- Stateful follow-up, interruption, objection, and audience personas.
- Conversation-outcome scoring.
- Campus career-center and employer training pilots.

### Phase 4: defensibility and scale

- Calibrated proprietary evaluation dataset with explicit consent.
- Cohort benchmarks and validated skill gains.
- Enterprise content templates, privacy controls, and integrations.
