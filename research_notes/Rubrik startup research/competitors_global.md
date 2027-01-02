# Global competitive landscape: skill assessment, work-sample hiring and skill credentialing (as of Jan 2027)

Scope: companies outside India, compared with rubrik (student-first, 30-minute work samples where the brief changes mid-task, code checks plus LLM scoring against public rubrics, a timed "live defence" as an integrity signal, and shareable verified credentials). Research ran on 2027-01-02. Many funding and pricing figures come from third-party aggregators (Sacra, CB Insights, Capterra, G2) and are flagged as estimates where that applies.

## Q1. Competitor map: what each company does, who pays, pricing, funding, assessment method, AI-cheating response, gaps relevant to rubrik

### Takeaway
The market splits into four groups:
1. **Employer-paid technical screening** (HackerRank, CodeSignal, Codility, Coderbyte, Karat/Byteboard). These companies are moving toward AI interviewers and "AI-allowed" agentic tasks.
2. **Employer-paid generalist test libraries** (TestGorilla, Vervoe, Adaface, Canditech). These sell mostly MCQ, short tests and some work samples, with annual SaaS pricing of roughly $1.2K–$6K+ per year at entry tiers.
3. **AI-interview and talent-marketplace companies** (Mercor, micro1, HireVue). The first two now make most of their money supplying expert human data to AI labs.
4. **Credential, learning and early-career players** (Credly, Accredible, Coursera+Udemy, Forage, Parker Dewey, Handshake, Multiverse).

None of these gives students a free, rubric-transparent, integrity-verified work-sample credential across non-coding skills.

### Cited Findings

**Technical screening (employer pays)**
- **HackerRank**
  - Funding: last round was a $60M Series D on 29 Mar 2022 — [CB Insights](https://www.cbinsights.com/company/hackerrankx/financials). Reported valuation at that round was $500M, led by Susquehanna Growth Equity — [Latka](https://getlatka.com/companies/hackerrank). Total raised is roughly $103M–$118M depending on source — [Latka](https://getlatka.com/companies/hackerrank); [Simplify](https://simplify.jobs/c/HackerRank).
  - Revenue: not public. Latka's ~$221M estimate (June 2024) looks unreliable.
  - AI response: launched "Chakra", an AI interviewer, in October 2026 after 500K beta tests. Candidates may use AI while the system watches how they work. The CEO says suspicious-activity flags were 70–80% lower than in comparable traditional HackerRank assessments (vendor-reported) — [TechCrunch, 5 Oct 2026](https://techcrunch.com/2026/10/05/hackerranks-ai-interviewer-offers-a-glimpse-into-what-job-interviews-could-become/).
  - HackerRank's blog argues "the answer isn't a stricter test" — [HackerRank blog](https://www.hackerrank.com/blog/the-new-cheating-problem-and-why-the-answer-isnt-a-stricter-test/).
- **CodeSignal**
  - Funding: last round was a Series C in September 2021; total raised ~$87.4M — [Caplight](https://www.caplight.com/company/codesignal); [CB Insights](https://www.cbinsights.com/company/codefights).
  - Revenue: third-party estimates of ~$50–70M (2024–25) — [third-party analysis](https://deepaksood619.github.io/education/competitors/codesignal-analysis).
  - Product: launched agentic coding assessments for AI-assisted development on 2 Apr 2026 — [Caplight](https://www.caplight.com/company/codesignal).
  - Cheating data (vendor-reported): cheating/fraud attempts on proctored assessments rose from 16% in 2024 to 35% in 2025, and from 15% to 40% for entry-level roles. CodeSignal uses a "Suspicion Score" that combines AI review with human review — [CodeSignal press release, Feb 2026](https://codesignal.com/newsroom/press-releases/codesignal-detection-systems-identify-and-stop-record-high-cheating-attempts-as-assessment-fraud-more-than-doubled-in-2025/).
- **Codility**
  - Pricing: Online plans plus Enterprise — [Codility pricing](https://www.codility.com/pricing/). Starter is ~$1,200/yr (annual only, ~120 candidate invites, 1 user) and Scale ~$6,000/yr — [Software Advice](https://www.softwareadvice.com/hr/codility-profile/); [Noon.ai](https://www.noon.ai/blog/articles/328-codility-pricing-2026).
  - AI feature: an AI model rates a candidate's "AI skill level" from their AI-chat use. This rating is shown separately and does not change the score — [Codility pricing page](https://www.codility.com/pricing/).
- **Coderbyte** — $99/month, $1,799/yr, or Enterprise $12,495/yr; 14-day free trial — [G2](https://g2.com/products/coderbyte/pricing); [Capterra UK](https://www.capterra.co.uk/software/189909/coderbyte).
- **Karat + Byteboard**
  - Karat acquired Byteboard on 16 Jan 2025; terms were not disclosed. Byteboard CEO Sargun Kaur joined Karat. It was Karat's third acquisition — [GeekWire](https://www.geekwire.com/2025/technical-recruiting-startup-karat-makes-third-acquisition-swooping-up-byteboard/); [Karat](https://karat.com/karat-acquires-byteboard/).
  - Byteboard funding before the deal: $5M seed ([Tracxn](https://tracxn.com/d/companies/byteboard/__JuVIoHRgv1FkPUtN-rokrxobFOnVvjvtbEhOjnWO8A4)) versus $13M total ([CB Insights](https://www.cbinsights.com/company/byteboard)). The sources conflict.
  - Byteboard was the closest technical analogue to rubrik: project-based, realistic work-sample interviews instead of algorithm puzzles. It is now part of an employer-paid interviewing service.

**Generalist test libraries (employer pays)**
- **TestGorilla**
  - Funding: $70M Series A in June 2022, co-led by Atomico and Balderton; ~$80–81M total — [TechCrunch](https://techcrunch.com/2022/06/13/testgorilla-scores-70m-for-skills-tests-aiming-to-replace-the-recruitment-resume-dump); [TestGorilla](https://www.testgorilla.com/blog/testgorilla-secures-70m-series-a-funding-to-help-companies-eliminate-hiring-bias).
  - Pricing: Free plan (5 tests), Core ~$215/month and Plus ~$520/month, both billed annually. No new monthly pay-as-you-go plans — [Compono 2026 guide](https://www.compono.com/articles/testgorilla-pricing-buyers-guide-2026). All legacy plans are retired from May 2026 — [TestGorilla support](https://support.testgorilla.com/hc/en-us/articles/9028015083931).
  - Product: added AI readiness and AI fluency assessments — [tech.eu](https://tech.eu/tag/skills-assessment).
  - No funding after 2022 found.
- **Vervoe** — AI-graded "job simulation" style skills tests. Pay & Go plan at $19/month (limited), Growth at $250/month, Enterprise on quote — [Capterra](https://www.capterra.com/p/156174/Vervoe/pricing/). Other sources conflict on the entry price — [Compono](https://www.compono.com/articles/vervoe-pricing-buyers-guide-2026).
- **Adaface** — 500+ tests; every plan includes all proctoring features; free trial with 2 sample tests and 5 credits — [Adaface](https://www.adaface.com/vervoe-alternatives/). List prices not found.
- **Canditech** — entry price quoted as $75/month ([G2](https://www.g2.com/compare/canditech-vs-vervoe)), $150/month ([Testlify](https://testlify.com/vervoe-alternatives/)) or ~$45 ([FirstHR](https://firsthr.app/compare/hiring/pre-employment-assessment)). The sources conflict.
- **Harver / pymetrics** — Harver completed its acquisition of pymetrics (gamified behavioural/soft-skill assessments) in August 2022. Outmatch is also now part of Harver. ETS Capital is linked as an investor — [ETS](https://www.ets.org/ets-capital/news/harver-acquires-pymetrics-further-enhancing-talent-decision-capabilities-across-the-employee-lifecycle.html); [Harver blog](https://harver.com/blog/harver-acquires-pymetrics-ceo-blog/). No 2025–26 deal found.

**AI interviewers and talent marketplaces**
- **HireVue**
  - Acquired Hireguide's technology (agentic AI hiring) on 10 Mar 2026 — [HireVue](https://www.hirevue.com/press-release/hirevue-acquires-hireguide).
  - Launched a voice-based "AI Interviewer" on 18 Jun 2026 that runs two-way voice interviews 24/7 — [HireVue press release](https://www.hirevue.com/press-release/hirevue-launches-ai-interviewer); [PR Newswire](https://www.prnewswire.com/news-releases/hirevue-ai-interviewer-sets-new-enterprise-standard-grounded-in-validated-hiring-science-302803800.html).
  - Also reported (aggregator, unverified): an Assessment Builder in Feb 2026 and a $3.75M BIPA privacy settlement in June 2026 — [Simplify](https://simplify.jobs/c/HireVue).
  - HireVue publishes an annual AI in Hiring report — [HireVue 2026 report (PDF)](https://www.hirevue.com/wp-content/uploads/2026/04/HV_2026_Report_2026-AI-in-Hiring-Report_Web.pdf).
- **Mercor** (AI interviews to vet experts, then places them; now mainly supplies expert data to AI labs)
  - Series B: $100M at a $2B valuation in Feb 2025 — [TechCrunch](https://techcrunch.com/2025/02/20/mercor-an-ai-recruiting-startup-founded-by-21-year-olds-raises-100m-at-2b-valuation).
  - Series C: $350M at a $10B valuation in Oct 2025, led by Felicis, with Benchmark and General Catalyst — [TechCrunch](https://techcrunch.com/2025/10/27/mercor-quintuples-valuation-to-10b-with-350m-series-c/).
  - Reported ~$750M Series D at a $20B valuation in 2026 — [Dealroom](https://dealroom.co/news/171271-mercor-raises-750m-series-d-at-20b-valuation-to-push-into-enterprise-ai). Other outlets describe this only as "talks", so the closing is unconfirmed.
  - Revenue: ~$2B gross run rate by mid-2026 — [Dealroom](https://dealroom.co/news/137121-mercor-doubles-to-2b-gross-revenue-run-rate-as-ai-labs-buy-expert-data/). Sacra estimates ~$760M at end-2025 — [Sacra](https://sacra.com/c/mercor/).
- **micro1**
  - AI recruiter "Zara" interviews candidates in 20+ languages and auto-scores them.
  - $35M Series A at a $500M valuation in Sept 2025, with a $50M ARR run rate at the time — [TechCrunch](https://techcrunch.com/2025/09/12/micro1-a-competitor-to-scale-ai-raises-funds-at-500m-valuation/); [Dataconomy](https://dataconomy.com/2025/09/16/ai-data-startup-micro1-raises-35-million-at-a-500-million-valuation).
  - A reported $100M+ raise at a $4B valuation (Forbes, via [Digg](https://digg.com/ai/uh2s45dp), ~Sept 2026) is unverified.

**Credentials, learning and early-career**
- **Credly (Pearson)** — 100M credentials issued by January 2025 and 150M by November 2026, about 75K new credentials a day — [IT Brief](https://itbrief.com.au/story/pearson-credly-passes-150-million-digital-credentials); [Pearson](https://plc.pearson.com/en-GB/news-and-insights/news/100-million-digital-credentials-issued-through-credly-pearson-fosters-future). Workera auto-issues Credly badges (June 2026) — [Training Industry](https://trainingindustry.com/press-release/workforce-development/workera-launches-credly-integration-to-turn-workforce-skills-into-portable-verifiable-credentials/). Credly issues badges on behalf of organisations; it does not assess skills itself.
- **Accredible** — certificate and badge issuing platform. Entry plan reportedly from $45/month on an annual commitment, priced by recipient — [search summary of Credly/Accredible comparisons](https://info.credly.com/online-badges). This is a weak source; confirm on accredible.com.
- **LinkedIn Skill Assessments** — discontinued. LinkedIn removed badges and data in 2024, saying hirers find examples of applied skills more useful — [LinkedIn Help](https://www.linkedin.com/help/learning/answer/a1690529). Fraud and answer-sharing are cited by secondary sources only — [Hyperclapper](https://www.hyperclapper.com/blog-posts/linkedin-skill-assessment-retired-what-replaced-it).
- **Coursera + Udemy** — the merger closed on 11 May 2026 (0.8 Coursera shares per Udemy share). The combined company claims 290M+ learners and 18K enterprise customers — [Coursera SEC 10-Q](https://www.sec.gov/Archives/edgar/data/0001651562/000165156226000072/cour-20260930.htm); [Coursera blog](https://blog.coursera.org/coursera-and-udemy-are-now-one-company-creating-the-worlds-most-comprehensive-skills-platform/); [Axios](https://axios.com/2026/05/11/coursera-udemy-ai-skills).
- **Forage** (virtual job simulations)
  - EAB acquired Forage (announced 8 Apr 2024). EAB sells it to employers through its Seramount talent brand; students and schools pay nothing — [EAB](https://eab.com/about/newsroom/press/eab-acquires-forage/); [Campus Technology](https://campustechnology.com/articles/2024/04/23/eab-to-acquire-job-simulation-company-forage.aspx).
  - Simulations are self-paced with "no grades and no assessments" — [EAB FAQ via Seramount](https://seramount.com/?p=50394).
  - Over 10M student engagements by August 2025. Employers include Citi, Goldman Sachs, KPMG, BCG and Red Bull. Completers are said to be more than 2x as likely to get an interview and 3x as likely to get an offer (company-reported) — [EAB](https://eab.com/about/newsroom/press/forage-job-simulations-surpass-10-million-student-engagements/).
  - Funding before the acquisition: ~$34.7M total, including a $9.3M Series A (2020) and a $25M Series B (2021, Blackbird) — [CB Insights](https://www.cbinsights.com/company/insidesherpa/financials); [TechCrunch](https://techcrunch.com/2020/09/17/forage-formerly-insidesherpa-raises-9-3-million-series-a-for-virtual-work-experiences).
- **Parker Dewey** (paid micro-internships)
  - The employer sets a fixed project fee, typically $200–$600 ($20–25/hr); the pricing page says $200–800. About 10% goes to Parker Dewey and there is no conversion fee — [Parker Dewey FAQ](https://www.parkerdewey.com/faq); [payment doc](https://info.parkerdewey.com/hubfs/University%20Marketing%20Toolkit/long-version-payment%20(1).pdf).
  - Paid pilot $5,000; annual subscription from $15,000 — [Parker Dewey pricing](https://parkerdewey.com/pricing).
- **Handshake**
  - Estimated ~$1.1B annualised gross revenue by April 2026 (+349% YoY), ~86% of it from AI-training/expert-data work (the "MOVE" fellowship pays experts $100–125/hr) — [Sacra](https://sacra.com/c/handshake/); [Dealroom](https://dealroom.co/news/127345-handshakes-arr-crosses-1b-as-ai-training-revenue-surges/).
  - Last priced valuation: $3.5B (2022) per Sacra versus $1.5B (2021) per [CB Insights](https://www.cbinsights.com/company/handshake/financials). The sources conflict.
- **Multiverse** (apprenticeships) — the only data found is old: $875M valuation (Sept 2021), $220M Series D (June 2022), 2021 revenue $13.5M — [CB Insights](https://www.cbinsights.com/company/multiverse-4/financials). No 2026 data found.

### Inferences
- **Closest to rubrik:**
  - **Forage** is closest on distribution and business model: student-free, employer-paid, realistic tasks, 10M+ engagements. But it explicitly does not grade or verify anything, so it is "experience" rather than a credential.
  - **Byteboard** was closest on method (realistic work samples, rubric-based human grading) but was coding-only, employer-paid, and is now absorbed into Karat.
  - **Vervoe** is the closest generalist: AI-graded job simulations across roles, but sold to employers, with no portable credential for the candidate.
  - No competitor found uses a brief that changes mid-task. This looks like a real methodological difference.
- **Pricing context:** employer-paid SMB tiers cluster at ~$1.2K–$6K/yr, with enterprise tiers at $12K+. Parker Dewey shows employers will pay ~$200–800 per real student project. These figures anchor what Indian recruiters might pay, scaled down for the local market.
- **The money has moved to AI data work:** the biggest valuations in this space (Mercor ~$10–20B, Handshake, micro1) now come from supplying vetted experts to AI labs, not from hiring assessment. A large, verified pool of skilled students is therefore also a potential AI-data supply asset. That is a possible second revenue line for rubrik, and also a sign that these players could move into student credentialing.
- **Incumbent funding has stalled:** HackerRank, CodeSignal and TestGorilla have raised nothing since 2021–22, which suggests investors now favour AI-native hiring models over classic test libraries.

### Gaps
- Karat, HireVue, HackerRank and CodeSignal list prices are not public (enterprise quotes only). Adaface list prices were not found.
- Filtered (filtered.ai) returned no results. It was not covered.
- Google Career Certificates: no 2025–26 updates found in this pass (one search returned none).
- Degreed: not researched because of the tool-call budget.
- Mercor's Series D closing, micro1's $4B round and Handshake's current valuation are all unconfirmed.
- Accredible funding was not found.

## Q2. How platforms responded to generative-AI cheating (2023–2026)

### Takeaway
Three strategies have emerged:
1. **Detect harder:** proctoring plus AI/human suspicion scoring (CodeSignal, Adaface, TestGorilla anti-cheat checklists).
2. **Allow AI and assess how it is used:** HackerRank Chakra, CodeSignal agentic assessments, Codility's AI-chat skill rating, TestGorilla's AI-fluency tests.
3. **Replace tests with AI interviewers:** HireVue AI Interviewer, micro1 Zara, Mercor.

LinkedIn took a fourth path and shut down its assessments entirely.

### Cited Findings
- CodeSignal: cheating attempts more than doubled from 16% to 35% (2024→2025), and reached 40% for entry-level roles. It responds with a Suspicion Score plus human review — [CodeSignal](https://codesignal.com/newsroom/press-releases/codesignal-detection-systems-identify-and-stop-record-high-cheating-attempts-as-assessment-fraud-more-than-doubled-in-2025/).
- HackerRank Chakra allows AI use and observes the process. Flags were 70–80% lower than in traditional tests (vendor-reported) — [TechCrunch](https://techcrunch.com/2026/10/05/hackerranks-ai-interviewer-offers-a-glimpse-into-what-job-interviews-could-become/).
- Codility rates "AI skill level" from the candidate's AI chat, kept separate from the score — [Codility](https://www.codility.com/pricing/).
- CodeSignal launched agentic, AI-assisted coding assessments in April 2026 — [Caplight](https://www.caplight.com/company/codesignal).
- Invisible overlay tools defeat shared-screen checks, and SHRM recommends designing real-time assessments instead — [SHRM Labs](https://www.shrm.org/labs/resources/when-candidates-can-fake-skills-real-time-assessment-design).
- Fabric's analysis of ~20,000 interviews (Jul 2025–Jan 2026) found signs of cheating in 38.5% of candidates. A Blind survey found 20% of US workers secretly used AI in interviews in 2025 — [Built In](https://builtin.com/articles/ai-job-interview-cheating-debate).
- HireVue launched a voice AI Interviewer (June 2026) and, per an aggregator, a fraud-detection feature (Nov 2026, unverified) — [HireVue](https://www.hirevue.com/press-release/hirevue-launches-ai-interviewer); [Simplify](https://simplify.jobs/c/HireVue).
- LinkedIn discontinued its Skill Assessments in 2024 — [LinkedIn Help](https://www.linkedin.com/help/learning/answer/a1690529).
- Public guides for beating CodeSignal proctoring circulate widely (e.g. on DEV.to), which shows how fragile proctoring-only defences are — [DEV](https://dev.to/websterliu/how-to-cheat-on-codesignal-proctored-tests-in-2026-my-tricks-5e9g).

### Inferences
- The industry is converging on "assess the process, not just the output" and on live, adaptive interaction. rubrik's combination of a changing brief and a timed live defence is a cheap way to do the same thing: it needs no webcam proctoring and no full AI voice interviewer.
- Entry-level candidates cheat most (40% attempt rate at CodeSignal). Student credentials are the most exposed to integrity doubts, so integrity signals are essential for rubrik, not a nice-to-have.
- LinkedIn's shutdown is a warning: static MCQ badges lose recruiter trust fast. "Examples of applied skill" is exactly what LinkedIn said hirers want.

### Gaps
- No independent (non-vendor) study found on how well process-based or AI-allowed assessments predict job performance.
- Specific anti-AI measures at Vervoe, Adaface, TestGorilla and Forage were not verified beyond marketing checklists.

## Q3. Market events 2024–2026, and market size

### Takeaway
2024–26 saw consolidation (EAB–Forage, Karat–Byteboard, Coursera–Udemy, HireVue–Hireguide) and huge AI-data valuations (Mercor, Handshake, micro1). Classic assessment vendors raised no new capital. Market-size estimates for "pre-employment testing software" vary by more than 10x depending on how the market is defined.

### Cited Findings
**Timeline**
- Apr 2024 — EAB acquires Forage — [EAB](https://eab.com/about/newsroom/press/eab-acquires-forage/).
- 2024 — LinkedIn removes Skill Assessment badges — [LinkedIn](https://www.linkedin.com/help/learning/answer/a1690529).
- Jan 2025 — Karat acquires Byteboard — [GeekWire](https://www.geekwire.com/2025/technical-recruiting-startup-karat-makes-third-acquisition-swooping-up-byteboard/).
- Feb 2025 — Mercor raises $100M at a $2B valuation; Oct 2025 — Mercor raises $350M at $10B; 2026 — reported $20B round — [TechCrunch](https://techcrunch.com/2025/10/27/mercor-quintuples-valuation-to-10b-with-350m-series-c/); [Dealroom](https://dealroom.co/news/171271-mercor-raises-750m-series-d-at-20b-valuation-to-push-into-enterprise-ai).
- Sept 2025 — micro1 raises $35M at a $500M valuation — [TechCrunch](https://techcrunch.com/2025/09/12/micro1-a-competitor-to-scale-ai-raises-funds-at-500m-valuation/).
- Mar 2026 — HireVue acquires Hireguide technology; Jun 2026 — HireVue launches its AI Interviewer — [HireVue](https://www.hirevue.com/press-release/hirevue-acquires-hireguide).
- Apr 2026 — Handshake passes ~$1B annualised revenue (estimate) — [Dealroom](https://dealroom.co/news/127345-handshakes-arr-crosses-1b-as-ai-training-revenue-surges/).
- Apr 2026 — CodeSignal launches agentic assessments — [Caplight](https://www.caplight.com/company/codesignal).
- May 2026 — Coursera–Udemy merger closes; TestGorilla retires its legacy plans — [SEC](https://www.sec.gov/Archives/edgar/data/0001651562/000165156226000072/cour-20260930.htm); [TestGorilla](https://support.testgorilla.com/hc/en-us/articles/9028015083931).
- Oct 2026 — HackerRank launches Chakra — [TechCrunch](https://techcrunch.com/2026/10/05/hackerranks-ai-interviewer-offers-a-glimpse-into-what-job-interviews-could-become/).
- Nov 2026 — Credly passes 150M credentials — [IT Brief](https://itbrief.com.au/story/pearson-credly-passes-150-million-digital-credentials).

**Market size, 2025 base (definitions differ widely)**
- ~$172M growing to $322M by 2031 — [LP Information](https://marketresearch.com/LP-Information-Inc-v4134/Global-Pre-employment-Testing-Software-39298465).
- $174.5M growing to $454M by 2034 — [The Insight Partners](https://www.theinsightpartners.com/reports/pre-employment-testing-software-market).
- $210M growing to $373M by 2032 — [DIResearch](https://www.marketresearch.com/Deep-Insights-Research-Co-DIR-v4285/Global-Pre-employment-Testing-Software-41704200).
- $291M — [Market Research Forecast](https://www.marketresearchforecast.com/reports/pre-employment-testing-software-21164).
- $2.35B growing to $5B by 2035 — [Wise Guy Reports](https://www.wiseguyreports.com/reports/pre-employment-testing-software-market).
- $3.10B growing to $6.73B by 2034 — [Market Research Future](https://www.marketresearchfuture.com/zh-cn/reports/pre-employment-testing-software-market-38305).

### Inferences
- The narrow "software" estimates (~$170–300M) look too small next to the known revenues of the players: CodeSignal alone is estimated at $50–70M. The ~$2–3B figures, which likely include services and assessment platforms more broadly, are the more defensible number to quote. Whichever figure is used, cite the definition with it.
- The bigger adjacent pools are AI expert-data (Mercor and Handshake each at ~$1–2B run rate) and early-career recruiting. These matter more to rubrik's story than the narrow testing-software TAM.

### Gaps
- Grand View Research and MarketsandMarkets figures for this market were not found in search results.
- No market-size estimate was found for digital credentials or skills verification specifically.

## Q4. The whitespace for rubrik

### Takeaway
No major global player combines all of the following: (a) student-first, free-to-candidate, (b) graded work samples in non-coding skills (Excel, marketing, consulting, design), (c) public, transparent rubrics, (d) an integrity layer suited to the AI era, and (e) a portable, verified credential.

### Cited Findings
- Forage gives students realistic tasks but "no grades and no assessments" — [EAB/Seramount FAQ](https://seramount.com/?p=50394).
- Credly issues 75K credentials a day but relies on issuers to assess skills — [IT Brief](https://itbrief.com.au/story/pearson-credly-passes-150-million-digital-credentials).
- LinkedIn abandoned profile skill badges because hirers wanted applied-skill evidence — [LinkedIn](https://www.linkedin.com/help/learning/answer/a1690529).
- The technical players (HackerRank, CodeSignal, Codility, Karat) focus on coding and are paid by employers per hiring funnel — [Codility pricing](https://www.codility.com/pricing/); [GeekWire](https://www.geekwire.com/2025/technical-recruiting-startup-karat-makes-third-acquisition-swooping-up-byteboard/).
- Entry-level cheating is highest (40%), which erodes trust in unverified student signals — [CodeSignal](https://codesignal.com/newsroom/press-releases/codesignal-detection-systems-identify-and-stop-record-high-cheating-attempts-as-assessment-fraud-more-than-doubled-in-2025/).
- Employers already pay for student work-sample evidence: Parker Dewey's $200–800 projects, and Forage sold via Seramount — [Parker Dewey](https://www.parkerdewey.com/faq); [EAB](https://eab.com/about/newsroom/press/eab-acquires-forage/).

### Inferences
- rubrik's defensible angle: "Forage's distribution model plus Byteboard's grading rigour plus an AI-era integrity layer, with the credential owned by the student." Transparent rubric anchors stand in contrast to black-box AI interviewer scoring (HireVue, micro1), which also carries regulatory and privacy risk, as HireVue's reported BIPA settlement shows.
- **Threats:**
  - Forage/EAB or Handshake could add grading and credentials on top of their existing student reach.
  - HackerRank or CodeSignal could extend agentic assessments to non-coding roles.
  - Coursera+Udemy could bundle assessments with certificates.
  - Mercor, micro1 and Handshake already run AI interviews at scale and hold large expert pools.
- **Opportunity:** a verified student skill pool doubles as a vetted supply of domain experts, which Mercor and Handshake show is highly monetisable.

### Gaps
- No evidence found on whether recruiters trust student-held, third-party skill credentials over employer-run tests. This needs primary research (recruiter interviews).
- No competitor with a changing mid-task brief was found, but the search was not exhaustive.
