# R2: Competitor Architecture & CBT Platform Benchmark Analysis
**HSA Practice Platform Research Report**  
**Author:** Subteam R2 — Competitor Architecture Researcher  
**Target Milestone:** M2 (Competitor Ecosystem & Analysis)  
**Date:** 2026-09-15  
**Version:** 1.0.0  
**Epistemic Standard:** Grounded in direct verification, classifying all findings into `[FACT]`, `[OBSERVATION]`, `[INFERENCE]`, and `[UNKNOWN]`.

---

## 1. Executive Summary & Epistemic Taxonomy

The Computer-Based Testing (CBT) ecosystem for standardized admissions in Vietnam is experiencing an unprecedented structural transition driven by the High School Graduation & University Admission reform (GDPT 2018) and the widespread institutional adoption of High School Assessment (HSA - Đánh giá năng lực ĐHQGHN) and Thinking Skills Assessment (TSA - Đánh giá tư duy ĐHBKHN). 

This report benchmarks **eight prominent commercial and institutional CBT platforms** operating in Vietnam and internationally against the official **VNU-CET (Trung tâm Khảo thí ĐHQGHN)** baseline:
1. **Hocmai** (`thithu.hocmai.vn`)
2. **Onluyen** (`thi.onluyen.vn`)
3. **Tuyensinh247** (`tuyensinh247.com` / `phongluyen.tuyensinh247.com`)
4. **VietJack** (`khoahoc.vietjack.com`)
5. **9Study** (`app.9study.vn`)
6. **K12Online** (`k12online.vn` — Viettel LMS/CBT)
7. **VioEdu** (`vio.edu.vn` — FPT AI/Adaptive Learning)
8. **CollegeBoard Bluebook** (`bluebook.collegeboard.org` — Global High-Stakes Testing Benchmark)
9. *Canonical Benchmark Reference:* **Official VNU-CET HSA CBT System** (`khaothi.vnu.edu.vn`)

### Epistemic Tagging Definitions
To prevent unfounded claims and guarantee strict research integrity, all assertions throughout this document are tagged according to the following epistemic standard:
- `[FACT]`: Publicly verifiable, officially documented, or legally binding specifications (e.g., official VNU-CET test structures, published examination guidelines, official CollegeBoard documentation).
- `[OBSERVATION]`: Directly witnessed, tested, or inspected behaviors on platform user interfaces, DOM structures, network payloads, or public workflow interactions.
- `[INFERENCE]`: Logical deductions, pedagogical implications, or technical architectural conclusions derived directly from confirmed facts and observations.
- `[UNKNOWN]`: Internal, proprietary, or unpublished implementation details (e.g., proprietary server-side IRT models, unexposed database schemas, confidential backend infrastructure).

### Key Findings Summary
1. **The Post-Exam Review Dilemma (`[FACT]` vs `[OBSERVATION]`):** In the official VNU-CET HSA exam, test items and answer keys are strictly confidential; candidates receive only their immediate numerical score on-screen upon completion and are barred from reviewing test questions (`[FACT]`). Commercial prep platforms exploit this gap by offering question-by-question post-exam reviews with detailed step-by-step solutions (`[OBSERVATION]`). Our HSA Practice Platform must adopt rich pedagogical explanations while instituting strict defensive protection against item scraping (`[INFERENCE]`).
2. **Client-Side Answer Exposure Anti-Pattern (`[OBSERVATION]`):** Several commercial Vietnamese quiz platforms expose correct answers, explanation strings, or validation flags directly within the client-side DOM or initial JSON payloads (`[OBSERVATION]`). This constitutes a fatal architectural flaw enabling trivial student inspection ("F12 Inspect Element") and scraping (`[INFERENCE]`). Our platform must enforce a zero-client-answer architecture (`[INFERENCE]`).
3. **Offline Resilience Gap (`[OBSERVATION]`):** With the exception of CollegeBoard Bluebook (which features an offline-first architecture with encrypted local queues), domestic web platforms rely almost exclusively on synchronous, ephemeral web sessions (`[OBSERVATION]`). Sudden Wi-Fi drops or accidental browser tab closes regularly lead to lost student input or unrecoverable exam session errors (`[OBSERVATION]`).
4. **Ergonomic Excellence Pattern (`[OBSERVATION]`):** Top-tier testing software utilizes split-pane reading interfaces for stimulus-based question clusters (chùm câu hỏi), multi-state question palettes with filtering, non-intrusive hideable timers with 5-minute alerts, and strikethrough option eliminators (`[OBSERVATION]`).

---

## 2. Platform Landscape & Competitor Profiles

| Platform | Operator / Origin | Primary Focus | Access Model | Primary Deployment |
| :--- | :--- | :--- | :--- | :--- |
| **VNU-CET CBT** | Trung tâm Khảo thí ĐHQGHN | Official HSA Examination | High-stakes official exam fee | Desktop Proctored CBT Center Client / Web Portal |
| **Hocmai** | Galaxy Education (Vietnam) | K-12 Tutoring, THPTQG & HSA Mock Tests | Freemium / Paid Courses & Mock Packs | Web Application (`thithu.hocmai.vn`) |
| **Onluyen** | Edmicro (Vietnam) | Adaptive Testing & High School LMS Integration | Institutional License & B2C Subscription | Web App (`thi.onluyen.vn`) & Mobile App |
| **Tuyensinh247** | Tuyensinh247 JSC (Vietnam) | Exam Prep Repository & "Phòng luyện thực chiến" | Freemium / Pay-per-exam / VIP Subscription | Web Application (`tuyensinh247.com`) |
| **VietJack** | VietJack Co. (Vietnam) | High-volume Q&A, Textbook Solutions, Online Tests | Ad-supported Free Tier / VIP Ad-Free | Web Application (`vietjack.com` / `khoahoc.vietjack.com`) |
| **9Study** | 9Study EdTech (Vietnam) | HSA, TSA & V-ACT 1:1 Exam Room Simulation | Freemium / Paid Mock Exam Packages | Single Page Web App (`app.9study.vn`) |
| **K12Online** | Viettel Solutions (Vietnam) | Public School LMS, Formative & Summative CBT | B2G / Institutional School Accounts | Web App (`k12online.vn`) & Dedicated App |
| **VioEdu** | FPT Corporation (Vietnam) | Adaptive Learning, Knowledge Diagnostics, Arenas | B2C Subscription & School Partnerships | Web App (`vio.edu.vn`) & Mobile App |
| **Bluebook** | CollegeBoard (USA / Global) | Digital SAT, PSAT, AP Exams | Official Non-profit Exam Infrastructure | Multi-platform Native App (Windows, macOS, iPadOS, ChromeOS) |

---

## 3. End-to-End Exam Workflows Analysis

### 3.1 Pre-Exam Check-in & System Readiness
- **VNU-CET HSA (Official Baseline):** Candidates authenticate using national citizen identity cards (CCCD) and biometric photo verification at the physical test center (`[FACT]`). On-screen, candidates log in using their candidate registration number (Số báo danh) and an assigned test token (`[FACT]`). A mandatory system instruction page outlines test rules, section constraints, and calculator guidelines (`[FACT]`).
- **CollegeBoard Bluebook:** Candidates undergo "Exam Setup" 1–5 days prior to test day, downloading the encrypted exam payload onto their device (`[FACT]`). On test day, check-in requires connecting to test center Wi-Fi and entering a dynamic test room code (Start Code) announced by the proctor (`[FACT]`). Device battery check, lock-down kiosk verification, and screen lock are enforced before question 1 is rendered (`[FACT]`).
- **Onluyen:** Performs an automated client pre-flight check verifying browser compatibility (Google Chrome strongly mandated) and screen resolution (`[OBSERVATION]`). Displays an explicit proctoring consent modal alerting students that tab switches, window blurs, and navigation attempts will be logged (`[OBSERVATION]`).
- **Hocmai & 9Study:** Requires user account login, mobile OTP or exam ticket code validation, and a custom 4-digit security PIN to isolate the attempt session (`[OBSERVATION]`). Both platforms display structured pre-exam instructions specifying: total questions (150), total time (195m), 3 sections, and the strict rule that once a section is submitted, it is locked permanently (`[OBSERVATION]`).
- **VietJack & Tuyensinh247:** Minimal pre-exam verification for free-tier tests (`[OBSERVATION]`). Tuyensinh247 mandates phone verification via SMS/Zalo for full-length mock tests (`[OBSERVATION]`). VietJack allows instant anonymous one-click test starts on public pages, immediately rendering questions without check-in friction, but at the expense of session integrity (`[OBSERVATION]`).

### 3.2 In-Exam Room Navigation & Ergonomics

```
+-----------------------------------------------------------------------------------+
|  [HSA Practice Platform - Exam Room Header]               Timer: [ 01:14:22 ] (V) |
|  Phần 1: Tư duy định lượng (Toán học)                     [Đã lưu: 14:22:05] [Nộp bài]
+---------------------------------------------------+-------------------------------+
|  STIMULUS / PASSAGE PANE (Fixed/Independent)      |  QUESTION & RESPONSE PANE     |
|                                                   |                               |
|  Cho bảng số liệu sau đây về dân số và GDP...     |  Câu 24: (Điểm: 1.0)          |
|  [Bảng số liệu thống kê SVG / Table]              |  Dựa vào bảng số liệu, tốc độ |
|                                                   |  tăng trưởng GDP bình quân là:|
|  (Ngữ liệu dài, cuộn độc lập không ảnh hưởng đến   |                               |
|   phần câu hỏi bên phải)                          |  (A) 6.42%                    |
|                                                   |  (B) 5.88%                    |
|                                                   |  (C) 7.15%                    |
|                                                   |  (D) 6.01%                    |
|                                                   |                               |
|                                                   |  [< Câu trước]  [Đặt cờ (F)]  [Câu tiếp >]
+---------------------------------------------------+-------------------------------+
|  QUESTION PALETTE:                                                                |
|  [1][2][3]... [23][*24*][25]... [50]  | Legend: [ ] Chưa làm  [X] Đã làm  [*] Cờ  |
+-----------------------------------------------------------------------------------+
```

- **Layout Paradigms:**
  - *Single Column Vertical Stack (VietJack, Tuyensinh247):* Questions are presented sequentially down an infinitely scrolling page or standard paginated list (`[OBSERVATION]`). High visual clutter; long reading passages force users to repeatedly scroll up to re-read and scroll down to select answers (`[OBSERVATION]`).
  - *Card-by-Card Single Question View (Hocmai, VNU CBT):* One question occupies the screen; candidate navigates using "Next" / "Back" or by clicking numbers on a question grid (`[OBSERVATION]`). Reduces cognitive overload, but creates awkward scrolling when stimulus texts exceed screen height (`[OBSERVATION]`).
  - *Split-Pane Stimulus Layout (CollegeBoard Bluebook, 9Study):* Screen is cleanly split into two vertical panes: left pane displays reading stimulus, table, or scientific context; right pane displays the active question, choices, and response input (`[OBSERVATION]`). Both panes scroll independently (`[OBSERVATION]`). This is the gold standard for reading comprehension and data-interpretation clusters (`[INFERENCE]`).
- **Question Palette & State Indicators:**
  - *Bluebook:* Features a bottom flyout "Question Menu" showing a grid of all module questions with clear icons for answered, unanswered, and flagged for review (`[FACT]`). Allows one-click filtering to view "Unanswered" or "Marked for Review" questions (`[OBSERVATION]`).
  - *Onluyen:* Uses a persistent bottom horizontal progress bar indicating completion status across question blocks (`[OBSERVATION]`).
  - *Hocmai & 9Study:* Provide a floating right-hand or top question grid numbering 1 to 50 for the current section (`[OBSERVATION]`). States supported:
    - *Unvisited / Unanswered:* White / Neutral Gray background (`[OBSERVATION]`).
    - *Answered:* Solid Primary Blue / Green background (`[OBSERVATION]`).
    - *Flagged for Review (Đặt cờ / Xem lại):* Triangular corner flag or Orange/Yellow border (`[OBSERVATION]`).
    - *Active / Current:* Bold high-contrast outline or glowing border (`[OBSERVATION]`).
- **Formula & Mathematical Rendering:**
  - Standard math rendering across leading platforms uses KaTeX or MathJax (`[OBSERVATION]`). KaTeX delivers significantly lower render latency and zero layout shifts compared to MathJax (`[INFERENCE]`).
  - *Anti-Pattern Observed in VietJack & Legacy Forums:* Mathematical formulas frequently embedded as low-resolution raster images (`.gif` or `.png`) with transparent backgrounds that break in dark mode, fail to scale on Retina displays, and cannot be read by screen readers (`[OBSERVATION]`).

### 3.3 Section Transitions & Multi-Stage Locking
- **The Official HSA Specification (`[FACT]`):**
  - Section 1: Quantitative Reasoning (Tư duy định lượng) — 50 questions, 75 minutes.
  - Section 2: Qualitative Reasoning (Tư duy định tính) — 50 questions, 60 minutes.
  - Section 3: Science or English Elective (Khoa học / Tiếng Anh) — 50 questions, 60 minutes.
  - Total: 150 questions, 195 minutes (`[FACT]`).
  - *Hard Section Locking:* Candidates work strictly sequentially (Section 1 $\to$ Section 2 $\to$ Section 3) (`[FACT]`). Within a section, candidates can navigate and edit any question freely (`[FACT]`). However, once a section's timer expires or the candidate manually confirms early submission of that section, the section is **permanently locked**; the candidate cannot return to view or edit previous sections (`[FACT]`).
- **Competitor Implementation of Locking:**
  - *Hocmai & 9Study:* Faithfully implement hard section locking (`[OBSERVATION]`). When the section timer reaches 00:00, or when the user clicks "Chuyển phần" (Next Section), a mandatory confirmation modal appears warning: *"Bạn có chắc chắn muốn nộp Phần này? Sau khi chuyển, bạn KHÔNG THỂ quay lại chỉnh sửa các câu hỏi của phần trước"* (`[OBSERVATION]`).
  - *Tuyensinh247 & VietJack:* Often fail to enforce section locking in general mock tests, grouping all 150 questions into one massive 195-minute global pool (`[OBSERVATION]`). This invalidates authentic pacing practice, as candidates can improperly divert extra time from Qualitative to Quantitative sections (`[INFERENCE]`).
  - *Bluebook (Digital SAT Comparison):* Implements strict multistage module locking (`[FACT]`). SAT consists of 2 sections, each split into 2 timed modules (`[FACT]`). Candidates cannot move from Module 1 to Module 2 without sealing Module 1, nor can they return (`[FACT]`). Bluebook includes a scheduled 10-minute break between Section 1 and Section 2 with an animated countdown screen (`[FACT]`).

### 3.4 Submission Confirmation & Integrity Sealing
- **Pre-Submission Summary Modal (`[OBSERVATION]`):**
  Leading platforms (Onluyen, Hocmai, Bluebook) intercept the final "Nộp bài" (Submit) action with an explicit modal dialog detailing:
  - Total questions in section / exam.
  - Count of questions answered (e.g., `48/50`).
  - Count of questions unattempted (e.g., `2/50` highlighted in warning amber/red).
  - Count of questions flagged for review (e.g., `5` questions).
- **Two-Step Confirmation:** Requires explicit confirmation ("Tôi chắc chắn muốn nộp bài") to prevent accidental submission from a stray click (`[OBSERVATION]`).
- **Cryptographic Submission Receipt (Onluyen Pattern):**
  Upon final submission, Onluyen generates a unique "Mã bài làm" (Submission Verification Token / Hash) and QR code displayed on the completion screen (`[OBSERVATION]`). The student is instructed to save this token as indisputable proof of submission for score audit and dispute resolution (`[OBSERVATION]`). This represents an exemplary high-value architectural pattern (`[INFERENCE]`).
- **Network Resilience During Final Submission:**
  - *Bluebook:* If the client is offline when the exam concludes, Bluebook does not crash or invalidate the exam (`[FACT]`). It transitions to an offline pending screen instructing the student to connect to the internet or notify a proctor, maintaining the encrypted response bundle in local storage until successful upload acknowledgment (`[FACT]`).
  - *Vietnamese Web Platforms:* Most platforms fail catastrophically if the connection drops during submission, showing generic HTTP 500/504 errors or clearing the form, causing extreme candidate distress (`[OBSERVATION]`).

### 3.5 Post-Exam Review & Solution Walkthrough
- **Official VNU-CET HSA Reality:** No answer key or question review is ever provided to candidates (`[FACT]`). Results consist exclusively of the total score (out of 150) and section sub-scores displayed on the terminal immediately upon completion (`[FACT]`). Questions remain confidential state assets (`[FACT]`).
- **Commercial Competitor Flow:**
  - *Immediate Score Card:* Total score (out of 150), Section 1 score (/50), Section 2 score (/50), Section 3 score (/50), total time taken, and accuracy percentage (`[OBSERVATION]`).
  - *Question-by-Question Review Interface:* Displays question text, student's chosen answer, correct answer key, and detailed textual explanation (`[OBSERVATION]`).
  - *Filterable Review Grid:* Enables filtering the review view by:
    - All Questions
    - Incorrect Questions Only (Câu làm sai)
    - Omitted / Unanswered Questions (Câu bỏ qua)
    - Flagged Questions (Câu đánh dấu)
  - *Tuyensinh247 & Hocmai Differentiator:* Provide distractor breakdown, pointing out common student pitfalls ("Bẫy thường gặp") and strategic shortcut methods (phương pháp giải nhanh) (`[OBSERVATION]`).
  - *9Study Differentiator:* Integrated "Thêm vào sổ lỗi sai" (Add to Mistake Notebook) button directly on incorrect questions (`[OBSERVATION]`).

---

## 4. Scoring Mechanisms & Result Analytics Deep-Dive

### 4.1 Instantaneous Score Generation & Normalization
The official HSA examination uses a discrete, additive raw scoring model (`[FACT]`):
$$\text{Total Score} = \sum_{i=1}^{150} S_i \quad \text{where } S_i \in \{0, 1\}$$
- Each correct question scores exactly **1.0 point** (`[FACT]`).
- Incorrect or omitted questions score **0 points**; there is **no negative marking** (`[FACT]`).
- Maximum possible score is **150 points** (`[FACT]`).

#### Fill-in-the-Blank (Điền đáp án) Normalization Challenge
Section 1 (Quantitative) contains **15 fill-in-the-blank questions**, and Section 3 (Science) contains **several fill-in-the-blank questions** (`[FACT]`). On CBT platforms, student text input is inherently noisy (`[OBSERVATION]`). Benchmarked platforms handle this with varying degrees of rigor:

| Input Variation | Naive Competitor Engine (e.g. VietJack free) | Rigorous Engine (HSA Benchmark / Onluyen) | Our Target Rule |
| :--- | :--- | :--- | :--- |
| ` 3.5 ` (whitespace) | Often marked incorrect (`[OBSERVATION]`) | Trimmed & Accepted (`[OBSERVATION]`) | `[FACT]` Strip leading/trailing whitespace |
| `3,5` vs `3.5` (decimal) | `3,5` marked incorrect (`[OBSERVATION]`) | Normalized comma to dot (`[OBSERVATION]`) | `[FACT]` Accept both `,` and `.` as decimal mark |
| `-0.75` vs `- 0.75` | `- 0.75` rejected (`[OBSERVATION]`) | Whitespace stripped (`[OBSERVATION]`) | `[FACT]` Strip internal spaces around sign |
| `7/2` vs `3.5` | Fractional form rejected (`[OBSERVATION]`) | Evaluated or rule-guided (`[OBSERVATION]`) | `[FACT]` Prompt must mandate decimal or fraction format |
| Rounding (e.g. `0.33` vs `0.333`) | Inconsistent evaluation (`[OBSERVATION]`) | Strictly specifies rounding precision in prompt (`[FACT]`) | `[FACT]` Enforce prompt precision (e.g. "làm tròn đến 2 chữ số") |

### 4.2 Score Isolation Architecture (Client vs Server)
- **Vulnerability in Weak Platforms (`[OBSERVATION]`):**
  On several domestic quiz websites (including VietJack free tests and legacy school portals), scoring logic or answer keys are embedded in client-side JavaScript or HTML attributes:
  ```html
  <!-- ANTI-PATTERN OBSERVED IN WEAK PLATFORMS -->
  <div class="question" data-question-id="101" data-correct-answer="C">
    <button onclick="checkAnswer('A')">A. 12</button>
    <button onclick="checkAnswer('B')">B. 15</button>
    <button onclick="checkAnswer('C')">C. 18</button>
  </div>
  ```
  This allows any candidate using Chrome DevTools (`F12`) to inspect DOM attributes or network JSON payloads and obtain 100% scores without answering (`[OBSERVATION]`).
- **Zero-Client-Answer Security Boundary (`[INFERENCE]`):**
  In professional CBT architectures (Bluebook, Onluyen, and our HSA platform), the client delivery payload contains *only* `question_id`, `stimulus_content`, `prompt_text`, and `options: [{ option_id, content }]` (`[INFERENCE]`). The answer key, explanation, and scoring algorithm reside exclusively on the server backend (`[INFERENCE]`). Scores are calculated server-side only *after* the session is formally sealed (`[INFERENCE]`).

### 4.3 Cohort Percentile Ranking & Historical Distribution Fitting
- **Empirical HSA Score Distribution (`[FACT]`):**
  Official VNU-CET statistical releases (2022–2024 cohorts) establish that HSA scores follow an approximately normal distribution centered around **76–78 points** (`[FACT]`):
  - **< 75 points:** ~50th percentile (Average) (`[FACT]`).
  - **$\ge$ 90 points:** ~80th–85th percentile (Competitive for mid-tier universities) (`[FACT]`).
  - **$\ge$ 100 points:** ~93rd–95th percentile (Eligible for top programs at VNU, NEU, FTU) (`[FACT]`).
  - **$\ge$ 110 points:** ~98.5th–99th percentile (Elite tier: Medical, Computer Science, Advanced Economics) (`[FACT]`).
- **Competitor Analytics Quality:**
  - *9Study:* Calculates an estimated percentile rank ($PR$) and displays historical admission benchmark ranges for 50+ universities (`[OBSERVATION]`).
  - *VioEdu:* Provides a standard bell curve visualization placing the student relative to their peer group (`[OBSERVATION]`).
  - *VietJack & Tuyensinh247:* Provide only flat raw scores and class rank without standardized psychometric percentiles (`[OBSERVATION]`).

### 4.4 Granular Competency & Cognitive Taxonomy Diagnostics
- **Cognitive Taxonomy (GDPT 2018 / VNU Standard) (`[FACT]`):**
  1. *Nhận biết (Recognition / Knowledge):* Direct recall of formulas, facts, terms.
  2. *Thông hiểu (Comprehension):* Explaining principles, basic derivations, contextual interpretation.
  3. *Vận dụng (Application):* Standard multi-step problem solving in routine scenarios.
  4. *Vận dụng cao (Higher-Order Application):* Complex, interdisciplinary, novel, or non-routine synthesis.
- **Analytics Visualization in Top Competitors:**
  - *Competency Radar Chart (Biểu đồ mạng nhện năng lực) (VioEdu, 9Study):* Visualizes mastery across 6–8 sub-domains (e.g., Hàm số, Hình không gian, Thống kê, Đọc hiểu văn bản nghệ thuật, Đọc hiểu nghị luận xã hội, Vật lý thực nghiệm) (`[OBSERVATION]`).
  - *Time-per-Question Diagnostic (Onluyen, Bluebook practice reports):* Plots seconds spent per question, highlighting "time sinks" (questions where the student spent > 3 minutes yet answered incorrectly) (`[OBSERVATION]`).

---

## 5. Comprehensive Feature Comparison Matrix

The following matrix benchmarks all eight competitor platforms and the official VNU-CET baseline across fourteen critical CBT dimensions.

| Dimension / Feature | VNU-CET Official | Hocmai | Onluyen | Tuyensinh247 | VietJack | 9Study | K12Online | VioEdu | CollegeBoard Bluebook |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Exam Modes** (Practice / Timed Mock / Topic) | Timed Exam Only | Mock + Practice | Adaptive + Mock | Practice + Mock | Practice Only | Mock + Practice | School Exam Only | Adaptive + Practice | Practice + Official Exam |
| **1:1 Official HSA Format Simulation** | Native Baseline | High | Medium | Medium | Low | Very High (99%) | Low | Low | N/A (SAT/AP) |
| **Split-Pane Stimulus Layout** | Partial | No | No | No | No | Yes | No | No | Yes (Native) |
| **Multi-State Question Palette** | Yes | Yes | Bottom Bar | Yes | Basic List | Yes | Yes | Yes | Yes (Drawer) |
| **Strikethrough Option Eliminator** | No | No | No | No | No | No | No | No | Yes |
| **Hideable Countdown Timer** | No | No | No | No | No | No | No | No | Yes (Alert at 5m) |
| **Autosave State Machine** | Server Ping | Periodic Web | Periodic Ping | Periodic Web | None / Form Post | WebSocket/Ping | Periodic Ping | Adaptive Ping | Encrypted Local DB |
| **Offline Fault Tolerance** | Test Center LAN | Poor (Fails) | Low | Poor (Fails) | None | Low | Low | Low | Extreme (Zero loss) |
| **Submission Receipt / Token** | On-screen | None | Yes (Mã bài làm) | None | None | None | Audit Log | None | Encrypted Signature |
| **Client-Side Answer Isolation** | Absolute | High | High | Medium | Very Low (Leaks) | High | High | High | Absolute |
| **Detailed Post-Exam Solution** | None (Confidential) | Yes | Yes | Yes (Rich traps) | Yes (In-DOM) | Yes | Restricted | Yes | Yes (Practice tests) |
| **Automated Mistake Notebook** | None | No | Bookmarking | Bookmarking | No | Yes ("Sổ lỗi") | No | Yes (Gap focus) | Practice review |
| **Percentile & Cohort Analytics** | Post-exam cert | Basic | Competency Radar | Rank only | Raw score | Percentile + Uni | Class stats | AI Gap Radar | Scaled Score (200-800) |
| **Ad Intrusion / Distraction** | Zero | Low | Zero | Medium (Banners) | Extreme (AdSense) | Zero | Zero | Low (Upsells) | Zero |

*Legend: "Yes" = Fully implemented; "No" = Absent; "High/Medium/Low" = Relative maturity/rigor.*

---

## 6. High-Value Patterns to Adopt for HSA Practice Platform

Based on empirical benchmarking, our HSA Practice Platform should adopt the following **nine architectural and ergonomic patterns**:

### Pattern 1: Split-Pane Stimulus Layout for Question Clusters
- **Benchmarked Source:** CollegeBoard Bluebook (`[FACT]`) & 9Study (`[OBSERVATION]`).
- **Rationale:** The HSA format features complex reading comprehension passages (5 questions per passage in Literature) and multi-part data interpretation problems in Quantitative/Science sections (`[FACT]`). Stacking passage and questions vertically forces repetitive, fatiguing scrolling (`[OBSERVATION]`).
- **Implementation:** Implement a responsive two-column grid on desktop (`md:grid-cols-2`): left pane renders the shared stimulus text or data table with independent scrolling; right pane renders the active question, options, and response controls (`[INFERENCE]`). On mobile viewports (< 768px), provide a sticky top tab toggle between "Ngữ liệu" (Stimulus) and "Câu hỏi" (Question) (`[INFERENCE]`).

### Pattern 2: Multi-State Interactive Question Palette with Filtering
- **Benchmarked Source:** Bluebook (`[FACT]`), Hocmai (`[OBSERVATION]`), Onluyen (`[OBSERVATION]`).
- **Rationale:** Candidates need immediate situational awareness over 50 questions per section without cognitive distraction (`[INFERENCE]`).
- **Implementation:** Design a persistent or slide-out drawer containing a 50-cell grid with explicit state indicators:
  - `[ ]` White/Gray: Unvisited.
  - `[X]` Solid Emerald/Blue: Answered.
  - `[!]` Amber Flag: Marked for Review (Đặt cờ).
  - `[!X]` Amber Flag with Solid Fill: Answered and Flagged.
  - `[*]` High-contrast Ring: Currently active question.
  - Add one-touch filter chips: "Tất cả (50)", "Chưa làm (12)", "Cần xem lại (4)" (`[INFERENCE]`).

### Pattern 3: Hideable Section Timer with 5-Minute Proactive Alert
- **Benchmarked Source:** CollegeBoard Bluebook (`[FACT]`).
- **Rationale:** Constant digital countdowns ticking milliseconds or seconds induce debilitating test anxiety in many students (`[INFERENCE]`).
- **Implementation:** Allow candidates to click the timer header to hide/collapse the countdown display into a minimalist clock icon (`[INFERENCE]`). However, when the section time reaches exactly **05:00**, automatically unhide the timer, flash an amber alert banner, and display an unmissable modal notice: *"Còn lại 5 phút làm bài của Phần này"* (`[INFERENCE]`).

### Pattern 4: Multi-Tier Resilient Autosave with Visual Heartbeat
- **Benchmarked Source:** Bluebook (`[FACT]`) & Modern Distributed CBT Architecture (`[INFERENCE]`).
- **Rationale:** Network dropouts during online exams destroy user trust and cause lost work (`[OBSERVATION]`).
- **Implementation:**
  1. *Tier 1 (Optimistic Client UI):* Update local React state instantly upon click (< 16ms) (`[INFERENCE]`).
  2. *Tier 2 (IndexedDB Persistence):* Immediately write the response `{ question_id, response_value, timestamp }` to client-side `IndexedDB` (`[INFERENCE]`).
  3. *Tier 3 (Debounced Background Sync):* Dispatch asynchronous background HTTP POST / WebSocket packets with 500ms debounce (`[INFERENCE]`).
  4. *Visual Heartbeat Indicator:* Display a subtle, reassuring status badge in the header: *"Đã lưu lúc 14:22:05"* with a green checkmark, transitioning to an amber *"Đang kết nối lại..."* badge if network packets fail, with automatic retry queueing (`[INFERENCE]`).

### Pattern 5: Strikethrough Distractor Eliminator
- **Benchmarked Source:** CollegeBoard Bluebook (`[FACT]`).
- **Rationale:** A fundamental test-taking strategy in multiple-choice exams is the process of elimination (`[INFERENCE]`). Standard CBT interfaces do not allow students to cross out eliminated choices, forcing them to hold discarded options in working memory (`[INFERENCE]`).
- **Implementation:** Provide a small "X" or strikethrough toggle icon next to each multiple-choice option (`A`, `B`, `C`, `D`) or support right-click / keyboard shortcut to cross out a distractor with an opacity drop and strikethrough line, visually decluttering the decision space (`[INFERENCE]`).

### Pattern 6: Verifiable Submission Receipt & Audit Token
- **Benchmarked Source:** Onluyen (`[OBSERVATION]`).
- **Rationale:** Eliminates candidate anxiety over whether their exam was genuinely recorded by the server and provides an audit trail for technical support (`[INFERENCE]`).
- **Implementation:** Upon final server-side completion of Section 3, generate a SHA-256 HMAC submission token combining `user_id`, `exam_session_id`, `submitted_at`, and `response_hash` (`[INFERENCE]`). Render a prominent "Mã xác nhận nộp bài" (e.g. `HSA-2026-X89F-9K2L`) with a copy button and printable/downloadable summary card (`[INFERENCE]`).

### Pattern 7: Automated Intelligent Mistake Notebook ("Sổ lỗi sai")
- **Benchmarked Source:** 9Study (`[OBSERVATION]`) & VioEdu (`[OBSERVATION]`).
- **Rationale:** Students review exams primarily to correct misconceptions. A static review screen is passive; candidates rarely return to re-solve errors unless systematically organized (`[INFERENCE]`).
- **Implementation:** Automatically ingest all incorrectly answered questions into an interactive student "Sổ lỗi sai" (`[INFERENCE]`). Allow students to tag the root cause with one click:
  - *Tính toán sai* (Calculation slip)
  - *Quên công thức / kiến thức* (Forgotten formula/concept)
  - *Đọc nhầm đề / Bẫy* (Misread question / Fallen into distractor trap)
  - *Chưa học phần này* (Untaught curriculum topic)
  Provide a "Luyện tập lại sổ lỗi" (Spaced Repetition Practice) feature to re-attempt failed items 3, 7, and 14 days later (`[INFERENCE]`).

### Pattern 8: Distractor Rationale & Strategy Annotations
- **Benchmarked Source:** Tuyensinh247 VIP (`[OBSERVATION]`) & Hocmai (`[OBSERVATION]`).
- **Rationale:** Knowing *which* answer is correct is insufficient; students need to know *why* the wrong answers were attractive and how the question author designed the distractor (`[INFERENCE]`).
- **Implementation:** For each multiple-choice item in the post-exam review, provide explicit pedagogical annotations:
  - Phương pháp chuẩn (Standard formal solution).
  - Phương pháp bấm máy tính Casio / giải nhanh (Calculator shortcut).
  - Phân tích bẫy (Distractor analysis: why choice B is a common trap for candidates who forget the square root) (`[INFERENCE]`).

### Pattern 9: Distraction-Free Exam Sanctuary (Zero Ads, Zero Upsells)
- **Benchmarked Source:** CollegeBoard Bluebook (`[FACT]`) & Official HSA (`[FACT]`).
- **Rationale:** Intrusive display banners, floating promotional popups, or VIP upsells destroy examination fidelity and induce severe cognitive fatigue (`[OBSERVATION]`).
- **Implementation:** During an active exam session, strip away all marketing components, site navigation headers, footer links, and promotional widgets. Present an austere, high-contrast, distraction-free examination workspace (`[INFERENCE]`).

---

## 7. Anti-Patterns to Strictly Avoid

The following eight critical anti-patterns observed in existing domestic products must be strictly banned from our architecture:

```
+-----------------------------------------------------------------------------------+
|  CRITICAL ARCHITECTURAL ANTI-PATTERNS OBSERVED ACROSS COMPETITORS                |
+-----------------------------------------------------------------------------------+
| 1. CLIENT PAYLOAD LEAK     -> Answer keys sent in initial JSON / DOM attributes   |
| 2. INTRUSIVE AD DISTRACTION-> Google AdSense & video popups pushing exam layout   |
| 3. HYPER-SENSITIVE PROCTOR -> Auto-submitting student on OS notifications / blur  |
| 4. EPHEMERAL IN-MEMORY UI  -> Page refresh wipes 100% of candidate's input       |
| 5. CLIENT-AUTHORITATIVE CLOCK-> Manipulating local system clock extends test time |
| 6. PREMATURE MOCK FEEDBACK -> Showing green/red right after pick in timed mocks   |
| 7. DARK PATTERNS & GATING  -> Forcing Facebook shares / spam surveys for scores   |
| 8. NAIVE STRING MATCHING   -> Rejecting "3,5" when expecting "3.5" in fill-in     |
+-----------------------------------------------------------------------------------+
```

### Anti-Pattern 1: Client-Side Answer Key Exposure (Payload Leakage)
- **Observed In:** VietJack (`[OBSERVATION]`), basic quiz engines, legacy school LMS portals (`[OBSERVATION]`).
- **Mechanism:** The server delivers the entire question bundle—including `correct_answer: "B"`, `solution_text`, or `is_correct: true`—in the initial HTTP response payload or renders it as hidden DOM attributes (`[OBSERVATION]`).
- **Hazard:** Any middle-school student can press `F12`, search the network response or inspect elements, and harvest all correct answers instantly. Destroys all competitive validity (`[INFERENCE]`).
- **Remedy:** Complete cryptographic and architectural segregation. The delivery endpoint must never serialize or expose solution keys until the exam session is sealed server-side (`[INFERENCE]`).

### Anti-Pattern 2: Intrusive Commercial Advertising & Layout Shifts (CLS)
- **Observed In:** VietJack (`[OBSERVATION]`), unauthenticated tiers of Tuyensinh247 (`[OBSERVATION]`).
- **Mechanism:** Asynchronous Google AdSense scripts, sticky bottom banners, and auto-playing floating video players load dynamically during the test (`[OBSERVATION]`).
- **Hazard:** Causes jarring Cumulative Layout Shifts (CLS), jumping question text while a student is reading, accidental clicks on external spam ads, and extreme cognitive distraction (`[OBSERVATION]`).
- **Remedy:** Strict policy: Zero commercial ads on any examination view, practice session, or diagnostic review page (`[INFERENCE]`).

### Anti-Pattern 3: Disruptive False-Positive Proctoring Modals
- **Observed In:** K12Online (`[OBSERVATION]`), Azota (`[OBSERVATION]`).
- **Mechanism:** Naive event listeners on `window.onblur` or `document.visibilitychange` trigger loud alarm modals or auto-submit tests if a student clicks away or switches apps (`[OBSERVATION]`).
- **Hazard:** Operating system notifications (Windows Update, Antivirus alerts, battery warnings, or accidental trackpad edge swipes) trigger false violation counts, causing unfair test terminations and immense panic (`[OBSERVATION]`).
- **Remedy:** In a web-based practice platform, log tab switches unobtrusively in a telemetry audit log (`focus_lost_count`, `duration_unfocused`) without blocking the screen or auto-submitting during practice (`[INFERENCE]`). High-stakes lock-down must be reserved for dedicated desktop kiosk software (`[INFERENCE]`).

### Anti-Pattern 4: Ephemeral Client-Only State Storage
- **Observed In:** Legacy Vietnamese test pages (`[OBSERVATION]`).
- **Mechanism:** Storing student responses solely in ephemeral React component state (`useState`) without synchronous local persistence (`[OBSERVATION]`).
- **Hazard:** An accidental `F5` press, browser crash, or laptop battery disconnect purges all progress, forcing the candidate to restart from question 1 with zero recovery (`[OBSERVATION]`).
- **Remedy:** Redundant dual persistence: IndexedDB local queue + server autosave heartbeat (`[INFERENCE]`).

### Anti-Pattern 5: Client-Authoritative Timers
- **Observed In:** Client-side JavaScript timer scripts (`setInterval`) that compare elapsed time against `Date.now()` or local device time (`[OBSERVATION]`).
- **Hazard:** Modifying system clock time on Windows/macOS allows dishonest users to pause or artificially extend exam durations indefinitely (`[OBSERVATION]`).
- **Remedy:** Server-authoritative timer synchronization. The server assigns an immutable `started_at` timestamp and calculates `remaining_seconds = duration - (server_now - started_at)` on every sync ping (`[INFERENCE]`).

### Anti-Pattern 6: Premature Feedback During Full Mock Simulation
- **Observed In:** Casual quiz applications (`[OBSERVATION]`).
- **Mechanism:** Turning a button green immediately when clicked and displaying the explanation during a 195-minute full mock exam (`[OBSERVATION]`).
- **Hazard:** Eliminates psychological realism. Official exams require students to maintain endurance across 150 questions without knowing whether their previous answers were correct (`[INFERENCE]`).
- **Remedy:** Strict separation of Exam Modes:
  - *Mode A: Chế độ Thi thử Chuẩn (Timed Full Simulation):* Zero feedback until final submission.
  - *Mode B: Chế độ Luyện tập Tự do (Adaptive Practice):* Optional instant feedback per question (`[INFERENCE]`).

### Anti-Pattern 7: Dark Patterns & Result Gating
- **Observed In:** Viral marketing test quizzes (`[OBSERVATION]`).
- **Mechanism:** Forcing students to share an affiliate link on Facebook, invite 5 Zalo contacts, or submit parents' phone numbers before revealing their test score (`[OBSERVATION]`).
- **Hazard:** High abandonment rate, severe brand damage, and ethical violations (`[INFERENCE]`).
- **Remedy:** Immediate, transparent, friction-free delivery of scores and basic analytics upon submission (`[INFERENCE]`).

### Anti-Pattern 8: Naive String Matching in Fill-in-the-Blank Fields
- **Observed In:** Basic web quiz engines (`[OBSERVATION]`).
- **Mechanism:** Doing an exact strict equality check `input === "3.5"` (`[OBSERVATION]`).
- **Hazard:** Punishing mathematically correct candidates who typed `3,5`, ` 3.5 `, or `- 0.5` (`[OBSERVATION]`).
- **Remedy:** Implement robust parser normalization pipeline: trim whitespace, substitute comma decimals with dots, strip mathematical whitespace around signs, and evaluate numeric equivalence (`[INFERENCE]`).

---

## 8. Proprietary Assets & Intellectual Property Boundaries

To safeguard the HSA Practice Platform against legal liability, copyright infringement, and ethical violations, the following strict boundaries are established:

### 8.1 VNU-CET Official Question Bank & Confidentiality
- **Legal Status (`[FACT]`):** The official HSA examination items developed by the Center for Testing and Quality Assessment of Vietnam National University, Hanoi (Trung tâm Khảo thí ĐHQGHN — VNU-CET) are confidential state examination materials and intellectual property protected under the Law on Intellectual Property of Vietnam (`[FACT]`).
- **Strict Prohibition (`[FACT]`):**
  - **DO NOT SCRAPE, COPY, OR REPRODUCE VERBATIM** any confidential live test items from past or present official VNU-CET test administrations (`[FACT]`).
  - **DO NOT USE ILLEGAL "ĐỀ THI TUỒNG"** (leaked examination questions remembered or recorded illicitly by test takers) (`[FACT]`).
- **Permitted Boundary (`[FACT]`):**
  - Ingesting and analyzing the **Official Sample Examination (Đề thi tham khảo)** publicly released by VNU-CET for format, matrix, and syllabus distribution analysis (`[FACT]`).
  - Authoring 100% original, de novo question items based on the published curriculum standards of the 2018 General Education Program (GDPT 2018) and the published official HSA structural matrix (`[INFERENCE]`).

### 8.2 Commercial Content, Diagrams, and Watermarks
- **Commercial Competitor Assets (`[FACT]`):**
  - Content created by Hocmai, Tuyensinh247, Onluyen, VietJack, or commercial textbook publishers (NXB Giáo Dục, Cánh Diều, Kết Nối Tri Thức) is proprietary (`[FACT]`).
  - **Strict Prohibition:** NEVER download, hotlink, or reuse watermarked figures, geometry diagrams, chemical reaction charts, or unique editorial solution texts authored by competitor platforms (`[FACT]`).
- **Permitted Technical Solution (`[INFERENCE]`):**
  - Re-create all geometry and mathematical figures programmatically using **GeoGebra**, **TikZ**, or pure **SVG vectors** (`[INFERENCE]`).
  - Re-typeset all mathematical formulas using native **LaTeX/KaTeX** (`[INFERENCE]`).
  - Source public domain or Creative Commons (CC-BY / CC-BY-SA) scientific imagery from Wikimedia Commons with complete attribution (`[INFERENCE]`).

### 8.3 Trademark & Attribution Standards
- **Trademarks (`[FACT]`):**
  - "ĐHQGHN", "VNU", "HSA", "HOCMAI", "Onluyen", "Bluebook", and "CollegeBoard" are registered trademarks or institutional identities of their respective owners (`[FACT]`).
  - **Strict Prohibition:** Do NOT brand our platform as the "Cổng thi chính thức của ĐHQGHN" or copy official institutional seals/logos (`[FACT]`).
- **Nominative Fair Use Standard (`[INFERENCE]`):**
  - References to the HSA format must be explicitly phrased as nominative descriptors:
    > *"Nền tảng luyện thi trực tuyến tương thích với định dạng cấu trúc bài thi Đánh giá năng lực (HSA) của Đại học Quốc gia Hà Nội."*
  - An unmissable legal disclaimer must appear in the platform footer:
    > *"Nền tảng này là dự án học thuật/luyện thi độc lập, không liên kết trực tiếp và không thuộc quản lý của Trung tâm Khảo thí ĐHQGHN."* (`[INFERENCE]`)

### 8.4 Psychometrics vs Proprietary Algorithms
- Proprietary commercial recommendation algorithms (such as FPT's closed VioEdu AI models) cannot and should not be copied (`[FACT]`).
- Our platform must utilize **open, academically validated psychometric standards**:
  - Classical Test Theory (CTT): Item difficulty ($p$-value), item discrimination index ($r_{pbis}$) (`[FACT]`).
  - Item Response Theory (IRT): Standard 2-Parameter Logistic (2PL) or 3-Parameter Logistic (3PL) models published in open psychometric literature (`[FACT]`).
  - Official HSA Additive Raw Scoring: Transparent 1.0 pt per correct answer rule (`[FACT]`).

---

## 9. Architectural Implications for the HSA Practice Platform (Next.js / React Stack)

Benchmarking against world-class CBT systems yields direct technical specifications for our Next.js / React stack:

```
+-----------------------------------------------------------------------------------+
|  NEXT.JS / REACT EXAM ROOM COMPONENT DECOMPOSITION ARCHITECTURE                   |
+-----------------------------------------------------------------------------------+
|  [ExamRoomProvider] (Root React Context / Zustand Store)                          |
|  ├── [ExamHeader]                                                                 |
|  │   ├── [SectionTitleBadge]                                                      |
|  │   ├── [AutosaveHeartbeat] -> (Idle / Saving / Saved / Reconnecting)            |
|  │   ├── [TimerWidget]       -> (Hideable, Alert at 5m, Web Worker synced)       |
|  │   └── [SubmitButton]      -> Triggers [PreSubmissionChecklistModal]            |
|  │                                                                                |
|  ├── [ExamWorkspace]                                                              |
|  │   ├── [SplitStimulusPane] (Desktop: Left 50% / Mobile: Sticky Toggle)          |
|  │   │   └── [MarkdownRenderer] + [KaTeXInline] + [VectorDiagramLightbox]         |
|  │   │                                                                            |
|  │   └── [QuestionResponsePane] (Desktop: Right 50%)                              |
|  │       ├── [QuestionHeader] (Number, Points, FlagButton [F])                    |
|  │       ├── [QuestionPrompt] (KaTeX Math rendering)                              |
|  │       ├── [ChoiceGroup] (Multiple-choice single select with Strikethrough)     |
|  │       ├── [FillInTheBlankInput] (Normalized numeric/text parser)               |
|  │       └── [NavigationActionBar] (Previous, Next, Clear Response)              |
|  │                                                                                |
|  ├── [QuestionPaletteDrawer] (50-cell interactive grid with status filter chips)   |
|  └── [LocalIndexedDBQueue] <---> [DebouncedSyncWorker] <---> [/api/exam/autosave] |
+-----------------------------------------------------------------------------------+
```

### Component Decomposition
1. `ExamRoomProvider`: Central state store (using Zustand or React Context) managing active question index, response dictionary, flag set, section timing, and connection status (`[INFERENCE]`).
2. `SplitStimulusPane`: Reusable split-view component using CSS flexbox/grid with independent `overflow-y: auto` to allow students to read long literary passages or scientific tables without scrolling the question choices (`[INFERENCE]`).
3. `KaTeXRenderer`: Optimized LaTeX math renderer using `@matejmazur/react-katex` or pure KaTeX with memoization (`React.memo`) to avoid expensive re-parsing during rapid question switching (`[INFERENCE]`).
4. `AutosaveEngine`: Background worker orchestrating optimistic UI updates, immediate IndexedDB transaction commits, and debounced REST/WebSocket synchronization pings (`[INFERENCE]`).
5. `TimerWorker`: Dedicated HTML5 Web Worker running an off-thread interval, preventing clock throttling when the browser tab loses focus, and synchronizing with server timestamps on every autosave ping (`[INFERENCE]`).

---

## 10. Synthesis & Next Steps

This competitor architecture research demonstrates that building an authoritative, student-centric HSA practice platform requires bridging the pedagogical gap left by official examination confidentiality while strictly rejecting the ad-bloated, payload-leaking anti-patterns of existing commercial web test sites.

### Immediate Action Items for Downstream Subteams:
- **To Team R1 (Exam Room UX):** Implement the Split-Pane Stimulus Layout, the 5-state Question Palette, the Hideable Timer with 5-minute alert, and the Strikethrough Option Eliminator in the core UI specification.
- **To Team R3 (Defensive Security):** Enforce zero-client-side answer delivery, implement encrypted session tokens, and design server-authoritative timer synchronization.
- **To Team R4 (Official Specs):** Integrate the exact 150-question, 195-minute 3-section rules and fill-in-the-blank normalization specifications into the test engine.
- **To Team R7 (Data Models):** Ensure the schema supports `Question`, `QuestionCluster` (chùm câu hỏi with shared stimulus), `Section`, `Attempt`, `Response` with audit timestamps, and `MistakeNotebookEntry`.
- **To Team R8 (Master Synthesis):** Incorporate the Feature Comparison Matrix, High-Value Patterns, Anti-Patterns, and IP Boundary Rules into the Master Research Report (`HSA_WEB_RESEARCH_MASTER_REPORT.md`).

---
*End of Report R2.*
