import Link from "next/link";
import type { Skill } from "@/lib/skills";

// One component, two states. Planned skills render but cannot be clicked:
// the catalogue must never imply an unbuilt assessment exists.
export function SkillCard({ skill }: { skill: Skill }) {
  const body = (
    <>
      <div className="rb-row rb-between">
        <span className="rb-label">{skill.code}</span>
        {skill.available ? (
          <span className="rb-pill rb-pill-accent">{skill.level} · {skill.archetype}</span>
        ) : (
          <span className="rb-pill rb-pill-line">Planned</span>
        )}
      </div>
      <div className="rb-stack" style={{ gap: 8 }}>
        <h3 className="rb-display" style={{ fontSize: 30 }}>{skill.name}</h3>
        <p style={{ fontSize: 14, lineHeight: 1.5, color: "var(--ink-muted)" }}>{skill.blurb}</p>
      </div>
      <div className="rb-card-foot">
        <span>{skill.available ? `Verifies · ${skill.competency}` : skill.category}</span>
        {skill.available && <span className="rb-card-cta">~{skill.durationMin} min →</span>}
      </div>
    </>
  );

  return skill.available ? (
    <Link href={`/skills#${skill.id}`} id={skill.id} className="rb-card">{body}</Link>
  ) : (
    <div className="rb-card" aria-disabled="true">{body}</div>
  );
}
