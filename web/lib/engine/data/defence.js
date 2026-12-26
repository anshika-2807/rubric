// Two short defence questions, written from the candidate's own workbook and
// notes. Asked only after the final upload, so nothing here can help them fix
// the numbers — it tests whether they understand what they submitted.

import 'server-only';
import { CONFIG } from '../config.js';
import { callModel, extractJson } from '../ai/router.js';

const FALLBACK = [
  'Walk me through what you changed in the raw data before calculating anything, and why.',
  "What's the one number in your answer you're least sure about, and what would change your recommendation?",
];

async function defenceQuestions({ manager, s1, s2 }, budget) {
  if (CONFIG.mockMode) return FALLBACK;
  try {
    const text = await callModel({
      task: 'persona', maxTokens: 300, json: true, budget,
      system: `You are ${manager.name}, ${manager.role} of a café chain, about to present to the board. ` +
        `Ask the analyst exactly two short, specific questions (max 30 words each) that test whether they understand their own analysis. ` +
        `Refer to their actual sheets, numbers or wording. Do not reveal any answer or hint at hidden data problems. ` +
        `Return ONLY JSON: {"questions":["...","..."]}`,
      messages: [{
        role: 'user',
        content: `Their workbook: sheets ${JSON.stringify(s2.workbook.sheets)}, ${s2.workbook.formulas} formulas, sample formula shapes: ${s2.workbook.formulaPatterns.slice(0, 5).join(' | ')}.
Their figures (before → after update): ${JSON.stringify(s1.reported)} → ${JSON.stringify(s2.reported)}.
Recommended: ${s1.choice} → ${s2.choice}.
Their note: """${s2.memo || s1.memo}"""`,
      }],
    });
    const qs = extractJson(text)?.questions;
    if (Array.isArray(qs) && qs.length >= 2) return qs.slice(0, 2).map((q) => String(q).slice(0, 240));
  } catch (e) {
    console.error('[data] defence questions fell back:', e.message);
  }
  return FALLBACK;
}

/**
 * The Excel live defence: two facts about their own analysis (answerable in
 * seconds from their own workbook, checked against the data) and the two
 * personalised questions, all timed.
 */
async function liveQuestions(inst, s1, s2, budget) {
  const [p1, p2] = await defenceQuestions({ manager: inst.manager, s1, s2 }, budget);
  const newbie = inst.by.newbie;
  return [
    { id: 'X1', kind: 'number', seconds: 60, prompt: 'How many duplicate rows did you remove from the FIRST file? (0 if you removed none.)' },
    { id: 'X2', kind: 'number', seconds: 60, outlet: newbie, prompt: `In the FIRST file, on how many different days does ${newbie} have sales?` },
    { id: 'X3', kind: 'text', seconds: 120, prompt: p1 },
    { id: 'X4', kind: 'text', seconds: 120, prompt: p2 },
  ];
}

export { defenceQuestions, liveQuestions };
