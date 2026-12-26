import { CONFIG } from "@/lib/engine/config.js";
import { getStore } from "@/lib/engine/store";
import * as sessions from "@/lib/engine/sessions.js";
import * as skills from "@/lib/engine/skills.js";
import * as brief from "@/lib/engine/data/brief.js";
import { currentUserId, fail, json } from "@/lib/engine/api";

const SKILL_ID = "excel-data";

export async function POST() {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Sign in to start an assessment.");
  const v = skills.bySkillId(SKILL_ID)!.verification!;
  const store = getStore();
  const attempt = await store.attempts.create({ userId, skillId: SKILL_ID, competencyId: v.competencyId, level: v.level });

  // A fresh dataset per attempt; the recipe (which outlet is weakest, where the traps sit) stays here.
  const inst = brief.instanceForSession(attempt.id);
  const session = sessions.create({
    attemptId: attempt.id, userId, skillId: SKILL_ID, hidden: inst,
    extra: { phase: "round1", s1: null, s2: null, questions: null },
  } as Parameters<typeof sessions.create>[0]);
  await store.attempts.patch(attempt.id, { brief_id: inst.id });

  return json(200, { sessionId: session.id, mockMode: CONFIG.mockMode, brief: brief.publicBrief(inst) });
}
