// Result view — shared by /result/[id] (owner or public) and /s/[token] (recruiter).
// Leads with what was certified, states its limits, and shows evidence only
// to the candidate or to someone they shared it with (design doc §7).
import Link from "next/link";
import type { Attempt } from "@/lib/engine/store";
import { credentialDescriptor } from "@/lib/engine/skills.js";
import { PROBLEM_FRAMING_L2, SECONDARY } from "@/lib/engine/anchors.js";
import { COMPOSITION_L2 } from "@/lib/engine/composition/anchors.js";
import { DATA_L2 } from "@/lib/engine/data/anchors.js";
import { PY_L2 } from "@/lib/engine/python/anchors.js";
import { MW_L2 } from "@/lib/engine/marketing/anchors.js";

function anchorText(skillId: string): Record<string, string> {
  const map: Record<string, string> = {};
  const add = (xs: { id: string; text: string }[]) => xs.forEach((a) => (map[a.id] = a.text));
  if (skillId === "consultancy") {
    add(PROBLEM_FRAMING_L2.anchors); add(PROBLEM_FRAMING_L2.universalFails);
    SECONDARY.forEach((s: any) => add(s.anchors));
  } else if (skillId === "excel-data") {
    add(DATA_L2.anchors); add(DATA_L2.universalFails);
  } else if (skillId === "python") {
    add(PY_L2.anchors); add(PY_L2.universalFails);
  } else if (skillId === "marketing-writing") {
    add(MW_L2.anchors); add(MW_L2.universalFails);
  } else {
    add(COMPOSITION_L2.anchors); add(COMPOSITION_L2.universalFails);
  }
  return map;
}

// Only a model-graded pass reads as verified. Demo and degraded runs are labelled honestly.
function framing(row: Attempt) {
  if (row.grading === "model" && row.pass && !row.verified) return { headline: "Passed, not confirmed", color: "var(--warning)",
    badge: "Not confirmed: live defence flags", solid: false, warn: true,
    note: "The work cleared the bar, but the timed live defence raised integrity signals (see below). It is not recorded as a verified competency. Retake to confirm." };
  if (row.grading === "model") return row.pass
    ? { headline: "Verified", color: "var(--success)", badge: "Verified competency", solid: true, note: null, warn: false }
    : { headline: "Not yet", color: "var(--danger)", badge: "Assessed — not passed", solid: false, warn: false,
        note: "This attempt did not clear the bar. The breakdown below shows exactly where." };
  if (row.grading === "degraded") return { headline: row.pass ? "Provisional pass" : "Provisional", color: "var(--warning)",
    badge: "Provisional — not verified", solid: false, warn: true,
    note: "The evaluation model could not be reached, so scoring fell back to heuristics. This result is provisional and is not recorded as a verified competency." };
  return { headline: row.pass ? "Demo pass" : "Demo result", color: "var(--ink-muted)", badge: "Demo — not a verified result",
    solid: false, warn: true,
    note: "This ran in demo mode with no AI provider configured. The state machine, geometry and thresholds are real, but the language-model judgments were replaced by heuristics — so this is not recorded as a verified competency." };
}


const fmt = (n: unknown) => (typeof n === "number" && isFinite(n) ? Math.round(n).toLocaleString("en-IN") : "—");

function DataEvidence({ report, artifacts, showEvidence }: { report: any; artifacts: any; showEvidence: boolean }) {
  const m = report.metrics || {};
  const outlets = Object.keys(m.correct1 || {});
  const traps = m.traps || {};
  const trapRows: [string, boolean | undefined][] = [
    ["Duplicate rows removed", traps.duplicates], ["Refunds subtracted, not counted as sales", traps.refunds],
    ["Missing weeks & mid-period opening handled", traps.missingAndOpening], ["Mixed date formats handled", traps.dateFormats],
  ];
  const wb = m.workbook || {};
  return (
    <div className="rb-stack" style={{ gap: 16 }}>
      <div className="rb-panel">
        <span className="rb-label">Figures, checked against every way to compute them</span>
        <table className="rb-table" style={{ marginTop: 12 }}>
          <thead><tr><th>Outlet</th>{showEvidence && <th>Reported</th>}{showEvidence && <th>After update</th>}<th>Data supports (per trading day)</th></tr></thead>
          <tbody>{outlets.map((o) => (
            <tr key={o} style={o === m.truth ? { fontWeight: 600 } : undefined}>
              <td>{o}{o === m.truth ? " ← weakest" : ""}</td>
              {showEvidence && <td>{fmt(m.reported1?.[o])}</td>}
              {showEvidence && <td>{fmt(m.reported2?.[o])}</td>}
              <td>{fmt(m.correct1?.[o])}</td>
            </tr>))}</tbody>
        </table>
        <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 10 }}>Method the figures show: <b>{m.method1}</b>{m.method2 ? <> · after update: <b>{m.method2}</b></> : null}</p>
      </div>
      <div className="rb-grid-2" style={{ gap: 16 }}>
        <div className="rb-panel">
          <span className="rb-label">Hidden data problems</span>
          {trapRows.map(([t, ok]) => (
            <div key={t} className="rb-row" style={{ gap: 10, marginTop: 10, fontSize: 14 }}>
              <span className={`rb-pill ${ok ? "rb-pill-success" : "rb-pill-line"}`}>{ok ? "✓" : "✕"}</span>{t}
            </div>))}
        </div>
        <div className="rb-panel">
          <span className="rb-label">The workbook, opened</span>
          <p style={{ fontSize: 14, marginTop: 10 }}>{(wb.sheets || []).map((s: any) => `${s.name} (${s.rows} rows)`).join(" · ") || "—"}</p>
          <p style={{ fontSize: 14, marginTop: 6 }}>{wb.formulas ?? 0} formulas · raw data {wb.rawKept ? "kept" : "not kept"} · {wb.megaFormulas ?? 0} mega-formulas</p>
          {showEvidence && artifacts.round2?.fileName && <p className="rb-label" style={{ marginTop: 8, textTransform: "none" }}>{artifacts.round2.fileName}</p>}
        </div>
      </div>
      {showEvidence && artifacts.round1?.memo && (
        <div className="rb-panel">
          <span className="rb-label">Notes to the manager</span>
          <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 10 }}>First answer</p>
          <blockquote className="rb-quote">{artifacts.round1.memo}</blockquote>
          {artifacts.round2?.memo && <><p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 10 }}>After the update</p>
          <blockquote className="rb-quote">{artifacts.round2.memo}</blockquote></>}
        </div>
      )}
      {showEvidence && artifacts.defence && (
        <div className="rb-panel">
          <span className="rb-label">Defence</span>
          {artifacts.defence.map((d: any, i: number) => (
            <div key={i} style={{ marginTop: 12 }}><p style={{ fontWeight: 600, fontSize: 14 }}>{d.q}</p><blockquote className="rb-quote">{d.a || "—"}</blockquote></div>
          ))}
        </div>
      )}
    </div>
  );
}

const MW_PIECES: [string, string][] = [["caption", "Instagram caption"], ["subject", "Email subject"], ["email", "Email"], ["headline", "Headline"], ["subhead", "Subhead"]];

function MarketingEvidence({ report, artifacts, showEvidence }: { report: any; artifacts: any; showEvidence: boolean }) {
  const m = report.metrics || {};
  const rows: [string, string][] = [
    ["Brief checks missed (limits, code, price, place, call to action)", String(m.briefMissed ?? "—")],
    ["Fact issues (wrong price, banned claims, old price)", String(m.factIssues ?? "—")],
    ["Banned words used", m.dontWords?.length ? m.dontWords.join(", ") : "none"],
    ["Wording kept from round 1", m.similarity != null ? `${Math.round(m.similarity * 100)}%` : "—"],
    ["Live rewrite length", m.rewriteChars != null ? `${m.rewriteChars} / 100 characters` : "—"],
  ];
  return (
    <div className="rb-stack" style={{ gap: 16 }}>
      <div className="rb-panel">
        <span className="rb-label">Checked by code, in both rounds</span>
        <table className="rb-table" style={{ marginTop: 12 }}><tbody>
          {rows.map(([k, v]) => <tr key={k}><td>{k}</td><td style={{ fontWeight: 600, textAlign: "right" }}>{v}</td></tr>)}
        </tbody></table>
      </div>
      {showEvidence && artifacts.round2 && (
        <div className="rb-panel">
          <span className="rb-label">Final copy (first-year hostellers, ₹50)</span>
          {MW_PIECES.map(([k, label]) => (
            <div key={k} style={{ marginTop: 12 }}>
              <span className="rb-label" style={{ textTransform: "none" }}>{label}</span>
              <blockquote className="rb-quote" style={{ whiteSpace: "pre-wrap" }}>{artifacts.round2[k] || "—"}</blockquote>
            </div>
          ))}
          {artifacts.round1 && (
            <details style={{ marginTop: 12 }}>
              <summary className="rb-label" style={{ cursor: "pointer" }}>Round 1 copy (final-years, ₹40)</summary>
              {MW_PIECES.map(([k, label]) => (
                <div key={k} style={{ marginTop: 10 }}><span className="rb-label" style={{ textTransform: "none" }}>{label}</span><blockquote className="rb-quote" style={{ whiteSpace: "pre-wrap" }}>{artifacts.round1[k] || "—"}</blockquote></div>
              ))}
            </details>
          )}
        </div>
      )}
    </div>
  );
}

function PythonEvidence({ report, artifacts, showEvidence }: { report: any; artifacts: any; showEvidence: boolean }) {
  const m = report.metrics || {};
  const rows: [string, string][] = [
    ["Bug fix: hidden tests passed", m.r1 ?? "—"],
    ["Refund feature: hidden tests passed", m.r2 ?? "—"],
    ["Broken versions your tests caught", m.killed != null ? `${m.killed} of ${m.nMut}` : "—"],
    ["New tests that pass on a correct solution", String(m.newTests ?? "—")],
    ["Original code kept", m.similarity != null ? `${Math.round(m.similarity * 100)}%` : "—"],
    ...((m.traces || []) as any[]).map((t, i): [string, string] => [`Live trace ${i + 1}: predicted vs actual`, `${t.said ?? "—"} vs ${t.actual ?? "error"} ${t.ok ? "✓" : "✕"}`]),
  ];
  return (
    <div className="rb-stack" style={{ gap: 16 }}>
      <div className="rb-panel">
        <span className="rb-label">Run in a sandbox, against tests you never saw</span>
        <table className="rb-table" style={{ marginTop: 12 }}><tbody>
          {rows.map(([k, v]) => <tr key={k}><td>{k}</td><td style={{ fontWeight: 600, textAlign: "right" }}>{v}</td></tr>)}
        </tbody></table>
      </div>
      {showEvidence && artifacts.round2?.code && (
        <details className="rb-panel">
          <summary className="rb-label" style={{ cursor: "pointer" }}>Final code and tests</summary>
          <pre className="rb-code" style={{ padding: 12 }}>{artifacts.round2.code}</pre>
          <pre className="rb-code" style={{ padding: 12 }}>{artifacts.round2.tests}</pre>
        </details>
      )}
      {showEvidence && artifacts.round1?.note && (
        <div className="rb-panel">
          <span className="rb-label">Notes to the tech lead</span>
          <blockquote className="rb-quote" style={{ marginTop: 10 }}>{artifacts.round1.note}</blockquote>
          {artifacts.round2?.note && <blockquote className="rb-quote">{artifacts.round2.note}</blockquote>}
        </div>
      )}
      {showEvidence && artifacts.defence && (
        <div className="rb-panel">
          <span className="rb-label">Defence</span>
          {artifacts.defence.map((d: any, i: number) => (
            <div key={i} style={{ marginTop: 12 }}><p style={{ fontWeight: 600, fontSize: 14, whiteSpace: "pre-wrap" }}>{d.q}</p><blockquote className="rb-quote">{d.a || "—"}</blockquote></div>
          ))}
        </div>
      )}
    </div>
  );
}

function LivePanel({ report, artifacts, showEvidence }: { report: any; artifacts: any; showEvidence: boolean }) {
  const integ = report.integrity;
  if (!integ) return null;
  const answers: any[] = artifacts.live || [];
  return (
    <div className="rb-panel" style={{ marginTop: 18 }}>
      <div className="rb-row rb-between">
        <span className="rb-label">Live defence · timed, one at a time, paste blocked</span>
        <span className={`rb-pill ${integ.flags.length === 0 ? "rb-pill-success" : integ.ok ? "rb-pill-line" : ""}`}>
          {integ.flags.length === 0 ? "No integrity flags" : `${integ.flags.length} flag${integ.flags.length === 1 ? "" : "s"}`}
        </span>
      </div>
      {integ.flags.length > 0 && (
        <ul style={{ marginTop: 10, paddingLeft: 18, fontSize: 14, lineHeight: 1.6 }}>
          {integ.flags.map((f: any, i: number) => <li key={i}><span className="rb-mono">{f.q}</span> {f.note}</li>)}
        </ul>
      )}
      {(report.liveFacts || []).length > 0 && (
        <table className="rb-table" style={{ marginTop: 12 }}><tbody>
          {report.liveFacts.map((f: any) => <tr key={f.q}><td>{f.q}</td><td style={{ textAlign: "right" }}>said {f.said ?? "—"} · actual {f.truth} {f.ok ? "✓" : "✕"}</td></tr>)}
        </tbody></table>
      )}
      {showEvidence && answers.map((a, i) => (
        <div key={i} style={{ marginTop: 14 }}>
          <p style={{ fontWeight: 600, fontSize: 14, whiteSpace: "pre-wrap" }}>Q{i + 1}. {a.prompt}</p>
          <p className="rb-label" style={{ textTransform: "none", marginTop: 4 }}>{a.elapsedS}s of {a.seconds}s{a.late ? " · late (not counted)" : ""}</p>
          <blockquote className="rb-quote">{a.answer || "—"}</blockquote>
        </div>
      ))}
      <p style={{ fontSize: 12, color: "var(--ink-muted)", marginTop: 10 }}>Timing is measured by the server. More than {integ.maxFlags} flag withholds Verified; flags never fail an attempt on their own.</p>
    </div>
  );
}

function AnchorRow({ a, texts, showEvidence }: { a: any; texts: Record<string, string>; showEvidence: boolean }) {
  const c = a.score === 2 ? "var(--accent-ink)" : a.score === 1 ? "var(--ink)" : "var(--ink-muted)";
  return (
    <div style={{ display: "grid", gridTemplateColumns: "56px 1fr", gap: 16, padding: "16px 0", borderTop: "1px solid var(--line)" }}>
      <div>
        <div className="rb-display" style={{ fontSize: 26, color: c }}>{a.score}<span style={{ fontSize: 14, opacity: .5 }}>/2</span></div>
        <div className="rb-label" style={{ fontSize: 9, marginTop: 2 }}>{a.id}</div>
      </div>
      <div className="rb-stack" style={{ gap: 8 }}>
        <p style={{ fontSize: 14, fontWeight: 500 }}>{texts[a.id] || a.id}</p>
        {a.note && <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>{a.note}</p>}
        {showEvidence && (a.evidence || []).map((q: string, i: number) => <blockquote key={i} className="rb-quote">{q}</blockquote>)}
      </div>
    </div>
  );
}

function MiniLayout({ layout, elements, canvas, title }: any) {
  const s = 150 / canvas.width;
  const fill = (k: string) => k === "form" ? "#fa6519" : k === "logo" ? "#000" : k === "image" ? "#ccc" : "rgba(0,0,0,.18)";
  return (
    <div className="rb-stack" style={{ alignItems: "center", gap: 8 }}>
      <span className="rb-label">{title}</span>
      <svg viewBox={`0 0 ${canvas.width * s} ${canvas.height * s}`} width={canvas.width * s} height={canvas.height * s}
        style={{ background: "#fff", border: "1px solid var(--line)" }} role="img" aria-label={`${title} layout`}>
        {elements.filter((e: any) => layout[e.id]).map((e: any) => (
          <rect key={e.id} x={layout[e.id].x * s} y={layout[e.id].y * s} width={e.w * s} height={e.h * s}
            fill={fill((e.kind || "").split(" ")[0].toLowerCase())} stroke="rgba(0,0,0,.4)" strokeWidth={0.5} />
        ))}
      </svg>
    </div>
  );
}

function TrustCurve({ report, artifacts }: any) {
  const traj = artifacts?.trajectory || report.trajectory || [];
  if (!traj.length) return null;
  const sign = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
  return (
    <div className="rb-panel">
      <span className="rb-label">Trust curve — did the client open up?</span>
      <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 8 }}>
        Computed from the state machine, not judged. You can perform listening; you can&apos;t perform the client&apos;s state responding to it.
      </p>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 78, marginTop: 14 }}>
        {traj.map((t: any) => (
          <div key={t.turn} title={`turn ${t.turn}: trust ${t.trust}, openness ${t.openness}`}
            style={{ flex: 1, minWidth: 8, maxWidth: 22, height: Math.max(4, (t.trust / 10) * 72), background: "var(--accent)" }} />
        ))}
      </div>
      <p className="rb-label" style={{ marginTop: 8, textTransform: "none" }}>
        Δ trust {sign(report.trustDelta)} · Δ openness {sign(report.opennessDelta)} · cues reached: {(report.cues?.pickedUp || []).join(", ") || "none"}
        {report.cues?.connected ? " (connected)" : ""}
      </p>
    </div>
  );
}

function CompositionEvidence({ report, artifacts }: any) {
  const m = report.metrics;
  if (!m) return null;
  const d = m.delta;
  return (
    <div className="rb-grid-2">
      <div className="rb-panel">
        <span className="rb-label">Adaptation — did they adapt, or restart?</span>
        <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 8 }}>Measured from the coordinates of both submissions. Arithmetic, not opinion.</p>
        {artifacts?.canvas && artifacts?.round1 && (
          <div className="rb-row" style={{ justifyContent: "center", gap: 24, marginTop: 12 }}>
            <MiniLayout layout={artifacts.round1} elements={artifacts.elements} canvas={artifacts.canvas} title="Round 1" />
            <MiniLayout layout={artifacts.round2} elements={artifacts.elements} canvas={artifacts.canvas} title="Round 2 · adapted" />
          </div>
        )}
        <p className="rb-label" style={{ marginTop: 14, textTransform: "none", lineHeight: 1.7 }}>
          preserved {Math.round((d.preservedFraction || 0) * 100)}% of placement · moved {(d.moved || []).length} element(s)
          {d.added?.length ? ` · added ${d.added.join(", ")}` : ""} · {d.restart ? "RESTART" : d.noop ? "NO CHANGE" : "ADAPTATION"}
        </p>
      </div>
      <div className="rb-panel">
        <span className="rb-label">Changed brief — was the new constraint met?</span>
        <div className="rb-stack" style={{ gap: 8, marginTop: 14 }}>
          {(m.constraintChecks || []).map((c: any, i: number) => (
            <div key={i} className="rb-row rb-between" style={{ alignItems: "baseline" }}>
              <span style={{ fontSize: 13 }}>{c.satisfied ? "✓" : "✗"} {c.requirement}</span>
              <span className="rb-label" style={{ textTransform: "none" }}>{c.measured}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ResultView({ row, owner, isOwner, showEvidence, showTranscript, backHref = "/skills", backLabel = "← Skills" }: {
  row: Attempt;
  owner: { handle: string; display_name: string | null } | null;
  isOwner: boolean;
  showEvidence: boolean;     // quotes behind each score
  showTranscript: boolean;   // the raw conversation
  backHref?: string;
  backLabel?: string;
}) {
  const d = credentialDescriptor(row.skill_id)!;
  const report = row.report || {};
  const artifacts = row.artifacts || {};
  const texts = anchorText(row.skill_id);
  const f = framing(row);
  const date = row.completed_at ? new Date(row.completed_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—";

  return (
    <div className="rb-shell" style={{ paddingBlock: "48px 96px" }}>
      <div className="rb-row rb-between" style={{ alignItems: "flex-end", paddingBottom: 24, borderBottom: "2px solid var(--ink)" }}>
        <div>
          <Link href={backHref} className="rb-label" style={{ textDecoration: "none" }}>{backLabel}</Link>
          <h1 className="rb-display" style={{ fontSize: "clamp(48px, 8vw, 88px)", marginTop: 14, color: f.color }}>{f.headline}</h1>
          <p className="rb-lede" style={{ marginTop: 8, fontSize: 18 }}>{d.competency} · {d.level} · {d.skill}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <span className={`rb-pill ${f.solid ? "rb-pill-solid" : "rb-pill-line"}`}>{f.badge}</span>
          <div className="rb-display" style={{ fontSize: 40, marginTop: 10 }}>{report.points}<span style={{ fontSize: 18, opacity: .5 }}>/{report.maxPoints}</span></div>
          <div className="rb-label">pass mark {report.passThreshold} · {report.durationMin || "—"} min</div>
        </div>
      </div>

      {f.note && <div className={`rb-notice ${f.warn ? "rb-notice-warn" : ""}`} style={{ marginTop: 18 }}><span className="rb-notice-mark">◆</span><span>{f.note}</span></div>}
      {report.summary && <p style={{ fontSize: 16, lineHeight: 1.6, maxWidth: "80ch", marginTop: 24 }}>{report.summary}</p>}

      <section className="rb-grid-2" style={{ marginTop: 32 }}>
        <div className="rb-panel rb-panel-hard">
          <span className="rb-label">Credential</span>
          <div className="rb-stack" style={{ gap: 10, marginTop: 14 }}>
            {[
              ["Skill", d.skill], ["Competency", d.competency],
              ["Level", `${d.level} · ${d.levelName} — ${d.levelMeaning}`],
              ["Assurance tier", d.assurance.tier], ["Evidence provenance", `Tier ${d.provenance} · observed performance`],
              ["Assessed", date], ["Reference", row.id],
            ].map(([k, v]) => (
              <div key={k} className="rb-row rb-between" style={{ alignItems: "baseline", borderBottom: "1px dashed var(--line)", paddingBottom: 8, flexWrap: "nowrap" }}>
                <span className="rb-label">{k}</span>
                <span style={{ fontSize: 13, fontWeight: 500, maxWidth: "60%", textAlign: "right" }}>{v}</span>
              </div>
            ))}
          </div>
          <p className="rb-label" style={{ fontSize: 9, marginTop: 14, wordBreak: "break-all", textTransform: "none" }}>evidence digest · {row.evidence_hash || "—"}</p>
        </div>
        <div className="rb-stack" style={{ gap: 18 }}>
          <div className="rb-panel" style={{ borderColor: "var(--accent)" }}>
            <span className="rb-label rb-label-accent">✓ Certifies</span>
            <p style={{ fontSize: 14, marginTop: 8 }}>{d.certifies}</p>
          </div>
          <div className="rb-panel">
            <span className="rb-label">✕ Does not certify</span>
            <p style={{ fontSize: 14, marginTop: 8, color: "var(--ink-muted)" }}>{d.doesNotCertify}</p>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 48 }}>
        <div className="rb-row rb-between">
          <h2 className="rb-display" style={{ fontSize: 36 }}>The evidence</h2>
          <span className="rb-label">{showEvidence ? "Every score above zero cites what earned it" : "Scores against the public rubric · evidence shared only by the candidate"}</span>
        </div>
        <div className="rb-panel" style={{ marginTop: 18, paddingTop: 4 }}>
          {(report.anchorScores || []).map((a: any) => <AnchorRow key={a.id} a={a} texts={texts} showEvidence={showEvidence} />)}
        </div>
        {report.universalFails?.length > 0 && (
          <div className="rb-panel rb-panel-inverse" style={{ marginTop: 18 }}>
            <span className="rb-label">Universal fail — overrides points</span>
            {report.universalFails.map((x: any) => (
              <div key={x.id} style={{ padding: "12px 0" }}>
                <p style={{ fontSize: 14, fontWeight: 500 }}><span style={{ color: "var(--accent)" }}>{x.id}</span> {texts[x.id]}</p>
                {x.note && <p style={{ fontSize: 13, opacity: .75, marginTop: 6 }}>{x.note}</p>}
              </div>
            ))}
          </div>
        )}
        {report.secondary?.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <span className="rb-label">Secondary evidence — recorded even when the primary competency does not pass</span>
            <div className="rb-panel" style={{ marginTop: 8, paddingTop: 4 }}>
              {report.secondary.map((a: any) => <AnchorRow key={a.id} a={a} texts={texts} showEvidence={showEvidence} />)}
            </div>
          </div>
        )}
      </section>

      <section style={{ marginTop: 40 }}>
        <div className="rb-row rb-between">
          <h2 className="rb-display" style={{ fontSize: 36 }}>Computed, not judged</h2>
          <span className="rb-label">The stream you can&apos;t talk your way past</span>
        </div>
        <div style={{ marginTop: 18 }}>
          {row.skill_id === "consultancy" ? <TrustCurve report={report} artifacts={artifacts} />
            : row.skill_id === "excel-data" ? <DataEvidence report={report} artifacts={artifacts} showEvidence={showEvidence} />
            : row.skill_id === "python" ? <PythonEvidence report={report} artifacts={artifacts} showEvidence={showEvidence} />
            : row.skill_id === "marketing-writing" ? <MarketingEvidence report={report} artifacts={artifacts} showEvidence={showEvidence} />
            : <CompositionEvidence report={report} artifacts={artifacts} />}
          <LivePanel report={report} artifacts={artifacts} showEvidence={showEvidence} />
        </div>
      </section>

      {showEvidence && artifacts.rationale && (
        <div className="rb-panel" style={{ marginTop: 18 }}>
          <span className="rb-label">Rationale — defended, then checked against what moved</span>
          <p style={{ fontSize: 14, fontStyle: "italic", marginTop: 8 }}>{artifacts.rationale}</p>
        </div>
      )}

      {artifacts.transcript && (showTranscript ? (
        <details className="rb-panel" style={{ marginTop: 18 }}>
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>Full transcript <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>{isOwner ? "(visible to you only)" : "(shared by the candidate)"}</span></summary>
          <div className="rb-stack" style={{ gap: 10, marginTop: 14 }}>
            {artifacts.transcript.map((m: any, i: number) => (
              <p key={i} style={{ fontSize: 13 }}><span className="rb-label">{m.role === "assistant" ? "CLIENT" : "YOU"}</span><br />{m.content}</p>
            ))}
          </div>
        </details>
      ) : (
        <div className="rb-notice" style={{ marginTop: 18 }}>
          <span className="rb-notice-mark">◆</span>
          <span>The evidence and full transcript are private to the candidate unless they share them with you.</span>
        </div>
      ))}

      <section className="rb-panel rb-panel-inverse" style={{ marginTop: 64, padding: 36 }}>
        <span className="rb-label">{owner?.display_name || "This candidate"}</span>
        <h2 className="rb-display" style={{ fontSize: 28, marginTop: 10 }}>{isOwner ? "This sits on your public profile." : "Part of a verified profile."}</h2>
        <div className="rb-row" style={{ marginTop: 20 }}>
          {owner && <Link href={`/profile/${owner.handle}`} className="rb-btn rb-btn-quiet">View profile</Link>}
          <Link href="/skills" className="rb-btn rb-btn-accent">{isOwner ? "Verify another" : "Get verified"}</Link>
        </div>
      </section>
    </div>
  );
}
