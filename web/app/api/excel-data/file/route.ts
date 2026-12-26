// The candidate's dataset, as CSV. Owner-only; part 2 unlocks only after round 1.
import * as brief from "@/lib/engine/data/brief.js";
import { currentUserId, fail, ownSession } from "@/lib/engine/api";

export async function GET(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Sign in again.");
  const url = new URL(req.url);
  const session = ownSession(url.searchParams.get("sessionId"), userId);
  if (!session) return fail(404, "That session is no longer open.");
  const part = url.searchParams.get("part") === "2" ? 2 : 1;
  if (part === 2 && session.phase === "round1") return fail(409, "Submit your first answer before the update.");

  const inst = session.hidden;
  const csv = brief.toCsv(part === 1 ? inst.round1 : inst.round2);
  const slug = inst.brand.toLowerCase().replace(/[^a-z]+/g, "-");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${slug}-sales-${part === 1 ? "8-weeks" : "update"}.csv"`,
      "cache-control": "no-store",
    },
  });
}
