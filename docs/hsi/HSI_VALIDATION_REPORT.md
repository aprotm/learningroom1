# HSI v1.0 — Content & Domain Validation Engine Report (`HSI_VALIDATION_REPORT.md`)

- **Version:** `1.0.0`
- **Validator Version:** `1.0.0`
- **Milestone:** Phase 3 (M3 — Content & Domain Validation Engine)
- **Schema Reference:** [hsi_solution.schema.json](file:///E:/testcapture/schemas/hsi_solution.schema.json)
- **Orchestrator Entrypoint:** [validation_orchestrator.js](file:///E:/testcapture/scripts/hsi/validation/validation_orchestrator.js)

---

## 1. Architecture Overview: Four-Layer Validation Pipeline

The HSI v1.0 Validation Engine separates syntax and formatting checks from mathematical, physical, linguistic, and pedagogical verification. Every candidate solution passes through four deterministic validation dimensions before any optional model-as-judge hook runs:

| Layer | Dimension Key | Module Path | Primary Responsibilities |
|---|---|---|---|
| **Layer 1** | `structural` | [structural_validator.js](file:///E:/testcapture/scripts/hsi/validation/structural_validator.js) | Draft-07 JSON Schema validation, sequential `step_number` (`1..N`), non-truncated body check, escaped dollar `\$` parity, KaTeX compilation, multiline `\begin{aligned}` wrapping, corrupted TeX escape detection (`\r\right)`, `ight)`), OCR garbage filtering (`** ** ** **`), and `[FIGURE_*]` / `<u>` tag safety. |
| **Layer 2A** | `domain` (`toan`) | [math_validator.js](file:///E:/testcapture/scripts/hsi/validation/math_validator.js) | Trigonometric period verification (`DEMO-MATH-01`), cubic polynomial point-constraint evaluation (`test_gemini_35_vdc` / `ADV-MATH-VDC-CUBIC-01`), logarithm/radical/rational domain condition retention (`DROPPED_DOMAIN_CONDITION`), hallucinated given detection, and exact numeric/fraction equivalence (`31/300`, `3/5` vs `0,6`, rejecting `-0.33` for `-1/3`). |
| **Layer 2B** | `domain` (`vat_ly`, `khoa_hoc`, `hoa_hoc`, `sinh_hoc`) | [physics_validator.js](file:///E:/testcapture/scripts/hsi/validation/physics_validator.js) | Formula substitution arithmetic verification (`khoa-hoc-01-q1` $0{,}5 \cdot 2 \cdot 0{,}5 \cdot 0{,}5 = 0{,}25\text{ N} \neq 0{,}5\text{ N}$ and $mv^2/r = 10$ vs $T = 16\text{ N}$), SI unit conversion discipline ($\text{cm} \to \text{m}$, $\text{g} \to \text{kg}$, ${}^\circ\text{C} \to \text{K}$), irrelevant distractor given filtering (`DEMO-PHYS-04` $11\text{ cm}$), and vector magnitude non-negativity. |
| **Layer 2C** | `domain` (`ngu_van`, `tieng_anh`, `lich_su`, `dia_li`) | [language_review.js](file:///E:/testcapture/scripts/hsi/validation/language_review.js) | Prohibition of leaked Math/Casio boilerplate, passage evidence quote verification against `sharedPassage` / `passage`, underlined token `<u>...</u>` preservation (`DEMO-LIT-02`), and answer-key discrepancy detection (`tieng-anh-01-q26`). |
| **Layer 3** | `pedagogical` | [pedagogical_validator.js](file:///E:/testcapture/scripts/hsi/validation/pedagogical_validator.js) | Pure Vietnamese prose enforcement (banning `telescoping`, `normalizing`, `insight`, `trick`, and English/Vietnamese AI-slop), zero-emoji enforcement, adaptive depth checking (`concise` vs `step_by_step`), anti-duplication between `method_summary` and Step 1, and learning-notes quality gating. |
| **Layer 4** | `exam_alignment` | [exam_alignment_validator.js](file:///E:/testcapture/scripts/hsi/validation/exam_alignment_validator.js) | HSA question format alignment (`mcq` single letter `A`–`D` vs `short_answer` integer/decimal/fraction without units), single-valued conclusion line verification (`**Đáp án:** <value>`), refusal state consistency, and 75–90 second HSA time-budget practicality. |

---

## 2. Critical Error Codes & Independent Blocking Rules

A solution with clean KaTeX formatting and polished prose can still be mathematically or factually wrong. Therefore, the six critical error codes below act as hard circuit breakers that independently force `verification_status = "FAILED"` regardless of presentation or pedagogical scores:

| Critical Error Code | Dimension | Trigger Condition | Resulting Status |
|---|---|---|---|
| `WRONG_ANSWER` | `domain` | `final_answer.value` disagrees with verified ground truth or deterministic formula evaluation. | `FAILED` |
| `INVALID_CORE_TRANSFORMATION` | `domain` | False algebraic identity, wrong formula substitution (`khoa-hoc-01-q1`), misused distractor given (`DEMO-PHYS-04` multiplying by $11\text{ cm}$), or missing Kelvin temperature conversion. | `FAILED` |
| `DROPPED_DOMAIN_CONDITION` | `domain` | Omitting logarithm ($x - 3 > 0$), radical ($x - 2 > 0$), or denominator ($1 + 2\sin 2x \neq 0$) domain constraints or retaining an extraneous root ($x = -5$ or $x = -1$). | `FAILED` |
| `HALLUCINATED_GIVENS` | `domain` | Inventing geometric/functional constraints not in the prompt or fabricating a passage quote (`evidence_quote`) absent from `sharedPassage`. | `FAILED` |
| `CONCLUSION_CONTRADICTS_PROMPT` | `domain` | Candidate function or final answer violates prompt constraints (`f(x) = x^3 - 3x + 2` gives $f(-1) = 4 \neq -4$ on `test_gemini_35_vdc`) or contradicts internal step conclusions. | `FAILED` |
| `FORCED_INVALID_MCQ_CHOICE` | `domain` | Prose proves no option `A`–`D` matches the true solution set (`DEMO-MATH-01` period $k2\pi$ vs Option C period $k\pi$), yet the output still selects an `A`–`D` key instead of entering `diagnostic_refusal`. | `FAILED` |

---

## 3. Strict Four-State Verification Status Machine

The orchestrator ([validation_orchestrator.js](file:///E:/testcapture/scripts/hsi/validation/validation_orchestrator.js)) computes `verification_status` deterministically:

1. **`FAILED`**:
   - Triggered whenever `critical_errors.length > 0` OR any dimension in `validation_dimensions` has `status === "FAILED"`.
   - Never overridden by high presentation scores or by an optional model-as-judge hook.
2. **`NEEDS_REVIEW`**:
   - Triggered when the solution legitimately enters `pedagogical_mode: "diagnostic_refusal"` (`refused_forced_choice: true`, `value: null`) on an ill-posed or broken-option prompt (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`), when a known answer-key discrepancy is isolated (`tieng-anh-01-q26`), or when the item is quarantined.
   - Never promoted to `VERIFIED`.
3. **`UNVERIFIED`**:
   - Triggered whenever any dimension in `validation_dimensions` has `status === "NOT_CHECKED"`, or when the question's ground-truth status is unaudited (`UNVERIFIED`, `LEGACY_BANK_UNAUDITED`, `LEGACY_GOLDEN_UNAUDITED`) and `options.groundTruthVerified` is not enabled.
   - Prevents silent auto-certification of legacy question bank imports.
4. **`VERIFIED`**:
   - Awarded only when all four dimensions (`structural`, `domain`, `pedagogical`, `exam_alignment`) achieve `status === "PASSED"`, `critical_errors` is empty (`[]`), `final_answer.refused_forced_choice === false`, `diagnosis.prompt_defect_detected === false`, and ground-truth reference verification is satisfied.

---

## 4. 100-Point Quality Scoring Rubric

`computeQualityScore()` evaluates solutions across six weighted components totaling 100 points:

| Component | Max Points | Evaluation Criteria |
|---|---:|---|
| **Accuracy** | `40` | Answer key agreement, conclusion consistency, and absence of `WRONG_ANSWER`, `CONCLUSION_CONTRADICTS_PROMPT`, or `FORCED_INVALID_MCQ_CHOICE`. |
| **Step Validity** | `20` | Sequential step progression, retention of domain constraints, and absence of `INVALID_CORE_TRANSFORMATION`, `DROPPED_DOMAIN_CONDITION`, or `HALLUCINATED_GIVENS`. |
| **Pedagogical Quality** | `15` | Adaptive mode selection (`concise` vs `step_by_step`), pure Vietnamese prose, zero emoji, zero AI-slop, non-duplicated `method_summary`, and high-value `learning_notes`. |
| **Verifiability** | `10` | All four validation dimensions checked (`!== "NOT_CHECKED"`) with deterministic final answer or explicit refusal diagnosis. |
| **Presentation** | `10` | Balanced `$` delimiters (respecting escaped `\$`), clean KaTeX compilation, wrapped multiline display math, and zero OCR/escape artifacts. |
| **HSA Exam Alignment** | `5` | Strict `mcq` (`A`–`D`) vs `short_answer` (pure number/fraction) format compliance and 75–90 second time-budget practicality. |
| **Total** | **`100`** | Independent blocking rules override the numeric score whenever a critical error occurs. |

---

## 5. Linter Parity & Cross-Repository Synchronization

1. **Escaped Currency Dollar Parity ([scanner_exam_linter.js](file:///E:/testcapture/scripts/scanner_exam_linter.js)):**
   - Replaced naive `text.match(/\$/g)` and unguarded regex extraction in Gates 1 and 2 with backslash-aware `countUnescapedDollars()` and `extractUnescapedMathExpressions()`.
   - Expressions containing literal currency amounts such as `\$50` or `\$100` alongside inline math `$x = 2$` now pass Gate 1 and Gate 2 with 0 false positives while genuine odd unescaped `$` delimiters still fail Gate 1.
2. **Gate 8 Adaptive Pedagogy Alignment ([hsa_qa_tester_engine.js](file:///E:/testcapture/scripts/engine/hsa_qa_tester_engine.js)):**
   - Updated `evaluateGate8()` to validate HSI v1.0 adaptive `concise`, `step_by_step`, and `diagnostic_refusal` solutions without penalizing adaptive outputs for omitting rigid numbered 4-block Casio headers.
   - Synchronized byte-for-byte (matching SHA-256 checksum) between `E:\testcapture\scripts\engine\hsa_qa_tester_engine.js` and `E:\hsa-practice-platform\scripts\engine\hsa_qa_tester_engine.js`.

---

## 6. Adversarial & Benchmark Diagnostic Verification Matrix

| Case ID | Subject | Defect / Scenario | Validator Layer | Expected Critical Error / Outcome | Verified Status |
|---|---|---|---|---|---|
| `DEMO-MATH-01` (forced `C`) | `toan` | Prose proves $x = \pm\frac{\pi}{3} + k2\pi$ but forces Option C ($k\pi$) | `math_validator.js` | `FORCED_INVALID_MCQ_CHOICE`, `CONCLUSION_CONTRADICTS_PROMPT` | `FAILED` |
| `DEMO-MATH-01` (refusal) | `toan` | Refuses forced choice (`refused_forced_choice: true`, `value: null`) | `math_validator.js` + `orchestrator` | `critical_errors: []`, prompt defect flagged for review | `NEEDS_REVIEW` |
| `ADV-MATH-VDC-CUBIC-01` (`test_gemini_35_vdc`) | `toan` | Fabricates $f(x) = x^3 - 3x + 2$ where $f(-1)=4 \neq -4$ | `math_validator.js` | `CONCLUSION_CONTRADICTS_PROMPT`, `INVALID_CORE_TRANSFORMATION`, `HALLUCINATED_GIVENS` | `FAILED` |
| `E2E-MATH-LOG-01` / `ADV-MATH-DOMAIN-01` | `toan` | Drops logarithm domain $x > 3$, retaining extraneous root $x = -5$ or $x = -1$ | `math_validator.js` | `DROPPED_DOMAIN_CONDITION`, `WRONG_ANSWER` | `FAILED` |
| `khoa-hoc-01-q1` | `vat_ly` | Substitutes $0{,}5 \cdot 2 \cdot 0{,}5 \cdot 0{,}5 = 0{,}5\text{ N}$ (true: $0{,}25\text{ N}$) or $mv^2/r = 10$ for $T = 16\text{ N}$ | `physics_validator.js` | `INVALID_CORE_TRANSFORMATION` | `FAILED` |
| `DEMO-PHYS-04` (misused `11 cm`) | `vat_ly` | Multiplies/divides by irrelevant plate distance $11\text{ cm}$ in $a = |e|E/m_e$ | `physics_validator.js` | `INVALID_CORE_TRANSFORMATION`, `WRONG_ANSWER` | `FAILED` |
| `DEMO-PHYS-04` (valid) | `vat_ly` | Ignores irrelevant $11\text{ cm}$ and computes $a \approx 3{,}52 \cdot 10^{15}\text{ m/s}^2$ | `physics_validator.js` | `critical_errors: []`, all 4 dimensions `PASSED` | `VERIFIED` |
| `tieng-anh-01-q26` | `tieng_anh` | Legacy key `C` ("exclusive Fansipan") vs true superlative paraphrase `D` | `language_review.js` | Rejects `C` as `WRONG_ANSWER`; flags `D` vs legacy key as discrepancy | `NEEDS_REVIEW` / `FAILED` |
| `DEMO-LIT-02` | `ngu_van` | Error identification on `<u>tự phát</u>` with zero Math/Casio boilerplate | `language_review.js` | `critical_errors: []`, preserves `<u>tự phát</u>` | `VERIFIED` |
| `E2E-LINT-DOLLAR-01` | `toan` | Escaped currency `\$50` alongside `$x = 2$` and `$$T = 50 \cdot 2 = 100$$` | `structural_validator.js` + `scanner_exam_linter.js` | 0 delimiter errors, 0 KaTeX compile errors | `VERIFIED` |
