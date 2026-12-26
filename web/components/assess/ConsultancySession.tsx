"use client";
// The live discovery call. Deliberately thin: it shows turns and reports
// telemetry. No scoring, no scenario knowledge — all of that stays on the server.
import { useEffect, useRef, useState } from "react";
import { post } from "@/lib/api-client";

type Msg = { role: "client" | "cand" | "sys"; text: string };

export function ConsultancySession({ title, measures }: { title: string; measures: string[] }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [heading, setHeading] = useState("Connecting…");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(true);
  const [typing, setTyping] = useState(false);
  const [turn, setTurn] = useState(0);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>({ text: "Starting the session…" });
  const [ending, setEnding] = useState(false);
  const telemetry = useRef({ focusLosses: 0, pasteBlocks: 0 });
  const started = useRef(false);
  const chatRef = useRef<HTMLDivElement>(null);

  const add = (m: Msg) => setMsgs((xs) => [...xs, m]);

  // Start once. (React dev mode runs effects twice; the ref stops a 2nd session.)
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    post("/api/consultancy/start").then((d) => {
      setSessionId(d.sessionId);
      setHeading(`${d.clientName} — ${String(d.clientRole).split(",")[0]}`);
      add({ role: "client", text: d.opening });
      setBusy(false);
      setStatus({ text: d.mockMode
        ? "Demo mode: the client is scripted and scoring is heuristic. The flow is real."
        : `You have ${d.maxTurns} turns. Take your time.` });
    }).catch((e) => {
      setStatus({ text: e.message, error: true });
      add({ role: "sys", text: "The session could not be started. Reload to try again." });
    });
  }, []);

  useEffect(() => { chatRef.current?.scrollTo(0, chatRef.current.scrollHeight); }, [msgs, typing]);

  // Integrity telemetry: recorded, never scored.
  useEffect(() => {
    const blur = () => { if (!ending) telemetry.current.focusLosses++; };
    const leave = (e: BeforeUnloadEvent) => { if (sessionId && !ending) e.preventDefault(); };
    window.addEventListener("blur", blur);
    window.addEventListener("beforeunload", leave);
    return () => { window.removeEventListener("blur", blur); window.removeEventListener("beforeunload", leave); };
  }, [sessionId, ending]);

  async function send() {
    const text = input.trim();
    if (!text || busy || !sessionId) return;
    setInput(""); add({ role: "cand", text }); setBusy(true); setTyping(true); setStatus({ text: "" });
    try {
      const d = await post("/api/consultancy/message", { sessionId, message: text });
      add({ role: "client", text: d.reply });
      setTurn(d.turn);
      if (d.turnsRemaining <= 5) setStatus({ text: `${d.turnsRemaining} turn${d.turnsRemaining === 1 ? "" : "s"} left.` });
    } catch (e: any) {
      add({ role: "sys", text: "That message did not get through. Your session is still open — try again." });
      setStatus({ text: e.message, error: true });
    } finally { setTyping(false); setBusy(false); }
  }

  async function end() {
    if (busy || !sessionId) return;
    if (!confirm("End the session and be scored? You cannot return to this conversation.")) return;
    setEnding(true); setBusy(true);
    setStatus({ text: "Scoring your session against the anchors. This takes a moment." });
    try {
      const d = await post("/api/consultancy/end", { sessionId, telemetry: telemetry.current });
      window.location.href = d.resultUrl;
    } catch (e: any) {
      setEnding(false); setBusy(false);
      setStatus({ text: `${e.message} Your conversation is intact — try ending again.`, error: true });
    }
  }

  return (
    <>
      <header className="rb-sessionbar">
        <span className="rb-label">{title}</span>
        <span className="rb-row" style={{ gap: 18 }}>
          <span className="rb-label">Turn {turn}</span>
          <span className="rb-label rb-label-accent">Scoring hidden until you finish</span>
        </span>
      </header>
      <div className="rb-shell rb-session-grid">
        <div>
          <span className="rb-label rb-label-accent">Discovery call</span>
          <h1 className="rb-display" style={{ fontSize: 34, margin: "8px 0 16px" }}>{heading}</h1>
          <div className="rb-chat" ref={chatRef} aria-live="polite" aria-label="Conversation with the client">
            {msgs.map((m, i) => (
              <div key={i} className={`rb-msg ${m.role}`}>
                <span className="who">{m.role === "client" ? "CLIENT" : m.role === "cand" ? "YOU" : "SESSION"}</span>
                <p>{m.text}</p>
              </div>
            ))}
            {typing && <div className="rb-typing"><i /><i /><i /></div>}
          </div>
          <div className="rb-composer">
            <textarea className="rb-field" value={input} disabled={busy} aria-label="Your message to the client"
              placeholder="Talk to the client — Enter to send, Shift+Enter for a new line"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              onPaste={(e) => {
                if (e.clipboardData.getData("text").length > 5) {
                  e.preventDefault(); telemetry.current.pasteBlocks++;
                  setStatus({ text: "Pasting is blocked here. Type it in your own words." });
                }
              }} />
            <div className="rb-stack" style={{ gap: 8 }}>
              <button className="rb-btn" onClick={send} disabled={busy}>Send</button>
              <button className="rb-btn rb-btn-accent" onClick={end} disabled={busy}>{ending ? "Evaluating…" : "End & score"}</button>
            </div>
          </div>
          <p className={`rb-status ${status.error ? "error" : ""}`} role="status">{status.text}</p>
        </div>
        <aside className="rb-stack" style={{ gap: 18 }}>
          <div className="rb-panel">
            <span className="rb-label">Your task</span>
            <p style={{ fontSize: 14, lineHeight: 1.5, marginTop: 8 }}>
              A first discovery call. Understand the client&apos;s situation. When you know what the <em>actual</em> problem
              is, put it to her and get her agreement — then end the session.
            </p>
          </div>
          <div className="rb-panel">
            <span className="rb-label">What is being measured</span>
            <ul style={{ listStyle: "none", padding: 0, marginTop: 8, display: "grid", gap: 8 }}>
              {measures.map((m) => <li key={m} style={{ fontSize: 13, color: "var(--ink-muted)" }}>— {m}</li>)}
            </ul>
          </div>
          <div className="rb-notice">
            <span className="rb-notice-mark">◆</span>
            <span>Pasting is blocked and tab-switches are counted. Both are <strong>recorded, never scored</strong>.</span>
          </div>
        </aside>
      </div>
    </>
  );
}
