import type { Metadata } from "next";
import * as skills from "@/lib/engine/skills.js";
import { CompositionSession } from "@/components/assess/CompositionSession";
import { RequireSignIn } from "@/components/assess/RequireSignIn";

export const metadata: Metadata = { title: "Visual Layout · Composition L2" };

export default function Page() {
  const s = skills.bySkillId("visual-layout")!;
  const v = s.verification!;
  return (
    <RequireSignIn>
      <CompositionSession title={`${s.name} · ${v.competency} · ${v.level}`} />
    </RequireSignIn>
  );
}
