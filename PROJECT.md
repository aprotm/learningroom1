# Project: HSA Practice Platform Research & Architecture Synthesis

## Architecture & Scope
This project produces an authoritative, evidence-grounded Master Research Report (`HSA_WEB_RESEARCH_MASTER_REPORT.md`) and supporting domain research artifacts in `research/` for the HSA (Đánh giá năng lực ĐHQGHN) Computer-Based Testing (CBT) practice platform.

### Core Pillars
1. **Exam Room UX & CBT Interaction Architecture**: State machines, responsive design, keyboard ergonomics, timer synchronization, autosave.
2. **Competitor Ecosystem & Analysis**: In-depth analysis of Hocmai, 9Study, VietJack, Onluyen, K12Online, etc., highlighting high-value patterns and anti-patterns.
3. **Defensive Security & Content Protection**: Multi-layer security architecture (Level 0–5), differentiating security theater from true security boundaries.
4. **Official HSA 2025-2026 Format & Scoring**: 3 sections, 150 questions, 195 minutes, choice between Science and English, fill-in-the-blank handling, historical changes.
5. **Public & Legal Data Sources & Licensing**: Matrix classifying sources as `[SAFE TO INGEST]`, `[REFERENCE ONLY]`, or `[LICENSE UNKNOWN]`.
6. **Technical Feasibility & Next.js/React Stack**: Evaluation of Next.js App Router, React, Tailwind, KaTeX, Postgres/Firebase, client autosave, latency.
7. **Conceptual Data Model & Content Pipeline**: Entity specifications, versioning, asset storage, session progression, and response audit trails.
8. **Master Report & Requirements Matrix**: 15-section master report including Executive Summary, P0/P1/P2 PRD matrix, "DO NOT BUILD YET", and "DO NOT COPY".

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | CBT Exam Room UX & Ergonomics | Desktop/Tablet/Mobile layout, question grid, keyboard navigation, autosave state machine | M1 | ORIGINAL_REQUEST §R1 |
| 2 | Competitor Flow & Benchmarking | Analysis of 5-10 CBT platforms, adoption vs anti-patterns | M2 | ORIGINAL_REQUEST §R2 |
| 3 | Defensive Web Security Architecture | Level 0-5 protection, threat modeling, anti-leak boundaries | M3 | ORIGINAL_REQUEST §R3 |
| 4 | Official HSA 2025-2026 Specifications | Sections, timings, scoring, fill-in-the-blank, historical evolution | M4 | ORIGINAL_REQUEST §R4 |
| 5 | Public & Legal Data Licensing Matrix | Repository inventory, copyright status, usage classification | M5 | ORIGINAL_REQUEST §R5 |
| 6 | Next.js/React Technical Feasibility | App Router, KaTeX, image rendering, autosave resilience, server timer sync | M6 | ORIGINAL_REQUEST §R6 |
| 7 | Conceptual Data Model & Pipeline | ERD, question/session schemas, asset security, audit trails | M7 | ORIGINAL_REQUEST §R7 |
| 8 | Master Report Synthesis & PRD Matrix | 15-section report, Executive Summary, P0/P1/P2 matrix, DO NOT BUILD/COPY | M8 | ORIGINAL_REQUEST §R8 |
| 9 | Rigorous Verification & Forensic Audit | Objective review, adversarial challenge, zero-tolerance integrity audit | M9 | Acceptance Criteria |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | R1 Research: Exam Room UX | Investigate and write `research/r1_exam_room_ux.md` | None | DONE |
| M2 | R2 Research: Competitor Ecosystem | Investigate and write `research/r2_competitor_analysis.md` | None | DONE |
| M3 | R3 Research: Defensive Security | Investigate and write `research/r3_defensive_security.md` | None | DONE |
| M4 | R4 Research: Official HSA Format | Investigate and write `research/r4_official_hsa_specs.md` | None | DONE |
| M5 | R5 Research: Data Sources & Licensing | Investigate and write `research/r5_licensing_matrix.md` | None | DONE |
| M6 | R6 Research: Technical Feasibility | Investigate and write `research/r6_technical_feasibility.md` | None | DONE |
| M7 | R7 Research: Conceptual Data Models | Investigate and write `research/r7_conceptual_data_model.md` | None | DONE |
| M8 | Master Report Synthesis | Assemble `HSA_WEB_RESEARCH_MASTER_REPORT.md` (15 sections) | M1-M7 | IN_PROGRESS |
| M9 | Review, Challenge & Forensic Audit | Reviewer, Challenger, and Auditor verification | M8 | PLANNED |

## Interface Contracts
### Domain Research Reports ↔ Master Report Synthesis
- Input: Verified research artifacts in `research/` adhering to strict truth-tagging (`[FACT]`, `[OBSERVATION]`, `[INFERENCE]`, `[UNKNOWN]`) with full primary-source citations.
- Output: `HSA_WEB_RESEARCH_MASTER_REPORT.md` integrating all domain insights into 15 mandatory sections.

## Code & Artifact Layout
```
E:/hsa-practice-platform/
├── HSA_WEB_RESEARCH_MASTER_REPORT.md  # Final Master Research Report
├── PROJECT.md                         # Project-wide scope and tracking
├── ORIGINAL_REQUEST.md                # Verbatim user requirements
├── research/                          # Domain research outputs
│   ├── r1_exam_room_ux.md
│   ├── r2_competitor_analysis.md
│   ├── r3_defensive_security.md
│   ├── r4_official_hsa_specs.md
│   ├── r5_licensing_matrix.md
│   ├── r6_technical_feasibility.md
│   └── r7_conceptual_data_model.md
└── .agents/
    ├── orchestrator_1/                # Orchestrator state & plans
    └── <subagent_dirs>/               # Subagent working directories
```
