// Live defence: record one answer with its server-measured time and browser signals.
import { recordAnswer } from "@/lib/engine/live.js";
import { currentUserId, fail, json, ownSession, readJson } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "defence" || !session.live) return fail(409, "The live defence hasn't started.");
  const r = recordAnswer(session.live, { id: body.id, answer: body.answer, telemetry: body.telemetry });
  if ("error" in r) return fail(409, r.error as string);
  return json(200, r);
}
