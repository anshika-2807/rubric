import { connection } from "next/server";
import { ogCard, OG_SIZE } from "@/lib/og";
import { resolveShare } from "@/lib/share";
import { getStore } from "@/lib/engine/store";
import { credentialDescriptor } from "@/lib/engine/skills.js";

export const alt = "Verified skills, shared via rubrik.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const ctx = await resolveShare(token, false); // previews never count as views
  if (!ctx) return ogCard({ kicker: "Link unavailable", title: "rubrik.", footer: "RUBRIK" });
  const verified = await getStore().verified.listByUser(ctx.profile.id);
  return ogCard({
    kicker: "Shared with you",
    title: ctx.profile.display_name || ctx.profile.handle,
    subtitle: ctx.profile.headline,
    chips: verified.map((v) => `${credentialDescriptor(v.skill_id)?.competency} · ${v.level}`),
    footer: `${verified.length} VERIFIED COMPETENC${verified.length === 1 ? "Y" : "IES"}`,
  });
}
