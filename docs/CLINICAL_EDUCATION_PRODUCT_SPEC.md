# ContextComm Clinical Education — Product Specification

## 1. Product objective

Provide healthcare learners with repeatable, context-sensitive practice in clinical communication, with structured formative feedback and educator oversight.

## 2. Target users

- Medical students.
- Nursing students.
- Pharmacy students.
- Allied-health students.
- International healthcare students.
- Clinical communication educators.
- Simulation and clinical skills centres.

## 3. Learner journey

1. **Course / learning objective:** understand the competency being practised.
2. **Case briefing:** review learner role, patient context, task, boundaries and assessment criteria.
3. **Context selection:** choose language, health literacy, emotional state, time pressure, family presence or interpreter configuration where educationally relevant.
4. **Simulation:** interact with one or more AI characters. The patient should behave consistently with a structured case state.
5. **Formative feedback:** review strengths, improvement opportunities and exact transcript evidence.
6. **Reflection:** answer focused questions about what went well, what was difficult and what they would change.
7. **Repeat:** practise the same objective with a changed context or patient response.
8. **Progress:** review attempts over time without treating raw AI scores as proof of competence.

## 4. Initial curriculum structure

### Module A — Consultation foundations
- Introduce self and role.
- Establish rapport and privacy.
- Set an agenda.
- Explore patient's ideas, concerns and expectations.
- Gather relevant information and summarise.

### Module B — Explaining diagnosis and treatment
- Explain findings in plain language.
- Tailor detail to health literacy.
- Explain options, benefits, risks and uncertainty.
- Respond to questions without inventing clinical information.
- Check understanding with teach-back.

### Module C — Shared decision-making
- Choice talk.
- Option talk.
- Decision talk.
- Explore patient values and practical constraints.
- Agree next steps or a plan to decide.

### Module D — Patient education and continuity
- Medication counselling.
- Adherence and barriers.
- Discharge instructions.
- Safety-netting and follow-up.
- Teach-back.

### Module E — Difficult conversations
- Breaking bad news.
- Responding to emotion.
- Uncertainty and prognosis.
- Family involvement.
- Goals of care.

### Module F — Cross-cultural and multilingual communication
- Working with professional interpreters.
- Direct patient address.
- Short interpreted segments.
- Family and power dynamics.
- Health literacy and culturally responsive questioning.

## 5. Existing scenario mapping

| Existing scenario | Curriculum mapping | Recommended product treatment |
|---|---|---|
| `sdm-insulin` | Shared decision-making; treatment explanation; adherence | First structured lesson and pilot case |
| `interpreter-af` | Interpreter-mediated consultation; medication history; teach-back | Flagship multilingual case |
| `bad-news` | Difficult conversations; empathy; family involvement; goals of care | Advanced case |
| `msl-exchange` | Pharma scientific exchange | Separate Pharma product line |

## 6. First three clinical learning units

### Unit 1 — Shared decision-making in type 2 diabetes

**Learner role:** primary care clinician.  
**Patient:** Mrs Wong, 58, concerned about treatment escalation and injections.  
**Learning objectives:**
- Elicit ideas, concerns and expectations.
- Explore practical adherence barriers non-judgementally.
- Present options with balanced benefits and downsides.
- Support shared decision-making.
- Check understanding and agree next steps.

**Feedback:** use the existing rubric, with clearer objective mapping and evidence requirements.

**Reflection prompts:**
- Which patient concern most influenced the conversation?
- Did you offer options before recommending a plan?
- What evidence from the dialogue suggests the patient understood?
- What would you change in a second attempt?

### Unit 2 — Explaining a new medicine with an interpreter

**Learner role:** clinician communicating through a professional interpreter.  
**Patient:** Mr Chan, 74, speaking Cantonese or Putonghua.  
**Learning objectives:**
- Brief the interpreter.
- Address the patient directly.
- Use short, interpretable segments.
- Ask about medicines, herbs and supplements specifically.
- Elicit concerns and use teach-back.
- Manage family participation while respecting patient autonomy.

### Unit 3 — Responding to serious news and family emotion

**Learner role:** medical registrar.  
**Family member:** patient's son.  
**Learning objectives:**
- Establish the family member's understanding.
- Communicate serious information clearly and compassionately.
- Respond to emotion.
- Explore the patient's values and wishes.
- Explain next steps without transferring clinical responsibility to the family.

### Unit 4 — Discharge education and follow-up planning

**Learner role:** nurse completing a discharge conversation.  
**Patient:** Mr Lewis, 72, preparing to go home with a written discharge plan; his daughter may be present.  
**Learning objectives:**
- Explain the supplied written plan in manageable, plain-language sections.
- Explore reading, memory and practical support needs without judgement.
- Use teach-back to check the patient's understanding.
- Include family support only with the patient's agreement and within realistic limits.
- Avoid inventing medication instructions, warning symptoms, dates or contact details; identify how to verify missing information.

**Tasks:** explaining the discharge plan; planning support after discharge.  
**Safety boundary:** this is a communication exercise. The learner must use only the fictional plan supplied in the case and refer unclear clinical information to the responsible team.

## 7. Assessment design

Each lesson should map observable behaviours to versioned rubric criteria.

Feedback output should distinguish:
- Transcript evidence.
- AI interpretation.
- Rubric criterion and anchor.
- Confidence / uncertainty.
- Suggested alternative phrasing.
- Educator review status.

Do not generate a single universal score across all modules. Compare attempts only when the scenario, rubric and assessment configuration are sufficiently comparable.

## 8. Educator workflow

- Create a course or teaching session.
- Select learning objectives and cases.
- Assign cases to a cohort.
- Review completion and learner reflections.
- Inspect transcript evidence and AI formative feedback.
- Add educator comments or override an assessment with an audit trail.
- Export a formative cohort report.

## 9. MVP acceptance criteria

The first Clinical Education pilot is ready when:
- A learner can complete the full learning cycle without help.
- The scenario state remains consistent across turns.
- The assessment maps to the correct rubric version.
- Every displayed evidence excerpt is verifiable and clearly labelled.
- An educator can review a learner's transcript and feedback.
- The learner can reflect and repeat a case.
- No real patient data is required.
- The product clearly states that AI feedback is formative and not a substitute for educator judgement.

## 10. Out of scope for MVP

- Automated summative grading.
- Clinical competency certification.
- Real patient consultations.
- Video emotion analysis.
- Autonomous clinical recommendations.
