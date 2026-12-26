import type { Metadata } from "next";
import { SKILLS } from "@/lib/skills";
import { SkillCard } from "@/components/SkillCard";

export const metadata: Metadata = { title: "Skills" };

export default function SkillsPage() {
  return (
    <div className="rb-shell rb-section">
      <span className="rb-label rb-label-accent">Catalogue</span>
      <h1 className="rb-display" style={{ fontSize: 56, marginTop: 12 }}>
        Pick one thing. <span className="rb-turn">Prove it properly.</span>
      </h1>
      <p className="rb-lede" style={{ marginTop: 16 }}>
        Each verification certifies one competency at one level — and says plainly what it does not cover.
      </p>
      <div className="rb-grid-2" style={{ marginTop: 32 }}>
        {SKILLS.map((s) => <SkillCard key={s.id} skill={s} />)}
      </div>
    </div>
  );
}
