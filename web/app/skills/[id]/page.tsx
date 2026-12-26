// Skill overview: what you'll do, what's measured, what it certifies — before you start.
import Link from "next/link";
import { notFound } from "next/navigation";
import * as skills from "@/lib/engine/skills.js";

export function generateStaticParams() {
  return skills.availableSkills().map((s) => ({ id: s.id }));
}

export default async function SkillPage({ params }: PageProps<"/skills/[id]">) {
  const { id } = await params;
  const s = skills.assessableSkill(id);
  if (!s) notFound();
  const v = s.verification!;
  const d = skills.credentialDescriptor(id)!;

  return (
    <div className="rb-shell rb-section">
      <Link href="/skills" className="rb-label" style={{ textDecoration: "none" }}>← Skills</Link>
      <div className="rb-row" style={{ marginTop: 16 }}>
        <span className="rb-label">{s.code}</span>
        <span className="rb-pill rb-pill-accent">{v.level} · {d.levelName}</span>
        <span className="rb-pill rb-pill-line">{v.archetype}</span>
        <span className="rb-pill rb-pill-line">~{v.durationMin} min</span>
      </div>
      <h1 className="rb-display" style={{ fontSize: "clamp(40px, 6vw, 64px)", marginTop: 16 }}>
        {v.competency}
      </h1>
      <p className="rb-lede" style={{ marginTop: 12 }}>{v.task}</p>
      <p style={{ marginTop: 12, fontSize: 14 }}><b>The shift at {v.level}:</b> {v.levelMeaning}</p>

      <div className="rb-grid-2" style={{ marginTop: 40 }}>
        <div className="rb-panel rb-panel-hard">
          <span className="rb-label">What you do</span>
          <ol style={{ marginTop: 12, paddingLeft: 18, display: "grid", gap: 8, fontSize: 14 }}>
            {v.whatYouDo.map((x) => <li key={x}>{x}</li>)}
          </ol>
        </div>
        <div className="rb-panel">
          <span className="rb-label">What is measured — published, not hidden</span>
          <ul style={{ marginTop: 12, listStyle: "none", padding: 0, display: "grid", gap: 8, fontSize: 14 }}>
            {v.measures.map((x) => <li key={x}>— {x}</li>)}
          </ul>
        </div>
      </div>

      <div className="rb-panel" style={{ marginTop: 18 }}>
        <span className="rb-label">How it&apos;s scored</span>
        <div className="rb-grid-3" style={{ marginTop: 12 }}>
          {v.evidenceStreams.map((e) => (
            <div key={e.name}><p style={{ fontWeight: 600, fontSize: 14 }}>{e.name}</p><p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 4 }}>{e.how}</p></div>
          ))}
        </div>
      </div>

      <div className="rb-grid-2" style={{ marginTop: 18 }}>
        <div className="rb-panel" style={{ borderColor: "var(--accent)" }}>
          <span className="rb-label rb-label-accent">✓ Certifies</span>
          <p style={{ fontSize: 14, marginTop: 8 }}>{v.certifies}</p>
        </div>
        <div className="rb-panel">
          <span className="rb-label">✕ Does not certify</span>
          <p style={{ fontSize: 14, marginTop: 8, color: "var(--ink-muted)" }}>{v.doesNotCertify}</p>
        </div>
      </div>

      <div className="rb-row" style={{ marginTop: 40 }}>
        <Link href={v.assessmentPath} className="rb-btn rb-btn-accent">Start the assessment</Link>
        <span style={{ fontSize: 13, color: "var(--ink-muted)" }}>{d.assurance.tier} · no identity check at this tier</span>
      </div>
    </div>
  );
}
