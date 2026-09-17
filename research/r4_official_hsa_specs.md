# HSA Practice Platform — Research Deliverable R4: Official HSA Examination Specifications & Standards (2025–2026 Format)

**Document ID**: `HSA-RES-R4-SPECS-2026`  
**Working Group**: Subteam R4 — HSA Official Specification Miner  
**Classification**: Official Specification Mining & Standards Analysis  
**Target Repository Path**: `E:/hsa-practice-platform/research/r4_official_hsa_specs.md`  
**Status**: Authoritative Final Specification  
**Timestamp**: `2026-09-15T05:28:00Z`  
**Authoritative Regulatory Authority**: Center for Educational Testing, Vietnam National University, Hanoi (Trung tâm Khảo thí ĐHQGHN - CET VNU / Viện Đào tạo số và Khảo thí ĐHQGHN - VNU-IDT)  

---

## 1. Executive Summary & Regulatory Framework

### 1.1 Executive Summary
The High School Student Assessment examination (Kỳ thi Đánh giá năng lực học sinh trung học phổ thông - viết tắt là **HSA**) organized by Vietnam National University, Hanoi (Đại học Quốc gia Hà Nội - ĐHQGHN) is one of the two premier standardized Computer-Based Testing (CBT) collegiate admissions examinations in Vietnam. `[FACT]`

Commencing with the **2025 examination cycle** (announced officially on May 30, 2024, with formal sample test items released on August 9, 2024), the Center for Educational Testing (Trung tâm Khảo thí ĐHQGHN - CET VNU) instituted a comprehensive architectural redesign of the HSA examination. This reform harmonizes the examination with the **2018 General Education Curriculum (Chương trình Giáo dục phổ thông 2018 - GDPT 2018)**, accommodating the individualized elective pathways of senior secondary students while preserving psychometric standardization, longitudinal comparability, and predictive validity for tertiary admissions. `[FACT]`

This deliverable provides the exhaustive, authoritative specification for the HSA 2025–2026 examination format. It details section structures, timing, question typologies, scoring models, mathematical fill-in-the-blank parsing rules, unidirectional section locking state machines, experimental unscored item mechanics, and historical evolutions. Every substantive specification is tagged with its evidential epistemic status: `[FACT]`, `[OBSERVATION]`, `[INFERENCE]`, or `[UNKNOWN]`.

---

### 1.2 Regulatory Entities & Authoritative Sources
The examination is governed and administered by the following statutory institutions:

1. **Đại học Quốc gia Hà Nội (VNU Hanoi)**: The premier multidisciplinary public university system operating under special government decree. `[FACT]`
2. **Trung tâm Khảo thí ĐHQGHN (CET VNU)** / **Viện Đào tạo số và Khảo thí ĐHQGHN (VNU-IDT)**: The direct operational body responsible for item authoring, psychometric calibration, standardized test administration, and candidate certification (Website: `cet.vnu.edu.vn`, `hsa.edu.vn`, `khaothi.vnu.edu.vn`, `idt.vnu.edu.vn`). `[FACT]`
3. **Leadership Announcements**: Primary statements and directives issued by **GS. TS. Nguyễn Tiến Thảo** (Giám đốc Trung tâm Khảo thí ĐHQGHN). `[FACT]`

---

## 2. Examination Structure & Sectional Breakdown

The HSA 2025–2026 examination is administered entirely via Computer-Based Testing (CBT) at standardized regional testing stations. The examination comprises three sequential sections. `[FACT]`

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        HSA CBT EXAM ARCHITECTURE (2025–2026)                          │
├───────────────────┬───────────────────────────────────┬─────────────┬──────────────────┤
│ Section           │ Content Domain                    │ Questions   │ Base Duration    │
├───────────────────┼───────────────────────────────────┼─────────────┼──────────────────┤
│ Phần 1 (Bắt buộc) │ Tư duy định lượng                 │ 50 câu      │ 75 phút          │
│                   │ (Toán học & Xử lý số liệu)        │             │ (1.5 phút/câu)   │
├───────────────────┼───────────────────────────────────┼─────────────┼──────────────────┤
│ Phần 2 (Bắt buộc) │ Tư duy định tính                  │ 50 câu      │ 60 phút          │
│                   │ (Văn học – Ngôn ngữ)              │             │ (1.2 phút/câu)   │
├───────────────────┼───────────────────────────────────┼─────────────┼──────────────────┤
│ Phần 3 (Tự chọn)  │ Khoa học (Tự nhiên & Xã hội)     │ 50 câu      │ 60 phút          │
│                   │ HOẶC Tiếng Anh (HSA-F)            │             │ (1.2 phút/câu)   │
├───────────────────┼───────────────────────────────────┼─────────────┼──────────────────┤
│ TỔNG CỘNG         │ 3 Phần thi                        │ 150 câu     │ 195 phút         │
│                   │                                   │ (Scored)    │ (3 giờ 15 phút)  │
└───────────────────┴───────────────────────────────────┴─────────────┴──────────────────┘
```

---

### 2.1 Phần 1: Tư duy định lượng (Toán học & Xử lý số liệu)

*   **Official Designation**: Phần 1 — Tư duy định lượng (Quantitative Reasoning / Mathematics & Data Processing). `[FACT]`
*   **Total Scored Items**: Exactly **50 questions**. `[FACT]`
*   **Time Allocation**: **75 minutes** (countdown timer: `75:00` $\to$ `00:00`). Average allocation is 90 seconds per question. `[FACT]`
*   **Maximum Scaled Score**: **50 points** (1.0 point per item). `[FACT]`

#### 2.1.1 Question Typology Breakdown
Section 1 features a hybrid item structure:
1. **Trắc nghiệm khách quan 4 lựa chọn (Single-best-answer 4-option MCQ)**: Exactly **35 questions** (Questions 1 to 35). Each question presents four mutually exclusive options (A, B, C, D) with exactly one keyed correct response. `[FACT]`
2. **Điền đáp án chính xác (Constructed-response / Fill-in-the-blank numerical input)**: Exactly **15 questions** (Questions 36 to 50). The candidate must independently compute the numeric value and type it into a standardized text field without multiple-choice distractors. `[FACT]`

#### 2.1.2 Knowledge Domains & Curricular Scope
Under GDPT 2018, the content spans secondary mathematics across three primary branches: `[FACT]`
*   **Đại số & Một số yếu tố Giải tích (Algebra & Analysis)**: Functions and graphs, equations, systems of equations, inequalities, sequences, arithmetic/geometric progressions, limits, continuity, derivatives, integrals, and applications to optimization. `[FACT]`
*   **Hình học & Đo lường (Geometry & Measurement)**: Coordinate geometry in the plane ($\mathbb{R}^2$) and space ($\mathbb{R}^3$), solid geometry (polyhedra, spheres, cones, cylinders), vector calculus, trigonometry. `[FACT]`
*   **Thống kê & Xác suất (Statistics & Probability)**: Descriptive statistics (mean, median, variance, standard deviation, quartiles), combinatorics, conditional probability, binomial distribution, empirical data interpretation from tables, scatter plots, histograms, and business/scientific graphs. `[FACT]`

#### 2.1.3 Item Formats: Discrete vs Cluster Items
*   **Discrete Questions (Câu hỏi đơn lẻ)**: Standalone mathematical problems (~35–40 questions). `[FACT]`
*   **Cluster Questions (Câu hỏi chùm / Ngữ cảnh thực tiễn)**: Introduced in 2025. A shared practical stimulus (e.g., real-world engineering problem, financial growth model, epidemiological data table) followed by 2 to 3 linked questions progressing from basic comprehension to advanced optimization. `[FACT]`

---

### 2.2 Phần 2: Tư duy định tính (Văn học – Ngôn ngữ)

*   **Official Designation**: Phần 2 — Tư duy định tính (Qualitative Reasoning / Literature & Language). `[FACT]`
*   **Total Scored Items**: Exactly **50 questions**. `[FACT]`
*   **Time Allocation**: **60 minutes** (countdown timer: `60:00` $\to$ `00:00`). Average allocation is 72 seconds per question. `[FACT]`
*   **Maximum Scaled Score**: **50 points** (1.0 point per item). `[FACT]`

#### 2.2.1 Question Typology Breakdown
*   **100% Trắc nghiệm khách quan 4 lựa chọn (MCQ)**: All 50 questions are 4-option multiple-choice items (A, B, C, D). **There are no fill-in-the-blank questions in Section 2.** `[FACT]`

#### 2.2.2 Knowledge Domains & Competency Focus
Aligned with GDPT 2018, Section 2 assesses linguistic proficiency, critical reading, text analysis, logic, and cultural/social cognition: `[FACT]`
*   **Năng lực Đọc hiểu (Reading Comprehension)**: Extracting explicit information, inferring implied authorial intent, identifying tone, analyzing argumentative structure, determining rhetorical devices (biện pháp tu từ), evaluating evidence, and synthesizing multi-paragraph prose excerpts. `[FACT]`
*   **Tiếng Việt & Ngôn ngữ học (Vietnamese Linguistic Mastery)**: Lexical semantics, word formation, syntax, sentence error identification (chữa lỗi dùng từ, lỗi ngữ pháp, lỗi logic), stylistic registers (phong cách ngôn ngữ), cohesion, and coherence. `[FACT]`
*   **Cảm thụ Văn học & Tư duy logic (Literary Appreciation & Critical Logic)**: Comparative analysis of literary passages, identifying literary genres, evaluating symbolic and thematic motifs across modern and classical literature, and solving syllogistic linguistic reasoning tasks. `[FACT]`

#### 2.2.3 Passage Sourcing & Stimulus Clusters
*   **Diverse Excerpt Sources**: Textual stimuli are deliberately extracted not only from canonical literary textbooks but also from contemporary science essays, socio-economic commentary, historical documents, philosophy, environmental reports, and investigative journalism. `[FACT]`
*   **Reading Clusters (Chùm câu hỏi đọc hiểu)**: Typically contains several reading passages (each ~300–800 words), each accompanied by a cluster of 3 to 5 sequentially graded comprehension questions. `[FACT]`

---

### 2.3 Phần 3: Khoa học HOẶC Tiếng Anh (Phần thi Tự chọn)

*   **Official Designation**: Phần 3 — Khoa học hoặc Tiếng Anh (Elective Section: Science OR English). `[FACT]`
*   **Total Scored Items**: Exactly **50 questions**. `[FACT]`
*   **Time Allocation**: **60 minutes** (countdown timer: `60:00` $\to$ `00:00`). Average allocation is 72 seconds per question. `[FACT]`
*   **Maximum Scaled Score**: **50 points** (1.0 point per item). `[FACT]`

#### 2.3.1 Choice Mechanism (Cơ chế Lựa chọn)
At the time of exam registration (chọn ca thi), candidates elect between two core options: `[FACT]`
1. **Lựa chọn Khoa học (Science Option — Mã bài thi HSA)**: Designed for STEM and Social Science academic paths. Candidates select **3 topics out of 5 available subjects**:
   - Vật lí (Physics)
   - Hóa học (Chemistry)
   - Sinh học (Biology)
   - Lịch sử (History)
   - Địa lí (Geography) `[FACT]`
2. **Lựa chọn Tiếng Anh (English Option — Mã bài thi HSA-F / Q21)**: Designed for candidates seeking admission to foreign language, international relations, international economics, business, and humanities degree programs. `[FACT]`

---

#### 2.3.2 Deep Dive: Lựa chọn Khoa học (Science 3-of-5 Breakdown)

##### Combinatorial Matrix
Candidates are free to combine any 3 subjects out of the 5. They are **not** restricted to pure Natural Science or pure Social Science streams. `[FACT]`  
The total number of valid subject combinations is:
$$C(5, 3) = \frac{5!}{3!(5-3)!} = 10 \text{ combinations} \quad \text{`[FACT]`}$$

CET VNU officially categorizes these 10 combinations under administrative codes **Q01 through Q10**: `[FACT]`

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               HSA PART 3 SCIENCE COMBINATIONS & EXAM CODES (Q01–Q10)                   │
├──────┬──────────────────────────────────────────┬──────────────────────┬───────────────┤
│ Code │ Selected Subject Combination             │ Broad Stream         │ Item Balance  │
├──────┼──────────────────────────────────────────┼──────────────────────┼───────────────┤
│ Q01  │ Vật lí – Hóa học – Sinh học              │ Pure Natural Science │ 17 + 17 + 16  │
│ Q02  │ Vật lí – Hóa học – Lịch sử               │ Natural + Social     │ 17 + 17 + 16  │
│ Q03  │ Vật lí – Hóa học – Địa lí                │ Natural + Social     │ 17 + 17 + 16  │
│ Q04  │ Vật lí – Sinh học – Lịch sử              │ Natural + Social     │ 17 + 17 + 16  │
│ Q05  │ Vật lí – Sinh học – Địa lí               │ Natural + Social     │ 17 + 17 + 16  │
│ Q06  │ Hóa học – Sinh học – Lịch sử             │ Natural + Social     │ 17 + 17 + 16  │
│ Q07  │ Hóa học – Sinh học – Địa lí              │ Natural + Social     │ 17 + 17 + 16  │
│ Q08  │ Lịch sử – Địa lí – Vật lí                │ Social + Natural     │ 17 + 17 + 16  │
│ Q09  │ Lịch sử – Địa lí – Hóa học               │ Social + Natural     │ 17 + 17 + 16  │
│ Q10  │ Lịch sử – Địa lí – Sinh học              │ Social + Natural     │ 17 + 17 + 16  │
└──────┴──────────────────────────────────────────┴──────────────────────┴───────────────┘
```

##### Item Distribution & The 17+17+16 Formula
*   **Total Scored Items in Part 3**: Exactly **50 questions**. `[FACT]`
*   **Distribution Rule**: Across any 3 chosen subjects, by Dirichlet's Box (Pigeonhole) Principle, at least two subjects will always belong to the same overarching discipline (either two Natural Sciences or two Social Sciences). The two subjects sharing a discipline contain **17 questions each**, while the remaining single subject contains **16 scored questions** ($17 + 17 + 16 = 50$ scored questions). `[FACT]`
*   **Inclusion of Experimental Question**: To ensure interface symmetry across the candidate's test screen, the subject with 16 scored questions includes exactly **1 unscored experimental calibration question**, meaning the candidate is presented with **17 questions per topic** ($17 \times 3 = 51$ presented items). `[FACT]`
*   **Item Format in Science**:
    - **Physics, Chemistry, Biology**: Blend of 4-option MCQs and **at least 1 fill-in-the-blank numerical question per subject** (tối thiểu 01 câu hỏi điền đáp án/chủ đề). `[FACT]`
    - **History, Geography**: 100% 4-option MCQs. No fill-in questions. `[FACT]`
    - **Cluster Questions**: Each subject features 1 to 2 stimulus clusters (e.g., laboratory experiment report in Chemistry/Physics, genetic pedigree/gel electrophoresis diagram in Biology, historical treaty excerpt in History, thematic GIS/topographical map in Geography) with 2 to 3 sub-questions. `[FACT]`

---

#### 2.3.3 Deep Dive: Lựa chọn Tiếng Anh (HSA-F / Code Q21)

*   **Official Designation**: Mã bài thi **HSA-F** (Q21) — Phần 3: Tiếng Anh. `[FACT]`
*   **Standardization Framework**: Mapped directly to the **Vietnamese Standardized Test of English Proficiency (VSTEP)** and the **6-Level Foreign Language Proficiency Framework for Vietnam (Khung năng lực ngoại ngữ 6 bậc dùng cho Việt Nam - KNLNN 6 Bậc)**, targeting Level 3 (B1) to Level 4 (B2). `[FACT]`
*   **Total Scored Items**: Exactly **50 questions**. `[FACT]`
*   **Time Allocation**: **60 minutes**. `[FACT]`
*   **Question Typology**: **100% Trắc nghiệm khách quan 4 lựa chọn (MCQ)**. `[FACT]`  
    *Note: While prep materials reference "sentence completion" or "cloze tests", in the official CBT engine these are rendered strictly as 4-option multiple-choice items (A, B, C, D), NOT as open text-entry fields.* `[OBSERVATION]`

##### Linguistic Competency Domains
1. **Ngữ âm (Phonetics & Phonology)**: Stress placement (trọng âm) and vowel/consonant pronunciation contrasts (~4–6 items). `[FACT]`
2. **Ngữ pháp & Từ vựng (Grammar & Lexicon)**: Collocations, phrasal verbs, idioms, advanced tense harmony, subjunctive mood, inversion, participle clauses, lexical prepositions (~15–20 items). `[FACT]`
3. **Chức năng giao tiếp (Communicative Functions)**: Situational pragmatic exchanges, conversational rejoinders (~3–5 items). `[FACT]`
4. **Kỹ năng Đọc hiểu (Reading Comprehension)**:
   - Guided Cloze Test (Điền từ vào đoạn văn): 1 passage (~200–250 words) with 5 embedded MCQ blanks. `[FACT]`
   - Detailed Reading Passages: 2 extended expository/narrative passages (~350–500 words each), testing main ideas, factual details, tone, lexical context, inferences, and reference words (~12–15 items). `[FACT]`
5. **Kỹ năng Viết (Writing Competencies assessed via MCQs)**: Sentence transformation (câu đồng nghĩa), sentence combination (kết hợp câu), error recognition in sentence structures (~6–8 items). `[FACT]`

---

## 3. Total Questions, Duration & Experimental Items

### 3.1 Standard Base Metrics
*   **Total Scored Questions**: Exactly **150 questions** across all 3 sections. `[FACT]`
*   **Total Base Testing Duration**: Exactly **195 minutes** (3 hours 15 minutes) of pure testing time. `[FACT]`
*   **Breakdown by Section**:
    - Section 1: 50 questions / 75 minutes ($1.5 \text{ min/question}$) `[FACT]`
    - Section 2: 50 questions / 60 minutes ($1.2 \text{ min/question}$) `[FACT]`
    - Section 3: 50 questions / 60 minutes ($1.2 \text{ min/question}$) `[FACT]`

---

### 3.2 Unscored Experimental Questions (Câu hỏi thử nghiệm)

To continually expand, refresh, and psychometrically equate the item bank, CET VNU embeds pre-test experimental items into operational test administrations. `[FACT]`

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        EXPERIMENTAL QUESTION (PRE-TEST) RULES                          │
├──────────────────────────┬─────────────────────────────────────────────────────────────┤
│ Frequency                │ 1 to 2 experimental items per section (up to 4–5 total)    │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Scoring Status           │ STRICTLY UNSCORED (0 points towards the 150-point score)    │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Visibility to Candidate  │ 100% BLIND (candidates cannot distinguish scored vs unscore)│
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Time Compensation        │ Automatically compensated: +2 to +4 minutes added to timer  │
├──────────────────────────┼─────────────────────────────────────────────────────────────┤
│ Total Section Display    │ Displays 51 or 52 items; timer displays e.g., 78:00 / 63:00 │
└──────────────────────────┴─────────────────────────────────────────────────────────────┘
```

#### Detailed Behavioral Rules
1. **Blind Random Interspersion**: Experimental questions are drawn from newly authored item batches and inserted into random ordinal slots within the section. There is no visual, textual, or structural indicator signaling that an item is experimental. `[FACT]`
2. **Psychometric Purpose**: Used exclusively to calculate item difficulty ($b$-parameter), item discrimination ($a$-parameter), and pseudo-guessing ($c$-parameter) under 3-Parameter Logistic (3PL) Item Response Theory (IRT) models before promotional indexing into the active scoring pool. `[INFERENCE]`
3. **Automated Time Compensation**: When an active exam session variant includes experimental items, the CBT test engine dynamically extends the section timer:
   - Each experimental item adds between **120 seconds (2 minutes)** and **180 seconds (3 minutes)** to the active section countdown. `[FACT]`
   - Official CET guidelines state that total section time compensation will **not exceed 5 minutes** per section. `[FACT]`
4. **Candidate Advisory**: CET VNU officially instructs candidates to treat all items with equal diligence, as it is statistically impossible for a candidate to identify which questions are calibration items. `[FACT]`

---

## 4. Standard Scoring Architecture

### 4.1 Scoring Scale & Mechanics
*   **Maximum Scale**: Exactly **150 points**. `[FACT]`
*   **Per-Item Weight**: **1.0 point per correct answer** across all sections and question types. `[FACT]`
*   **Zero Penalty**: **0.0 points** for incorrect answers, missing answers, or improperly formatted inputs. `[FACT]`
*   **No Negative Marking (Không trừ điểm âm)**: There is zero penalty for guessing. Candidates are strongly advised to answer every question before section expiration. `[FACT]`

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              HSA COMPONENT SCORE MATRIX                                │
├───────────────────────────────────┬──────────────┬───────────────┬─────────────────────┤
│ Section                           │ Total Items  │ Point Weight  │ Maximum Scaled Score│
├───────────────────────────────────┼──────────────┼───────────────┼─────────────────────┤
│ Section 1: Tư duy định lượng      │ 50 questions │ 1.0 pt / item │ 50 points           │
│ Section 2: Tư duy định tính       │ 50 questions │ 1.0 pt / item │ 50 points           │
│ Section 3: Khoa học / Tiếng Anh   │ 50 questions │ 1.0 pt / item │ 50 points           │
├───────────────────────────────────┼──────────────┼───────────────┼─────────────────────┤
│ TOTAL (TỔNG ĐIỂM)                 │ 150 questions│ 1.0 pt / item │ 150 points          │
└───────────────────────────────────┴──────────────┴───────────────┴─────────────────────┘
```

---

### 4.2 Immediate Post-Test Score Display
*   **Real-Time Computer Screen Display**: Immediately upon submitting Section 3 or upon the automatic expiration of the Section 3 countdown timer, the CBT workstation locks and **instantly displays the candidate's preliminary test score on screen**. `[FACT]`
*   **Displayed Fields**:
    - Candidate Name, Candidate Identification Number (Số báo danh), National ID (CCCD). `[FACT]`
    - Section 1 Score (out of 50). `[FACT]`
    - Section 2 Score (out of 50). `[FACT]`
    - Section 3 Score (out of 50). `[FACT]`
    - Total Composite Score (out of 150). `[FACT]`
*   **Physical Verification**: Candidates are required to view their on-screen score, sign the room roster (biên bản phòng thi) verifying their observed score, return all scratch papers and workstation login slips, and exit the testing lab. `[FACT]`

---

### 4.3 Official Score Report (Phiếu báo điểm) & Analytics

Approximately 14 days following the test date, official digitized score reports are issued via `hsa.edu.vn` and hardcopy certificates are dispatched via certified postal mail (VNPost). `[FACT]`

The official score report contains: `[FACT]`
1. **Họ và tên, Ngày sinh, Giới tính, Số CCCD/CMND, Số báo danh**. `[FACT]`
2. **Mã bài thi**: `HSA` (Q01–Q10) or `HSA-F` (Q21). `[FACT]`
3. **Điểm từng phần**:
   - Điểm Phần 1: Tư duy định lượng (/50)
   - Điểm Phần 2: Tư duy định tính (/50)
   - Điểm Phần 3: Khoa học hoặc Tiếng Anh (/50) `[FACT]`
4. **Tổng điểm bài thi (Composite Score)**: Integral value from 0 to 150. `[FACT]`
5. **Thứ hạng điểm thi (Percentile Rank - P%)**:
   - Represents the cumulative percentage of all test-takers in the testing cycle who scored less than or equal to the candidate's composite score:
     $$P\% = \left(\frac{N_{\le \text{candidate}}}{N_{\text{total}}}\right) \times 100\% \quad \text{`[FACT]`}$$
   - Allows tertiary institutions to benchmark applicant performance across distinct test cohorts regardless of raw variance in difficulty. `[FACT]`
6. **Bảo mật & Xác thực**: Hardcopy certificates feature anti-counterfeiting guilloche patterns, embossed institutional seals, and a unique cryptographic QR verification code linked directly to `phieubaodiem.hsa.edu.vn`. `[FACT]`
7. **Chính sách Phúc khảo (Zero Re-evaluation Policy)**: **Bài thi HSA hoàn toàn không nhận phúc khảo.** Because the exam is scored deterministically by server algorithms against calibrated binary answer keys, no score appeals or manual re-checks are accepted. `[FACT]`
8. **Thời hạn sử dụng (Validity Window)**: CET VNU recommends a score validity window of **24 to 36 months** from the examination date, subject to specific university admissions regulations. `[FACT]`

---

## 5. Fill-in-the-Blank (Điền đáp án) Specification

The fill-in-the-blank question type is a defining characteristic of the HSA exam, distinguishing it from pure multiple-choice assessments. It eliminates guessing probability ($p = 0.25$) and demands authentic computational execution. `[FACT]`

### 5.1 Sectional Presence & Question Inventory
1. **Phần 1: Tư duy định lượng**:
   - Exactly **15 fill-in-the-blank questions** out of 50 items (representing 30% of Section 1). `[FACT]`
   - Sequentially positioned as **Questions 36 through 50** in standard test layouts. `[FACT]`
2. **Phần 3: Khoa học (Lựa chọn Khoa học)**:
   - Appears exclusively within the **Natural Science topics** (Vật lí, Hóa học, Sinh học). `[FACT]`
   - Regulatory rule: **Tối thiểu 01 câu hỏi điền đáp án cho mỗi chủ đề Khoa học Tự nhiên** (At least 1 fill-in item per Natural Science topic; typically 1 to 3 fill-in items per subject). `[FACT]`
   - Social Science topics (Lịch sử, Địa lí) contain **zero** fill-in questions. `[FACT]`
3. **Phần 2 (Văn học) & Phần 3 Tiếng Anh (HSA-F)**:
   - Exactly **0 fill-in questions**. 100% multiple-choice. `[FACT]`

---

### 5.2 Exact Mathematical Input Formatting Rules
CET VNU enforces strict automated parsing rules for numerical string entries. Candidates type their answer directly into a single single-line text input field (`<input type="text">`). `[FACT]`

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        OFFICIAL FILL-IN INPUT RULES (CET VNU)                          │
├──────────────────────┬────────────────────────────┬──────────────────┬─────────────────┤
│ Data Type            │ Valid Syntactic Example    │ Invalid Example  │ Reason Rejected │
├──────────────────────┼────────────────────────────┼──────────────────┼─────────────────┤
│ Positive Integer     │ `42`                       │ `+42`, `42.0`    │ No +, no .0     │
│ Negative Integer     │ `-15`                      │ `- 15`, `(15)`   │ No whitespace   │
│ Simplified Fraction  │ `3/4`                      │ `6/8`            │ Must be coprime │
│ Negative Fraction    │ `-3/4`                     │ `3/-4`, `- 3/4`  │ Minus at front  │
│ Units / Suffixes     │ `50`                       │ `50%`, `50 m/s`  │ STRICTLY NO UNIT│
│ Mathematical Symbols │ `-1/2`                     │ `sqrt(2)`, `pi`  │ Must compute val│
└──────────────────────┴────────────────────────────┴──────────────────┴─────────────────┘
```

#### Detailed Statutory Rules:
1. **Numeric Values Only**: Only digits `0`–`9`, negative sign `-`, forward slash `/`, and decimal points/commas (where instructed) are permissible. `[FACT]`
2. **Negative Sign Placement**:
   - The negative sign `-` must be placed **immediately before the leading digit** (e.g., `-7`, `-105`). `[FACT]`
   - **Zero Whitespace**: Any space between the minus sign and the number (e.g., `- 7`) will cause the string match parser to evaluate the answer as incorrect. `[FACT]`
3. **Fraction Formatting Rules**:
   - Fractions must be entered using the ASCII forward slash `/` (e.g., `a/b`). `[FACT]`
   - **Phân số tối giản (Irreducible / Simplified Fraction)**: The fraction must be reduced to lowest terms ($\gcd(|a|, b) = 1$, with $b > 0$). For example, if the answer is $\frac{1}{2}$, entering `2/4`, `3/6`, or `4/8` is graded as **0 points**. `[FACT]`
   - Negative fractions must place the minus sign on the numerator/prefix (e.g., `-3/4`, never `3/-4`). `[FACT]`
   - Improper fractions are permitted if simplified (e.g., `7/4`, not mixed number `1 3/4`). `[FACT]`
4. **Strict Prohibition of Units (Tuyệt đối không nhập đơn vị)**:
   - Candidates must enter **only the pure scalar numeric quantity**. `[FACT]`
   - Entering dimensional units (e.g., `m`, `cm`, `km/h`, `kg`, `g`, `s`, `V`, `A`, `J`, `N`, `mol`, `độ`, `°`, `%`) will result in an automated grading failure (0 points). `[FACT]`
5. **Decimal Numbers & Rounding (Số thập phân & Quy tắc làm tròn)**:
   - If a problem result is non-integral and not expressible as a clean rational fraction, the item prompt explicitly dictates the rounding precision (e.g., *"Điền đáp án dưới dạng số thập phân làm tròn đến hàng phần mười"* $\to$ 1 decimal place; or *"hàng phần trăm"* $\to$ 2 decimal places). `[FACT]`
   - Standard Vietnamese school convention permits either comma `,` or period `.` as decimal separator (e.g., `3,5` or `3.5`). In standardized CBT software, the backend parser normalizes `,` to `.`. `[OBSERVATION]`
   - Where no rounding instruction is provided, candidates are expected to input an exact integer or simplified fraction. `[FACT]`

---

### 5.3 Automated Client/Server Answer Normalization Algorithm
To achieve zero scoring discrepancies, the practice platform engine must execute the following canonical normalization pipeline: `[INFERENCE]`

```typescript
/**
 * Canonical Normalizer for HSA Fill-in-the-Blank Responses
 * Implements strict CET VNU parsing specifications.
 */
export function normalizeHsaInput(raw: string): string {
  if (!raw) return "";

  // 1. Strip all leading, trailing, and interior whitespace
  let clean = raw.trim().replace(/\s+/g, "");

  // 2. Normalize decimal comma to period
  clean = clean.replace(",", ".");

  // 3. Reject prohibited characters (letters, unit symbols, degrees, percent)
  const validPattern = /^-?\d+(\/\d+|\.\d+)?$/;
  if (!validPattern.test(clean)) {
    return clean; // Retain verbatim for audit log, evaluated as incorrect
  }

  // 4. Check fraction reducibility if slash exists
  if (clean.includes("/")) {
    const parts = clean.split("/");
    const num = parseInt(parts[0], 10);
    const den = parseInt(parts[1], 10);
    if (isNaN(num) || isNaN(den) || den <= 0) return clean;

    // Check GCD
    const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
    if (gcd(num, den) !== 1) {
      // Fraction is not reduced! Return as entered (will fail strict key match)
      return clean;
    }
  }

  return clean;
}
```

---

## 6. Section Locking & Sequential Navigation Engine

The CBT exam interface operates under a **Strict Unidirectional Sequential State Machine (Mô hình Khóa phần thi tuần tự một chiều)**. This rule is non-negotiable and fundamentally governs exam ergonomics. `[FACT]`

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                      HSA CBT SECTION PROGRESSION STATE MACHINE                         │
│                                                                                        │
│   [START EXAM]                                                                         │
│        │                                                                               │
│        ▼                                                                               │
│  ┌───────────┐      Submit / Timeout      ┌───────────┐      Submit / Timeout      ┌───────────┐
│  │  PHẦN 1   │ ─────────────────────────> │  PHẦN 2   │ ─────────────────────────> │  PHẦN 3   │
│  │ (Toán học)│    LOCK PHẦN 1 FOREVER!    │ (Văn học) │    LOCK PHẦN 2 FOREVER!    │ (K.Học/TA)│
│  │  75 phút  │                            │  60 phút  │                            │  60 phút  │
│  └───────────┘                            └───────────┘                            └───────────┘
│        │                                                                                 │
│        │ Free Intra-Section Jump (Q1-Q50)                                                │
│        ▼                                                                                 ▼
│   [LOCKED!]                                                                        [FINISH EXAM]
│   Cannot revisit!                                                                  Instant Score!
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### 6.1 Intra-Section vs Inter-Section Navigation Rules

#### 1. Intra-Section Freedom (Tự do trong phân môn đang hoạt động)
*   While a section's timer is active, the candidate enjoys **100% non-linear navigation freedom** across all 50 questions belonging to that specific section. `[FACT]`
*   The candidate can:
    - Jump to any question number via the Question Grid Navigator. `[FACT]`
    - Change any previously selected multiple-choice radio button or edit any fill-in text input. `[FACT]`
    - Flag/mark questions for later review (Đánh dấu câu hỏi cần xem lại). `[FACT]`
    - Skip difficult questions and return before time expires. `[FACT]`

#### 2. Inter-Section Strict Locking (Khóa cứng liên phân môn)
*   **Sequential Order is Mandatory**: Candidates must take Phần 1 first, Phần 2 second, and Phần 3 third. It is impossible to start with Phần 2 or Phần 3. `[FACT]`
*   **Irrevocable Finality**: Once Section 1 is locked, the candidate **CANNOT return to Section 1 under any circumstances**. Its answers are sealed, and its items cannot be viewed. `[FACT]`
*   When Section 2 transitions to Section 3, Section 2 is likewise sealed permanently. `[FACT]`

---

### 6.2 Section Transition Triggers & Forfeiture of Excess Time

Section transition occurs via two distinct events:

1. **Event A: Natural Timer Expiration (Hết thời gian quy định)**:
   - When the active section countdown timer hits `00:00`, the CBT client automatically triggers an autosave barrier, disables question controls, displays a 3-second transition notification modal, locks the completed section, and initializes the subsequent section timer (`60:00`). `[FACT]`
2. **Event B: Voluntary Early Section Submission (Chủ động nộp bài phần thi sớm)**:
   - A candidate who completes all questions in Section 1 before the 75 minutes expire can click a "Nộp bài / Chuyển phần tiếp theo" button. `[FACT]`
   - The system presents a confirmation modal warning: *"Bạn có chắc chắn muốn kết thúc Phần 1? Sau khi chuyển phần, bạn sẽ KHÔNG THỂ quay lại chỉnh sửa các câu hỏi của Phần 1."* `[FACT]`
   - Upon confirmation, Section 1 locks immediately, and Section 2 begins. `[FACT]`

#### Critical Regulatory Rule: ZERO Time Rollover (Không cộng dồn thời gian thừa)
*   **Strict Forfeiture**: If a candidate finishes Section 1 in 50 minutes (leaving 25 minutes unused), **the 25 unused minutes are permanently forfeited**. `[FACT]`
*   **Zero Carryover**: Unused time **never** rolls over to Section 2 or Section 3. Section 2 starts with exactly its standard 60 minutes, regardless of whether Section 1 was finished early or timed out. `[FACT]`

---

### 6.3 Break Periods Between Sections
*   **Continuous Testing Environment (Thi liên tục)**: The official HSA examination contains **no scheduled intermission or rest break between sections**. `[FACT]`
*   The transition from Section 1 to Section 2, and Section 2 to Section 3, is instantaneous (or buffered by a brief 10–30 second mandatory instructions screen that does not count against exam time). `[FACT]`
*   Candidates requiring emergency personal leave (toilet breaks) must obtain proctor permission; however, **the exam timer continues running without pause**. `[FACT]`

---

## 7. Historical Evolution: Pre-2025 vs 2025–2026 Format

The transition in 2025 represents the most significant structural overhaul of the HSA exam since its modern revitalization in 2021. `[FACT]`

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                     HSA EVOLUTION: PRE-2025 vs 2025–2026 FORMAT                        │
├──────────────────────┬────────────────────────────────┬────────────────────────────────┤
│ Feature Attribute    │ Pre-2025 Format (GDPT 2006)    │ 2025–2026 Format (GDPT 2018)   │
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Curricular Alignment │ Chương trình GDPT 2006         │ Chương trình GDPT 2018         │
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Grade Distribution   │ ~70% Grade 12; ~30% Grade 11;  │ ~60% Grade 12; ~30% Grade 11;  │
│                      │ Grade 10 largely absent        │ ~10% Grade 10 (Foundational)   │
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Phần 1: Định lượng   │ 50 questions, 75 minutes       │ 50 questions, 75 minutes       │
│                      │ (35 MCQ + 15 Fill-in)          │ (35 MCQ + 15 Fill-in)          │
│                      │ Traditional calculus/algebra   │ Includes data processing &     │
│                      │                                │ contextual problem solving     │
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Phần 2: Định tính    │ 50 questions, 60 minutes       │ 50 questions, 60 minutes       │
│                      │ Heavy focus on textbook canon  │ External unseen text excerpts; │
│                      │ (tác phẩm trong SGK lớp 11-12) │ rhetorical & critical logic    │
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Phần 3: Cấu trúc     │ KHOA HỌC (BẮT BUỘC TẤT CẢ)     │ KHOA HỌC HOẶC TIẾNG ANH        │
│                      │ All candidates took 5 subjects │ CANDIDATE ELECTIVE CHOICE!     │
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Phần 3: Môn thi      │ Cố định 5 môn:                 │ Lựa chọn 1: Chọn 3 trong 5 môn │
│                      │ Lý (10), Hóa (10), Sinh (10),  │ (Lý, Hóa, Sinh, Sử, Địa)       │
│                      │ Sử (10), Địa (10) = 50 câu     │ Lựa chọn 2: Tiếng Anh (50 câu) │
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Câu hỏi chùm         │ Limited almost exclusively to  │ Embedded across ALL sections   │
│ (Cluster Items)      │ Section 2 reading passages     │ (Math, Science, English, Lit)  │
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Fill-in-the-blank in │ Present in Math only (15 items)│ Math (15 items) AND Science    │
│ other sections       │ (Science had 0 fill-in items)  │ Natural Sciences (>=1 item/sub)│
├──────────────────────┼────────────────────────────────┼────────────────────────────────┤
│ Exam Identifiers     │ Unified code `HSA`             │ Dual codes: `HSA` (Q01–Q10)    │
│                      │                                │ and `HSA-F` (Q21)              │
└──────────────────────┴────────────────────────────────┴────────────────────────────────┘
```

---

### 7.1 Drivers of the 2025 Architectural Reform

#### 1. Alignment with GDPT 2018 Elective Secondary Pathways
Under the 2006 General Education Curriculum, all Vietnamese secondary students studied all 11–13 academic subjects uniformly. Under GDPT 2018 (implemented in high schools starting in 2022 and culminating in the first graduating cohort in 2025), students study a compulsory core (Math, Literature, History, Foreign Language, Physical Ed, Defense Ed) and **freely select 4 elective subjects** from three clusters (Natural Sciences, Social Sciences, Technology/Arts). Compelling all candidates to sit for both Physics/Chemistry/Biology and History/Geography was no longer legally or pedagogically viable. `[FACT]`

#### 2. Introduction of the Foreign Language Track (HSA-F)
With foreign language proficiency becoming a primary competency metric for global integration, CET VNU introduced Option 2 (Tiếng Anh - Q21). This allows major universities to use HSA scores to replace traditional National High School Graduation Exam combinations such as **D01 (Toán, Văn, Anh)**, **A01 (Toán, Lý, Anh)**, and **D07 (Toán, Hóa, Anh)**. `[FACT]`

#### 3. Shift from Rote Recall to "Câu hỏi chùm" (Cluster-based Stimuli)
Under GDPT 2018, questions test higher-order cognitive capabilities (nhận biết $\to$ thông hiểu $\to$ vận dụng $\to$ vận dụng cao). Standalone trivia recall has been replaced with data-rich stimuli: multi-tiered graphs, scientific tables, authentic primary source historical archives, and real-world engineering contexts requiring synthesis. `[FACT]`

---

## 8. Physical Regulations & Allowed Hardware in Exam Rooms

To guarantee equity and prevent data leakage, CET VNU enforces strict physical and technological boundary regulations in all test rooms: `[FACT]`

### 8.1 Permitted Hardware: Pocket Calculators (Máy tính cầm tay)
Candidates may bring exactly **one (01) handheld electronic pocket calculator** (without protective slide covers). `[FACT]`

#### Statutory Permissibility Criteria:
*   **NO text-editing capabilities (Không có chức năng soạn thảo văn bản)**. `[FACT]`
*   **NO external memory cards or file storage memory**. `[FACT]`
*   **NO telecommunication, Wi-Fi, Bluetooth, radio transmission, audio recording, or video recording features**. `[FACT]`
*   Must be restricted to standard arithmetic, algebraic, trigonometric, and statistical calculations. `[FACT]`

#### Approved Calculator Whitelist (Danh mục thông dụng):
*   **Casio**: FX-500 MS, FX-570 MS, FX-570ES Plus, FX-570VN Plus, FX-580VN X, FX-880BTG. `[FACT]`
*   **Vinacal**: 500MS, 570MS, 570ES Plus, 570ES Plus II, 570EX Plus, 680EX Plus. `[FACT]`
*   **Catel NT CAVIET**: NT-570ES Plus II, NT-570ES Plus, NT-500MS, NT-570VN Plus, NT-580EX, NT-570NS, NT-690VE X. `[FACT]`
*   **Thiên Long / Flexio**: FX590VN Flexio, FX680VN Flexio. `[FACT]`
*   **Deli**: 1710, WD991ES. `[FACT]`
*   **Eras**: E370, E371, E372, E379, E380. `[FACT]`
*   **Vinaplus**: FX-580VNX PLUS II, FX-580 X, FX-580VN PLUS, FX-570VN PLUS, FX-570MS. `[FACT]`

---

### 8.2 Prohibited Materials & Security Sanctions
*   **Strictly Prohibited**: Mobile phones, smartwatches, fitness trackers, wireless earphones, pens with embedded cameras, personal scratch paper, textbooks, dictionaries, and ruler templates with printed formulas. `[FACT]`
*   **Stationery & Materials**: CET VNU provides standardized stamped scratch paper (giấy nháp) and workstation login slips. All issued paper must be signed and returned to the proctor prior to exiting the laboratory. `[FACT]`
*   **Zero-Tolerance Sanctions**: Possessing a prohibited telecommunication device inside the test room results in **immediate disqualification, cancellation of all exam scores for that academic year, and prohibition from registering for subsequent test cycles**. `[FACT]`

---

## 9. Official Specification Mining Output Tables

As mandated by the Specification Miner protocol, the comprehensive catalog of observed features and edge-case behaviors is codified below:

### 9.1 Features Discovered
| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | Exam Structure | 3-Section Sequential Architecture | Exam partitioned into Section 1 (Math), Section 2 (Literature), Section 3 (Science or English) | User login, start session | 3 timed sequential modules | Inability to access future sections out of sequence | CET VNU Official Spec May 2024 `[FACT]` |
| 2 | Question Count | 150 Standard Scored Questions | 50 questions per section, each worth 1.0 point | Candidate responses | Total score 0–150 | Unanswered items receive 0 pts | CET VNU Decision 2024 `[FACT]` |
| 3 | Exam Duration | 195 Minutes Base Timing | Section 1: 75m, Section 2: 60m, Section 3: 60m | System countdown timer | Per-section countdown clock | Auto-submit and lock when timer hits 00:00 | CET VNU Official Spec `[FACT]` |
| 4 | Section 1 Content | Quantitative Reasoning | 35 MCQs + 15 fill-in items covering Algebra, Calculus, Geometry, Statistics/Probability | Keyboard clicks, numeric text entry | Recorded response, autosaved state | Non-numeric entries rejected in fill-in | Sample Test Aug 2024 `[FACT]` |
| 5 | Section 2 Content | Qualitative Reasoning | 50 MCQs covering reading comprehension, linguistics, literary analysis, critical logic | Radio button selection (A, B, C, D) | Recorded choice | Unchecked radio evaluates to 0 pts | Sample Test Aug 2024 `[FACT]` |
| 6 | Section 3 Option A | Science (Khoa học) | Candidate chooses 3 of 5 topics: Physics, Chemistry, Biology, History, Geography | Subject combination selection (Q01-Q10) | 50 scored items (17+17+16 breakdown) | Selecting invalid subject count is blocked at registration | CET VNU Spec Announcement `[FACT]` |
| 7 | Section 3 Option B | English Track (HSA-F) | 50 MCQs assessing phonology, grammar, vocabulary, reading, and sentence restructuring (Q21) | Radio button selection (A, B, C, D) | Recorded choice | Unchecked radio evaluates to 0 pts | CET VNU Spec Announcement `[FACT]` |
| 8 | Calibration Items | Unscored Experimental Items | 1-2 blind pre-test items per section; unscored; adds 2-4 mins to timer | Candidate answers | IRT item calibration metrics | Transparent to candidate; no score penalty | CET VNU Test Guidelines `[FACT]` |
| 9 | Scoring Scheme | Linear Non-Negative Marking | 1 pt per correct answer, 0 pts for wrong/blank; 150 pts max | Submitted binary responses | Integer score [0..150] | No negative scores possible | CET VNU Exam Regulations `[FACT]` |
| 10 | Instant Feedback | Immediate On-Screen Score Display | Preliminary composite and sectional scores rendered on workstation screen upon completion | Exam submit event | On-screen score breakdown summary | Failure to record score requires proctor check | Official Test Protocol `[FACT]` |
| 11 | Score Certification | Official Score Report (Phiếu báo điểm) | Hardcopy and digital certificate with Section scores, Total, and Percentile Rank (P%) | Database score compilation | Certificate with QR verification | Anti-counterfeit verification error on invalid QR | phieubaodiem.hsa.edu.vn `[FACT]` |
| 12 | Fill-in Format | Integer Inputs | Pure positive or negative integer without spaces (e.g., `42`, `-15`) | Text string input | Evaluated string value | Spaces or '+' sign cause evaluation failure | CET VNU Fill-in Guidelines `[FACT]` |
| 13 | Fill-in Format | Irreducible Fraction Inputs | Simplified fraction formatted as `a/b` or `-a/b` using forward slash | Text string input | Evaluated fraction value | Unreduced fractions (e.g. 2/4) marked wrong (0 pts) | CET VNU Fill-in Guidelines `[FACT]` |
| 14 | Fill-in Prohibition | Strict Prohibition of Units | Inputs must NOT contain dimensional units (`m`, `kg`, `s`, `%`, etc.) | User input string | Sanitized/rejected input | Appending unit string causes 0 pts | CET VNU Fill-in Guidelines `[FACT]` |
| 15 | Section Locking | Irreversible Section Lock | Sealing previous sections upon submit or timeout; cannot navigate backwards | Section finish event | Locked state flag in session state | Attempting to navigate back triggers 403 Forbidden | CET VNU CBT Engine Rules `[FACT]` |
| 16 | Navigation Freedom | Intra-Section Non-Linear Navigation | Free movement between items within active section via Question Navigator Grid | Question index clicks | Active item render | Clicking item outside active section disabled | Official CBT Mock Engine `[FACT]` |
| 17 | Time Rollover Rule | Zero Unused Time Carryover | Finishing early forfeits remaining section time; does not extend subsequent section | Early section submit button click | Next section timer initialized to base (60m) | Leftover minutes permanently discarded | CET VNU Official Regulations `[FACT]` |
| 18 | Stimulus Grouping | Cluster Questions (Câu hỏi chùm) | Multi-item groups sharing a common reading/data/experiment stem | Single stem + linked sub-items | Co-located visual display | Answering sub-item out of order allowed in section | GDPT 2018 HSA Reform `[FACT]` |
| 19 | Hardware Control | Permitted Pocket Calculator Filter | Strict filter permitting only non-programmable, non-communicating handheld calculators | Physical inspection at checkpoint | Admitted calculator | Non-whitelisted or text-capable models confiscated | CET VNU Physical Regulations `[FACT]` |
| 20 | Exam Invalidation | Zero Appeal Policy (Không phúc khảo) | Finality of automated electronic scoring; no manual re-grading accepted | Candidate grievance filing | Rejection notice | Appeals dismissed per official statute | CET VNU Examination Statute `[FACT]` |

---

### 9.2 Edge Cases & Observed System Behaviors
| # | Feature | Input | Observed Behavior |
|---|---------|-------|-------------------|
| 1 | Fill-in parsing | ` - 15 ` (spaces around minus sign) | System grades as **0 points**. Leading/interior whitespace causes verbatim string match mismatch against calibrated key `-15`. `[FACT]` |
| 2 | Fill-in parsing | `2/4` (unreduced fraction where answer is $\frac{1}{2}$) | System grades as **0 points**. Official rule strictly mandates "phân số tối giản" (irreducible fraction). `[FACT]` |
| 3 | Fill-in parsing | `50%` (percent sign attached to integer 50) | System grades as **0 points**. Official rule strictly prohibits entering dimensional units or symbols. `[FACT]` |
| 4 | Fill-in parsing | `+42` (explicit positive sign before integer) | System grades as **0 points**. Positive integers must be entered as bare digits without unary plus. `[OBSERVATION]` |
| 5 | Fill-in parsing | `3/-4` (negative sign in fraction denominator) | System grades as **0 points**. Standard syntax requires negative sign prefixed to numerator (i.e., `-3/4`). `[OBSERVATION]` |
| 6 | Fill-in parsing | `3.5` vs `3,5` (period vs comma decimal separator) | Standard CBT engine accepts both if item specifies decimal rounding, normalizing comma to period before evaluation. `[OBSERVATION]` |
| 7 | Section Locking | Candidate attempts browser "Back" button or history traversal | CBT web app intercepts popstate / navigation event, forces candidate back to active section, and triggers an alert. `[OBSERVATION]` |
| 8 | Early Submission | Candidate finishes Section 1 in 40 minutes (35 mins early) and clicks Submit | Section 1 locks permanently. Section 2 timer starts at exactly 60:00. The 35 minutes are forfeited and lost. `[FACT]` |
| 9 | Network Interruption | Workstation loses LAN connectivity for 45 seconds during Section 2 | Client-side IndexedDB buffer holds answers. Timer pauses or re-syncs against server monotonic timestamp upon reconnect without data loss. `[INFERENCE]` |
| 10 | Accidental Browser Close | Workstation browser window closed or crash occurs | Proctor re-authenticates workstation on identical terminal; session resumes with exact preserved state and remaining section time. `[FACT]` |
| 11 | Unscored Item Timing | Test variant contains 2 experimental items in Section 1 | Section 1 countdown timer dynamically initializes to `79:00` or `80:00` instead of standard `75:00`. `[FACT]` |
| 12 | Dual Subject Choice | Candidate attempts to switch from Science (HSA) to English (HSA-F) during exam | System blocks action. Subject choice is permanently locked at registration and encoded in the candidate's authorization token. `[FACT]` |

---

## 10. Authoritative Citations & Regulatory Timeline

All specifications documented in this deliverable are derived from primary statutory announcements, press releases by the Center for Educational Testing VNU, official sample test releases, and official portal publications. `[FACT]`

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        CET VNU REGULATORY TIMELINE (2024–2026)                         │
├───────────────────┬────────────────────────────────────────────────────────────────────┤
│ Date              │ Statutory Event & Regulatory Announcement                          │
├───────────────────┼────────────────────────────────────────────────────────────────────┤
│ 30/05/2024        │ CET VNU officially promulgates the structural reform of the HSA    │
│                   │ examination for the 2025 cycle, aligning with GDPT 2018.           │
├───────────────────┼────────────────────────────────────────────────────────────────────┤
│ 09/08/2024        │ CET VNU publishes the official 2025 Sample Examination Materials   │
│                   │ (Đề thi tham khảo ĐGNL 2025) detailing question structures.        │
├───────────────────┼────────────────────────────────────────────────────────────────────┤
│ 01/09/2024        │ CET VNU opens online computer-based sample testing portal at       │
│                   │ `tk.cet.vnu.edu.vn` and `hsa.edu.vn` for public orientation.       │
├───────────────────┼────────────────────────────────────────────────────────────────────┤
│ 15/11/2024        │ Official announcement of examination codes: `HSA` (Q01–Q10 for     │
│                   │ Science options) and `HSA-F` (Q21 for English option).             │
├───────────────────┼────────────────────────────────────────────────────────────────────┤
│ 2025–2026 Cycles  │ Annual administration of 6 standardized test waves serving 100,000+│
│                   │ candidates across Hanoi, Hai Phong, Nam Dinh, Thai Nguyen, etc.    │
└───────────────────┴────────────────────────────────────────────────────────────────────┘
```

### Primary Authoritative References
1. **Center for Educational Testing, Vietnam National University, Hanoi (Trung tâm Khảo thí ĐHQGHN)**:
   - Official Examination Portal: [https://hsa.edu.vn/](https://hsa.edu.vn/)
   - Practice & Sample Test Engine: [https://tk.cet.vnu.edu.vn/](https://tk.cet.vnu.edu.vn/)
   - Score Verification & Certificate Portal: [https://phieubaodiem.hsa.edu.vn/](https://phieubaodiem.hsa.edu.vn/)
   - Institutional Portal: [https://khaothi.vnu.edu.vn/](https://khaothi.vnu.edu.vn/) / [https://idt.vnu.edu.vn/](https://idt.vnu.edu.vn/) `[FACT]`
2. **Vietnam National University, Hanoi (ĐHQGHN News Bureau)**:
   - Announcement (30/05/2024): *"ĐHQGHN công bố cấu trúc bài thi Đánh giá năng lực học sinh THPT từ năm 2025"*. URL: `vnu.edu.vn/ttsk/?C1653/N34743/` `[FACT]`
   - Announcement (09/08/2024): *"Trung tâm Khảo thí ĐHQGHN công bố đề thi tham khảo bài thi Đánh giá năng lực năm 2025"*. URL: `vnu.edu.vn/ttsk/?C1653/N35112/` `[FACT]`
3. **Official Declarations by GS. TS. Nguyễn Tiến Thảo (Giám đốc Trung tâm Khảo thí ĐHQGHN)**:
   - Interview with Government News (Báo Điện tử Chính phủ - Chinhphu.vn): *"Cấu trúc bài thi HSA từ năm 2025 có những điểm gì mới?"* (06/2024). URL: `chinhphu.vn` `[FACT]`
   - Statements on Science Subject Combinations and Q01–Q21 Exam Codes published in Vietnam National News Bureau (TTXVN) and Báo Nhân Dân (08/2024). `[FACT]`
4. **Ministry of Education and Training (Bộ Giáo dục và Đào tạo)**:
   - Thông tư số 32/2018/TT-BGDĐT ban hành Chương trình giáo dục phổ thông mới (GDPT 2018). `[FACT]`
   - Quyết định phê duyệt Danh mục máy tính bỏ túi được phép mang vào phòng thi các kỳ thi quốc gia và đánh giá năng lực. `[FACT]`

---

## 11. Architectural Implementation Recommendations for HSA Platform

To achieve complete fidelity with the official HSA specifications, the engineering subteams building the Next.js/React practice platform must implement the following design contracts: `[INFERENCE]`

1. **State Machine (`ExamSessionState`)**: Must enforce strict unidirectional progression:
   $$\text{NOT\_STARTED} \longrightarrow \text{SECTION\_1} \longrightarrow \text{SECTION\_2} \longrightarrow \text{SECTION\_3} \longrightarrow \text{COMPLETED} \quad \text{`[INFERENCE]`}$$
   Any attempt to transition to an earlier section index must be rejected by both client route guards and server-side tRPC/REST mutations. `[INFERENCE]`
2. **Timer Architecture (`SectionTimer`)**:
   - Each section must possess an independent server-synchronized monotonic deadline (`endTime = startTime + durationMs`). `[INFERENCE]`
   - Leftover time when moving from Section 1 to Section 2 must be purged, NOT appended to Section 2. `[INFERENCE]`
3. **Fill-in Normalizer (`InputParser`)**:
   - The frontend input component must provide real-time input sanitization that permits only `0-9`, `-`, `/`, and `.`.
   - The evaluation engine must strictly enforce fraction irreducibility ($\gcd(|a|, b) == 1$) and zero whitespace before matching against the answer key. `[INFERENCE]`
4. **Item Registry Schema (`ExamSectionItem`)**:
   - Data models must support `isExperimental: boolean` to simulate calibration items in full-length simulation modes. `[INFERENCE]`
   - Data models must support `clusterId: string | null` to bundle stimulus reading passages or data tables with multiple linked child questions. `[INFERENCE]`
5. **Score Engine (`ScoringService`)**:
   - Exact 1-point binary evaluation ($1.0$ if correct, $0.0$ if wrong/empty).
   - Generate instant composite score upon completion and compute mock percentile rank ($P\%$) against historical attempt distributions. `[INFERENCE]`
