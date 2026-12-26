// Live defence: open the next question. The server stamps the time it was shown.
import { nextQuestion } from "@/lib/engine/live.js";
import { currentUserId, fail, json, ownSession, readJson } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "defence" || !session.live) return fail(409, "The live defence hasn't started.");
  const q = nextQuestion(session.live);
  return json(200, q ? { question: q } : { done: true });
}
