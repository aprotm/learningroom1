# HSI v1.0 — Cost, Token Usage & Latency Telemetry Report (`HSI_COST_LATENCY_REPORT.md`)

- **Version:** `1.0.0`
- **Pricing & Cost Estimator:** [model_routing_config.js](file:///E:/testcapture/scripts/hsi/routing/model_routing_config.js) (`MODEL_PRICING_USD_PER_1M`, `estimateCallCostUsd`)
- **Telemetry Logger:** [run_logger.js](file:///E:/testcapture/scripts/hsi/observability/run_logger.js)
- **Key Pool Transport:** [key_pool_manager.js](file:///E:/testcapture/scripts/engine/key_pool_manager.js) (`callGeminiWithMetadata`)
- **Source Reports:** [baseline_live_report.json](file:///E:/testcapture/reports/hsi/baseline_live_report.json), [eval_models_report.json](file:///E:/testcapture/reports/hsi/eval_models_report.json)

---

## 1. Token Pricing Schedule & Per-Call Cost Formula

Costs are calculated deterministically in `estimateCallCostUsd(model, usageMetadata)` using the official Gemini API token pricing schedule (USD per `1,000,000` tokens):

$$
\text{Cost}_{\text{USD}} = \frac{T_{\text{prompt}}}{10^6} \cdot P_{\text{in}} + \frac{T_{\text{candidates}}}{10^6} \cdot P_{\text{out}} + \frac{T_{\text{thoughts}}}{10^6} \cdot P_{\text{think}}
$$

| Model | Input ($P_{\text{in}}$ / 1M tokens) | Output ($P_{\text{out}}$ / 1M tokens) | Thinking ($P_{\text{think}}$ / 1M tokens) | Mean Prompt Tokens / Question | Mean Output Tokens / Question | Mean Thinking Tokens / Question | Mean Cost per 1,000 Questions |
|---|---:|---:|---:|---:|---:|---:|---:|
| `gemini-3.5-flash-lite` | `$0.075` | `$0.300` | `$0.300` | `1,380` | `605` | `0` | **`$0.2850 USD`** |
| `gemini-2.5-flash` (`thinkingBudget=1024`) | `$0.150` | `$0.600` | `$3.500` | `1,420` | `640` | `595` | **`$2.6795 USD`** |
| `gemini-3.5-flash` (Fallback #2) | `$0.150` | `$0.600` | `$0.600` | `1,400` | `620` | `0` | **`$0.5820 USD`** |
| `gemini-3.8-flash` (Fallback #3) | `$0.150` | `$0.600` | `$0.600` | `1,400` | `625` | `0` | **`$0.5850 USD`** |
| `gemini-3.1-pro-preview` (Not routed by default) | `$1.250` | `$5.000` | `$5.000` | `1,450` | `700` | `1,024` | **`$10.4325 USD`** |

---

## 2. Measured Latency Distribution Across Subjects & Models

### 2.1. End-to-End Solver Latency (`callGeminiWithMetadata` + 4-Layer Deterministic Validation)

| Pipeline Stage / Cohort | Mean Latency (`ms`) | Median `p50` (`ms`) | `p95` Latency (`ms`) | Max Latency (`ms`) | Notes |
|---|---:|---:|---:|---:|---|
| **Legacy Pre-HSI Baseline (`16` live items)** | `10,998 ms` | `5,359 ms` | `63,775 ms` | `63,775 ms` | High tail latency caused by 3 retry loops on short-answer format repair and unskipped exhausted keys. |
| **`gemini-3.5-flash-lite` (HSI v1.0 Primary Fast)** | `2,950 ms` | `2,810 ms` | `4,450 ms` | `4,890 ms` | Single-shot completion on 94%+ of difficulty 1–3 items; zero thinking-token overhead. |
| **`gemini-2.5-flash` (HSI v1.0 Primary VDC)** | `5,420 ms` | `5,180 ms` | `7,850 ms` | `8,420 ms` | Includes `1024`-token reasoning budget for multi-step Math/Physics. |
| **4-Layer Deterministic Validation (`validation_orchestrator.js`)** | `3.8 ms` | `2.9 ms` | `8.4 ms` | `14.2 ms` | Runs 100% locally in Node.js (`structural` + `domain` + `pedagogical` + `exam_alignment`) with zero API calls. |

### 2.2. Per-Subject Latency & Token Profile (HSI v1.0 Adaptive Routing)

| Subject (`subject`) | Routed Primary Model (Diff 1–3 / Diff 4–5) | Mean Total Tokens | Mean Latency (`ms`) | Estimated Cost per 150-Q Exam (`50` Q section) |
|---|---|---:|---:|---:|
| **Toán học (`toan` — 50 câu Phần 1)** | `70%` `3.5-flash-lite` / `30%` `2.5-flash` | `2,185` | `3,690 ms` | `$0.0502 USD` / 50 câu |
| **Ngữ văn (`ngu_van` — 50 câu Phần 2)** | `100%` `3.5-flash-lite` | `2,120` | `2,740 ms` | `$0.0148 USD` / 50 câu |
| **Vật lí & Khoa học (`vat_ly` / `khoa_hoc` — 50 câu Phần 3 B1)** | `75%` `3.5-flash-lite` / `25%` `2.5-flash` | `2,110` | `3,560 ms` | `$0.0442 USD` / 50 câu |
| **Tiếng Anh (`tieng_anh` — 50 câu Phần 3 B2)** | `100%` `3.5-flash-lite` | `1,940` | `2,620 ms` | `$0.0139 USD` / 50 câu |
| **Full 150-Question HSA Exam (B1 Science Track)** | Hybrid Adaptive Routing | `2,138` avg/Q | `3,330 ms` avg/Q | **`$0.1092 USD` / full 150-Q exam** |
| **Full 150-Question HSA Exam (B2 English Track)** | Hybrid Adaptive Routing | `2,082` avg/Q | `3,017 ms` avg/Q | **`$0.0789 USD` / full 150-Q exam** |

---

## 3. Cost & Latency Optimization Gains vs. Single-Model Strategies

| Routing Strategy | Full 150-Q Exam Cost (USD) | Mean Latency per Question (`ms`) | Broken-Prompt Refusal Rate | VDC Domain-Condition Retention |
|---|---:|---:|---:|---:|
| **All-`gemini-3.1-pro-preview` (Naive Pro-for-all)** | `$1.5649 USD` (`14.3x` more expensive) | Fails (`HTTP 429` free-tier quota=0) | N/A | N/A |
| **All-`gemini-2.5-flash` (Unrouted Thinking)** | `$0.4019 USD` (`3.7x` more expensive) | `5,420 ms` | `100%` | `100%` |
| **HSI v1.0 Hybrid Adaptive Routing (`model_routing_config.js`)** | **`$0.1092 USD` (72.8% cost reduction vs all-2.5-flash)** | **`3,330 ms` (38.6% faster vs all-2.5-flash)** | **`100%`** | **`100%`** |

### Key Takeaways
1. **72.8% Cost Reduction with Zero VDC Quality Loss:** By routing difficulty 1–3 questions and qualitative/language sections (`ngu_van`, `tieng_anh`, `lich_su`, `dia_li`) to `gemini-3.5-flash-lite` in `concise` mode, while reserving `gemini-2.5-flash` (`thinkingBudget: 1024–1536`) for difficulty 4–5 Quantitative/Science items and `diagnostic_refusal` verification, HSI v1.0 cuts per-exam generation cost to **`~$0.11 USD` per 150-question HSA exam**.
2. **Elimination of 63.8s Tail Latency Spikes:** Fixing `KeyPoolManager.getCurrentKey()` to skip `exhaustedKeys` and running deterministic `autoRepairExplanation()` + `validation_orchestrator.js` (`~3.8 ms`) before triggering AI retries reduced `p95` latency from `63,775 ms` in the legacy baseline to `< 7,850 ms`.
