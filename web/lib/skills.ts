// Skill catalogue — browser-safe fields only.
// Ported from engine/skills.js. Hidden material (briefs, cues, anchors,
// thresholds) never lives here: this file ships to the browser.

export type Skill = {
  id: string;
  code: string;
  name: string;
  category: string;
  archetype: string;
  available: boolean;
  blurb: string;
  level?: string;
  competency?: string;
  durationMin?: number;
};

export const SKILLS: Skill[] = [
  {
    id: "consultancy", code: "RB-CON-01", name: "Consultancy", category: "Communication",
    archetype: "Simulation", available: true, level: "L2", competency: "Problem Framing", durationMin: 20,
    blurb: "A live client who does not know what their real problem is. Uncover it, reframe it, and get them to agree.",
  },
  {
    id: "visual-layout", code: "RB-DSG-01", name: "Visual Layout & Composition", category: "Design",
    archetype: "Artifact + defense", available: true, level: "L2", competency: "Composition under a changing brief", durationMin: 15,
    blurb: "Compose a poster from supplied elements. Then the brief changes, and you have to adapt rather than restart.",
  },
  {
    id: "excel-data", code: "RB-DAT-02", name: "Excel & Data Analysis", category: "Data",
    archetype: "Output-verifiable", available: true, level: "L2", competency: "Trustworthy Analysis", durationMin: 30,
    blurb: "A messy real dataset and a question from a manager. Clean it, answer it, defend the numbers.",
  },
  // Planned — added one by one, each after its rubric research (see docs/system-design-v2.md).

  {
    id: "python", code: "RB-ENG-02", name: "Python", category: "Engineering",
    archetype: "Output-verifiable", available: true, level: "L2", competency: "Maintaining Working Code", durationMin: 35,
    blurb: "Fix and extend someone else's code when the requirement shifts. Judged on hidden tests and your explanation.",
  },
  {
    id: "marketing-writing", code: "RB-WRT-02", name: "Marketing Writing", category: "Writing",
    archetype: "Artifact + defense", available: true, level: "L2", competency: "Writing to a Brief", durationMin: 30,
    blurb: "Write launch copy for a real brief and audience. Then the price and audience change. Adapt, and rewrite live.",
  },
];

export const liveSkills = () => SKILLS.filter((s) => s.available);
