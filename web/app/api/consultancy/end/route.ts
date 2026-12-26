import { evaluate } from "@/lib/engine/evaluator.js";
import { currentUserId, fail, ownSession, readJson, recordResult } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.candidateTurns === 0) return fail(400, "You have not spoken to the client yet — nothing to evaluate.");

  // Client-reported telemetry: recorded, never scored.
  const t = body.telemetry ?? {};
  session.telemetry = { focusLosses: Number(t.focusLosses) || 0, pasteBlocks: Number(t.pasteBlocks) || 0 };

  // Scored server-side from the server's own transcript.
  const report: any = await evaluate(session.hidden, session.messages, session.state.trajectory, session.budget);
  report.telemetry = session.telemetry;
  report.durationMin = Math.max(1, Math.round((Date.now() - session.startedAt) / 60000));
  report.turns = session.candidateTurns;
  report.ai = session.budget.summary();

  return recordResult(session, "consultancy", report,
    { transcript: session.messages, trajectory: session.state.trajectory },
    { turns: session.candidateTurns, trustDelta: report.trustDelta, opennessDelta: report.opennessDelta });
}
