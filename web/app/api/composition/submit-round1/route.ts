import * as brief from "@/lib/engine/composition/brief.js";
import { sanitiseLayout } from "@/lib/engine/composition/geometry.js";
import { currentUserId, fail, json, ownSession, readJson } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "round1") return fail(409, "Round 1 has already been submitted.");

  const instance = session.hidden;
  const layout = sanitiseLayout(body.layout, instance.elements, instance.canvas) as Record<string, unknown>;
  const essentials = instance.elements.filter((e: any) => e.essential && e.id !== "sponsor");
  const missing = essentials.filter((e: any) => !layout[e.id]).length;
  if (missing) return fail(400, `Place all ${essentials.length} essential elements before submitting. ${missing} still off the canvas.`);

  session.round1 = layout;
  session.phase = "round2";

  // NOW the change is revealed.
  return json(200, {
    change: brief.publicChange(instance.change),
    newElements: brief.publicElements(instance.elements)
      .filter((e: any) => (instance.change.requiredElements || []).includes(e.id)),
  });
}
