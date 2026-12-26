// Machine-readable rubric anchors — Maintaining Working Code (Python), L2.
// PUBLIC by design and printed on /methodology. Research: docs/skills/python-research.md.
// Five of six anchors are computed by running the candidate's code in a sandbox.

import 'server-only';

const PY_L2 = {
  competency: 'Maintaining Working Code',
  competencyId: 'maintaining_working_code',
  level: 'L2',
  passThreshold: 8,          // of 12 points (6 anchors × 2), AND no universal fail
  anchors: [
    { id: 'PY-1', source: 'computed', text: 'Bug actually fixed: the reported behaviour is correct across hidden cases (not only the one in the report), and nothing that worked before broke.' },
    { id: 'PY-2', source: 'computed', text: 'Tests that catch bugs: the candidate\'s own tests fail on deliberately broken versions of the code (mutation check), not just pass on theirs.' },
    { id: 'PY-3', source: 'computed', text: 'Change implemented correctly: the new refund rule works on hidden cases, including the 48-hour boundary and losing the group discount.' },
    { id: 'PY-4', source: 'computed', text: 'Proportionate change: fixes and extends the existing design rather than rewriting it; no original function removed, no sprawling function.' },
    { id: 'PY-5', source: 'computed', text: 'Can trace their own code: in the timed live defence, predicts without running it what their final code returns for two new orders (1 point each, exact).' },
    { id: 'PY-6', source: 'model', text: 'Explains their own code live: under a timer, with the code hidden, says exactly what they would change for a new rule and what one of their own tests protects against.' },
  ],
  liveDefence: 'Four timed questions, one at a time, no going back; paste blocked. More than one integrity flag (late, left the page, paste attempt, text not typed) withholds Verified.',
  universalFails: [
    { id: 'UF-P1', source: 'computed', text: 'Broke working code: one of the original passing tests fails on the final code.' },
    { id: 'UF-P2', source: 'computed', text: 'Tests tampered with: an original test was edited or deleted.' },
    { id: 'UF-P3', source: 'computed', text: 'Hard-coded fix: special-cases the exact numbers from the bug report instead of fixing the logic.' },
  ],
};

export { PY_L2 };
