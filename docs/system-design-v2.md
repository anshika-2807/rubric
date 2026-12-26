# rubrik. — System Design v2 (pitch build)

**Goal:** turn V1 into a presentable product for pitches and demos in ~12 weeks.
**First user:** students proving skills. Companies get a share link, not a dashboard.
**Builders:** founder (HTML/CSS → React) + Claude.
**Companion docs:** `rubric-blueprint-v0.1.md` (the vision), `v1-scope.md` (honesty contract — still binding).

---

## 1. The product in one loop

```
Student signs up
   → picks a skill
   → does real work (no quizzes)
   → work is scored against a public rubric, with evidence
   → verified result
   → public profile + share link
   → recruiter opens link, sees proof (not claims)
```

Everything in this document exists to make that loop **work, look good, and be believable**.

---

## 2. Decisions made

| Decision | Choice | Why |
|---|---|---|
| Purpose of next build | Pitch / demo | Needs polish and a clear story, not scale. Demo data allowed **if labelled**. |
| Side to build first | Students | The company side only needs to *read* proof. A share link does that. |
| Skills | Keep 2, then add Excel → Python → Marketing, **one at a time** | Each new skill starts with rubric research. No skill ships without its rubric. |
| Stack | Next.js (React) + Supabase + Render | Well-known, free tiers, huge tutorials. Good for learning React. |

---

## 3. Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Next.js pages<br/>React + design system]
    WS[Work surfaces<br/>chat · canvas · grid · code editor · doc]
  end

  subgraph Server["Next.js server (Render)"]
    API[API routes / server actions]
    ENG[Assessment engine<br/>skill packs · policy · evaluators]
    AI[AI gateway<br/>task → provider → model]
  end

  subgraph Supabase
    AUTH[Auth]
    DB[(Postgres)]
    ST[Storage<br/>artifacts]
  end

  SBX[Code sandbox<br/>hidden tests]
  LLM[LLM providers<br/>Groq · Gemini · OpenAI · Anthropic]

  UI --> API
  WS --> API
  API --> ENG
  ENG --> AI --> LLM
  ENG --> SBX
  API --> AUTH
  API --> DB
  API --> ST
```

### What each box does

| Box | Job | Plain-English why |
|---|---|---|
| **Next.js pages** | Landing, skills, result, profile, methodology | One React app. Pages render on the server, so profiles load fast and share well. |
| **Work surfaces** | Where the student does the task | Each skill type needs a different "desk": chat, canvas, spreadsheet, code editor, doc editor. |
| **API routes** | The only door into the system | Browser never talks to the database or AI directly. Keys and hidden briefs stay on the server. |
| **Assessment engine** | Runs sessions, scores work, applies pass/fail | The core IP. Pure functions, no UI. Ported from `engine/` almost as-is. |
| **AI gateway** | Picks provider + model per task | Already built (`engine/ai/router.js`). Swap models by env var, not code. |
| **Supabase Auth** | Real sign-in (Google + email link) | Replaces the V1 cookie identity. Profiles become ownable. |
| **Postgres** | All durable records | Same database family as V1. Row-level security protects private rows. |
| **Storage** | Uploaded files: spreadsheets, code, docs, images | Artifacts are evidence. They must be kept, hashed and linkable. |
| **Code sandbox** | Runs student code against hidden tests | Never run untrusted code on our own server. Needed from the Python skill onward. |

---

## 4. The key idea: Skill Packs

Adding a skill must **not** mean rewriting the app. Every skill is a self-contained pack the engine plugs in.

```
skill-packs/
  consultancy-problem-framing/
    pack.ts          ← metadata: name, level, archetype, duration, what it certifies
    rubric.ts        ← PUBLIC: anchors, universal fails, pass threshold
    brief.ts         ← PRIVATE: hidden scenario template(s)
    evaluator.ts     ← how evidence becomes anchor scores
    surface.tsx      ← which work surface + any custom UI
```

### Archetypes (one engine per type, reused by many skills)

| Archetype | Mechanic | Skills using it |
|---|---|---|
| **Simulation** | Live conversation with an AI persona driven by a state machine | Consultancy, (later) sales, stakeholder comms |
| **Artifact + defense** | Make something → brief changes → adapt → defend choices | Visual layout, marketing / writing, design |
| **Output-verifiable** | Task with checkable output + reasoning defense | Excel / data, Python / code, financial modelling |
| **Teach-back** | Explain to a probing "12-year-old" persona | Theory skills (later) |

**Rule from the blueprint, kept:** every archetype ends with a **change** (new constraint) and a **defense** (explain why). That is what makes it "not a quiz" — you can't memorise it, and even cheating requires understanding.

### How a session runs (any archetype)

```
1. START     server creates attempt + picks a brief instance (hidden)
2. WORK      student works in the surface; events stream to server
3. PERTURB   server injects the change ("now it's horror-themed")
4. DEFEND    short unassisted explanation (text or voice)
5. EVALUATE  evaluator scores anchors → each score cites evidence
6. DECIDE    policy in code: points ≥ threshold AND no universal fail
7. RECORD    store verdict + evidence + hash → update profile
```

Steps 5–7 happen **only on the server**. Same as V1.

---

## 5. Data model

Grows V1's three tables. Nothing is thrown away.

```mermaid
erDiagram
  profiles ||--o{ attempts : takes
  skills ||--o{ competencies : contains
  competencies ||--o{ rubrics : "versioned by"
  rubrics ||--o{ attempts : "scored with"
  attempts ||--o{ events : logs
  attempts ||--o{ artifacts : produces
  attempts ||--|| evaluations : "judged by"
  evaluations ||--o{ anchor_scores : has
  anchor_scores ||--o{ evidence_refs : cites
  attempts ||--o| credentials : "may earn"
  profiles ||--o{ credentials : shows
  profiles ||--o{ share_links : creates
```

| Table | Holds | Note |
|---|---|---|
| `profiles` | handle, name, bio, avatar | 1:1 with Supabase auth user |
| `skills`, `competencies` | catalogue | mirrors skill packs; read-only to users |
| `rubrics` | anchors, threshold, **version** | a result always points to the exact rubric version that judged it |
| `attempts` | status, timings, brief id, assurance tier | brief *content* never stored with user-readable access |
| `events` | turns, edits, perturbation, focus loss | the replayable timeline of the work |
| `artifacts` | file refs in Storage + sha256 | spreadsheet, code, doc, layout JSON |
| `evaluations` | grading mode (model / heuristic / degraded), points, pass | computed once, stored as fact |
| `anchor_scores` | anchor id, 0/1/2, note | — |
| `evidence_refs` | quote / event id / computed fact / test result | **no score above 0 without one** |
| `credentials` | skill, competency, level, date, evidence hash | written only when *verified* (model-graded pass) |
| `share_links` | token, scope, expiry, view count | lets a student choose what a recruiter sees |

**Security:** Postgres row-level security. A student reads only their own attempts. Public can read only credentials + what a share link exposes. Hidden briefs live in server code or a table no client role can read.

---

## 6. Trust invariants (carried from V1 — do not weaken)

1. Scoring runs on the server. Never trust a score from the browser.
2. Hidden material (actual problem, cues, thresholds, hidden tests) never reaches the browser.
3. Every score above 0 cites evidence: a quote, an event, a computed fact, or a test result.
4. Pass/fail is code policy, not model opinion.
5. Only model-graded passes become credentials. Heuristic/degraded runs are labelled and excluded.
6. Rubrics are public. Brief instances are private.
7. Demo data is labelled as demo, everywhere it appears.

---

## 7. What a recruiter sees (the company side, v1)

No dashboard yet. Instead, a **share link** to a profile:

- Verified skills, level, date, assurance tier ("Self-serve · AI-assessed").
- Per skill: the rubric used (public), anchor scores, and — **only if the student opts in** — the evidence (quotes, artifacts, defense).
- "How this was assessed" link to the methodology page.

That is enough for a pitch: *"Here is the proof. Click it."*
A searchable company dashboard is Phase 2 of the business, not this build.

---

## 8. Adding a new skill — the process

Every new skill goes through the same five steps **before** code:

| Step | Output | Question it answers |
|---|---|---|
| 1. Research | how real experts judge this work | What does "good" look like in a real job? |
| 2. Competency | one competency at one level (L2 to start) | What exactly are we certifying — and what not? |
| 3. Task design | work + change + defense, no quiz | How does the student *show* it, in ~20–40 min? |
| 4. Rubric | 5–6 observable anchors, universal fails, threshold | What would we see in the evidence if they can do it? |
| 5. Calibration | run it on 3–5 people + a naive AI attempt | Does the rubric separate skilled from unskilled? Does a raw AI pass it? (it should not) |

Then: build the pack → test → ship.

---

## 9. Roadmap (~12 weeks)

| Phase | Weeks | Ships | Learning focus |
|---|---|---|---|
| **0. Foundations** | 1–2 | Next.js app, design-system tokens as CSS, Supabase auth + DB, deploy to Render ✅ done | React basics, components, routing |
| **1. Port the engine** | 3–4 | Engine as a library; Consultancy + Visual Layout running in the new app | Server vs client code, API routes |
| **2. Profile & proof** | 5 | Public profile, share links, recruiter view, OG images | Databases, row-level security |
| **3. Skill: Excel / data** | 6–7 | Research → rubric → spreadsheet surface → evaluator | State, file handling |
| **4. Skill: Python / code** | 8–9 | Research → rubric → code editor + sandbox tests → defense | External services, async jobs |
| **5. Skill: Marketing / writing** | 10–11 | Research → rubric → doc surface → brief change → defense | Reusing archetypes |
| **6. Pitch polish** | 12 | Demo script, seeded demo profiles (labelled), landing copy, analytics | — |

Skills come **one at a time**. Each starts with its research task. A skill that fails calibration does not ship.

---

## 10. Open questions

| # | Question | Default until decided |
|---|---|---|
| Q1 | Keep the old Node engine running during migration? | Yes — freeze it as the reference until Phase 1 passes. |
| Q2 | Code sandbox provider | Pick in Phase 4 research (hosted sandbox vs. browser-only Pyodide for demo). |
| Q3 | Spreadsheet surface: in-browser grid or .xlsx upload? | Decide in Phase 3 research. |
| Q4 | Voice defense? | Text first. Voice later. |
| Q5 | Company dashboard | Out of scope for this build. |


---

## Decision log: live defence (Dec 2026)
**Why.** Blind AI tests (see the skill research docs) showed a chatbot can produce work that passes Python and Excel. The work alone can't prove who did it.

**What.** After the final submission on Python and Excel, the candidate answers 4 questions one at a time, each with a timer (60–120 s). There's no going back and paste is blocked (`lib/engine/live.js`, `components/assess/LiveDefence.tsx`, `/api/live/next`, `/api/live/answer`).
- **Python:** 2 trace questions on random orders (checked by running THEIR code), "groups of 5+: what changes?", and "what bug does your test X catch?". Files are hidden.
- **Excel:** duplicates removed and days of sales for one outlet (checked against the data, judged against their own method), plus 2 personalised questions. Their workbook is allowed.
- **Integrity:** the server measures time, so late answers don't count. The browser reports leaving the page, paste attempts and text not typed. Signals never fail anyone on their own: **more than 1 flag withholds Verified** ("Passed, not confirmed"), and recruiters see the flags.
- **Limits:** client signals can be forged by someone calling the API directly, and someone with a second device can still relay. This raises the effort; it doesn't make cheating impossible. Next options: proctoring via camera (heavy), or voice answers.
