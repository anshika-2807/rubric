// Evaluator — Excel & Data, Trustworthy Analysis L2.
//
// Same policy shape as the other skills: computed anchors are arithmetic, the
// model scores only the writing, the pass rule lives here in code, and a result
// is "verified" only if the model-scored stream actually ran.

import 'server-only';
import { CONFIG } from '../config.js';
import { callModel, extractJson } from '../ai/router.js';
import { DATA_L2 } from './anchors.js';
import { allVariants, isCorrect, DAYS_R1, DAYS_R2 } from './brief.js';
import { answerFor, integrity, parseNumber } from '../live.js';

const TOL = 0.02;   // reported figures within 2% of a variant count as that method

/** Which computation best explains the candidate's reported figures? */
function matchVariant(variants, reported) {
  let best = null;
  for (const v of variants) {
    const errs = Object.keys(v.values).map((k) => {
      const want = v.values[k], got = reported[k];
      return isFinite(got) && want ? Math.abs(got - want) / Math.abs(want) : Infinity;
    });
    const worst = Math.max(...errs);
    if (!best || worst < best.worst) best = { variant: v, worst };
  }
  return best && best.worst <= TOL ? best : { variant: null, worst: best ? best.worst : Infinity, nearest: best?.variant ?? null };
}

function trapsHandled(v) {
  if (!v) return null;
  return {
    duplicates: v.dedup,
    refunds: v.refunds === 'subtract',
    missingAndOpening: v.denom === 'tradingDays' || v.denom === 'distinctStrings',
    dateFormats: v.denom === 'tradingDays',
  };
}
const describe = (v) => v ? `${v.dedup ? 'duplicates removed' : 'duplicates kept'}, refunds ${v.refunds === 'subtract' ? 'subtracted' : v.refunds === 'add' ? 'added as sales' : 'ignored'}, ${{ total: 'totals', calendar: 'per calendar day', distinctStrings: 'per date-text (mixed formats double-counted)', tradingDays: 'per trading day' }[v.denom]}` : 'no recognisable method';

const lowestOf = (values) => Object.entries(values).sort((a, b) => a[1] - b[1])[0]?.[0];

function scoreComputed(inst, s1, s2) {
  const v1 = allVariants(inst.round1.rows, inst.outlets, DAYS_R1);
  const all = [...inst.round1.rows, ...inst.round2.rows];
  const v2 = allVariants(all, inst.outlets, DAYS_R1 + DAYS_R2);
  const correct1 = v1.find(isCorrect), correct2 = v2.find(isCorrect);
  const truth = lowestOf(correct1.values);

  const m1 = matchVariant(v1, s1.reported);
  const traps = trapsHandled(m1.variant);
  const nTraps = traps ? Object.values(traps).filter(Boolean).length : 0;

  // DA-1 inspects before concluding
  const da1 = {
    id: 'DA-1',
    score: nTraps === 4 ? 2 : nTraps >= 2 ? 1 : 0,
    evidence: [`Reported figures match: ${describe(m1.variant)}.`],
    note: traps ? `Handled ${nTraps} of 4 data problems.` : 'The reported figures match no recognisable method.',
  };

  // DA-2 right answer
  const rightOutlet = s1.choice === truth;
  const rightFigures = m1.variant && isCorrect(m1.variant);
  const da2 = {
    id: 'DA-2',
    score: rightOutlet && rightFigures ? 2 : rightOutlet ? 1 : 0,
    evidence: [`Recommended: ${s1.choice || '—'}. The data supports: ${truth}.`],
    note: rightOutlet ? (rightFigures ? 'Right outlet, right figures.' : 'Right outlet, but the figures are off.') : 'Recommended a different outlet than the data supports.',
  };

  // DA-3 traceable workbook (round 2 is the final artefact; fall back to round 1)
  const wb = s2?.workbook || s1.workbook;
  const loc = s2?.located || s1.located;
  const hits = Object.values(loc).filter(Boolean);
  const formulaHits = hits.filter((h) => h.formula && h.fLen <= 300);
  const da3 = {
    id: 'DA-3',
    score: formulaHits.length === 4 && wb.rawKept && wb.megaFormulas === 0 ? 2 : formulaHits.length >= 2 ? 1 : 0,
    evidence: Object.entries(loc).map(([o, h]) => h ? `${o}: ${h.sheet}!${h.ref} — ${h.formula ? `formula (${h.fLen} chars)` : 'typed-in value'}` : `${o}: not found in workbook`),
    note: `${formulaHits.length}/4 figures come from formulas · raw data ${wb.rawKept ? 'kept' : 'not kept'} · ${wb.megaFormulas} mega-formula(s).`,
  };

  // DA-4 clean update
  let da4, m2 = null;
  if (!s2) {
    da4 = { id: 'DA-4', score: 0, evidence: [], note: 'No updated submission.' };
  } else {
    m2 = matchVariant(v2, s2.reported);
    const sameMethod = m1.variant && m2.variant && m2.variant.dedup === m1.variant.dedup && m2.variant.refunds === m1.variant.refunds && m2.variant.denom === m1.variant.denom;
    const changed = Object.keys(s1.reported).some((k) => Math.abs((s2.reported[k] ?? 0) - s1.reported[k]) > 0.5);
    const correctNow = m2.variant && isCorrect(m2.variant);
    da4 = {
      id: 'DA-4',
      score: (sameMethod || correctNow) ? 2 : (m2.variant || changed) ? 1 : 0,
      evidence: [`Updated figures match: ${describe(m2.variant)}.`],
      note: (sameMethod || correctNow) ? 'Figures updated correctly with a consistent method.' : changed ? 'Figures changed, but not to what the method implies.' : 'Figures did not change.',
    };
  }

  // Computed universal fails
  const fails = [];
  if (hits.length === 0) fails.push({ id: 'UF-D1', evidence: ['None of the four reported figures appear in the uploaded workbook.'], note: 'Headline numbers cannot be traced.' });
  if (s2 && Object.keys(s1.reported).every((k) => Math.abs((s2.reported[k] ?? NaN) - s1.reported[k]) < 0.5)) {
    fails.push({ id: 'UF-D2', evidence: ['Round-2 figures are identical to round 1.'], note: 'The update was ignored.' });
  }

  return {
    anchors: [da1, da2, da3, da4], fails,
    facts: {
      truth, correct1: correct1.values, correct2: correct2.values,
      method1: describe(m1.variant), method2: m2 ? describe(m2.variant) : null,
      traps, choice1: s1.choice, choice2: s2?.choice ?? null,
      roles: Object.fromEntries(inst.outlets.map((o) => [o.name, o.role])),
    },
  };
}

// ── model-scored writing ─────────────────────────────────────────────────────
const SYSTEM = `You are the evaluator for a data-analysis assessment. Score ONLY the candidate's writing.
A manager asked which of four café outlets is weakest. The candidate submitted figures, a short note, an update after new data, and answers to two defence questions.
You receive GROUND TRUTH computed from their actual numbers (which cleaning steps their figures show). Use it to check honesty: claims the numbers contradict must be penalised.

Anchors (score 0 absent, 1 present, 2 present with distinction). Any score above 0 MUST quote the candidate's own words as evidence.
DA-5 Explicit cleaning decisions: states what was removed/adjusted and why, specifically enough to check or reverse; claims match the ground truth.
DA-6 Honest answer to the real question: answers which outlet directly, states confidence, names what the data cannot tell (e.g. missing days, a new outlet, refunds).
Universal fail UF-D3: asserts a cleaning step the ground truth shows was not done, or claims certainty the data plainly contradicts.

Return ONLY JSON:
{"da5":{"score":0|1|2,"evidence":["quote"],"note":"one line"},
 "da6":{"score":0|1|2,"evidence":["quote"],"note":"one line"},
 "uf_d3":{"triggered":bool,"evidence":["quote"],"note":"one line"}}`;

function heuristic(texts) {
  const all = texts.join(' ').toLowerCase();
  const words = all.split(/\s+/).filter(Boolean).length;
  const cleaning = ['duplicate', 'refund', 'missing', 'gap', 'opened', 'date', 'per day', 'daily'].filter((w) => all.includes(w)).length;
  const honest = /confiden|unsure|not sure|caveat|limit|can't tell|cannot tell|assum/.test(all);
  const q = texts.join(' ').slice(0, 140);
  return {
    da5: { score: cleaning >= 3 && words > 40 ? 2 : cleaning >= 1 ? 1 : 0, evidence: q ? [q] : [], note: 'Heuristic keyword check (demo mode).' },
    da6: { score: honest && words > 30 ? 2 : words > 15 ? 1 : 0, evidence: q ? [q] : [], note: 'Heuristic check (demo mode).' },
    uf_d3: { triggered: false },
    grading: 'heuristic',
  };
}

async function scoreWriting(facts, writing, budget) {
  const texts = [writing.memo1, writing.memo2, ...writing.defence.map((d) => d.a)].filter(Boolean);
  if (CONFIG.mockMode || texts.join('').trim().length < 10) return heuristic(texts);
  try {
    const text = await callModel({
      task: 'evaluate', maxTokens: 700, json: true, budget, system: SYSTEM,
      messages: [{
        role: 'user',
        content: `GROUND TRUTH from their numbers:
round 1 method: ${facts.method1}
round 2 method: ${facts.method2 || 'not submitted'}
outlet they recommended: ${facts.choice1} (after update: ${facts.choice2 || '—'})

NOTE TO MANAGER (round 1):
"""${writing.memo1}"""

NOTE AFTER UPDATE (round 2):
"""${writing.memo2 || ''}"""

DEFENCE:
${writing.defence.map((d, i) => `Q${i + 1}: ${d.q}\nA${i + 1}: """${d.a}"""`).join('\n')}

Return the JSON.`,
      }],
    });
    const parsed = extractJson(text);
    if (!parsed?.da5 || !parsed?.da6) throw new Error('evaluator returned nothing usable');
    return { ...parsed, grading: 'model' };
  } catch (e) {
    console.error('[data] writing scoring degraded:', e.message);
    return { ...heuristic(texts), grading: 'degraded' };
  }
}

/** Live fact checks: answers judged against THEIR method (a candidate who kept duplicates should say 0). */
function liveFacts(inst, live, method1) {
  const rows = inst.round1.rows;
  const dupTruth = method1?.dedup === false ? 0 : rows.filter((x) => x.dup).length;
  const q2 = live.questions.find((q) => q.id === 'X2');
  const daysTruth = new Set(rows.filter((x) => x.outlet === q2.outlet && !x.dup).map((x) => x.d)).size;
  const a1 = parseNumber(answerFor(live, 'X1')), a2 = parseNumber(answerFor(live, 'X2'));
  const ok1 = a1 !== null && Math.abs(a1 - dupTruth) <= 1, ok2 = a2 !== null && Math.abs(a2 - daysTruth) <= 1;
  return { checks: [
    { q: 'Duplicate rows removed', truth: dupTruth, said: a1, ok: ok1 },
    { q: `Days with sales (${q2.outlet})`, truth: daysTruth, said: a2, ok: ok2 },
  ], bothWrong: !ok1 && !ok2 };
}

async function evaluate(inst, s1, s2, writing, budget, live) {
  const c = scoreComputed(inst, s1, s2);
  const w = await scoreWriting(c.facts, writing, budget);
  const clamp = (x) => Math.max(0, Math.min(2, Number(x) || 0));
  const anchorScores = [
    ...c.anchors,
    { id: 'DA-5', score: clamp(w.da5.score), evidence: w.da5.evidence || [], note: w.da5.note },
    { id: 'DA-6', score: clamp(w.da6.score), evidence: w.da6.evidence || [], note: w.da6.note },
  ];
  // No quote, no points — enforced in code, not trusted to the model.
  for (const a of anchorScores.slice(4)) if (a.score > 0 && !(a.evidence || []).some((q) => String(q).trim())) a.score = 0;

  const universalFails = [...c.fails];
  if (w.uf_d3?.triggered) universalFails.push({ id: 'UF-D3', evidence: w.uf_d3.evidence || [], note: w.uf_d3.note });
  const m1 = matchVariant(allVariants(inst.round1.rows, inst.outlets, DAYS_R1), s1.reported).variant;
  const facts = liveFacts(inst, live, m1);
  if (facts.bothWrong) universalFails.push({ id: 'UF-D4', evidence: facts.checks.map((f) => `${f.q}: said ${f.said ?? '—'}, actual ${f.truth}`), note: 'Could not state basic facts about their own analysis in the live defence.' });
  const live_ = integrity(live);

  const points = anchorScores.reduce((s, a) => s + a.score, 0);
  const maxPoints = DATA_L2.anchors.length * 2;
  const hasFail = universalFails.length > 0;
  const pass = points >= DATA_L2.passThreshold && !hasFail;
  const grading = CONFIG.mockMode ? 'heuristic' : w.grading;
  const verified = pass && grading === 'model' && live_.ok;

  const base = `${points}/${maxPoints}. Recommended ${c.facts.choice1 || 'no outlet'}; the data supports ${c.facts.truth}. Method shown by the figures: ${c.facts.method1}.`;
  const summary = grading === 'heuristic' ? base + ' The numbers were checked exactly; the writing was scored by heuristic (demo mode), so this is not a verified result.'
    : grading === 'degraded' ? base + ' The writing could not be model-scored, so this result is provisional.'
    : pass && !live_.ok ? base + ` Not confirmed: the live defence raised ${live_.flags.length} integrity flags.` : base;

  return {
    anchorScores, universalFails, grading, summary, integrity: live_, liveFacts: facts.checks,
    points, maxPoints, pass, verified, hasFail, passThreshold: DATA_L2.passThreshold,
    metrics: {
      truth: c.facts.truth, method1: c.facts.method1, method2: c.facts.method2,
      traps: c.facts.traps, correct1: c.facts.correct1, correct2: c.facts.correct2,
      reported1: s1.reported, reported2: s2?.reported ?? null,
      workbook: (s2 || s1).workbook,
    },
    ...(grading === 'degraded' ? { degradedReason: 'The written answers could not be scored by a model. This result is provisional.' } : {}),
  };
}

export { evaluate, matchVariant };
