"use client";
// Python assessment. A two-file editor (festpass.py + test_festpass.py) with a
// "Run tests" button that runs in the server sandbox. Round 1 fixes a bug,
// round 2 adds a feature, then three defence questions.
import { useEffect, useRef, useState } from "react";
import { post } from "@/lib/api-client";

type Brief = { lead: { name: string; role: string }; files: Record<string, string>; bugReport: { from: string; text: string }; ask: string[] };
type Change = { from: string; text: string; spec: string[] };
type Phase = "loading" | "round1" | "round2" | "defence" | "scoring";
type TestResult = { name: string; ok: boolean; error?: string };
const FILES = ["festpass.py", "test_festpass.py"] as const;

export function PythonSession({ title }: { title: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const [files, setFiles] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<(typeof FILES)[number]>("festpass.py");
  const [results, setResults] = useState<{ loadError?: string; error?: string; results: TestResult[] } | null>(null);
  const [note, setNote] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const [phase, setPhase] = useState<Phase>("loading");
  const [busy, setBusy] = useState<"" | "run" | "submit" | "finish">("");
  const [status, setStatus] = useState<{ text: string; error?: boolean }>({ text: "Setting up the codebase…" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    post("/api/python/start").then((d) => {
      setSessionId(d.sessionId); setBrief(d.brief); setFiles(d.brief.files); setPhase("round1");
      setStatus({ text: d.mockMode
        ? "Demo mode: your code is run for real; the explanation is scored by heuristic."
        : "Read the code first. AI tools are allowed, and you're judged on what your code actually does." });
    }).catch((e) => setStatus({ text: e.message, error: true }));
  }, []);

  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (sessionId && phase !== "scoring") e.preventDefault(); };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [sessionId, phase]);

  const payload = () => ({ sessionId, code: files["festpass.py"], tests: files["test_festpass.py"] });

  async function runTests() {
    if (!sessionId || busy) return;
    setBusy("run"); setStatus({ text: "Running your tests…" });
    try {
      const d = await post("/api/python/run", payload());
      setResults(d);
      const n = d.results?.length ?? 0, ok = d.results?.filter((t: TestResult) => t.ok).length ?? 0;
      setStatus(d.loadError || d.error ? { text: d.loadError || d.error, error: true } : { text: `${ok} of ${n} tests pass.` });
    } catch (e) { setStatus({ text: (e as Error).message, error: true }); }
    finally { setBusy(""); }
  }

  async function submit() {
    if (!sessionId || busy) return;
    if (note.trim().length < 20) { setStatus({ text: `Write a few lines to ${brief?.lead.name} about what you changed.`, error: true }); return; }
    setBusy("submit"); setStatus({ text: "Submitting…" });
    try {
      const d = await post("/api/python/submit", { ...payload(), note });
      setNote(""); setResults(null);
      if (d.phase === "round2") {
        setChange(d.change); setPhase("round2");
        setStatus({ text: "New requirement. Extend the same code — round 1 must keep working." });
      } else {
        setQuestions(d.questions); setPhase("defence");
        setStatus({ text: "Last step: three quick questions. The editor is now locked." });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { setStatus({ text: (e as Error).message, error: true }); }
    finally { setBusy(""); }
  }

  async function finish() {
    if (!sessionId || busy) return;
    if (answers.some((a) => a.trim().length < 1) || answers.slice(1).some((a) => a.trim().length < 10)) {
      setStatus({ text: "Answer all three questions.", error: true }); return;
    }
    setBusy("finish"); setPhase("scoring"); setStatus({ text: "Running hidden tests and scoring… (up to a minute)" });
    try {
      const d = await post("/api/python/end", { sessionId, answers });
      window.location.href = d.resultUrl;
    } catch (e) { setPhase("defence"); setBusy(""); setStatus({ text: (e as Error).message, error: true }); }
  }

  // Tab inserts four spaces instead of leaving the editor.
  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    const el = e.currentTarget, s = el.selectionStart, end = el.selectionEnd;
    const v = el.value.slice(0, s) + "    " + el.value.slice(end);
    setFiles((f) => ({ ...f, [tab]: v }));
    requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4; });
  }

  const editing = phase === "round1" || phase === "round2";
  const step = phase === "round1" ? 1 : phase === "round2" ? 2 : 3;

  return (
    <div className="rb-shell" style={{ paddingBlock: "32px 96px", maxWidth: 1040 }}>
      <div className="rb-sessionbar">
        <span className="rb-label">{title}</span>
        <span className="rb-label">Step {Math.min(step, 3)} of 3</span>
      </div>
      <p className={`rb-status${status.error ? " error" : ""}`} role="status" style={{ marginTop: 12 }}>{status.text}</p>

      {brief && phase === "round1" && (
        <section className="rb-panel rb-panel-hard" style={{ marginTop: 20 }}>
          <span className="rb-label">Bug report · {brief.bugReport.from}</span>
          <p style={{ fontSize: 17, marginTop: 10, lineHeight: 1.55 }}>&ldquo;{brief.bugReport.text}&rdquo;</p>
          <span className="rb-label" style={{ display: "block", marginTop: 14 }}>{brief.lead.name}, {brief.lead.role}, asks you to</span>
          <ol style={{ marginTop: 6, paddingLeft: 20, lineHeight: 1.6 }}>{brief.ask.map((a) => <li key={a}>{a}</li>)}</ol>
        </section>
      )}

      {change && phase === "round2" && (
        <section className="rb-panel rb-panel-inverse" style={{ marginTop: 18 }}>
          <span className="rb-label">New requirement from {change.from}</span>
          <p style={{ fontSize: 17, marginTop: 10, lineHeight: 1.55 }}>{change.text}</p>
          <ol style={{ marginTop: 8, paddingLeft: 20, lineHeight: 1.6 }}>{change.spec.map((a) => <li key={a}>{a}</li>)}</ol>
        </section>
      )}

      {brief && editing && (
        <section className="rb-panel" style={{ marginTop: 18 }}>
          <div className="rb-row" style={{ gap: 8, flexWrap: "wrap" }}>
            {FILES.map((f) => (
              <button key={f} type="button" className={`rb-btn rb-btn-sm${tab === f ? "" : " rb-btn-quiet"}`} onClick={() => setTab(f)}>{f}</button>
            ))}
            <span style={{ flex: 1 }} />
            <button type="button" className="rb-btn rb-btn-accent" onClick={runTests} disabled={!!busy}>{busy === "run" ? "Running…" : "Run tests"}</button>
          </div>
          <textarea
            aria-label={tab} className="rb-field rb-code" spellCheck={false} autoCapitalize="off" autoCorrect="off"
            value={files[tab] ?? ""} onKeyDown={onKeyDown}
            onChange={(e) => setFiles((f) => ({ ...f, [tab]: e.target.value }))}
            rows={Math.min(40, Math.max(18, (files[tab] ?? "").split("\n").length + 2))}
          />
          {results && (
            <div className="rb-testlist" aria-live="polite">
              {results.loadError && <p className="rb-status error">{results.loadError}</p>}
              {results.results.map((t) => (
                <div key={t.name} className={`rb-testrow ${t.ok ? "ok" : "bad"}`}>
                  <span className="rb-mono">{t.ok ? "PASS" : "FAIL"}</span> <span className="rb-mono">{t.name}</span>
                  {t.error && <span className="rb-mono rb-testerr">{t.error}</span>}
                </div>
              ))}
            </div>
          )}
          <p style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 8 }}>
            Tests are plain functions named <code>test_…</code> that use <code>assert</code>. Python 3, standard library only. Prefer to work in your own editor? Copy the files out and paste them back.
          </p>
          <label style={{ display: "block", marginTop: 14 }}>
            <span className="rb-label rb-field-label">Note to {brief.lead.name}: what was wrong, what you changed</span>
            <textarea className="rb-field" rows={4} maxLength={1500} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <div className="rb-row" style={{ marginTop: 14 }}>
            <button type="button" className="rb-btn rb-btn-accent" onClick={submit} disabled={!!busy}>
              {busy === "submit" ? "Submitting…" : phase === "round1" ? "Submit fix" : "Submit refund feature"}
            </button>
            <span className="rb-label">Hidden tests run when you finish. You can&apos;t change a round after submitting.</span>
          </div>
        </section>
      )}

      {(phase === "defence" || phase === "scoring") && (
        <section className="rb-panel" style={{ marginTop: 18 }}>
          <span className="rb-label">{brief?.lead.name} has three questions</span>
          {questions.map((q, i) => (
            <label key={i} style={{ display: "block", marginTop: 16 }}>
              <span style={{ fontWeight: 600, display: "block", marginBottom: 6, whiteSpace: "pre-wrap" }}>{q}</span>
              <textarea className="rb-field" rows={i === 0 ? 1 : 3} maxLength={1200} value={answers[i]} disabled={phase === "scoring"}
                onChange={(e) => setAnswers((a) => a.map((x, j) => (j === i ? e.target.value : x)))} />
            </label>
          ))}
          <button className="rb-btn rb-btn-accent" style={{ marginTop: 18 }} onClick={finish} disabled={!!busy}>
            {phase === "scoring" ? "Scoring…" : "Finish and see my result"}
          </button>
        </section>
      )}
    </div>
  );
}
