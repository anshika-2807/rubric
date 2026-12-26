import { CONFIG } from "@/lib/engine/config.js";
import { getStore } from "@/lib/engine/store";
import * as sessions from "@/lib/engine/sessions.js";
import * as skills from "@/lib/engine/skills.js";
import { ClientState } from "@/lib/engine/state.js";
import { instanceForSession } from "@/lib/engine/brief.js";
import { currentUserId, fail, json } from "@/lib/engine/api";

const SKILL_ID = "consultancy";

export async function POST() {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Sign in to start an assessment.");

  const v = skills.bySkillId(SKILL_ID)!.verification!;
  const brief = instanceForSession(); // fresh copy — never the shared object
  const attempt = await getStore().attempts.create({
    userId, skillId: SKILL_ID, competencyId: v.competencyId, level: v.level, briefId: brief.id,
  });

  const session = sessions.create({ attemptId: attempt.id, userId, skillId: SKILL_ID, hidden: brief, state: new ClientState() });
  session.messages.push({ role: "assistant", content: brief.openingLine });

  // Only what the candidate is allowed to know about the scenario.
  return json(200, {
    sessionId: session.id,
    mockMode: CONFIG.mockMode,
    maxTurns: CONFIG.maxCandidateTurns,
    clientName: brief.client.name,
    clientRole: brief.client.role,
    opening: brief.openingLine,
  });
}
