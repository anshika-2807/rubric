// Recruiter view — what a company sees when a student sends a share link.
// No login. The token is checked on the server; evidence appears only if the
// student opted in when making the link.
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { resolveShare } from "@/lib/share";
import { getStore } from "@/lib/engine/store";
import { credentialDescriptor } from "@/lib/engine/skills.js";

export const metadata: Metadata = {
  title: "Verified skills",
  robots: { index: false, follow: false }, // private links stay out of search engines
};

export default function SharePage({ params }: PageProps<"/s/[token]">) {
  return (
    <Suspense fallback={<div className="rb-shell rb-section"><span className="rb-label">Loading…</span></div>}>
      <Share params={params} />
    </Suspense>
  );
}

async function Share({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await connection();
  const ctx = await resolveShare(token, true);
  if (!ctx) notFound();
  const { profile, link } = ctx;
  const store = getStore();
  const verified = await store.verified.listByUser(profile.id);
  const attempts = await Promise.all(verified.map((v) => store.attempts.get(v.attempt_id)));
  const name = profile.display_name || profile.handle;

  return (
    <div className="rb-shell rb-section" style={{ maxWidth: 980 }}>
      <div className="rb-row rb-between">
        <span className="rb-label rb-label-accent">Shared with you via rubrik.</span>
        <span className="rb-pill rb-pill-line">{link.include_evidence ? "Evidence included" : "Summary"}</span>
      </div>
      <h1 className="rb-display" style={{ fontSize: "clamp(44px, 7vw, 72px)", marginTop: 16 }}>{name}</h1>
      {profile.headline && <p className="rb-lede" style={{ marginTop: 8 }}>{profile.headline}</p>}
      {profile.bio && <p style={{ marginTop: 12, fontSize: 15, maxWidth: 640 }}>{profile.bio}</p>}

      <div className="rb-stats" style={{ marginTop: 32 }}>
        <div className="rb-stat"><b className="hot">{verified.length}</b><span>Verified competenc{verified.length === 1 ? "y" : "ies"}</span></div>
        <div className="rb-stat"><b>{verified.length ? verified.map((v) => v.level).sort().at(-1) : "—"}</b><span>Highest level</span></div>
        <div className="rb-stat"><b>AI</b><span>Self-serve · AI-assessed</span></div>
      </div>

      <section style={{ marginTop: 40 }}>
        <h2 className="rb-display" style={{ fontSize: 32 }}>Proof, not claims</h2>
        {verified.length === 0 && (
          <div className="rb-notice" style={{ marginTop: 16 }}>
            <span className="rb-notice-mark">◆</span><span>{name} has no verified competencies yet.</span>
          </div>
        )}
        <div className="rb-stack" style={{ marginTop: 16, gap: 18 }}>
          {verified.map((v, i) => {
            const d = credentialDescriptor(v.skill_id);
            const a = attempts[i];
            return (
              <article key={v.id} className="rb-panel rb-panel-hard">
                <div className="rb-row rb-between">
                  <span className="rb-pill rb-pill-solid"><span className="rb-dot" />Verified · {v.level} {d?.levelName}</span>
                  <span className="rb-label">{new Date(v.verified_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
                <h3 className="rb-display" style={{ fontSize: 30, marginTop: 14 }}>{d?.competency}</h3>
                <p style={{ fontSize: 14, color: "var(--ink-muted)", marginTop: 4 }}>{d?.skill} · {d?.levelMeaning}</p>
                {a?.report && (
                  <div className="rb-row" style={{ marginTop: 14, gap: 6 }}>
                    {(a.report.anchorScores || []).map((s: { id: string; score: number }) => (
                      <span key={s.id} title={s.id} className={`rb-pill ${s.score === 2 ? "rb-pill-accent" : "rb-pill-line"}`}>{s.id} · {s.score}/2</span>
                    ))}
                    <span className="rb-label" style={{ marginLeft: 8 }}>{a.points}/{a.max_points} · pass {a.pass_threshold}</span>
                  </div>
                )}
                <div className="rb-grid-2" style={{ marginTop: 16, gap: 12 }}>
                  <p style={{ fontSize: 13 }}><b>Certifies:</b> {d?.certifies}</p>
                  <p style={{ fontSize: 13, color: "var(--ink-muted)" }}><b>Does not certify:</b> {d?.doesNotCertify}</p>
                </div>
                <div className="rb-card-foot" style={{ marginTop: 14 }}>
                  <span>{v.assurance_tier} · evidence digest {a?.evidence_hash?.slice(7, 19)}…</span>
                  <Link href={`/s/${token}/r/${v.attempt_id}`} className="rb-card-cta" style={{ textDecoration: "none" }}>
                    {link.include_evidence ? "See the evidence →" : "See scores →"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rb-panel rb-panel-inverse" style={{ marginTop: 40, padding: 32 }}>
        <span className="rb-label">For hiring teams</span>
        <h2 className="rb-display" style={{ fontSize: 26, marginTop: 10 }}>Judge the method, not just the badge.</h2>
        <p style={{ fontSize: 14, opacity: .75, marginTop: 8, maxWidth: 620 }}>
          Every rubric is public. Scores come from fixed anchors, each tied to evidence from the session. This tier has no
          identity check or proctoring — weigh it as AI-assessed work, not an exam.
        </p>
        <Link href="/methodology" className="rb-btn rb-btn-accent" style={{ marginTop: 18 }}>How this was assessed</Link>
      </section>
    </div>
  );
}
