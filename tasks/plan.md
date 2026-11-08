# Implementation Plan: Automated Math Render & Illustration Audit + Remediation

## Overview
Build and execute a multi-stage audit and remediation pipeline across all 125 HSA Quantitative Math exams (`src/data/exams/dinh-luong-*.json`, 6,252 questions), Studio math items (`src/data/db/studio_questions.json`, 1,132 questions), Studio UI (`/admin/studio`), and the Exam Room UI (`QuestionRenderer`, `SolutionRenderer`, `MathText`).

## Architecture Decisions
- **Read-Only Audit Reporting for Content/Key Decisions (Group A):** Questions mentioning visuals without attached images (31 items), answer key vs. explanation conclusion discrepancies (51 items), empty explanations (6 items), and 51-question exams (`dinh-luong-38.json`, `dinh-luong-51.json`) are documented with full context in `docs/MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md` without modifying grading keys or deleting questions.
- **Automated Remediation for Rendering & Asset Syntax (Group B):** Fix UI rendering components (`MathText.tsx`, `QuestionRenderer.tsx`, `studio/page.tsx`, `studioService.ts`, `latexHelper.ts`) and remediate LaTeX delimiter parity, bare LaTeX commands, and duplicate image declarations in `src/data/exams/dinh-luong-*.json` and `src/data/db/studio_questions.json`.
- **Immutable Central Question Bank:** `src/data/db/question_bank.json` remains untouched per user constraint.

## Task List

### Phase 1: Foundation & Forensic Audit
- [ ] Task 1: Create `tasks/plan.md`, `tasks/todo.md`, and build `scripts/audit-math-render-and-images.js`
- [ ] Task 2: Execute forensic audit and generate `docs/MATH_RENDER_AND_IMAGE_AUDIT_REPORT.md` + `docs/math_audit_details.json`

### Checkpoint 1: Foundation
- [ ] Audit report generated with 100% question IDs, exam files, and root-cause analysis

### Phase 2: Core UI & Rendering Engine Fixes
- [ ] Task 3: Upgrade `src/lib/studioService.ts`, `src/app/admin/(dashboard)/studio/page.tsx`, and `src/components/ui/MathText.tsx`
- [ ] Task 4: Harden `src/components/exam/QuestionRenderer.tsx` and `src/lib/latexHelper.ts`

### Checkpoint 2: Core Features
- [ ] `npx tsc --noEmit` passes with 0 errors; Studio and Exam Room components render images and LaTeX cleanly

### Phase 3: Safe Data Remediation & E2E Verification
- [ ] Task 5: Build and run `scripts/remediate-math-latex-and-images.js` on 125 Math exams + `studio_questions.json`
- [ ] Task 6: Create and run `tests/e2e-math-render-integrity.test.js` + full regression suite

### Checkpoint 3: Complete
- [ ] All automated tests pass (100%)
- [ ] Post-remediation audit confirms 0 unbalanced `$`, 0 bare LaTeX, 0 duplicate image declarations, and 0 broken image files
