# HSI v1.0 — Dependency Map & Protected Boundaries (Phase 0)

**Scope:** Every JSON data store, TypeScript type, React component, Next.js page/route, backend service, and offline CLI consumer touching question/solution fields across `E:\testcapture` and `E:\hsa-practice-platform`.  
**Date:** 2026-11-19

---

## 1. JSON Data Stores & Field Inventory

| Store Path | Records | Solution & Verification Field Inventory |
|---|---|---|
| `E:\hsa-practice-platform\src\data\db\question_bank.json` | 9,716 | `explanation`: 9,704 populated (12 missing); `solution`: 0. Subjects: `Tiếng Anh` (4,000), `van-hoc` (2,780), `Hóa học` (763), `Sinh học` (689), `Toán học` (609), `Vật lí` (571), `Khoa học` (143), `Địa lí` (96), `Lịch sử` (65). `validationStatus`: 7,489 `"validated"`, **2,227 missing** (including all 571 `Vật lí` items). `reviewStatus`: 7,489 `"approved"`, 2,227 missing. `is_quarantined: true`: 9. |
| `E:\hsa-practice-platform\src\data\quarantined_questions.json` | 21 | `Toán học` (19), `Khoa học` (2). Reasons: `missing_figure` (15), `pending_review` (6). Uses `textSnippet` (no `explanation` field). |
| `E:\hsa-practice-platform\src\data\db\studio_questions.json` | 1,467 | `solution`: 681 populated; `explanation`: 0; `solution_images`: 0 populated. Categories: `Khac` (1,132), `Luyen_Tap_Chuyen_De` (207), `De_Tong_Hop` (128). |
| `E:\hsa-practice-platform\src\data\exams\*.json` | 46 files / 3,300 Qs | `explanation`: 3,284; `solution`: 0; `validationStatus`/`verification_status`: 2. Contains `khoa-hoc-01.json` (L40 writes `\frac{mv^2}{r} = 10` before substituting `16`; L68 has `"hợp lực bằng nhau"` / `"lên vậy"` typo). |
| `E:\testcapture\tests\fixtures\golden_60_benchmark.json` | 60 | `quant_svg` (20), `quant_text` (10), `qualitative` (15), `english` (15). **0 `Vật lí`**, **0 adversarial cases**, 4 overlaps with `quarantined_questions.json`, 1 confirmed wrong key (`tieng-anh-01-q26`). |
| `E:\testcapture\docs\SOLVED_TARGET_QUESTIONS.json` | 49 | `explanation`: 49, `figures`: 38. Subjects: `(none)` (39), `Toán học` (10). |

---

## 2. TypeScript Schema Contracts (`E:\hsa-practice-platform`)

| File | Lines | Contracts & Missing Fields |
|---|---|---|
| `src/types/exam.ts` | L33–54 | `Question` defines `correctAnswerId?: string` (L39), `explanation?: string` (L40), `keyImageUrl?: string` (L46), `figures?: FigureItem[]` (L47), `diagram?: DiagramPayload` (L48). No `hsi_solution` or `verification_status` field exists. |
| `src/types/questionBank.ts` | L8–45 | `ValidationStatus = "draft" \| "validated" \| "flagged" \| "rejected"` (L8); `BankQuestion` defines `explanation?: string` (L21) and `validationStatus?: ValidationStatus` (L45). |
| `src/types/mistake.ts` | L3–22 | `MistakeItem` defines `explanation?: string` (L14), `keyImageUrl?: string` (L16), `figures?: FigureItem[]` (L17). |

---

## 3. UI Component Consumers

### 3.1. `SolutionRenderer.tsx` & Direct Callers (`E:\hsa-practice-platform`)
- **`src/components/exam/SolutionRenderer.tsx` (L14–95):**
  - Props: `{ solutionText?, figures?, diagram?, customMarkdownComponents?, className? }`.
  - Splits `solutionText` on `/(\[[A-Z0-9_]+\])/g` (L44) to render `<MathFigure>` for figure tokens and `<DiagramRenderer>` for `diagram` (L52), then passes text segments through `preprocessLatex(segment)` $\to$ `<ReactMarkdown>` with `remarkGfm`, `remarkMath`, `rehypeRaw`, `[rehypeKatex, { strict: false, throwOnError: false }]` (L83–90).
  - Returns `null` when `!solutionText && !diagram` (L48). Lacks `hsiSolution` prop, step hierarchy, verification status banner, and loading/error/empty states.
- **`src/components/exam/QuestionRenderer.tsx` (`pp` & `tc`):**
  - `reviewKey` prop (L31): `{ correctAnswerId: string; explanation?: string; keyImageUrl?: string }`.
  - **Prop mutation defect (L175–177 in both `pp` and `tc`):** Inside `useMemo`, mutates props directly: `if (effectiveExplanation && !question.explanation) { question.explanation = effectiveExplanation; }`, then renders `<SolutionRenderer solutionText={question.explanation} ... />` (L180).
  - **Unconditional emerald pill (`pp` L433–437, `tc` L429–433):** Renders `bg-emerald-100 text-emerald-800` (`Đáp án: ...`) whenever `effectiveCorrectAnswerId` is present, with no verification status check.
- **`src/components/mistakes/MistakeNotebook.tsx`:**
  - Renders `<SolutionRenderer solutionText={currentQ.explanation || "*Chưa có lời giải chi tiết cho câu này.*"} figures={currentQ.figures} />` in drill view (L289–292) and `<SolutionRenderer solutionText={item.explanation || "*Chưa có lời giải chi tiết cho câu hỏi này.*"} figures={item.figures} />` in card list (L720–723).
- **`src/app/admin/(dashboard)/preview-solved/page.tsx`:**
  - Imports `../../../../../docs/SOLVED_TARGET_QUESTIONS.json` (L4), renders `<SolutionRenderer solutionText={q.explanation} figures={q.figures} />` (L232–235), and hardcodes stale `"39"` / `"31"` / `"0 lỗi"` UI summary labels (L52, L69, L79, L105, L110) despite 49 items in the JSON file.

### 3.2. Non-`SolutionRenderer` UI Consumers (Bypassing `SolutionRenderer.tsx`)
These surfaces parse `explanation` or `solution` directly and miss `[FIGURE_*]` token resolution and centralized verification banners:

| File | Verified Lines | Current Rendering / Mutation Behavior |
|---|---|---|
| `src/components/exam/ExamPreviewModal.tsx` | L224, L341–346 | Runs `preprocessLatex(q.explanation \|\| "")` and renders raw `<ReactMarkdown>`. |
| `src/components/exam/autopsy/MicroAntidoteModal.tsx` | L222 | Renders `<MathText text={currentQ.explanation} />`. |
| `src/components/admin/QuestionEditModal.tsx` | L57, L96, L238, L689–690, L858–867, L899 | Edits `explanation` state and previews with raw `<ReactMarkdown>{preprocessLatex(explanation)}</ReactMarkdown>`. |
| `src/components/lesson/CheckpointWidget.tsx` | L34, L215–220 | Renders hardcoded `CHECKPOINT_DATA.explanation` via raw `<ReactMarkdown>`. |
| `src/components/lesson/PracticeWidget.tsx` | L16, L48–222+, L342–347 | Renders hardcoded `item.solution` via raw `<ReactMarkdown>` + `preprocessLatex`. |
| `src/app/admin/(dashboard)/questions/page.tsx` | L366–367, L466–467, L586, L1437–1442, L1677–1682 | Copies `q.explanation`, infers answer via regex from `q.explanation`, runs `detectBareLatex`, renders raw `<ReactMarkdown>`. |
| `src/app/admin/(dashboard)/import/page.tsx` | L142, L201, L297, L320, L562, L618, L1036–1042 | Maps `raw.solution \|\| raw.explanation` through `preprocessLatex` and previews via raw `<ReactMarkdown>`. |
| `src/app/admin/(dashboard)/studio/page.tsx` & `src/lib/studioService.ts` | L274, L333, L352, L584, L1195, L1329–1330 | Uses `solution` and `solution_images` via `<MathText text={item.solution} />`. |
| `src/components/admin/QuarantineStudioTab.tsx` & `src/app/api/admin/studio/quarantine/route.ts` | `Tab` L54, L117, L133, L426–427; `route` L126, L152 | Edits and persists `resolveExplanation` into exam JSON files and `question_bank.json`. |

---

## 4. Server, Review, Scoring & Service Consumers (`E:\hsa-practice-platform`)

| File | Lines | Schema & Data-Flow Dependency |
|---|---|---|
| `src/lib/examService.ts` | L476–495 | `sanitizeExamForClient` destructures `{ correctAnswerId, explanation, keyImageUrl, ...safeQuestion }` and deletes `psychometrics` (L483–484) before sending exams to test takers. **Does not strip `hsi_solution` yet.** |
| `src/actions/exam.ts` | L17–21, L87–91, L113 | `ExamReviewKey` and `submitExamAction` populate `reviewKeys[q.id]` and `wrongQuestions[]` with `correctAnswerId`, `explanation`, `keyImageUrl`. |
| `src/app/exam/[id]/review/page.tsx` | L43–52, L75 | Builds `reviewKeys[q.id]` from server exam data and strips answers via `sanitizeExamForClient(exam)`. |
| `src/components/exam/ExamEngine.tsx` | L197–204, L521, L1078, L1212, L1251 | Merges `submitResult.reviewKeys[q.id]` into `updatedQ`, records `explanation: wq.explanation` into mistakes, and passes `reviewKey` to `<QuestionRenderer>`. |
| `src/components/exam/ResultSummary.tsx` | L226, L357 | Forwards `reviewKeys: serverResult?.reviewKeys` and `explanation: q.explanation`. |
| `src/lib/dailyQuizService.ts` | L426–486 | `transformToSampleQuestion` regex-parses `**Phương pháp:**` (L431) and `**Lời giải chi tiết:**` (L437) into `methodHint`, `reason`, `steps[]` (multi-line fallback at L446–453; hardcoded `trapWarning` at L485). |
| `src/lib/questionBankService.ts` | L272, L349 | **Silent auto-certification:** L349 sets `validationStatus: raw.validationStatus \|\| "validated"`; L272 treats missing `validationStatus` as `"validated"` during filtering. |
| `src/lib/contentEngine.ts` | L252 | Hardcodes `validationStatus: "validated"` when creating bank records. |
| `src/lib/autopsyService.ts` | L91 | Reads `reviewKeys[q.id]?.explanation \|\| q.explanation`. |
| `src/app/api/practice/targeted/route.ts` | L49 | Copies `q.explanation` before calling `sanitizeExamForClient`. |
| `src/core/services/aiOperationsService.ts` | L65–182 | Static mock telemetry and masked placeholder keys. |

---

## 5. Offline CLI Consumers (`E:\testcapture` & `E:\hsa-practice-platform`)

- `scripts/scanner_exam_linter.js` (253 lines): Scans `q.text`, `q.options[].text`, `q.explanation`, `q.figures[].svg_code`, and `q.correctAnswerId`.
- `scripts/engine/hsa_qa_tester_engine.js` (1,987 lines): Runs Gates 1–8 against `q` and writes `logs/qa_report_latest.json` when invoked as CLI with `--summary`.
- `scripts/hsa_pipeline_engine.js` (1,212 lines): Normalizes, renders, solves, writes exam/book JSON in place, and generates preview HTML.
- `scripts/golden_benchmark_runner.js` (523 lines): Evaluates `tests/fixtures/golden_60_benchmark.json` and emits `reports/golden_benchmark_*`.

---

## 6. Protected Exam Engine & Admin Hub Boundaries

The following components and modules are **out of scope for modification** outside strictly scoped solution pass-through and sanitization:
- **Protected Exam Engine:** `ExamEngine.tsx` (timer, section lock, autosave, navigation), `AntiCheatWrapper.tsx`, `Timer.tsx`, `ExamNavigator.tsx`, `HsaSectionExamHub.tsx`, `MobilePassageDrawer.tsx`, `MobileQuestionGridSheet.tsx`, `MobileSingleQuestionView.tsx`, `SharedContext.tsx`, `WatermarkOverlay.tsx`, `QuestionReportModal.tsx`, `FormulaHandbookModal.tsx`, `ScoreReportCertificate.tsx`, `ExamAutopsyView.tsx`, `scoringHelper.ts`, `fillInNormalizer.ts`. (`actions/exam.ts` and `exam/[id]/review/page.tsx` may only pass `hsiSolution`/`verificationStatus` inside `reviewKeys`; `examService.ts` may only add `hsi_solution` to `sanitizeExamForClient`.)
- **Protected Admin Hub:** `src/app/admin/(dashboard)/{users,analytics,security,break-glass,regrading,reports,courses,exams,ai-ops,audit,latex-studio}/`, `src/app/api/admin/{users,analytics,security,ingest-gate,classifier,...}/`, and `studio/page.tsx` batch operations.
- **Immutable Source Assets:** `tests/fixtures/golden_60_benchmark.json`, `src/data/db/question_bank.json`, `src/data/quarantined_questions.json`, and historical `logs/` / `reports/` baselines.
