import type { Metadata } from "next";
import * as skills from "@/lib/engine/skills.js";
import { PythonSession } from "@/components/assess/PythonSession";
import { RequireSignIn } from "@/components/assess/RequireSignIn";

export const metadata: Metadata = { title: "Python · Maintaining Working Code L2" };

export default function Page() {
  const s = skills.bySkillId("python")!;
  const v = s.verification!;
  return (
    <RequireSignIn>
      <PythonSession title={`${s.name} · ${v.competency} · ${v.level}`} />
    </RequireSignIn>
  );
}
