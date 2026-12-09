import Link from "next/link";
import type { Scenario } from "@/lib/types";

export function ScenarioCard({ s }: { s: Scenario }) {
  return (
    <Link href={`/scenarios/${s.id}`} className="card">
      <span className={`tag ${s.domain}`}>{s.domain === "pharma" ? "Pharma & life sciences" : "Healthcare"} · {s.pathway}</span>
      <h3>{s.title}</h3>
      <div className="zh">{s.titleZh}</div>
      <p className="small muted" style={{ margin: 0 }}>{s.summary}</p>
      <p className="small" style={{ margin: "auto 0 0" }}>
        {s.characters.length} AI {s.characters.length > 1 ? "characters" : "character"} · {s.rubric.length} rubric dimensions · about {s.minutes} min
      </p>
    </Link>
  );
}
