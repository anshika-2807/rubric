import * as pack from "@/lib/engine/python/pack.js";
import { evaluate } from "@/lib/engine/python/evaluator.js";
import { currentUserId, fail, ownSession, readJson, recordResult } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "defence") return fail(409, "Submit both rounds first.");
  if (session.ending) return fail(409, "Already scoring.");
  session.ending = true;

  const answers: string[] = Array.isArray(body.answers) ? body.answers.map((a: unknown) => String(a ?? "").trim().slice(0, 1200)) : [];
  const defence = (session.questions as string[]).map((q, i) => ({ q, a: answers[i] || "" }));
  let report: any;
  try {
    report = await evaluate(session.hidden, session.s1, session.s2, { note1: session.s1.note, note2: session.s2.note, defence }, session.budget);
  } catch (e: any) {
    session.ending = false;
    console.error("[python] evaluation failed:", e.message);
    return fail(503, "Scoring is busy. Please press Finish again in a moment.");
  }
  report.durationMin = Math.max(1, Math.round((Date.now() - session.startedAt) / 60000));
  report.ai = session.budget.summary();

  return recordResult(session, "python", report, {
    brief: { bugReport: pack.publicBrief(session.hidden).bugReport }, change: pack.publicChange(session.hidden),
    round1: session.s1, round2: session.s2, defence,
  }, { code1: session.s1.code, code2: session.s2.code, tests2: session.s2.tests });
}
