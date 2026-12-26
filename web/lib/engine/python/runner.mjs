// Python sandbox runner. Runs as its OWN Node process, started by sandbox.js with:
//   node --permission --allow-fs-read=<pyodide dir>,<this file>   (no write, no child processes, no workers)
//   an EMPTY environment (no API keys, no database keys exist in this process)
//   a memory cap and a hard kill timer in the parent.
// Inside, Python runs in Pyodide (CPython compiled to WebAssembly), and the
// bridge back into JavaScript ('js', 'pyodide' modules) is removed before any
// candidate code runs. Reads one JSON job on stdin, writes one JSON result.

import fs from 'node:fs';
// Permission mode blocks process.binding; Pyodide only reads file-flag constants from it.
process.binding = (name) => { if (name === 'constants') return { fs: fs.constants }; throw new Error('blocked'); };

const { loadPyodide } = await import('pyodide');

const out = (o) => process.stdout.write(JSON.stringify(o));
let py;
try {
  py = await loadPyodide({ stdout: () => {}, stderr: () => {}, env: {} });
} catch (e) { out({ ok: false, error: 'sandbox failed to start: ' + e.message }); process.exit(0); }

// Pyodide is loaded; now strip what candidate code could reach if it ever got back into JS.
delete globalThis.fetch; delete globalThis.WebSocket; delete globalThis.XMLHttpRequest;
for (const k of ['binding', '_linkedBinding', 'dlopen', 'kill', 'chdir']) { try { process[k] = undefined; } catch {} }

const HARNESS = String.raw`
import sys, types, ast, difflib, json, builtins

# ── seal the JS bridge ─────────────────────────────────────────────────────
for _m in [m for m in list(sys.modules) if m == 'js' or m.startswith('js.') or 'pyodide' in m or m == 'micropip']:
    del sys.modules[_m]
_BLOCK = ('js', 'pyodide', 'pyodide_js', '_pyodide', '_pyodide_core', 'micropip', 'ctypes', '_ctypes', 'socket', 'subprocess', 'importlib', 'gc', 'inspect')
_real_import = builtins.__import__
def _guarded(name, *a, **k):
    if name.split('.')[0] in _BLOCK or 'pyodide' in name:
        raise ImportError(f"module '{name}' is not available in this assessment")
    return _real_import(name, *a, **k)
builtins.__import__ = _guarded

def load_module(name, code):
    mod = types.ModuleType(name)
    mod.__dict__['__builtins__'] = builtins
    sys.modules[name] = mod
    exec(compile(code, name + '.py', 'exec'), mod.__dict__)
    return mod

def run_suite(modules, test_code, only=None):
    """modules: {name: code}; test_code: source with def test_*(): functions."""
    for n in list(sys.modules):
        if n in modules or n.startswith('test_'):
            del sys.modules[n]
    results = []
    try:
        for n, c in modules.items():
            load_module(n, c)
    except BaseException as e:
        return {'loadError': f'{type(e).__name__}: {e}'[:300], 'results': []}
    try:
        tmod = load_module('test_suite', test_code)
    except BaseException as e:
        return {'loadError': f'tests: {type(e).__name__}: {e}'[:300], 'results': []}
    names = [k for k, v in tmod.__dict__.items() if k.startswith('test') and callable(v)]
    for k in names:
        if only and k not in only: continue
        try:
            tmod.__dict__[k]()
            results.append({'name': k, 'ok': True})
        except AssertionError as e:
            results.append({'name': k, 'ok': False, 'error': ('AssertionError: ' + str(e))[:240]})
        except BaseException as e:
            results.append({'name': k, 'ok': False, 'error': f'{type(e).__name__}: {e}'[:240]})
    return {'results': results}

def evaluate(modules, expr):
    for n in list(sys.modules):
        if n in modules: del sys.modules[n]
    try:
        for n, c in modules.items(): load_module(n, c)
        ns = {'__builtins__': builtins}
        exec('from festpass import *', ns)
        v = eval(expr, ns)
        return {'value': v if isinstance(v, (int, float)) else repr(v)[:200]}
    except BaseException as e:
        return {'error': f'{type(e).__name__}: {e}'[:240]}

def test_functions(code):
    """name -> normalised AST dump, for spotting edited or deleted tests."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return {}
    return {n.name: ast.dump(n) for n in tree.body if isinstance(n, ast.FunctionDef) and n.name.startswith('test')}

def shape(original, final):
    """How much of the original design survives."""
    def funcs(code):
        try: return {n.name: (n.end_lineno - n.lineno + 1) for n in ast.walk(ast.parse(code)) if isinstance(n, ast.FunctionDef)}
        except SyntaxError: return {}
    fo, ff = funcs(original), funcs(final)
    ratio = difflib.SequenceMatcher(None, original.splitlines(), final.splitlines()).ratio()
    return {'similarity': round(ratio, 3), 'keptFunctions': sorted(set(fo) & set(ff)), 'missingFunctions': sorted(set(fo) - set(ff)),
            'longestFunction': max(ff.values()) if ff else 0, 'lines': len(final.splitlines())}
`;

try { py.runPython(HARNESS); } catch (e) { out({ ok: false, error: 'harness failed: ' + e.message }); process.exit(0); }

// Warm and waiting: the parent keeps one of these ready so a job doesn't pay the load time.
process.stdout.write('READY\n');
let input = '';
for await (const chunk of process.stdin) input += chunk;
const job = JSON.parse(input);

try {
  py.globals.set('JOB', py.toPy(job));
  const res = py.runPython(`
import json
_out = {}
for _key, _task in dict(JOB['tasks']).items():
    _kind = _task['kind']
    if _kind == 'suite':
        _out[_key] = run_suite(dict(_task['modules']), _task['tests'], _task.get('only'))
    elif _kind == 'eval':
        _out[_key] = evaluate(dict(_task['modules']), _task['expr'])
    elif _kind == 'testFunctions':
        _out[_key] = test_functions(_task['code'])
    elif _kind == 'shape':
        _out[_key] = shape(_task['original'], _task['final'])
json.dumps(_out)
`);
  out({ ok: true, results: JSON.parse(res) });
} catch (e) {
  out({ ok: false, error: String(e.message || e).slice(-400) });
}
process.exit(0);
