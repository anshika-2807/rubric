// FestPass — the Python task pack. Public parts (the starting code, its tests,
// the bug report and the change) go to the candidate; hidden tests, mutants and
// the reference solution never leave the server.

import 'server-only';
import crypto from 'node:crypto';
import { ORIGINAL_CODE, ORIGINAL_TESTS } from './festpass-files.js';

const LEAD = { name: 'Riya Menon', role: 'tech lead at FestPass, a two-person student startup' };

function instanceForSession(attemptId) {
  const h = crypto.createHash('sha256').update('festpass:' + attemptId).digest();
  return { id: `festpass-v2-${h.toString('hex').slice(0, 8)}`, lead: LEAD, seed: h.readUInt32BE(0) };
}

// Small deterministic PRNG so each attempt gets its own live questions.
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, xs) => xs[Math.floor(r() * xs.length)];

function randomOrder(r, { min = 2, max = 6 } = {}) {
  const n = min + Math.floor(r() * (max - min + 1));
  const tickets = Array.from({ length: n }, () => pick(r, ['day', 'day', 'full', 'vip']));
  const days = pick(r, [3, 8, 15, 29, 30, 31, 44]);
  const coupon = r() < 0.4 ? pick(r, ['CAMPUS50', 'FRESHER100']) : null;
  const group = r() < 0.75 ? pick(r, ['SQUAD', 'HOSTELGANG']) : null;
  const args = [`[${tickets.map((t) => `'${t}'`).join(', ')}]`, `days_before=${days}`];
  if (coupon) args.push(`coupon='${coupon}'`);
  if (group) args.push(`group_code='${group}'`);
  return { n, expr: `Order(${args.join(', ')})` };
}

/**
 * Four live questions, built after the final submission from THIS attempt's
 * seed and the candidate's own tests. Trace answers are checked by running
 * their final code, not against our reference.
 */
function liveQuestions(inst, s2, originalTestNames) {
  const r = rng(inst.seed);
  const o1 = randomOrder(r, { min: 3, max: 6 });
  const o2 = randomOrder(r, { min: 4, max: 6 });
  const count = 1 + Math.floor(r() * 2);
  const hours = pick(r, [6, 30, 47, 48, 49, 72]);
  const trace1 = `total(${o1.expr})`;
  const trace2 = `refund_amount(${o2.expr}, ${count}, ${hours})`;
  const own = [...s2.tests.matchAll(/^def (test_\w+)\s*\(/gm)].map((m) => m[1]).filter((n) => !originalTestNames.includes(n));
  const testName = own.length ? pick(r, own) : null;
  return [
    { id: 'L1', kind: 'number', seconds: 90, expr: trace1, prompt: `Without running anything: what does your final code return for\n${trace1}` },
    { id: 'L2', kind: 'number', seconds: 90, expr: trace2, prompt: `And this one?\n${trace2}` },
    { id: 'L3', kind: 'text', seconds: 120, prompt: 'Finance changes the rule: groups of 5 or more now get the discount. What exactly would you change in your code, and would any of your tests need to change?' },
    testName
      ? { id: 'L4', kind: 'text', seconds: 120, testName, prompt: `Your test ${testName}: what bug would it catch? Answer from memory.` }
      : { id: 'L4', kind: 'text', seconds: 120, testName: null, prompt: 'You added no new tests. Which part of the spec is most likely to break unnoticed, and why?' },
  ];
}

function publicBrief(inst) {
  return {
    lead: inst.lead,
    files: { 'festpass.py': ORIGINAL_CODE, 'test_festpass.py': ORIGINAL_TESTS },
    bugReport: {
      from: 'Aditya, 2nd year, via the FestPass Instagram DMs',
      text: "bro my squad of 4 bought day passes with code SQUAD and we got NO group discount 😤 your own poster says groups of 4 or more get 10% off. we paid ₹2355.28. fix this pls, two more hostels are about to book",
    },
    ask: [
      'Find the cause and fix it in festpass.py.',
      'Add at least one test to test_festpass.py that would have caught this bug.',
      "Don't break anything that already works. Keep the existing tests as they are.",
      'Write a short note to Riya: what was wrong and what you changed.',
    ],
  };
}

function publicChange(inst) {
  return {
    from: inst.lead.name,
    text: "Finance just called. We're adding refunds, and I need it today.",
    spec: [
      'Add a function refund_amount(order, count, hours_since_purchase) to festpass.py.',
      'It refunds the LAST `count` tickets of the order and returns how many rupees go back.',
      'Refunds are allowed up to and including 48 hours after purchase. After that, it returns 0.',
      'The rest of the order must be re-priced as a new order: if fewer than 4 tickets remain, they lose the group discount. So the refund is the original total minus the new total of the tickets they keep.',
      'A refund is never negative: if the kept tickets would cost more than the original order, return 0.',
      'count must be between 1 and the number of tickets, otherwise raise ValueError.',
      'Add tests for it. Everything from round 1 must keep working.',
    ],
  };
}

export { instanceForSession, publicBrief, publicChange, liveQuestions };
