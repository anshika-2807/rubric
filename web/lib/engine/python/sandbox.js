// Run Python jobs in an isolated child process (see runner.mjs for the layers).
// One job at a time: Pyodide needs ~150 MB and the free server has 512 MB.

import 'server-only';
import { spawn } from 'node:child_process';
import path from 'node:path';

const RUNNER = path.join(process.cwd(), 'lib/engine/python/runner.mjs');
const TIMEOUT_MS = 20_000;

// The runner is a separate process, so pyodide is never bundled by Next; it is
// loaded from node_modules next to the app (cwd is the web/ folder in dev and on Render).
const pyodideDir = () => path.join(process.cwd(), 'node_modules', 'pyodide');

let queue = Promise.resolve();

/**
 * @param {{tasks: Record<string, object>}} job
 * @returns {Promise<{ok:boolean, results?:object, error?:string, timedOut?:boolean}>}
 */
function runPython(job) {
  const run = () => new Promise((resolve) => {
    const dir = pyodideDir();
    const child = spawn(process.execPath, [
      '--permission', `--allow-fs-read=${dir}`, `--allow-fs-read=${RUNNER}`,
      '--max-old-space-size=256', RUNNER,
    ], { env: {}, cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] });   // env: {} — no secrets in the child

    let stdout = '', done = false;
    const finish = (r) => { if (!done) { done = true; clearTimeout(timer); resolve(r); } };
    const timer = setTimeout(() => { child.kill('SIGKILL'); finish({ ok: false, timedOut: true, error: 'Your code took longer than 20 seconds (infinite loop?).' }); }, TIMEOUT_MS);

    child.stdout.on('data', (d) => { stdout += d; if (stdout.length > 2_000_000) child.kill('SIGKILL'); });
    child.stderr.on('data', () => {});
    child.on('error', (e) => finish({ ok: false, error: 'sandbox error: ' + e.message }));
    child.on('close', () => {
      try { finish(JSON.parse(stdout)); } catch { finish({ ok: false, error: 'sandbox returned no result' }); }
    });
    child.stdin.end(JSON.stringify(job));
  });
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p;
}

export { runPython };
