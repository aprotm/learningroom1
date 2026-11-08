# Task Breakdown & Checklist (`tasks/todo.md`)

## Task 1: Build Forensic Math Auditor Script
**Description:** Create `scripts/audit-math-render-and-images.js` to inspect all 125 `dinh-luong-*.json` exams (6,215 questions) and 1,132 math items in `studio_questions.json` across stem, options, key, explanation, image files, and KaTeX AST compilation.

**Acceptance criteria:**
- [x] Scans all 125 `dinh-luong-*.json` files and `src/data/db/studio_questions.json`
- [x] Detects Group A issues (missing required visual, key vs explanation mismatch, empty explanation, exam question count != 50)
- [x] Detects Group B issues (unbalanced `$`, bare LaTeX commands, KaTeX compile errors, duplicate image declarations, unrendered `solution_images` in Studio)

**Verification:**
- [x] `node scripts/audit-math-render-and-images.js` exits with code 0 and outputs structured audit data

---

## Task 2: Generate Comprehensive Forensic Audit Report
**Description:** Run the forensic auditor to produce `docs/MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md` and `docs/math_audit_details.json` documenting every single anomalous question from stem to key, Studio, and Exam UI.

**Acceptance criteria:**
- [x] `docs/MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md` contains full tables for all Group A review items and Group B technical metrics
- [x] Includes detailed technical breakdown of Group B LaTeX and image rendering issues and remediation strategy

**Verification:**
- [x] Verify `docs/MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md` and `docs/math_audit_details.json` exist and are non-empty

---

## Checkpoint: After Tasks 1-2
- [x] Forensic report complete and verified against baseline counts

---

## Task 3: Upgrade Studio UI & Universal MathText Component
**Description:** Fix `studioService.ts` to parse and return `solution_images`, update `src/app/admin/(dashboard)/studio/page.tsx` to render `solution_images` and normalize image paths, and upgrade `src/components/ui/MathText.tsx` to render inline Markdown images `![alt](url)`.

**Acceptance criteria:**
- [x] `studioService.ts` returns `solution_images: string[]` on every `StudioQuestion`
- [x] `studio/page.tsx` renders `q.solution_images` inside the solution section with Lightbox zoom support and safe path normalization
- [x] `MathText.tsx` renders inline `![alt](url)` Markdown images as `<img>` elements instead of raw text

**Verification:**
- [x] `npx tsc --noEmit` succeeds

---

## Task 4: Harden Exam Room QuestionRenderer & latexHelper
**Description:** Fix `QuestionRenderer.tsx` to use `effectiveCorrectAnswerId` for option highlighting and prevent duplicate `effectiveKeyImageUrl` rendering when already embedded in `effectiveExplanation`. Enhance `latexHelper.ts` to wrap bare trigonometric/algebraic expressions and protect relational operators inside math blocks.

**Acceptance criteria:**
- [x] `QuestionRenderer.tsx` uses `effectiveCorrectAnswerId` on line 285
- [x] `QuestionRenderer.tsx` guards `effectiveKeyImageUrl` with `!isImageEmbeddedInText(effectiveExplanation, effectiveKeyImageUrl)`
- [x] `latexHelper.ts` cleanly wraps bare LaTeX expressions and heals mismatched environments without corrupting HTML tags

**Verification:**
- [x] `npx tsc --noEmit` succeeds

---

## Checkpoint: After Tasks 3-4
- [x] TypeScript compilation passes (`npx tsc --noEmit`)
- [x] UI components verified

---

## Task 5: Remediate LaTeX & Image Syntax in 125 Math Exams + studio_questions.json
**Description:** Build and execute `scripts/remediate-math-latex-and-images.js` to heal unbalanced `$` delimiters, wrap bare LaTeX commands in `$...$`, heal KaTeX AST compilation errors, and deduplicate redundant markdown image tags in `src/data/exams/dinh-luong-*.json` and `src/data/db/studio_questions.json` while leaving `correctAnswerId` and `src/data/db/question_bank.json` untouched.

**Acceptance criteria:**
- [x] 0 unbalanced `$` delimiters in `dinh-luong-*.json` and `studio_questions.json`
- [x] 0 bare LaTeX commands in `dinh-luong-*.json` and `studio_questions.json`
- [x] 0 KaTeX compile errors (`throwOnError: true`) across all 125 `dinh-luong-*.json` files
- [x] 0 duplicate stem markdown + `imageUrl` declarations in `dinh-luong-*.json`
- [x] `git diff src/data/db/question_bank.json` is empty (untouched)
- [x] All `correctAnswerId` values in `dinh-luong-*.json` are 100% preserved

**Verification:**
- [x] Re-run `node scripts/audit-math-render-and-images.js` and verify all Group B syntax error counts drop to 0

---

## Task 6: E2E Regression & Live Visual Verification Suite
**Description:** Create `tests/e2e-math-render-integrity.test.js` to verify all 125 Math exams, Studio data, and UI rendering contracts, then run platform test suites.

**Acceptance criteria:**
- [x] `node --test tests/e2e-math-render-integrity.test.js` passes 100%
- [x] `node --test tests/remediation-and-parity-integrity.test.js` passes 100%

**Verification:**
- [x] Run test suites and `npx tsc --noEmit`
