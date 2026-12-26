import { CONFIG } from "@/lib/engine/config.js";
import { classifyTurn } from "@/lib/engine/classifier.js";
import { clientReply } from "@/lib/engine/persona.js";
import { currentUserId, fail, json, ownSession, readJson } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired. Sign in again.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");

  const text = String(body.message || "").trim().slice(0, 4000);
  if (!text) return fail(400, "Say something to the client first.");
  if (session.candidateTurns >= CONFIG.maxCandidateTurns) {
    return fail(409, "You have reached the turn limit. End the session to be scored.");
  }

  session.candidateTurns += 1;
  session.messages.push({ role: "user", content: text });
  const turn = session.candidateTurns;

  // 1) AI interprets the turn into discrete behaviours.
  const cueIds = session.hidden.cues.map((c: any) => c.id);
  const recent = session.messages.slice(-6)
    .map((m: any) => `${m.role === "assistant" ? "CLIENT" : "CANDIDATE"}: ${m.content}`).join("\n");
  const behaviors = await classifyTurn(text, cueIds, recent, session.budget);

  // 2) Deterministic rules move the client's state. Policy, never the model.
  const applied = session.state.update(behaviors, turn);

  // 3) The client speaks, constrained by her state.
  const reply = await clientReply(session.hidden, session.state, session.messages, turn, session.budget);
  session.messages.push({ role: "assistant", content: reply });

  return json(200, {
    reply,
    turn,
    turnsRemaining: Math.max(0, CONFIG.maxCandidateTurns - turn),
    // Hidden material: absent from the response unless DEBUG_PANEL=on.
    debug: CONFIG.debugPanel ? {
      behaviors, applied,
      state: session.state.snapshot(),
      unlockedCues: session.state.unlockedCues(session.hidden.cues, turn).map((c: any) => c.id),
    } : undefined,
  });
}
