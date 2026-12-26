# HSARoom Solution Intelligence (HSI) — Release Notes v1.0 (`1.0.0`)

- **Release Version:** `1.0.0`
- **Release Date:** `2026-11-19`
- **Scope:** Multi-Subject HSA AI Solution Engine, 4-Layer Content & Domain Validation, Benchmark & Model Routing, and Next.js 16 Solution UI Integration (`E:\testcapture` & `E:\hsa-practice-platform`)

---

## 1. Overview

HSARoom Solution Intelligence (**HSI v1.0**, `schema_version: "1.0.0"`) upgrades HSARoom from a syntax-checked Markdown generator to a **content-validated, benchmark-driven, pedagogically adaptive solution platform** across Mathematics (`toan`), Physics (`vat_ly`), Natural/Social Sciences (`hoa_hoc`, `sinh_hoc`, `lich_su`, `dia_li`, `khoa_hoc`), Vietnamese Literature (`ngu_van`), and English (`tieng_anh`).

---

## 2. Key Capabilities Introduced in v1.0 (`1.0.0`)

### 2.1. Phase 0 & Phase 1 — Multi-Subject Benchmark & Honest Ground Truth
- **86-Question Multi-Subject Benchmark (`tests/fixtures/hsi_benchmark_v1.json`):** Reuses and audits `golden_60_benchmark.json` (kept 100% immutable), adds 18 Physics questions from `question_bank.json` (standalone MCQs, short-answer items, a 3-question cluster, and image-linked items), isolates 4 quarantined items, and incorporates 11 adversarial / broken-prompt test cases (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`, `DEMO-PHYS-04`, `khoa-hoc-01-q1`, `tieng-anh-01-q26`).
- **Benchmark Runner (`scripts/hsi_benchmark_runner.js`):** Supports `--mode deterministic-qa` (`0` API calls) and bounded `--live-ai` runs with strict ground-truth provenance (`LEGACY_GOLDEN_UNAUDITED`, `LEGACY_BANK_UNAUDITED`, `ADVERSARIAL_CONTRADICTION`, `ADVERSARIAL_DISTRACTOR`, `QUARANTINED_DEFECT`). Never treats a model's own generated output as verified ground truth.

### 2.2. Phase 2 — Structured Solution Schema & Adaptive Pedagogy
- **Structured JSON Schema (`schemas/hsi_solution.schema.json` v`1.0.0`):** Captures `subject`, `question_type`, `difficulty` (`1..5`), `pedagogical_mode` (`concise`, `step_by_step`, `diagnostic_refusal`), `verification_status` (`VERIFIED`, `NEEDS_REVIEW`, `FAILED`, `UNVERIFIED`), `diagnosis`, `method_summary`, `solution_steps`, `final_answer` (including `refused_forced_choice`), `learning_notes`, `validation_dimensions`, `critical_errors`, `provenance`, and `rendered_markdown`.
- **Bidirectional Adapters (`scripts/hsi/schema_adapter.js` & `src/lib/hsiSolutionAdapter.ts`):** Converts losslessly between `HsiSolution` JSON and legacy `explanation` Markdown while preserving `opt-X-y` option IDs (`preserveIds: true` default), `[FIGURE_*]` tokens outside `$...$`, `<u>...</u>` tags, and `dailyQuizService.ts` compatibility.
- **Adaptive Pedagogy (`hsa-solution-pedagogy.md` § 6, `docs/hsi/hsi_pedagogy_rules.md`, `prompts/`):** Replaces the rigid 4-block mandate with difficulty-scaled explanations (`concise` for difficulty 1–2, `step_by_step` for difficulty 3–5, `diagnostic_refusal` for contradictory/broken prompts) and dedicated subject prompts (`math.md`, `physics.md`, `english.md`, `literature.md`, `science_shared.md`).

### 2.3. Phase 3 — 4-Layer Deterministic Content & Domain Validation Engine
- **Independent Validation Layers (`scripts/hsi/validation/` v`1.0.0`):**
  1. `structural_validator.js`: Draft-07 schema compliance, sequential step numbering, KaTeX compilation, escaped dollar `\$` parity (also patched in `scanner_exam_linter.js`), corrupted TeX escapes (`ight)`, `\r\right)`), and OCR garbage.
  2. `math_validator.js`: Catches forced invalid choices on broken trig prompts (`DEMO-MATH-01`), fabricated polynomials contradicting intersection points (`test_gemini_35_vdc`), dropped domain conditions (`DROPPED_DOMAIN_CONDITION`), and short-answer fraction/decimal equivalence (`31/300`, `2,4`).
  3. `physics_validator.js`: Verifies SI unit conversions, catches formula-substitution arithmetic errors (`khoa-hoc-01-q1` $0{,}25\text{ N}$ vs $0{,}5\text{ N}$), and checks distractor-given isolation (`DEMO-PHYS-04` $11\text{ cm}$).
  4. `language_review.js`: Verifies `evidence_quote` against reading passages, preserves `<u>...</u>` tokens, blocks leaked Math/Casio boilerplate in Literature/English, and detects answer-key discrepancies (`tieng-anh-01-q26`).
  5. `pedagogical_validator.js` & `exam_alignment_validator.js`: Enforces pure Vietnamese, zero emojis, zero AI-slop, anti-duplication, Casio discipline, and single-valued HSA answer formatting.
  6. `validation_orchestrator.js`: Runs deterministic checks before any optional model-as-judge hook, computes the 100-point quality score (`40/20/15/10/10/5`), and enforces independent critical-error circuit breakers (`FAILED` on any critical error regardless of style score; `NOT_CHECKED` never promoted to `VERIFIED`).

### 2.4. Phase 4 — Key Pool Hardening, Model Routing & Secret-Free Observability
- **Hardened `KeyPoolManager` (`scripts/engine/key_pool_manager.js`):** Skips `exhaustedKeys` in `getCurrentKey()`, authenticates via `'x-goog-api-key'` HTTP header instead of `?key=` URL query strings, provides `callGeminiWithMetadata()`, and scrubs secrets from all error messages.
- **Benchmark-Driven Model Routing (`scripts/hsi/routing/model_routing_config.js` v`1.0.0`):** Routes difficulty 1–3 and qualitative/language items to `gemini-3.5-flash-lite` (`p50 ~ 2.95s`, `$0.285 / 1k Q`) and difficulty 4–5 VDC / diagnostic items to `gemini-2.5-flash` (`thinkingBudget: 1024–1536`), cutting 150-question exam solution cost by **72.8%** (`~$0.11 USD / exam`).
- **Secret-Free JSONL Telemetry (`scripts/hsi/observability/run_logger.js`):** Logs model used, latency, token usage, cost, retries, validation dimensions, critical errors, and version tags (`schema_version: "1.0.0"`, `prompt_version: "1.0.0"`, `validator_version: "1.0.0"`) with recursive secret redaction.

### 2.5. Phase 5 — Next.js 16 Solution UI & Platform Data Safety
- **Honest Verification Status UI (`SolutionStatusBanner.tsx` & `SolutionRenderer.tsx`):** Displays accessible status banners for `VERIFIED`, `NEEDS_REVIEW`, `FAILED`, `UNVERIFIED`, and `diagnostic_refusal`; renders clear step hierarchy (`01`, `02`, ...), mobile-scrollable KaTeX equations (`.katex-block-wrapper`), and `isLoading` / `error` / `empty` states; never displays `FAILED` outputs as verified.
- **Platform Safety (`QuestionRenderer.tsx`, `examService.ts`, `actions/exam.ts`, `review/page.tsx`, `questionBankService.ts`):** Eliminates in-place `question.explanation` prop mutation, strips `hsi_solution` in `sanitizeExamForClient` during active exams, forwards `hsiSolution` through `reviewKeys` post-submission, and stops defaulting missing `validationStatus` in `questionBankService.ts` to `'validated'`.

---

## 3. Verification Summary

- **Unit & Integration Test Suites:**
  - `tests/hsi-benchmark.test.js`: **7 / 7 PASS**
  - `tests/hsi-schema-adapter.test.js`: **20 / 20 PASS**
  - `tests/hsi-validation-engine.test.js`: **15 / 15 PASS**
  - `tests/hsi-routing-and-solver.test.js`: **4 / 4 PASS**
  - `tests/hsi-solution-ui.test.js`: **11 / 11 PASS** (including Next.js platform `tsc --noEmit` with 0 errors)
  - Regression suites (`multi-subject-solver.test.js`, `contact-sheet-and-gates.test.js`, `svg-deep-auditor.test.js`): **36 / 36 PASS**
- **4-Tier Opaque-Box E2E Suite (`tests/e2e_hsi/run_e2e.js`):** **190 / 190 PASS** across Tier 1 (80 feature tests), Tier 2 (80 boundary/negative tests), Tier 3 (20 pairwise tests), and Tier 4 (10 real-world HSA scenarios).
