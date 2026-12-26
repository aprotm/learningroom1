# HSI v1.0 — Production Release Checklist & Rollback Runbook (`HSI_RELEASE_CHECKLIST.md`)

- **Release Version:** `1.0.0`
- **Target Repositories:** `E:\testcapture` (Solver, Validation, Benchmark & CLI Pipeline) and `E:\hsa-practice-platform` (Next.js 16 Student Exam & Review Platform)
- **Schema Version:** `1.0.0` (`schemas/hsi_solution.schema.json`)
- **Validator Version:** `1.0.0` (`scripts/hsi/validation/validation_orchestrator.js`)
- **Routing Config Version:** `1.0.0` (`scripts/hsi/routing/model_routing_config.js`)

---

## 1. Pre-Release Quality Gates (All Gates Verified)

- [x] **Gate 1 — Phase 0 Read-Only Audit & Scope Integrity (`R1`):**
  - [HSI_CURRENT_STATE_AUDIT.md](file:///E:/testcapture/docs/hsi/HSI_CURRENT_STATE_AUDIT.md), [HSI_DEPENDENCY_MAP.md](file:///E:/testcapture/docs/hsi/HSI_DEPENDENCY_MAP.md), and [HSI_GAP_ANALYSIS.md](file:///E:/testcapture/docs/hsi/HSI_GAP_ANALYSIS.md) completed.
  - Protected Exam Engine mechanics (`scoringHelper.ts`, `fillInNormalizer.ts`, `AntiCheatWrapper.tsx`, `ExamNavigator.tsx`, `HsaSectionExamHub.tsx`, `ExamAutopsyView.tsx`) and Admin Hub routes remain untouched.
  - Protected source fixtures (`tests/fixtures/golden_60_benchmark.json`, `src/data/db/question_bank.json`, `src/data/quarantined_questions.json`) verified unmodified via SHA-256 checksums.

- [x] **Gate 2 — Multi-Subject Benchmark & Honest Ground Truth (`R2`):**
  - [hsi_benchmark_v1.json](file:///E:/testcapture/tests/fixtures/hsi_benchmark_v1.json) (`86` items across `toan`, `vat_ly`, `ngu_van`, `tieng_anh` + 11 adversarial/broken-prompt cases + 4 isolated quarantined items) and [hsi_benchmark_runner.js](file:///E:/testcapture/scripts/hsi_benchmark_runner.js) verified (`tests/hsi-benchmark.test.js`: **7/7 pass**).
  - Zero AI-generated explanations auto-certified as verified ground truth (`HSI_BASELINE_REPORT.md`).

- [x] **Gate 3 — Structured Output Schema & Adaptive Pedagogy (`R3`):**
  - [hsi_solution.schema.json](file:///E:/testcapture/schemas/hsi_solution.schema.json) (`1.0.0`) and bidirectional [schema_adapter.js](file:///E:/testcapture/scripts/hsi/schema_adapter.js) verified (`tests/hsi-schema-adapter.test.js`: **20/20 pass**).
  - [hsa-solution-pedagogy.md](file:///E:/testcapture/.agents/rules/hsa-solution-pedagogy.md) § 6 updated to adaptive modes (`concise`, `step_by_step`, `diagnostic_refusal`) with subject prompts (`prompts/subject_prompts/*.md`) and templates (`prompts/solution_templates/*.md`).

- [x] **Gate 4 — 4-Layer Content & Domain Validation Engine (`R4`):**
  - `structural_validator.js`, `math_validator.js`, `physics_validator.js`, `language_review.js`, `pedagogical_validator.js`, `exam_alignment_validator.js`, and `validation_orchestrator.js` verified (`tests/hsi-validation-engine.test.js`: **15/15 pass**).
  - Critical error circuit breakers (`WRONG_ANSWER`, `INVALID_CORE_TRANSFORMATION`, `DROPPED_DOMAIN_CONDITION`, `HALLUCINATED_GIVENS`, `CONCLUSION_CONTRADICTS_PROMPT`, `FORCED_INVALID_MCQ_CHOICE`) independently block `VERIFIED` regardless of presentation score.
  - Cross-repo `hsa_qa_tester_engine.js` and `pedagogical_solver_engine.js` SHA-256 checksums synced identically between `E:\testcapture` and `E:\hsa-practice-platform`.

- [x] **Gate 5 — Model Evaluation, Routing & Secret-Free Observability (`R5`):**
  - `KeyPoolManager` skips `exhaustedKeys`, authenticates via `x-goog-api-key` header (zero `?key=` query params), and scrubs secrets from errors (`tests/hsi-routing-and-solver.test.js`: **4/4 pass**).
  - `run_logger.js`, `model_routing_config.js`, [HSI_MODEL_EVALUATION.md](file:///E:/testcapture/docs/hsi/HSI_MODEL_EVALUATION.md), and [HSI_COST_LATENCY_REPORT.md](file:///E:/testcapture/docs/hsi/HSI_COST_LATENCY_REPORT.md) verified with zero leaked secrets.

- [x] **Gate 6 — Solution UI Integration, Platform Safety & Opaque-Box E2E Suite (`R6`):**
  - `SolutionRenderer.tsx`, `SolutionStatusBanner.tsx`, `hsiSolutionAdapter.ts`, `QuestionRenderer.tsx`, `MistakeNotebook.tsx`, `ExamPreviewModal.tsx`, `MicroAntidoteModal.tsx`, `dailyQuizService.ts`, `examService.ts` (`sanitizeExamForClient`), `actions/exam.ts`, `review/page.tsx`, and `questionBankService.ts` verified (`tests/hsi-solution-ui.test.js`: **11/11 pass**, `tsc --noEmit`: **0 errors**).
  - 190-test 4-Tier Opaque-Box E2E Suite (`node tests/e2e_hsi/run_e2e.js`) passing 100%.

---

## 2. Step-by-Step Rollback Procedure (Quy trình Quay lui / Khôi phục)

HSI v1.0 is designed for **zero-downtime backward-compatible rollback** because every structured `hsi_solution` payload is accompanied by a legacy-compatible `explanation` Markdown string (`rendered_markdown`) and all UI components accept legacy `solutionText` when `hsiSolution` is omitted.

### 2.1. Level 1 — Instant UI Rollback to Legacy Markdown Rendering (No Data Migration Needed)
If a rendering issue is observed in structured step view on `E:\hsa-practice-platform`:
1. In `SolutionRenderer.tsx` (or caller props), pass `hsiSolution={undefined}` while retaining `solutionText={question.explanation}`.
2. `SolutionRenderer.tsx` automatically falls back to legacy Markdown + KaTeX rendering (`T2-F16-01` verified).

### 2.2. Level 2 — Model Routing Rollback (`model_routing_config.js`)
If a primary Gemini model endpoint (`gemini-3.5-flash-lite` or `gemini-2.5-flash`) experiences sustained degradation:
1. Override candidate models at runtime via `solveQuestionWithAI(question, keyPool, { candidateModels: ['gemini-2.5-flash'] })` or update `DEFAULT_FALLBACK_CHAIN` in `E:\testcapture\scripts\hsi\routing\model_routing_config.js`.
2. `KeyPoolManager` automatically fails over across the remaining models in the chain on HTTP `503`/`429`.

### 2.3. Level 3 — Full Engine & Repository Rollback (`1.0.0` -> Pre-HSI Baseline)
To revert all HSI v1.0 changes across both workspaces:
1. Restore synced engine files (`scripts/engine/pedagogical_solver_engine.js`, `scripts/engine/hsa_qa_tester_engine.js`, `scripts/engine/key_pool_manager.js`, `scripts/scanner_exam_linter.js`, `scripts/golden_benchmark_runner.js`) and UI components via `git checkout --` in `E:\testcapture` and `E:\hsa-practice-platform`.
2. Because `tests/fixtures/golden_60_benchmark.json`, `src/data/db/question_bank.json`, and `src/data/quarantined_questions.json` were kept 100% immutable (verified by SHA-256 checksums), zero database rollback or backup restoration is required.

---

## 3. Version Traceability Matrix

| Component | Artifact Path | Version Constant / Field | Value |
|---|---|---|---|
| **Solution JSON Schema** | `E:\testcapture\schemas\hsi_solution.schema.json` | `properties.schema_version.const` | `"1.0.0"` |
| **Schema Adapter (Node)** | `E:\testcapture\scripts\hsi\schema_adapter.js` | `SCHEMA_VERSION` | `"1.0.0"` |
| **Schema Adapter (Next.js TS)** | `E:\hsa-practice-platform\src\lib\hsiSolutionAdapter.ts` | `HSI_SCHEMA_VERSION` | `"1.0.0"` |
| **Validation Orchestrator** | `E:\testcapture\scripts\hsi\validation\validation_orchestrator.js` | `VALIDATOR_VERSION` | `"1.0.0"` |
| **Model Routing Config** | `E:\testcapture\scripts\hsi\routing\model_routing_config.js` | `ROUTING_CONFIG_VERSION` | `"1.0.0"` |
| **Pedagogical Solver Engine** | `E:\testcapture\scripts\engine\pedagogical_solver_engine.js` | `HSI_PROMPT_VERSION` | `"1.0.0"` |
| **Observability Run Logger** | `E:\testcapture\scripts\hsi\observability\run_logger.js` | `LOGGER_VERSION` | `"1.0.0"` |
