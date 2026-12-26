import * as brief from "@/lib/engine/data/brief.js";
import { evaluate } from "@/lib/engine/data/evaluator.js";
import { currentUserId, fail, ownSession, readJson, recordResult } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "defence") return fail(409, "Finish both uploads first.");

  const answers: string[] = Array.isArray(body.answers) ? body.answers.map((a: unknown) => String(a ?? "").trim().slice(0, 1200)) : [];
  const defence = (session.questions as string[]).map((q, i) => ({ q, a: answers[i] || "" }));
  const inst = session.hidden;
  const writing = { memo1: session.s1.memo, memo2: session.s2.memo, defence };

  // Scored from the server's own copies of both submissions, never the client's.
  const report: any = await evaluate(inst, session.s1, session.s2, writing, session.budget);
  report.durationMin = Math.max(1, Math.round((Date.now() - session.startedAt) / 60000));
  report.ai = session.budget.summary();

  const strip = (s: any) => ({ reported: s.reported, choice: s.choice, memo: s.memo, located: s.located, workbook: s.workbook, fileName: s.fileName });
  return recordResult(session, "excel-data", report, {
    brief: brief.publicBrief(inst), change: brief.publicChange(inst),
    round1: strip(session.s1), round2: strip(session.s2), defence,
  }, { reported1: session.s1.reported, reported2: session.s2.reported });
}
