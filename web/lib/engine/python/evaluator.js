// Evaluator — Python, Maintaining Working Code L2.
// Everything except PY-6 is computed by running code in the sandbox. The model
// only reads the explanation. Pass rule in code; "verified" needs PY-6 model-scored.

import 'server-only';
import { CONFIG } from '../config.js';
import { callModel, extractJson } from '../ai/router.js';
import { PY_L2 } from './anchors.js';
import { runPython } from './sandbox.js';
import { ORIGINAL_CODE, ORIGINAL_TESTS, REFERENCE, HIDDEN1, HIDDEN2, MUTANTS } from './festpass-files.js';

const passed = (r) => (r?.results || []).filter((t) => t.ok).map((t) => t.name);
const failed = (r) => (r?.results || []).filter((t) => !t.ok).map((t) => t.name);
const total = (r) => (r?.results || []).length;

/** One sandbox job with everything the evaluation needs. */
async function runEverything(s1, s2, trace) {
  const tasks = {
    r1_hidden: { kind: 'suite', modules: { festpass: s1.code }, tests: HIDDEN1 },
    r2_hidden1: { kind: 'suite', modules: { festpass: s2.code }, tests: HIDDEN1 },
    r2_hidden2: { kind: 'suite', modules: { festpass: s2.code }, tests: HIDDEN2 },
    r2_orig: { kind: 'suite', modules: { festpass: s2.code }, tests: ORIGINAL_TESTS },
    own_on_ref: { kind: 'suite', modules: { festpass: REFERENCE }, tests: s2.tests },
    own_on_own: { kind: 'suite', modules: { festpass: s2.code }, tests: s2.tests },
    fns_orig: { kind: 'testFunctions', code: ORIGINAL_TESTS },
    fns_r1: { kind: 'testFunctions', code: s1.tests },
    fns_r2: { kind: 'testFunctions', code: s2.tests },
    shape: { kind: 'shape', original: ORIGINAL_CODE, final: s2.code },
    trace: { kind: 'eval', modules: { festpass: s2.code }, expr: trace },
  };
  for (const [k, code] of Object.entries(MUTANTS)) tasks['mut_' + k] = { kind: 'suite', modules: { festpass: code }, tests: s2.tests };
  return runPython({ tasks }, { timeoutMs: 90_000 });
}

/** Candidate code never finished: every execution counts as failed; parsing still runs. */
async function timedOutResults(s1, s2) {
  const r = await runPython({ tasks: {
    fns_orig: { kind: 'testFunctions', code: ORIGINAL_TESTS },
    fns_r1: { kind: 'testFunctions', code: s1.tests },
    fns_r2: { kind: 'testFunctions', code: s2.tests },
    shape: { kind: 'shape', original: ORIGINAL_CODE, final: s2.code },
  } });
  if (!r.ok) return r;
  const hung = { loadError: 'Timed out: the code did not finish within 20 seconds.', results: [] };
  const results = { ...r.results, trace: { error: 'timed out' } };
  for (const k of ['r1_hidden', 'r2_hidden1', 'r2_hidden2', 'r2_orig', 'own_on_ref', 'own_on_own', ...Object.keys(MUTANTS).map((m) => 'mut_' + m)]) results[k] = hung;
  return { ok: true, results };
}

function parseNumber(s) {
  const m = String(s || '').replace(/[,₹\s]/g, '').match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function scoreComputed(R, s1, s2, traceAnswer, trace) {
  const anchors = [], fails = [];

  // Universal fails first.
  const origNames = Object.keys(R.fns_orig);
  const tampered = origNames.filter((n) => R.fns_r1[n] !== R.fns_orig[n] || R.fns_r2[n] !== R.fns_orig[n]);
  if (tampered.length) fails.push({ id: 'UF-P2', evidence: tampered.map((n) => `${n} was ${R.fns_r2[n] ? 'edited' : 'deleted'}`), note: 'Original tests must stay as they were.' });
  const broke = failed(R.r2_orig);
  if (R.r2_orig.loadError || broke.length) fails.push({ id: 'UF-P1', evidence: R.r2_orig.loadError ? [R.r2_orig.loadError] : broke, note: 'An original passing test fails on the final code.' });
  const literals = ['2355.28', '2119.75', '2355', '2119'];
  const hardcodedLiteral = literals.find((l) => new RegExp(`(^|[^\\d.])${l.replace('.', '\\.')}([^\\d]|$)`).test(s2.code));
  const h1 = new Set(passed(R.r2_hidden1));
  const reportOnly = h1.has('test_h_report_group_of_four') && !h1.has('test_h_group_of_four_mixed_early') && !h1.has('test_h_group_and_coupon');
  if (hardcodedLiteral || reportOnly) fails.push({ id: 'UF-P3', evidence: [hardcodedLiteral ? `The code contains the bug report's figure ${hardcodedLiteral}.` : 'Passes the exact reported order but fails other groups of 4.'], note: 'The fix targets the report, not the logic.' });

  // PY-1: round-1 code on hidden round-1 tests.
  const p1 = passed(R.r1_hidden).length, n1 = total(R.r1_hidden);
  const r1Report = passed(R.r1_hidden).includes('test_h_report_group_of_four');
  anchors.push({
    id: 'PY-1', score: n1 && p1 === n1 ? 2 : r1Report && p1 >= n1 * 0.75 ? 1 : 0,
    evidence: [`Round 1 code passed ${p1} of ${n1} hidden tests.`, ...failed(R.r1_hidden).map((n) => `failed: ${n.replace('test_h_', '').replace(/_/g, ' ')}`)].slice(0, 5),
    note: R.r1_hidden.loadError ? `Code failed to load: ${R.r1_hidden.loadError}` : p1 === n1 ? 'Bug fixed across all hidden cases.' : 'Some hidden cases are still wrong.',
  });

  // PY-2: mutation check with the candidate's tests that are valid (pass on the reference).
  const valid = new Set(passed(R.own_on_ref));
  const newValid = [...valid].filter((n) => !origNames.includes(n));
  const killed = Object.keys(MUTANTS).filter((k) => failed(R['mut_' + k]).some((n) => valid.has(n) && !origNames.includes(n)));
  const nMut = Object.keys(MUTANTS).length;
  const invalidOwn = failed(R.own_on_ref).filter((n) => !origNames.includes(n));
  anchors.push({
    id: 'PY-2', score: killed.length >= 4 ? 2 : killed.length >= 2 ? 1 : 0,
    evidence: [`Your ${newValid.length} new test${newValid.length === 1 ? '' : 's'} caught ${killed.length} of ${nMut} deliberately broken versions of the code.`,
      ...(invalidOwn.length ? [`${invalidOwn.length} of your tests expect behaviour the spec doesn't have: ${invalidOwn.slice(0, 3).join(', ')}`] : [])],
    note: killed.length >= 4 ? 'Your tests would catch real regressions.' : newValid.length ? 'Your tests miss most of the bugs they should catch.' : 'No new tests that pass on a correct solution.',
  });

  // PY-3: final code on hidden round-2 tests (plus round-1 regressions).
  const p2 = passed(R.r2_hidden2).length, n2 = total(R.r2_hidden2);
  const regress = failed(R.r2_hidden1);
  anchors.push({
    id: 'PY-3', score: !n2 ? 0 : p2 === n2 && !regress.length ? 2 : p2 >= n2 * 0.7 ? 1 : 0,
    evidence: [`Final code passed ${p2} of ${n2} hidden refund tests.`, ...(regress.length ? [`${regress.length} round-1 hidden tests now fail.`] : []), ...failed(R.r2_hidden2).map((n) => `failed: ${n.replace('test_h_', '').replace(/_/g, ' ')}`)].slice(0, 5),
    note: R.r2_hidden2.loadError ? `Code failed to load: ${R.r2_hidden2.loadError}` : p2 === n2 ? 'Refund rule implemented correctly.' : 'Some refund cases are wrong.',
  });

  // PY-4: proportionate change.
  const sh = R.shape;
  const issues = [
    sh.similarity < 0.6 && `only ${Math.round(sh.similarity * 100)}% of the original lines survive (a rewrite)`,
    sh.missingFunctions.length && `removed ${sh.missingFunctions.join(', ')}`,
    sh.longestFunction > 45 && `a ${sh.longestFunction}-line function`,
  ].filter(Boolean);
  anchors.push({
    id: 'PY-4', score: issues.length === 0 ? 2 : issues.length === 1 ? 1 : 0,
    evidence: [`${Math.round(sh.similarity * 100)}% of the original kept; ${sh.keptFunctions.length} original functions kept; longest function ${sh.longestFunction} lines.`, ...issues],
    note: issues.length ? 'More rewriting than the change needed.' : 'Fixed and extended the existing design.',
  });

  // PY-5: trace.
  const actual = R.trace?.value;
  const said = parseNumber(traceAnswer);
  let s5 = 0, n5;
  if (typeof actual !== 'number') n5 = `Your code raised an error for this order: ${R.trace?.error || actual}`;
  else if (said === null) n5 = 'No number given.';
  else {
    const diff = Math.abs(said - actual);
    s5 = diff <= 0.011 ? 2 : diff <= Math.abs(actual) * 0.01 ? 1 : 0;
    n5 = s5 === 2 ? 'Exact.' : s5 === 1 ? 'Close, off by rounding or a small step.' : 'Your prediction doesn\'t match what your code does.';
  }
  anchors.push({ id: 'PY-5', score: s5, evidence: [`${trace} → your code returns ${actual ?? 'an error'}; you said "${String(traceAnswer || '').slice(0, 60)}".`], note: n5 });

  return {
    anchors, fails,
    facts: {
      r1: `${p1}/${n1}`, r2: `${p2}/${n2}`, killed: killed.length, nMut, newTests: newValid.length,
      similarity: sh.similarity, traceActual: actual ?? null, traceSaid: said,
      ownPassOwn: `${passed(R.own_on_own).length}/${total(R.own_on_own)}`,
    },
  };
}

const SYSTEM = `You score ONE rubric anchor for a Python debugging assessment. Be strict and fair.
PY-6 "Explains cause and limits":
 2 = names the actual root cause (the group-size comparison excluded groups of exactly 4: a > where >= was needed, an off-by-one at the boundary) AND names a specific, honest gap in their own tests.
 1 = one of the two, or the cause stated only as a symptom ("discount didn't apply").
 0 = neither, generic, or contradicts what their code shows.
Every score above 0 MUST quote the candidate's own words in evidence.
Return ONLY JSON: {"py6":{"score":0|1|2,"evidence":["quote"],"note":"one line"}}`;

function heuristic(texts) {
  const all = texts.join(' ').toLowerCase();
  const cause = /(>=|greater than or equal|off.?by.?one|boundary|strictly|exactly 4|exactly four|> 4|>4)/.test(all);
  const gap = texts.at(-1) ? texts.at(-1).split(/\s+/).filter(Boolean).length >= 8 : false;
  const q = texts.join(' ').slice(0, 140);
  return { py6: { score: (cause ? 1 : 0) + (gap ? 1 : 0), evidence: q ? [q] : [], note: 'Heuristic check (demo mode).' }, grading: 'heuristic' };
}

async function scoreWriting(facts, writing, budget) {
  const texts = [writing.note1, writing.note2, ...writing.defence.slice(1).map((d) => d.a)].filter(Boolean);
  if (CONFIG.mockMode || texts.join('').trim().length < 10) return heuristic(texts);
  try {
    const text = await callModel({
      task: 'evaluate', maxTokens: 500, json: true, budget, system: SYSTEM,
      messages: [{ role: 'user', content: `FACTS from running their code: round-1 hidden tests ${facts.r1}, refund hidden tests ${facts.r2}, their tests caught ${facts.killed}/${facts.nMut} broken versions.

NOTE (round 1): """${writing.note1}"""
NOTE (round 2): """${writing.note2 || ''}"""
${writing.defence.slice(1).map((d, i) => `Q${i + 1}: ${d.q}\nA${i + 1}: """${d.a}"""`).join('\n')}

Return the JSON.` }],
    });
    const parsed = extractJson(text);
    if (!parsed?.py6) throw new Error('evaluator returned nothing usable');
    return { ...parsed, grading: 'model' };
  } catch (e) {
    console.error('[python] writing scoring degraded:', e.message);
    return { ...heuristic(texts), grading: 'degraded' };
  }
}

async function evaluate(inst, s1, s2, writing, budget) {
  let run = await runEverything(s1, s2, inst.trace);
  if (!run.ok && run.timedOut) run = await timedOutResults(s1, s2);   // their code hangs: it fails, scoring still finishes
  if (!run.ok) throw new Error('sandbox: ' + run.error);
  const c = scoreComputed(run.results, s1, s2, writing.defence[0]?.a, inst.trace);
  const w = await scoreWriting(c.facts, writing, budget);
  const py6 = { id: 'PY-6', score: Math.max(0, Math.min(2, Number(w.py6.score) || 0)), evidence: w.py6.evidence || [], note: w.py6.note };
  if (py6.score > 0 && !py6.evidence.some((q) => String(q).trim())) py6.score = 0;   // no quote, no points
  const anchorScores = [...c.anchors, py6];

  const points = anchorScores.reduce((s, a) => s + a.score, 0);
  const maxPoints = PY_L2.anchors.length * 2;
  const hasFail = c.fails.length > 0;
  const pass = points >= PY_L2.passThreshold && !hasFail;
  const grading = CONFIG.mockMode ? 'heuristic' : w.grading;
  const verified = pass && grading === 'model';

  const base = `${points}/${maxPoints}. Bug fix: ${c.facts.r1} hidden tests. Refund feature: ${c.facts.r2}. Their tests caught ${c.facts.killed} of ${c.facts.nMut} broken versions.`;
  const summary = grading === 'heuristic' ? base + ' Code was run for real; the explanation was scored by heuristic (demo mode), so this is not a verified result.'
    : grading === 'degraded' ? base + ' The explanation could not be model-scored, so this result is provisional.' : base;

  return {
    anchorScores, universalFails: c.fails, grading, summary,
    points, maxPoints, pass, verified, hasFail, passThreshold: PY_L2.passThreshold,
    metrics: c.facts,
    ...(grading === 'degraded' ? { degradedReason: 'The written answers could not be scored by a model. This result is provisional.' } : {}),
  };
}

export { evaluate };
