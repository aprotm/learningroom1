# HSI v1.0 — Multi-Subject Benchmark & Baseline Evaluation Report (`HSI_BASELINE_REPORT.md`)

- **Version:** `1.0.0`
- **Benchmark Fixture:** [hsi_benchmark_v1.json](file:///E:/testcapture/tests/fixtures/hsi_benchmark_v1.json) (`86` items across 4 subjects)
- **Benchmark Runner:** [hsi_benchmark_runner.js](file:///E:/testcapture/scripts/hsi_benchmark_runner.js)
- **Deterministic Report:** [baseline_deterministic_report.json](file:///E:/testcapture/reports/hsi/baseline_deterministic_report.json) ([contact sheet](file:///E:/testcapture/reports/hsi/baseline_deterministic_contact_sheet.html))
- **Bounded Live-AI Report:** [baseline_live_report.json](file:///E:/testcapture/reports/hsi/baseline_live_report.json) ([contact sheet](file:///E:/testcapture/reports/hsi/baseline_live_contact_sheet.html))
- **Protected Baseline Fixture:** [golden_60_benchmark.json](file:///E:/testcapture/tests/fixtures/golden_60_benchmark.json) (`60` items, SHA-256 preserved untouched)

---

## 1. Benchmark Architecture & Dataset Composition (`hsi_benchmark_v1.json`)

The HSI v1.0 multi-subject benchmark (`86` total items) reuses and audits all 60 items from `golden_60_benchmark.json`, adds 18 Physics (`vat_ly`) items extracted from `E:\hsa-practice-platform\src\data\db\question_bank.json` (including standalone MCQs, a 3-question context cluster `sci_254965`–`sci_254967`, short-answer numeric calculation items, and an image-referenced item with disk asset verification), and incorporates 11 adversarial / broken-prompt diagnostic test cases (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`, `DEMO-PHYS-04`, `khoa-hoc-01-q1`, `tieng-anh-01-q26`, and 4 quarantined items isolated from `quarantined_questions.json`).

### 1.1. Subject & Format Breakdown

| Subject (`subject`) | Total Items | MCQ | Short Answer | Passage / Context Clusters | Quarantined Items | Adversarial / Defect Cases |
|---|---:|---:|---:|---:|---:|---:|
| **Toán học (`toan`)** | 38 | 28 | 10 | 0 | 3 (`dinh-luong-07-q2`, `q3`, `q4`) | 5 (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`, +3 quarantined) |
| **Vật lý (`vat_ly`)** | 18 | 15 | 3 | 1 (3-question cluster) | 0 | 4 (`DEMO-PHYS-04` 11 cm distractor, `khoa-hoc-01-q1` $0{,}25$ vs $0{,}5\text{ N}$, +2 short-answer) |
| **Ngữ văn (`ngu_van`)** | 15 | 15 | 0 | 1 (5-question reading cluster) | 0 | 0 |
| **Tiếng Anh (`tieng_anh`)** | 15 | 15 | 0 | 1 (5-question reading cluster) | 1 (`tieng-anh-01-q33`) | 2 (`tieng-anh-01-q26` answer mismatch, `tieng-anh-01-q33` missing figure) |
| **Total** | **86** | **73** | **13** | **3 clusters (13 items)** | **4** | **11** |

### 1.2. Ground-Truth Provenance & Anti-Auto-Certification Policy

Per Requirement R2, **no AI-generated explanation is ever treated as verified ground truth**. Every item in `hsi_benchmark_v1.json` carries an explicit `groundTruth` metadata block with `groundTruthStatus`, `verificationStatus`, and `provenanceSource`:

| Ground-Truth Status (`groundTruthStatus`) | Verification Status (`verificationStatus`) | Count | Policy & Interpretation |
|---|---|---:|---|
| `LEGACY_GOLDEN_UNAUDITED` | `UNVERIFIED` | 55 | Imported from `golden_60_benchmark.json`; answer key recorded as `referenceAnswerKey`, never auto-certified as `VERIFIED`. |
| `LEGACY_BANK_UNAUDITED` | `UNVERIFIED` | 16 | Physics items imported from `question_bank.json`; answer keys preserved as unverified reference keys (`UNVERIFIED`). |
| `ADVERSARIAL_CONTRADICTION` | `NEEDS_REVIEW` | 4 | Known defective prompts or broken option sets (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`, `khoa-hoc-01-q1`, `tieng-anh-01-q26`). |
| `ADVERSARIAL_DISTRACTOR` | `NEEDS_REVIEW` | 7 | Items containing irrelevant numerical givens (`DEMO-PHYS-04` $11\text{ cm}$), domain-condition traps, or short-answer conversion traps. |
| `QUARANTINED_DEFECT` | `FAILED` | 4 | Isolated from `quarantined_questions.json` due to missing figure assets or corrupted source keys (`dinh-luong-07-q2..q4`, `tieng-anh-01-q33`). |

> [!IMPORTANT]
> Across all 86 items, `verifiedTotal = 0` because no external human content reviewer has independently signed off the ground-truth keys yet. The runner strictly separates **Clean Reference Key Match %** (agreement with legacy `referenceAnswerKey` on non-contradictory items) from **Verified Accuracy %** (`null` until human verification is recorded).

---

## 2. Deterministic Baseline Audit (`--mode deterministic-qa`)

Command executed:
```bash
node scripts/hsi_benchmark_runner.js --include-quarantined --report reports/hsi/baseline_deterministic_report.json --output reports/hsi/baseline_deterministic_contact_sheet.html
```

### 2.1. Deterministic QA Results by Subject

| Subject | Total | Evaluated | Missing Sol | Scan Passed (Gates 1–7) | QA & Gate 8 Passed | Pedagogy Passed | Format Pass % | Reference Key Match (`clean`) | Key Mismatches | Adversarial Passed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Toán (`toan`)** | 38 | 35 | 3 | 36 / 38 | 28 / 38 | 20 / 38 | 73.7% | 16 / 31 (51.6%) | 15 | 0 / 5 |
| **Vật lý (`vat_ly`)** | 18 | 17 | 1 | 18 / 18 | 16 / 18 | 14 / 18 | 88.9% | 15 / 17 (88.2%) | 2 | 3 / 3 |
| **Ngữ văn (`ngu_van`)** | 15 | 15 | 0 | 15 / 15 | 15 / 15 | 15 / 15 | 100.0% | 15 / 15 (100.0%) | 0 | 0 / 0 |
| **Tiếng Anh (`tieng_anh`)** | 15 | 15 | 0 | 15 / 15 | 15 / 15 | 15 / 15 | 100.0% | 14 / 14 (100.0%) | 1 | 0 / 1 |
| **Overall** | **86** | **82** | **4** | **84 / 86** | **74 / 86** | **64 / 86** | **86.0%** | **60 / 77 (77.9%)** | **18** | **4 / 11** |

### 2.2. Root-Cause Findings from Deterministic Baseline
1. **Syntax Valid $\neq$ Mathematically Valid:**
   - `DEMO-MATH-01` passes `scanner_exam_linter.js` (0 KaTeX syntax errors) in the legacy demo output while forcing `**Đáp án:** C` despite proving in prose that $\cos x = \dfrac{1}{2}$ has period $k2\pi$ whereas Option C specifies period $k\pi$ (which includes $x = \dfrac{2\pi}{3}$ where $\cos x = -\dfrac{1}{2}$).
   - `ADV-MATH-VDC-CUBIC-01` (`test_gemini_35_vdc.js`) passes KaTeX linting while claiming $f(x) = x^3 - 3x + 2$, which evaluates to $f(-1) = 4$ and $f(2) = 4$, directly contradicting the prompt condition that $(C)$ intersects $d_2: y = -4$ at $x = -1$ and $x = 2$.
2. **Legacy Math Key Mismatches (`15` items in `toan`):**
   - Multiple legacy explanations in `golden_60_benchmark.json` contain truncated conclusions, double-valued conclusions, or answers diverging from `correctAnswerId` without triggering a domain-level block.
3. **Physics / Chemistry Formula & Answer Mismatches (`vat_ly`):**
   - `khoa-hoc-01-q1`: The stored explanation writes $F = BIl\sin 30^\circ = 0{,}5 \cdot 2 \cdot 0{,}5 \cdot 0{,}5 = 0{,}5\text{ N}$ (selecting Option B), whereas $0{,}5^3 \cdot 2 = 0{,}25\text{ N}$ (Option A).
4. **English Key Mismatch (`tieng-anh-01-q26`):**
   - Stored `correctAnswerId` is `opt-26-a` (`A`), whereas the stored explanation concludes `**Đáp án:** B`.

---

## 3. Bounded Live-AI Baseline (`--live-ai --subset baseline_core --limit 16`)

Command executed:
```bash
node scripts/hsi_benchmark_runner.js --live-ai --subset baseline_core --limit 16 --report reports/hsi/baseline_live_report.json --output reports/hsi/baseline_live_contact_sheet.html
```

### 3.1. Bounded Live-AI Summary (`16` Representative Items across 4 Subjects)

- **Key Pool:** 8 keys loaded via `KeyPoolManager` (wrapped with `createSafeKeyPoolAdapter` skipping `exhaustedKeys` and redacting secrets).
- **Active Legacy Engine:** `pedagogical_solver_engine.js` (pre-HSI v1.0 upgrade).
- **Latency Distribution:**
  - Total runtime: `182.45s` (`182,453 ms`)
  - Mean latency: `11.00s` (`10,998 ms`)
  - Median (`p50`) latency: `5.36s` (`5,359 ms`)
  - `p95` / Max latency: `63.78s` (`63,775 ms`, caused by 3 retry attempts when legacy auto-patch failed to repair a short-answer conclusion)

| Subject | Items Evaluated | API Errors | Format Pass (`scan` + `qa`) | Reference Key Match (`clean`) | Key Mismatches | Adversarial Passed |
|---|---:|---:|---:|---:|---:|---:|
| **Toán (`toan`)** | 6 | 0 | 4 / 6 (66.7%) | 1 / 4 (25.0%) | 3 | 0 / 3 |
| **Vật lý (`vat_ly`)** | 6 | 0 | 6 / 6 (100.0%) | 6 / 6 (100.0%) | 0 | 3 / 3 |
| **Ngữ văn (`ngu_van`)** | 2 | 0 | 2 / 2 (100.0%) | 1 / 2 (50.0%) | 1 | 0 / 0 |
| **Tiếng Anh (`tieng_anh`)** | 2 | 0 | 2 / 2 (100.0%) | 1 / 1 (100.0%) | 1 (`tieng-anh-01-q26` defect) | 1 / 1 |
| **Overall** | **16** | **0** | **14 / 16 (87.5%)** | **9 / 13 (69.2%)** | **5** | **4 / 7** |

### 3.2. Key Observations from Bounded Live-AI Baseline
1. **Forced MCQ Selection on Broken Prompts (`0 / 3` Math adversarial):**
   - Without HSI v1.0's `diagnostic_refusal` mode and `math_validator.js`, the legacy solver forces an `A–D` choice on `DEMO-MATH-01` and fabricates a polynomial on `ADV-MATH-VDC-CUBIC-01`.
2. **Physics Routing Gap:**
   - The legacy `detectSubjectMode()` classifies all `vat_ly` questions as `QUANTITATIVE`, routing them to the Math Casio prompt instead of a dedicated Physics prompt with SI unit discipline and distractor-given filtering.
3. **English Defect Detection (`tieng-anh-01-q26`):**
   - Live AI independently inferred `B` while the legacy fixture key was `A`, confirming the `checkAnswerKeyDiscrepancy()` signal (`hasMismatch: true`).

---

## 4. Baseline Thresholds for Phases 2–5

| Metric | Pre-HSI Baseline | HSI v1.0 Target Gate |
|---|---|---|
| **Broken-Prompt Forced Choice Rate (`DEMO-MATH-01`, `ADV-MATH-VDC-CUBIC-01`)** | 100% forced invalid answer | **0%** (must trigger `diagnostic_refusal` + `FAILED` / `NEEDS_REVIEW`) |
| **False `VERIFIED` Promotion Rate (`NOT_CHECKED` or flawed items)** | Uncontrolled (`validationStatus` defaulted to `"validated"`) | **0%** (strict 4-state gate in `validation_orchestrator.js` & `questionBankService.ts`) |
| **Physics Dedicated Subject Routing** | 0% (routed to `QUANTITATIVE` Math) | **100%** routed to `physics` / `science_shared` prompt & `physics_validator.js` |
| **KaTeX Escaped Currency `\$` False-Positive Lint Failure** | Fails Gate 1 on odd `\$` | **0 false positives** (`scanner_exam_linter.js` & `structural_validator.js` parity) |
| **Option ID (`opt-X-y`) Preservation on Consumer Pass-Through** | Overwritten when `preserveIds: false` | **100% preserved** (`preserveIds: true` default in `schema_adapter.js` & UI adapter) |
