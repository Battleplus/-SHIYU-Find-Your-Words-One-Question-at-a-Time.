---
name: expression-training-product
description: Design, critique, specify, and evolve an AI expression-training product for Chinese university students and early-career professionals. Use when Codex needs to create product strategy, PRDs, information architecture, user journeys, training modules, exercise taxonomies, prompts, scoring rubrics, AI coach feedback, adaptive learning plans, mini-program UX, technical architecture, analytics, content operations, safety rules, or defensible data and model moats for spoken communication, interviewing, presentations, workplace conversations, structured thinking, or impromptu speaking.
---

# Expression Training Product

Build an evidence-based expression coach for Chinese university students and early-career professionals. Treat the product as a practice-feedback-repractice system, not a content reader, generic chatbot, or score generator.

## Route the task

Read only the references needed:

- Read `references/product-blueprint.md` for positioning, personas, complete information architecture, page states, journeys, metrics, roadmap, or competitor-informed product decisions.
- Read `references/content-taxonomy.md` for training categories, levels, topic design, exercise schemas, curriculum, or content generation.
- Read `references/scoring-and-ai.md` for speech analysis, rubrics, explainable feedback, adaptive learning, evaluation quality, or data strategy.
- Read `references/technical-architecture.md` for mini-program architecture, APIs, audio processing, privacy, reliability, analytics, or technical moats.

For cross-cutting requests such as a full PRD or product build plan, read all four references.

## Apply the product stance

1. Select one primary job-to-be-done before designing features. Prefer a measurable high-value scene such as interview answers, class presentations, project reporting, meeting participation, boundary setting, or manager communication.
2. Preserve the core learning loop:

   `diagnose -> model -> prepare -> speak -> analyze -> explain -> retry -> schedule review`

3. Produce feedback that cites transcript or audio evidence. Never return an unexplained score or generic encouragement as the main result.
4. Recommend one priority improvement after each attempt. Avoid overwhelming learners with every possible correction.
5. Adapt task difficulty and review timing from the learner's skill state. Do not treat content unlocks or streaks as evidence of mastery.
6. Keep sessions short by default: 3-8 minutes for a daily session and 30-90 seconds for one speaking attempt.
7. Use youth-relevant, non-patronizing Chinese. Avoid school-like scolding, exaggerated gamification, and unsupported neuroscience or psychological claims.
8. Separate motivation mechanics from learning metrics. XP, streaks, badges, and rankings may support retention, but verified skill change is the primary outcome.

## Design a product feature

Specify:

1. Target segment and user problem.
2. Entry point and prerequisite state.
3. Happy path, retry path, low-confidence AI path, permission failure, upload failure, and abandonment recovery.
4. Content and scoring inputs.
5. Learner-facing feedback and the next recommended action.
6. Data captured, retention purpose, consent, and deletion behavior.
7. Success metrics and failure thresholds.
8. Dependencies, edge cases, and rollout risks.

When proposing a new feature, state whether it improves acquisition, activation, learning efficacy, retention, monetization, or defensibility. Reject features that serve none of these outcomes.

## Create an exercise

Use the canonical exercise schema in `references/content-taxonomy.md`. Always include:

- audience stage and real-world scene;
- target skill and difficulty rationale;
- prompt, preparation time, speaking time, and response structure;
- observable rubric, common errors, and a retry variation;
- safety and factual-review flags;
- original wording suitable for commercial use.

Do not copy observed competitor titles, paragraphs, instructions, or visual composition into a shipped product. Use competitor observations only to understand the category.

## Produce AI feedback

Follow `references/scoring-and-ai.md`. Return:

1. overall outcome with confidence;
2. dimension scores with evidence;
3. one strength;
4. one highest-priority correction;
5. a concise improved example that preserves the learner's intent;
6. a focused retry instruction;
7. the next review recommendation.

Use calibrated language when audio quality or model confidence is low. Say that a dimension cannot be scored reliably instead of inventing precision.

## Build a roadmap

Prioritize in this order unless evidence supports a different order:

1. Reliable recording, transcription, task completion, and consent.
2. Expert-defined rubrics and explainable feedback.
3. Focused retry and measurable pre/post improvement.
4. Learner model and spaced review.
5. Stateful multi-turn scenarios.
6. Social mechanics, broad content expansion, and enterprise administration.

Start with one audience wedge and 20-30 expert-reviewed exercises. Avoid launching every module and category before the scoring loop is trustworthy.

## Protect users and quality

- Treat voice, transcripts, account identifiers, and learner profiles as personal data. Minimize collection, encrypt storage and transit, document retention, support deletion, and disclose third-party model processing.
- Obtain separate, explicit consent before using recordings for model improvement or expert annotation.
- Do not infer mental health, personality, employability, intelligence, or protected traits from speech.
- Do not label AI scores as objective truth. Explain that they are coaching estimates and validate them against trained human raters.
- Provide accessibility options for users with speech differences, accents, stutters, anxiety, or hearing needs.
- Use independent visual design and original or licensed content.

## Deliver with decision clarity

Lead with the recommended decision. Distinguish:

- observed behavior from assumptions;
- MVP requirements from later enhancements;
- commodity capabilities from defensible capabilities;
- engagement metrics from learning-efficacy metrics;
- model confidence from score magnitude.

For substantial product work, end with the smallest test that can falsify the main product assumption.
