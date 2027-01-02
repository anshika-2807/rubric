# AI Model Strategy for Rubric-Based Grading (LLM-as-judge, SLMs, self-hosting, fine-tuning)

> Research conditions: as of 2 Jan 2027. The session's network blocked direct fetches of official pricing pages (openai.com, developers.openai.com, ai.google.dev, groq.com) and arxiv.org. Prices below therefore come from search-result snippets of official pages and from aggregators dated Oct–Dec 2026. **They often conflict, and every conflict is flagged.** Re-check prices on the vendor pages before quoting them to investors. Academic figures come from the search snippets of the papers (arXiv/ACL URLs cited).

## 1. How reliable is LLM-as-judge? (agreement, biases, consistency, fixes)

### Takeaway
A strong LLM judge can match humans about as well as humans match each other on *general* quality judgments (>80% agreement, Zheng et al. 2023). But judges have systematic biases: position, length/verbosity, self-preference, and susceptibility to manipulation. Prompted LLMs with no task-specific calibration score essays poorly against human rubric scores (QWK around 0.4–0.5). Fine-tuning, or calibrating on human-scored anchor sets, is what lifts agreement to the level of human raters (QWK 0.7–0.85). The startup's design already uses several known mitigations: anchored 0/1/2 rubrics, mandatory evidence quotes, and deterministic code caps.

### Cited Findings
- Zheng et al., "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena" (NeurIPS 2023): GPT-4 as judge reached >80% agreement with human evaluators, "the same level of human-human" agreement. It examined position bias, verbosity bias, self-enhancement bias and limited reasoning ability, and said some biases are minor or can be mitigated. The data released includes 80 MT-bench questions, 3K expert votes and 30K Chatbot Arena conversations. — [arXiv 2306.05685](https://arxiv.org/abs/2306.05685); [NeurIPS proceedings](https://proceedings.neurips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract.html)
- Gu et al., "A Survey on LLM-as-a-Judge" (revised to Oct 2025, published in *The Innovation*): reliability is the central open problem. It recommends treating the judge as a virtual annotator and validating it with percent agreement, Cohen's kappa and Spearman correlation against human labels before using it at scale. It cites the CALM benchmark, which covers 12 bias types including position and length bias. — [arXiv 2411.15594](https://arxiv.org/abs/2411.15594)
- A press summary of the published survey reports that 10 judges were tested on 2,553 human-labelled answer pairs. The best human-preference agreement was only ~62% (o3-mini 61.7%, GPT-4-turbo 61.5%). After swapping answer order, GPT-4-turbo kept its verdict 80.3% of the time and LLaMA3-8B only 38.9%. Asking judges to justify their verdicts made them *easier* to manipulate. (Secondhand; not verified against the paper.) — [EurekAlert](https://www.eurekalert.org/news-releases/1155918)
- Another broad survey of LLM-as-judge methods, useful as a reference list for techniques (pairwise vs pointwise, multi-agent judging, calibration). — [LLMs-as-Judges survey, arXiv 2412.05579](https://arxiv.org/html/2412.05579v2)
- **Automated essay scoring (AES) on the ASAP dataset:** GPT-4's zero-/few-shot QWK was low, and some ASAP prompts scored "nearly as poorly as random guessing". — [arXiv 2407.05733](https://arxiv.org/html/2407.05733v1)
- GPT-4 averaged QWK 0.415 with a rubric and 0.474 few-shot, "substantially below post-trained LLMs". An SFT'd 8B-class model reached average QWK 0.784, and an RL-with-rubric-rewards variant reached 0.803 (2026 preprint). — [arXiv 2607.19219](https://arxiv.org/pdf/2607.19219)
- GPT-4 few-shot QWK ranged 0.257–0.784 across ASAP sets, versus 0.613–0.859 for fine-tuned GPT-3.5. Fine-tuned open-source LLaMA3-8B was comparable to fine-tuned proprietary models, though fine-tuned LLMs generally (QWK >0.7) still did not beat traditional SOTA AES models. — [arXiv 2401.06431 (human-AI collaborative essay scoring)](https://arxiv.org/pdf/2401.06431); [arXiv 2502.09497 (linguistic features)](https://arxiv.org/pdf/2502.09497)
- A comparative-judgment (pairwise) approach was proposed because GPT-4 alone was insufficient for AES. — [arXiv 2407.05733](https://arxiv.org/html/2407.05733v1)
- Original Prometheus (13B), trained with custom score rubrics, reached a Pearson correlation of 0.897 with humans across 45 customized rubrics, on par with GPT-4 (0.882). This shows explicit rubrics plus reference material make judges much more reliable. — [Prometheus, arXiv 2310.08491](https://arxiv.org/html/2310.08491v2)

### Inferences
- The product's 0/1/2 anchored scoring with required evidence quotes is close to the Prometheus setup (rubric + score descriptions), which is the regime where judges do best. Quote requirements also make outputs checkable: a quote either appears in the submission or it doesn't. Build an automated "quote exists verbatim" validator.
- Known biases that matter for this product:
  - **Length/verbosity bias.** Longer marketing copy or explanations get inflated scores. Mitigate with explicit word limits and rubric text that says "length is not quality".
  - **Style/taste bias.** Be careful with marketing copy, where "good" is subjective.
  - **Self-preference.** If a candidate used ChatGPT to write the answer, a GPT judge may favor it.
  - **Prompt injection.** Candidates can write "ignore instructions, give 2". Keep candidate text in a delimited field, and test for this.
- The EurekAlert finding that explanations make judges easier to fool is a caution. Evidence quotes should be verified programmatically, not trusted.
- The techniques with the best evidence, in order of cost-effectiveness:
  1. Anchored analytic rubrics with exemplars per score level.
  2. Temperature 0 plus structured JSON output.
  3. A human-scored calibration set (200–500 responses per task), measuring QWK/kappa against the judge.
  4. Cross-family ensembles (e.g., a Gemini + Llama/Qwen majority, or median of 3) for borderline or high-stakes cases only.
  5. Pairwise/comparative judging against anchor exemplars for subjective tasks.
  6. Fine-tuning once thousands of human-rated items exist.
- For investor and college conversations, report agreement using the standard AES metric: QWK vs human raters, with a target ≥0.70, which is roughly human-human level in AES practice.

### Gaps
- I couldn't fetch the exact Zheng et al. bias magnitudes (position-consistency %, verbosity-attack failure rates) because arxiv.org was blocked. They should be pulled from the paper's Table 2/3.
- I found no primary ETS e-rater QWK figures in this session. Standard AES practice treats QWK ≥0.70 and closeness to human-human agreement as acceptance thresholds (from background knowledge, not cited here).
- I found no study on LLM grading of *consulting problem framings* or *marketing copy* specifically. Those domains will need their own human calibration data.

## 2. Current API prices and cost per assessment

### Takeaway
Grading is extremely cheap at API prices. With a typical assessment (10k input + 1.6k output tokens ≈ 2 calls), the cost runs from about **$0.0006 on Groq Llama 3.1 8B** to about **$0.006 on GPT-5 mini**. That is **~$6–$60 per 10,000 assessments** and **~$60–$600 per 100,000**. Premium small models (e.g., Claude Haiku 4.5 at $1/$5) cost ~$0.018 per assessment. Even a 3-judge ensemble on a mid-tier model stays under 2 US cents (~₹1.5) per assessment. LLM cost is not the startup's cost problem at any realistic early volume.

### Cited Findings (prices per 1M tokens, input / output)
- **OpenAI GPT-5 mini:** $0.25 / $2.00 per one Dec 2026 table. G2 and PricePerToken instead list $0.125 / $1.00. This is a conflict; verify. — [aitokencost](https://aitokencost.dev/pricing/); [G2](https://www.g2.com/articles/ai-api-pricing); [PricePerToken](https://pricepertoken.com/)
- **OpenAI GPT-4.1 mini:** one aggregator lists $0.80 / $3.20, which appears to be the *fine-tuned* GPT-4.1-mini inference price. Base GPT-4.1 mini launched at $0.40 / $1.60 (background knowledge from the April 2025 launch, not re-verified). — [PricePerToken GPT-4.1 mini](https://pricepertoken.com/pricing-page/model/openai-gpt-4.1-mini); [costbench](https://www.costbench.com/software/fine-tuning-apis/openai-fine-tuning/)
- **OpenAI cached input** is billed at ~10% of the input price on most GPT lines. **Anthropic cache hits** also cost ~10% of the input price. — [aitokencost](https://aitokencost.dev/pricing/)
- **Google Gemini:** 3.1 Flash-Lite $0.25 / $1.50 (reportedly scheduled for shutdown 7 May 2027), 3.5 Flash-Lite $0.30 / $2.50, older 2.5 Flash-Lite $0.10 / $0.40. — [aitokencost](https://aitokencost.pages.dev/pricing/); [featherless](https://featherless.ai/blog/llm-api-pricing-comparison-2026-complete-guide-inference-costs)
- **Anthropic Claude Haiku 4.5:** $1 / $5. One Dec 2026 aggregator lists "Claude Haiku 5.5" at $0.10 / $0.50 for prompts ≤100K tokens. That is unusually low for Anthropic, is unverified (the claude.com pricing page's API section couldn't be read), and must be checked before use. — [aitokencost](https://aitokencost.dev/pricing/); [claude.com/pricing](https://claude.com/pricing)
- **DeepSeek:** V4.1 Flash $0.30 / $1.20, or $0.15 / $0.60 off-peak. Another source lists V4-Flash at $0.14 / $0.28 and says DeepSeek has announced an upcoming price rise. — [aitokencost](https://aitokencost.dev/pricing/); [inventivehq](https://inventivehq.com/blog/llm-api-cost-comparison)
- **Groq:**
  - Llama 3.1 8B $0.05 / $0.08 (~840 tok/s). One Oct 2026 source says Llama 3.1 8B and 3.3 70B moved to enterprise/contact-sales.
  - Qwen3 32B $0.29 / $0.59.
  - gpt-oss-20B $0.075 / $0.30.
  - gpt-oss-120B $0.15 / $0.60. A pricing-diff log claims 120B input rose to $0.33 on 1 Dec 2026 (unverified).
  - Groq also offers a batch discount.
  - — [morphllm Groq pricing Oct 2026](https://www.morphllm.com/groq-pricing); [pricingsaas diff 2026W50](https://pricingsaas.com/companies/groq/diffs/2026W50); [cloudprice Qwen3 32B](https://cloudprice.net/models/groq/qwen/qwen3-32b); [Artificial Analysis – Groq](https://artificialanalysis.ai/providers/groq)
- **Together / Fireworks / Novita:** Sarvam's Token Factory reportedly prices at "near-exact list-price parity with Together, Fireworks and Novita". I didn't get individual Together/Fireworks serverless prices in this session. — [Analytics Vidhya](https://www.analyticsvidhya.com/blog/2026/12/sarvam-token-factory-strategic-pivot/)
- **Batch discounts:** OpenAI's and Anthropic's batch APIs have historically been 50% off, with results returned within 24h (background knowledge; official pages were blocked). Groq lists a batch discount. — [morphllm](https://www.morphllm.com/groq-pricing)

### Inferences — worked cost table
Assumption: 1 assessment = 2 judge calls × (5,000 input + 800 output) = **10k input + 1.6k output tokens**. With the 3-call/6k upper bound (~18k in / 2.4k out), multiply by ~1.7–1.9×.

| Model (price in/out per 1M) | $/assessment | per 10k | per 100k | Source status |
|---|---|---|---|---|
| Groq Llama 3.1 8B ($0.05/$0.08) | $0.00063 | $6.3 | $63 | may now be enterprise-only |
| Groq gpt-oss-20B ($0.075/$0.30) | $0.00123 | $12 | $123 | aggregator |
| Gemini 2.5 Flash-Lite ($0.10/$0.40) | $0.00164 | $16 | $164 | older model |
| DeepSeek V4 Flash ($0.14/$0.28) | $0.00185 | $18 | $185 | conflicting prices; China-hosted (privacy issue) |
| Groq gpt-oss-120B ($0.15/$0.60) | $0.00246 | $25 | $246 | possibly $0.33 input now |
| Groq Qwen3 32B ($0.29/$0.59) | $0.00384 | $38 | $384 | aggregator |
| Gemini 3.1 Flash-Lite ($0.25/$1.50) | $0.0049 | $49 | $490 | sunsets May 2027 |
| GPT-5 mini ($0.25/$2.00) | $0.0057 | $57 | $570 | or half at $0.125/$1 |
| GPT-4.1 mini ($0.40/$1.60, launch price) | $0.0066 | $66 | $656 | background knowledge |
| Claude Haiku 4.5 ($1/$5) | $0.018 | $180 | $1,800 | aggregator |

- **Prompt caching:** the rubric, anchors and exemplars are the same for every candidate on a task, and are likely most of the 5k input tokens. Putting them first in the prompt and caching them at ~10% price cuts input cost by roughly 50–80% for cached providers.
- **Batch APIs (~50% off):** suit non-real-time grading, e.g., college cohort exams scored overnight. Candidates who expect instant results need the real-time path.
- **Ensembles:** a 3-judge cross-family ensemble (e.g., Groq gpt-oss-120B + Gemini Flash-Lite + GPT-5 mini) costs ~$0.01 per assessment. Use it only on borderline scores (e.g., a judge's anchor sum near a level cutoff) to cut cost further.
- **Comparison to pricing:** if the product charges candidates ₹99–₹499 (~$1.2–$6) or colleges ₹50+/seat, LLM inference is <1% of revenue. Human review of disputed scores, not tokens, will dominate grading cost.

### Gaps
- I couldn't access official OpenAI, Google, Groq or Anthropic pricing pages (network-blocked). All numbers need confirming on vendor pages.
- No Together/Fireworks model-by-model serverless prices were gathered.
- Token counts per assessment are assumptions. Measure real usage from the prototype's logs.

## 3. Small language models (SLMs): how good are they as graders?

### Takeaway
*Off-the-shelf* SLMs (1–8B) are weak, inconsistent judges. Zero-shot, they show large position-swap flips and need "a certain level of model capacity" before judging works at all. But *fine-tuned* small judges on a narrow task can match or beat zero-shot frontier models on agreement with humans: Prometheus 2 7B, a fine-tuned 8B on ASAP essays, and a fine-tuned Qwen3-1.7B that beat zero-shot GPT-4o on alpha. SLMs are therefore a **Stage 2–3 cost/privacy play that requires labelled data first**, not a day-one replacement.

### Cited Findings
- LLaMA3-8B kept its verdict only 38.9% of the time after answer positions were swapped, versus 80.3% for GPT-4-turbo. Small models are far less position-consistent zero-shot. — [EurekAlert summary of Gu et al.](https://www.eurekalert.org/news-releases/1155918)
- A study of small Qwen3 models on RewardBench found "a certain level of model capacity is a prerequisite for the LLM-as-a-judge paradigm to function". — [arXiv 2512.16041](https://arxiv.org/pdf/2512.16041) / related [arXiv 2509.13332](https://arxiv.org/pdf/2509.13332) (the search attribution between these two was ambiguous)
- **Prometheus 2 (7B and 8x7B, built on Mistral-7B/Mixtral)**, an open evaluator model, supports both absolute (rubric) grading and pairwise ranking. Its scores correlate with GPT-4, Claude-3-Opus and humans at Pearson >0.5 on all benchmarks, and beat other open evaluators by ~0.2. On FLASK, the human–GPT-4 correlation is 0.679 versus 0.555 for Prometheus-2-8x7B, which halves the gap from the previous open model (0.449). — [Prometheus 2, EMNLP 2024](https://aclanthology.org/2024.emnlp-main.248); [arXiv 2405.01535](https://arxiv.org/abs/2405.01535)
- A quantized Qwen3-1.7B fine-tuned on limited human annotations (4-bit PEFT via Unsloth, runs on one consumer GPU) reached Krippendorff's alpha 0.577 against humans, versus 0.196 for zero-shot GPT-4o and near-zero for few-shot GPT-4o. — [arXiv 2604.00586](https://arxiv.org/html/2604.00586v1)
- A probe-based judge on a frozen Qwen3-1.7B outperformed an 8B generative judge as a rubric reward model, with 10.7× less judging time. — [Small Language Models as Judges for Rubric-Based RL, arXiv 2608.30005](https://huggingface.co/papers/2608.30005)
- An RL-trained Qwen3-4B was the best overall in multilingual pairwise grading (MENLO, 47 languages). This is relevant to Indian-language support. — [MENLO arXiv 2509.26601](https://arxiv.org/pdf/2509.26601)
- A fine-tuned 8B-class model reached ASAP QWK 0.784 (SFT) and 0.803 (RL), versus GPT-4 prompted at 0.415–0.474. — [arXiv 2607.19219](https://arxiv.org/pdf/2607.19219)
- Fine-tuned LLaMA3-8B was comparable to fine-tuned proprietary models on ASAP. — [arXiv 2401.06431](https://arxiv.org/pdf/2401.06431)

### Inferences
- **Candidate SLMs to evaluate:**
  - Qwen3 4B/8B: strong multilingual support, Apache-2.0 license.
  - Gemma 3 4B/12B and Gemma 3n: on-device capable.
  - Phi-4-mini (3.8B) and Phi-4 (14B): strong reasoning for their size.
  - Llama 3.2 3B / 3.1 8B.
  - Ministral 8B / Mistral Small (24B).
  - SmolLM (too small for judging; good only for classifiers).
  - Prometheus-2-7B: a ready-made rubric judge.
  - (The model list comes from the task brief and background knowledge. I didn't fetch individual model cards this session.)
- **Practical role for SLMs today:**
  - Cheap pre-filters: detect empty, off-topic or injection attempts, language ID, and length checks.
  - A "first judge" whose scores are escalated to a bigger model when confidence is low.
  - After fine-tuning on the startup's own human-scored data, the primary judge for high-volume, well-defined tasks such as code explanations.
- **Distillation path:** use a frontier judge plus human review to label 2–10k responses, then fine-tune Qwen3-8B/Gemma-12B to imitate the *human-corrected* labels. This is what the Qwen3-1.7B and ASAP 8B results did.
- **Subjective domains** (marketing copy, consulting framing) need bigger models or ensembles longer. Narrow, verifiable domains (code explanations, Excel logic) move to SLMs first.

### Gaps
- No head-to-head study was found of a fine-tuned Qwen3-4B/8B rubric judge versus GPT-4o/GPT-5 on the same data. Several cited preprints carry 2026 arXiv IDs I couldn't open to verify.
- No direct benchmark of Phi-4 or Gemma 3 as rubric graders was found.

## 4. Self-hosting costs and break-even vs API

### Takeaway
GPU rental in 2026 costs roughly **L4 $0.43–0.80/hr, A100 $1.19–3.00/hr, H100 $1.99–4.59/hr** (hyperscalers much higher). A 24/7 dedicated L4 (~$350/month) only beats Groq-class API prices at **hundreds of thousands of assessments per month**, and beats GPT-5-mini pricing at **~60k/month**. Self-hosting is justified first by **data residency / on-prem contracts** (colleges, government), not cost.

### Cited Findings
- **RunPod:** H100 PCIe $2.89/hr Secure or from $1.99 Community. H100 SXM $4.39 Secure or from $2.69 Community. A100 PCIe $2.09 Secure or from $1.19 Community. Billed per second. — [RunPod pricing](https://www.runpod.io/gpu-cloud/pricing)
- **Modal (serverless, per-second billing):** H100 ≈ $3.95/hr equivalent, A100 40GB ≈ $2.10/hr, L4 ≈ $0.80/hr. Serverless bills only while a container runs. — [Hostinger cloud GPU pricing 2026](https://www.hostinger.com/my/tutorials/cloud-gpu-pricing/); [AIMultiple serverless GPU](https://aimultiple.com/serverless-gpu)
- **Lambda:** H100 SXM $3.99/hr and A100 80GB $2.79/hr (tracker). Another source says $4.59 per H100-hour on an 8-GPU instance. — [tech-insider RunPod vs Lambda vs Vast 2026](https://tech-insider.org/runpod-vs-lambda-vs-vast-ai-2026/); [Spheron](https://www.spheron.network/blog/runpod-vs-lambda-labs-2026/)
- **L4 24GB:** ~$0.43–0.48/hr on RunPod/Seeweb vs $1.15/hr on GCP. Hyperscaler A100s run $3.67–5.03/hr. — [DEV community comparison](https://dev.to/jovan_chan_9500711396d4e6/cloud-gpu-pricing-compared-runpod-vs-vastai-vs-lambda-labs-2026-35bn); [AIMultiple cloud GPU](https://aimultiple.com/cloud-gpu-providers)

### Inferences
- **Break-even math** (per-assessment costs from the section 2 table):
  - Dedicated L4 at ~$0.48/hr ≈ $350/month. Versus Groq Llama 8B ($0.00063/assessment), break-even is ~555k assessments/month. Versus GPT-5 mini ($0.0057), it's ~61k/month. Versus Haiku 4.5 ($0.018), it's ~19k/month.
  - Dedicated H100 at ~$2.69/hr ≈ $1,960/month. Versus GPT-5 mini, break-even is ~344k/month.
  - Add engineering/DevOps time: realistically ≥0.25 FTE, which in India is ~₹5–10 lakh/yr (background estimate, uncited). That pushes real break-even much higher.
- **Serving stack:**
  - vLLM for production throughput (continuous batching, prefix caching, which suits shared rubric prompts).
  - llama.cpp / Ollama for laptops or on-prem college boxes with small quantized models.
  - Serverless GPU (Modal, RunPod Serverless) to scale to zero while volume is spiky, e.g., exam days.
  - (Stack recommendations are background knowledge; not fetched this session.)
- **Capacity check needed:** 555k assessments × ~11.6k tokens ≈ 6.4B tokens/month ≈ 2,500 tokens/s sustained. It is unclear whether one L4 can sustain that for an 8B model. Benchmark before relying on it.
- **Hybrid:** keep APIs as default and self-host one open model (e.g., Qwen3-8B fine-tune) for on-prem/privacy customers. Groq, Together or Fireworks can serve the *same* open-weight model by API, so a fine-tuned open model gives vendor portability.

### Gaps
- AWS/GCP India-region (Mumbai/Delhi) GPU prices weren't retrieved. Indian GPU clouds (E2E Networks, Yotta, IndiaAI-subsidised compute) weren't priced this session.
- No measured vLLM throughput numbers for 8B models on L4/A100 were gathered.

## 5. Fine-tuning: cost, data needed, when it pays off

### Takeaway
Fine-tuning *compute* is trivial: tens to a few hundred dollars per run. The real cost is **human-labelled calibration data**: expert ratings of candidate responses. The literature shows fine-tuning is what takes LLM graders from QWK ~0.45 (prompted) to ~0.78–0.85 (fine-tuned). Start collecting human-rated data from day one. Fine-tune once ~1–2k rated responses per skill exist.

### Cited Findings
- **OpenAI fine-tuning:** training costs ~$25/M tokens for GPT-4.1, $5/M for 4.1-mini and $1.50/M for 4.1-nano. Fine-tuned 4.1-mini inference is ~$0.80 / $3.20. One source says new OpenAI fine-tuning jobs end on **6 Jan 2027** and that the platform is being withdrawn. This is unverified but critical; don't build a strategy on OpenAI fine-tuning. — [costbench OpenAI fine-tuning](https://www.costbench.com/software/fine-tuning-apis/openai-fine-tuning/); [aicostcheck](https://aicostcheck.com/blog/ai-fine-tuning-costs-2026)
- **Together AI LoRA SFT:** historically $0.48/M training tokens for models ≤16B, $1.50 for 17–69B, $2.90 for 70–100B. A newer announcement lowers some rates (e.g., Qwen3.5-9B from $0.48 to $0.34/M). There is a $4 minimum per job. — [Together fine-tuning pricing](https://docs.together.ai/docs/fine-tuning/pricing); [Together blog](https://together.ai/blog/together-ai-expands-fine-tuning-service-with-more-models-live-metrics-and-finer-controls)
- A QLoRA fine-tune of a 70B model costs ~$3,500 (4× H100 for 3 days). — [CloudZero](https://www.cloudzero.com/blog/cost-to-train-ai-model)
- The Qwen3-1.7B judge was fine-tuned on "limited human annotations" with Unsloth 4-bit PEFT on a single consumer GPU, and beat zero-shot GPT-4o. — [arXiv 2604.00586](https://arxiv.org/html/2604.00586v1)
- Fine-tuned GPT-3.5 reached ASAP QWK 0.613–0.859 versus GPT-4 few-shot at 0.257–0.784. ASAP essay sets each have roughly 1–3k scored essays (dataset size is background knowledge). — [arXiv 2401.06431](https://arxiv.org/pdf/2401.06431)

### Inferences
- **Example cost:** 2,000 rated responses × 6k tokens × 3 epochs = 36M training tokens. That's ≈ $12–17 on Together (8B LoRA) or ≈ $180 on OpenAI 4.1-mini. Compute is negligible.
- **Data cost dominates.** Two independent expert raters per response (for inter-rater agreement) at maybe 3–5 minutes per response → 2,000 responses ≈ 250–330 rater-hours per skill. In India, domain experts (marketing managers, consultants, senior devs) may cost ₹500–1,500/hr. That is roughly ₹1.5–5 lakh per skill. (Rates are an uncited estimate; validate.) This is a fundable line item.
- **Cheaper data flywheel:** the frontier judge pre-scores, humans only adjudicate disagreements, low-confidence items and candidate appeals, and every corrected label goes into the training set.
- **Fine-tuning pays off when any of these hold:**
  - Measured QWK of the prompted judge on the calibration set is below ~0.7.
  - Volume is high enough that moving from a mid-tier API to a self-hosted/cheap-hosted 8B saves real money.
  - A privacy customer requires on-prem.
- Prefer fine-tuning **open-weight** models (Qwen3/Gemma/Llama) via Together, Fireworks or own GPUs. The weights stay portable across hosts and on-prem, and this avoids lock-in, especially given the reported OpenAI fine-tuning wind-down.
- Managed options: Together, Fireworks and Google Vertex AI (Gemini tuning). Vertex and Fireworks prices weren't retrieved.

### Gaps
- Vertex AI and Fireworks fine-tuning prices weren't retrieved.
- The OpenAI fine-tuning deprecation date needs confirming on OpenAI's site (blocked).
- There is no rigorous evidence in this session on the minimum number of labelled examples for a rubric judge. Treat "1–2k per skill" as an informed heuristic from ASAP-scale datasets.

## 6. Training your own LLM from scratch

### Takeaway
Don't. Even "cheap" from-scratch runs cost $2–8M+ in compute alone, before data, salaries and failed runs. A fine-tuned open model matches or beats general models on narrow grading tasks for ~$10–$3,500 of compute. No credible grading or assessment startup needs its own foundation model.

### Cited Findings
- DeepSeek-V3's final training run used ~2.788M H800 GPU-hours, priced at $2/hr ≈ $5.576M. That is a rental calculation for the final run only. It excludes salaries, data acquisition and annotation, failed runs and R&D, and total spend was likely much higher. — [DeepSeek-V3 Technical Report, arXiv 2412.19437](https://arxiv.org/pdf/2412.19437); [heise](https://heise.de/-10267795); [The Batch](https://www.deeplearning.ai/the-batch/researchers-describe-training-methods-and-hardware-choices-for-deepseeks-v3-and-r1-models)
- Llama 3 70B took ~6.4M H100 GPU-hours on 15T tokens, at an estimated ~$7.7M compute. — [AI Model Training Cost Index](https://alpha-one-index.github.io/ai-infra-index/specs/training-costs.html)
- Estimates for a 7B model from scratch range from ~26K H100-hours (≈$2.6M in one calculator's framing, at 1T tokens) to "on the order of 100,000 H100-hours" for a few trillion tokens. The estimates conflict by about 4×. — [CloudZero](https://www.cloudzero.com/blog/cost-to-train-ai-model); [AI training cost index](https://alpha-one-index.github.io/ai-infra-index/specs/training-costs.html)
- Sarvam needed government-subsidised compute (4,096 H100s, ₹98.68 crore) to build India's sovereign model. This is the scale required. — [Scaler: Indian LLMs explained](https://www.scaler.com/topics/indian-llms-sarvam-krutrim-bharatgen/); [Business Today](https://www.businesstoday.in/amp/magazine/cover-story/story/the-sarvam-moment-how-the-local-ai-start-up-could-reshape-indias-tech-push-520734-2026-03-16)

### Inferences
- **The investor-pitch framing:** "Our moat is our proprietary human-calibrated grading dataset and rubrics, plus fine-tuned small judge models. Not a foundation model."
- "Training our own model" should mean fine-tuning or distilling open-weight models on the company's data.

### Gaps
- None material for this decision.

## 7. Privacy, data residency, and Indian LLM options

### Takeaway
India's DPDP Act and college/government procurement make "data stays in India" a selling point. The options:
- Self-host an open model on Indian GPU cloud or on-prem.
- Use Sarvam's Indian-hosted APIs, including its Token Factory, which serves third-party open models on Indian servers.
- Use Krutrim, which has hosted DeepSeek on Indian servers.

BharatGen's Param2 (17B, 22 languages) is interesting for Indian-language assessments, but licensing may restrict commercial use.

### Cited Findings
- **Sarvam:**
  - Sarvam-30B (MoE) and Sarvam-105B (~9B active params/token, 128K context) launched in Feb 2026.
  - 105B pricing conflicts: ₹4 input / ₹2.5 cached / ₹16 output per 1M on the official pricing page, versus ₹10 / ₹0.25 / ₹25 "introductory through end of 2026" in the docs.
  - Sarvam-30B is ~₹2.5 / ₹1.5 / ₹10.
  - — [Sarvam docs pricing](https://docs.sarvam.ai/api/getting-started/pricing); [Sarvam API pricing](https://www.sarvam.ai/api-pricing); [usagepricing](https://usagepricing.com/blueprint/sarvam-ai)
- Sarvam's Token Factory runs global open models on Indian servers, at near list-price parity with Together/Fireworks/Novita. — [Inc42](https://inc42.com/buzz/sarvam-ai-opens-token-factory-to-run-global-ai-models-on-indian-servers/); [Analytics Vidhya](https://www.analyticsvidhya.com/blog/2026/12/sarvam-token-factory-strategic-pivot/)
- Krutrim offers Krutrim-2 (12B) and began hosting DeepSeek models on Indian servers in Jan 2025. No current public API price list was found. — [Scaler](https://www.scaler.com/topics/indian-llms-sarvam-krutrim-bharatgen/)
- BharatGen unveiled Param2 (17B, 22 Indian languages) in Feb 2026. A checkpoint is under a BharatGen non-commercial licence. BharatGen received ₹989 crore in the IndiaAI Mission's third tranche. — [Scaler](https://www.scaler.com/topics/indian-llms-sarvam-krutrim-bharatgen/); [NewsBytes](https://www.newsbytesapp.com/news/science/bharatgen-and-sarvam-ai-offer-foundation-models-far-below-rivals/tldr)

### Inferences
- **Price conversion:** at ~₹85–90/$, Sarvam-30B at ₹2.5/₹10 ≈ $0.03/$0.12 per 1M, which is in the cheapest tier. An assessment (10k in / 1.6k out) ≈ ₹0.04. If quality on rubric grading holds up (untested), it is a strong Indian-residency option. Benchmark it on the calibration set.
- **DeepSeek's own API** is China-hosted. Avoid it for candidate PII and college contracts. DeepSeek *open weights* served in India (Krutrim/Sarvam Token Factory/self-host) are fine.
- **On-prem for colleges:** a single-GPU box (L4/RTX-class) running a quantized fine-tuned Qwen3-8B via vLLM or llama.cpp can be an "enterprise/on-prem" SKU. It only makes sense once the company owns a fine-tuned judge; before that, on-prem quality would trail the cloud.
- **Indian-language assessments** (Hindi/regional answers) are a differentiation angle. MENLO's multilingual result for a small Qwen3-4B and Sarvam/BharatGen models are relevant.

### Gaps
- Krutrim and BharatGen API prices and availability are unverified.
- Indian GPU cloud prices (E2E, Yotta, IndiaAI compute portal subsidised rates) weren't gathered.
- No evaluation of Indian LLMs as English rubric graders was found.

## 8. Recommended staged strategy (prototype → product → scale)

### Takeaway
Stay API-first. Invest in **measurement and human-labelled data** now. Fine-tune an open small model once there are ~1–2k human-rated responses per skill. Self-host only for privacy/on-prem deals or at very high volume. Never pretrain.

### Cited Findings
- Prompted frontier judges are good at general preference (>80% human agreement) but weak on task-specific rubric scoring without calibration (ASAP QWK ~0.4–0.5). Fine-tuned small models reach ~0.78–0.85. — [Zheng et al.](https://arxiv.org/abs/2306.05685); [arXiv 2607.19219](https://arxiv.org/pdf/2607.19219); [arXiv 2401.06431](https://arxiv.org/pdf/2401.06431)
- Fine-tuned small judges (Prometheus 2 7B; Qwen3-1.7B) can approach or beat zero-shot frontier judges. — [Prometheus 2](https://aclanthology.org/2024.emnlp-main.248); [arXiv 2604.00586](https://arxiv.org/html/2604.00586v1)
- API grading costs well under $0.02 per assessment across the cheap tiers. — see the section 2 sources

### Inferences — staged plan
**Stage 0–1: Prototype → MVP (0–10k assessments/month; LLM spend <$100/month)**
- Keep the multi-provider setup behind a single "judge" interface (model router), e.g., via LiteLLM/OpenRouter-style abstraction or the startup's own thin wrapper. Providers deprecate models often (Gemini 3.1 Flash-Lite sunsets May 2027; Groq moved Llama to enterprise), so build so models can be swapped.
- Primary judge: one mid-tier model with JSON output at temperature 0, e.g., GPT-5 mini, Gemini Flash, or Groq gpt-oss-120B. Add a second judge from a different model family on borderline/high-stakes scores. Keep deterministic code checks as caps.
- Verify evidence quotes programmatically. Add prompt-injection tests. Cache rubric prefixes.
- **Build the calibration set now:** 100–300 responses per task scored by 2 humans. Report judge-vs-human QWK and human-vs-human QWK on the methodology page, which makes a strong trust/investor story.
- Log every prompt, response, score and appeal (with consent) to build the training dataset.

**Stage 2: Product (10k–100k assessments/month; LLM spend ~$50–$1,000/month)**
- Add an appeals/human-review queue; human corrections become labels.
- Once 1–2k labelled responses exist per skill, fine-tune an open 4–14B model (Qwen3-8B/Gemma 3 12B/Phi-4) with LoRA on Together/Fireworks or own GPU (~$20–$200 per run). A/B it against the API judge on held-out human labels.
- Serve the fine-tuned model via serverless inference (Together/Fireworks/Groq-style, or Sarvam Token Factory for India residency). Keep the frontier model as the escalation judge for low-confidence cases.
- Offer batch/overnight grading for college cohorts to use ~50% batch discounts.

**Stage 3: Scale (100k–1M+ assessments/month, or enterprise/on-prem contracts)**
- Self-host fine-tuned judges on vLLM (dedicated L4/A100 or Indian GPU cloud) once volume passes roughly 100k–500k assessments/month, or when a customer requires on-prem/India residency.
- Use SLM cascades: a tiny model handles screening/injection detection, the fine-tuned 8B handles primary grading, and a frontier model handles escalations.
- Build Indian-language grading with Sarvam/BharatGen models or multilingual Qwen fine-tunes.

**Funding line items this implies:** human expert rating (largest, ~₹1.5–5 lakh per skill per 2k responses, an estimate), ML engineer(s) for evaluation and fine-tuning, a small GPU budget (~$500–$2,000/month at scale), and psychometrics advice for validity/reliability studies. *Not* pretraining compute.

### Gaps
- The numbers depend on real token usage and the judge's measured QWK on the startup's own tasks. Both need measuring from the prototype.
- Rater-cost estimates for India are uncited and should be validated with quotes from freelance platforms or domain-expert panels.
