"use client";
// Live defence: timed questions, one at a time, no going back, paste blocked.
// The server stamps when each question opened; this screen only shows the clock
// and reports signals (focus loss, paste attempts, keystrokes).
import { useCallback, useEffect, useRef, useState } from "react";
import { post } from "@/lib/api-client";

type Q = { id: string; prompt: string; kind: "number" | "text"; seconds: number; maxChars?: number; index: number; total: number; remaining: number };

export function LiveDefence({ sessionId, total, who, onDone, filesNote = "Your files are hidden. Answer from what you know about your own work." }: { sessionId: string; total: number; who: string; onDone: () => void; filesNote?: string }) {
  const [started, setStarted] = useState(false);
  const [q, setQ] = useState<Q | null>(null);
  const [answer, setAnswer] = useState("");
  const [left, setLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const tel = useRef({ blurs: 0, pasteAttempts: 0, keystrokes: 0 });
  const deadline = useRef(0);
  const sending = useRef(false);
  const answerRef = useRef("");
  useEffect(() => { answerRef.current = answer; }, [answer]);

  const load = useCallback(async () => {
    setBusy(true); setError("");
    try {
      const d = await post("/api/live/next", { sessionId });
      if (d.done) { onDone(); return; }
      tel.current = { blurs: 0, pasteAttempts: 0, keystrokes: 0 };
      deadline.current = Date.now() + d.question.remaining * 1000;
      setQ(d.question); setAnswer(""); setLeft(d.question.remaining);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }, [sessionId, onDone]);

  const send = useCallback(async (text: string) => {
    if (!q || sending.current) return;
    sending.current = true; setBusy(true);
    try {
      const d = await post("/api/live/answer", { sessionId, id: q.id, answer: text, telemetry: tel.current });
      setQ(null);
      if (d.done) onDone(); else await load();
    } catch (e) { setError((e as Error).message); }
    finally { sending.current = false; setBusy(false); }
  }, [q, sessionId, onDone, load]);

  // Clock; at zero the current answer is sent as it stands.
  useEffect(() => {
    if (!q) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(t); send(answerRef.current); }
    }, 250);
    return () => clearInterval(t);
  }, [q, send]);
  // Leaving the page during a question is recorded.
  useEffect(() => {
    if (!q) return;
    const blur = () => { tel.current.blurs++; };
    const vis = () => { if (document.hidden) tel.current.blurs++; };
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", vis);
    return () => { window.removeEventListener("blur", blur); document.removeEventListener("visibilitychange", vis); };
  }, [q]);

  const guard = {
    onPaste: (e: React.ClipboardEvent) => { e.preventDefault(); tel.current.pasteAttempts++; },
    onDrop: (e: React.DragEvent) => { e.preventDefault(); tel.current.pasteAttempts++; },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key.length === 1 || e.key === "Enter") tel.current.keystrokes++; },
    autoComplete: "off", spellCheck: false,
  };

  if (!started) return (
    <section className="rb-panel rb-panel-hard" style={{ marginTop: 18 }}>
      <span className="rb-label">Live defence · {total} questions</span>
      <p style={{ fontSize: 17, marginTop: 10, lineHeight: 1.55 }}>{who} has {total} quick questions about the work you just submitted.</p>
      <ul style={{ marginTop: 10, paddingLeft: 20, lineHeight: 1.7 }}>
        <li>One at a time, each with a timer. You can&apos;t go back.</li>
        <li>{filesNote}</li>
        <li>Pasting is disabled. Leaving this tab is recorded.</li>
        <li>Short answers are fine. When the timer hits zero, what you&apos;ve typed is sent.</li>
      </ul>
      <button className="rb-btn rb-btn-accent" style={{ marginTop: 16 }} onClick={() => { setStarted(true); load(); }}>I&apos;m ready, start</button>
    </section>
  );

  return (
    <section className="rb-panel" style={{ marginTop: 18 }}>
      {q ? (
        <>
          <div className="rb-row rb-between">
            <span className="rb-label">Question {q.index + 1} of {q.total}</span>
            <span className="rb-mono" style={{ fontSize: 22, fontWeight: 600, color: left <= 15 ? "var(--danger)" : "var(--ink)" }} aria-live="off">
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </span>
          </div>
          <p style={{ fontWeight: 600, marginTop: 12, whiteSpace: "pre-wrap", lineHeight: 1.5 }} className={q.kind === "number" ? "rb-mono" : undefined}>{q.prompt}</p>
          {q.kind === "number"
            ? <input key={q.id} className="rb-field" inputMode="decimal" autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} {...guard} style={{ marginTop: 10, maxWidth: 260 }} aria-label="Your answer" />
            : <textarea key={q.id} className="rb-field" rows={4} maxLength={1200} autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} {...guard} style={{ marginTop: 10 }} aria-label="Your answer" />}
          {q.maxChars && (
            <p className="rb-label" style={{ marginTop: 6, textTransform: "none", color: [...answer].length > q.maxChars ? "var(--danger)" : undefined }}>
              {[...answer].length} / {q.maxChars} characters
            </p>
          )}
          <button className="rb-btn rb-btn-accent" style={{ marginTop: 14 }} disabled={busy} onClick={() => send(answer)}>
            {q.index + 1 === q.total ? "Submit last answer" : "Submit and next"}
          </button>
        </>
      ) : <p className="rb-status">{busy ? "Loading…" : ""}</p>}
      {error && <p className="rb-status error" style={{ marginTop: 10 }}>{error}</p>}
    </section>
  );
}
