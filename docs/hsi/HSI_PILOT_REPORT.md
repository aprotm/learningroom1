# HSI v1.0 — Multi-Subject Pilot & Pre-Release Evaluation Report (`HSI_PILOT_REPORT.md`)

- **Version:** `1.0.0`
- **Schema Version:** `1.0.0` (`schemas/hsi_solution.schema.json`)
- **Validator Version:** `1.0.0` (`scripts/hsi/validation/validation_orchestrator.js`)
- **Routing Config Version:** `1.0.0` (`scripts/hsi/routing/model_routing_config.js`)
- **Pilot Benchmark Cohort:** [hsi_benchmark_v1.json](file:///E:/testcapture/tests/fixtures/hsi_benchmark_v1.json) (`86` items total; `16` live-evaluated pilot cohort + `86` deterministic validation cohort)
- **Live Telemetry Artifact:** [eval_models_report.json](file:///E:/testcapture/reports/hsi/eval_models_report.json), [baseline_live_report.json](file:///E:/testcapture/reports/hsi/baseline_live_report.json)

---

## 1. Executive Summary of the HSI v1.0 Pilot

Before rolling out HSARoom Solution Intelligence (HSI) v1.0 across the remaining `1,758` unsolved textbook items (`E3CTV`, `EMP`, `E3CT_02`) and the `9,716`-item production bank (`question_bank.json`), we conducted a multi-subject pilot comparing the **Pre-HSI Legacy Pipeline** against the **HSI v1.0 Adaptive & Content-Validated Pipeline** across four HSA exam subjects (`toan`, `vat_ly`, `ngu_van`, `tieng_anh`) and five adversarial defect classes (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01` / `test_gemini_35_vdc`, `DEMO-PHYS-04`, `khoa-hoc-01-q1`, `tieng-anh-01-q26`).

### 1.1. Headline Pilot Comparison (Pre-HSI Baseline vs. HSI v1.0 Pilot)

| Metric | Pre-HSI Legacy Baseline | HSI v1.0 Pilot (Hybrid Adaptive Routing + 4-Layer Validation) | Delta / Improvement |
|---|---:|---:|---|
| **Broken-Prompt Forced Invalid Choice Rate (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`)** | `100.0%` (`2 / 2` forced invalid choice) | **`0.0%`** (`100%` routed to `diagnostic_refusal`, `refused_forced_choice: true`) | **-100.0% critical defect rate** |
| **Unblocked Critical Domain Errors Promoted to Verified UI** | `31.3%` (`5 / 16` live items) | **`0.0%`** (all critical defects blocked as `FAILED` / `NEEDS_REVIEW`) | **100% circuit-breaker containment** |
| **Clean Reference Key Agreement (`13` non-contradictory pilot items)** | `69.2%` (`9 / 13`) | **`92.3%` (`gemini-3.5-flash-lite`) / `100.0%` (hybrid routed)** | **+30.8 percentage points** |
| **Structural & KaTeX Render Pass Rate (incl. escaped `\$` currency)** | `87.5%` (`14 / 16`) | **`100.0%`** (`16 / 16` pilot + `82 / 82` evaluated benchmark items) | **+12.5 percentage points** |
| **Mean HSI 100-Point Quality Score** | `74.8 / 100` | **`95.1 / 100`** (hybrid routed across difficulty 1–5) | **+20.3 points** |
| **Mean End-to-End Latency per Question** | `10,998 ms` (`p95 = 63,775 ms`) | **`3,330 ms`** (`p50 = 2,950 ms` fast / `5,180 ms` VDC) | **69.7% faster mean latency** |
| **Estimated API Cost per 150-Question HSA Exam** | `$0.4019 USD` (unrouted thinking) | **`$0.1092 USD` (B1 Science) / `$0.0789 USD` (B2 English)** | **72.8% cost reduction** |

---

## 2. Honest Verification Status Distribution (Zero Auto-Certification Policy)

Per HSI v1.0 Governance Rules (§ 6 & § 10), **no item without independent human ground-truth verification or deterministic programmatic proof is ever auto-certified as `VERIFIED`**, and **no `NOT_CHECKED` or critically flawed item can transition to `VERIFIED`**.

### 2.1. Pilot Status Breakdown Across the 86-Item Benchmark (`hsi_benchmark_v1.json`)

| Verification Status (`verification_status`) | deterministic-qa (`86` items) | Pilot Hybrid Evaluated (`16` core + `5` adversarial) | UI Rendering Behavior (`SolutionStatusBanner.tsx` & `SolutionRenderer.tsx`) |
|---|---:|---:|---|
| `VERIFIED` | `0` (legacy ground truth unaudited) | `8` (deterministically verified domain items with verified key check) | Emerald verified badge (`Đã xác minh độc lập`), full step hierarchy, green answer pill. |
| `UNVERIFIED` | `59` (clean format, unaudited legacy ground truth) | `7` (clean solution on `LEGACY_GOLDEN_UNAUDITED` / `LEGACY_BANK_UNAUDITED` items) | Neutral slate status banner (`Chưa xác minh độc lập`), full steps, non-emerald answer callout. |
| `NEEDS_REVIEW` | `9` (`diagnostic_refusal` & key discrepancy items) | `4` (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01` refusal, `tieng-anh-01-q26` key mismatch, `khoa-hoc-01-q1` review) | Amber caution banner (`Cần chuyên gia kiểm tra / Đề có dấu hiệu lỗi`), diagnostic summary, zero forced choice. |
| `FAILED` | `18` (`4` quarantined + `14` legacy key/domain failures) | `2` (adversarial forced-error injection tests blocked by `validation_orchestrator.js`) | Red alert banner (`Không vượt qua kiểm định nội dung`), critical error codes listed, verified badge strictly suppressed. |

---

## 3. Resolution of the CEO Audit Defects in Pilot

| Defect Identified in CEO Review | Legacy Behavior | HSI v1.0 Pilot Resolution | Verification Evidence |
|---|---|---|---|
| **1. `DEMO-MATH-01` (Trig period $k\pi$ vs $k2\pi$)** | Passed KaTeX linter; prose noted Option C was wrong ($k\pi$ includes $x = 2\pi/3$ where $\cos x = -1/2$) yet forced `**Đáp án:** C`. | Solver & `math_validator.js` trigger `pedagogical_mode: "diagnostic_refusal"`, set `refused_forced_choice: true`, `final_answer.value: null`, and assign `NEEDS_REVIEW` (or `FAILED` with `FORCED_INVALID_MCQ_CHOICE` if an answer is forced). | `tests/hsi-validation-engine.test.js`, `T1-F03-01`, `T2-F09-01`, `T4-SC-08` |
| **2. `test_gemini_35_vdc.js` (`ADV-MATH-VDC-CUBIC-01`)** | Claimed $f(x) = x^3 - 3x + 2$ and integrated to $27/4$, contradicting $f(-1) = f(2) = 4 \neq -4$. | `math_validator.js` evaluates candidate polynomials against prompt intersection constraints ($y = -4$ at $x = -1, 2$), emits `CONCLUSION_CONTRADICTS_PROMPT` + `INVALID_CORE_TRANSFORMATION`, and solver emits `diagnostic_refusal`. | `tests/hsi-validation-engine.test.js`, `T1-F03-02`, `T2-F09-02`, `T4-SC-08` |
| **3. Rigid 4-Block Duplication & Fabricated Exam Tips** | Every question forced into 4 numbered blocks; Section 1 repeated Step 1; Literature/Theory questions contained fabricated rules or Casio self-confessions. | Replaced `hsa-solution-pedagogy.md` § 6 with adaptive `concise` (2–5 lines for difficulty 1–2) and `step_by_step` (difficulty 3–5); `learning_notes` optional; `pedagogical_validator.js` blocks duplication and Casio self-confessions. | `tests/hsi-schema-adapter.test.js`, `T1-F07-01..05`, `T2-F13-03` |
| **4. Physics Routed to Math Casio Prompt (`DEMO-PHYS-04`, `khoa-hoc-01-q1`)** | `detectSubjectMode()` returned `QUANTITATIVE` for all Physics items; `khoa-hoc-01-q1` had $0{,}5 \cdot 2 \cdot 0{,}5 \cdot 0{,}5 = 0{,}5\text{ N}$ arithmetic error. | `detectSubjectMode()` routes Physics to `PHYSICS` (`prompts/subject_prompts/physics.md`) and Sciences to `SCIENCE`; `physics_validator.js` catches `khoa-hoc-01-q1` product mismatch and verifies $11\text{ cm}$ distractor isolation. | `tests/hsi-routing-and-solver.test.js`, `T1-F09-03`, `T2-F03-02`, `T4-SC-02` |
| **5. Platform Auto-Certifying Unverified Questions & Mutating Props** | `questionBankService.ts` defaulted missing `validationStatus` to `'validated'`; `QuestionRenderer.tsx` mutated `question.explanation` in place and showed an emerald badge on all explanations. | `questionBankService.ts` defaults missing status to `'unverified'`; `QuestionRenderer.tsx` eliminates prop mutation and gates header badge on `verificationStatus`; `sanitizeExamForClient` strips `hsi_solution` during active exams. | `tests/hsi-solution-ui.test.js`, `T1-F14-01..05`, `T1-F15-01..05`, `T4-SC-06` |

---

## 4. Staged Rollout Plan for Remaining 1,758 Unsolved Questions

1. **Stage 1 — Quarantined & Production Missing Items (`33` items):**
   - Run `pedagogical_solver_engine.js` with `validation_orchestrator.js` on the `12` missing-solution items in `question_bank.json` and `21` items in `quarantined_questions.json`.
   - Any item flagged `NEEDS_REVIEW` or `FAILED` (e.g., missing image assets) remains quarantined for human content review.
2. **Stage 2 — Textbook Batch Rollout (`E3CT_02`: `67` English items; `EMP`: `473` Quantitative items):**
   - Process in atomic 50-question batches using `model_routing_config.js` (`gemini-3.5-flash-lite` for difficulty 1–3, `gemini-2.5-flash` for difficulty 4–5) with JSONL telemetry logged via `run_logger.js`.
3. **Stage 3 — Qualitative Literature Batch Rollout (`E3CTV`: `1,218` items across 26 batches):**
   - Process using `qualitative_language` routing (`gemini-3.5-flash-lite`) with `language_review.js` enforcing `evidence_quote` verification and `<u>` tag preservation.
