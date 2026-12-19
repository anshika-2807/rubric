import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

// Next 16: params is a Promise. The page streams: shell first, data after.
export default function ProfilePage({ params }: PageProps<"/profile/[handle]">) {
  return (
    <Suspense fallback={<div className="rb-shell rb-section"><span className="rb-label">Loading profile…</span></div>}>
      <Profile params={params} />
    </Suspense>
  );
}

async function Profile({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  if (!supabaseConfigured) return <Shell handle={handle} name={handle} note="Demo profile · auth not configured" />;

  // "/profile/me" → your own profile.
  if (handle === "me") {
    const user = await getUser();
    if (!user) redirect("/login");
    const supabase = await createClient();
    const { data } = await supabase.from("profiles").select("handle").eq("id", user.id).single();
    if (!data) notFound();
    redirect(`/profile/${data.handle}`);
  }

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles").select("handle, display_name").eq("handle", handle).single();
  if (!profile) notFound();
  return <Shell handle={profile.handle} name={profile.display_name ?? profile.handle} />;
}

function Shell({ handle, name, note }: { handle: string; name: string; note?: string }) {
  return (
    <div className="rb-shell rb-section">
      <span className="rb-label">rubrik.app/profile/{handle}</span>
      <h1 className="rb-display" style={{ fontSize: 56, marginTop: 12 }}>{name}</h1>
      {note && <span className="rb-pill rb-pill-warning" style={{ marginTop: 16 }}><span className="rb-dot" />{note}</span>}
      <div className="rb-panel" style={{ marginTop: 32 }}>
        <span className="rb-label">Verified competencies</span>
        <p style={{ marginTop: 8, color: "var(--ink-muted)" }}>
          None yet. Credentials appear here once an assessment passes — each one linked to its evidence.
        </p>
      </div>
    </div>
  );
}
