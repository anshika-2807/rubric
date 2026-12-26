// Evaluator — Python, Maintaining Working Code L2.
// Everything except PY-6 is computed by running code in the sandbox. The model
// only reads the explanation. Pass rule in code; "verified" needs PY-6 model-scored.

import 'server-only';
import { CONFIG } from '../config.js';
import { callModel, extractJson } from '../ai/router.js';
import { PY_L2 } from './anchors.js';
import { runPython } from './sandbox.js';
import { answerFor, integrity, parseNumber } from '../live.js';
import { ORIGINAL_CODE, ORIGINAL_TESTS, REFERENCE, HIDDEN1, HIDDEN2, MUTANTS } from './festpass-files.js';

const passed = (r) => (r?.results || []).filter((t) => t.ok).map((t) => t.name);
const failed = (r) => (r?.results || []).filter((t) => !t.ok).map((t) => t.name);
const total = (r) => (r?.results || []).length;

/** One sandbox job with everything the evaluation needs. */
async function runEverything(s1, s2, traces) {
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
    trace1: { kind: 'eval', modules: { festpass: s2.code }, expr: traces[0] },
    trace2: { kind: 'eval', modules: { festpass: s2.code }, expr: traces[1] },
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
  const results = { ...r.results, trace1: { error: 'timed out' }, trace2: { error: 'timed out' } };
  for (const k of ['r1_hidden', 'r2_hidden1', 'r2_hidden2', 'r2_orig', 'own_on_ref', 'own_on_own', ...Object.keys(MUTANTS).map((m) => 'mut_' + m)]) results[k] = hung;
  return { ok: true, results };
}

function scoreComputed(R, s1, s2, traceQs, traceAnswers) {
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

  // PY-5: live trace — two orders, predicted without running, checked against THEIR code.
  const traced = traceQs.map((q, i) => {
    const actual = R['trace' + (i + 1)]?.value;
    const said = parseNumber(traceAnswers[i]);
    const ok = typeof actual === 'number' && said !== null && Math.abs(said - actual) <= 0.011;
    return { expr: q.expr, actual: typeof actual === 'number' ? actual : null, said, ok, raw: String(traceAnswers[i] || '') };
  });
  const nOk = traced.filter((t) => t.ok).length;
  anchors.push({ id: 'PY-5', score: nOk,
    evidence: traced.map((t) => `${t.expr} → your code returns ${t.actual ?? 'an error'}; you said "${t.raw.slice(0, 40) || '(no answer in time)'}"`),
    note: nOk === 2 ? 'Both predictions exact.' : nOk === 1 ? 'One prediction exact.' : 'Predictions did not match what your code does.' });

  return {
    anchors, fails,
    facts: {
      r1: `${p1}/${n1}`, r2: `${p2}/${n2}`, killed: killed.length, nMut, newTests: newValid.length,
      similarity: sh.similarity, traces: traced.map(({ expr, actual, said, ok }) => ({ expr, actual, said, ok })),
      ownPassOwn: `${passed(R.own_on_own).length}/${total(R.own_on_own)}`,
    },
  };
}

const SYSTEM = `You score ONE rubric anchor for a Python debugging assessment. Be strict and fair.
PY-6 "Explains their own code" (answers were typed live, under a timer, without the code visible):
 2 = the change for "groups of 5+" is specific and correct FOR THEIR CODE (e.g. GROUP_MIN = 5, and which of their tests would break), AND the explanation of their named test matches what that test actually checks.
 1 = one of the two is specific and correct, or both are roughly right but vague.
 0 = neither, generic, or contradicts their code/tests.
Every score above 0 MUST quote the candidate's own words in evidence.
Return ONLY JSON: {"py6":{"score":0|1|2,"evidence":["quote"],"note":"one line"}}`;

function heuristic(texts) {
  const all = texts.join(' ').toLowerCase();
  const cause = /(group_min|= ?5|>= ?5|five)/.test(all);
  const gap = texts.at(-1) ? texts.at(-1).split(/\s+/).filter(Boolean).length >= 8 : false;
  const q = texts.join(' ').slice(0, 140);
  return { py6: { score: (cause ? 1 : 0) + (gap ? 1 : 0), evidence: q ? [q] : [], note: 'Heuristic check (demo mode).' }, grading: 'heuristic' };
}

async function scoreWriting(facts, writing, budget) {
  const texts = [writing.l3, writing.l4].filter(Boolean);
  if (CONFIG.mockMode || texts.join('').trim().length < 10) return heuristic(texts);
  try {
    const text = await callModel({
      task: 'evaluate', maxTokens: 500, json: true, budget, system: SYSTEM,
      messages: [{ role: 'user', content: `FACTS from running their code: round-1 hidden tests ${facts.r1}, refund hidden tests ${facts.r2}, their tests caught ${facts.killed}/${facts.nMut} broken versions.

THEIR FINAL CODE:
"""${writing.code.slice(0, 6000)}"""
THE TEST THEY WERE ASKED ABOUT (${writing.testName || 'none'}):
"""${writing.testSource || '(they added no tests)'}"""

Q1: ${writing.q3}
A1 (typed live): """${writing.l3 || '(no answer in time)'}"""
Q2: ${writing.q4}
A2 (typed live): """${writing.l4 || '(no answer in time)'}"""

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

function testSource(code, name) {
  if (!name) return '';
  const m = code.match(new RegExp(`^def ${name}\\b[\\s\\S]*?(?=^def |(?![\\s\\S]))`, 'm'));
  return m ? m[0].slice(0, 1500) : '';
}

async function evaluate(inst, s1, s2, live, budget) {
  const qs = live.questions;
  const traceQs = qs.filter((q) => q.kind === 'number');
  const q3 = qs.find((q) => q.id === 'L3'), q4 = qs.find((q) => q.id === 'L4');
  let run = await runEverything(s1, s2, traceQs.map((q) => q.expr));
  if (!run.ok && run.timedOut) run = await timedOutResults(s1, s2);   // their code hangs: it fails, scoring still finishes
  if (!run.ok) throw new Error('sandbox: ' + run.error);
  const c = scoreComputed(run.results, s1, s2, traceQs, traceQs.map((q) => answerFor(live, q.id)));
  const writing = { code: s2.code, q3: q3.prompt, q4: q4.prompt, l3: answerFor(live, 'L3'), l4: answerFor(live, 'L4'),
    testName: q4.testName, testSource: testSource(s2.tests, q4.testName) };
  const w = await scoreWriting(c.facts, writing, budget);
  const live_ = integrity(live);
  const py6 = { id: 'PY-6', score: Math.max(0, Math.min(2, Number(w.py6.score) || 0)), evidence: w.py6.evidence || [], note: w.py6.note };
  if (py6.score > 0 && !py6.evidence.some((q) => String(q).trim())) py6.score = 0;   // no quote, no points
  const anchorScores = [...c.anchors, py6];

  const points = anchorScores.reduce((s, a) => s + a.score, 0);
  const maxPoints = PY_L2.anchors.length * 2;
  const hasFail = c.fails.length > 0;
  const pass = points >= PY_L2.passThreshold && !hasFail;
  const grading = CONFIG.mockMode ? 'heuristic' : w.grading;
  const verified = pass && grading === 'model' && live_.ok;

  const base = `${points}/${maxPoints}. Bug fix: ${c.facts.r1} hidden tests. Refund feature: ${c.facts.r2}. Their tests caught ${c.facts.killed} of ${c.facts.nMut} broken versions.`;
  const summary = grading === 'heuristic' ? base + ' Code was run for real; the explanation was scored by heuristic (demo mode), so this is not a verified result.'
    : grading === 'degraded' ? base + ' The explanation could not be model-scored, so this result is provisional.'
    : pass && !live_.ok ? base + ` Not confirmed: the live defence raised ${live_.flags.length} integrity flags.` : base;

  return {
    anchorScores, universalFails: c.fails, grading, summary, integrity: live_,
    points, maxPoints, pass, verified, hasFail, passThreshold: PY_L2.passThreshold,
    metrics: c.facts,
    ...(grading === 'degraded' ? { degradedReason: 'The written answers could not be scored by a model. This result is provisional.' } : {}),
  };
}

export { evaluate };
