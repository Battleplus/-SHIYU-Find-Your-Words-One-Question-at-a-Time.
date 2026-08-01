# Technical Architecture

## Contents

1. System shape
2. Attempt lifecycle
3. Service boundaries
4. Data model
5. API contracts
6. Reliability and latency
7. Privacy and security
8. Analytics and experimentation
9. Build stages and moats

## 1. System shape

Use a modular service architecture while keeping the first implementation operationally simple.

```text
WeChat mini-program
  -> API gateway and session service
  -> content and curriculum service
  -> attempt orchestration service
       -> audio object storage
       -> ASR and acoustic feature workers
       -> rubric evaluator
       -> feedback generator
       -> learner-state updater
  -> analytics event pipeline
  -> authoring and quality console
```

Do not force every component into separate infrastructure for MVP. Preserve clear contracts so high-cost audio and evaluation workers can scale independently later.

## 2. Attempt lifecycle

1. Client requests an immutable exercise version and attempt token.
2. Client checks microphone permission, input level, and network state.
3. Client records with a stable timer and local recovery state.
4. Client uploads in resumable parts where platform capabilities allow.
5. Server verifies duration, checksum, encoding, and ownership.
6. Audio quality gate detects silence, clipping, or unusable noise.
7. ASR returns transcript, word timestamps, and confidence.
8. Acoustic and semantic analysis run in parallel.
9. Evaluator applies the exercise rubric and confidence rules.
10. Feedback service produces structured evidence and retry instruction.
11. Learner-state service updates only scorable skills.
12. Client receives results through polling, subscription, or push-compatible status updates.
13. Retention policies delete raw or derived data at configured times.

Every stage must be idempotent. A retry caused by network failure must not duplicate attempts, charges, or mastery updates.

## 3. Service boundaries

### Mini-program client

- authentication and consent;
- content cache and prefetch;
- recording permission, device interruption, and local draft recovery;
- upload progress and retry;
- transcript review;
- result rendering and synchronized playback;
- accessibility and reduced-pressure modes.

### Content and curriculum

- versioned exercises and rubrics;
- taxonomy, search, recommendations, and entitlements;
- content review, rights, and safety status;
- framework and scaffold definitions;
- experiment assignment.

### Attempt orchestration

- attempt state machine;
- idempotency and ownership;
- asynchronous job routing;
- timeout, retry, cancellation, and fallback;
- model and rubric version capture.

Recommended states:

`created -> recording -> uploaded -> quality_check -> transcribing -> evaluating -> ready`

Terminal alternatives:

`cancelled | technical_failure | unscorable | deleted`

### Speech processing

- format normalization;
- voice activity detection;
- ASR with word-level timestamps;
- optional punctuation and disfluency preservation;
- acoustic measurements with reliability flags;
- personally identifiable entity detection and redaction.

### Evaluation

- deterministic constraint checks;
- task proposition extraction;
- structure detection;
- calibrated rubric judging;
- judge disagreement and confidence;
- evidence span validation;
- feedback generation and safety filter.

### Learner model

- atomic skill state and uncertainty;
- attempts and comparable conditions;
- review scheduling;
- next-best exercise selection;
- experiment-aware updates;
- user reset and deletion.

### Authoring and quality console

- exercise schema editing and preview;
- rubric anchors and test answers;
- model-assisted drafting with provenance;
- expert review and approval;
- evaluation-set regression testing;
- score drift, disputes, and rollback.

## 4. Data model

Minimum entities:

- `user`: account, role stage, goal, locale, consent versions.
- `exercise`: stable identity and taxonomy.
- `exercise_version`: prompt, facts, timing, scaffold, safety, rights.
- `rubric_version`: dimensions, anchors, weights, critical failures.
- `attempt`: user, exercise version, state, timestamps, technical context.
- `audio_asset`: storage reference, encryption, retention, consent scope.
- `transcript`: text, words, timestamps, confidence, corrections.
- `evaluation`: model versions, confidence, dimension evidence, status.
- `feedback`: priority correction, example, retry, user dispute.
- `skill_state`: mastery, uncertainty, comparable observations, review time.
- `review_item`: source skill, due time, transfer exercise.
- `event`: product event with experiment assignment and privacy tier.

Store display scores separately from raw features. Never recalculate historical reports silently after a model change; create a new evaluation version.

## 5. API contracts

### Create attempt

```http
POST /v1/attempts
Idempotency-Key: <uuid>

{
  "exercise_version_id": "exv_123",
  "mode": "scored",
  "consent_version": "voice-v2"
}
```

Return attempt ID, permitted duration, upload policy, expiry, and client recovery token.

### Complete upload

```http
POST /v1/attempts/{id}/audio:complete

{
  "checksum": "...",
  "duration_ms": 58420,
  "encoding": "aac",
  "parts": 4
}
```

### Get status

```http
GET /v1/attempts/{id}
```

Return state, progress stage, retryability, expected wait class, and any user action. Do not expose internal model prompts.

### Confirm transcript

```http
POST /v1/attempts/{id}/transcript:confirm

{
  "edits": [{"word_id": "w17", "replacement": "项目"}]
}
```

### Get result

```http
GET /v1/attempts/{id}/evaluation
```

Return the structured contract defined in `scoring-and-ai.md`, including evidence timestamps and confidence.

### Delete attempt

```http
DELETE /v1/attempts/{id}
```

Return deletion scope, immediate tombstone state, and maximum completion time for derived and backup data.

## 6. Reliability and latency

### Product targets

- Recording controls respond locally without server dependency.
- Upload resumes or clearly restarts without losing the attempt.
- First feedback appears quickly enough to preserve the retry impulse; stream stages rather than show an indefinite spinner.
- Results remain recoverable after leaving the mini-program.
- Technical failure never consumes a paid attempt or changes mastery.

### Failure strategies

- Queue audio processing and make jobs idempotent.
- Use bounded retries with dead-letter review.
- Cache immutable exercise versions.
- Store structured intermediate outputs for replay and debugging.
- Fall back to transcript-only or delivery-only feedback when the other channel fails, and label the limitation.
- Version all external model calls and monitor provider drift.
- Maintain a small deterministic evaluation set in continuous integration.

### Cost control

- Run cheap audio quality and deterministic checks before expensive models.
- Use smaller models for classification and extraction where validated.
- Cache reference analysis by exercise version.
- Limit free-form generation to feedback wording, not core measurements.
- Keep raw audio retention shorter than derived metrics unless the user explicitly saves it.

## 7. Privacy and security

- Use explicit purpose-specific consent for practice processing and a separate opt-in for model improvement.
- Encrypt transport and object storage.
- Use short-lived upload credentials and per-user authorization checks.
- Separate identity data from model-training exports.
- Redact sensitive entities before annotation where feasible.
- Apply least-privilege access and audit expert review access.
- Provide self-service export and deletion.
- Document processors, regions, retention, and cross-border implications.
- Avoid storing sensitive user-provided employer or interview material longer than necessary.
- Disable public sharing of recordings by default.

Design for applicable Chinese personal-information and data-security obligations. Obtain qualified legal review before launch; do not treat this reference as legal advice.

## 8. Analytics and experimentation

### Event families

- onboarding goal selected;
- microphone permission and test outcome;
- exercise viewed and started;
- recording started, paused, resumed, abandoned;
- upload succeeded or failed;
- transcript corrected;
- feedback viewed and evidence expanded;
- retry started and completed;
- review scheduled and completed;
- score disputed;
- data exported or deleted.

Include exercise version, rubric version, support level, difficulty factors, device class, and experiment assignment where privacy permits.

### Experiment rules

- Pre-register the learning hypothesis and primary metric.
- Use delayed transfer to a different prompt, not only score increase on the same answer.
- Guard against model-version changes during an experiment.
- Monitor differential failure by device, accent proxy only when lawful and consented, and network condition.
- Do not experiment with hidden voice-data reuse or reduced privacy controls.

## 9. Build stages and moats

### Commodity foundation

- mini-program interface;
- generic ASR;
- object storage and queues;
- streaks, XP, badges, and content filters;
- general-purpose LLM access.

Treat these as replaceable components, not moats.

### Defensible layers

1. Versioned expert rubric ontology tied to real scenes.
2. Consent-based Chinese speech corpus with evidence annotations.
3. Paired first attempt, focused retry, and delayed-transfer outcomes.
4. Calibrated exercise difficulty and learner-state model.
5. Stateful scenario engine with reproducible goals and hidden constraints.
6. Content authoring, review, regression, and rights workflow.
7. Trust controls, enterprise data isolation, and auditability.
8. Published or independently verified learning-efficacy evidence.

### Scenario engine design

Use a deterministic state layer plus generative language:

- state defines persona, goal, accepted facts, hidden constraints, turn budget, and success conditions;
- policy chooses the next conversational move from tested action types;
- model realizes the move naturally and interprets the learner's response;
- evaluator scores state progress and speech quality separately;
- simulation tests cover expected paths, adversarial responses, unsafe content, and non-determinism.

This architecture is more controllable and measurable than an unrestricted chatbot, and creates reusable scenario assets that compound over time.
