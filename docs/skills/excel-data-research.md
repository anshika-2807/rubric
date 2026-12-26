# Excel / data skill — rubric research (v0.1)

> Step 1–5 of the "adding a new skill" process (system-design-v2 §8).
> Status: **built and live** (Phase 3). Decisions: file upload · café chain · AI allowed.

---

## 1. Research — how experts actually judge spreadsheet work

### 1a. What professionals check (spreadsheet standards)
Two standards dominate how finance teams and auditors judge a workbook:

| Source | Core idea | What it means for us |
|---|---|---|
| **FAST Standard** — Flexible, Appropriate, Structured, Transparent | Prescriptive design rules for models | Good work is **easy to change and easy to follow**, not just "right". |
| **ICAEW 20 Principles / Financial Modelling Code** | Principles, not a tick-box | Separate **inputs → workings → outputs**; keep formulas **consistent across ranges**; build **checks and controls in from the start**; **document** in proportion to complexity. |

**Key point:** experts don't ask "do you know VLOOKUP?". They ask: *can someone else trust and change this?*

### 1b. Why errors matter (spreadsheet error research — Panko)
- Field audits found errors in **most real spreadsheets**: 86%+ in the better-run audits; one weighted review of 88 sheets found 94%.
- Error types (Panko–Halverson):
  - **Mechanical**: typos, wrong cell pointed at.
  - **Logic**: wrong formula or wrong method.
  - **Omission / modelling**: something that should be there isn't. These are the **most dangerous**, because they're hard to see. In one experiment they made up 53% of all errors.
- **People don't find their own errors.** Working alone, people catch about half, and far fewer of the logic and omission errors. The root cause is **overconfidence**: developers rarely test their own sheets.

**Key point:** the skill worth certifying is **catching problems and building checks**, not typing formulas fast.

### 1c. How hiring teams judge data take-homes
The common criteria across analyst case-study guides:
- Structures the problem and makes **reasonable, stated assumptions**.
- **Answers the actual business question**, with a clear story, for a non-technical reader.
- Keeps it simple; doesn't overcomplicate.
- Leaves work **another analyst can re-run**.
- Suggests next steps and names **what data is missing**.

(No public rubric scores data cleaning specifically. That's a gap we can fill.)

### 1d. Where AI fails (it matters: a raw AI must not pass)
2026 benchmarks of AI agents on spreadsheets:
- The best agent finished about **35% of end-to-end business tasks** and about **12% of debugging tasks** (SpreadsheetBench 2). The main causes: **not inspecting the sheet enough** and **picking the wrong target cells**.
- Agents often **hardcode values instead of writing formulas**, or write **huge "mega-formulas"** that work but nobody can maintain (MBABench).
- Logic and runtime errors in formulas are still an **open problem** for automatic repair.

**Key point:** aim the rubric exactly where AI is weak: **inspecting messy data, traceable formulas, checks, and judgement about what the data can't tell you.**

### 1e. Why a work sample, not a quiz
- Work-sample tests have long been among the best predictors of job performance. Older meta-analyses put validity at about .54; newer, larger ones revise it lower, but it's still solid.
- Knowledge tests score about .30 on average, and lower when used for certification.
- Excel certifications (e.g. MOS) test **features**. Employers care about **judgement**. That gap is our product.

---

## 2. Competency — what exactly we certify

**Skill:** Data analysis in spreadsheets
**Competency:** *Trustworthy Analysis*
**Level:** L2 (Shifting): the data misleads, and the situation changes mid-task.

> **Certifies:** can turn a messy, real-world dataset into a correct, checkable answer to a business question, spot the problems hidden in the data, and update the work cleanly when facts change.
>
> **Does not certify:** advanced modelling (DCF, macros, Power Query), statistics, dashboards or speed. Not Excel "as a whole".

---

## 3. Task design — work + change + defence (≈30 min, no quiz)

**Setup (the work):**
- A manager persona sends a short brief plus a CSV export (~300 rows).
  - Example: *"Ravi, ops lead of a 4-outlet café chain: we need to cut one outlet. Which one is weakest? Board meets Friday."*
- The student works in **their own tool**: Excel, Google Sheets or LibreOffice. Open-book; AI allowed.
- They upload the workbook plus a **3–5 line answer to Ravi**.

**Hidden in the data (private brief, varied per instance):**
| Trap | Type (Panko) | What a careful analyst does |
|---|---|---|
| Exact duplicate rows from a double export | mechanical | finds and removes, says so |
| Refunds stored as negative sales in the same column | logic | treats them correctly, doesn't count them as sales |
| One outlet missing 2 weeks of data | **omission** | notices; compares like with like (per-day average), flags it |
| Mixed date formats (DD/MM vs MM/DD) | mechanical | normalises them |
| One outlet opened mid-period | modelling | doesn't compare a partial period to a full one |

The naive answer ("lowest total sales") picks the **wrong outlet**. The careful answer picks a different one, and says how confident it is.

**The change (L2 shift):** after the first submission, Ravi messages:
*"Finance says Outlet C's March rent was entered twice, and here are 2 more weeks of data."*
- The student updates and resubmits.
- **Why:** a well-structured workbook (inputs separate, formulas not hardcodes) changes in one place. A hardcoded one breaks. This measures **Flexible + Structured** (FAST) without asking about it.

**Defence (2–3 typed questions, the AI interviewer picks them from their workbook):**
- "Why did you remove rows 112–118?"
- "What would change your answer?"
- "What's the one number you're least sure about?"

---

## 4. Rubric — draft anchors (each 0 / 1 / 2)

Two streams, like the existing skills.

### Computed (measured from the uploaded file, not judged)
| ID | Anchor | How it's measured |
|---|---|---|
| **D1** | **Inspects before concluding:** the analysis reflects the data problems | Which traps were handled, checked by recomputing their figures against the trap-aware answer |
| **D2** | **Correct answer for the data:** the final figures and the choice are right | Within tolerance of the hidden correct answer |
| **D3** | **Traceable workbook:** key outputs come from formulas; raw data is kept; inputs and workings are separated | Parse the file: formula vs hardcoded share on output cells, a raw sheet kept, no mega-formulas over N characters |
| **D4** | **Clean update:** after the change, the figures update correctly | Diff round 1 vs round 2 against the expected deltas |

### Judged (AI evaluator, every score above 0 cites a quote or cell)
| ID | Anchor |
|---|---|
| **D5** | **Explicit cleaning decisions:** says what was removed or adjusted and why, so someone could reverse it |
| **D6** | **Honest answer to the real question:** answers Ravi's question, states confidence, names what the data can't tell (e.g. the missing weeks) |
| (secondary) | Builds a check (row-count reconciliation, totals tie-out). Recorded, not required. |

**Pass:** ≥ 8 of 12 **and** no universal fail.

**Universal fails** (any one fails the level):
- The headline number can't be traced to the data (fabricated or pasted).
- Ignores the change: the round-2 figures are identical to round 1 with no explanation.
- Claims certainty the data contradicts (e.g. "clearly Outlet B" while ignoring the missing 2 weeks).

**Why this resists a raw AI pass:**
- Hardcoding fails D3.
- Skipping inspection misses traps, which fails D1 and D2.
- Mega-formulas cap D3.
- The defence asks about *their specific* rows.

---

## 5. Calibration plan (before shipping)
1. Run it on **3–5 people**: 1–2 who use Excel at work, 2–3 students.
2. Run a **naive AI attempt**: paste brief + CSV into a chatbot, submit what it gives back. **It should fail.**
3. Check the rubric separates them. If a raw AI passes, tighten the traps or anchors, not the threshold.
4. Write 2 more data instances (different domain, same trap types) so one leaked answer isn't reusable.

---

## 6. Decisions (approved)
1. **Work surface:** upload a real file (recommended: authentic, cheap to build, parse with a library) vs an in-browser grid (more control, much more to build).
2. **Scenario theme for instance #1:** café chain (above) vs college fest ticket sales vs D2C brand orders.
3. **AI policy:** allowed and assumed (recommended; matches our open-book stance) vs banned.

---

## Sources
- FAST Standard overview — [AFP: financial modeling best practices](https://www.financialprofessionals.org/training-resources/resources/articles/Details/financial-modeling-best-practices), [FAST Standard 02c (2019)](https://www.stl-training.co.uk/download/forum/40296_FAST-Standard-02c-July-2019.pdf)
- ICAEW — [Twenty principles (2024 edition)](https://www.icaew.com/technical/technology/excel-community/20-principles-for-good-spreadsheet-practice-2024-edition), [Financial Modelling Code](https://www.icaew.com/-/media/corporate/files/technical/technology/excel-community/financial-modelling-code.ashx), [How to review a spreadsheet](https://www.icaew.com/technical/technology/excel-community/how-to-review-a-spreadsheet)
- Panko — [Spreadsheet Errors: What We Know](https://arxiv.org/pdf/0802.3457), [Revisiting the Panko–Halverson taxonomy](https://arxiv.org/pdf/0809.3613), [Reducing overconfidence](https://arxiv.org/pdf/0804.0941), [Development experiments](http://panko.shidler.hawaii.edu/SSR/devexpt.htm)
- AI on spreadsheets — [MBABench](https://arxiv.org/html/2605.22664v5), [SpreadsheetBench 2](https://www.alphaxiv.org/abs/2606.29955), [Excel formula repair benchmark](https://arxiv.org/pdf/2508.11715), [FLARE](https://arxiv.org/pdf/2506.17330)
- Hiring take-homes — [Exponent rubric](https://www.tryexponent.com/courses/data-analytics/data-analytics-take-home-case-studies/take-home-case-studies-rubric), [TDS: project-based interviews](https://towardsdatascience.com/hire-your-next-analytics-superstar-with-a-project-based-interview-36086461ccc8/)
- Selection validity — [Schmidt & Hunter 1998](https://is.muni.cz/el/econ/jaro2021/MPH_AHMR/111328406/Schmidt_1998_vyber_selection_methods.pdf), [Schmidt & Oh 2016](https://home.ubalt.edu/tmitch/645/session%204/Schmidt%20&%20Oh%20validity%20and%20util%20100%20yrs%20of%20research%20Wk%20PPR%202016.pdf), [Roth et al. 2005](https://web.pdx.edu/~mccunee/quant_621/Outlines/Roth%20et%20al%202005.doc), [OPM: job knowledge tests](https://opm.gov/policy-data-oversight/assessment-and-selection/other-assessment-methods/job-knowledge-tests)

*Note: some source pages couldn't be opened from this environment; the facts above come from search summaries of them. Figures from small studies (Panko) are indicative, not exact.*

---

## 7. As built (v1)
- Engine: `web/lib/engine/data/` (brief generator, workbook reader, evaluator, defence questions, anchors).
- Every attempt gets its own seeded dataset; the recipe stays on the server.
- Figures are matched against 24 computation methods (dedup × refund handling × denominator). The closest one within 2% shows which traps were handled.
- Workbook check: the reported figures are located in the .xlsx; formula vs typed value, raw data kept (≥600 rows), formulas over 300 characters flagged.
- Calibration so far, with synthetic candidates on the live site: careful analyst **12/12 (verified)** · naive "total sales, typed in" **2/12**. Still to do: 3–5 real people, plus a real chatbot attempt.

### Blind AI test (v1)
A fresh AI agent with a code tool (like ChatGPT data analysis) and no rubric produced the **exactly correct method**: deduplicated, refunds subtracted, per trading day. It wrote 2,604 formulas, kept the raw data and wrote an honest note.
- Its file had never been calculated (it was script-generated), so the figures couldn't be traced. Fix: uncalculated workbooks are now rejected at upload with "open it in Excel/Sheets, save, upload again".
- After one re-save, every figure traced to a formula, so it would score at or near full marks.
- **Same conclusion as Python.**
