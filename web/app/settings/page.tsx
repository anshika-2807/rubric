import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { connection } from "next/server";
import { createClient, getUser } from "@/lib/supabase/server";
import { ProfileForm } from "./ProfileForm";
import { CopyButton } from "./CopyButton";
import { createShareLink, deleteShareLink, setRevoked } from "./actions";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="rb-shell rb-section" style={{ maxWidth: 860 }}>
      <span className="rb-label rb-label-accent">Settings</span>
      <h1 className="rb-display" style={{ fontSize: 48, marginTop: 12 }}>Your profile, <span className="rb-turn">your rules.</span></h1>
      <Suspense fallback={<p className="rb-label" style={{ marginTop: 24 }}>Loading…</p>}>
        <Settings />
      </Suspense>
    </div>
  );
}

function linkState(l: { revoked: boolean; expires_at: string | null }) {
  if (l.revoked) return { text: "Revoked", cls: "rb-pill-danger" };
  if (l.expires_at && new Date(l.expires_at) < new Date()) return { text: "Expired", cls: "rb-pill-warning" };
  return { text: "Live", cls: "rb-pill-success" };
}

async function Settings() {
  await connection(); // per-request: live data + clock
  const user = await getUser();
  if (!user) redirect("/login");
  const supabase = await createClient();
  const [{ data: profile }, { data: links }] = await Promise.all([
    supabase.from("profiles").select("handle, display_name, headline, bio").eq("id", user.id).single(),
    supabase.from("share_links").select("*").order("created_at", { ascending: false }),
  ]);
  if (!profile) redirect("/login");

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;

  return (
    <>
      <section className="rb-panel rb-panel-hard" style={{ marginTop: 32 }}>
        <div className="rb-row rb-between">
          <span className="rb-label">Public profile</span>
          <Link href={`/profile/${profile.handle}`} className="rb-link" style={{ fontSize: 13 }}>View →</Link>
        </div>
        <div style={{ marginTop: 16 }}><ProfileForm profile={profile} /></div>
      </section>

      <section className="rb-panel" style={{ marginTop: 24 }}>
        <span className="rb-label">Share links</span>
        <p style={{ fontSize: 14, color: "var(--ink-muted)", marginTop: 8, maxWidth: 620 }}>
          Make one link per application. Choose whether it shows your evidence, set an expiry, and revoke it any time.
          Views are counted, so you know when someone opened it.
        </p>

        <form action={createShareLink} className="rb-row" style={{ marginTop: 18, alignItems: "flex-end" }}>
          <label style={{ flex: "1 1 200px" }}><span className="rb-label rb-field-label">Label (only you see this)</span>
            <input className="rb-field" name="label" placeholder="e.g. Deloitte internship" maxLength={60} /></label>
          <label><span className="rb-label rb-field-label">Expires</span>
            <select className="rb-field" name="expires" defaultValue="30">
              <option value="7">in 7 days</option><option value="30">in 30 days</option><option value="0">never</option>
            </select></label>
          <label className="rb-row" style={{ gap: 8, fontSize: 14, paddingBottom: 12 }}>
            <input type="checkbox" name="include_evidence" /> Show evidence (quotes, work, transcript)
          </label>
          <button className="rb-btn rb-btn-accent">Create link</button>
        </form>

        <div style={{ marginTop: 20 }}>
          {(links ?? []).length === 0 && <p style={{ fontSize: 14, color: "var(--ink-muted)" }}>No links yet.</p>}
          {(links ?? []).map((l) => {
            const s = linkState(l);
            const url = `${origin}/s/${l.token}`;
            return (
              <div key={l.id} style={{ borderTop: "1px solid var(--line)", padding: "14px 0" }} className="rb-stack">
                <div className="rb-row rb-between">
                  <span style={{ fontWeight: 600 }}>{l.label}</span>
                  <span className="rb-row" style={{ gap: 8 }}>
                    <span className={`rb-pill ${s.cls}`}><span className="rb-dot" />{s.text}</span>
                    <span className="rb-pill rb-pill-line">{l.include_evidence ? "With evidence" : "Summary only"}</span>
                  </span>
                </div>
                <div className="rb-row" style={{ gap: 10 }}>
                  <code style={{ fontSize: 12, background: "var(--paper-alt)", padding: "6px 8px", wordBreak: "break-all" }}>{url}</code>
                  <CopyButton text={url} />
                  <form action={setRevoked}>
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="revoked" value={String(!l.revoked)} />
                    <button className="rb-btn rb-btn-sm rb-btn-ghost">{l.revoked ? "Restore" : "Revoke"}</button>
                  </form>
                  <form action={deleteShareLink}>
                    <input type="hidden" name="id" value={l.id} />
                    <button className="rb-btn rb-btn-sm rb-btn-quiet">Delete</button>
                  </form>
                </div>
                <span className="rb-label" style={{ textTransform: "none" }}>
                  {l.view_count} view{l.view_count === 1 ? "" : "s"}
                  {l.last_viewed_at ? ` · last ${new Date(l.last_viewed_at).toLocaleString("en-GB")}` : ""}
                  {l.expires_at ? ` · expires ${new Date(l.expires_at).toLocaleDateString("en-GB")}` : " · never expires"}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
