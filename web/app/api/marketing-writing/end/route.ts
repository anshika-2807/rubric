import * as pack from "@/lib/engine/marketing/pack.js";
import { evaluate } from "@/lib/engine/marketing/evaluator.js";
import { currentUserId, fail, ownSession, readJson, recordResult } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "defence" || !session.live) return fail(409, "Submit both rounds first.");
  if (session.live.idx < session.live.questions.length) return fail(409, "Finish the live questions first.");
  if (session.ending) return fail(409, "Already scoring.");
  session.ending = true;

  let report: any;
  try {
    report = await evaluate(session.hidden, session.s1, session.s2, session.live, session.budget);
  } catch (e: any) {
    session.ending = false;
    console.error("[marketing] evaluation failed:", e.message);
    return fail(503, "Scoring is busy. Please press Score again in a moment.");
  }
  report.durationMin = Math.max(1, Math.round((Date.now() - session.startedAt) / 60000));
  report.ai = session.budget.summary();

  const brief = pack.publicBrief(session.hidden);
  return recordResult(session, "marketing-writing", report, {
    brief: { message: brief.message, code: brief.code }, change: pack.publicChange(session.hidden),
    round1: session.s1, round2: session.s2, live: session.live.answers,
  }, { round1: session.s1, round2: session.s2, live: session.live.answers });
}
