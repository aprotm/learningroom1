# ADR-0002: HSA Master Core Specification v2.0 — Ingestion Gate, Additive Regrading, and Hash-Chained Audit

**Date**: 2026-10-01  
**Status**: proposed (Awaiting Tech Lead Sign-off)  
**Deciders**: Platform Architect, Tech Lead, Security Lead  

## Context

Following the initial Hexagonal Architecture implementation (ADR-0001), the Tech Lead Architecture Review established 8 MUST invariants and 5 SHOULD guidelines required before proceeding with core business logic implementation. The upstream source (`HSA_EXAM_TOOL`) requires frozen contracts, while the exam room and scoring engine must enforce absolute immutability, leak protection, and zero silent grading failures.

## Decision

We freeze and adopt the **HSA Master Core Architecture Specification v2.0** (`docs/architecture/HSA_MASTER_CORE_SPEC_V2.md`):

1. **Ingestion Gate (MUST-1)**: Enforce a strict 5-gate pipeline (50/50 exact questions, zero FAILED_* markers, bi-directional 2-way image integrity, SHA-256 manifest verification, and schema compliance) for all imported test banks.
2. **Answer Leakage Scanner (MUST-2)**: Automatically inspect image histograms for red/green circular markers or bounding boxes around answer choices and quarantine suspects.
3. **Stimulus Clusters & Option Images (MUST-3)**: Model multi-question stimuli (`StimulusCluster` for questions 48-50) and per-option images (`options[].image`).
4. **Two-Pass Scoring for Fill-in-the-Blank (MUST-4)**: Normalize strings (comma/dot, strip units) and mathematically evaluate fractions versus decimals with configurable tolerance epsilon ($\epsilon = 0.01$).
5. **Hash-Chained Audit Trail (MUST-5)**: Implement cryptographic SHA-256 hash chains across all audit events to guarantee non-repudiation and tamper-evident append-only storage.
6. **AI Ops Ingestion Discipline (MUST-6)**: Strict model allowlist, per-key token bucket (5 RPM), session stamping (`gitCommitHash` + `configHash`), and raw response quarantine.
7. **Auto-Save Conflict Resolution & Pause Life-Cycle (MUST-7)**: Server-wins with monotonic sequence vectors, 45s heartbeat, and freeze-countdown `ResumeToken` during maintenance.
8. **Additive Re-grading (MUST-8)**: Re-grading generates additive `ScoreRevision` records without ever mutating original `AttemptSnapshot` entries.

## Consequences

### Positive
- Prevents upstream extraction defects from polluting production exam banks.
- Guarantees absolute mathematical fairness and historical score integrity.
- Provides cryptographic evidence of data immutability.
- Safe operational maintenance with zero loss of student exam time.

### Negative
- Higher initial schema validation overhead.
- Requires image processing utilities for leak detection during batch import.
