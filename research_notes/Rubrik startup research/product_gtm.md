# Product, User Flows, Monetization and Go-To-Market for Rubrik (student-first skill verification, India)

Research date: 2 Jan 2027. Prices change often; many figures below come from third-party aggregators, and that is flagged where it applies. I looked up about 23 sources with search. I did not fetch full pages for most of them, so figures come from search-result summaries of the cited pages.

## 1. User flows in comparable products (students, recruiters, colleges)

### Takeaway
The closest product analogue is Forage: free, employer-branded job simulations that students discover on their own, then share, and that feed hiring funnels. On the college side, India already has entrenched placement-cell software: Superset (600+ colleges) and Unstop. Handshake's "university pays, brings its student roster, employers follow" flywheel is the best-documented three-sided model.

### Cited Findings
- **Forage (student flow):** free, self-paced "job simulations" designed by employers; universities promote them to students as career exploration ([UW Career blog, Aug 2026](https://careers.uw.edu/blog/2026/08/05/forage-build-real-skills-with-employer-designed-job-simulations-5/); [Forage](https://www.theforage.com/)).
- **Forage (employer proof):** at one unnamed Fortune 500 bank, simulation completers were 9% of applicants but got 70% of offers, with 100% offer acceptance ([Forage employers, "Why Forage"](https://employers.theforage.com/post/why-forage)). Forage's student blog is more conservative: completers are "3–4x more likely to be hired" by partners ([Forage blog](https://theforage.com/blog/?p=267)). All of these are vendor-reported and correlational, with no independent audit.
- **Handshake (three-sided flow):** free for students; most employers use a free tier; universities pay about $8,000/yr for career-services software, which brings their student rosters onto the platform and attracts employers. Employers pay for premium features (per-job billing, Talent Engagement Suite), and paid job promotion in student feeds was rolling out in early 2026 ([Sacra on Handshake](https://sacra.com/research/handshake); [pin.com Handshake pricing](https://www.pin.com/blog/handshake-pricing/)). These are third-party estimates.
- **Superset (Indian college / TPO dashboard):** an official campus placement portal for 600+ colleges in India, including BITS Pilani, IIM Ahmedabad and SRM. It claims 22% higher placement conversions and 80% time saved on tracking (vendor claims). It was acquired by Great Learning in 2022 ([joinsuperset.com university](https://joinsuperset.com/university.html); [Indian Startup Times deep dive, FY25 revenue ₹10.8 Cr](https://www.indianstartuptimes.com/?p=29614)). Pricing is not public.
- **Unstop:** started with inter-collegiate competitions for college students and then broadened into hiring and assessments. FY25 revenue was ₹33.1 Cr (up 50.7% from ₹21.9 Cr), with a net loss of ₹12.8 Cr ([Inc42 Unstop financials](https://inc42.com/company/unstop/financials/)).
- **Credly (credential-sharing model):** badges can be shared in a few clicks to LinkedIn, Twitter/X, Facebook, email, websites and email signatures ([Emory Credly FAQ](https://ece.emory.edu/policies/badges.php); [G2 review](https://www.g2.com/survey_responses/credly-review-7866361)). Credly reports 48M+ badge earners and 650K+ credentials shared per month ([Credly Acclaim](https://info.credly.com/acclaim)). Pearson, its owner, reports 100M badges issued ([Pearson](https://plc.pearson.com/en-GB/news-and-insights/blogs/100-million-ways-pearson-has-fuelled-learning-economy)).
- **Duolingo English Test (DET, trusted-test flow):** a single at-home attempt costs US$70 (the price since Feb 2025, same in every country). A two-test bundle is $118, with a +$40 faster-results add-on ([Wikipedia DET](https://en.wikipedia.org/wiki/Duolingo_English_Test); [Cialfo](https://www.cialfo.co/blog/?p=1494); [duolingoguides](https://duolingoguides.com/?p=7310)). Older India pages still show $59 (₹5,310), so sources conflict ([Collegedunia](https://collegedunia.com/exams/duolingo/duolingo-english-test-fees)). Duolingo reportedly gives 10,000+ fee waivers a year through partners ([duolingoguides](https://duolingoguides.com/?p=7310); secondary source).

### Inferences
- The target student flow is **discover (free, branded task) → take (30 min) → instant score + rubric feedback → share link/badge to LinkedIn → paid retake or extra skills**. Forage shows students will do unpaid work samples when they carry employer branding and career signal.
- Credly's numbers show that share-to-LinkedIn is the main distribution loop for credentials. One-click LinkedIn "Add to Licenses & Certifications", plus OG images on share links (already built in the prototype), should be treated as core growth features.
- DET's bundle and add-on pricing (2-pack, speed add-on) maps directly to "retake packs" and "priority grading / live defence slot" upsells.
- On the college side Rubrik should **integrate with or sit beside Superset/Unstop rather than replace them**. A TPO dashboard that shows "verified skill readiness per batch" is a differentiator that placement portals do not provide.

### Gaps
- I found no public detail on how recruiters search and filter on Wellfound, Mercor or Internshala (filters, verified badges), and no sourced UX write-up. A hands-on product teardown is recommended.
- Unstop's college-product pricing and Superset's pricing are not public.

## 2. Monetization models and real price points

### Takeaway
Global B2B assessment SaaS sells at roughly USD 1,600–5,000+/yr (TestGorilla) and USD 79–529/month (HackerRank). Indian recruiter tools charge about ₹10k+/month or around 8% of CTC on placements. Indian students do pay for career outcomes, but the ceiling is low: roughly ₹900–₹2,000 for resume services and about ₹1,800–₹2,000 for a yearly Unstop Pro. College per-student licences run about ₹2,000–₹5,000 per student per year.

### Cited Findings
**B2B assessment SaaS (employers)**
- TestGorilla has a free plan plus Core at about $1,620–1,704/yr and Plus at about $4,800/yr. Monthly pay-as-you-go is no longer offered to new customers, and legacy plans were retired as of May 2026 ([TestGorilla support: legacy plans](https://support.testgorilla.com/hc/en-us/articles/9028015083931); [Compono 2026 guide](https://www.compono.com/articles/testgorilla-pricing-buyers-guide-2026); [G2](https://www.g2.com/products/testgorilla/pricing)). Third-party figures conflict.
- HackerRank, as of Sep 2026: Starter $79/mo billed annually ($99 monthly), Pro $419/mo annually ($529 monthly), extra attempts $20 each, Enterprise custom ([noon.ai 2026](https://www.noon.ai/blog/articles/327-hackerrank-pricing-2026)). Older listings show Starter $165–199 and Pro $375–449 ([G2](https://www.g2.com/products/hackerrank/pricing); [PricingSaaS](https://pricingsaas.com/companies/hackerrank)).

**Recruiter access / placement fees (India)**
- Cutshort's "Freedom Plan" starts at ₹10,000/month, flat by company size with unlimited postings and unlocks. Assisted sourcing costs 8.33% of offered CTC ([Cutshort](https://cutshort.io/instahyre-alternatives); [Cutshort Freedom plan blog](https://cutshort.io/blog/startup-hiring/introducing-freedom-plan-pay-for-value-not-for-accessing-millions-of-resumes)). Third-party listings put it at ₹12,970/month ([Betterteam](https://www.betterteam.com/in/cutshort)) or ₹1.5 lakh/yr ([G2](https://www.g2.com/compare/cutshort-vs-instahyre)).
- Instahyre prices by recruiter seat and quotes on request. Cutshort estimates ₹8k–15k+ per seat per month, but that is a competitor's estimate ([Betterteam Instahyre](https://www.betterteam.com/in/instahyre); [Cutshort](https://cutshort.io/instahyre-alternatives)).
- **Mercor** (reference for a vetted-talent marketplace): $614M gross revenue in H1 2026, about 91% from OpenAI and Anthropic. It claimed a $2B annualised gross run rate in June 2026 ([aiweekly](https://aiweekly.co/alerts/mercor-books-614m-in-h1-2026-leaning-on-openai-anthropic); [Dealroom](https://dealroom.co/news/137121-mercor-doubles-to-2b-gross-revenue-run-rate-as-ai-labs-buy-expert-data/); [Sacra](https://sacra.com/c/mercor/)). Contractor pay is 60–70% of gross per Sacra. The take rate is undisclosed; a "~35%" figure circulates but is unverified ([usagepricing](https://usagepricing.com/blueprint/mercor)).
- **Handshake** pivoted heavily to AI training data: about $80M of about $280M 2025 annualised revenue by Sacra's estimate, and later estimates near $1B gross AI revenue ([Sacra](https://sacra.com/c/handshake/)).

**College SaaS (India, per-student)**
- TalkDrill: ₹1,999 or ₹4,899 per student per year plus GST, flat regardless of batch size ([TalkDrill](https://www.talkdrill.com/organization/colleges/pricing/)).
- Kerala ASAP (government) industry-readiness module: ₹2,535 per candidate on-campus (42 hrs) or ₹2,415 hybrid ([ASAP Kerala](https://asapkerala.gov.in/?p=1987)).
- Other vendors: a one-time ₹2,000 placement package ([Nexthire](https://nexthire.odoo.com/student)); PrepInsta partners with 100+ institutes ([CXOToday](https://cxotoday.com/media-coverage/prepinsta-joins-forces-with-100-educational-institutes-to-drive-student-upskilling-and-placement-success-across-india/)); FacePrep sells to TPO offices and government skilling bodies ([FacePrep](https://faceprep.in/for-institutions/)).
- Caution: one Bengaluru engineering college charged students a share of CTC as a "placement fee" ([HRKatha](https://www.hrkatha.com/news/engineering-college-charges-part-of-ctc-as-placement-fee-from-students)). Colleges often pass costs on to students.

**What Indian students actually pay for**
- Unstop Pro launched at ₹1,999/yr (early bird ₹1,799). A later page shows ₹10,999/yr with a ₹6,599 offer, so the current price is unclear ([Outlook Startup](https://startup.outlookindia.com/sector/saas/unstop-launches-subscription-membership-unstop-pro-news-9537); [Unstop blog](https://unstop.com/blog/upgrade-your-career-with-unstop-pro)).
- Naukri FastForward resume writing from about ₹890, with expert writing at about ₹1,950, and frequent 20–25% discounts ([Naukri fresher resume](https://resume.naukri.com/resume-writing-for-freshers-entry-level); [gravity.fast comparison](https://gravity.fast/blog/naukri-fastforward-vs-job-scout/)).
- Internshala Trainings: courses around ₹25k per one GrowthX case study (dated, unverified), with "placement guarantee" courses that refund if there is no placement within 6 months ([GrowthX](https://growthx.club/proof-of-work/e-learning/internshala/monetization-project-----internshala|661eb84a9ed805ffde349840); [Internshala MERN page](https://trainings.internshala.com/mern-stack-course-with-placement/)). Company-wide FY25 revenue was ₹44.1 Cr with a net loss of about ₹11 Cr. upGrad acquired it for about ₹100 Cr (Feb 2026) ([Indian Startup Times](https://www.indianstartuptimes.com/startup-deep-dive/internshala-deep-dive/); [YourStory](https://yourstory.com/2026/02/ronnie-screwvala-highlights-very-big-fit-upgrad-buys-internshala)).
- The DET at $70 (about ₹5,800) shows students pay more when a test **unlocks a gate they need**, such as admission or a visa ([Wikipedia](https://en.wikipedia.org/wiki/Duolingo_English_Test)).

**Credential issuing**
- Credly: custom quotes. One AWS Marketplace package is 1,000 badges for $6,000 ($6/badge) a year ([AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-wenjftwqdwkqc); [Credly pricing](https://info.credly.com/pricing-ppc)).

### Inferences
- **Recommended pricing stack (hypothesis for testing, not sourced):**
  - **Students:** first attempt free per skill, with retakes at about ₹99–199 each or packs. An optional "Verified+" tier (live defence, proctoring, permanent verified badge) at about ₹299–499 sits well under Unstop Pro and resume-writing price points. DET-level pricing (about ₹5,000+) works only once employers *require* the credential, which is a later-stage option.
  - **Colleges:** ₹300–1,500 per student per year for batch assessment plus a TPO readiness dashboard. This undercuts ₹2,000–5,000 training vendors because Rubrik measures rather than trains, and lets colleges bundle it into existing placement-training budgets.
  - **Employers:** free share-link viewing (demand-side liquidity). Paid plans around ₹5k–15k/month for search, filtering and custom assessments, in line with Cutshort/Instahyre. An optional success fee of about 4–8% of CTC for hires through the pool.
- The Mercor and Handshake pivots suggest a **secondary revenue option**: graded student work samples and rubric data have value (e.g., as evaluation data for AI), but this needs explicit consent and DPDP Act compliance.
- Pass-through of fees to students by colleges is common, but it is reputationally risky. Keep student fees transparent.

### Gaps
- I found no verified current prices for Unstop's employer or college plans, Internshala employer plans or Naukri Campus.
- No source gave an Indian student willingness-to-pay survey specifically for skill certificates. This needs primary research, such as a Van Westendorp survey with 100+ students.

## 3. Two-sided marketplace cold start

### Takeaway
Most successful marketplaces started by constraining the market and focusing on the *scarce* side. For Rubrik the scarce side early on is credible **demand** (employers who trust the credential), while student supply can be seeded cheaply through colleges, competitions and ambassadors.

### Cited Findings
- In Lenny Rachitsky's interviews, nearly every marketplace narrowed its initial market to reach critical mass faster. About 80% started with the supply side, but in 3 of 17 cases demand was the constraint (e.g., Rover) ([Lenny's Newsletter, Part 2](https://www.lennysnewsletter.com/p/how-to-kickstart-and-scale-a-marketplace-business---part-2-cracking-the-chicken); summarised by [Rework](https://resources.rework.com/libraries/marketplace-growth/supply-first-vs-demand-first)). The top marketplaces used a median of about 2 growth levers for the first side.
- Unstop's origin was inter-collegiate competitions, a cheap way to aggregate students ([Inc42](https://inc42.com/company/unstop/financials/)).
- Unstop's Campus Ambassador Program (2025-26) offers a certificate, a pre-placement interview and internships with a ₹10,000 stipend ([Unstop CA programme](https://unstop.com/internships/unstop-campus-ambassador-program-2025-26-unstop-1468434/amp)).
- Handshake built the student supply by selling to universities, whose rosters then attracted employers ([Sacra](https://sacra.com/research/handshake)).
- Forage co-brands simulations with employers and distributes them through university career centres ([UW](https://careers.uw.edu/blog/2026/08/05/forage-build-real-skills-with-employer-designed-job-simulations-5/); [Barry University](https://www.barry.edu/en/cel/forage-job-simulations/)).

### Inferences
- **Suggested sequence:**
  1. **Constrain** to one city or cluster (e.g., 10–20 tier-2 engineering and commerce colleges) and 2–3 skills with the most hiring demand (Excel/analyst, Python, marketing copy).
  2. **Seed students through college TPOs** (free pilot batch assessment with a readiness report) plus **campus ambassadors**, paid in stipends, certificates and PPIs like Unstop.
  3. **Run "skill challenges"** (Unstop-style competitions) co-branded with 3–5 startup employers who commit to interview the top X%. This gives students a reason to attempt and gives employers a reason to view results.
  4. **Recruit 20–50 SMB and startup hiring managers** (the people who feel the pain of screening freshers) as a design-partner "employer advisory board".
- Gen Z distribution on Instagram and LinkedIn: shareable score cards and "brief changed mid-task" challenge clips fit the format. I found no sourced benchmarks on this.

### Gaps
- I found no India-specific published cold-start case study for an assessment marketplace, and no Instagram/LinkedIn Gen Z conversion benchmarks.

## 4. Building trust and credibility for a new credential

### Takeaway
DET is the template: a cheap at-home test won acceptance by publishing validity research, including university-partner predictive-validity studies, and by winning name-brand acceptances. Forage's employer case studies ("9% of applicants → 70% of offers") show the outcome data recruiters respond to.

### Cited Findings
- A DET predictive-validity study (UCL/York, *Language Testing* 2023) found DET scores predict first-year grades, but DET-admitted students had lower success than the IELTS/TOEFL groups. The study was funded by Duolingo ([UCL news](https://www.ucl.ac.uk/news/2023/apr/duolingo-english-test-can-predict-international-students-first-year-academic-performance); [White Rose eprint](https://eprints.whiterose.ac.uk/215856)).
- A later University of Hawai'i study of 397 students found similar academic performance across test groups (as reported by Duolingo) ([DET blog](https://blog.englishtest.duolingo.com/does-the-duolingo-english-test-predict-academic-success)).
- 90% of Canada's top universities (by international enrolment) accept DET for undergraduate admission ([Times Higher Education](https://www.timeshighereducation.com/student/blogs/duolingo-english-test-2025-accepted-countries-schools-visas)).
- Forage publishes hire-conversion case studies ([Forage employers](https://employers.theforage.com/post/why-forage)).
- Internshala's "placement guarantee" messaging draws user complaints that it is "just resume assistance" ([Internshala review page](https://trainings.internshala.com/mern-stack-course-with-placement/)). Overpromising erodes trust.

### Inferences
- **Trust playbook for Rubrik:**
  - Public rubrics and methodology (already in the prototype).
  - An inter-rater reliability study (LLM score vs 2–3 human expert graders; report agreement numbers).
  - A predictive-validity pilot with 3–5 employers, tracking on-the-job or interview performance of hires against Rubrik scores.
  - A named employer advisory board.
  - Transparent anti-cheating evidence (live defence pass rates).
  - Hire-outcome tracking through share-link analytics and follow-up surveys.
- Fund a university or academic partner study early, but disclose the funding (DET's studies are Duolingo-funded and critics note it).
- Never promise placement. Promise evidence.

### Gaps
- I found no published validity or reliability studies for LLM-graded work-sample assessments in hiring. This may be an opening for Rubrik to be first.

## 5. Key metrics and unit economics

### Takeaway
There are no reliable public CAC/LTV benchmarks for Indian edtech or hiring startups, so Rubrik must set its own baselines. Public financials show comparable Indian platforms are small and loss-making (Unstop ₹33 Cr revenue / ₹12.8 Cr loss; Internshala ₹44 Cr / about ₹11 Cr loss; Superset ₹10.8 Cr). That argues for capital efficiency.

### Cited Findings
- Unstop FY25: ₹33.1 Cr revenue, ₹12.8 Cr loss ([Inc42](https://inc42.com/company/unstop/financials/)).
- Internshala FY25: ₹44.1 Cr revenue, about ₹11 Cr loss; acquired at about 2.27x revenue ([Indian Startup Times](https://www.indianstartuptimes.com/startup-deep-dive/internshala-deep-dive/); [StartupFeed](https://startupfeed.in/?p=4829)).
- Superset FY25 revenue ₹10.8 Cr ([Indian Startup Times](https://www.indianstartuptimes.com/?p=29614)).
- Handshake: most of its 750k+ employers are on the free tier ([pin.com](https://www.pin.com/blog/handshake-pricing/)). Monetisation is concentrated in universities and large employers.

### Inferences
- **Metric tree** (definitions are my suggestions):
  - **Students:** signup → assessment start (activation) → completion rate (30-min task, mid-task brief change) → pass rate by skill → live-defence completion → share rate (% who create a link) → share-link views per credential → retake/paid conversion.
  - **Recruiters:** share-link view → profile contact rate → interview rate → hire rate (the north-star for trust) → employer repeat usage.
  - **Colleges:** pilot → paid conversion, % of batch assessed, renewal.
  - **Economics:** LLM/grading cost per assessment against revenue per assessment (this must stay well below ₹10–20 for a ₹99 retake to be viable).
- Revenue multiples for Indian career platforms look low (Internshala at about 2.3x revenue). Investors will want a path to profitability, not just user counts.

### Gaps
- There are no sourced CAC/LTV benchmarks for Indian edtech or hiring. Commonly quoted rules of thumb (LTV:CAC ≥ 3) are generic SaaS heuristics, not India-specific data.
- I found no benchmarks for assessment completion rates or share-link view rates.

## 6. Lessons from Indian edtech and hiring failures and pivots

### Takeaway
The recurring failure pattern is growth funded by VC cash ahead of proven efficacy and unit economics (Byju's, Lido), models built around pandemic behaviour, and overpromised outcomes. Hiring and edtech players that survived pivoted toward B2B or AI-data revenue (Pesto's team to Scale AI, Handshake AI, Mercor).

### Cited Findings
- Byju's: mass layoffs (2,500 in Oct 2022, with more than 7,000 sector-wide), repeatedly delayed financial reports and governance problems. Cornell argues investors chased unicorns instead of "proving efficacy" ([Cornell Business](https://business.cornell.edu/news/2024/07/01/what-investors-should-learn-from-fall-edtech-unicorn-byjus/); [Inc42](https://inc42.com/?p=362694)).
- Unacademy cut about 10% of staff (about 350) in 2022 and froze raises. Its CEO later said Byju Raveendran "did not listen to anyone" ([Inc42 2022 review](https://inc42.com/features/indian-edtech-startups-byjus-unacademy-vedantu-2022-review/); [Inc42](https://inc42.com/?p=464927)).
- Lido Learning shut down in Feb 2022 after expected funding failed. Staff went unpaid for about 2 months, it filed for insolvency at the NCLT, and its live small-group class model lost relevance after schools reopened ([Entrackr](https://entrackr.com/2022/02/exclusive-ronnie-screwvala-backed-lido-learning-shuts-down-operations/); [YourStory](https://yourstory.com/2022/09/lido-learning-insolvency-bankruptcy-edtech-startup-ronnie-screwvala); [Outlook Startup](https://startup2.outlookindia.com/analysis/hubris-apathy-mismanagement-is-lido-s-bankruptcy-a-wake-up-call-for-other-edtechs--news-6333)).
- Pesto: an ISA model (17% of salary for 3 years, capped at ₹20 lakh) that pivoted to AI-driven remote-developer recruiting. FY25 revenue fell 62% to about ₹4.1 Cr, and Scale AI hired the team in June 2025, after which it shut down ([TechCrunch](https://techcrunch.com/2025/06/02/scale-ai-hires-team-behind-remote-developer-recruiting-platform-pesto-ai); [Indian Startup Times](https://www.indianstartuptimes.com/startup-deep-dive/pesto-deep-dive/)). Claims that ISA defaults alone killed it come from low-quality sources.
- Handshake cut about 15% of its US recruiting staff while reorienting around AI ([Sacra](https://sacra.com/c/handshake/)).

### Inferences
- **Lessons for Rubrik:**
  1. Prove efficacy (the validity studies above) before scaling marketing spend.
  2. Keep burn low. Comparable Indian platforms are ₹10–45 Cr revenue businesses, so a huge raise is not justified early.
  3. Avoid outcome guarantees and aggressive sales tactics toward students and parents (Byju's reputational damage).
  4. Diversify revenue across colleges, employers and students so no single side's budget cycle can sink the company.
  5. Watch concentration risk: Mercor gets about 91% of revenue from two customers.
  6. Regulatory: the DPDP Act and minors are not an issue for college students, but consent for data reuse is.

### Gaps
- My search surfaced mostly 2022–2024 coverage for Byju's and Unacademy. I did not verify their 2025–2026 status (Byju's insolvency outcome, Unacademy's current state).
