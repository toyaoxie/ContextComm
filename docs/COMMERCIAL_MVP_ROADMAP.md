# ContextComm — Commercial MVP Roadmap

## Principle

Ship a small, trustworthy, repeatable product that a faculty or Medical Affairs team can pilot. Do not begin with video, microservices, a large content marketplace or complex analytics.

## Workstream 0 — Product clarity and trust (P0)

- [ ] Separate Clinical Education and Pharma entry points in product navigation and landing-page messaging.
- [ ] Label the current experience as formative practice / research prototype where appropriate.
- [ ] Make mock mode unmistakable; do not present keyword-derived demo scores as genuine AI assessment.
- [ ] Add a clear data notice: text is sent to the configured model provider; do not enter real patient data.
- [ ] Add learner-facing feedback limitations and educator review guidance.
- [ ] Review public repository licence, third-party dependencies, product IP provenance and deployment configuration before commercial launch.

## Workstream 1 — Session integrity and platform foundations (P0)

- [ ] Move authoritative session state to the server before cohort features are launched.
- [ ] Add persistent session, message and assessment records with immutable identifiers.
- [ ] Ensure the server, not the browser, owns transcript sequence and scenario state.
- [ ] Add scenario, rubric, prompt, model and knowledge-source version references to every assessment.
- [ ] Implement organisation and user access boundaries before exposing educator data.
- [ ] Replace process-local rate limits and daily caps with a shared store and provider spend controls.
- [ ] Add request idempotency, timeout handling and safe retry behaviour for assessment jobs.
- [ ] Add deletion, export and retention policies.

## Workstream 2 — Clinical Education MVP (P0)

- [ ] Introduce learning objectives as first-class, versioned objects.
- [ ] Map existing scenarios to objectives, learner level and teaching stage.
- [x] Convert `sdm-insulin` into task-scoped lessons: briefing, task, simulation, feedback, reflection and repeat.
- [ ] Add a dedicated consultation foundations case: opening, agenda setting, patient perspective and information gathering.
- [x] Add a patient education case: explaining a discharge plan, checking understanding and safe information boundaries.
- [x] Add post-simulation reflection questions.
- [x] Add repeat practice with a changed patient context and preserve attempt comparisons.
- [ ] Add educator-configurable formative rubrics and human review.
- [ ] Keep AI results advisory until validity is established.

## Workstream 3 — Pharma MVP (P1)

- [ ] Preserve the existing MSL scenario and fictional source material.
- [ ] Separate source documents, approved claims, scenario knowledge and compliance rules.
- [ ] Add document version, owner, approval status and effective date.
- [ ] Require traceable source references for evidence-sensitive assessments.
- [ ] Add expert review of high-severity flags.
- [ ] Add a customer content onboarding and approval workflow before accepting real company materials.

## Workstream 4 — Assessment quality (P0)

- [ ] Separate evidence extraction, criterion judgement and validation.
- [ ] Reject or explicitly mark unsupported evidence; never visually present unverified quotes as validated.
- [ ] Add score rationale linked to rubric anchor and evidence.
- [ ] Add a human-review state and assessor override audit trail.
- [ ] Build a held-out expert-rated evaluation set with appropriate consent and data governance.
- [ ] Track weighted kappa / ICC as suitable, quote support accuracy, critical omission and error rates, repeated-run stability and subgroup fairness.
- [ ] Test language and speech-recognition effects separately from communication skill.

## Workstream 5 — Educator and institution workflow (P1)

- [ ] Create educator course/cohort workspace.
- [ ] Assign cases to cohorts with due dates and learning objectives.
- [ ] View completion and learner submissions.
- [ ] Review transcript, evidence and AI feedback.
- [ ] Record educator feedback separately from AI assessment.
- [ ] Export a cohort-level formative report.
- [ ] Implement role-based permissions and audit events.

## Workstream 6 — Commercial readiness (P1)

- [ ] Add a tenant-aware deployment configuration.
- [ ] Define a pilot onboarding checklist and support process.
- [ ] Instrument activation, completion, repeat practice, educator review and assessment quality.
- [ ] Establish per-session model cost and delivery time.
- [ ] Validate pricing and procurement requirements in discovery interviews.
- [ ] Produce a pilot evaluation report template.
- [ ] Define service, privacy, security and data-processing documentation.

## Explicitly defer

- Real-time video and emotion recognition.
- Automated high-stakes grading or competency certification.
- Clinical decision support.
- Patient-facing treatment advice.
- Large scenario marketplace.
- Microservices decomposition.
- Advanced predictive learner analytics.
- Unvalidated "competency scores" across unrelated scenarios.
