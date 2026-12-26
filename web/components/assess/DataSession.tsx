"use client";
// Excel & Data assessment. The work happens in the candidate's own spreadsheet
// tool; this screen hands out the data, collects the workbook + figures, then
// reveals the update, then asks two defence questions.
import { useEffect, useRef, useState } from "react";
import { post } from "@/lib/api-client";

type Brief = { brand: string; manager: { name: string; role: string }; outlets: string[]; period: string; message: string };
type Change = { message: string; period: string };
type Phase = "loading" | "round1" | "round2" | "defence" | "scoring";

export function DataSession({ title }: { title: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>(["", ""]);
  const [phase, setPhase] = useState<Phase>("loading");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>({ text: "Preparing your dataset…" });
  const formRef = useRef<HTMLFormElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    post("/api/excel-data/start").then((d) => {
      setSessionId(d.sessionId); setBrief(d.brief); setPhase("round1");
      setStatus({ text: d.mockMode
        ? "Demo mode: your numbers and workbook are checked for real; the writing is scored by heuristic."
        : "Take your time. Work in Excel, Google Sheets or LibreOffice — AI tools allowed." });
    }).catch((e) => setStatus({ text: e.message, error: true }));
  }, []);

  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (sessionId && phase !== "scoring") e.preventDefault(); };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [sessionId, phase]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sessionId || busy) return;
    const fd = new FormData(e.currentTarget);
    fd.set("sessionId", sessionId);
    setBusy(true); setStatus({ text: "Opening your workbook…" });
    try {
      const res = await fetch("/api/excel-data/submit", { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "Upload failed. Try again.");
      if (d.phase === "round2") {
        setChange(d.change); setPhase("round2"); formRef.current?.reset();
        setStatus({ text: "New data arrived. Update your workbook and upload it again." });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setQuestions(d.questions); setPhase("defence");
        setStatus({ text: "Last step: two quick questions about your analysis." });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setStatus({ text: (err as Error).message, error: true });
    } finally { setBusy(false); }
  }

  async function finish() {
    if (!sessionId || busy) return;
    if (answers.some((a) => a.trim().length < 10)) { setStatus({ text: "Answer both questions in a sentence or two.", error: true }); return; }
    setBusy(true); setPhase("scoring"); setStatus({ text: "Scoring against the rubric…" });
    try {
      const d = await post("/api/excel-data/end", { sessionId, answers });
      window.location.href = d.resultUrl;
    } catch (err) {
      setPhase("defence"); setBusy(false); setStatus({ text: (err as Error).message, error: true });
    }
  }

  const fileUrl = (part: 1 | 2) => `/api/excel-data/file?sessionId=${sessionId}&part=${part}`;
  const step = phase === "round1" ? 1 : phase === "round2" ? 2 : 3;

  return (
    <div className="rb-shell" style={{ paddingBlock: "32px 96px", maxWidth: 920 }}>
      <div className="rb-sessionbar">
        <span className="rb-label">{title}</span>
        <span className="rb-label">Step {Math.min(step, 3)} of 3</span>
      </div>
      <p className={`rb-status${status.error ? " error" : ""}`} role="status" style={{ marginTop: 12 }}>{status.text}</p>

      {brief && (
        <section className="rb-panel rb-panel-hard" style={{ marginTop: 20 }}>
          <span className="rb-label">Message from {brief.manager.name} · {brief.manager.role}, {brief.brand}</span>
          <p style={{ fontSize: 17, marginTop: 10, lineHeight: 1.55 }}>{brief.message}</p>
          <div className="rb-row" style={{ marginTop: 16, gap: 10 }}>
            <a className="rb-btn rb-btn-accent" href={fileUrl(1)} download>Download sales export (CSV)</a>
            <span className="rb-label">{brief.period} · outlets: {brief.outlets.join(", ")}</span>
          </div>
        </section>
      )}

      {change && (
        <section className="rb-panel rb-panel-inverse" style={{ marginTop: 18 }}>
          <span className="rb-label">Update from {brief?.manager.name}</span>
          <p style={{ fontSize: 17, marginTop: 10, lineHeight: 1.55 }}>{change.message}</p>
          <div className="rb-row" style={{ marginTop: 16, gap: 10 }}>
            <a className="rb-btn rb-btn-accent" href={fileUrl(2)} download>Download update (CSV)</a>
            <span className="rb-label">{change.period} · add it to your existing workbook</span>
          </div>
        </section>
      )}

      {brief && (phase === "round1" || phase === "round2") && (
        <form ref={formRef} onSubmit={submit} className="rb-panel" style={{ marginTop: 18 }}>
          <span className="rb-label">{phase === "round1" ? "Your answer" : "Your updated answer"}</span>
          <div className="rb-grid-2" style={{ marginTop: 14, gap: 14 }}>
            {brief.outlets.map((o) => (
              <label key={o}><span className="rb-label rb-field-label">{o} — your figure</span>
                <input className="rb-field" name={`fig_${o}`} inputMode="decimal" required placeholder="e.g. 34250" /></label>
            ))}
          </div>
          <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 8 }}>
            Use whatever single figure you base your decision on (e.g. a total or an average) — the same kind for all four. It must appear in your workbook.
          </p>
          <label style={{ display: "block", marginTop: 14 }}><span className="rb-label rb-field-label">Which outlet should close?</span>
            <select className="rb-field" name="choice" required defaultValue="">
              <option value="" disabled>Choose…</option>
              {brief.outlets.map((o) => <option key={o}>{o}</option>)}
            </select></label>
          <label style={{ display: "block", marginTop: 14 }}><span className="rb-label rb-field-label">Note to {brief.manager.name} (what you&apos;d read to the board)</span>
            <textarea className="rb-field" name="memo" rows={5} required minLength={20} maxLength={1500}
              placeholder="Your recommendation, what you based it on, what you cleaned, and how sure you are." /></label>
          <label style={{ display: "block", marginTop: 14 }}><span className="rb-label rb-field-label">Workbook (.xlsx, max 5 MB)</span>
            <input className="rb-field" type="file" name="file" required accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" /></label>
          <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 6 }}>Google Sheets: File → Download → Microsoft Excel (.xlsx).</p>
          <div className="rb-row" style={{ marginTop: 18 }}>
            <button className="rb-btn rb-btn-accent" disabled={busy}>{busy ? "Uploading…" : phase === "round1" ? "Submit to " + brief.manager.name : "Submit update"}</button>
            {phase === "round1" && <span className="rb-label">You can&apos;t change this after submitting.</span>}
          </div>
        </form>
      )}

      {(phase === "defence" || phase === "scoring") && (
        <section className="rb-panel" style={{ marginTop: 18 }}>
          <span className="rb-label">{brief?.manager.name} has two questions</span>
          {questions.map((q, i) => (
            <label key={i} style={{ display: "block", marginTop: 16 }}>
              <span style={{ fontWeight: 600, display: "block", marginBottom: 6 }}>{q}</span>
              <textarea className="rb-field" rows={3} maxLength={1200} value={answers[i]} disabled={phase === "scoring"}
                onChange={(e) => setAnswers((a) => a.map((x, j) => (j === i ? e.target.value : x)))} />
            </label>
          ))}
          <button className="rb-btn rb-btn-accent" style={{ marginTop: 18 }} onClick={finish} disabled={busy}>
            {phase === "scoring" ? "Scoring…" : "Finish and see my result"}
          </button>
        </section>
      )}
    </div>
  );
}
