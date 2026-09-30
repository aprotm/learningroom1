# Original User Request

## 2026-09-15T05:16:02Z

Research and synthesize a comprehensive, rigorous, and evidence-grounded Master Research Report for the HSA (Đánh giá năng lực ĐHQGHN) online examination platform, covering Exam Room UX/UI, Defensive Security & Content Protection, Official HSA 2025-2026 Format, Public & Legal Data Sources, Competitor Architecture, Technical Feasibility on Next.js/React, and Conceptual Data Models.

Working directory: E:/hsa-practice-platform
Integrity mode: development

## Requirements

### R1. Exam Room UX & CBT Interaction Architecture (Team 1)
- Research online CBT exam room ergonomics across modern platforms (HSA official mock, Hocmai, national test engines).
- Detail question panel, answer panel, question grid navigator, multi-section timer, jump-to-question, keyboard shortcuts, formula/image rendering, and autosave state machine.
- Specify responsive adaptations across Desktop, Tablet, and Mobile.

### R2. Hocmai & Competitor Public Product & Exam Flow (Team 2 & Team 7)
- Research public exam flows, scoring mechanisms, result analytics, and public features of 5-10 CBT platforms (Hocmai, 9Study, VietJack, Onluyen, K12Online, etc.).
- Distinguish strictly between [FACT], [OBSERVATION], [INFERENCE], and [UNKNOWN].
- Identify high-value patterns to adopt and anti-patterns / proprietary assets to strictly avoid.

### R3. Defensive Web Security & Content Protection Architecture (Team 3 & Team 4)
- Formulate a defensive threat model for question bank and image assets.
- Detail multi-level defense: Level 0 (UI friction), Level 1 (Strict Authn/Authz), Level 2 (Zero client-side answers), Level 3 (Signed / Short-lived URLs), Level 4 (Dynamic Watermarking), Level 5 (Abuse detection & rate limiting).
- Explicitly identify "Security Theater" vs true security boundaries.

### R4. Official HSA Format & Scoring Standards (Team 5)
- Document official HSA (ĐHQGHN) test specifications for current 2025–2026 format: 3 sections (Quantitative, Qualitative, Science/English choice), 150 questions, 195 minutes, scoring scheme (150 pts), fill-in-the-blank rules, and section lock rules.
- Identify historical changes (pre-2025 vs 2025-2026).

### R5. Public & Legal Question Sources & Licensing Matrix (Team 6)
- Research official sample tests, open educational resources (OER), Creative Commons materials, and public domain resources.
- Classify every source with URL, publisher, coverage, license status, and reuse permissions. Tag unknown licenses as `[LICENSE UNKNOWN]`.

### R6. Technical Feasibility & Next.js/React Stack Architecture (Team 8)
- Assess feasibility of all recommendations on Next.js App Router / React / Tailwind / KaTeX / Firebase/Postgres stack.
- Analyze LaTeX rendering performance, image lightbox, autosave network resilience, server-side timer synchronization, and mobile viewports.

### R7. HSA Conceptual Data Model & Content Pipeline (Team 9)
- Design the conceptual data model covering `Question`, `QuestionVersion`, `QuestionAsset`, `AnswerChoice`, `Exam`, `ExamSection`, `ExamSession`, `Attempt`, `Response`, `Result`, `User`, `ContentAccess`, and `AuditLog`.

### R8. Master Report Synthesis & Product Requirements Matrix (Team 0 Lead)
- Synthesize all findings into the complete 15-section `HSA WEB RESEARCH MASTER REPORT` with Executive Summary, Research Evidence Matrix, "DO NOT BUILD YET", "DO NOT COPY", and Prioritized Product Requirements (P0, P1, P2).

## Acceptance Criteria

### Research Rigor & Attribution
- [ ] Every substantive finding is tagged as `[FACT]`, `[OBSERVATION]`, `[INFERENCE]`, or `[UNKNOWN]`.
- [ ] Primary source URLs and official documentation citations are provided for all official HSA format and scoring claims.
- [ ] No unauthorized bypass techniques, exploits, or proprietary asset copying are proposed.

### Comprehensive Coverage
- [ ] Exam room UX covers desktop and mobile layouts, keyboard interaction, state machine, and reconnect resilience.
- [ ] Content protection differentiates between client-side friction and server-side security boundaries.
- [ ] Data sources matrix explicitly flags license status (`[SAFE TO INGEST]` vs `[REFERENCE ONLY]` vs `[LICENSE UNKNOWN]`).
- [ ] Conceptual data model supports versioning, asset security, sectioned exams, and response tracking.

### Actionable Product Requirements
- [ ] Phased roadmap clearly defines MVP vs V2 vs V3.
- [ ] Prioritized product requirements matrix contains ID, Priority (P0/P1/P2), Requirement, Rationale, Evidence, and Implementation Implications.

## 2026-09-30T11:01:03Z

Execute a comprehensive multi-agent end-to-end user audit of the HSA Master platform (running at http://localhost:3000), testing the system as real student users through complete learning journeys, auditing every interactive button and state mutation with the click-path methodology, and fixing any discovered defects with automated regression tests.

Working directory: E:\hsa-practice-platform
Integrity mode: development

## Requirements

### R1. Student User Journey Audit (Product Lens)
Simulate realistic student usage from cold start across key milestones:
1. Landing on Homepage (/), interacting with Daily Streak check-in, reviewing Featured Course (Hàm hợp - Sơ đồ V), and navigating through the 3-step learning methodology.
2. Launching an exam session (e.g. 15-minute quick sprint or full exam) from /exams or /exam/[id], selecting choices, testing answer retention, navigation between questions, timer countdown, and submitting the test.
3. Reviewing test results, verifying that incorrect answers automatically propagate into the Mistake Notebook (/mistakes).
4. Entering Mistake Notebook (/mistakes), toggling question expansion, starting practice mode for mistakes, verifying answer checking, and confirming status transition to "Đã thành thạo".
5. Accessing Student Dashboard (/dashboard), switching between the 3 Section 3 tracks (Tổ Hợp 1: Tiếng Anh, Tổ Hợp 2: KHTN, Tổ Hợp 3: KHXH), and verifying that dynamic pillar progress, target score, and radar competency chart update accurately.

### R2. Exhaustive Click-Path & State Mutation Audit (Click-Path Audit)
Trace every user-facing button, tab, filter, modal, and input across the target pages to identify subtle state interaction bugs:
- **Sequential Undo**: Handlers where action A sets a state and action B immediately resets it.
- **Dead Paths**: Buttons or links that visually appear interactive but execute no-op or dead handlers.
- **Async Race Conditions**: Multiple async state dispatches that resolve out of order.
- **Stale Closures & Missing State Transitions**: Forms or buttons where state updates fail to render or fail to persist to localStorage/DB.

### R3. Defect Remediation & Verification Loop
For every issue discovered:
- Document with issue code (CLICK-PATH-NNN or UX-FRICTION-NNN), affected component, trace, expected vs actual behavior.
- Implement the minimal, robust code fix.
- Verify through automated browser interaction and ensure all 14 test suites (node --test tests/*.test.js) remain 100% passing.
- Keep source files synchronized across drive paths (E:, D:, and C:).

## Acceptance Criteria

### Click-Path & State Integrity
- [ ] Every primary CTA (Start Exam, Quick Practice, Daily Check-in, Submit Exam, Filter Track, Master Mistake) performs its exact promised action without silent failures.
- [ ] Track selector on Dashboard switches cleanly between Tiếng Anh, KHTN, and KHXH, updating the 3rd pillar and radar axes with zero state desynchronization.
- [ ] Mistake Notebook practice mode allows answering, checking explanations, toggling mastery, and exiting back to the notebook with persistent updated counts.
- [ ] No button suffers from sequential state resets, dead click handlers, or unhandled promise rejections.

### Product Experience & Quality Standards
- [ ] First learning action reachable within 60 seconds of cold start with zero blocking UI errors.
- [ ] Visual asset rendering (KaTeX math typography, images, sign tables) remains crisp and unobstructed during interactive testing.
- [ ] Full test regression suite passes with 0 failures (14/14 test suites, 17/17 tests passing).
