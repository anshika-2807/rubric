import { CONFIG } from "@/lib/engine/config.js";
import { getStore } from "@/lib/engine/store";
import * as sessions from "@/lib/engine/sessions.js";
import * as skills from "@/lib/engine/skills.js";
import * as brief from "@/lib/engine/composition/brief.js";
import { currentUserId, fail, json } from "@/lib/engine/api";

const SKILL_ID = "visual-layout";

export async function POST() {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Sign in to start an assessment.");

  const v = skills.bySkillId(SKILL_ID)!.verification!;
  const store = getStore();
  const attempt = await store.attempts.create({ userId, skillId: SKILL_ID, competencyId: v.competencyId, level: v.level });

  // The change is fixed per attempt, but stays server-side until round 1 lands.
  const instance = brief.instanceForSession(attempt.id);
  const session = sessions.create({
    attemptId: attempt.id, userId, skillId: SKILL_ID, hidden: instance,
    extra: { round1: null, phase: "round1" },
  } as Parameters<typeof sessions.create>[0]);
  await store.attempts.patch(attempt.id, { brief_id: instance.id });

  return json(200, {
    sessionId: session.id,
    mockMode: CONFIG.mockMode,
    canvas: instance.canvas,
    elements: brief.publicElements(instance.elements),
    originalBrief: instance.originalBrief,
  });
}
