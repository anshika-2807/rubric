"use client";
// Marketing Writing assessment. Read the voice guide, facts and audience notes,
// write five short pieces, rewrite them when price + audience change, then a
// live defence that includes a typed rewrite.
import { useEffect, useRef, useState } from "react";
import { post } from "@/lib/api-client";
import { LiveDefence } from "@/components/assess/LiveDefence";

type Piece = { key: string; label: string; limit: string; maxChars?: number; maxWords?: number; minWords?: number };
type Notes = { audience: string; quotes: string[]; survey: string[] };
type Brief = { brand: string; lead: { name: string; role: string }; message: string; voice: { do: string[]; dont: string[] }; facts: string[]; notes: Notes; code: string; pieces: Piece[] };
type Change = { from: string; message: string; facts: string[]; notes: Notes };
type Phase = "loading" | "round1" | "round2" | "defence" | "scoring";

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const chars = (s: string) => [...s].length;

function within(p: Piece, v: string) {
  if (!v.trim()) return true;
  if (p.maxChars && chars(v) > p.maxChars) return false;
  if (p.maxWords && words(v) > p.maxWords) return false;
  if (p.minWords && words(v) < p.minWords) return false;
  return true;
}

function Counter({ p, v }: { p: Piece; v: string }) {
  const text = p.maxChars ? `${chars(v)} / ${p.maxChars} characters` : p.minWords ? `${words(v)} words (${p.minWords}–${p.maxWords})` : `${words(v)} / ${p.maxWords} words`;
  return <span className="rb-label" style={{ textTransform: "none", color: within(p, v) ? undefined : "var(--danger)" }}>{text}</span>;
}

function NotesPanel({ notes, facts, title }: { notes: Notes; facts: string[]; title: string }) {
  return (
    <div className="rb-grid-2" style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", marginTop: 14 }}>
      <div>
        <span className="rb-label">{title}: {notes.audience}</span>
        <ul style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.55, fontSize: 15 }}>{notes.quotes.map((q) => <li key={q} style={{ marginBottom: 6 }}>{q}</li>)}</ul>
        <span className="rb-label">Survey</span>
        <ul style={{ marginTop: 6, paddingLeft: 18, lineHeight: 1.55, fontSize: 15 }}>{notes.survey.map((q) => <li key={q}>{q}</li>)}</ul>
      </div>
      <div>
        <span className="rb-label">Fact sheet</span>
        <ul style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.55, fontSize: 15 }}>{facts.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>
    </div>
  );
}

export function MarketingSession({ title }: { title: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const [copy, setCopy] = useState<Record<string, string>>({});
  const [liveTotal, setLiveTotal] = useState(3);
  const [phase, setPhase] = useState<Phase>("loading");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>({ text: "Opening the brief…" });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    post("/api/marketing-writing/start").then((d) => {
      setSessionId(d.sessionId); setBrief(d.brief); setPhase("round1");
      setStatus({ text: d.mockMode
        ? "Demo mode: limits and facts are checked exactly; the judgement anchors are scored by heuristic."
        : "AI is allowed for the written rounds. The live rewrite at the end is typed by you." });
    }).catch((e) => setStatus({ text: e.message, error: true }));
  }, []);

  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (sessionId && phase !== "scoring") e.preventDefault(); };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [sessionId, phase]);

  async function submit() {
    if (!sessionId || !brief || busy) return;
    const empty = brief.pieces.find((p) => !copy[p.key]?.trim());
    if (empty) { setStatus({ text: `Write the ${empty.label.toLowerCase()} first.`, error: true }); return; }
    setBusy(true); setStatus({ text: "Submitting…" });
    try {
      const d = await post("/api/marketing-writing/submit", { sessionId, ...copy });
      if (d.phase === "round2") {
        setChange(d.change); setPhase("round2");
        setStatus({ text: "The brief changed. Your round 1 copy is below: edit it, don't start from zero unless you need to." });
      } else {
        setLiveTotal(d.liveTotal); setPhase("defence");
        setStatus({ text: "Last step: the live defence." });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { setStatus({ text: (e as Error).message, error: true }); }
    finally { setBusy(false); }
  }

  async function finish() {
    if (!sessionId) return;
    setBusy(true); setPhase("scoring"); setStatus({ text: "Checking your copy and scoring… (up to a minute)" });
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const d = await post("/api/marketing-writing/end", { sessionId });
        window.location.href = d.resultUrl;
        return;
      } catch (e) {
        if (attempt === 2) { setBusy(false); setStatus({ text: (e as Error).message + " Press Score to try again.", error: true }); }
        else await new Promise((r) => setTimeout(r, 4000));
      }
    }
  }

  const editing = phase === "round1" || phase === "round2";
  const step = phase === "round1" ? 1 : phase === "round2" ? 2 : 3;

  return (
    <div className="rb-shell" style={{ paddingBlock: "32px 96px", maxWidth: 1040 }}>
      <div className="rb-sessionbar">
        <span className="rb-label">{title}</span>
        <span className="rb-label">Step {step} of 3</span>
      </div>
      <p className={`rb-status${status.error ? " error" : ""}`} role="status" style={{ marginTop: 12 }}>{status.text}</p>

      {brief && phase === "round1" && (
        <section className="rb-panel rb-panel-hard" style={{ marginTop: 20 }}>
          <span className="rb-label">{brief.lead.name}, {brief.lead.role}</span>
          <p style={{ fontSize: 17, marginTop: 10, lineHeight: 1.55 }}>&ldquo;{brief.message}&rdquo;</p>
          <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", marginTop: 16 }}>
            <div><span className="rb-label">Voice: do</span><ul style={{ marginTop: 6, paddingLeft: 18, lineHeight: 1.55 }}>{brief.voice.do.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div><span className="rb-label">Voice: don&apos;t</span><ul style={{ marginTop: 6, paddingLeft: 18, lineHeight: 1.55 }}>{brief.voice.dont.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
          <NotesPanel notes={brief.notes} facts={brief.facts} title="What students told us" />
        </section>
      )}

      {change && phase === "round2" && (
        <section className="rb-panel rb-panel-inverse" style={{ marginTop: 18 }}>
          <span className="rb-label">Change of plan from {change.from}</span>
          <p style={{ fontSize: 17, marginTop: 10, lineHeight: 1.55 }}>{change.message}</p>
          <NotesPanel notes={change.notes} facts={change.facts} title="New audience" />
        </section>
      )}

      {brief && editing && (
        <section className="rb-panel" style={{ marginTop: 18 }}>
          <span className="rb-label">Offer code: <span className="rb-mono">{brief.code}</span></span>
          {brief.pieces.map((p) => (
            <label key={p.key} style={{ display: "block", marginTop: 16 }}>
              <span className="rb-row rb-between">
                <span className="rb-label rb-field-label">{p.label} · {p.limit}</span>
                <Counter p={p} v={copy[p.key] ?? ""} />
              </span>
              <textarea className="rb-field" rows={p.key === "email" ? 6 : 2} maxLength={2000}
                value={copy[p.key] ?? ""} onChange={(e) => setCopy((c) => ({ ...c, [p.key]: e.target.value }))} />
            </label>
          ))}
          <div className="rb-row" style={{ marginTop: 16 }}>
            <button type="button" className="rb-btn rb-btn-accent" onClick={submit} disabled={busy}>
              {busy ? "Submitting…" : phase === "round1" ? "Submit launch copy" : "Submit updated copy"}
            </button>
            <span className="rb-label">Limits and facts are checked by code. You can&apos;t change a round after submitting.</span>
          </div>
        </section>
      )}

      {phase === "defence" && sessionId && (
        <LiveDefence sessionId={sessionId} total={liveTotal} who={brief?.lead.name ?? "The founder"} onDone={finish}
          filesNote="Your copy is hidden. The first question is a live rewrite: type it yourself." />
      )}
      {phase === "scoring" && !busy && (
        <button className="rb-btn rb-btn-accent" style={{ marginTop: 18 }} onClick={finish}>Score</button>
      )}
    </div>
  );
}
