// Round 1 (final-years, ₹40) or round 2 (first-year hostellers, ₹50).
import * as pack from "@/lib/engine/marketing/pack.js";
import { createLive } from "@/lib/engine/live.js";
import { currentUserId, fail, json, ownSession, readJson } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "round1" && session.phase !== "round2") return fail(409, "Submissions are closed for this session.");

  const sub: Record<string, any> = { at: Date.now() };
  for (const p of pack.PIECES) {
    const v = String(body[p.key] ?? "").trim().slice(0, 2000);
    if (!v) return fail(400, `Write the ${p.label.toLowerCase()} before submitting.`);
    sub[p.key] = v;
  }

  if (session.phase === "round1") {
    session.s1 = sub;
    session.phase = "round2";
    return json(200, { phase: "round2", change: pack.publicChange(session.hidden) });
  }
  session.s2 = sub;
  session.live = createLive(pack.liveQuestions(session.hidden, sub));
  session.phase = "defence";
  return json(200, { phase: "defence", liveTotal: session.live.questions.length });
}
