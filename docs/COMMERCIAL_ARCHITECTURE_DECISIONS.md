# ContextComm — Commercial Architecture Decisions

## ADR-001: One shared platform, two domain products

**Decision:** Maintain one ContextComm platform with Clinical Education and Pharma product experiences.

**Reason:** Simulation orchestration, scenario state, evidence-grounded assessment and learning workflow are reusable. Domain rubrics, approved knowledge, users and reporting remain separated.

## ADR-002: Clinical Education and Pharma have different trust boundaries

**Decision:** Clinical content and Pharma approved-source content must not share implicit knowledge or compliance rules.

**Reason:** A clinical education case has learning and patient communication objectives; Pharma training has industry-specific scientific exchange and promotional compliance requirements.

## ADR-003: Formative AI feedback before automated grading

**Decision:** AI assessment is advisory and formative. Educator review is available for institutional use.

**Reason:** Current quote verification is not proof of construct validity or scoring agreement. Formal grading requires appropriate validation, governance and institutional approval.

## ADR-004: Server-owned session state before cohort analytics

**Decision:** Move authoritative transcripts and scenario state to the server before launching cohort and educator features.

**Reason:** Client-submitted transcripts are not an adequate source of truth for organisational learning records, integrity and reproducible assessment.

## ADR-005: Modular monolith initially

**Decision:** Retain Next.js and modularise by domain and capability. Defer microservices.

**Reason:** Current scale and team size do not justify operational complexity. Clear internal interfaces are more valuable than distributed deployment at this stage.

## ADR-006: No real patient-identifiable data in initial pilots

**Decision:** Use fictional scenarios and synthetic learner cases. Do not solicit patient-identifiable data.

**Reason:** Avoid unnecessary health-data risk while validating the product. Any future processing of real health data needs separate legal, security and clinical governance review.

## ADR-007: Assessment evidence must be traceable and honest

**Decision:** Unverified or unsupported evidence must be clearly marked and must not be displayed as a validated basis for a score.

**Reason:** Trust in feedback depends on inspectable source evidence, not fluent text alone.

## ADR-008: Defer video and affect recognition

**Decision:** Text and voice are the first interaction modes. Video analysis is outside the initial MVP.

**Reason:** It increases cost, consent and privacy burden, and validity challenges without first proving the value of simulation and feedback.
