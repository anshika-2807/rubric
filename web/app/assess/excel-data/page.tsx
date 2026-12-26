import type { Metadata } from "next";
import * as skills from "@/lib/engine/skills.js";
import { DataSession } from "@/components/assess/DataSession";
import { RequireSignIn } from "@/components/assess/RequireSignIn";

export const metadata: Metadata = { title: "Excel & Data · Trustworthy Analysis L2" };

export default function Page() {
  const s = skills.bySkillId("excel-data")!;
  const v = s.verification!;
  return (
    <RequireSignIn>
      <DataSession title={`${s.name} · ${v.competency} · ${v.level}`} />
    </RequireSignIn>
  );
}
