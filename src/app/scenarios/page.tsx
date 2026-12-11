import type { Metadata } from "next";
import { SCENARIOS } from "@/lib/scenarios";
import { ScenarioCard } from "@/components/ScenarioCard";

export const metadata: Metadata = { title: "Scenarios" };

export default function ScenariosPage() {
  const groups = [
    { id: "healthcare", title: "Clinical Education", note: "Formative communication practice for medical, nursing, pharmacy and international healthcare learners. AI feedback supports learning and educator review; it is not a validated competency grade." },
    { id: "pharma", title: "Pharma & Life Sciences", note: "MSL scientific exchange practice, evidence interpretation, fair balance and domain-specific compliance scenarios." },
  ] as const;
  return (
    <main className="band">
      <div className="wrap">
        <h1>Choose a training pathway</h1>
        <p className="lead muted" style={{ marginTop: 12 }}>
          Each scenario is a structured blueprint: roles, context dials, hidden information, safety boundaries and a
          behavioural rubric.
        </p>
        {groups.map((g) => (
          <section key={g.id} style={{ marginTop: 36 }}>
            <h2>{g.title}</h2>
            <p className="muted">{g.note}</p>
            <div className="grid" style={{ marginTop: 12 }}>
              {SCENARIOS.filter((s) => s.domain === g.id).map((s) => <ScenarioCard key={s.id} s={s} />)}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
