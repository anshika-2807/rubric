import type { Metadata } from "next";
import * as skills from "@/lib/engine/skills.js";
import { ConsultancySession } from "@/components/assess/ConsultancySession";
import { RequireSignIn } from "@/components/assess/RequireSignIn";

export const metadata: Metadata = { title: "Consultancy · Problem Framing L2" };

export default function Page() {
  const s = skills.bySkillId("consultancy")!;
  const v = s.verification!;
  return (
    <RequireSignIn>
      <ConsultancySession title={`${s.name} · ${v.competency} · ${v.level}`} measures={v.measures} />
    </RequireSignIn>
  );
}
