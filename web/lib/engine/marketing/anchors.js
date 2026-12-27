// Machine-readable rubric anchors — Writing to a Brief (Marketing Writing), L2.
// PUBLIC, printed on /methodology. Research: docs/skills/marketing-writing-research.md.

import 'server-only';

const MW_L2 = {
  competency: 'Writing to a Brief',
  competencyId: 'writing_to_brief',
  level: 'L2',
  passThreshold: 8,
  anchors: [
    { id: 'MW-1', source: 'computed', text: 'Follows the brief: every piece within its limit, with the required elements (offer code, price, where to find us).' },
    { id: 'MW-2', source: 'computed', text: 'Accurate: prices, place and offer match the fact sheet; no claim legal ruled out; after the change, no old price.' },
    { id: 'MW-3', source: 'model', text: 'On voice: warm, specific, short; none of the guide\'s don\'t-words (checked by code, which caps the score).' },
    { id: 'MW-4', source: 'model', text: 'Written for this reader: uses a specific detail from what students said, not generic benefits.' },
    { id: 'MW-5', source: 'model', text: 'Adapts, doesn\'t restart: after the change, keeps what still works and rewrites what first-year hostellers need (similarity checked by code).' },
    { id: 'MW-6', source: 'model', text: 'Live rewrite: typed live in the defence, under 100 characters (checked by code), keeps the hook and the code, still reads well.' },
  ],
  liveDefence: 'Three timed questions, one at a time, paste blocked, including a live typed rewrite. More than one integrity flag withholds Verified.',
  universalFails: [
    { id: 'UF-M1', source: 'computed', text: 'Legal risk: the final copy makes a claim the fact sheet rules out (healthiest, organic, #1, best in India, 100% natural, cheapest).' },
    { id: 'UF-M2', source: 'computed', text: 'Change ignored: the final copy still says ₹40, or is essentially the same as the first version.' },
    { id: 'UF-M3', source: 'computed', text: 'No live rewrite: nothing typed in time for the live rewrite.' },
  ],
};

export { MW_L2 };
