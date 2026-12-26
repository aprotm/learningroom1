# HSI v1.0 — Current State Audit (Phase 0)

**Scope:** Read-only system audit across `E:\testcapture` (`tc`) and `E:\hsa-practice-platform` (`pp`).  
**Date:** 2026-11-19  
**Purpose:** Document the active solver pipeline, model fallback chains, key pool behavior, pedagogical rule conflicts, cross-repo file drift, and output/log/cache locations prior to HSI v1.0 implementation.

---

## 1. End-to-End Offline Solver Pipeline (`hsa_pipeline_engine.js`)

The offline generation and QA pipeline runs through `scripts/hsa_pipeline_engine.js` (1,212 lines; SHA-256 identical across `tc` and `pp`).

### Stage 0 — CLI Invocation & Schema Normalization (`parseCliArgs` L81–161, `normalizeQuestionsSchema` L195–289)
- **CLI entrypoints:** `--file`, `--all` (`../src/data/exams` at L1146), `--book` / `--interactive-book`, `--mode all|scan|render|solve`, `--dry-run`, `--preview`/`--no-preview`. Default target when no file is passed: `../docs/SOLVED_TARGET_QUESTIONS.json` (L1157).
- **Text & type normalization:** Syncs `question` $\leftrightarrow$ `text`, replaces `\vec`/`\overline` with `\overrightarrow` and `\hat` with `\widehat` (L200–211). Maps `trắc nghiệm`/`multiple-choice` to `mcq`, and `điền`/`fill-in` or empty `options` to `short_answer` (L213–221).
- **Legacy sanitization:** Calls `sanitizeLegacySubjectData(q, { preserveIds })` (L223) to strip `** ** ** **`, empty `**Phương án X:**` lines, leaked Math boilerplate in `QUALITATIVE`/`ENGLISH`, and trailing `(1)–(4)` suffixes in `ENGLISH`, while syncing `sharedPassage` $\leftrightarrow$ `passage`.
- **LaTeX & key normalization:** Wraps bare LaTeX inside `options` and normalizes decimal commas `{,}` (L226–242). Syncs `answer` $\leftrightarrow$ `correctAnswerId` (L244–250).
- **Existing explanation post-processing:** Runs `postProcessExplanation` + `autoRepairExplanation` (`QUANTITATIVE`), extracts `inferred` key, appends `**Đáp án:** ${q.correctAnswerId}` if absent (L255–271), and post-processes any `figures[].svg_code` (L273–283).
- **Backup behavior:** Overwrites a single `${resolvedPath}.bak` before writing changes (`processExamFile` L578–582).

### Stage 1 — Scan & Queue Classification (`classifyQuestions` L482–514)
- Runs `scanQuestion(q, idx)` (7 gates in `scanner_exam_linter.js`).
- Enqueues `queueRender` when non-`QUALITATIVE`/non-`ENGLISH` questions reference figure keywords or legacy bounding-box arrays without `svg_code` or `imageUrl` (L492–501).
- Enqueues `queueSolve` **only** when `!expStr || expStr.trim().length < 50 || nonSvgErrors.length > 0 || hasLegacyAsteriskSlop || hasFakeMathBoilerplate` (L503–510). Any pre-existing explanation $\ge 50$ characters that passes syntax gates skips re-solving and receives zero semantic validation.

### Stage 2 — Vector SVG Rendering (`generateSvgWithGateRepair` L315–417)
- Generates deterministic variation tables (`generateVariationTableSvg`) or calls Gemini for parametric/SVG output up to 2 attempts, checked by `scanQuestion` Gate 7 and `auditSvgDeep` (Gates 7A–7E in `svg_deep_auditor.js`).

### Stage 3 — AI Solving, Cache Lookup & Self-Repair (`processExamFile` L679–732 $\to$ `solveQuestionWithAI` L841–937)
- **Cache check (`validateAndApplyCachedSolution` L444–479):** Looks up `cache[qId]`, verifies 12-char SHA-256 `textHash` (`computeTextHash` L166–169), runs `postProcessExplanation`, `validatePedagogicalSolution`, and `scanQuestion` (excluding Gate 7). On failure, deletes cached fields (`explanation`, `inferredKey`, `textHash`).
- **Subject routing (`detectSubjectMode` `pedagogical_solver_engine.js:250–277`):** Checks `ENGLISH` first, then `QUALITATIVE` (`Ngữ văn` / `Định tính`), and falls back to `QUANTITATIVE` for everything else. **Result:** `Vật lí`, `Hóa học`, `Sinh học`, `Lịch sử`, `Địa lí`, and `Khoa học` all receive Math prompts (`SYSTEM_PROMPT`) and 6 Math few-shot exemplars (`FEW_SHOT_EXEMPLARS` L32–137).
- **Retry & repair loop (`solveQuestionWithAI` L858–936):** Attempts up to `solveTry <= 3` calls to `keyPoolManager.callGeminiWithRetry`, injecting `[YÊU CẦU VÁ LỖI BẮT BUỘC]` on failures from `validatePedagogicalSolution` or `scanQuestion`. Forces `extractAnswerKey(explanation, question.type)` to be non-null (L895–900).
- **Key discrepancy handling (`applySolvedResultToQuestion` L292–313):** Preserves existing `q.correctAnswerId` and flags `q._keyMismatchSuspect` when AI output disagrees with a stored MCQ letter (`checkAnswerKeyDiscrepancy` L279–301 skips `short_answer` because `normalizeOptionLetter` returns `null` for numbers).

### Stage 4 — In-Place Write & Re-Scan (`processExamFile` L735–758)
- Writes updated JSON back to `resolvedPath` in place (or dual-syncs `Needs_Solution/` and `Ready/` via `book_pipeline_manager.js`), then re-runs `scanExamFile` / `scanExamQuestions`.

### Stage 5 — HTML Contact Sheet Preview (`processExamFile` L762–775)
- Exports visual contact sheets via `contact_sheet_generator.js`.

---

## 2. Active Gemini Model Fallback Chains

Inspection across both repositories confirms **5 distinct active model fallback chains** plus 2 probe/mock definitions:

| Location | Line | Ordered Model List |
|---|---|---|
| `E:\testcapture\scripts\engine\key_pool_manager.js` | 89 | `['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-2.5-flash']` |
| `E:\testcapture\scripts\engine\pedagogical_solver_engine.js` | 870 | `['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-flash-lite-latest']` |
| `E:\hsa-practice-platform\scripts\engine\pedagogical_solver_engine.js` | 870 | `['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash']` |
| `E:\testcapture\scripts\demo_multi_subject_solver.js` | 65 | `['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-2.5-flash']` |
| `E:\testcapture\scripts\test_gemini_35_vdc.js` | 21 | `['gemini-3.5-flash-lite']` |

**Non-pipeline model lists:**
- `E:\hsa-practice-platform\scripts\benchmark_gemini_models.js:8–16` probes 7 models (adding `gemini-2.5-flash-lite` and `gemini-flash-latest`) against a single short-answer math item (`expectedAnswer: "1513"`).
- `E:\hsa-practice-platform\src\core\services\aiOperationsService.ts:65,76,87` displays hardcoded UI mock strings (`gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-2.5-flash-vision`).

---

## 3. Key Pool Architecture, Bugs & `.env` Posture

### Discovery & Secret Inventory (Values Redacted)
`KeyPoolManager.loadKeys()` (`scripts/engine/key_pool_manager.js:15–64`) reads `process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEYS`, then scans `[process.cwd(), cwd/.., 'E:/hsa-practice-platform', 'E:/testcapture', 'E:/testcapture/HSA_EXAM_TOOL_OPTIMIZED']` for `['.env.local', '.env', 'config.env', 'api_keys.txt']`.

| Path | Status | Gemini Key Count / Contents |
|---|---|---|
| `E:\testcapture\.env` | MISSING | 0 |
| `E:\testcapture\.env.local` | MISSING | 0 |
| `E:\testcapture\HSA_EXAM_TOOL_OPTIMIZED\.env` | EXISTS | `GEMINI_API_KEY`: **8** keys (length $\ge 20$) |
| `E:\testcapture\HSA_EXAM_TOOL\.env` | EXISTS | `GEMINI_API_KEY`: **5** keys (not in `searchDirs`) |
| `E:\hsa-practice-platform\.env` | MISSING | 0 |
| `E:\hsa-practice-platform\.env.local` | EXISTS | `JWT_SECRET`, `NODE_ENV`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` (0 Gemini keys) |
| `E:\hsa-practice-platform\.env.example` | EXISTS | 17 template placeholders only |

### Verified Defects in `key_pool_manager.js`
1. **`exhaustedKeys` never skipped (`getCurrentKey` L70–73, L80–83, L151–155):** `markExhausted(key)` adds the HTTP 429 key to `this.exhaustedKeys` and calls `rotateKey()`, but `getCurrentKey()` returns `this.keys[this.currentIndex]` without checking `this.exhaustedKeys.has(...)`. Subsequent attempts keep hitting exhausted keys.
2. **API key sent in URL query string (L102):** Uses `?key=${apiKey}` instead of the `x-goog-api-key` HTTP header (same pattern in `benchmark_gemini_models.js:35`), exposing credentials to proxy/HTTP logs if URLs are logged.
3. **Zero usage/latency observability (L135–145):** `callGeminiWithRetry` returns only the raw `text` string, discarding `data.usageMetadata` (`promptTokenCount`, `candidatesTokenCount`, `thoughtsTokenCount`), winning `model` name, `latencyMs`, `retries`, and active key index.

---

## 4. Pedagogical Rules Conflict & Gate 8 Trap

There is an active specification contradiction across the rule files, solver prompts, and QA gates:

1. **4-Block Mandate:** `.agents/rules/hsa-solution-pedagogy.md` Section 6 (L152–199), `scripts/demo_multi_subject_solver.js:14–43`, `scripts/test_gemini_35_vdc.js:8–13`, and `pp/scripts/benchmark_gemini_models.js:25–31` mandate 4 fixed headings (`**1. Phương pháp & Mấu chốt tư duy:**`, `**2. Lời giải chi tiết:**`, `**3. Thực chiến ...**`, `**4. Kết luận:**`).
2. **4-Block Prohibition & Active Stripping:** `docs/API_SOLVER_TRAINING_SPEC.md:9–42` and `scripts/engine/pedagogical_solver_engine.js:17–18, 489–499` prohibit those 4 headings and `Bước 1/2/3` sub-headings, and `postProcessExplanation` actively strips them.
3. **Gate 8 Binary Trap (`scripts/engine/hsa_qa_tester_engine.js:953–980`):** `evaluateGate8` accepts **either** all 4 headings in exact order (`has4Headings`) **or** zero of the 4 headings (`isConciseSpec`, L954–957). Any adaptive solution containing only a subset (for example Blocks 1 and 2 without Blocks 3 and 4) fails with `ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT` (`"Cấu trúc 4 khối không hoàn chỉnh"`).
4. **Scanner vs. QA Engine `\$` Divergence:** `scanner_exam_linter.js:74` counts dollars with `/\$/g` (breaking on escaped currency `\$`), whereas `hsa_qa_tester_engine.js:74–91` uses `countUnescapedDollars` and handles `\$` properly.

---

## 5. Cross-Repo SHA-256 Verification & Drift

Direct SHA-256 comparison between `E:\testcapture` (`tc`) and `E:\hsa-practice-platform` (`pp`):

| File | Sync Status | `tc` SHA-256 (prefix) | `pp` SHA-256 (prefix) | Verified Divergence |
|---|---|---|---|---|
| `scripts/engine/key_pool_manager.js` | IDENTICAL | `eb23f891834e` | `eb23f891834e` | — |
| `scripts/engine/hsa_qa_tester_engine.js` | IDENTICAL | `9dfa81589cae` | `9dfa81589cae` | — |
| `scripts/engine/book_pipeline_manager.js` | IDENTICAL | `a4f839f1d397` | `a4f839f1d397` | — |
| `scripts/engine/contact_sheet_generator.js` | IDENTICAL | `04424e2d8068` | `04424e2d8068` | — |
| `scripts/engine/svg_deep_auditor.js` | IDENTICAL | `c2d49633d3b0` | `c2d49633d3b0` | — |
| `scripts/engine/svg_render_engine.js` | IDENTICAL | `6d995db7361e` | `6d995db7361e` | — |
| `scripts/scanner_exam_linter.js` | IDENTICAL | `d49d51b3703d` | `d49d51b3703d` | — |
| `scripts/hsa_pipeline_engine.js` | IDENTICAL | `104ce9aaef47` | `104ce9aaef47` | — |
| `scripts/golden_benchmark_runner.js` | IDENTICAL | `34b03bdc1be5` | `34b03bdc1be5` | — |
| `scripts/engine/pedagogical_solver_engine.js` | **DRIFTED** | `ecc041e3cfbb` | `c0f2707970dc` | Line 870 `candidateModels`: `tc` uses `['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-flash-lite-latest']`; `pp` uses `['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash']` (`gemini-3.5-flash` is absent in `pp:870`). |
| `src/components/exam/QuestionRenderer.tsx` | **DRIFTED** | `14539926ba90` | `a158bc4c25eb` | Studio badge colors at L202 & L426/430: `tc` uses teal `#0F766E` (`bg-[#0F766E]`); `pp` uses royal cobalt `#2563EB` (`bg-[#2563EB]`). |
| `scripts/demo_multi_subject_solver.js` | `tc` ONLY | `1a37c376c10d` | `MISSING` | Present only in `E:\testcapture`. |
| `scripts/test_gemini_35_vdc.js` | `tc` ONLY | `5c01aa807eda` | `MISSING` | Present only in `E:\testcapture`. |
| `scripts/benchmark_gemini_models.js` | `pp` ONLY | `MISSING` | `62e72601c2c5` | Present only in `E:\hsa-practice-platform`. |
| `src/components/exam/SolutionRenderer.tsx` | `pp` ONLY | `MISSING` | `c507205fe923` | Present only in `E:\hsa-practice-platform`. |

*Note on dependency packaging:* `E:\testcapture\package.json` (5 lines) declares only `"html-to-image": "^1.11.13"` and omits `katex` and test scripts; `scanner_exam_linter.js:9` relies on external/parent `node_modules` resolution, and `hsa_qa_tester_engine.js:1116` hardcodes `E:/hsa-practice-platform/node_modules/katex` inside generated reproduction snippets.

---

## 6. Output, Log & Cache Locations Across Both Repos

| Artifact Category | `E:\testcapture` | `E:\hsa-practice-platform` |
|---|---|---|
| **Pipeline Cache** | `scripts/.pipeline_cache.json` — **MISSING** | `scripts/.pipeline_cache.json` — **EXISTS** (701,121 bytes, 378 entries; entries contain `["explanation","inferredKey","timestamp"]` and lack `textHash`, so `validateAndApplyCachedSolution` L447 invalidates entries on hit) |
| **QA Latest Log** | `logs/qa_report_latest.json` — **EXISTS** (overwritten in-place by `hsa_qa_tester_engine.js` CLI `--summary`; earlier 49-Q run `202,083` bytes overwritten by 2-Q `sample_qa` run at `2026-11-19T09:18:02Z` with 1 `ERR_GATE8`) | `logs/qa_report_latest.json` — **EXISTS** (15,520 bytes, `2026-11-14T15:10:26Z`, `sample_qa` 2 Qs `FAIL`, 1 `ERR_GATE8`) |
| **Benchmark & Demo Reports** | `reports/multi_subject_live_demo_result.json` (26,538 bytes, 4 items, `2026-11-19T06:27:25Z`; `DEMO-MATH-01` forces `**Đáp án:** C (với giả định có lỗi đánh máy...)` with `lintErrors: []`) | `reports/golden_benchmark_report.json` (38,052 bytes, 60/60 `deterministic-qa` PASS, 1 key mismatch `tieng-anh-01-q26`, `2026-11-14T15:11:19Z`), `reports/golden_benchmark_contact_sheet.html` (1,600,677 bytes), `reports/golden_live_10_report.json` (8,954 bytes), `reports/golden_live_10_contact_sheet.html` (324,440 bytes) |
| **Preview HTML** | `public/preview_pipeline_output.html` (2,220,480 bytes, `2026-11-12T06:38:31Z`) & `public/previews/<slug>.html` | Same generator (`DEFAULT_PREVIEW_OUT` at `hsa_pipeline_engine.js:68`) |
