# Scoring and AI Coach

## Contents

1. Evaluation principles
2. Scoring pipeline
3. Core rubric
4. Stage-specific weights
5. Explainable feedback contract
6. Confidence and disputes
7. Adaptive learner model
8. Validation and data moat
9. Safety boundaries

## 1. Evaluation principles

- Score only dimensions the exercise actually demands.
- Tie every coaching claim to transcript spans, audio measurements, or task facts.
- Separate delivery quality from semantic quality.
- Separate language variety or accent from clarity.
- Compare progress on equivalent task conditions.
- Show uncertainty. Do not turn model output into false precision.
- Give one priority correction per immediate retry.
- Score moral or opinion prompts on reasoning quality, not ideological position.

## 2. Scoring pipeline

Use a hybrid pipeline:

1. **Audio quality gate**: silence, clipping, noise, device interruption, and duration.
2. **Streaming or batch ASR**: transcript with word-level timestamps and confidence.
3. **User correction**: allow transcript edits before semantic scoring when confidence is low.
4. **Acoustic features**: speaking rate, pause distribution, fillers, restarts, energy, and pitch variation where reliable.
5. **Task parsing**: expected claims, facts, structure elements, constraints, and outcome.
6. **Response parsing**: claim, reason, evidence, action, result, request, and unsupported additions.
7. **Deterministic checks**: duration, word limit, missing required element, contradiction, and filler counts.
8. **Rubric judge**: semantic relevance, structure, evidence, audience fit, and interaction outcome.
9. **Calibration**: map raw signals to expert-labeled anchors by exercise family.
10. **Feedback generation**: evidence, priority correction, improved example, retry, and review schedule.

Do not use a single unconstrained LLM call to produce the score and feedback.

## 3. Core rubric

Use 0-4 anchored ratings internally. Convert to a 0-100 display only after calibration.

| Dimension | 0 | 2 | 4 |
|---|---|---|---|
| Task fulfillment | misses goal | partially addresses goal | achieves stated outcome and next action |
| Relevance | mostly off-topic | mixed relevant and distracting content | consistently relevant |
| Completeness | critical ideas absent | main point present with gaps | all required propositions present |
| Structure | no discernible order | basic order with weak links | clear opening, progression, and close |
| Concision | excessive or incomplete | understandable with avoidable excess | compact without losing necessary meaning |
| Evidence | unsupported claims | example exists but weakly connected | specific, credible, and connected evidence |
| Audience fit | inappropriate framing | neutral but generic | adapts language, context, and concern |
| Delivery | hard to follow | understandable with disruptions | controlled pace, pause, and emphasis |
| Interaction | ignores counterpart | acknowledges without progressing | responds, adapts, and moves toward outcome |

Define intermediate 1 and 3 anchors for production rubrics. Exercise authors must specify which dimensions apply and what evidence qualifies.

### Avoid invalid shortcuts

- Do not reward longer responses by default.
- Do not score keyword overlap as semantic completeness without proposition checks.
- Do not penalize accents, regional pronunciation, or voice pitch.
- Do not treat filler count alone as fluency.
- Do not infer confidence solely from volume or speaking speed.
- Do not use one global rubric for every framework and scene.

## 4. Stage-specific weights

Weights are starting hypotheses and require calibration.

### Recall and summary

- Completeness 30%
- Factual faithfulness 25%
- Relevance 15%
- Structure 15%
- Concision 15%

### Structured answer

- Task fulfillment 20%
- Structure 25%
- Evidence 20%
- Relevance 15%
- Concision 10%
- Delivery 10%

### Situational response

- Task fulfillment 25%
- Audience fit 20%
- Structure 15%
- Clarity and concision 15%
- Relationship handling 15%
- Delivery 10%

### Multi-turn dialogue

- Conversation outcome 25%
- Listening and response relevance 20%
- Adaptability 20%
- Reasoning and evidence 15%
- Relationship handling 10%
- Delivery 10%

Never average dimensions that were not observed.

## 5. Explainable feedback contract

Return a structured result before writing user-facing prose:

```json
{
  "attempt_id": "...",
  "scorable": true,
  "confidence": 0.86,
  "overall": {"score": 76, "level": "developing"},
  "dimensions": [
    {
      "name": "structure",
      "score": 68,
      "evidence": [
        {"start_ms": 8200, "end_ms": 14100, "quote": "...", "observation": "reason appears before the conclusion"}
      ],
      "next_behavior": "state the recommendation in the first sentence"
    }
  ],
  "strength": {"evidence": "...", "explanation": "..."},
  "priority_correction": {
    "dimension": "structure",
    "why_now": "highest impact on task outcome",
    "instruction": "lead with one clear recommendation"
  },
  "improved_example": "...",
  "retry": {"time_seconds": 45, "focus": "..."},
  "review": {"after_days": 3, "skill": "lead-with-conclusion"}
}
```

User-facing order:

1. Outcome and confidence.
2. One evidence-backed strength.
3. One priority correction with quoted evidence.
4. A short improved example that keeps the user's intent.
5. A retry action.
6. Expandable dimension details.

Avoid praise labels such as “excellent” when the evidence is weak. Avoid rewriting the answer into polished language the learner could not realistically reproduce.

## 6. Confidence and disputes

Mark an attempt partially or fully unscorable when:

- audio quality fails thresholds;
- ASR confidence is too low for semantic claims;
- the response is too short to observe the dimension;
- the prompt or rubric is ambiguous;
- model judges materially disagree;
- required context is missing.

Offer:

- rerecord;
- transcript correction;
- score only reliable delivery metrics;
- human review for selected paid or research workflows;
- “report feedback” with dimension and reason.

Log score versions, rubric versions, model versions, and content versions for every attempt.

## 7. Adaptive learner model

Represent the learner as mastery estimates for atomic skills, not one global expression score.

Example skill nodes:

- central-claim identification;
- proposition preservation;
- conclusion-first;
- ordered reasons;
- example relevance;
- explicit request;
- pause control;
- clarification question;
- objection response;
- conversation close.

For each node store:

- mastery estimate and uncertainty;
- last practiced time;
- performance by support level and difficulty;
- common error pattern;
- recent transfer evidence;
- next review time.

Select the next exercise by expected learning value:

- prioritize important weak skills with enough evidence;
- avoid repeating a task whose failure was technical;
- interleave related scenes;
- reduce scaffolding after success;
- increase only one or two difficulty factors;
- schedule delayed transfer to a different prompt.

Use Bayesian knowledge tracing, item response theory, or another calibrated learner model only when sufficient data exists. Start with explicit rules and uncertainty rather than pretending early data supports sophisticated personalization.

## 8. Validation and data moat

### Gold data

Build a consented dataset containing:

- original audio and transcript;
- corrected transcript;
- exercise and rubric version;
- independent expert dimension ratings;
- evidence spans and error tags;
- user retry and delayed-transfer attempt;
- audio conditions and demographic attributes only when necessary and consented.

### Quality targets

- Human inter-rater agreement by dimension.
- Model-to-consensus correlation and calibration.
- False coaching claim rate.
- Score stability on repeated inference.
- Fairness and ASR error by accent and device condition.
- Sensitivity to fluent but off-task answers.
- Sensitivity to concise but correct answers.
- Learning gain from the recommended correction.

### Durable moat

The moat is not the model provider or prompt text. It is:

- a validated rubric ontology;
- diverse, consented, expert-labeled Chinese speech data;
- evidence-linked error annotations;
- paired first-attempt, retry, and delayed-transfer outcomes;
- exercise difficulty calibration;
- a content and model evaluation harness;
- demonstrated improvement in real-world tasks.

## 9. Safety boundaries

- Do not infer personality type, anxiety disorder, intelligence, employability, honesty, leadership potential, or protected characteristics.
- Do not train on recordings without separate opt-in consent.
- Allow deletion of audio, transcript, feedback, and learner profile.
- Redact names, phone numbers, employers, schools, addresses, and other sensitive entities when feasible.
- Do not expose learner recordings in rankings or social features by default.
- Ensure users can practice without contributing data to model improvement.
- Explain third-party ASR and model processing in plain language.
