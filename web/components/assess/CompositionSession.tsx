"use client";
// The poster canvas. Position-only drag: sizes and text are fixed, so the
// result is measurable geometry. The brief change arrives only after round 1.
import { useEffect, useRef, useState } from "react";
import { post } from "@/lib/api-client";

type El = { id: string; kind: string; label: string; text?: string; w: number; h: number };
type Canvas = { width: number; height: number; grid: number; safeMargin: number };
type Pos = Record<string, { x: number; y: number }>;
type Change = { headline: string; detail: string; judgedOn: string };

export function CompositionSession({ title }: { title: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [canvas, setCanvas] = useState<Canvas | null>(null);
  const [elements, setElements] = useState<El[]>([]);
  const [layout, setLayout] = useState<Pos>({});
  const [brief, setBrief] = useState("Loading…");
  const [change, setChange] = useState<Change | null>(null);
  const [phase, setPhase] = useState<"round1" | "round2" | "done">("round1");
  const [rationale, setRationale] = useState("");
  const [busy, setBusy] = useState(true);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>({ text: "Preparing the canvas…" });
  const [scale, setScale] = useState(1);
  const [dragId, setDragId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    post("/api/composition/start").then((d) => {
      setSessionId(d.sessionId); setCanvas(d.canvas); setElements(d.elements); setBrief(d.originalBrief);
      setBusy(false);
      setStatus({ text: d.mockMode
        ? "Demo mode: geometry is measured for real; the rationale is scored by heuristic."
        : "Arrange all elements, then submit. You cannot revise round 1 afterwards." });
    }).catch((e) => setStatus({ text: e.message, error: true }));
  }, []);

  // Fit the canvas into the available width.
  useEffect(() => {
    if (!canvas) return;
    const fit = () => setScale(Math.min(1, ((stageRef.current?.clientWidth ?? canvas.width) - 4) / canvas.width));
    fit(); window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [canvas]);

  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (sessionId && phase !== "done") e.preventDefault(); };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [sessionId, phase]);

  function place(el: El) {
    if (!canvas) return;
    const n = Object.keys(layout).length;
    setLayout((l) => ({ ...l, [el.id]: {
      x: Math.min(canvas.safeMargin + (n % 3) * 40, canvas.width - el.w),
      y: Math.min(canvas.safeMargin + Math.floor(n / 3) * 40, canvas.height - el.h),
    } }));
  }

  function startDrag(e: React.PointerEvent, el: El) {
    if (!canvas) return;
    e.preventDefault();
    const node = e.currentTarget as HTMLElement;
    node.setPointerCapture(e.pointerId);
    const start = { px: e.clientX, py: e.clientY, ...layout[el.id] };
    setDragId(el.id);
    const move = (ev: PointerEvent) => {
      const x = Math.max(0, Math.min(Math.round(start.x + (ev.clientX - start.px) / scale), canvas.width - el.w));
      const y = Math.max(0, Math.min(Math.round(start.y + (ev.clientY - start.py) / scale), canvas.height - el.h));
      setLayout((l) => ({ ...l, [el.id]: { x, y } }));
    };
    const up = () => {
      node.removeEventListener("pointermove", move); node.removeEventListener("pointerup", up);
      setDragId(null);
    };
    node.addEventListener("pointermove", move); node.addEventListener("pointerup", up);
  }

  async function submit() {
    if (!sessionId) return;
    setBusy(true);
    try {
      if (phase === "round1") {
        setStatus({ text: "Submitting your first composition…" });
        const d = await post("/api/composition/submit-round1", { sessionId, layout });
        setElements((els) => [...els, ...(d.newElements as El[]).filter((n) => !els.some((e) => e.id === n.id))]);
        setChange(d.change); setPhase("round2");
        setStatus({ text: "Adapt the composition you already have. Do not start over — what you keep is measured." });
      } else {
        if (rationale.trim().length < 10) { setStatus({ text: "Add a sentence or two on what you changed and why.", error: true }); return; }
        setStatus({ text: "Measuring your composition and scoring the adaptation." });
        const d = await post("/api/composition/end", { sessionId, layout, rationale: rationale.trim() });
        setPhase("done");
        window.location.href = d.resultUrl;
      }
    } catch (e: any) {
      setStatus({ text: e.message, error: true });
    } finally { setBusy(false); }
  }

  const unplaced = elements.filter((e) => !layout[e.id]);
  const kindClass = (k: string) => `kind-${k.split(" ")[0].toLowerCase()}`;

  return (
    <>
      <header className="rb-sessionbar">
        <span className="rb-label">{title}</span>
        <span className="rb-row" style={{ gap: 18 }}>
          <span className="rb-label rb-label-accent">{phase === "round1" ? "Round 1 · Compose" : "Round 2 · Adapt"}</span>
          <span className="rb-label">Scoring hidden until you finish</span>
        </span>
      </header>
      <div className="rb-shell rb-comp-grid" style={{ maxWidth: 1400 }}>
        <aside className="rb-tray" aria-label="Elements to place">
          <span className="rb-label">Elements</span>
          <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>Click to place, then drag to position.</p>
          {unplaced.length === 0 && elements.length > 0 && <p style={{ fontSize: 13, color: "var(--ink-muted)" }}>All elements are on the canvas.</p>}
          {unplaced.map((el) => (
            <button key={el.id} type="button" className="rb-tray-chip" onClick={() => place(el)}>
              <span className="rb-label" style={{ fontSize: 9 }}>{el.kind}</span>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{el.label}</span>
              <span className="rb-label rb-label-accent" style={{ fontSize: 9 }}>place →</span>
            </button>
          ))}
        </aside>

        <div>
          <div className="rb-stage" ref={stageRef} aria-label="Poster canvas">
            {canvas && (
              <div className="rb-canvas" style={{
                width: canvas.width * scale, height: canvas.height * scale,
                backgroundSize: `${canvas.grid * scale}px ${canvas.grid * scale}px`,
              }}>
                {elements.filter((el) => layout[el.id]).map((el) => (
                  <div key={el.id} className={`rb-el ${kindClass(el.kind)} ${dragId === el.id ? "dragging" : ""}`}
                    onPointerDown={(e) => startDrag(e, el)}
                    style={{ width: el.w * scale, height: el.h * scale, left: layout[el.id].x * scale, top: layout[el.id].y * scale }}>
                    <span className="tag">{el.label}</span>
                    {el.text && <span className="txt">{el.text}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
          <p className={`rb-status ${status.error ? "error" : ""}`} role="status">{status.text}</p>
        </div>

        <aside className="rb-stack" style={{ gap: 18 }}>
          {change ? (
            <div className="rb-panel rb-panel-accent">
              <span className="rb-label">The brief just changed ↓</span>
              <p className="rb-display" style={{ fontSize: 20, lineHeight: 1.3, marginTop: 10 }}>{change.headline}</p>
              <p style={{ fontSize: 14, marginTop: 8 }}>{change.detail}</p>
              <p className="rb-label" style={{ marginTop: 8 }}>Judged on: {change.judgedOn}</p>
            </div>
          ) : (
            <div className="rb-panel">
              <span className="rb-label">Brief · Round 1</span>
              <p style={{ fontSize: 14, lineHeight: 1.5, marginTop: 8 }}>{brief}</p>
            </div>
          )}
          {phase !== "round1" && (
            <label className="rb-stack" style={{ gap: 8 }}>
              <span className="rb-label">Your rationale</span>
              <textarea className="rb-field" rows={5} maxLength={1500} value={rationale} onChange={(e) => setRationale(e.target.value)}
                placeholder="What did you change to meet the new brief, and what did you deliberately keep? Name the elements." />
              <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>Checked against what actually moved — describe what you really did.</span>
            </label>
          )}
          <button className="rb-btn rb-btn-accent" onClick={submit} disabled={busy}>
            {phase === "round1" ? "Submit composition" : busy ? "Scoring…" : "Submit adaptation & score"}
          </button>
          <div className="rb-notice">
            <span className="rb-notice-mark">◆</span>
            <span>Sizes and text are fixed — you are assessed on <strong>arrangement</strong>. The geometry you submit is measured directly.</span>
          </div>
        </aside>
      </div>
    </>
  );
}
