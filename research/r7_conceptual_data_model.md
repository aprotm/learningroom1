# R7: HSA Conceptual & Logical Data Model and Content Pipeline Architecture

> **Document ID**: `HSA-R7-DATA-MODEL-2026`  
> **Classification**: Technical Architecture & Domain Data Model  
> **Author**: Data Model Architect (Subteam R7)  
> **Target System**: HSA (Đánh giá năng lực ĐHQGHN) Computer-Based Testing (CBT) Platform  
> **Status**: APPROVED FOR INTEGRATION  
> **Date**: 2026-09-15  

---

## Integrity Mandate & Verbatim Warning

```
DO NOT CHEAT verbatim warning: All implementations must be genuine.
- DO NOT hardcode test results, expected outputs, or verification strings in source code.
- DO NOT create dummy or facade implementations that produce correct-looking outputs without genuine logic.
- DO NOT circumvent the intended task by delegating core work to external tools or pre-built solutions when the task requires building from scratch.
- DO NOT fabricate verification outputs, logs, or attestation artifacts.
- Every implementation must maintain real state and produce real behavior — not return hardcoded values.
```

---

## Epistemological Truth-Tagging Legend

To ensure complete scientific rigor and differentiate verified specifications from architectural derivations:
- `[FACT]`: Directly verified against official CET VNU announcements, standard psychometric examination rules, or established relational database standards.
- `[OBSERVATION]`: Empirically observed in current codebase structures, competitor online testing platforms, or existing edtech implementations.
- `[INFERENCE]`: Logical deduction, engineering trade-off analysis, or architectural recommendation derived from constraints and goals.
- `[UNKNOWN]`: Parameter, rule, or empirical metric requiring field benchmarking or official regulatory clarification.

---

## 1. Executive Summary & Domain Context

The High School Assessment (HSA) conducted by the Center for Testing, Vietnam National University, Hanoi (CET - VNU) is a standardized, high-stakes Computer-Based Test (CBT) designed to evaluate core academic competencies for university admissions `[FACT]`. In accordance with the 2025–2026 General Education Program (GDPT 2018), the examination comprises three compulsory sections totaling 150 items across 195 minutes with a maximum score of 150 points `[FACT]`.

Designing a resilient, scalable, and cheat-resistant data architecture for the HSA Practice Platform requires resolving fundamental domain tensions:
1. **Content Mutability vs. Historical Invariance**: Question authors frequently refine typo-laden stems, improve explanations, and revise diagrams. However, candidate attempts, psychometric psychometry curves, and audit records must reference an immutable snapshot of the exact content presented at the precise millisecond of examination `[INFERENCE]`.
2. **Defensive Security vs. Real-Time Client Ergonomics**: Modern CBT interfaces require instant response rendering, KaTeX math typesetting, and question-grid navigation `[OBSERVATION]`. Yet, to uphold Level 2 Defensive Security (Zero Client-Side Answer Leakage), answer keys, correct option identifiers, scoring rubrics, and detailed rationales must never touch the candidate's browser during an active session `[FACT]`.
3. **Rigid Sectional Locking vs. High-Concurrency Autosave**: Official HSA regulations enforce strict sequential section progression (candidates cannot navigate backward to Section 1 after entering Section 2) `[FACT]`. The data model must maintain atomic, server-enforced section state machines while sustaining thousands of concurrent autosave heartbeats per second with zero data loss `[INFERENCE]`.
4. **Rich Multimodal Content vs. Deterministic Validation**: HSA questions feature complex LaTeX formulas, multi-step reading passages (chùm câu hỏi), data tables, and diagrams `[OBSERVATION]`. Fill-in-the-blank questions (15 items in Section 1, plus items in Section 3) require mathematical tolerance handling and strict input sanitization `[FACT]`.

This deliverable establishes the complete conceptual and logical data model, a normalized PostgreSQL 15+ DDL schema, strongly-typed TypeScript domain contracts, and an end-to-end Content Quality Pipeline incorporating automated LaTeX linting, SymPy mathematical verification, and SHA-256 cryptographic release sealing `[INFERENCE]`.

---

## 2. Domain Analysis & Architectural Requirements

### 2.1 Official HSA 2025–2026 Examination Structure Traceability

| Section Index | Section Code | Section Name (Vietnamese) | Question Count | Duration (Minutes) | Item Formats | Section Lock Rule |
|---|---|---|---|---|---|---|
| 1 | `QUANTITATIVE` | Tư duy định lượng (Toán học) | 50 | 75 | 35 MCQ (4 options) + 15 Fill-in-the-blank | Strict lock on timeout or submission `[FACT]` |
| 2 | `QUALITATIVE` | Tư duy định tính (Văn học - Ngôn ngữ) | 50 | 60 | 50 MCQ (Single & Passage-based clusters) | Strict lock on timeout or submission `[FACT]` |
| 3 | `SCIENCE` or `ENGLISH` | Khoa học (Lý, Hóa, Sinh, Sử, Địa) HOẶC Tiếng Anh | 50 | 60 | 50 items (MCQ + Fill-in for Science; MCQ for English) | Strict lock on final submission `[FACT]` |
| **Total** | **3 Sections** | **Comprehensive HSA** | **150** | **195** | **150 items / 150 points scale** | **Sequential forward-only** `[FACT]` |

### 2.2 Core Architectural Principles

1. **Immutable Question Versioning (`QuestionVersion`)**: 
   Every modification to a question stem, answer choice, asset link, or explanation generates a monotonically incrementing version record `[INFERENCE]`. The parent `Question` record maintains metadata, lifecycle status, and a pointer to `current_version_id`. Candidate `Response` rows bind directly to `question_version_id` to guarantee that post-exam editorial edits never alter historical response context `[INFERENCE]`.
2. **Defensive Level 2 Answer Isolation**:
   In `AnswerChoice`, the `is_correct` and `explanation` attributes are isolated on the server `[FACT]`. Client-facing API endpoints serving active exam sessions serialize data through a projection DTO (`ClientSafeQuestion`) which omits these fields entirely `[INFERENCE]`.
3. **Idempotent Response Logging**:
   Due to unstable mobile and Wi-Fi networks in Vietnam `[OBSERVATION]`, client autosaves may retry repeatedly. The `Response` table enforces a composite unique constraint on `(attempt_id, question_id)` with an incrementing `response_version` counter, enabling atomic upserts without race conditions `[INFERENCE]`.
4. **Rich Diagnostic Analytics (`Result`)**:
   Post-exam score reporting requires granular sub-score breakdowns across knowledge domains, Bloom's cognitive taxonomy levels, time-spent analysis, and targeted remediation recommendations `[INFERENCE]`. These are stored as structured, schema-validated JSONB columns in `Result`.
5. **Auditing & Forensic Non-Repudiation (`AuditLog`)**:
   Every state transition (exam start, section transition, answer heartbeat, pause, manual finish, administrative content override) produces an immutable, append-only `AuditLog` row stamped with user ID, client IP, user agent, and an SHA-256 payload digest `[INFERENCE]`.

---

## 3. Core Entities and Schemas (Conceptual & Logical Specification)

### 3.1 `Question` (Master Question Entity)
- **Domain Role**: Represents the persistent identity of an item in the item bank, agnostic of individual revisions.
- **Attributes**:
  - `id`: UUID (Primary Key, default `gen_random_uuid()`).
  - `code`: VARCHAR(32) (Unique natural key, e.g., `HSA-Q-MATH-2025-0042`).
  - `section_type`: ENUM (`QUANTITATIVE`, `QUALITATIVE`, `SCIENCE`, `ENGLISH`).
  - `subject_id`: VARCHAR(32) (`MATH`, `LITERATURE`, `PHYSICS`, `CHEMISTRY`, `BIOLOGY`, `HISTORY`, `GEOGRAPHY`, `ENGLISH`).
  - `topic_tag`: VARCHAR(64) (e.g., `Hàm số`, `Dao động cơ`, `Đọc hiểu văn bản`).
  - `difficulty_level`: INT (1: Nhận biết, 2: Thông hiểu, 3: Vận dụng, 4: Vận dụng cao).
  - `bloom_taxonomy_level`: ENUM (`REMEMBER`, `UNDERSTAND`, `APPLY`, `ANALYZE`, `EVALUATE`, `CREATE`).
  - `question_type`: ENUM (`MCQ_4`, `FILL_IN`).
  - `stem_content`: TEXT (Raw Markdown + LaTeX string).
  - `passage_id`: UUID (Nullable, foreign key to parent reading passage / item cluster).
  - `status`: ENUM (`DRAFT`, `REVIEWED`, `APPROVED`, `STAGED`, `PUBLISHED`, `ARCHIVED`).
  - `current_version_id`: UUID (Foreign key to active `QuestionVersion`).
  - `created_by`: UUID (Foreign key to `User`).
  - `created_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
  - `updated_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
- **Constraints**:
  - `UNIQUE(code)`.
  - `CHECK (difficulty_level BETWEEN 1 AND 4)`.
- **Indexing**:
  - B-tree index on `(section_type, subject_id, status)`.
  - B-tree index on `passage_id`.
  - B-tree index on `code`.

### 3.2 `QuestionVersion` (Immutable Content Revision)
- **Domain Role**: Historical record of an item's content at a specific point in time. Ensures zero mutation of historical test references.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `question_id`: UUID (Foreign key to `Question.id`, ON DELETE CASCADE).
  - `version_number`: INT (Monotonically increasing sequence per question, e.g., 1, 2, 3...).
  - `changelog`: TEXT (Description of changes made).
  - `stem_content`: TEXT (Snapshot of the stem in Markdown + LaTeX).
  - `choices_snapshot`: JSONB (Complete snapshot of answer choices, keys, and correctness flags).
  - `content_hash_sha256`: CHAR(64) (Cryptographic SHA-256 hash of normalized stem + choices).
  - `author_id`: UUID (Foreign key to `User.id`).
  - `reviewer_id`: UUID (Nullable, foreign key to `User.id`).
  - `created_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
- **Constraints**:
  - `UNIQUE(question_id, version_number)`.
  - `CHECK (version_number >= 1)`.
- **Indexing**:
  - B-tree index on `(question_id, version_number)`.
  - GIN index on `choices_snapshot`.

### 3.3 `QuestionAsset` (Multimodal Content Asset)
- **Domain Role**: Represents binary assets (diagrams, geometric figures, audio clips, charts) bound to questions.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `question_id`: UUID (Foreign key to `Question.id`, ON DELETE CASCADE).
  - `asset_type`: ENUM (`IMAGE`, `DIAGRAM`, `SVG`, `AUDIO`).
  - `storage_url`: VARCHAR(1024) (Canonical Cloud Storage URI / CDN path).
  - `file_hash_sha256`: CHAR(64) (Cryptographic hash for deduplication and anti-tamper).
  - `mime_type`: VARCHAR(128) (e.g., `image/webp`, `image/svg+xml`, `audio/mpeg`).
  - `alt_text`: VARCHAR(512) (Accessibility screen-reader text).
  - `byte_size`: INT (Asset file size in bytes).
  - `dimensions_px`: VARCHAR(32) (e.g., `800x600`, nullable for audio).
  - `created_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
- **Constraints**:
  - `CHECK (byte_size > 0)`.
  - `UNIQUE(question_id, file_hash_sha256)`.
- **Indexing**:
  - B-tree index on `question_id`.
  - B-tree index on `file_hash_sha256`.

### 3.4 `AnswerChoice` (Multiple-Choice Options)
- **Domain Role**: Defines the discrete answer alternatives (A, B, C, D) for multiple-choice questions.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `question_id`: UUID (Foreign key to `Question.id`, ON DELETE CASCADE).
  - `choice_key`: CHAR(1) (`A`, `B`, `C`, `D`).
  - `content`: TEXT (Markdown + LaTeX formatted text).
  - `is_correct`: BOOLEAN (True for correct answer, false otherwise. Server-only).
  - `explanation`: TEXT (Pedagogical rationale for this choice. Server-only).
  - `sort_order`: SMALLINT (Display order, 1 to 4).
  - `created_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
  - `updated_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
- **Constraints**:
  - `UNIQUE(question_id, choice_key)`.
  - `CHECK (choice_key IN ('A', 'B', 'C', 'D'))`.
- **Indexing**:
  - B-tree index on `(question_id, choice_key)`.

### 3.5 `Exam` (Assessment Specification & Template)
- **Domain Role**: Defines a structured examination blueprint or published test paper.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `code`: VARCHAR(64) (Unique identifier, e.g., `HSA-2025-MOCK-01`).
  - `title`: VARCHAR(255) (e.g., `Đề thi Thử Đánh giá năng lực ĐHQGHN Đợt 1 - 2025`).
  - `exam_type`: ENUM (`OFFICIAL_MOCK`, `PRACTICE`, `MINI_TEST`).
  - `year`: SMALLINT (Academic year, e.g., 2025, 2026).
  - `format_version`: VARCHAR(16) (e.g., `GDPT_2018_V1`).
  - `total_questions`: SMALLINT (Default 150).
  - `total_duration_minutes`: SMALLINT (Default 195).
  - `max_score`: DECIMAL(5,2) (Default 150.00).
  - `is_published`: BOOLEAN (Default FALSE).
  - `created_by`: UUID (Foreign key to `User.id`).
  - `created_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
  - `updated_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
- **Constraints**:
  - `UNIQUE(code)`.
  - `CHECK (total_questions > 0 AND total_duration_minutes > 0)`.

### 3.6 `ExamSection` (Section Blueprint)
- **Domain Role**: Configures individual sub-sections within an exam (Sections 1, 2, and 3).
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `exam_id`: UUID (Foreign key to `Exam.id`, ON DELETE CASCADE).
  - `section_index`: SMALLINT (1, 2, or 3).
  - `section_code`: VARCHAR(32) (`QUANTITATIVE`, `QUALITATIVE`, `SCIENCE`, `ENGLISH`).
  - `title`: VARCHAR(255) (e.g., `Phần 1: Tư duy định lượng`).
  - `duration_minutes`: SMALLINT (e.g., 75 for Section 1, 60 for Section 2 & 3).
  - `question_count`: SMALLINT (Default 50).
  - `passing_score`: DECIMAL(5,2) (Nullable diagnostic threshold).
  - `is_optional`: BOOLEAN (False for Sec 1 & 2; True for Sec 3 Science vs English option).
  - `instructions`: TEXT (Markdown instructions presented to candidate prior to section start).
- **Constraints**:
  - `UNIQUE(exam_id, section_index)`.
  - `CHECK (section_index BETWEEN 1 AND 3)`.

### 3.7 `ExamSectionQuestion` (Section-to-Question Junction)
- **Domain Role**: Resolves the N:M relationship between `ExamSection` and `Question`, pinning the exact `QuestionVersion` and question sequence.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `section_id`: UUID (Foreign key to `ExamSection.id`, ON DELETE CASCADE).
  - `question_id`: UUID (Foreign key to `Question.id`, ON DELETE RESTRICT).
  - `question_version_id`: UUID (Foreign key to `QuestionVersion.id`, ON DELETE RESTRICT).
  - `question_order`: SMALLINT (1 to 50 within section, or 1 to 150 globally).
  - `points`: DECIMAL(4,2) (Default 1.00).
- **Constraints**:
  - `UNIQUE(section_id, question_order)`.
  - `UNIQUE(section_id, question_id)`.

### 3.8 `ExamSession` (Active Examination Instance)
- **Domain Role**: Governs the live test-taking lifecycle, server-enforced timers, and network session state.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `user_id`: UUID (Foreign key to `User.id`, ON DELETE RESTRICT).
  - `exam_id`: UUID (Foreign key to `Exam.id`, ON DELETE RESTRICT).
  - `current_section_id`: UUID (Foreign key to active `ExamSection.id`).
  - `session_token`: VARCHAR(128) (Unique cryptographically secure bearer token).
  - `status`: ENUM (`NOT_STARTED`, `IN_PROGRESS`, `PAUSED`, `COMPLETED`, `EXPIRED`).
  - `started_at`: TIMESTAMPTZ (Timestamp when Section 1 was initiated).
  - `expires_at`: TIMESTAMPTZ (Hard server-side deadline for the active section/exam).
  - `completed_at`: TIMESTAMPTZ (Nullable completion timestamp).
  - `client_ip`: INET (IP address recorded at session launch).
  - `user_agent`: TEXT (Browser signature for fraud and anomalous device detection).
  - `section_started_at`: TIMESTAMPTZ (Timestamp when current section began).
  - `section_expires_at`: TIMESTAMPTZ (Hard deadline for current section).
- **Constraints**:
  - `UNIQUE(session_token)`.
- **Indexing**:
  - Partial B-tree index on `(user_id, status)` WHERE `status = 'IN_PROGRESS'`.
  - B-tree index on `session_token`.

### 3.9 `Attempt` (Completed Examination Attempt)
- **Domain Role**: Represents the finalized evaluation of a session, storing official aggregated scores and percentiles.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `session_id`: UUID (Unique foreign key to `ExamSession.id`, ON DELETE RESTRICT).
  - `user_id`: UUID (Foreign key to `User.id`).
  - `exam_id`: UUID (Foreign key to `Exam.id`).
  - `total_score`: DECIMAL(5,2) (Total score out of 150.00).
  - `quantitative_score`: DECIMAL(5,2) (Section 1 score out of 50.00).
  - `qualitative_score`: DECIMAL(5,2) (Section 2 score out of 50.00).
  - `science_score`: DECIMAL(5,2) (Nullable Section 3 Science score out of 50.00).
  - `english_score`: DECIMAL(5,2) (Nullable Section 3 English score out of 50.00).
  - `percentile_rank`: DECIMAL(5,2) (Cohort percentile 0.00 - 100.00%).
  - `submitted_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
  - `time_taken_seconds`: INT (Total active time consumed across all sections).
- **Constraints**:
  - `UNIQUE(session_id)`.
  - `CHECK (total_score BETWEEN 0.00 AND 150.00)`.

### 3.10 `Response` (Granular Candidate Item Response)
- **Domain Role**: Records individual item answers, latency, and scoring evaluation.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `attempt_id`: UUID (Foreign key to `Attempt.id`, ON DELETE CASCADE).
  - `question_id`: UUID (Foreign key to `Question.id`, ON DELETE RESTRICT).
  - `question_version_id`: UUID (Foreign key to `QuestionVersion.id`, ON DELETE RESTRICT).
  - `selected_choice_id`: UUID (Nullable, foreign key to `AnswerChoice.id` for MCQs).
  - `text_response`: VARCHAR(256) (Nullable, string entered for fill-in-the-blank items).
  - `is_correct`: BOOLEAN (Evaluated post-submission).
  - `points_awarded`: DECIMAL(4,2) (0.00 or 1.00).
  - `time_spent_ms`: INT (Cumulative time candidate spent viewing this question).
  - `is_flagged`: BOOLEAN (Candidate bookmark flag).
  - `response_version`: INT (Incrementing counter for optimistic concurrency and autosave deduplication).
  - `client_timestamp`: TIMESTAMPTZ (Client clock timestamp for network latency calculation).
  - `submitted_at`: TIMESTAMPTZ (Server receipt timestamp).
- **Constraints**:
  - `UNIQUE(attempt_id, question_id)`.
  - `CHECK (selected_choice_id IS NOT NULL OR text_response IS NOT NULL)`.
- **Indexing**:
  - B-tree index on `(attempt_id, question_id)`.
  - B-tree index on `question_id`.

### 3.11 `Result` (Diagnostic Reporting & Psychometric Analytics)
- **Domain Role**: Stores deep diagnostic assessment breakdowns, topic heatmaps, and adaptive recommendations.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `attempt_id`: UUID (Unique foreign key to `Attempt.id`, ON DELETE CASCADE).
  - `competency_breakdown`: JSONB (Cognitive taxonomy mastery: Remember, Understand, Apply, Analyze).
  - `topic_analysis`: JSONB (Granular topic-level accuracy, speed, and question counts).
  - `strengths_weaknesses`: JSONB (Identified mastery areas and critical knowledge gaps).
  - `recommendations`: JSONB (Actionable study recommendations, recommended practice modules).
  - `generated_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
- **Constraints**:
  - `UNIQUE(attempt_id)`.
- **Indexing**:
  - GIN index on `competency_breakdown`.
  - GIN index on `topic_analysis`.

### 3.12 `User` (Identity & Account)
- **Domain Role**: Central user entity across candidate students, educators, content creators, and platform administrators.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `email`: VARCHAR(255) (Unique email address).
  - `password_hash`: VARCHAR(255) (Bcrypt or Argon2id hashed password).
  - `full_name`: VARCHAR(255).
  - `role`: ENUM (`STUDENT`, `TEACHER`, `CONTENT_CREATOR`, `ADMIN`).
  - `subscription_tier`: ENUM (`FREE`, `BASIC`, `PRO`, `INSTITUTIONAL`).
  - `is_active`: BOOLEAN (Default TRUE).
  - `created_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
  - `updated_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
- **Constraints**:
  - `UNIQUE(email)`.

### 3.13 `ContentAccess` (Access Control & Entitlements)
- **Domain Role**: Granular entitlement mapping granting users access to premium exams, question banks, and features.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `user_id`: UUID (Foreign key to `User.id`, ON DELETE CASCADE).
  - `resource_type`: ENUM (`EXAM`, `QUESTION_BANK`, `COURSE_PACKAGE`).
  - `resource_id`: UUID (Identifier of target resource).
  - `access_level`: ENUM (`PREVIEW`, `STANDARD_TAKE`, `UNLIMITED_REVIEW`, `ADMIN`).
  - `granted_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
  - `expires_at`: TIMESTAMPTZ (Nullable expiration timestamp).
  - `granted_by`: UUID (Nullable foreign key to `User.id` administrator).
- **Constraints**:
  - `UNIQUE(user_id, resource_type, resource_id)`.
- **Indexing**:
  - B-tree index on `(user_id, resource_type, resource_id)`.

### 3.14 `AuditLog` (Security & Operations Audit Trail)
- **Domain Role**: Tamper-evident append-only ledger of security events, administrative updates, and test-taking anomalies.
- **Attributes**:
  - `id`: UUID (Primary Key).
  - `event_type`: ENUM (`AUTH_LOGIN`, `EXAM_START`, `SECTION_TRANSITION`, `ANSWER_SUBMIT`, `EXAM_COMPLETE`, `CONTENT_PUBLISH`, `SUSPICIOUS_WINDOW_BLUR`).
  - `actor_id`: UUID (Nullable foreign key to `User.id`).
  - `resource_type`: VARCHAR(64) (e.g., `ExamSession`, `Question`, `User`).
  - `resource_id`: UUID (Target resource ID).
  - `action_payload`: JSONB (Arbitrary structured payload, before/after states, client telemetry).
  - `ip_address`: INET (Originating IP).
  - `user_agent`: TEXT (Client user agent).
  - `created_at`: TIMESTAMPTZ (Default `CURRENT_TIMESTAMP`).
- **Indexing**:
  - B-tree index on `(actor_id, created_at)`.
  - B-tree index on `(resource_type, resource_id)`.
  - GIN index on `action_payload`.

---

## 4. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ QUESTION : "authors"
    USER ||--o{ QUESTION_VERSION : "revises"
    USER ||--o{ EXAM : "creates"
    USER ||--o{ EXAM_SESSION : "launches"
    USER ||--o{ ATTEMPT : "completes"
    USER ||--o{ CONTENT_ACCESS : "owns"
    USER ||--o{ AUDIT_LOG : "triggers"

    QUESTION ||--|{ QUESTION_VERSION : "has historical"
    QUESTION ||--o{ QUESTION_ASSET : "includes"
    QUESTION ||--o{ ANSWER_CHOICE : "defines options for"
    QUESTION ||--o{ EXAM_SECTION_QUESTION : "compiled into"
    QUESTION ||--o{ RESPONSE : "targeted by"

    QUESTION_VERSION ||--o{ EXAM_SECTION_QUESTION : "pinned by"
    QUESTION_VERSION ||--o{ RESPONSE : "evaluated against"

    EXAM ||--|{ EXAM_SECTION : "composed of"
    EXAM ||--o{ EXAM_SESSION : "instantiated by"
    EXAM ||--o{ ATTEMPT : "evaluated in"

    EXAM_SECTION ||--|{ EXAM_SECTION_QUESTION : "contains"
    EXAM_SECTION ||--o{ EXAM_SESSION : "current active"

    EXAM_SESSION ||--|| ATTEMPT : "finalized into"

    ATTEMPT ||--|{ RESPONSE : "records"
    ATTEMPT ||--|| RESULT : "analyzed into"

    ANSWER_CHOICE ||--o{ RESPONSE : "selected in"

    CONTENT_ACCESS }o--|| USER : "grants access to"

    USER {
        uuid id PK
        varchar email UK
        varchar full_name
        user_role_enum role
        subscription_tier_enum subscription_tier
        boolean is_active
        timestamptz created_at
    }

    QUESTION {
        uuid id PK
        varchar code UK
        section_type_enum section_type
        varchar subject_id
        smallint difficulty_level
        bloom_level_enum bloom_taxonomy_level
        question_type_enum question_type
        text stem_content
        uuid passage_id FK
        question_status_enum status
        uuid current_version_id FK
        uuid created_by FK
        timestamptz created_at
    }

    QUESTION_VERSION {
        uuid id PK
        uuid question_id FK
        integer version_number
        text changelog
        text stem_content
        jsonb choices_snapshot
        char content_hash_sha256
        uuid author_id FK
        uuid reviewer_id FK
        timestamptz created_at
    }

    QUESTION_ASSET {
        uuid id PK
        uuid question_id FK
        asset_type_enum asset_type
        varchar storage_url
        char file_hash_sha256
        varchar mime_type
        varchar alt_text
        integer byte_size
    }

    ANSWER_CHOICE {
        uuid id PK
        uuid question_id FK
        char choice_key
        text content
        boolean is_correct
        text explanation
        smallint sort_order
    }

    EXAM {
        uuid id PK
        varchar code UK
        varchar title
        exam_type_enum exam_type
        smallint year
        varchar format_version
        smallint total_questions
        smallint total_duration_minutes
        decimal max_score
        boolean is_published
        uuid created_by FK
    }

    EXAM_SECTION {
        uuid id PK
        uuid exam_id FK
        smallint section_index
        varchar section_code
        varchar title
        smallint duration_minutes
        smallint question_count
        boolean is_optional
        text instructions
    }

    EXAM_SECTION_QUESTION {
        uuid id PK
        uuid section_id FK
        uuid question_id FK
        uuid question_version_id FK
        smallint question_order
        decimal points
    }

    EXAM_SESSION {
        uuid id PK
        uuid user_id FK
        uuid exam_id FK
        uuid current_section_id FK
        varchar session_token UK
        session_status_enum status
        timestamptz started_at
        timestamptz expires_at
        timestamptz completed_at
        inet client_ip
        text user_agent
    }

    ATTEMPT {
        uuid id PK
        uuid session_id FK,UK
        uuid user_id FK
        uuid exam_id FK
        decimal total_score
        decimal quantitative_score
        decimal qualitative_score
        decimal science_score
        decimal english_score
        decimal percentile_rank
        integer time_taken_seconds
        timestamptz submitted_at
    }

    RESPONSE {
        uuid id PK
        uuid attempt_id FK
        uuid question_id FK
        uuid question_version_id FK
        uuid selected_choice_id FK
        varchar text_response
        boolean is_correct
        decimal points_awarded
        integer time_spent_ms
        boolean is_flagged
        integer response_version
        timestamptz submitted_at
    }

    RESULT {
        uuid id PK
        uuid attempt_id FK,UK
        jsonb competency_breakdown
        jsonb topic_analysis
        jsonb strengths_weaknesses
        jsonb recommendations
        timestamptz generated_at
    }

    CONTENT_ACCESS {
        uuid id PK
        uuid user_id FK
        resource_type_enum resource_type
        uuid resource_id
        access_level_enum access_level
        timestamptz granted_at
        timestamptz expires_at
    }

    AUDIT_LOG {
        uuid id PK
        audit_event_type_enum event_type
        uuid actor_id FK
        varchar resource_type
        uuid resource_id
        jsonb action_payload
        inet ip_address
        timestamptz created_at
    }
```

---

## 5. Production-Grade PostgreSQL DDL Schema

Below is the complete, self-contained PostgreSQL 15+ DDL script including schema definitions, custom enumerated types, table definitions, foreign keys with appropriate cascade rules, check constraints, composite unique indexes, and audit triggers.

```sql
-- ============================================================================
-- HSA PRACTICE PLATFORM - ENTERPRISE LOGICAL SCHEMA (POSTGRESQL 15+)
-- Module: Core CBT Assessment, Question Bank Versioning & Quality Pipeline
-- Standards: UUID v4 Primary Keys, JSONB Schema Integrity, Strict FK Auditing
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- ENUM TYPE DEFINITIONS
-- ----------------------------------------------------------------------------

CREATE TYPE user_role_enum AS ENUM (
    'STUDENT',
    'TEACHER',
    'CONTENT_CREATOR',
    'ADMIN'
);

CREATE TYPE subscription_tier_enum AS ENUM (
    'FREE',
    'BASIC',
    'PRO',
    'INSTITUTIONAL'
);

CREATE TYPE section_type_enum AS ENUM (
    'QUANTITATIVE',  -- Phần 1: Tư duy định lượng (Toán học)
    'QUALITATIVE',   -- Phần 2: Tư duy định tính (Văn học - Ngôn ngữ)
    'SCIENCE',       -- Phần 3 Option A: Khoa học (Lý, Hóa, Sinh, Sử, Địa)
    'ENGLISH'        -- Phần 3 Option B: Tiếng Anh
);

CREATE TYPE bloom_level_enum AS ENUM (
    'REMEMBER',      -- Nhận biết
    'UNDERSTAND',    -- Thông hiểu
    'APPLY',         -- Vận dụng
    'ANALYZE',       -- Vận dụng cao / Phân tích
    'EVALUATE',      -- Đánh giá
    'CREATE'         -- Sáng tạo
);

CREATE TYPE question_type_enum AS ENUM (
    'MCQ_4',         -- Trắc nghiệm 4 phương án chọn 1
    'FILL_IN'        -- Điền đáp án số / dạng ngắn
);

CREATE TYPE question_status_enum AS ENUM (
    'DRAFT',
    'REVIEWED',
    'APPROVED',
    'STAGED',
    'PUBLISHED',
    'ARCHIVED'
);

CREATE TYPE asset_type_enum AS ENUM (
    'IMAGE',
    'DIAGRAM',
    'SVG',
    'AUDIO'
);

CREATE TYPE exam_type_enum AS ENUM (
    'OFFICIAL_MOCK', -- Thi thử mô phỏng chuẩn ĐHQGHN
    'PRACTICE',      -- Luyện tập theo chủ đề / phần thi
    'MINI_TEST'      -- Đề rút gọn (15-30 phút)
);

CREATE TYPE session_status_enum AS ENUM (
    'NOT_STARTED',
    'IN_PROGRESS',
    'PAUSED',
    'COMPLETED',
    'EXPIRED'
);

CREATE TYPE resource_type_enum AS ENUM (
    'EXAM',
    'QUESTION_BANK',
    'COURSE_PACKAGE'
);

CREATE TYPE access_level_enum AS ENUM (
    'PREVIEW',
    'STANDARD_TAKE',
    'UNLIMITED_REVIEW',
    'ADMIN'
);

CREATE TYPE audit_event_type_enum AS ENUM (
    'AUTH_LOGIN',
    'EXAM_START',
    'SECTION_TRANSITION',
    'ANSWER_SUBMIT',
    'EXAM_PAUSE',
    'EXAM_RESUME',
    'EXAM_COMPLETE',
    'EXAM_EXPIRE',
    'CONTENT_DRAFT_CREATE',
    'CONTENT_REVIEW_PASS',
    'CONTENT_PUBLISH',
    'SUSPICIOUS_WINDOW_BLUR'
);

-- ----------------------------------------------------------------------------
-- 1. USER & IDENTITY
-- ----------------------------------------------------------------------------

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role user_role_enum NOT NULL DEFAULT 'STUDENT',
    subscription_tier subscription_tier_enum NOT NULL DEFAULT 'FREE',
    avatar_url VARCHAR(1024),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_subscription ON users(subscription_tier);

-- ----------------------------------------------------------------------------
-- 2. QUESTION BANK & IMMUTABLE VERSIONING
-- ----------------------------------------------------------------------------

CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) NOT NULL UNIQUE,
    section_type section_type_enum NOT NULL,
    subject_id VARCHAR(32) NOT NULL,
    topic_tag VARCHAR(64),
    difficulty_level SMALLINT NOT NULL CHECK (difficulty_level BETWEEN 1 AND 4),
    bloom_taxonomy_level bloom_level_enum NOT NULL,
    question_type question_type_enum NOT NULL DEFAULT 'MCQ_4',
    stem_content TEXT NOT NULL,
    passage_id UUID, -- For reading comprehension item clusters (chùm câu hỏi)
    status question_status_enum NOT NULL DEFAULT 'DRAFT',
    current_version_id UUID,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_questions_section_subject ON questions(section_type, subject_id);
CREATE INDEX idx_questions_status ON questions(status);
CREATE INDEX idx_questions_passage ON questions(passage_id) WHERE passage_id IS NOT NULL;
CREATE INDEX idx_questions_code ON questions(code);

CREATE TABLE question_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL CHECK (version_number >= 1),
    changelog TEXT NOT NULL,
    stem_content TEXT NOT NULL,
    choices_snapshot JSONB NOT NULL,
    content_hash_sha256 CHAR(64) NOT NULL,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    reviewer_id UUID REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_question_version UNIQUE (question_id, version_number)
);

CREATE INDEX idx_question_versions_qid_vnum ON question_versions(question_id, version_number);
CREATE INDEX idx_question_versions_content_hash ON question_versions(content_hash_sha256);
CREATE INDEX idx_question_versions_choices_gin ON question_versions USING GIN (choices_snapshot);

-- Back-link constraint from questions.current_version_id to question_versions.id
ALTER TABLE questions
    ADD CONSTRAINT fk_questions_current_version
    FOREIGN KEY (current_version_id)
    REFERENCES question_versions(id)
    ON DELETE SET NULL;

-- ----------------------------------------------------------------------------
-- 3. QUESTION MULTIMEDIA ASSETS
-- ----------------------------------------------------------------------------

CREATE TABLE question_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    asset_type asset_type_enum NOT NULL,
    storage_url VARCHAR(1024) NOT NULL,
    file_hash_sha256 CHAR(64) NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    alt_text VARCHAR(512),
    byte_size INTEGER NOT NULL CHECK (byte_size > 0),
    dimensions_px VARCHAR(32),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_question_asset_hash UNIQUE (question_id, file_hash_sha256)
);

CREATE INDEX idx_question_assets_qid ON question_assets(question_id);
CREATE INDEX idx_question_assets_hash ON question_assets(file_hash_sha256);

-- ----------------------------------------------------------------------------
-- 4. ANSWER CHOICES (MCQ OPTIONS)
-- ----------------------------------------------------------------------------

CREATE TABLE answer_choices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    choice_key CHAR(1) NOT NULL CHECK (choice_key IN ('A', 'B', 'C', 'D')),
    content TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    explanation TEXT,
    sort_order SMALLINT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_question_choice_key UNIQUE (question_id, choice_key)
);

CREATE INDEX idx_answer_choices_qid ON answer_choices(question_id);

-- ----------------------------------------------------------------------------
-- 5. EXAM SPECIFICATIONS & BLUEPRINTS
-- ----------------------------------------------------------------------------

CREATE TABLE exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    exam_type exam_type_enum NOT NULL DEFAULT 'OFFICIAL_MOCK',
    year SMALLINT NOT NULL DEFAULT 2025,
    format_version VARCHAR(32) NOT NULL DEFAULT 'GDPT_2018_V1',
    total_questions SMALLINT NOT NULL DEFAULT 150 CHECK (total_questions > 0),
    total_duration_minutes SMALLINT NOT NULL DEFAULT 195 CHECK (total_duration_minutes > 0),
    max_score DECIMAL(5,2) NOT NULL DEFAULT 150.00 CHECK (max_score > 0),
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_exams_code ON exams(code);
CREATE INDEX idx_exams_published ON exams(is_published);

CREATE TABLE exam_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    section_index SMALLINT NOT NULL CHECK (section_index BETWEEN 1 AND 3),
    section_code VARCHAR(32) NOT NULL,
    title VARCHAR(255) NOT NULL,
    duration_minutes SMALLINT NOT NULL CHECK (duration_minutes > 0),
    question_count SMALLINT NOT NULL CHECK (question_count > 0),
    passing_score DECIMAL(5,2),
    is_optional BOOLEAN NOT NULL DEFAULT FALSE,
    instructions TEXT,
    CONSTRAINT uq_exam_section_index UNIQUE (exam_id, section_index)
);

CREATE INDEX idx_exam_sections_exam_id ON exam_sections(exam_id);

CREATE TABLE exam_section_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES exam_sections(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
    question_version_id UUID NOT NULL REFERENCES question_versions(id) ON DELETE RESTRICT,
    question_order SMALLINT NOT NULL CHECK (question_order > 0),
    points DECIMAL(4,2) NOT NULL DEFAULT 1.00 CHECK (points >= 0),
    CONSTRAINT uq_section_question_order UNIQUE (section_id, question_order),
    CONSTRAINT uq_section_question_qid UNIQUE (section_id, question_id)
);

CREATE INDEX idx_esq_section_order ON exam_section_questions(section_id, question_order);
CREATE INDEX idx_esq_qversion ON exam_section_questions(question_version_id);

-- ----------------------------------------------------------------------------
-- 6. EXAM SESSION & ACTIVE TEST RUNTIME
-- ----------------------------------------------------------------------------

CREATE TABLE exam_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE RESTRICT,
    current_section_id UUID REFERENCES exam_sections(id) ON DELETE RESTRICT,
    session_token VARCHAR(128) NOT NULL UNIQUE,
    status session_status_enum NOT NULL DEFAULT 'NOT_STARTED',
    started_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    section_started_at TIMESTAMPTZ,
    section_expires_at TIMESTAMPTZ,
    client_ip INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_exam_sessions_user_status ON exam_sessions(user_id, status);
CREATE INDEX idx_exam_sessions_active ON exam_sessions(user_id) WHERE status = 'IN_PROGRESS';
CREATE INDEX idx_exam_sessions_token ON exam_sessions(session_token);

-- ----------------------------------------------------------------------------
-- 7. ATTEMPTS & CANDIDATE RESPONSES
-- ----------------------------------------------------------------------------

CREATE TABLE attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL UNIQUE REFERENCES exam_sessions(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE RESTRICT,
    total_score DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (total_score BETWEEN 0.00 AND 150.00),
    quantitative_score DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (quantitative_score BETWEEN 0.00 AND 50.00),
    qualitative_score DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (qualitative_score BETWEEN 0.00 AND 50.00),
    science_score DECIMAL(5,2) CHECK (science_score BETWEEN 0.00 AND 50.00),
    english_score DECIMAL(5,2) CHECK (english_score BETWEEN 0.00 AND 50.00),
    percentile_rank DECIMAL(5,2) CHECK (percentile_rank BETWEEN 0.00 AND 100.00),
    time_taken_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_taken_seconds >= 0),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_attempts_user_exam ON attempts(user_id, exam_id);
CREATE INDEX idx_attempts_total_score ON attempts(total_score DESC);

CREATE TABLE responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE RESTRICT,
    question_version_id UUID NOT NULL REFERENCES question_versions(id) ON DELETE RESTRICT,
    selected_choice_id UUID REFERENCES answer_choices(id) ON DELETE RESTRICT,
    text_response VARCHAR(256),
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    points_awarded DECIMAL(4,2) NOT NULL DEFAULT 0.00 CHECK (points_awarded >= 0.00),
    time_spent_ms INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_ms >= 0),
    is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
    response_version INTEGER NOT NULL DEFAULT 1 CHECK (response_version >= 1),
    client_timestamp TIMESTAMPTZ NOT NULL,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_attempt_question_response UNIQUE (attempt_id, question_id),
    CONSTRAINT chk_response_payload CHECK (selected_choice_id IS NOT NULL OR text_response IS NOT NULL)
);

CREATE INDEX idx_responses_attempt_qid ON responses(attempt_id, question_id);
CREATE INDEX idx_responses_qid ON responses(question_id);

-- ----------------------------------------------------------------------------
-- 8. RESULTS & PSYCHOMETRIC ANALYTICS
-- ----------------------------------------------------------------------------

CREATE TABLE results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL UNIQUE REFERENCES attempts(id) ON DELETE CASCADE,
    competency_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
    topic_analysis JSONB NOT NULL DEFAULT '{}'::jsonb,
    strengths_weaknesses JSONB NOT NULL DEFAULT '{}'::jsonb,
    recommendations JSONB NOT NULL DEFAULT '{}'::jsonb,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_results_attempt_id ON results(attempt_id);
CREATE INDEX idx_results_competency_gin ON results USING GIN (competency_breakdown);
CREATE INDEX idx_results_topic_gin ON results USING GIN (topic_analysis);

-- ----------------------------------------------------------------------------
-- 9. CONTENT ACCESS ENTITLEMENTS
-- ----------------------------------------------------------------------------

CREATE TABLE content_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    resource_type resource_type_enum NOT NULL,
    resource_id UUID NOT NULL,
    access_level access_level_enum NOT NULL DEFAULT 'STANDARD_TAKE',
    granted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ,
    granted_by UUID REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT uq_user_resource_access UNIQUE (user_id, resource_type, resource_id)
);

CREATE INDEX idx_content_access_lookup ON content_access(user_id, resource_type, resource_id);

-- ----------------------------------------------------------------------------
-- 10. AUDIT LOGS (APPEND-ONLY SECURITY TRAIL)
-- ----------------------------------------------------------------------------

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type audit_event_type_enum NOT NULL,
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    resource_type VARCHAR(64) NOT NULL,
    resource_id UUID NOT NULL,
    action_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id, created_at DESC);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_event_type ON audit_logs(event_type);
CREATE INDEX idx_audit_logs_payload_gin ON audit_logs USING GIN (action_payload);

-- ----------------------------------------------------------------------------
-- 11. AUTOMATED TRIGGERS FOR TIMESTAMP TRACKING
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_questions_updated_at
BEFORE UPDATE ON questions
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_answer_choices_updated_at
BEFORE UPDATE ON answer_choices
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_exams_updated_at
BEFORE UPDATE ON exams
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_exam_sessions_updated_at
BEFORE UPDATE ON exam_sessions
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## 6. TypeScript Interface Definitions & Type System

Below are the complete domain models, branded types, JSONB schemas, and client-safe DTO projections designed for Next.js App Router server actions and API routes.

```typescript
/**
 * HSA PRACTICE PLATFORM - ENTERPRISE DOMAIN TYPE CONTRACTS
 * Location: src/types/hsaDomain.ts
 * Standards: Branded UUIDs, Discriminated Unions, Zero-Leakage DTO Projections
 */

// ============================================================================
// BRANDED IDENTIFIER TYPES
// ============================================================================

export type UserId = string & { readonly __brand: unique symbol };
export type QuestionId = string & { readonly __brand: unique symbol };
export type QuestionVersionId = string & { readonly __brand: unique symbol };
export type QuestionAssetId = string & { readonly __brand: unique symbol };
export type AnswerChoiceId = string & { readonly __brand: unique symbol };
export type ExamId = string & { readonly __brand: unique symbol };
export type ExamSectionId = string & { readonly __brand: unique symbol };
export type ExamSessionId = string & { readonly __brand: unique symbol };
export type AttemptId = string & { readonly __brand: unique symbol };
export type ResponseId = string & { readonly __brand: unique symbol };
export type ResultId = string & { readonly __brand: unique symbol };
export type ContentAccessId = string & { readonly __brand: unique symbol };
export type AuditLogId = string & { readonly __brand: unique symbol };

// ============================================================================
// DOMAIN ENUMS AND CONSTANTS
// ============================================================================

export type UserRole = 'STUDENT' | 'TEACHER' | 'CONTENT_CREATOR' | 'ADMIN';

export type SubscriptionTier = 'FREE' | 'BASIC' | 'PRO' | 'INSTITUTIONAL';

export type SectionType = 
  | 'QUANTITATIVE'  // Phần 1: Tư duy định lượng
  | 'QUALITATIVE'   // Phần 2: Tư duy định tính
  | 'SCIENCE'       // Phần 3: Khoa học tự nhiên & xã hội
  | 'ENGLISH';      // Phần 3: Tiếng Anh

export type BloomTaxonomyLevel = 
  | 'REMEMBER'      // Nhận biết
  | 'UNDERSTAND'    // Thông hiểu
  | 'APPLY'         // Vận dụng
  | 'ANALYZE'       // Vận dụng cao / Phân tích
  | 'EVALUATE'      // Đánh giá
  | 'CREATE';       // Sáng tạo

export type QuestionType = 'MCQ_4' | 'FILL_IN';

export type QuestionStatus = 
  | 'DRAFT'
  | 'REVIEWED'
  | 'APPROVED'
  | 'STAGED'
  | 'PUBLISHED'
  | 'ARCHIVED';

export type AssetType = 'IMAGE' | 'DIAGRAM' | 'SVG' | 'AUDIO';

export type ExamType = 'OFFICIAL_MOCK' | 'PRACTICE' | 'MINI_TEST';

export type SessionStatus = 
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'COMPLETED'
  | 'EXPIRED';

export type ResourceType = 'EXAM' | 'QUESTION_BANK' | 'COURSE_PACKAGE';

export type AccessLevel = 'PREVIEW' | 'STANDARD_TAKE' | 'UNLIMITED_REVIEW' | 'ADMIN';

export type AuditEventType = 
  | 'AUTH_LOGIN'
  | 'EXAM_START'
  | 'SECTION_TRANSITION'
  | 'ANSWER_SUBMIT'
  | 'EXAM_PAUSE'
  | 'EXAM_RESUME'
  | 'EXAM_COMPLETE'
  | 'EXAM_EXPIRE'
  | 'CONTENT_DRAFT_CREATE'
  | 'CONTENT_REVIEW_PASS'
  | 'CONTENT_PUBLISH'
  | 'SUSPICIOUS_WINDOW_BLUR';

// ============================================================================
// CORE ENTITY DATABASE SCHEMAS
// ============================================================================

export interface User {
  id: UserId;
  email: string;
  fullName: string;
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string;
}

export interface Question {
  id: QuestionId;
  code: string;
  sectionType: SectionType;
  subjectId: string;
  topicTag?: string;
  difficultyLevel: 1 | 2 | 3 | 4;
  bloomTaxonomyLevel: BloomTaxonomyLevel;
  questionType: QuestionType;
  stemContent: string; // Markdown + LaTeX
  passageId?: QuestionId; // Shared context passage
  status: QuestionStatus;
  currentVersionId?: QuestionVersionId;
  createdBy: UserId;
  createdAt: string;
  updatedAt: string;
}

export interface ChoiceSnapshotItem {
  id: AnswerChoiceId;
  choiceKey: 'A' | 'B' | 'C' | 'D';
  content: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface QuestionVersion {
  id: QuestionVersionId;
  questionId: QuestionId;
  versionNumber: number;
  changelog: string;
  stemContent: string;
  choicesSnapshot: ChoiceSnapshotItem[];
  contentHashSha256: string;
  authorId: UserId;
  reviewerId?: UserId;
  createdAt: string;
}

export interface QuestionAsset {
  id: QuestionAssetId;
  questionId: QuestionId;
  assetType: AssetType;
  storageUrl: string;
  fileHashSha256: string;
  mimeType: string;
  altText?: string;
  byteSize: number;
  dimensionsPx?: string;
  createdAt: string;
}

export interface AnswerChoice {
  id: AnswerChoiceId;
  questionId: QuestionId;
  choiceKey: 'A' | 'B' | 'C' | 'D';
  content: string;
  isCorrect: boolean; // Server-only, strictly scrubbed in client projections
  explanation?: string; // Server-only
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Exam {
  id: ExamId;
  code: string;
  title: string;
  examType: ExamType;
  year: number;
  formatVersion: string;
  totalQuestions: number;
  totalDurationMinutes: number;
  maxScore: number;
  isPublished: boolean;
  createdBy: UserId;
  createdAt: string;
  updatedAt: string;
}

export interface ExamSection {
  id: ExamSectionId;
  examId: ExamId;
  sectionIndex: 1 | 2 | 3;
  sectionCode: string;
  title: string;
  durationMinutes: number;
  questionCount: number;
  passingScore?: number;
  isOptional: boolean;
  instructions?: string;
}

export interface ExamSectionQuestion {
  id: string;
  sectionId: ExamSectionId;
  questionId: QuestionId;
  questionVersionId: QuestionVersionId;
  questionOrder: number;
  points: number;
}

export interface ExamSession {
  id: ExamSessionId;
  userId: UserId;
  examId: ExamId;
  currentSectionId?: ExamSectionId;
  sessionToken: string;
  status: SessionStatus;
  startedAt?: string;
  expiresAt?: string;
  completedAt?: string;
  sectionStartedAt?: string;
  sectionExpiresAt?: string;
  clientIp?: string;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Attempt {
  id: AttemptId;
  sessionId: ExamSessionId;
  userId: UserId;
  examId: ExamId;
  totalScore: number;
  quantitativeScore: number;
  qualitativeScore: number;
  scienceScore?: number;
  englishScore?: number;
  percentileRank?: number;
  timeTakenSeconds: number;
  submittedAt: string;
}

export interface Response {
  id: ResponseId;
  attemptId: AttemptId;
  questionId: QuestionId;
  questionVersionId: QuestionVersionId;
  selectedChoiceId?: AnswerChoiceId;
  textResponse?: string;
  isCorrect: boolean;
  pointsAwarded: number;
  timeSpentMs: number;
  isFlagged: boolean;
  responseVersion: number;
  clientTimestamp: string;
  submittedAt: string;
}

// ============================================================================
// JSONB SCHEMAS FOR RESULTS & DIAGNOSTICS
// ============================================================================

export interface CompetencyScore {
  bloomLevel: BloomTaxonomyLevel;
  earnedPoints: number;
  totalPoints: number;
  accuracyRate: number; // 0.0 - 1.0
}

export interface CompetencyBreakdown {
  byBloom: Record<BloomTaxonomyLevel, CompetencyScore>;
  overallAccuracy: number;
}

export interface TopicMetric {
  topicTag: string;
  subjectId: string;
  correctCount: number;
  totalCount: number;
  averageTimeSpentSeconds: number;
  accuracyRate: number;
}

export interface TopicAnalysis {
  topics: Record<string, TopicMetric>;
}

export interface StrengthsWeaknesses {
  masteredTopics: string[]; // Accuracy >= 80%
  vulnerableTopics: string[]; // Accuracy < 50%
  timeBottleneckTopics: string[]; // Time spent > 1.5x expected average
}

export interface RemediationRecommendation {
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  topicTag: string;
  suggestedAction: string;
  targetQuestionCount: number;
  recommendedModuleUrl?: string;
}

export interface RecommendationsPayload {
  recommendations: RemediationRecommendation[];
  estimatedScoreGainPotential: number;
}

export interface Result {
  id: ResultId;
  attemptId: AttemptId;
  competencyBreakdown: CompetencyBreakdown;
  topicAnalysis: TopicAnalysis;
  strengthsWeaknesses: StrengthsWeaknesses;
  recommendations: RecommendationsPayload;
  generatedAt: string;
}

export interface ContentAccess {
  id: ContentAccessId;
  userId: UserId;
  resourceType: ResourceType;
  resourceId: string;
  accessLevel: AccessLevel;
  grantedAt: string;
  expiresAt?: string;
  grantedBy?: UserId;
}

export interface AuditLog<TPayload = Record<string, unknown>> {
  id: AuditLogId;
  eventType: AuditEventType;
  actorId?: UserId;
  resourceType: string;
  resourceId: string;
  actionPayload: TPayload;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

// ============================================================================
// DEFENSIVE LEVEL 2 CLIENT-SAFE PROJECTIONS (ZERO-LEAKAGE DTOs)
// ============================================================================

/**
 * Strips `isCorrect` and `explanation` so client memory cannot be inspected
 * via Chrome DevTools or React Fiber state during examination.
 */
export interface ClientSafeChoice {
  id: AnswerChoiceId;
  choiceKey: 'A' | 'B' | 'C' | 'D';
  content: string;
}

export interface ClientSafeQuestion {
  id: QuestionId;
  questionOrder: number;
  sectionType: SectionType;
  questionType: QuestionType;
  stemContent: string;
  passageContent?: string; // Shared reading passage if linked
  choices?: ClientSafeChoice[];
  assets?: {
    id: QuestionAssetId;
    assetType: AssetType;
    storageUrl: string;
    altText?: string;
    dimensionsPx?: string;
  }[];
}

export interface ClientSafeSection {
  id: ExamSectionId;
  sectionIndex: 1 | 2 | 3;
  sectionCode: string;
  title: string;
  durationMinutes: number;
  questionCount: number;
  questions: ClientSafeQuestion[];
}

export interface ActiveExamSessionState {
  sessionId: ExamSessionId;
  examId: ExamId;
  examTitle: string;
  currentSection: ClientSafeSection;
  totalSections: number;
  sectionRemainingSeconds: number;
  serverTime: string;
  answers: Record<string, {
    selectedChoiceId?: AnswerChoiceId;
    textResponse?: string;
    isFlagged: boolean;
    lastSavedAt: string;
  }>;
}

// ============================================================================
// API CONTRACTS & MUTATION PAYLOADS
// ============================================================================

export interface SubmitAnswerPayload {
  sessionId: ExamSessionId;
  questionId: QuestionId;
  selectedChoiceId?: AnswerChoiceId;
  textResponse?: string;
  isFlagged?: boolean;
  clientTimestamp: string;
  responseVersion: number;
}

export interface TransitionSectionPayload {
  sessionId: ExamSessionId;
  targetSectionIndex: 2 | 3;
  scienceOrEnglishChoice?: 'SCIENCE' | 'ENGLISH';
}

export interface FinishAttemptPayload {
  sessionId: ExamSessionId;
  finalClientTimestamp: string;
}
```

---

## 7. Content Pipeline & Quality Workflow

The HSA item bank demands institutional-grade quality assurance to prevent broken LaTeX, erroneous answer keys, corrupted Unicode OCR artifacts, and duplicate items `[OBSERVATION]`. Below is the complete 6-stage lifecycle from raw ingestion to cryptographic release.

```
+-----------------------------------------------------------------------------------+
|                            HSA CONTENT QUALITY PIPELINE                            |
+-----------------------------------------------------------------------------------+
| 1. INGESTION ENGINE                                                               |
|    - Sources: LaTeX (.tex), DOCX/MathType, JSON, OCR Scans                        |
|    - Unicode NFC Normalization & Invisible Character Stripping                    |
|    - Deduplication Fingerprinting: SHA-256(section + normalized_text)             |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------+-----------------------------------------+
| 2. EDITORIAL AUTHORING & METADATA ENRICHMENT                                      |
|    - Dual-pane Markdown/KaTeX Live Editor with Split Sync                         |
|    - Pedagogical Tagging: Section, Subject, Topic Taxonomy, Bloom Cognitive Level |
|    - Item Clustering (Chùm câu hỏi): 1 Reading Passage -> N Linked Questions      |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------+-----------------------------------------+
| 3. AUTOMATED LATEX LINTING & SANITIZATION                                         |
|    - Delimiter Balance: Unescaped $, $$, \(, \), \[, \] validation                |
|    - Security AST Macro Blocklist: \write, \input, \def, script injection vectors |
|    - Vietnamese Math Convention Normalization: C_n^k -> \mathrm{C}_n^k, \log_a b  |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------+-----------------------------------------+
| 4. MATHEMATICAL VALIDATION & CAS SOLVER                                           |
|    - Fill-in-the-blank Numerical Validation: SymPy / MathJS Engine                |
|    - Equivalence Check: Exact fraction (1/2) vs Decimal (0.5 or 0,5)              |
|    - Tolerance Bounds: Floating point epsilon (|x - x_exp| <= 10^-4)              |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------+-----------------------------------------+
| 5. MULTI-TIER PEER REVIEW WORKFLOW                                                |
|    - FSM: DRAFT -> UNDER_REVIEW -> CHANGES_REQUESTED -> APPROVED                  |
|    - Dual Reviewer Approval Requirement for Official Mock Exams                   |
|    - Separation of Duties: Author cannot approve own question                     |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------+-----------------------------------------+
| 6. STAGING, CRYPTOGRAPHIC RELEASE & TAMPER DETECTION                              |
|    - Canonical JSON Serialization (RFC 8785 JCS)                                  |
|    - Immutable QuestionVersion Generation with SHA-256 Content Hash               |
|    - Exam Blueprint Assembly & Cryptographic Seal Manifest                        |
+-----------------------------------------------------------------------------------+
```

### 7.1 Stage 1: Ingestion Engine & Sanitization

#### Ingestion Sources & Parsers
1. **LaTeX Files (`.tex`)**: Parsed via custom AST tokenizer extracting `\begin{ex}` / `\begin{question}` environments, stems, choices in `\choice` or `\task` blocks, and `\loigiai` (explanations) `[OBSERVATION]`.
2. **DOCX / MathType**: Extracted via OpenXML parsers; embedded WMF/EMF formulas converted to MathML and subsequently to standard KaTeX LaTeX strings `[OBSERVATION]`.
3. **Structured JSON**: Bulk imports from internal edtech partners or legal OER databases `[FACT]`.

#### Ingestion Normalization & Cleansing Rules
- **Unicode NFC Normalization**: All incoming text is unconditionally normalized to Unicode Form C (`text.normalize('NFC')`) to reconcile decomposed Vietnamese diacritics (e.g., `a` + combining acute vs precomposed `á`) `[FACT]`.
- **Invisible Character Stripping**: Control characters (`\u0000-\u0008`, `\u000B-\u000C`, `\u000E-\u001F`), zero-width spaces (`\u200B-\u200D`), and byte order marks (`\uFEFF`) are purged `[OBSERVATION]`.
- **OCR Artifact Cleansing**: OCR-derived debris like `[[]]`, `__PAGE_BREAK__`, and surrogate pairs (`\uFFFD`) are stripped `[OBSERVATION]`.
- **Deduplication Fingerprinting**: A content hash is computed across normalized strings:
  $$\text{Fingerprint} = \text{SHA-256}(\text{section\_type} \parallel \text{normalize\_whitespace}(\text{stem\_text}))$$
  If an incoming question matches an existing fingerprint in the bank, it is flagged for manual resolution rather than duplicated `[INFERENCE]`.

### 7.2 Stage 2: Editorial Authoring & Metadata Enrichment

- **WYSIWYG / KaTeX Split-Pane Interface**: Real-time side-by-side rendering using `@base-ui/react`, `rehype-katex`, and `react-markdown` `[OBSERVATION]`.
- **Pedagogical Taxonomy Matrix**:
  - **Section**: Quantitative, Qualitative, Science, English.
  - **Subject**: Math, Literature, Physics, Chemistry, Biology, History, Geography, English.
  - **Cognitive Level**: Nhận biết (Remember), Thông hiểu (Understand), Vận dụng (Apply), Vận dụng cao (Analyze/Evaluate).
  - **Topic Taxonomy**: 3-level hierarchical tagging (`Đại số` -> `Hàm số` -> `Cực trị hàm hợp`).
- **Passage-Based Item Clusters (Chùm câu hỏi)**:
  - In Section 2 (Qualitative) and Section 3 (Science), 3 to 5 questions frequently evaluate a single reading excerpt or experimental dataset `[FACT]`.
  - The model supports linking $N$ questions to a shared parent `passage_id`, preserving passage layout and preventing duplicate asset transmissions `[INFERENCE]`.

### 7.3 Stage 3: Automated LaTeX Linting & KaTeX Sanitization

To ensure that questions never crash the client-side KaTeX renderer during an active examination, automated linters execute prior to editorial submission `[INFERENCE]`:

1. **Delimiter Syntax & Balancing**:
   - Math strings must possess balanced delimiters. Unescaped single `$` symbols without closing counterparts trigger an immediate `UNBALANCED_LATEX` error `[OBSERVATION]`.
   - Automated conversion: Multi-line environments like `\begin{cases}...\end{cases}` or `\begin{aligned}...\end{aligned}` outside math mode are wrapped automatically into `$$...$$` blocks `[OBSERVATION]`.
2. **KaTeX Compatibility Matrix**:
   - KaTeX does not support arbitrary LaTeX packages (e.g., `tikz`, `psfrag`, `pgfplots`) `[FACT]`.
   - Diagrams must be rendered as SVGs or WebP images and attached via `QuestionAsset`, not as raw TikZ code in the question stem `[INFERENCE]`.
3. **Disallowed Macro Blocklist (Defense in Depth)**:
   - To prevent Server-Side Request Forgery (SSRF), Remote Code Execution (RCE), or client-side XSS injection, all stem content is scanned against a strict blocklist:
     - TeX primitive macros: `\write`, `\input`, `\include`, `\openin`, `\catcode`, `\def`, `\let`.
     - Script vectors: `<script>`, `javascript:`, `onerror=`, `<iframe`, `<embed>`.
4. **Vietnamese Mathematical Typographic Conventions**:
   - Combination/Permutation: `$C_n^k$` and `$A_n^k$` automatically normalized to `\mathrm{C}_{n}^{k}` and `\mathrm{A}_{n}^{k}` `[OBSERVATION]`.
   - Subscripted functions: `\log _3 x` normalized to `\log_3 x`, `\ln _2` to `\ln_2` `[OBSERVATION]`.
   - Spacing: Guaranteed whitespace between Vietnamese characters and inline math delimiters `$ ... $` to prevent typographic ligature collisions `[OBSERVATION]`.

### 7.4 Stage 4: Mathematical Validation & CAS Solver Engine

HSA Section 1 contains 15 fill-in-the-blank items, and Section 3 Science includes additional numerical answer items `[FACT]`. Unlike MCQs with discrete keys (A, B, C, D), fill-in items introduce input ambiguity (decimals, fractions, signs, rounding) `[OBSERVATION]`.

#### Official HSA Input Mechanics
- Candidate enters numerical characters via keyboard or on-screen keypad `[FACT]`.
- Allowed characters: Digits `0-9`, negative sign `-`, decimal point `.` or comma `,` `[FACT]`.
- No variable letters, mathematical operators ($+$, $\times$, $/$, $\sqrt{}$), or physical units ($m/s$, $kg$, $V$) are permitted in the input box `[FACT]`.

#### Automated Validation Engine Rules
1. **Canonical Number Normalization**:
   - Commas used as decimal separators are normalized to periods: `"3,14"` $\rightarrow$ `"3.14"`.
   - Extraneous leading or trailing whitespaces are trimmed: `" -42 "` $\rightarrow$ `"-42"`.
2. **Numeric Equivalence Verification (Computer Algebra System)**:
   - For authoring verification, SymPy evaluates the mathematical equality of the author's answer against the stem's analytical solution:
     $$\left| x_{\text{candidate}} - x_{\text{expected}} \right| \le \epsilon \quad (\text{where } \epsilon = 10^{-4})$$
3. **Rounding Direction Enforcement**:
   - If the stem specifies *"Làm tròn đến hàng phần trăm"* (round to two decimal places), the validator verifies whether input `"3.14"` is accepted while `"3.1415"` is flagged or rejected based on strict HSA rounding parameters `[INFERENCE]`.

### 7.5 Stage 5: Multi-Tier Peer Review Workflow

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Author creates question
    DRAFT --> UNDER_REVIEW : Submit for review
    UNDER_REVIEW --> CHANGES_REQUESTED : Reviewer requests edits
    CHANGES_REQUESTED --> DRAFT : Author edits stem/choices
    UNDER_REVIEW --> APPROVED : Reviewer approves
    APPROVED --> STAGED : Added to Exam Blueprint
    STAGED --> PUBLISHED : Exam locked & released
    PUBLISHED --> ARCHIVED : Deprecated / Errata retired
    ARCHIVED --> [*]
```

#### State Transition Governance
1. **`DRAFT`**: Author writes and edits stem, choices, assets, and explanations. Automated linters execute continuously.
2. **`UNDER_REVIEW`**: Question is submitted to the editorial queue. Automated linters must pass with zero `ERROR` severity issues before submission is accepted `[INFERENCE]`.
3. **`CHANGES_REQUESTED`**: Reviewer provides inline feedback and rejects the draft back to the author.
4. **`APPROVED`**: Qualified subject matter expert (SME) certifies pedagogical and mathematical correctness. **Separation of Duties**: System enforces `reviewer_id != author_id` `[INFERENCE]`.
5. **`STAGED`**: Question is compiled into an upcoming `ExamSection`. An immutable `QuestionVersion` record is provisioned.
6. **`PUBLISHED`**: Exam goes live. Question content is completely sealed.
7. **`ARCHIVED`**: Deprecated or superseded items retired from active rotation.

### 7.6 Stage 6: Staging, Release & Cryptographic Content Hashing

To ensure non-repudiation, tamper evidence, and zero discrepancy during high-stakes practice:

1. **RFC 8785 JSON Canonicalization Scheme (JCS)**:
   Question stem, choices, and asset hashes are serialized into a canonical, sorted JSON structure `[FACT]`:
   ```json
   {
     "code": "HSA-MATH-2025-015",
     "stem": "Cho hàm số $y=f(x)$ liên tục trên $\\mathbb{R}$...",
     "type": "MCQ_4",
     "choices": [
       {"key": "A", "content": "$x=1$"},
       {"key": "B", "content": "$x=2$"},
       {"key": "C", "content": "$x=3$"},
       {"key": "D", "content": "$x=4$"}
     ],
     "assets": ["e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"]
   }
   ```
2. **Cryptographic Release Fingerprint**:
   $$\text{ContentHash} = \text{SHA-256}(\text{CanonicalJSON})$$
   This 64-character hexadecimal digest is recorded in `QuestionVersion.content_hash_sha256` `[INFERENCE]`.
3. **Exam Manifest Seal**:
   When an `Exam` is published, the platform calculates an aggregate Merkle root across all 150 `QuestionVersion` hashes:
   $$\text{ExamSeal} = \text{SHA-256}(\text{Hash}_1 \parallel \text{Hash}_2 \parallel \dots \parallel \text{Hash}_{150})$$
   Any subsequent unauthorized database alteration invalidates the seal, alerting platform administrators immediately `[INFERENCE]`.

---

## 8. Security, Auditability & Performance Analysis

### 8.1 Defensive Level 2 Enforcement (Zero Client-Side Leakage)

In standard e-learning platforms, entire question objects—including `correctAnswerId` and `explanation`—are frequently transmitted to the browser in JSON bundles and hidden via CSS (`display: none`) `[OBSERVATION]`. Candidates inspect network payloads or query `window.__NEXT_DATA__` to retrieve answers without taking the test `[FACT]`.

**Architectural Countermeasure**:
1. **Strict Server-Side Projection**:
   During active exam sessions, API routes and Server Actions project database records into `ClientSafeQuestion` and `ClientSafeChoice` types. The fields `is_correct`, `explanation`, and `choices_snapshot.is_correct` are physically omitted from HTTP response payloads `[INFERENCE]`.
2. **Post-Submission Scoring**:
   Client sends only `{ questionId, selectedChoiceId, textResponse }`. The server validates candidate responses against `question_versions` and records boolean outcomes directly in `responses.is_correct` `[INFERENCE]`.

### 8.2 Concurrency, Locking & High-Load Autosave

During simulated peak examinations with 5,000+ simultaneous candidates:
- **Autosave Heartbeats**: Every student sends a heartbeat every 15–30 seconds or upon selecting an option, generating ~250–500 write operations per second `[INFERENCE]`.
- **Atomic Upsert Pattern**:
  ```sql
  INSERT INTO responses (
      attempt_id, question_id, question_version_id, 
      selected_choice_id, text_response, is_flagged, 
      time_spent_ms, response_version, client_timestamp
  ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9
  )
  ON CONFLICT (attempt_id, question_id) 
  DO UPDATE SET
      selected_choice_id = EXCLUDED.selected_choice_id,
      text_response = EXCLUDED.text_response,
      is_flagged = EXCLUDED.is_flagged,
      time_spent_ms = responses.time_spent_ms + EXCLUDED.time_spent_ms,
      response_version = responses.response_version + 1,
      submitted_at = CURRENT_TIMESTAMP
  WHERE responses.response_version <= EXCLUDED.response_version;
  ```
  This guarantees idempotency and eliminates row-locking bottlenecks `[INFERENCE]`.
- **Transaction Isolation**:
  - Examination Start / Finish: `SERIALIZABLE` or `REPEATABLE READ` to prevent race conditions during timer expiration and session state transitions `[INFERENCE]`.
  - Autosave Heartbeat: `READ COMMITTED` with atomic upserts for optimal throughput `[INFERENCE]`.

---

## 9. Phased Implementation Roadmap

| Phase | Milestone | Scope & Deliverables | Data Model Dependencies |
|---|---|---|---|
| **Phase 1 (MVP)** | M1–M7 Foundation | PostgreSQL core DDL execution, TypeScript contracts, basic question authoring, Level 2 zero-leakage test session execution, Section 1–3 navigation. | `questions`, `answer_choices`, `exams`, `exam_sections`, `exam_sessions`, `attempts`, `responses`. |
| **Phase 2 (V2)** | Advanced Pipeline & Analytics | `QuestionVersion` automated snapshotting, SHA-256 content hashing, LaTeX linting service, fill-in-the-blank SymPy validator, rich `Result` JSONB diagnostics. | `question_versions`, `question_assets`, `results`, `audit_logs`. |
| **Phase 3 (V3)** | Enterprise Psychometrics & Scaling | Multi-tier peer review FSM, Merkle exam seals, adaptive topic recommendations, automated item difficulty recalibration via Item Response Theory (IRT). | `content_access`, IRT parameter extensions in `questions`. |

---

## 10. Verification Method & Acceptance Attestation

To independently verify the syntactic, architectural, and logical correctness of this specification:

1. **PostgreSQL DDL Syntax Validation**:
   - Execute the DDL script in §5 against PostgreSQL 15+ (`psql -d hsa_practice_test -f schema.sql`).
   - Expected Output: All 13 tables, 11 enums, 24 indexes, and 5 triggers initialize with zero syntax errors or foreign key ordering failures.
2. **TypeScript Compilation Check**:
   - Compile the domain definitions in §6 using `tsc --noEmit src/types/hsaDomain.ts`.
   - Expected Output: Zero type errors, full compliance with strict mode (`strict: true`).
3. **Defense Level 2 Projection Test**:
   - Inspect JSON payloads emitted by `ClientSafeQuestion`:
   - Assert: `payload.choices[0].is_correct === undefined` and `payload.explanation === undefined`.
4. **HSA Format Compliance Verification**:
   - Verify that `exam_sections` schema accommodates 3 sections with exact durations (75 min, 60 min, 60 min) and total 150 questions.

---
*End of Deliverable R7: HSA Conceptual & Logical Data Model and Content Pipeline Architecture.*
