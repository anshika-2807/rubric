import * as brief from "@/lib/engine/composition/brief.js";
import { sanitiseLayout } from "@/lib/engine/composition/geometry.js";
import { evaluate } from "@/lib/engine/composition/evaluator.js";
import { currentUserId, fail, ownSession, readJson, recordResult } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "round2") return fail(409, "Submit your first composition before adapting it.");

  const instance = session.hidden;
  const round2 = sanitiseLayout(body.layout, instance.elements, instance.canvas);
  const rationale = String(body.rationale || "").trim().slice(0, 1500);

  // Evaluated from the server's own round-1 copy, never the client's.
  const report: any = await evaluate(instance, session.round1, round2, rationale, session.budget);
  report.durationMin = Math.max(1, Math.round((Date.now() - session.startedAt) / 60000));
  report.ai = session.budget.summary();

  return recordResult(session, "visual-layout", report, {
    round1: session.round1, round2, rationale,
    change: brief.publicChange(instance.change),
    elements: brief.publicElements(instance.elements),
    canvas: instance.canvas,
  }, { round1: session.round1, round2 });
}
