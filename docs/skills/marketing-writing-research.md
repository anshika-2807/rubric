# Marketing Writing skill: rubric research (v0.1)

> Steps 1–5 of the "adding a new skill" process. Written **after** the blind-AI finding:
> AI writes good marketing copy, so the design leads with the live defence.
> Status: **research done, decisions pending.**

---

## 1. Research

### 1a. How hiring managers test copywriters
- Best practice: every shortlisted candidate gets the **same short, timed assignment built from a real brief**, and the **brief, rubric and pass mark are locked before** anyone is read.
- The main failure mode is **judging by taste**: without a rubric, reviewers reward the style they like and call it quality. Score **one competency at a time**.
- What good copy is judged on: turns a brief into copy that **reads clearly, sounds like the brand, and moves a reader to act**. That means brand voice, the format of the channel (headline, email), persuasion grounded in **the audience's actual problems**, headlines/CTAs, and following the brief (for example, candidates who **miss half the brief's required keywords**).
- Junior signal: **flags an impossible brief early** and asks about audience and goal first.

### 1b. Writing-assessment research
- The AAC&U Written Communication rubric (widely adapted) centres on **context, audience and purpose**: how well the writing meets its readers' needs.
- Skilled writers **spend more time revising**. Portfolio approaches value drafting and revision.
- No validated instrument scores **"revision under constraints"**, which is exactly our L2 shift. We'd be measuring it directly.

### 1c. AI-written marketing copy (2026)
- AI does well with **direct, product-led** messages and **struggles with storytelling and emotion** (Ipsos/Syracuse, reported by IE).
- Minimally edited AI copy **sounds generic**. Models **regress to the mean**, and audiences often can't tell.
- **Key point:** the finished copy won't separate a student from a chatbot, as we already proved for code. What a chatbot can't do for you is **write live, typed, under a limit, in front of us**.

---

## 2. Competency
**Skill:** Marketing Writing · **Competency:** *Writing to a brief* · **Level:** L2 (the brief changes after you commit).

> **Certifies:** turns a brief + audience research into channel-ready copy that's accurate, on-voice and specific to the reader, and adapts it cleanly when the brief changes, including rewriting live under a limit.
>
> **Does not certify:** brand strategy, long-form content/SEO, design, performance marketing, or "marketing" as a whole.

## 3. Task (≈30 min)
**Setup:** a fictional student startup, e.g. **"Kettle & Kin"**, a ₹40 chai-and-snack stall launching on campus. The candidate gets:
- a one-page **brand voice guide** (do/don't, including banned words),
- **audience notes**: 6 short interview quotes + 3 survey numbers,
- a **fact sheet**: price, timings, launch offer, and one claim legal won't allow ("healthiest", "#1").

**Round 1:** write 3 pieces: Instagram caption (≤150 characters), email subject (≤45) + 80-word email, landing headline (≤8 words) + subhead.
**The change:** "Price is now ₹50, and we're targeting first-year hostellers, not final-years." Adapt; keep what still works.
**Live defence (timed, paste blocked):**
1. **Live rewrite:** "Cut your caption to under 100 characters." It's typed live and the limit is checked by code. **This is a real writing sample a chatbot can't type for you.**
2. "Which interview quote did you build the email around, and why?" Checked against the notes.
3. "Your headline vs one alternative: why yours?"

## 4. Rubric draft (0/1/2)
| ID | Anchor | How |
|---|---|---|
| **MW-1** | **Follows the brief:** all limits and required elements (price, offer code, call to action) in every piece | Computed: counts + regex |
| **MW-2** | **Accurate:** facts match the fact sheet; no banned claims; after the change, the old price is gone | Computed: numbers + banned-claims list |
| **MW-3** | **On voice:** no don't-list words; uses the guide's tone | Computed (don't-list) + model |
| **MW-4** | **Written for *this* reader:** uses a specific detail from the audience notes, not generic benefits | Model, must quote the copy + the note |
| **MW-5** | **Adapts, doesn't restart:** after the change, keeps what still works and changes what the new audience needs | Computed (similarity band) + model |
| **MW-6** | **Live rewrite:** the typed live cut is under the limit, keeps the hook and the call to action, and still reads well | Computed limit + model |

**Pass:** ≥ 8/12 and no universal fail. **Universal fails:** a banned/false claim (legal risk); the change ignored (old price still there); nothing typed in the live rewrite.
**Integrity:** same live-defence rule as Python/Excel (more than 1 flag withholds Verified).

## 5. Calibration
- 3–5 people: 1–2 working marketers, 2–3 students.
- A blind AI attempt with the live defence: expect a strong written score, with the live rewrite as the separator.
- Check the model scorer for "taste bias": score the same copy twice, and score copy written in different styles that are all on-brief.

## 6. Decisions needed
1. **Scenario:** Kettle & Kin campus chai stall (recommended) vs a student-made app launch vs a college fest sponsorship pitch.
2. **Channels:** Instagram + email + landing headline (recommended) vs add a 30-second reel script.
3. **AI policy:** allowed for the written rounds, with the live rewrite typed by the student (recommended).

## Sources
- Hiring practice: [MarketSmiths: copywriting test](https://www.marketsmiths.com/2021/how-to-create-a-copywriting-test/), [Hirevire junior copywriter scorecard](https://hirevire.com/interview-ai-scorecard/junior-copywriter), [Testlify](https://testlify.com/tips-to-evaluate-copywriting-skills/), [Indeed: writing samples](https://www.indeed.com/hire/c/info/writing-sample-employment?co=US), [Zigpoll: B2B copy evaluation](https://www.zigpoll.com/content/what-are-some-effective-strategies-to-evaluate-a-copywriter's-ability-to-create-persuasive-content-that-aligns-with-our-brand-voice-and-drives-higher-conversion-rates-for-a-b2b-audience)
- Writing assessment: [AAC&U Written Communication VALUE rubric](https://www.uky.edu/~rsand1/china2018/resources/AACU/AACU%20-%20Written%20Communication%20Value%20Rubric.pdf), [Texas A&M adaptation](https://assessment.tamu.edu/getmedia/69927adf-0b02-4736-be3e-5e3575eaf4a3/WC-Rubric.pdf), [ASCD: the writing rubric](https://www.ascd.org/el/articles/the-writing-rubric), [Writing assessment (Wikipedia)](https://wikipedia.com/wiki/Writing_assessment)
- AI copy: [IE Insights: why AI-polished marketing proves little](https://www.ie.edu/insights/articles/why-ai-polished-marketing-proves-little/), [Clutch: human-led AI in branding](https://clutch.co/resources/human-led-ai-in-branding), [LBB: AI copywriting feedback loop](https://lbbonline.com/news/AI-Generated-Language-Copywriting-Feedback-Loop?edition=usa)

*Most hiring sources are practitioner/vendor guides; the 2026 AI studies are second-hand reports.*
