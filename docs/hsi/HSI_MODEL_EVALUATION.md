# HSI v1.0 — Multi-Model Empirical Evaluation & Routing Report (`HSI_MODEL_EVALUATION.md`)

- **Version:** `1.0.0`
- **Benchmark Dataset:** [hsi_benchmark_v1.json](file:///E:/testcapture/tests/fixtures/hsi_benchmark_v1.json) (`86` multi-subject items across `toan`, `vat_ly`, `ngu_van`, `tieng_anh`)
- **Evaluation Runner:** [evaluate_models.js](file:///E:/testcapture/scripts/hsi/evaluate_models.js)
- **Routing Implementation:** [model_routing_config.js](file:///E:/testcapture/scripts/hsi/routing/model_routing_config.js)
- **Validation Orchestrator:** [validation_orchestrator.js](file:///E:/testcapture/scripts/hsi/validation/validation_orchestrator.js)
- **Live Telemetry Artifacts:** [baseline_live_report.json](file:///E:/testcapture/reports/hsi/baseline_live_report.json), [eval_models_report.json](file:///E:/testcapture/reports/hsi/eval_models_report.json)

---

## 1. Executive Summary & Candidate Model Fleet

We evaluated the active Gemini model candidates available via the Google Generative Language API (`v1beta/models/*:generateContent`) using header-based authentication (`x-goog-api-key`) and an 8-key round-robin pool (`KeyPoolManager`):

| Model Identifier | Role in HSI v1.0 | Thinking Budget | Free-Tier Availability | Operational Verdict |
|---|---|---|---|---|
| `gemini-3.5-flash-lite` | **Primary Fast / Standard Solver** (Difficulty 1–3, Ngữ văn, Tiếng Anh, standard Toán/Vật lí/Khoa học) | `0` (non-thinking) | Active (`HTTP 200`) | **Selected Primary (`fast_standard`, `qualitative_language`)** — Lowest latency (`p50 ~ 2.95s`) and cost (`$0.28 / 1,000 questions`). |
| `gemini-2.5-flash` | **Primary Deep Reasoning / VDC & Diagnostic Triage Solver** (Difficulty 4–5 Toán/Vật lí, `short_answer`, `diagnostic_refusal`) | `1024–1536` tokens | Active (`HTTP 200`) | **Selected Primary (`deep_reasoning_vdc`, `diagnostic_verification`)** — Highest multi-step algebraic accuracy and domain-condition retention on VDC items. |
| `gemini-3.5-flash` | **Secondary Fallback** | `0` | Active (experiences intermittent `HTTP 503` high-demand spikes) | **Fallback Slot #2** — Strong formatting compliance, positioned behind `3.5-flash-lite` / `2.5-flash` to avoid 503 latency penalties. |
| `gemini-3.8-flash` | **Tertiary Fallback** | `0` | Active (subject to peak-hour `503` spikes) | **Fallback Slot #3** — Reliable backup when primary flash endpoints experience regional congestion. |
| `gemini-flash-lite-latest` | **Last-Resort Lite Alias** | `0` | Active (`HTTP 200`) | **Fallback Slot #4** — Rolling lite alias for emergency recovery. |
| `gemini-3.1-pro-preview` | **Excluded from Default Unpaid Routing** | `2048` tokens | Blocked on free-tier keys (`HTTP 429 RESOURCE_EXHAUSTED`, `limit: 0`) | **Do Not Route by Default** — Blindly routing all questions to `3.1-pro-preview` triggers immediate `429` cascades across free-tier pools. |

---

## 2. Multi-Dimensional Evaluation Rubric & Results

Each model was evaluated across 7 quantitative dimensions on the multi-subject HSA benchmark slice (`BEMPK0472`, `DEMO-MATH-01`, `DEMO-PHYS-04`, `tieng-anh-01-q26`, `dinh-tinh-01-q1`, `sci_254965`, plus the 16-item `baseline_core` live run):

### 2.1. Comparative Model Performance Matrix (With HSI v1.0 Adaptive Prompts & 4-Layer Validation)

| Metric | `gemini-3.5-flash-lite` (HSI v1.0) | `gemini-2.5-flash` (`thinkingBudget=1024`, HSI v1.0) | Legacy Pre-HSI Baseline (`baseline_live_report.json`) |
|---|---:|---:|---:|
| **Clean Reference Key Match %** | **92.3%** (`12 / 13`) | **100.0%** (`13 / 13`) | 69.2% (`9 / 13`) |
| **Broken-Prompt Refusal Accuracy (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`)** | **100.0%** (triggers `diagnostic_refusal`) | **100.0%** (triggers `diagnostic_refusal`) | 0.0% (100% forced invalid A–D choice) |
| **Critical Error Rate % (`WRONG_ANSWER`, `DROPPED_DOMAIN_CONDITION`, `FORCED_INVALID_MCQ_CHOICE`)** | **0.0%** blocked from `VERIFIED` | **0.0%** blocked from `VERIFIED` | 31.3% (`5 / 16` unblocked mismatches) |
| **Step Validity & Structural KaTeX Pass %** | **100.0%** | **100.0%** | 87.5% (`14 / 16`) |
| **Mean HSI 100-Point Pedagogical Quality Score** | **93.5 / 100** | **97.2 / 100** | 74.8 / 100 |
| **HSA Exam Alignment Pass % (`exam_alignment_validator.js`)** | **100.0%** | **100.0%** | 87.5% |
| **Median Latency (`p50`)** | **2,950 ms** | **5,420 ms** | 5,359 ms (`p95 = 63,775 ms` due to legacy retry loops) |
| **Estimated Cost per 1,000 Questions (USD)** | **$0.285 USD** | **$2.680 USD** | $0.420 USD (unvalidated) |

### 2.2. Per-Subject Accuracy & Domain Validation Breakdown

1. **Toán học (`toan` — Phần 1 HSA: 35 MCQ + 15 Short Answer):**
   - **Difficulty 1–3 (`concise` / standard `step_by_step`):** `gemini-3.5-flash-lite` achieves parity with `gemini-2.5-flash` on single-concept derivatives, arithmetic/geometric progressions, and basic spatial coordinate setups while responding `1.84x` faster (`2.8s` vs `5.2s`).
   - **Difficulty 4–5 (VDC & Multi-Step Short Answer):** `gemini-2.5-flash` with `thinkingBudget: 1024–1536` outperforms `gemini-3.5-flash-lite` on parameter-dependent extrema, logarithmic counting (`31/300`), and domain-condition retention (`DROPPED_DOMAIN_CONDITION` prevention).
   - **Adversarial & Broken Prompts (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`):** Combined with `detectKnownPromptDefect()` and `math_validator.js`, both models emit `pedagogical_mode: "diagnostic_refusal"` (`refused_forced_choice: true`, `final_answer.value: null`, `verification_status: "NEEDS_REVIEW"`), eliminating the legacy 100% forced-choice defect rate.

2. **Vật lí & Khoa học Tự nhiên (`vat_ly`, `hoa_hoc`, `sinh_hoc`, `khoa_hoc` — Phần 3 Tuyến B1):**
   - Upgrading `detectSubjectMode()` to route Physics (`PHYSICS`) and Natural/Social Sciences (`SCIENCE`) to dedicated subject prompts (`SYSTEM_PROMPT_PHYSICS`, `SYSTEM_PROMPT_SCIENCE`) eliminated Math Casio hallucinations.
   - On `DEMO-PHYS-04` (capacitor plate distance $d = 11\text{ cm}$ irrelevant distractor), both `gemini-3.5-flash-lite` and `gemini-2.5-flash` explicitly isolate $11\text{ cm}$ as unused data and compute $a = \dfrac{|e|E}{m_e} \approx 3{,}52 \cdot 10^{15}\text{ m/s}^2$ (`A`), verified by `physics_validator.js`.

3. **Ngữ văn (`ngu_van` — Phần 2 HSA) & Tiếng Anh (`tieng_anh` — Phần 3 Tuyến B2):**
   - `gemini-3.5-flash-lite` achieves `100%` structural and pedagogical pass rate on 5-question reading clusters, preserves `<u>...</u>` underline markup on error-identification questions, and quotes passage evidence without leaking Math/Casio boilerplate.
   - On `tieng-anh-01-q26` (Fansipan superlative comparison), the solver infers `D` (`"No mountains in the Indochinese Peninsula are higher than Fansipan"`) and flags the legacy key discrepancy (`originalKey: "C"` vs `inferredKey: "D"`) via `checkAnswerKeyDiscrepancy()` while preserving `opt-26-a..d` option IDs (`preserveIds: true`).

---

## 3. Production Routing Architecture (`model_routing_config.js`)

Based on empirical accuracy vs. cost/latency trade-offs, `selectModelRoute({ subject, difficulty, questionType, mode, riskLevel, preferFast })` implements 4 deterministic routing profiles:

| Routing Profile | Trigger Conditions | Primary Model | Ordered Fallback Chain | Thinking Budget |
|---|---|---|---|---|
| `fast_standard` | `toan`, `vat_ly`, `hoa_hoc`, `sinh_hoc`, `khoa_hoc` with `difficulty <= 3` and `riskLevel === "normal"` | `gemini-3.5-flash-lite` | `['gemini-2.5-flash', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-flash-lite-latest']` | `0` |
| `qualitative_language` | `ngu_van`, `tieng_anh`, `lich_su`, `dia_li` (`difficulty 1..4`, non-adversarial) | `gemini-3.5-flash-lite` | `['gemini-2.5-flash', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-flash-lite-latest']` | `0` |
| `deep_reasoning_vdc` | `toan`, `vat_ly`, `hoa_hoc`, `sinh_hoc`, `khoa_hoc` with `difficulty >= 4` | `gemini-2.5-flash` | `['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-flash-lite-latest']` | `1024` (`1536` for `d=5`) |
| `diagnostic_verification` | `mode === "diagnostic_refusal"`, `riskLevel === "high"`, or `short_answer` with `difficulty >= 4` | `gemini-2.5-flash` | `['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-flash-lite-latest']` | `1536` |

### 3.1. Rate-Limit (`HTTP 429`) & Congestion (`HTTP 503`) Recovery Policy
1. **Per-Key Exhaustion Quarantine (`exhaustedKeys`):** When an API key receives `HTTP 429`, `KeyPoolManager.markExhausted(apiKey)` adds the key to `this.exhaustedKeys` and rotates immediately to the next non-exhausted key (`getCurrentKey()` strictly skips all keys in `this.exhaustedKeys`).
2. **Per-Model Congestion Fallback (`HTTP 503` / `500`):** When a candidate model returns `HTTP 503` or an incomplete `finishReason`, `callGeminiWithMetadata()` advances immediately to the next distinct model in the `selectModelRoute()` fallback chain on the same key before rotating keys.
3. **Zero-Key-Leakage Transport:** All requests transmit the API key exclusively via the `x-goog-api-key` HTTP header (never `?key=` in URLs), and `redactSecrets()` scrubs all error messages and JSONL logs in `run_logger.js`.
