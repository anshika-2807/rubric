// Live defence — shared by the output-verifiable skills.
//
// After the final submission the candidate answers a few questions one at a
// time, each with a timer, without going back. The SERVER stamps when each
// question was shown, so timing can't be faked. The browser blocks paste and
// reports focus loss and keystrokes; those are signals, not proof (a client can
// lie), so they never fail anyone on their own — they only withhold "Verified".
//
// Why: a chatbot can produce the work. Relaying four timed questions to a
// chatbot and typing its answers back is slow, visible, and much less likely.

import 'server-only';

const GRACE_S = 5;            // network slack on top of each question's timer
const MAX_FLAGS_FOR_VERIFIED = 1;

/** questions: [{ id, prompt, kind: 'number'|'text', seconds, ...private }] */
function createLive(questions) {
  return { questions, idx: 0, shownAt: null, answers: [] };
}

const publicQuestion = (live) => {
  const q = live.questions[live.idx];
  return q ? { id: q.id, prompt: q.prompt, kind: q.kind, seconds: q.seconds, ...(q.maxChars ? { maxChars: q.maxChars } : {}), index: live.idx, total: live.questions.length } : null;
};

/** Show the next question (idempotent while one is open). */
function nextQuestion(live, now = Date.now()) {
  if (live.idx >= live.questions.length) return null;
  if (live.shownAt == null) live.shownAt = now;
  const pq = publicQuestion(live);
  return { ...pq, remaining: Math.max(0, pq.seconds - Math.round((now - live.shownAt) / 1000)) };
}

function recordAnswer(live, { id, answer, telemetry }, now = Date.now()) {
  const q = live.questions[live.idx];
  if (!q || live.shownAt == null) return { error: 'No question is open.' };
  if (id !== q.id) return { error: 'That question is closed.' };
  const t = telemetry && typeof telemetry === 'object' ? telemetry : {};
  const text = String(answer ?? '').trim().slice(0, 1200);
  const elapsedS = (now - live.shownAt) / 1000;
  live.answers.push({
    id: q.id, prompt: q.prompt, kind: q.kind, seconds: q.seconds, answer: text,
    elapsedS: Math.round(elapsedS), late: elapsedS > q.seconds + GRACE_S,
    blurs: clampInt(t.blurs), pasteAttempts: clampInt(t.pasteAttempts), keystrokes: clampInt(t.keystrokes),
  });
  live.idx += 1;
  live.shownAt = null;
  return { done: live.idx >= live.questions.length };
}

const clampInt = (x) => Math.max(0, Math.min(100000, Math.round(Number(x) || 0)));

/** Integrity flags from the recorded answers. */
function integrity(live) {
  const flags = [];
  for (const a of live.answers) {
    const label = `Q${live.answers.indexOf(a) + 1}`;
    if (a.late) flags.push({ q: label, kind: 'late', note: `answered after the ${a.seconds}s limit (${a.elapsedS}s)` });
    if (a.blurs > 0) flags.push({ q: label, kind: 'left-page', note: `left the page ${a.blurs}× during the question` });
    if (a.pasteAttempts > 0) flags.push({ q: label, kind: 'paste', note: `tried to paste ${a.pasteAttempts}×` });
    if (a.kind === 'text' && a.answer.length >= 20 && a.answer.length > a.keystrokes + 5) flags.push({ q: label, kind: 'not-typed', note: `${a.answer.length} characters from ${a.keystrokes} keystrokes` });
  }
  const unanswered = live.questions.length - live.answers.length;
  if (unanswered > 0) flags.push({ q: '—', kind: 'unanswered', note: `${unanswered} question(s) not answered` });
  return { flags, ok: flags.length <= MAX_FLAGS_FOR_VERIFIED, maxFlags: MAX_FLAGS_FOR_VERIFIED };
}

/** Answer for a question id, '' if late or missing (late answers don't count). */
function answerFor(live, id) {
  const a = live.answers.find((x) => x.id === id);
  return a && !a.late ? a.answer : '';
}

function parseNumber(s) {
  const m = String(s || '').replace(/[,₹\s]/g, '').match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

export { createLive, nextQuestion, recordAnswer, integrity, answerFor, parseNumber };
