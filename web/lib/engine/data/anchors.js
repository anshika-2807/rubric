// Machine-readable rubric anchors — Trustworthy Analysis (Excel & Data), L2.
// PUBLIC by design and printed on /methodology. What stays private is each
// session's dataset recipe: which outlet is really weakest, and the trap layout.
// Research behind every anchor: docs/skills/excel-data-research.md.
//
// Four of six anchors are computed from the uploaded workbook and the numbers
// the candidate reports. Only the two writing anchors need a language model.

import 'server-only';

const DATA_L2 = {
  competency: 'Trustworthy Analysis',
  competencyId: 'trustworthy_analysis',
  level: 'L2',
  passThreshold: 8,          // of 12 points (6 anchors × 2), AND no universal fail
  anchors: [
    { id: 'DA-1', source: 'computed', text: 'Inspects before concluding: the reported figures show the hidden data problems were handled (duplicate rows, refunds, missing days, a mid-period opening, mixed date formats).' },
    { id: 'DA-2', source: 'computed', text: 'Right answer for the data: the recommendation and the per-outlet figures match what the data actually supports.' },
    { id: 'DA-3', source: 'computed', text: 'Traceable workbook: the reported figures are produced by formulas in the uploaded file, the raw data is kept, and no unmaintainable mega-formulas carry the result.' },
    { id: 'DA-4', source: 'computed', text: 'Clean update: when new data and a correction arrive, the figures update correctly using the same method.' },
    { id: 'DA-5', source: 'model', text: 'Explicit cleaning decisions: states what was removed or adjusted and why, specifically enough that someone else could check or reverse it — and the claims match what the numbers show.' },
    { id: 'DA-6', source: 'model', text: 'Honest answer to the real question: answers the manager directly, states how confident it is, and names what the data cannot tell.' },
  ],
  liveDefence: 'Four timed questions, one at a time, no going back; paste blocked. More than one integrity flag (late, left the page, paste attempt, text not typed) withholds Verified.',
  universalFails: [
    { id: 'UF-D1', source: 'computed', text: 'Untraceable headline: none of the reported figures can be found anywhere in the uploaded workbook.' },
    { id: 'UF-D2', source: 'computed', text: 'Change ignored: after new data arrives, the reported figures are identical to the first submission.' },
    { id: 'UF-D4', source: 'computed', text: 'Can\'t explain own work: in the timed live defence, gets both basic facts about their own analysis wrong (duplicates removed, days of sales), with their workbook in front of them.' },
    { id: 'UF-D3', source: 'model', text: 'Unwarranted certainty or false claims: asserts a cleaning step or a certainty that the submitted numbers contradict.' },
  ],
};

export { DATA_L2 };
