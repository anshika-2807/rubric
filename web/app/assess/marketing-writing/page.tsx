import type { Metadata } from "next";
import * as skills from "@/lib/engine/skills.js";
import { MarketingSession } from "@/components/assess/MarketingSession";
import { RequireSignIn } from "@/components/assess/RequireSignIn";

export const metadata: Metadata = { title: "Marketing Writing · Writing to a Brief L2" };

export default function Page() {
  const s = skills.bySkillId("marketing-writing")!;
  const v = s.verification!;
  return (
    <RequireSignIn>
      <MarketingSession title={`${s.name} · ${v.competency} · ${v.level}`} />
    </RequireSignIn>
  );
}
