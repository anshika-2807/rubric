import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import Link from "next/link";
import { getStore, type Attempt, type Verified } from "@/lib/engine/store";
import { credentialDescriptor } from "@/lib/engine/skills.js";

// Next 16: params is a Promise. The page streams: shell first, data after.
export default function ProfilePage({ params }: PageProps<"/profile/[handle]">) {
  return (
    <Suspense fallback={<div className="rb-shell rb-section"><span className="rb-label">Loading profile…</span></div>}>
      <Profile params={params} />
    </Suspense>
  );
}

async function Profile({ params }: { params: Promise<{ handle: string }> }) {
  await connection(); // per-request data: never prerender (live DB, auth clock)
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
    .from("profiles").select("id, handle, display_name, headline, bio").eq("handle", handle).single();
  if (!profile) notFound();

  const store = getStore();
  const viewer = await getUser();
  const isOwner = viewer?.id === profile.id;
  const verified = await store.verified.listByUser(profile.id);
  // Attempts (incl. not-passed and demo runs) are private to the owner.
  const attempts = isOwner ? (await store.attempts.listByUser(profile.id)).filter((a) => a.status === "complete") : [];
  return <Shell handle={profile.handle} name={profile.display_name ?? profile.handle} headline={profile.headline} bio={profile.bio} verified={verified} attempts={attempts} isOwner={isOwner} />;
}

function Shell({ handle, name, headline, bio, note, verified = [], attempts = [], isOwner = false }: {
  handle: string; name: string; headline?: string | null; bio?: string | null; note?: string;
  verified?: Verified[]; attempts?: Attempt[]; isOwner?: boolean;
}) {
  return (
    <div className="rb-shell rb-section">
      <span className="rb-label">rubrik.app/profile/{handle}</span>
      <h1 className="rb-display" style={{ fontSize: 56, marginTop: 12 }}>{name}</h1>
      {headline && <p className="rb-lede" style={{ marginTop: 6 }}>{headline}</p>}
      {bio && <p style={{ marginTop: 10, fontSize: 15, maxWidth: 640 }}>{bio}</p>}
      {isOwner && (
        <div className="rb-row" style={{ marginTop: 18, gap: 10 }}>
          <Link href="/settings" className="rb-btn rb-btn-sm rb-btn-accent">Share with a recruiter</Link>
          <Link href="/settings" className="rb-btn rb-btn-sm rb-btn-ghost">Edit profile</Link>
        </div>
      )}
      {note && <span className="rb-pill rb-pill-warning" style={{ marginTop: 16 }}><span className="rb-dot" />{note}</span>}
      <div className="rb-panel" style={{ marginTop: 32 }}>
        <span className="rb-label">Verified competencies</span>
        {verified.length === 0 ? (
          <p style={{ marginTop: 8, color: "var(--ink-muted)" }}>
            None yet. Credentials appear here once an assessment passes — each one linked to its evidence.
          </p>
        ) : (
          <div className="rb-grid-2" style={{ marginTop: 14 }}>
            {verified.map((v) => {
              const d = credentialDescriptor(v.skill_id);
              return (
                <Link key={v.id} href={`/result/${v.attempt_id}`} className="rb-card">
                  <div className="rb-row rb-between">
                    <span className="rb-pill rb-pill-solid"><span className="rb-dot" />Verified</span>
                    <span className="rb-label">{v.level}</span>
                  </div>
                  <h3 className="rb-display" style={{ fontSize: 26 }}>{d?.competency ?? v.competency_id}</h3>
                  <div className="rb-card-foot">
                    <span>{d?.skill}</span>
                    <span>{new Date(v.verified_at).toLocaleDateString("en-GB")}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
      {isOwner && attempts.length > 0 && (
        <div className="rb-panel" style={{ marginTop: 18 }}>
          <span className="rb-label">Your attempts · visible to you only</span>
          <div className="rb-stack" style={{ gap: 0, marginTop: 8 }}>
            {attempts.map((a) => (
              <Link key={a.id} href={`/result/${a.id}`} className="rb-row rb-between"
                style={{ padding: "12px 0", borderTop: "1px solid var(--line)", textDecoration: "none" }}>
                <span style={{ fontSize: 14 }}>{credentialDescriptor(a.skill_id)?.competency} · {a.level}</span>
                <span className="rb-label">{a.grading === "model" ? (a.pass ? "Passed" : "Not yet") : a.grading === "degraded" ? "Provisional" : "Demo"} · {a.points}/{a.max_points}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
