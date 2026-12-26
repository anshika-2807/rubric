// Round 1 or round 2 upload: the workbook + the figures + a note to the manager.
import * as brief from "@/lib/engine/data/brief.js";
import { readWorkbook, locate, MAX_BYTES } from "@/lib/engine/data/workbook.js";
import { liveQuestions } from "@/lib/engine/data/defence.js";
import { createLive } from "@/lib/engine/live.js";
import { currentUserId, fail, json, ownSession } from "@/lib/engine/api";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  let form: FormData;
  try { form = await req.formData(); } catch { return fail(400, "Upload could not be read."); }

  const session = ownSession(form.get("sessionId"), userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "round1" && session.phase !== "round2") return fail(409, "Uploads are closed for this session.");
  const inst = session.hidden;

  // Figures: one number per outlet, keyed by the outlet names we issued — nothing else accepted.
  const reported: Record<string, number> = {};
  for (const o of inst.outlets) {
    const raw = String(form.get(`fig_${o.name}`) ?? "").replace(/[,₹\s]/g, "");
    const n = Number(raw);
    if (raw === "" || !isFinite(n)) return fail(400, `Enter a number for ${o.name}.`);
    reported[o.name] = n;
  }
  const choice = String(form.get("choice") ?? "");
  if (!inst.outlets.some((o: { name: string }) => o.name === choice)) return fail(400, "Pick the outlet you recommend closing.");
  const memo = String(form.get("memo") ?? "").trim().slice(0, 1500);
  if (memo.length < 20) return fail(400, "Write a few lines to the manager.");

  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, "Attach your workbook (.xlsx).");
  if (file.size > MAX_BYTES) return fail(400, "The file is over 5 MB.");
  const parsed = await readWorkbook(Buffer.from(await file.arrayBuffer()));
  if (!parsed.ok) return fail(400, parsed.error);

  const sub = { reported, choice, memo, workbook: parsed.summary, located: locate(parsed.numbers, reported), fileName: file.name.slice(0, 120) };

  if (session.phase === "round1") {
    session.s1 = sub;
    session.phase = "round2";
    return json(200, { phase: "round2", change: brief.publicChange(inst) });
  }
  session.s2 = sub;
  session.live = createLive(await liveQuestions(inst, session.s1, sub, session.budget));
  session.phase = "defence";
  return json(200, { phase: "defence", liveTotal: session.live.questions.length });
}
