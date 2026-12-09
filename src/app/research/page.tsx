import type { Metadata } from "next";

export const metadata: Metadata = { title: "Research" };

const STRANDS = [
  ["Design", "How can AI simulation be designed to be sensitive to language, culture, institution and power relations?", "Design-based research; iterative prototyping with educators and learners"],
  ["Assessment validity", "How far do AI rubric scores agree with trained expert raters, and where do they diverge?", "Expert double-rating, inter-rater agreement (e.g. ICC, weighted kappa), error analysis"],
  ["Learning", "Does repeated, context-varied simulation improve communication performance on new tasks?", "Pre/post and controlled designs with transfer tasks"],
  ["Context & equity", "Do speech recognition and AI scoring disadvantage second-language speakers or particular accents?", "Group comparisons by language background; bias audits"],
  ["Ethics & compliance", "Can AI reliably flag misleading or off-label statements in pharmaceutical communication?", "Comparison with compliance-expert annotation"],
];

export default function Research() {
  return (
    <main>
      <section className="band">
        <div className="wrap">
          <h1>Research agenda</h1>
          <p className="lead" style={{ marginTop: 14 }}>
            How can AI-enabled simulation support the development and assessment of context-sensitive professional
            communication in healthcare and life sciences?
          </p>
          <p className="muted">
            ContextComm AI is both a training tool and a research instrument. It connects language and translation
            studies, healthcare communication, intercultural communication and AI-mediated communication.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Five research strands</h2>
          <div className="scroll" style={{ marginTop: 12 }}>
            <table>
              <thead><tr><th>Strand</th><th>Question</th><th>Planned methods</th></tr></thead>
              <tbody>{STRANDS.map(([a, b, c]) => <tr key={a}><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap" style={{ display: "grid", gap: 32, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 22em), 1fr))" }}>
          <div>
            <h2>Design principles</h2>
            <ul>
              <li><b>Scenarios are structured blueprints</b>, not prompts: roles, context dials, hidden information, safety boundaries and rubrics are explicit and versionable.</li>
              <li><b>Simulation and assessment are separated.</b> Characters never grade; a separate assessor scores the saved transcript against behavioural anchors.</li>
              <li><b>Every score cites evidence</b>, and quotes are checked against the transcript automatically.</li>
              <li><b>General and domain competencies are distinct.</b> Pharma scenarios use their own framework and a compliance review.</li>
              <li><b>Context is a variable</b>, so the same task can be compared across languages, literacy levels and settings.</li>
            </ul>
          </div>
          <div>
            <h2>Performance, competence, transfer</h2>
            <p>
              One simulation shows <b>performance</b> on one task. <b>Competence</b> is stable performance across tasks
              and contexts. <b>Transfer</b> is use in real practice. ContextComm reports performance and tracks change
              across attempts; claims about competence or transfer need the validation studies above.
            </p>
            <h2 style={{ marginTop: 24 }}>Data and ethics</h2>
            <ul>
              <li>No accounts. Sessions are stored only in the learner&apos;s browser and can be deleted at any time.</li>
              <li>Conversation text is sent to the configured AI provider to generate replies and feedback.</li>
              <li>All cases, people and products are fictional; learners are asked not to enter real patient data.</li>
              <li>Video and non-verbal analysis are deliberately out of scope until their validity and consent model are established.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Frameworks the scenarios draw on</h2>
          <ul>
            <li>Calgary–Cambridge guide to the medical interview (Kurtz, Silverman &amp; Draper).</li>
            <li>SPIKES protocol for breaking bad news (Baile et al., <i>The Oncologist</i>, 2000).</li>
            <li>Three-talk model of shared decision-making (Elwyn et al., <i>BMJ</i>, 2017).</li>
            <li>Teach-back as a method to confirm understanding.</li>
            <li>Professional standards for working with medical interpreters (first-person interpreting, briefing, segmenting).</li>
            <li>Industry codes of practice for pharmaceutical communication (IFPMA, HKAPI, ABPI), used here as principles only.</li>
          </ul>
          <p className="small muted">Rubrics are adapted from these frameworks for simulation and have not yet been validated.</p>
        </div>
      </section>
    </main>
  );
}
