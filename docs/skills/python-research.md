# Python skill — rubric research (v0.1)

> Steps 1–5 of the "adding a new skill" process (system-design-v2 §8).
> Status: **built** (Phase 4). Decisions: browser editor · server sandbox · FestPass · AI allowed.

---

## 1. Research — how experts judge code

### 1a. What hiring teams score
- Big companies score code on **several dimensions**, not solved/unsolved. Low-end markers include **not testing against typical cases** and **missing obvious bugs before saying "done"**.
- The move away from LeetCode is towards **job-like formats**: debugging sessions, code review, pair-programming on a real codebase, and **extending code that already exists**.
- Bug-investigation interviews measure **getting oriented in unfamiliar code**, **technical judgement** and **written communication**.
- The newest trend: assessing how candidates **review and debug AI-generated code**.
- Caveat: work samples aren't magic. One 2022 meta-analysis puts their validity at about .33. So combine several streams instead of trusting one.

### 1b. What code reviewers look for (Google engineering practices)
- **Design first.** Does the change fit the system?
- **No over-engineering.** Nothing more generic than needed, no unused features.
- **Every line is read.** Docs are updated with the change; new behaviour comes with **sensible tests**.

### 1c. How programming skill develops (CS education research)
- There's a skill ladder: **trace code → explain code → write code**.
- Students who trace code with **under 50% accuracy usually can't explain** similar code.
- Tracing and writing scores **correlate**, and explaining code correlates positively with writing it.
- Skilled programmers constantly **"mentally simulate"** their code. Beginners don't trace intuitively.
- Debugging success comes from **comprehension + evidence-based steps** (reproduce, test a hypothesis), not guessing.

**Key point:** reading and tracing code you didn't write is a measurable, foundational skill. A quiz can't fake it.

### 1d. Where AI coding agents fail (2026 benchmarks)
- The best agents solve **under 30%** of long-horizon tasks (SWE-Marathon). Named failure modes:
  - **requirement drift**: losing track of what was asked
  - **overfitting to visible tests**
  - **requirement misinterpretation**
  - **inadequate testing**
- About **20% of "solved" leaderboard tasks are actually wrong**: the patches pass weak tests but the behaviour is broken (SWE-ABS).
- Agents **skip writing their own tests** when told tests are handled elsewhere.

**Key point:** aim the rubric at **hidden tests**, **tests the candidate writes that actually catch bugs**, **a mid-task requirement change**, and **tracing their own code**.

---

## 2. Competency

**Skill:** Python
**Competency:** *Maintaining working code*: debug, test and extend code someone else wrote.
**Level:** L2 (Shifting): a bug report, then the requirement changes after you commit.

> **Certifies:** can get oriented in an unfamiliar small Python codebase, find and fix a real bug with evidence, write tests that actually catch regressions, and extend the code cleanly when the requirement changes.
>
> **Does not certify:** building systems from scratch, algorithms/DSA, frameworks (Django, pandas), performance tuning, or Python "as a whole".

---

## 3. Task design (≈35 min, no quiz)

**Setup:** a ~150-line Python module from a fictional student startup.
- Example: *"FestPass", ticket pricing for a college fest*: early-bird windows, group discounts, a coupon code, a GST line.
- It comes with 4 passing tests and a **bug report from a user**: *"I bought 5 tickets with a group code and got charged more than 4 tickets cost."*
- The candidate works in an **in-browser code editor** with a Run tests button (Python runs in the browser via Pyodide). AI is allowed.

**Round 1, fix:**
- Reproduce the bug, fix it, and **add at least one test that would have caught it**.
- Submit.

**The change (L2 shift):**
- *"Finance says: refunds within 48h must reverse the group discount for the remaining tickets."*
- Extend the code, keep everything else working, and add tests. Submit again.

**Defence (2–3 questions, partly computed):**
- A **trace question**: "With your final code, what does `price_order([...])` return?" The candidate answers without running it; we run it and compare. This is the tracing research, applied.
- "Why was the bug there in the first place?"
- "What's one case your tests still don't cover?"

---

## 4. Rubric — draft anchors (0 / 1 / 2)

### Computed (from running their code in a sandbox)
| ID | Anchor | How it's measured |
|---|---|---|
| **PY-1** | **Bug actually fixed:** the reported behaviour is correct and nothing that worked before broke | Hidden test suite for round 1 (bug cases + regression cases) |
| **PY-2** | **Tests that bite:** the candidate's own tests catch real bugs | **Mutation check**: run their tests against 6 seeded buggy versions of the code. Good tests fail on most of them. Fake tests (`assert True`) catch none. |
| **PY-3** | **Change implemented correctly:** the new refund rule works, including edge cases | Hidden test suite for round 2 |
| **PY-4** | **Proportionate change:** fixes and extends the existing design instead of rewriting it; no dead code | Diff size vs original, functions kept, lint/complexity delta |
| **PY-5** | **Can trace own code:** predicts what their final code returns | Their answer vs actual execution (exact match) |

### Judged (AI evaluator; every score above 0 cites a quote or a line of their diff)
| ID | Anchor |
|---|---|
| **PY-6** | **Explains cause and limits:** explains why the bug happened (root cause, not symptom) and names an honest gap in their tests |

**Pass:** ≥ 8 of 12 **and** no universal fail.

**Universal fails:**
- Breaks code that worked before (an original passing test now fails).
- Tests modified or deleted to make them pass.
- Hardcoding: special-cases the exact inputs from the bug report or a test, instead of fixing the logic. Detected by hidden tests with different numbers.

**Why a raw AI attempt should fail:**
- Agents overfit visible tests, and hidden tests catch that (PY-1, PY-3).
- They skip writing tests, or write weak ones; the mutation check catches that (PY-2).
- They over-rewrite (PY-4).
- The trace question needs the human to understand the final code (PY-5).

---

## 5. Calibration plan
1. 3–5 people: 1–2 working developers, 2–3 students who've done a Python course.
2. A naive AI attempt: paste the code + bug report into a chatbot and submit its answer. It should fail PY-2 and PY-5 at least.
3. Check the mutation check isn't too strict. Good human tests should catch ≥ 4 of 6 mutants.
4. Write 2 more codebases (different domain, same bug shapes) so one leaked answer isn't reusable.

---

## 6. Decisions (approved)
1. **Work surface:** an in-browser editor with Python running in the browser (recommended: no install, works on any laptop, we control the files) vs upload a .zip from their own editor.
2. **Where scoring runs:** Pyodide inside the server (recommended: Python in a WebAssembly sandbox, no extra service or cost) vs a paid sandbox API (Judge0 / E2B: more isolation, needs an account + key).
3. **Scenario for instance #1:** FestPass ticket pricing (above) vs bill-splitting for a hostel group vs a library late-fee calculator.
4. **AI policy:** allowed (recommended; consistent with the other skills).

---

## Sources
- Interview formats & rubrics — [Tech Interview Handbook: coding signals](https://www.techinterviewhandbook.org/coding-signals/), [Anti-LeetCode formats](https://www.techinterview.org/post/3233474683/anti-leetcode-interview-formats/), [reintech: question types](https://reintech.io/hiring/coding-interview-questions), [Why include debugging](https://www.techinterviewhandbook.org/blog/why-you-should-include-debugging-in-the-interview-process/), [LeadDev](https://leaddev.com/?p=32855), [Exponent: Google coding rubric](https://www.tryexponent.com/blog/google-coding-interview-rubric)
- Code review — [Google eng-practices: what to look for](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [Software Engineering at Google ch. 9](https://abseil.io/resources/swe-book/html/ch09.html)
- CS education — [Venables, Tan & Lister (tracing → explaining → writing)](https://opus.lib.uts.edu.au/bitstream/10453/11384/1/2009002706OK.pdf), [Lister et al.](https://opus.lib.uts.edu.au/bitstream/10453/10806/1/2008001530.pdf), [Debugging skill acquisition](https://arxiv.org/html/2509.22420v1), [Students' debugging behaviour in Python](https://arxiv.org/html/2508.14833v1)
- AI agents — [SWE-Marathon](https://arxiv.org/html/2606.07682), [SWE-ABS](https://arxiv.org/pdf/2603.00520), [DeepSWE](https://arxiv.org/pdf/2607.07946), [SWE-Compass](https://arxiv.org/pdf/2511.05459), [SWE-Bench Pro](https://arxiv.org/pdf/2509.16941)

*Facts come from search summaries; some sources are practitioner blogs, and some arXiv IDs should be verified before citing publicly.*

---

## 7. As built (v1)
- Engine: `web/lib/engine/python/` (pack, sandbox, runner, evaluator, anchors). Task source + generator: `source/`.
- **Sandbox:** each run is a separate Node process with Pyodide. It runs with Node's permission mode (read-only access to the Pyodide folder only, no writes, no child processes), an empty environment (no keys), 256 MB heap, and a 20 s kill. Inside Python, the JS bridge modules are removed and imports such as `js`, `pyodide`, `ctypes`, `socket`, `subprocess` and `importlib` are blocked. One job at a time, because the server has 512 MB.
- Change from the plan: "Run tests" runs on the server sandbox, not in the browser. It's the same experience for the student, with one runtime to secure.
- Hidden tests: 9 for the bug, 9 for refunds. Mutants: 6, each caught by the hidden suite and invisible to the original tests.
- Synthetic calibration: careful **12/12** · naive (weak tests, proportional refund) **4/12** · hard-coder + edited test **3/12 with 2 universal fails** · infinite loop: scored as failing, not stuck.
- Known limit: the trace question can be beaten by running the code locally. It's a speed bump, not proof. Real-people calibration is still to do.
- The reference solution lives in the repo (like the Excel generator). Fine for the demo; move it to private storage before public launch.

### Blind AI test (v1)
A fresh AI agent got only the student's view: brief, code and change. It had no tools, could not run code, and saw no rubric.
- Result: **12/12, would be Verified.** Bug fixed 9/9, refunds 10/10, its tests caught 4/6 mutants, and it got the trace exact on all 3 questions without running anything.
- It also found a spec gap: a refund could be negative. Fixed: the spec now says "never negative", with a hidden test for it.
- **Conclusion: at this task size, "AI allowed" plus code-only evidence cannot tell a student from a chatbot.** See the decision in the system-design doc.
