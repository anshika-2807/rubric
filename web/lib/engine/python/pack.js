// FestPass — the Python task pack. Public parts (the starting code, its tests,
// the bug report and the change) go to the candidate; hidden tests, mutants and
// the reference solution never leave the server.

import 'server-only';
import crypto from 'node:crypto';
import { ORIGINAL_CODE, ORIGINAL_TESTS } from './festpass-files.js';

const LEAD = { name: 'Riya Menon', role: 'tech lead at FestPass, a two-person student startup' };

// Trace questions: the candidate predicts what THEIR final code returns, without
// running it. One is picked per attempt so answers don't circulate as one number.
const TRACE = [
  "total(Order(['full', 'day', 'day', 'day'], days_before=31, coupon='CAMPUS50', group_code='SQUAD'))",
  "refund_amount(Order(['day', 'day', 'day', 'day', 'full'], days_before=10, group_code='HOSTELGANG'), 2, 20)",
  "refund_amount(Order(['vip', 'day', 'day', 'day'], days_before=40, group_code='SQUAD'), 1, 47)",
];

function instanceForSession(attemptId) {
  const h = crypto.createHash('sha256').update('festpass:' + attemptId).digest();
  return { id: `festpass-v1-t${h[0] % TRACE.length}`, lead: LEAD, trace: TRACE[h[0] % TRACE.length] };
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

export { instanceForSession, publicBrief, publicChange };
