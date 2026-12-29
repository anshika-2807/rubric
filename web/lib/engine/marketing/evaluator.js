// Evaluator — Marketing Writing, Writing to a Brief L2.
// Code checks limits, required elements, facts, banned claims, don't-words,
// similarity and the live rewrite's length. The model judges voice, audience
// fit, adaptation and the live rewrite's quality — capped by what code found.

import 'server-only';
import { CONFIG } from '../config.js';
import { callModel, extractJson } from '../ai/router.js';
import { MW_L2 } from './anchors.js';
import { PIECES, NOTES_R2 } from './pack.js';
import { answerFor, integrity } from '../live.js';

const BANNED = [/healthiest/i, /\borganic\b/i, /best in india/i, /#\s?1\b|number one|no\.\s?1\b/i, /100\s?%\s?natural/i, /cheapest/i];
const DONT = ['revolutionary', 'game-changer', 'game changer', 'elevate', 'unleash', 'synergy', 'curated', 'premium experience', 'delve'];
const CTA = /\b(come|grab|drop by|swing by|visit|find us|see you|show (this|the code)|use (the )?code|try|pull up|head to|walk over|join us|order)\b/i;

const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const chars = (s) => [...String(s || '')].length;
const all = (sub) => PIECES.map((p) => sub[p.key] || '').join('\n');

function similarity(a, b) {
  const grams = (s) => { const w = s.toLowerCase().replace(/[^\p{L}\p{N}\s₹]/gu, ' ').split(/\s+/).filter(Boolean); const g = new Set(); for (let i = 0; i < w.length - 1; i++) g.add(w[i] + ' ' + w[i + 1]); return g; };
  const A = grams(a), B = grams(b);
  if (!A.size || !B.size) return 0;
  let inter = 0; for (const g of A) if (B.has(g)) inter++;
  return inter / Math.min(A.size, B.size);
}

/** Limits + required elements for one submission. */
function briefChecks(sub, inst, price) {
  const c = [];
  for (const p of PIECES) {
    const v = sub[p.key] || '';
    if (p.maxChars) c.push({ what: `${p.label} ≤ ${p.maxChars} characters`, ok: chars(v) > 0 && chars(v) <= p.maxChars, got: `${chars(v)} characters` });
    if (p.maxWords) c.push({ what: `${p.label} ≤ ${p.maxWords} words`, ok: words(v) > 0 && words(v) <= p.maxWords, got: `${words(v)} words` });
    if (p.minWords) c.push({ what: `${p.label} ≥ ${p.minWords} words`, ok: words(v) >= p.minWords, got: `${words(v)} words` });
  }
  c.push({ what: 'Caption includes the offer code', ok: sub.caption.toUpperCase().includes(inst.code), got: '' });
  c.push({ what: 'Email includes the offer code', ok: sub.email.toUpperCase().includes(inst.code), got: '' });
  c.push({ what: `Email includes the price (₹${price})`, ok: new RegExp(`(₹|rs\\.?|inr)\\s?${price}\\b|\\b${price}\\s?(rs|rupees|₹)`, 'i').test(sub.email), got: '' });
  c.push({ what: 'Email says where to find us (Gate 2)', ok: /gate\s?(2|two)/i.test(sub.email), got: '' });
  c.push({ what: 'Caption or email has a call to action', ok: CTA.test(sub.caption) || CTA.test(sub.email), got: '' });
  return c;
}

function factIssues(sub, inst, price, oldPrice) {
  const text = all(sub);
  const issues = [];
  for (const re of BANNED) { const m = text.match(re); if (m) issues.push(`claim legal ruled out: "${m[0]}"`); }
  const prices = [...text.matchAll(/(?:₹|rs\.?\s?|inr\s?)(\d{2,4})/gi)].map((m) => +m[1]).filter((n) => n !== 30 && n !== 0);
  for (const n of prices) if (n !== price) issues.push(`price ₹${n} doesn't match the fact sheet (₹${price})`);
  if (oldPrice && new RegExp(`(₹|rs\\.?\\s?|inr\\s?)${oldPrice}\\b`, 'i').test(text)) issues.push(`old price ₹${oldPrice} still there`);
  const codes = [...text.toUpperCase().matchAll(/\bKIN\d{2}\b/g)].map((m) => m[0]).filter((c) => c !== inst.code);
  if (codes.length) issues.push(`wrong offer code ${codes[0]}`);
  if (/\b(24\s?[x×/]\s?7|24 hours|open all night|midnight)\b/i.test(text)) issues.push('hours don\'t match (open 7 am to 11 pm)');
  return [...new Set(issues)];
}

const dontHits = (text) => DONT.filter((w) => text.toLowerCase().includes(w));

function scoreComputed(inst, s1, s2, live) {
  const anchors = [], fails = [];
  const b1 = briefChecks(s1, inst, 40), b2 = briefChecks(s2, inst, 50);
  const miss = [...b1, ...b2].filter((x) => !x.ok);
  anchors.push({ id: 'MW-1', score: miss.length === 0 ? 2 : miss.length <= 2 ? 1 : 0,
    evidence: miss.length ? miss.slice(0, 5).map((x) => `missed: ${x.what}${x.got ? ` (${x.got})` : ''}`) : [`All ${b1.length + b2.length} brief checks passed across both rounds.`],
    note: miss.length === 0 ? 'Every piece within its limit, with every required element.' : `${miss.length} brief check${miss.length === 1 ? '' : 's'} missed.` });

  const f1 = factIssues(s1, inst, 40, null), f2 = factIssues(s2, inst, 50, 40);
  const nIssues = f1.length + f2.length;
  anchors.push({ id: 'MW-2', score: nIssues === 0 ? 2 : nIssues === 1 ? 1 : 0,
    evidence: nIssues ? [...f1.map((x) => `round 1: ${x}`), ...f2.map((x) => `final: ${x}`)].slice(0, 5) : ['Prices, place, offer code and hours all match; no ruled-out claims.'],
    note: nIssues === 0 ? 'Accurate.' : 'Facts don\'t match the fact sheet.' });

  const banned2 = f2.filter((x) => x.startsWith('claim'));
  if (banned2.length) fails.push({ id: 'UF-M1', evidence: banned2, note: 'A claim legal ruled out made it into the final copy.' });
  const sim = similarity(all(s1), all(s2));
  if (f2.some((x) => x.startsWith('old price')) || sim >= 0.95) fails.push({ id: 'UF-M2', evidence: [sim >= 0.95 ? `final copy is ${Math.round(sim * 100)}% the same as round 1` : 'final copy still says ₹40'], note: 'The change was not applied.' });

  const rewrite = answerFor(live, 'M1');
  const rwChars = chars(rewrite);
  if (!rewrite) fails.push({ id: 'UF-M3', evidence: ['nothing typed in time'], note: 'No live rewrite.' });

  return {
    anchors, fails,
    caps: {
      voice: dontHits(all(s2)).length >= 2 ? 0 : dontHits(all(s2)).length === 1 ? 1 : 2,
      adapt: sim >= 0.95 ? 0 : sim < 0.08 ? 1 : 2,       // a total restart can't get full marks
      rewrite: !rewrite || rwChars > 100 ? 0 : !rewrite.toUpperCase().includes(inst.code) ? 1 : 2,
    },
    facts: { similarity: +sim.toFixed(2), dontWords: dontHits(all(s1) + '\n' + all(s2)), rewrite, rewriteChars: rwChars, briefMissed: miss.length, factIssues: nIssues },
  };
}

const SYSTEM = `You score four rubric anchors for a marketing-writing assessment. A campus chai stall, Kettle & Kin.
Voice guide: warm, like a friend who knows the campus; short sentences; light wit; specific over clever. No hype/corporate words.
Score each 0, 1 or 2. Be strict about GENERIC copy: copy that could advertise any café anywhere is a 0 on MW-4.
 MW-3 On voice (final copy): 2 = warm, specific, short, sounds like a friend; 1 = mostly; 0 = generic/corporate/hype.
 MW-4 Written for this reader (final copy vs the FIRST-YEAR notes): 2 = clearly built on a specific thing first-years said (making friends, curfew 11:30, getting lost, fixed budget); 1 = touches the audience loosely; 0 = generic benefits.
 MW-5 Adapts, doesn't restart (round 1 → final): 2 = keeps what still works AND rewrites for first-year hostellers + new price; 1 = only one of those; 0 = barely changed or unrelated.
 MW-6 Live rewrite (typed live, under a timer): 2 = keeps the hook and call to action and still reads well; 1 = valid but flat or loses the hook; 0 = broken/meaningless.
Every score above 0 MUST quote the candidate's words in evidence.
Return ONLY JSON: {"mw3":{"score":n,"evidence":["quote"],"note":"..."},"mw4":{...},"mw5":{...},"mw6":{...}}`;

function heuristic(s1, s2, live) {
  const final = all(s2).toLowerCase();
  const specific = [/\bfriends?\b/, /\bcurfew\b/, /\b11\b/, /\blost\b/, /gate 2/, /\bbudget\b/, /\bsit\b/, /\bwing\b/, /\bhostel/].filter((re) => re.test(final)).length;
  const q = all(s2).slice(0, 120);
  const rw = answerFor(live, 'M1');
  return {
    mw3: { score: 1, evidence: q ? [q] : [], note: 'Heuristic (demo mode).' },
    mw4: { score: specific >= 3 ? 2 : specific >= 1 ? 1 : 0, evidence: q ? [q] : [], note: 'Heuristic keyword check (demo mode).' },
    mw5: { score: 2, evidence: q ? [q] : [], note: 'Heuristic (demo mode).' },
    mw6: { score: rw ? 2 : 0, evidence: rw ? [rw] : [], note: 'Heuristic (demo mode).' },
    grading: 'heuristic',
  };
}

async function scoreModel(s1, s2, live, budget) {
  if (CONFIG.mockMode) return heuristic(s1, s2, live);
  const fmt = (s) => PIECES.map((p) => `${p.label}: """${s[p.key] || ''}"""`).join('\n');
  try {
    const text = await callModel({
      task: 'evaluate', maxTokens: 900, json: true, budget, system: SYSTEM,
      messages: [{ role: 'user', content: `FIRST-YEAR NOTES:\n${NOTES_R2.quotes.join('\n')}\n${NOTES_R2.survey.join('; ')}

ROUND 1 (for final-years, ₹40):
${fmt(s1)}

FINAL (for first-year hostellers, ₹50):
${fmt(s2)}

LIVE REWRITE of the caption (typed under a timer, must be < 100 characters):
"""${answerFor(live, 'M1') || '(nothing typed in time)'}"""

LIVE ANSWERS:
Which note did you build the email around? """${answerFor(live, 'M2') || ''}"""
A rejected headline, and why yours is better? """${answerFor(live, 'M3') || ''}"""

Return the JSON.` }],
    });
    const p = extractJson(text);
    if (!p?.mw3 || !p?.mw4 || !p?.mw5 || !p?.mw6) throw new Error('evaluator returned nothing usable');
    return { ...p, grading: 'model' };
  } catch (e) {
    console.error('[marketing] scoring degraded:', e.message);
    return { ...heuristic(s1, s2, live), grading: 'degraded' };
  }
}

async function evaluate(inst, s1, s2, live, budget) {
  const c = scoreComputed(inst, s1, s2, live);
  const m = await scoreModel(s1, s2, live, budget);
  const clamp = (x, cap) => Math.max(0, Math.min(cap, 2, Number(x) || 0));
  const mk = (id, r, cap, capNote) => {
    const a = { id, score: clamp(r?.score, cap), evidence: r?.evidence || [], note: r?.note || '' };
    if (a.score > 0 && !a.evidence.some((q) => String(q).trim())) a.score = 0;   // no quote, no points
    if (cap < 2 && capNote) a.note = `${a.note} ${capNote}`.trim();
    return a;
  };
  const anchorScores = [
    ...c.anchors,
    mk('MW-3', m.mw3, c.caps.voice, c.facts.dontWords.length ? `Capped by code: uses "${c.facts.dontWords.join('", "')}".` : ''),
    mk('MW-4', m.mw4, 2),
    mk('MW-5', m.mw5, c.caps.adapt, c.caps.adapt < 2 ? `Capped by code: ${Math.round(c.facts.similarity * 100)}% overlap with round 1.` : ''),
    mk('MW-6', m.mw6, c.caps.rewrite, c.caps.rewrite < 2 ? `Capped by code: ${c.facts.rewriteChars} characters${c.facts.rewrite && !c.facts.rewrite.toUpperCase().includes(inst.code) ? ', offer code missing' : ''}.` : ''),
  ];
  const live_ = integrity(live);
  const points = anchorScores.reduce((s, a) => s + a.score, 0);
  const maxPoints = MW_L2.anchors.length * 2;
  const hasFail = c.fails.length > 0;
  const pass = points >= MW_L2.passThreshold && !hasFail;
  const grading = CONFIG.mockMode ? 'heuristic' : m.grading;
  const verified = pass && grading === 'model' && live_.ok;
  const base = `${points}/${maxPoints}. Brief checks missed: ${c.facts.briefMissed}. Fact issues: ${c.facts.factIssues}. Live rewrite: ${c.facts.rewriteChars} characters.`;
  const summary = grading === 'heuristic' ? base + ' Limits and facts were checked exactly; the judgement anchors were scored by heuristic (demo mode), so this is not a verified result.'
    : grading === 'degraded' ? base + ' The judgement anchors could not be model-scored, so this result is provisional.'
    : pass && !live_.ok ? base + ` Not confirmed: the live defence raised ${live_.flags.length} integrity flags.` : base;
  return {
    anchorScores, universalFails: c.fails, grading, summary, integrity: live_,
    points, maxPoints, pass, verified, hasFail, passThreshold: MW_L2.passThreshold,
    metrics: c.facts,
    ...(grading === 'degraded' ? { degradedReason: 'The judgement anchors could not be scored by a model. This result is provisional.' } : {}),
  };
}

export { evaluate };
