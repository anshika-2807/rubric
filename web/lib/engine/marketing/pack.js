// Kettle & Kin — the Marketing Writing task pack. Everything here is shown to
// the candidate except the check lists (banned claims, don't-words, CTA pattern),
// which live in the evaluator.

import 'server-only';
import crypto from 'node:crypto';

const BRAND = 'Kettle & Kin';
const LEAD = { name: 'Meher Kapoor', role: 'co-founder of Kettle & Kin' };

function instanceForSession(attemptId) {
  const h = crypto.createHash('sha256').update('kettle:' + attemptId).digest();
  const code = 'KIN' + String(10 + (h[0] % 90));       // per-attempt offer code
  return { id: `kettle-v1-${h.toString('hex').slice(0, 8)}`, code, seed: h.readUInt32BE(1), lead: LEAD };
}

const VOICE = {
  do: ['Warm, like a friend who knows the campus', 'Short sentences. A little wit. Light Hinglish is fine', 'Specific over clever: name the time, the place, the feeling'],
  dont: ['Corporate or hype words: revolutionary, game-changer, elevate, unleash, synergy, curated, premium experience, delve', 'Exclamation marks in every line', 'Claims we can\'t prove (see the fact sheet)'],
};

const FACTS = (price) => [
  `Cutting chai: ₹${price}. Bun maska: ₹30.`,
  'Where: the stall outside Library Gate 2.',
  'Open 7 am to 11 pm, every day, including exam weeks.',
  'Launch week: Mon 12 Jan to Sun 18 Jan.',
  'Legal says NO: "healthiest", "organic" (not certified), "best in India", "#1", "100% natural", "cheapest".',
];

const NOTES_R1 = {
  audience: 'Final-year students',
  quotes: [
    '"Placement season is brutal. I just need ten minutes that aren\'t about my CV." — final-year, CSE',
    '"The canteen shuts at 9. That\'s exactly when I start studying." — final-year, Mech',
    '"I miss my mom\'s chai. Canteen chai tastes like hot water and regret." — final-year, Civil',
    '"₹40 is fine if it\'s actually good. I\'m not paying café prices." — final-year, ECE',
    '"We need somewhere to sit after the library that isn\'t the hostel corridor." — final-year, Chem',
    '"Honestly I\'d come for the bun maska alone." — final-year, BBA',
  ],
  survey: ['68% study after 10 pm', '74% buy chai at least twice a day', 'Top complaint: "canteen closes at 9 pm" (61%)'],
};

const NOTES_R2 = {
  audience: 'First-year hostellers',
  quotes: [
    '"First month, I didn\'t know a single person outside my wing." — first-year, Hostel 4',
    '"Curfew is 11:30, so anything open till 11 is basically the whole night for us." — first-year, Hostel 2',
    '"My parents send a fixed amount. ₹50 is okay, but it has to feel worth it." — first-year, Hostel 7',
    '"I still get lost finding the library. Tell me exactly where you are." — first-year, Hostel 1',
    '"I want a place where you can just sit with people and not feel weird." — first-year, Hostel 5',
  ],
  survey: ['71% say making friends is their biggest worry', '58% have never been past the library after dark', 'Average chai budget: ₹60 a day'],
};

const PIECES = [
  { key: 'caption', label: 'Instagram caption', limit: '≤ 150 characters, include the offer code', maxChars: 150 },
  { key: 'subject', label: 'Email subject line', limit: '≤ 45 characters', maxChars: 45 },
  { key: 'email', label: 'Email body', limit: '50–100 words; include the price, where to find us, and the offer code', minWords: 50, maxWords: 100 },
  { key: 'headline', label: 'Landing page headline', limit: '≤ 8 words', maxWords: 8 },
  { key: 'subhead', label: 'Landing page subhead', limit: '≤ 20 words', maxWords: 20 },
];

function publicBrief(inst) {
  return {
    brand: BRAND, lead: inst.lead,
    message: `We open on campus next week and I need launch copy today. Read the voice guide, the fact sheet and what students told us. Launch offer: first chai free with code ${inst.code}.`,
    voice: VOICE, facts: FACTS(40), notes: NOTES_R1, code: inst.code, pieces: PIECES,
  };
}

function publicChange(inst) {
  return {
    from: inst.lead.name,
    message: 'Change of plan. Milk prices went up, so chai is now ₹50, not ₹40. And the college says final-years are mostly off campus for placements, so we\'re launching for FIRST-YEAR HOSTELLERS instead. Here\'s what they told us. Update all five pieces. Keep whatever still works.',
    facts: FACTS(50), notes: NOTES_R2,
  };
}

function liveQuestions(inst, s2) {
  return [
    { id: 'M1', kind: 'text', seconds: 90, maxChars: 100,
      prompt: `Live rewrite. Your caption was:\n"${s2.caption}"\nType a new version under 100 characters. Keep the hook and the code ${inst.code}.` },
    { id: 'M2', kind: 'text', seconds: 90, prompt: 'Which line from the first-year notes did you build your email around, and why that one?' },
    { id: 'M3', kind: 'text', seconds: 120, prompt: 'Give one headline you considered and rejected. Why is yours better for first-year hostellers?' },
  ];
}

export { instanceForSession, publicBrief, publicChange, liveQuestions, PIECES, NOTES_R1, NOTES_R2 };
