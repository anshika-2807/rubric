// Methodology — public, always. A verifier should be able to judge whether our
// signal means anything without seeing anyone's evidence. The rubrics below are
// read from the same modules the evaluator uses, so this page can't drift.
import type { Metadata } from "next";
import Link from "next/link";
import { LEVELS, V1_ASSURANCE, availableSkills } from "@/lib/engine/skills.js";
import { PROBLEM_FRAMING_L2, SECONDARY } from "@/lib/engine/anchors.js";
import { COMPOSITION_L2 } from "@/lib/engine/composition/anchors.js";
import { DATA_L2 } from "@/lib/engine/data/anchors.js";
import { PY_L2 } from "@/lib/engine/python/anchors.js";
import { MW_L2 } from "@/lib/engine/marketing/anchors.js";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How rubrik. decides you can: public rubrics, evidence-linked scores, pass rules in code.",
};

type Item = { id: string; text: string };
type AnchorSet = { competency: string; level: string; passThreshold: number; anchors: Item[]; universalFails: Item[] };

const PRINCIPLES = [
  ["Evidence-linked", "Every score above zero cites the exact thing you said, or a measurement taken from what you built. No quote, no points."],
  ["Conclusion-blind", "Judgement tasks have no answer key. We score your process and whether your reasoning fits what you found — not whether we agree."],
  ["Policy, not opinion", "The AI proposes anchor scores. The pass line and the automatic-fail rules are fixed in code. A model cannot decide to pass you."],
  ["Two streams", "Next to the judged anchors runs something computed: a client trust curve, or geometry of your layout. You can't talk your way past arithmetic."],
  ["Open-book", "Assume you'll look things up. The situation changes under you, and you must explain what you did — shortcuts still need understanding."],
  ["Nothing to memorise", "No question bank. The scenario is private and the shift is the point, so last year's answers are worth nothing."],
];

const GAPS = [
  ["No identity check", "We know a session happened and what was said. We don't know who was typing. Proctoring belongs to higher assurance tiers, not built yet."],
  ["No human review", "No appeals, no expert audit, no sampling for evaluator drift. Designed, not built."],
  ["No expiry yet", "A verification doesn't decay yet, so recency isn't priced in."],
  ["One scenario per competency", "Production should generate a fresh private instance per candidate. Today there's one hand-written instance."],
  ["No AI baseline yet", "The bar should sit above what a raw frontier model scores unaided. We haven't run those baselines, so we don't claim it."],
  ["Competencies, not whole skills", "We verify single competencies. Skill-level claims need a capstone, and the credential says so."],
];

function AnchorTable({ set }: { set: AnchorSet }) {
  return (
    <div className="rb-panel" style={{ padding: "0 24px 18px" }}>
      <div className="rb-row rb-between" style={{ padding: "18px 0 6px" }}>
        <span className="rb-label">{set.competency} · {set.level}</span>
        <span className="rb-label">Pass at {set.passThreshold}/{set.anchors.length * 2} and no automatic fail</span>
      </div>
      {set.anchors.map((a) => (
        <div key={a.id} className="rb-def-row">
          <span className="rb-mono" style={{ color: "var(--accent-ink)" }}>{a.id}</span><span>{a.text}</span>
        </div>
      ))}
      <div style={{ padding: "18px 0 6px", borderTop: "1px solid var(--line)" }}>
        <span className="rb-label">Automatic fails — any one fails the level, whatever the points</span>
      </div>
      {set.universalFails.map((f) => (
        <div key={f.id} className="rb-def-row" style={{ color: "var(--ink-muted)" }}>
          <span className="rb-mono">{f.id}</span><span>{f.text}</span>
        </div>
      ))}
    </div>
  );
}

export default function Methodology() {
  const live = availableSkills().length;
  return (
    <div className="rb-shell" style={{ paddingBlock: "64px 96px" }}>
      <header style={{ maxWidth: "70ch" }}>
        <span className="rb-label rb-label-accent">Methodology · public</span>
        <h1 className="rb-display" style={{ fontSize: "clamp(48px, 8vw, 88px)", marginTop: 14 }}>How we decide<br />you <span className="rb-turn">can</span>.</h1>
        <p className="rb-lede" style={{ marginTop: 20 }}>
          Everything here is public on purpose. Candidates know the criteria in advance, and hiring teams can judge the
          signal without seeing anyone&apos;s transcript. If knowing the anchors let you fake them, the anchors would be the problem.
        </p>
      </header>

      <section className="rb-grid-3" style={{ marginTop: 48, gap: 16 }}>
        {PRINCIPLES.map(([h, p]) => (
          <div key={h} className="rb-panel"><h3 className="rb-display" style={{ fontSize: 22 }}>{h}</h3>
            <p style={{ fontSize: 14, color: "var(--ink-muted)", marginTop: 8 }}>{p}</p></div>
        ))}
      </section>

      <section style={{ marginTop: 64 }}>
        <h2 className="rb-display" style={{ fontSize: 36 }}>Levels</h2>
        <p style={{ fontSize: 15, color: "var(--ink-muted)", marginTop: 8, maxWidth: "68ch" }}>
          Levels differ by how much the situation misleads or moves — not by how hard the task is. Each states the assurance it can honestly claim.
        </p>
        <div className="rb-panel" style={{ padding: "0 24px 12px", marginTop: 18 }}>
          {LEVELS.map((l: { id: string; name: string; meaning: string; assurance: string; available: boolean }) => (
            <div key={l.id} className="rb-level-row" style={{ opacity: l.available ? 1 : 0.55 }}>
              <span className="rb-mono" style={{ color: l.available ? "var(--accent-ink)" : undefined }}>{l.id}</span>
              <b>{l.name}</b>
              <span style={{ color: "var(--ink-muted)" }}>{l.meaning}</span>
              <span className="rb-mono" style={{ fontSize: 11 }}>{l.assurance}</span>
            </div>
          ))}
        </div>
        <div className="rb-notice" style={{ marginTop: 14 }}>
          <span className="rb-notice-mark">◆</span>
          <span>Only <b>L2</b> is live, at one tier: <b>{V1_ASSURANCE.tier}</b>. {V1_ASSURANCE.note}</span>
        </div>
      </section>

      <section style={{ marginTop: 64 }}>
        <h2 className="rb-display" style={{ fontSize: 36 }}>Live defence: telling a person from a chatbot</h2>
        <p style={{ fontSize: 16, marginTop: 10, maxWidth: "68ch", lineHeight: 1.6 }}>
          We tested our own assessments with an AI that saw only what a student sees. It produced work good enough to pass.
          So the work alone can&apos;t prove who did it. On Python, Excel and Marketing Writing, after the final submission, you answer four timed questions
          about your own work, one at a time, with no going back and pasting disabled. Python questions ask what your code returns
          for new inputs (we run it and compare) and what you would change for a new rule.
        </p>
        <p style={{ fontSize: 16, marginTop: 10, maxWidth: "68ch", lineHeight: 1.6 }}>
          The server measures the time. The browser reports leaving the page, paste attempts and text that wasn&apos;t typed. These
          signals never fail anyone on their own: more than one of them withholds the <b>Verified</b> label, and recruiters see them.
          It isn&apos;t cheat-proof. It makes relaying the work to a chatbot slow, visible and unlikely.
        </p>
      </section>

      <section style={{ marginTop: 64 }}>
        <h2 className="rb-display" style={{ fontSize: 36 }}>The anchors we score against</h2>
        <p style={{ fontSize: 15, color: "var(--ink-muted)", marginTop: 8, maxWidth: "68ch" }}>
          The live rubrics, printed from the same code the evaluator loads. 0 = absent · 1 = present · 2 = present with distinction.
        </p>
        <div className="rb-stack" style={{ gap: 18, marginTop: 18 }}>
          <AnchorTable set={PROBLEM_FRAMING_L2 as AnchorSet} />
          <AnchorTable set={COMPOSITION_L2 as AnchorSet} />
          <AnchorTable set={DATA_L2 as AnchorSet} />
          <AnchorTable set={PY_L2 as AnchorSet} />
          <AnchorTable set={MW_L2 as AnchorSet} />
          <div className="rb-panel" style={{ padding: "0 24px 18px" }}>
            <div style={{ padding: "18px 0 6px" }}><span className="rb-label">Secondary evidence — recorded even when the main competency doesn&apos;t pass</span></div>
            {(SECONDARY as { anchors: Item[] }[]).flatMap((s) => s.anchors).map((a) => (
              <div key={a.id} className="rb-def-row" style={{ color: "var(--ink-muted)" }}><span className="rb-mono">{a.id}</span><span>{a.text}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ marginTop: 64 }}>
        <h2 className="rb-display" style={{ fontSize: 36 }}>What this version does not do</h2>
        <p style={{ fontSize: 15, color: "var(--ink-muted)", marginTop: 8, maxWidth: "68ch" }}>
          Listing the gaps is part of the method. A verification product that overstates itself is worse than none.
        </p>
        <div className="rb-grid-3" style={{ marginTop: 18, gap: 16 }}>
          {GAPS.map(([h, p]) => (
            <div key={h} className="rb-panel"><span className="rb-label">✕</span>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginTop: 6 }}>{h}</h3>
              <p style={{ fontSize: 14, color: "var(--ink-muted)", marginTop: 6 }}>{p}</p></div>
          ))}
        </div>
      </section>

      <section className="rb-panel rb-panel-inverse" style={{ marginTop: 64, padding: 40 }}>
        <span className="rb-label">Try it yourself</span>
        <h2 className="rb-display" style={{ fontSize: 30, marginTop: 12 }}>The fastest way to judge an assessment is to take it.</h2>
        <p style={{ fontSize: 14, opacity: 0.75, marginTop: 10 }}>Hiring managers included. ~20 minutes each.</p>
        <Link href="/skills" className="rb-btn rb-btn-accent" style={{ marginTop: 18 }}>See the {live} live assessments</Link>
      </section>
    </div>
  );
}
