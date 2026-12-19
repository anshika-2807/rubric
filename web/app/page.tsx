import Link from "next/link";
import { liveSkills } from "@/lib/skills";
import { SkillCard } from "@/components/SkillCard";

const STEPS = [
  ["01", "You demonstrate", "A live simulation or a real artefact. Never multiple choice. Nothing to memorise."],
  ["02", "The situation shifts", "The client misdiagnosed her problem. The brief changes after you commit. Adapting is the test."],
  ["03", "Evidence is scored", "Public anchors, scored 0/1/2. No score above zero without a quote or measurement behind it."],
  ["04", "A verdict, with limits", "A threshold fixed in advance. The credential says what it covers — and what it doesn't."],
];

export default function Home() {
  return (
    <div className="rb-shell">
      <header className="rb-section" style={{ paddingTop: 96 }}>
        <span className="rb-pill rb-pill-solid"><span className="rb-dot" />Performance-based verification</span>
        <h1 className="rb-display" style={{ fontSize: "clamp(44px, 7vw, 88px)", marginTop: 32, maxWidth: 900 }}>
          A certificate proves you attended.{" "}
          <span className="rb-turn">rubrik. proves you can actually do it.</span>
        </h1>
        <p className="rb-lede" style={{ marginTop: 24 }}>
          You demonstrate the skill in a situation that shifts under you. Every judgement is tied to
          something you actually did — quoted, timestamped, checkable.
        </p>
        <div className="rb-row" style={{ marginTop: 40, gap: 24 }}>
          <Link href="/skills" className="rb-btn rb-btn-accent">Pick a skill to verify</Link>
          <Link href="/#how" className="rb-link">How it works</Link>
        </div>
      </header>

      <section id="how" className="rb-section">
        <div className="rb-row rb-between">
          <h2 className="rb-display" style={{ fontSize: 40 }}>How a verification works</h2>
          <span className="rb-label">Four steps · ~20 minutes</span>
        </div>
        <div className="rb-stats" style={{ marginTop: 24, gridAutoFlow: "row", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
          {STEPS.map(([n, h, p]) => (
            <div key={n} className="rb-stat" style={{ textAlign: "left", padding: 28 }}>
              <span className="rb-label rb-label-accent">{n}</span>
              <h3 className="rb-display" style={{ fontSize: 24, marginTop: 12 }}>{h}</h3>
              <p style={{ fontSize: 14, lineHeight: 1.5, marginTop: 8, color: "var(--ink-muted)" }}>{p}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rb-section">
        <div className="rb-row rb-between">
          <h2 className="rb-display" style={{ fontSize: 40 }}>Verifiable today</h2>
          <Link href="/skills" className="rb-link">Full catalogue →</Link>
        </div>
        <div className="rb-grid-2" style={{ marginTop: 24 }}>
          {liveSkills().map((s) => <SkillCard key={s.id} skill={s} />)}
        </div>
      </section>
    </div>
  );
}
