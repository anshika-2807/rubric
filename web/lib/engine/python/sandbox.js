// Run Python jobs in an isolated child process (see runner.mjs for the layers).
//
// Loading Pyodide costs ~2 CPU-seconds, which is ~20 s on a small server. So we
// keep ONE worker loaded and waiting. A job takes it instantly; the worker is
// killed after its single job (no shared interpreter between candidates) and a
// fresh one starts loading in the background. Jobs run one at a time (memory).

import 'server-only';
import { spawn } from 'node:child_process';
import path from 'node:path';

const RUNNER = path.join(process.cwd(), 'lib/engine/python/runner.mjs');
// The runner is a separate process, so pyodide is never bundled by Next; it is
// loaded from node_modules next to the app (cwd is the web/ folder in dev and on Render).
const pyodideDir = () => path.join(process.cwd(), 'node_modules', 'pyodide');
const LOAD_TIMEOUT_MS = 180_000;

function startWorker() {
  const dir = pyodideDir();
  const child = spawn(process.execPath, [
    '--permission', `--allow-fs-read=${dir}`, `--allow-fs-read=${RUNNER}`,
    '--max-old-space-size=256', RUNNER,
  ], { env: {}, cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] });   // env: {} — no secrets in the child

  let buf = '';
  const w = { child, out: '', dead: false };
  w.ready = new Promise((resolve) => {
    const t = setTimeout(() => { child.kill('SIGKILL'); resolve(false); }, LOAD_TIMEOUT_MS);
    child.stdout.on('data', (d) => {
      if (w.isReady) { w.out += d; if (w.out.length > 2_000_000) child.kill('SIGKILL'); return; }
      buf += d;
      const i = buf.indexOf('READY\n');
      if (i >= 0) { w.isReady = true; w.out = buf.slice(i + 6); clearTimeout(t); resolve(true); }
      else if (buf.length > 100_000) { child.kill('SIGKILL'); }
    });
    child.on('close', () => { w.dead = true; clearTimeout(t); resolve(!!w.isReady); });
    child.on('error', () => { w.dead = true; clearTimeout(t); resolve(false); });
  });
  w.closed = new Promise((r) => child.on('close', r));
  child.stderr.on('data', () => {});
  return w;
}

let spare = null;
const takeWorker = () => { const w = spare && !spare.dead ? spare : startWorker(); spare = null; return w; };
function refill() { if (!spare || spare.dead) spare = startWorker(); }

let queue = Promise.resolve();

/**
 * @param {{tasks: Record<string, object>}} job
 * @param {{timeoutMs?: number}} [opts]  time for the job itself, after the worker is loaded
 */
function runPython(job, { timeoutMs = 20_000 } = {}) {
  const run = async () => {
    const w = takeWorker();
    try {
      if (!(await w.ready)) return { ok: false, error: 'The Python sandbox failed to start. Try again.' };
      return await new Promise((resolve) => {
        const timer = setTimeout(() => { w.child.kill('SIGKILL'); resolve({ ok: false, timedOut: true, error: `Your code took longer than ${Math.round(timeoutMs / 1000)} seconds (infinite loop?).` }); }, timeoutMs);
        w.closed.then(() => { clearTimeout(timer); try { resolve(JSON.parse(w.out)); } catch { resolve({ ok: false, error: 'sandbox returned no result' }); } });
        w.child.stdin.end(JSON.stringify(job));
      });
    } finally {
      if (!w.dead) w.child.kill('SIGKILL');
      await w.closed.catch(() => {});
      refill();
    }
  };
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p;
}

/** Start loading the first worker early (called at server start). */
function warmPython() { refill(); }

export { runPython, warmPython };
