// Round 1 (bug fix) or round 2 (refund feature): the server keeps its own copy.
import * as pack from "@/lib/engine/python/pack.js";
import { readFiles } from "@/lib/engine/python/input";
import { currentUserId, fail, json, ownSession, readJson } from "@/lib/engine/api";

const QUESTIONS = (trace: string) => [
  `Without running anything: what does your final code return for\n${trace}\n(Answer with the number.)`,
  "Why was the bug there in the first place? What was the actual mistake in the code?",
  "Name one case your tests still don't cover, and why it matters.",
];

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "round1" && session.phase !== "round2") return fail(409, "Submissions are closed for this session.");
  const files = readFiles(body);
  if ("error" in files) return fail(400, files.error);
  const note = String(body.note ?? "").trim().slice(0, 1500);
  if (note.length < 20) return fail(400, "Write a few lines to Riya about what you changed.");

  const sub = { ...files, note, at: Date.now() };
  if (session.phase === "round1") {
    session.s1 = sub;
    session.phase = "round2";
    return json(200, { phase: "round2", change: pack.publicChange(session.hidden) });
  }
  session.s2 = sub;
  session.questions = QUESTIONS(session.hidden.trace);
  session.phase = "defence";
  return json(200, { phase: "defence", questions: session.questions });
}
