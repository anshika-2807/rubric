import * as brief from "@/lib/engine/data/brief.js";
import { evaluate } from "@/lib/engine/data/evaluator.js";
import { answerFor } from "@/lib/engine/live.js";
import { currentUserId, fail, ownSession, readJson, recordResult } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "defence" || !session.live) return fail(409, "Finish both uploads first.");
  if (session.live.idx < session.live.questions.length) return fail(409, "Finish the live questions first.");
  if (session.ending) return fail(409, "Already scoring.");
  session.ending = true;
  const inst = session.hidden;
  const live = session.live;
  const defence = live.questions.filter((q: any) => q.kind === "text").map((q: any) => ({ q: q.prompt, a: answerFor(live, q.id) }));
  const writing = { memo1: session.s1.memo, memo2: session.s2.memo, defence };

  // Scored from the server's own copies of both submissions, never the client's.
  let report: any;
  try {
    report = await evaluate(inst, session.s1, session.s2, writing, session.budget, live);
  } catch (e: any) {
    session.ending = false;
    console.error("[data] evaluation failed:", e.message);
    return fail(503, "Scoring is busy. Please press Score again in a moment.");
  }
  report.durationMin = Math.max(1, Math.round((Date.now() - session.startedAt) / 60000));
  report.ai = session.budget.summary();

  const strip = (s: any) => ({ reported: s.reported, choice: s.choice, memo: s.memo, located: s.located, workbook: s.workbook, fileName: s.fileName });
  return recordResult(session, "excel-data", report, {
    brief: brief.publicBrief(inst), change: brief.publicChange(inst),
    round1: strip(session.s1), round2: strip(session.s2), defence, live: live.answers,
  }, { reported1: session.s1.reported, reported2: session.s2.reported, live: live.answers });
}
