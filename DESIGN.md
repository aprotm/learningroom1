# HSARoom — Design System (Claude Editorial Academic)

## 1. Visual Hierarchy & Locked Color Tokens

Verified from the incumbent codebase (`src/app/globals.css`, `--accent-vnu-emerald: #059669`). **HSARoom Brand Green** remains the primary action accent; **Terracotta** serves strictly as the secondary accent.

| Token Role | CSS Variable | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Warm Ivory** (Primary Ground) | `--surface-ivory` | `#FAF9F5` | Page background across public marketing & account surfaces |
| **Paper** (Surface) | `--surface-paper` | `#F2EFE9` | Alternating section bands, muted containers, footer |
| **Card Surface** | `--surface-card` | `#FFFFFF` | Content cards, interactive question cards, auth forms |
| **Paper Border** | `--border-paper` | `#E6E2D8` | 1px subtle borders and hairline dividers |
| **Deep Ink** (Typography) | `--ink-deep` | `#141413` | Headings, primary copy, dark control bar |
| **Slate** (Neutral & Data) | `--slate-muted` / `--slate-data` | `#57534E` / `#334155` | Body descriptions, metadata, quantitative data |
| **HSARoom Brand Green** (Primary Accent) | `--brand-green` / `--brand-green-hover` | `#059669` / `#047857` | Primary CTAs, active navigation, correct/safe status (`#047857` achieves WCAG AA ≥ 5.2:1 with white text and on `#FAF9F5`) |
| **Terracotta** (Secondary Accent) | `--accent-terracotta` / `--accent-terracotta-soft` | `#C96442` / `#FBF2EE` | Secondary highlights, elective badges, competitive tier indicators |
| **Status: Error** | `--status-wrong` | `#B4342E` | Incorrect answer and form validation feedback |

## 2. Typography

- **Display / Editorial Headings (`--font-serif`):** `Lora` (`latin`, `vietnamese`, weights `500`, `600`, `700`, normal + italic).
  - `H1`: `clamp(2.25rem, 4.2vw, 3.25rem)`, `line-height: 1.16`, `letter-spacing: -0.025em`.
  - `H2`: `clamp(1.65rem, 2.8vw, 2.25rem)`, `line-height: 1.2`, `letter-spacing: -0.02em`.
- **UI & Body (`--font-sans`):** `Be Vietnam Pro` (`400`, `500`, `600`, `700`).
  - Readable prose: `16px–17px`, `line-height: 1.65`, measure `65–72ch`.
  - Minimum readable UI text: `12px` (`text-xs`).
- **Data / Codes / Timers (`--font-mono`):** `JetBrains Mono` with `tabular-nums`.

## 3. Motion Tokens (Subtle Claude Craft)

- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` — entrances, exits, state feedback.
- `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` — on-screen movement.
- `--duration-press: 160ms`, `--duration-ui: 220ms`, `--duration-reveal: 260ms`.
- Active press feedback: `active:scale-[0.97]`.
- Banned: infinite bobbing loops on interactive cards, `hover:scale-105`, `animate-bounce`, `animate-spin` on decorative badges, `scale(0)` entrances, `transition-all`.

## 4. Protected Boundary (Exam Room Isolation)

All exam-taking runtime surfaces remain completely isolated from Phase 1 redesign changes:
- `src/app/exam/[id]/`, `src/app/exam/[id]/review/`
- `src/components/exam/` (`ExamEngine.tsx`, `QuestionRenderer.tsx`, `SolutionRenderer.tsx`, `Timer.tsx`, `AntiCheatWrapper.tsx`)
- `src/app/api/*`, `src/actions/*`, `src/lib/auth.ts`, `src/lib/apiCipher*`, `src/data/db/question_bank.json`
- All `.katex*` CSS rules in `src/app/globals.css`.

## 5. Content Integrity Rules

- Cite only official ĐHQGHN HSA exam structure facts (150 questions / 195 minutes total; Part 1: 50q / 75m with 35 MCQ + 15 short-answer fill-in; Part 2: 50q / 60m with 25 single + 5 passages × 5q; Part 3: 50q / 60m choosing Science B1 3-of-5 or English B2).
- Never invent unverified score-loss claims or fabricated marketing statistics.
- Zero kicker/eyebrow pills above headings; let headings carry their own hierarchy.
