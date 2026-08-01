# Content Taxonomy

## Contents

1. Taxonomy dimensions
2. Audience scene library
3. Skill library
4. Framework library
5. Difficulty system
6. Exercise schema
7. Content generation and review
8. Example curriculum

## 1. Taxonomy dimensions

Tag every exercise across independent dimensions. Do not use a single broad category as a substitute for instructional design.

| Dimension | Examples |
|---|---|
| Audience | undergraduate, graduate student, intern, new hire, first-time manager |
| Scene | interview, presentation, meeting, collaboration, refusal, feedback, customer |
| Skill | recall, summary, structure, evidence, fluency, audience adaptation, rebuttal |
| Framework | PREP, STAR, SCQA, pyramid, SBI, DESC, three-point update |
| Interaction | monologue, timed response, follow-up, objection, negotiation |
| Support | full example, keywords, framework labels, blank outline, no scaffold |
| Difficulty | D1-D5 using explicit factors below |
| Duration | 30 seconds, 60 seconds, 2 minutes, 5-minute simulation |
| Sensitivity | normal, factual review, emotional, employment, privacy, safety |

## 2. Audience scene library

### University students

- Thirty-second and two-minute self-introduction.
- Explain a course concept to a non-expert.
- Present a project contribution without exaggeration.
- Answer “Why this major, role, or internship?”
- Use STAR to describe a setback, conflict, or leadership experience.
- Ask a professor for clarification or support.
- Give a thesis proposal update.
- Defend a method choice during a presentation.
- Summarize group discussion and assign next actions.
- Disagree with a teammate while preserving collaboration.
- Decline requests to do another person's assignment or routine work.
- Request feedback after rejection.

### Early-career professionals

- Give a 30-second status update: result, risk, request.
- Clarify an ambiguous request before starting work.
- Explain a delay without shifting blame.
- Raise a risk in a meeting.
- Recommend an option with evidence and tradeoffs.
- Respond when a manager challenges the conclusion.
- Request priority clarification when tasks conflict.
- Say no while offering alternatives.
- Give or receive specific feedback.
- Coordinate across teams with owners and deadlines.
- Summarize customer needs and confirm assumptions.
- Present a retrospective and prevention plan.
- Ask for resources, scope change, or decision authority.

### General supporting themes

Use these as content themes, not primary learning objectives:

- psychology and daily life;
- growth and reflection;
- literature and public culture;
- historical interpretation;
- philosophy and ethics;
- business and economics;
- technology and AI;
- social phenomena;
- campus life;
- workplace practice.

The source recording also used introvert-oriented, historical, philosophical, business, psychology, growth, literary, and social tags. Preserve the useful taxonomy idea, but create original labels and content.

## 3. Skill library

### Comprehension and compression

- Identify the central claim.
- Preserve key propositions.
- Separate example from conclusion.
- Summarize within a word or time limit.
- Avoid adding unsupported information.

### Structure

- Lead with the conclusion.
- Give ordered reasons.
- Select relevant evidence.
- Use transitions.
- Close with a request, decision, or restated point.

### Delivery

- Appropriate pace.
- Meaningful pause.
- Controlled filler words.
- Audible volume and stable energy.
- Sentence completion and fluency.

### Audience and outcome

- Match context and relationship.
- State the desired next action.
- Distinguish fact, inference, and opinion.
- Address likely concern.
- Preserve boundaries and respect.

### Interaction

- Listen and restate.
- Ask clarifying questions.
- Handle interruption.
- Respond to objection.
- Adapt without abandoning the goal.
- Confirm decision and ownership.

## 4. Framework library

Use frameworks as temporary scaffolds, not rigid scripts.

| Framework | Shape | Best use |
|---|---|---|
| PREP | point, reason, example, point | concise opinion and interview answer |
| STAR | situation, task, action, result | behavioral interview and project evidence |
| SCQA | situation, complication, question, answer | problem framing and proposal |
| Pyramid | conclusion, grouped reasons, evidence | reports and executive updates |
| SBI | situation, behavior, impact | feedback grounded in observation |
| DESC | describe, express, specify, consequences | boundaries and difficult conversations |
| Three-point update | result, risk, request | status reporting |
| What-so what-now what | fact, meaning, action | reflection and retrospectives |

## 5. Difficulty system

Compute difficulty from factors instead of assigning labels by intuition:

- information load;
- abstraction;
- preparation time;
- speaking duration;
- scaffold availability;
- audience stakes;
- ambiguity;
- number of interaction turns;
- objection strength;
- emotional pressure.

| Level | Typical configuration |
|---|---|
| D1 guided | one skill, visible keywords, familiar topic, no follow-up |
| D2 supported | framework labels, moderate information, one-minute response |
| D3 independent | scene prompt, limited preparation, no model answer |
| D4 interactive | follow-up or objection, competing constraints |
| D5 transfer | unfamiliar scene, multiple turns, ambiguous or high-pressure tradeoff |

Increase one or two factors at a time so the learner knows what became harder.

## 6. Exercise schema

Use this canonical structure:

```yaml
id: original-stable-id
title: concise original title
audience:
  stage: undergraduate | graduate | intern | new-hire | early-career
  role_context: optional role
scene:
  domain: interview | presentation | meeting | collaboration | boundary | customer
  situation: concrete context
  learner_role: role to play
  counterpart_role: optional role
  objective: observable real-world outcome
skills:
  primary: one skill
  secondary: [zero-to-two skills]
framework:
  name: optional framework
  required_elements: [observable elements]
difficulty:
  level: D1-D5
  rationale: changed difficulty factors
timing:
  preparation_seconds: integer
  speaking_seconds: integer
  follow_up_turns: integer
prompt:
  learner_visible: exact original prompt
  context_facts: facts the evaluator may use
  hidden_constraints: optional simulation state
scaffold:
  type: example | keywords | labels | blank-outline | none
  content: optional content
rubric:
  dimensions: [dimension and observable anchors]
  critical_failures: [off-topic, fabricated fact, missing request, etc.]
feedback:
  priority_rule: how to choose the single next correction
retry:
  instruction: focused retry instruction
  variation: changed names or surface details with same skill demand
review:
  spacing_days: [1, 3, 7]
safety:
  factual_review: true | false
  emotional_sensitivity: normal | elevated
  privacy_warning: optional
rights:
  origin: original | licensed | user-provided
  notes: provenance or license
```

## 7. Content generation and review

### Authoring workflow

1. Select a real user scene and one primary skill.
2. Write an observable task outcome.
3. Set difficulty from explicit factors.
4. Create the prompt, rubric anchors, critical failures, and focused retry together.
5. Generate surface variations only after the base exercise passes expert review.
6. Test with at least three plausible answer styles, including a concise good answer and a fluent but off-task answer.
7. Run factual, safety, bias, and rights review.
8. Pilot with target users and revise from response distributions and disputes.

### Quality gates

Reject content when:

- the “correct” answer is merely the author's opinion;
- evaluation depends on personality, accent, or socioeconomic assumptions;
- the task lacks an observable outcome;
- the framework is forced where a natural answer would be better;
- required facts are absent or disputable;
- a moral dilemma is scored for position rather than reasoning;
- the wording copies a competitor or unlicensed source;
- emotional or employment consequences are disproportionate to the practice value.

## 8. Example curriculum

### Week 1: clear answers

- Baseline self-introduction.
- Lead with the conclusion.
- Give two ordered reasons.
- Compress a 90-second answer into 45 seconds.
- Review and transfer to a new prompt.

### Week 2: evidence

- Identify useful examples.
- Convert an experience into STAR.
- Distinguish action from team outcome.
- Handle “What exactly did you do?”
- Transfer to an internship or project example.

### Week 3: workplace outcomes

- Three-point status update.
- Clarify an ambiguous request.
- Raise a risk with a recommendation.
- Say no with an alternative.
- Close with owner and deadline.

### Week 4: pressure and dialogue

- Respond to interruption.
- Handle a skeptical follow-up.
- Acknowledge a valid counterpoint.
- Maintain the goal under emotional pressure.
- Complete a five-minute scenario and delayed retest.
