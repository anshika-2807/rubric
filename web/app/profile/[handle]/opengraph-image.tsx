import { connection } from "next/server";
import { ogCard, OG_SIZE } from "@/lib/og";
import { getAdmin } from "@/lib/supabase/admin";
import { getStore } from "@/lib/engine/store";
import { credentialDescriptor } from "@/lib/engine/skills.js";

export const alt = "Verified skills on rubrik.";
export const size = OG_SIZE;
export const contentType = "image/png";

// Public data only: name, headline, verified credentials (all public by RLS).
export default async function Image({ params }: { params: Promise<{ handle: string }> }) {
  await connection();
  const { handle } = await params;
  const db = getAdmin();
  const { data: p } = db ? await db.from("profiles").select("id, handle, display_name, headline").eq("handle", handle).maybeSingle() : { data: null };
  if (!p) return ogCard({ kicker: "Profile", title: "rubrik.", footer: "RUBRIK" });
  const verified = await getStore().verified.listByUser(p.id);
  return ogCard({
    kicker: verified.length ? `${verified.length} verified` : "Profile",
    title: p.display_name || p.handle,
    subtitle: p.headline,
    chips: verified.map((v) => `${credentialDescriptor(v.skill_id)?.competency} · ${v.level}`),
    footer: `RUBRIK/PROFILE/${p.handle.toUpperCase()}`,
  });
}
