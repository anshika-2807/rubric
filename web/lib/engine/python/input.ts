// Shared request parsing for the Python routes.
export const MAX_FILE = 20_000;

export function readFiles(body: Record<string, unknown>): { code: string; tests: string } | { error: string } {
  const code = typeof body.code === "string" ? body.code : "";
  const tests = typeof body.tests === "string" ? body.tests : "";
  if (!code.trim()) return { error: "festpass.py is empty." };
  if (code.length > MAX_FILE || tests.length > MAX_FILE) return { error: "Each file must stay under 20,000 characters." };
  return { code, tests };
}
