import "server-only";
// Shared plumbing for the assessment API routes.
import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { getStore } from "./store";
import * as sessions from "./sessions.js";
import * as skills from "./skills.js";
import { hashEvidence } from "./evidence.js";

export const json = (status: number, body: unknown) => NextResponse.json(body, { status });
export const fail = (status: number, error: string) => json(status, { error });

/** Signed-in user id, or null. Assessments require an account so results land on a profile. */
export async function currentUserId() {
  const user = await getUser();
  return user?.id ?? null;
}

export async function readJson(req: Request): Promise<Record<string, any>> {
  try { return (await req.json()) ?? {}; } catch { return {}; }
}

/** The live session, only if this user owns it. A session id alone is never enough. */
export function ownSession(id: unknown, userId: string) {
  sessions.startSweeper();
  return typeof id === "string" ? sessions.get(id, userId) : null;
}

/**
 * Persist a finished evaluation. Same rules as V1:
 * verdict computed server-side, evidence hashed, and a credential written
 * ONLY for a model-graded pass. Then the session (and hidden brief) is dropped.
 */
export async function recordResult(session: any, skillId: string, report: any, artifacts: any, hashExtra: object) {
  const store = getStore();
  const skill = skills.bySkillId(skillId)!;
  const descriptor = skills.credentialDescriptor(skillId)!;

  const evidenceHash = hashEvidence({
    attemptId: session.attemptId,
    briefId: session.hidden.id,
    points: report.points,
    anchorScores: report.anchorScores,
    universalFails: report.universalFails,
    ...hashExtra,
  });

  await store.attempts.patch(session.attemptId, {
    status: "complete",
    pass: report.pass,
    verified: report.verified,
    grading: report.grading,
    points: report.points,
    max_points: report.maxPoints,
    pass_threshold: report.passThreshold,
    assurance_tier: descriptor.assurance.tier,
    report,
    artifacts,
    evidence_hash: evidenceHash,
    completed_at: new Date().toISOString(),
  });

  if (report.verified) {
    await store.verified.add({
      userId: session.userId,
      attemptId: session.attemptId,
      skillId,
      competencyId: skill.verification!.competencyId,
      level: skill.verification!.level,
      provenance: 3,
      contextTag: skill.verification!.contextTag,
      assuranceTier: descriptor.assurance.tier,
    });
  }

  sessions.drop(session.id);
  return json(200, { resultUrl: `/result/${session.attemptId}` });
}
