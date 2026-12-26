// Dataset generator for the Excel & Data assessment.
//
// Every session gets its own dataset, built from a seed, so one leaked answer
// is worth nothing to the next candidate. The recipe — which outlet is truly
// weakest and where the traps sit — never leaves the server. The CSV itself is
// the candidate's material, so it is safe to send.
//
// Design (see docs/skills/excel-data-research.md §3): four outlets, four roles.
//   weak    — truly weakest per trading day, but duplicates and refunds-counted-
//             as-sales make it look healthy in a naive sum
//   gap     — two weeks missing from the export; looks weak on calendar days
//   newbie  — opened mid-period; lowest naive total
//   steady  — the control
// A naive "lowest total" picks newbie. Per-calendar-day picks gap or newbie.
// Only handling every trap finds the weak outlet.

import 'server-only';
import crypto from 'node:crypto';

const POOL = ['Bandra', 'Indiranagar', 'Koramangala', 'Powai', 'Salt Lake', 'Jubilee Hills', 'Aundh', 'Anna Nagar'];
const MANAGERS = [
  { name: 'Ravi', role: 'Ops lead' }, { name: 'Neha', role: 'Head of operations' }, { name: 'Arjun', role: 'Co-founder' },
];
const BRANDS = ['Third Cup', 'Brewhouse Lane', 'Kettle & Co.', 'Little Roast'];
const CATS = [['Coffee', 0.48], ['Food', 0.34], ['Bakery', 0.18]];

const START = Date.UTC(2026, 8, 1);       // 1 Sep 2026
const DAYS_R1 = 56;                         // 8 weeks
const DAYS_R2 = 14;                         // +2 weeks in the change
const DAY = 86_400_000;

// ── seeded randomness ─────────────────────────────────────────────────────────
function rngFrom(seedStr) {
  let a = crypto.createHash('sha256').update(seedStr).digest().readUInt32LE(0);
  return () => {                               // mulberry32
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, xs) => xs[Math.floor(r() * xs.length)];
function shuffle(r, xs) { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const jitter = (r, base, pct) => base * (1 + (r() * 2 - 1) * pct);

// ── dates ─────────────────────────────────────────────────────────────────────
const isoDay = (d) => new Date(START + d * DAY).toISOString().slice(0, 10);              // 2026-09-14
const indDay = (d) => { const [y, m, dd] = isoDay(d).split('-'); return `${dd}/${m}/${y}`; }; // 14/09/2026

/**
 * Build the private instance for a session.
 * @param {string} seed  usually the attempt id
 */
function instanceForSession(seed) {
  const r = rngFrom(seed);
  const names = shuffle(r, POOL).slice(0, 4);
  const roles = shuffle(r, ['weak', 'gap', 'newbie', 'steady']);
  const outlets = names.map((name, i) => ({ name, role: roles[i] }));
  const by = Object.fromEntries(outlets.map((o) => [o.role, o.name]));

  // True average daily NET sales (₹) per role, with a little per-session variation.
  const net = {
    weak: jitter(r, 33500, 0.02), gap: jitter(r, 38800, 0.02),
    newbie: jitter(r, 37800, 0.02), steady: jitter(r, 41500, 0.02),
  };
  const refundRate = { weak: 0.18, gap: 0.015, newbie: 0.015, steady: 0.015 };
  const gapStart = 18 + Math.floor(r() * 6);          // 14 missing days inside round 1
  const openDay = 19 + Math.floor(r() * 5);           // newbie opens ~day 21

  const manager = pick(r, MANAGERS);
  const brand = pick(r, BRANDS);

  function trades(role, d) {
    if (role === 'gap' && d >= gapStart && d < gapStart + 14) return 'missing';  // traded, but not exported
    if (role === 'newbie' && d < openDay) return 'closed';
    return 'open';
  }

  // Generate rows for a day range. Each row: {d, outlet, category, amount}.
  function genRows(fromDay, toDay, extraRefunds) {
    const rows = [];
    for (let d = fromDay; d < toDay; d++) {
      const weekend = [5, 6].includes(new Date(START + d * DAY).getUTCDay()); // Fri/Sat busier
      for (const o of outlets) {
        if (trades(o.role, d) !== 'open') continue;
        const dayNet = jitter(r, net[o.role], 0.12) * (weekend ? 1.15 : 0.94);
        const refunds = r() < (o.role === 'weak' ? 0.9 : 0.25) ? dayNet * refundRate[o.role] * (o.role === 'weak' ? 1 : 4) * jitter(r, 1, 0.3) : 0;
        const gross = dayNet + refunds;                // sales rows sum to gross; refund row is separate
        for (const [cat, share] of CATS) rows.push({ d, outlet: o.name, category: cat, amount: Math.round(jitter(r, gross * share, 0.05)) });
        if (refunds > 0) rows.push({ d, outlet: o.name, category: 'Refund', amount: Math.round(refunds) });
      }
    }
    for (const x of extraRefunds) rows.push(x);
    return rows;
  }

  const round1Rows = genRows(0, DAYS_R1, []);
  // Change: two more weeks + refunds for the weak outlet that "were missing from the export".
  const lateRefunds = Array.from({ length: 9 }, () => {
    const d = Math.floor(r() * DAYS_R1);
    return { d, outlet: by.weak, category: 'Refund', amount: Math.round(jitter(r, 2600, 0.3)) };
  });
  const round2Rows = genRows(DAYS_R1, DAYS_R1 + DAYS_R2, lateRefunds);

  return {
    id: `data-cafe-v1:${crypto.createHash('sha1').update(seed).digest('hex').slice(0, 10)}`,
    brand, manager, outlets, by, gapStart, openDay,
    round1: decorate(r, round1Rows, by.weak),
    round2: decorate(r, round2Rows, by.weak),
  };
}

/**
 * Turn clean rows into the messy export the candidate receives:
 * exact duplicates (concentrated on the weak outlet), ~15% ISO dates, and a
 * shuffled-within-day order. Returns both the clean truth and the export rows.
 */
function decorate(r, rows, weakName) {
  const out = [];
  for (const row of rows) {
    const date = r() < 0.15 ? isoDay(row.d) : indDay(row.d);
    const rec = { ...row, date };
    out.push(rec);
    const dupP = row.outlet === weakName && row.category !== 'Refund' ? 0.14 : 0.004;
    if (r() < dupP) out.push({ ...rec, dup: true });
  }
  return { rows: out };
}

function toCsv(part) {
  const lines = ['date,outlet,category,amount_inr'];
  for (const x of part.rows) lines.push(`${x.date},${x.outlet},${x.category},${x.amount}`);
  return lines.join('\n') + '\n';
}

// ── the variant grid ──────────────────────────────────────────────────────────
// Every plausible way to compute "how each outlet is doing", from fully naive to
// fully careful. Matching a candidate's reported figures to a variant tells us,
// by arithmetic, which traps they handled — no need to read their mind.
const NUMERATORS = [];
for (const dedup of [true, false]) for (const refunds of ['subtract', 'exclude', 'add']) NUMERATORS.push({ dedup, refunds });
const DENOMS = ['total', 'calendar', 'distinctStrings', 'tradingDays'];

function computeVariant(rows, outlets, calendarDays, { dedup, refunds }, denom) {
  const out = {};
  for (const o of outlets) {
    const mine = rows.filter((x) => x.outlet === o.name && (!dedup || !x.dup));
    let sum = 0;
    for (const x of mine) {
      if (x.category === 'Refund') sum += refunds === 'subtract' ? -x.amount : refunds === 'add' ? x.amount : 0;
      else sum += x.amount;
    }
    const strings = new Set(mine.map((x) => x.date)).size;
    const trading = new Set(mine.map((x) => x.d)).size;
    const div = denom === 'total' ? 1 : denom === 'calendar' ? calendarDays : denom === 'distinctStrings' ? strings : trading;
    out[o.name] = div ? sum / div : 0;
  }
  return out;
}

function allVariants(rows, outlets, calendarDays) {
  const list = [];
  for (const n of NUMERATORS) for (const den of DENOMS) list.push({ ...n, denom: den, values: computeVariant(rows, outlets, calendarDays, n, den) });
  return list;
}

const CORRECT = { dedup: true, refunds: 'subtract', denom: 'tradingDays' };
const isCorrect = (v) => v.dedup === CORRECT.dedup && v.refunds === CORRECT.refunds && v.denom === CORRECT.denom;

/** What the candidate is allowed to see at the start. */
function publicBrief(inst) {
  return {
    brand: inst.brand,
    manager: inst.manager,
    outlets: inst.outlets.map((o) => o.name),
    period: `${indDay(0)} – ${indDay(DAYS_R1 - 1)}`,
    message: `Hi! Board meets Friday and we have to close one of our four ${inst.brand} outlets. ` +
      `Attached is the sales export for the last 8 weeks. Which outlet is genuinely our weakest? ` +
      `Send me the number you're basing it on for each outlet, and a few lines I can read out to the board. — ${inst.manager.name}`,
  };
}

function publicChange(inst) {
  return {
    message: `Update before Friday: two more weeks of sales just came in (attached), and finance found ` +
      `9 ${inst.by.weak} refunds that were missing from the first export — they're in this file too. ` +
      `Can you update your numbers and tell me if your answer changes? — ${inst.manager.name}`,
    period: `${indDay(DAYS_R1)} – ${indDay(DAYS_R1 + DAYS_R2 - 1)}`,
  };
}

export {
  instanceForSession, toCsv, allVariants, computeVariant, isCorrect, CORRECT,
  publicBrief, publicChange, DAYS_R1, DAYS_R2,
};
