// "Run tests": the candidate's own test file against their current code, in the sandbox.
import { runPython } from "@/lib/engine/python/sandbox.js";
import { readFiles } from "@/lib/engine/python/input";
import { currentUserId, fail, json, ownSession, readJson } from "@/lib/engine/api";

const MAX_RUNS = 120;

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail(401, "Your session has expired.");
  const body = await readJson(req);
  const session = ownSession(body.sessionId, userId);
  if (!session) return fail(404, "That session is no longer open.");
  if (session.phase !== "round1" && session.phase !== "round2") return fail(409, "Editing is closed for this session.");
  if (++session.runs > MAX_RUNS) return fail(429, "Run limit reached for this session.");
  const files = readFiles(body);
  if ("error" in files) return fail(400, files.error);

  const r: any = await runPython({ tasks: { mine: { kind: "suite", modules: { festpass: files.code }, tests: files.tests } } });
  if (!r.ok) return json(200, { error: r.error, results: [] });
  return json(200, { loadError: r.results.mine.loadError, results: r.results.mine.results });
}
