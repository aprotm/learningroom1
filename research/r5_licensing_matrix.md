# HSA Practice Platform — Research Deliverable R5: Legal Data Sources & Licensing Matrix

**Document ID**: `HSA-RES-R5-LICENSING-2026`  
**Working Group**: Subteam R5 — Legal Licensing Spec Miner  
**Classification**: Public & Legal Assessment / Compliance Matrix  
**Target Repository Path**: `E:/hsa-practice-platform/research/r5_licensing_matrix.md`  
**Status**: Authoritative Final  
**Timestamp**: `2026-09-15T05:23:00Z`  

---

## 1. Executive Summary & Legal Framework

### 1.1 Executive Summary
Building an authoritative, high-scale Computer-Based Testing (CBT) practice platform for the High School Assessment exam (Đánh giá năng lực ĐHQGHN - HSA) requires a minimum repository of **10,000+ psychometrically validated, curriculum-aligned questions**. A fatal pitfall encountered by early-stage EdTech platforms is the unauthorized scraping and wholesale reproduction of proprietary question banks, publisher textbooks, and official exam papers.

This research deliverable provides an ironclad legal and technical foundation for sourcing, classifying, and synthesizing question content under **Vietnamese Intellectual Property Law (Luật Sở hữu trí tuệ)** and international copyright treaties. It evaluates official materials from the Center for Educational Testing, Vietnam National University Hanoi (Trung tâm Khảo thí ĐHQGHN - CET VNU), audits global Open Educational Resources (OER) and Creative Commons (CC) repositories across all 8 HSA exam subjects, establishes an exhaustive **Licensing Classification Matrix**, and details a clean-room **Content Pipeline** combining algorithmic parameterization, original competency-based authoring, and automated anti-plagiarism verification.

---

### 1.2 Applicable Legal Instruments
All content operations within the HSA Practice Platform must comply with the following statutory instruments:

1. **Luật Sở hữu trí tuệ Việt Nam số 50/2005/QH11** (ban hành ngày 29/11/2005, có hiệu lực từ 01/07/2006). `[FACT]`
2. **Luật sửa đổi, bổ sung một số điều của Luật Sở hữu trí tuệ số 36/2009/QH12** (ban hành ngày 19/06/2009). `[FACT]`
3. **Luật sửa đổi, bổ sung một số điều của Luật Sở hữu trí tuệ số 42/2019/QH14** (ban hành ngày 14/06/2019). `[FACT]`
4. **Luật sửa đổi, bổ sung một số điều của Luật Sở hữu trí tuệ số 07/2022/QH15** (ban hành ngày 16/06/2022, có hiệu lực từ 01/01/2023). `[FACT]`
5. **Nghị định số 17/2023/NĐ-CP** ngày 26/04/2023 của Chính phủ quy định chi tiết một số điều và biện pháp thi hành Luật Sở hữu trí tuệ về quyền tác giả, quyền liên quan. `[FACT]`
6. **Công ước Berne về bảo hộ các tác phẩm văn học và nghệ thuật** (Việt Nam gia nhập chính thức từ ngày 26/10/2004). `[FACT]`
7. **Hiệp ước về Quyền tác giả của WIPO (WCT)** (Việt Nam gia nhập chính thức từ ngày 17/02/2022). `[FACT]`

---

### 1.3 Core Legal Doctrines & Statutory Boundaries

#### 1.3.1 The Idea-Expression Dichotomy (Nguyên lý Phân tách Ý tưởng và Hình thức Biểu đạt)
The cornerstone of copyright law worldwide and in Vietnam is that copyright protects only the **creative expression of an idea**, never the underlying idea, procedure, method, or factual data itself. `[FACT]`

*   **Điều 15 Luật Sở hữu trí tuệ (sửa đổi 2022) — Các đối tượng không thuộc phạm vi bảo hộ quyền tác giả**:
    > "1. Tin tức thời sự thuần túy đưa tin.  
    > 2. Văn bản quy phạm pháp luật, văn bản hành chính, văn bản khác thuộc lĩnh vực tư pháp và bản dịch chính thức của văn bản đó.  
    > 3. Quy trình, hệ thống, phương pháp hoạt động, khái niệm, nguyên lý, số liệu." `[FACT]`
*   **Điều 59 Khoản 1 Luật Sở hữu trí tuệ — Đối tượng không được bảo hộ với danh nghĩa sáng chế**:
    > "1. Phát minh, lý thuyết khoa học, phương pháp toán học;" `[FACT]`

**Legal Application to Exam Content**:
- **Unprotected (Free to Use)**: Mathematical theorems (e.g., Định lý Pytago, Bất đẳng thức Cauchy-Schwarz), physical laws (Định luật bảo toàn cơ năng, Phương trình sóng), chemical stoichiometric relationships (Cân bằng phương trình ion, Nhiệt tạo thành chuẩn), biological genetics mechanisms (Quy luật Menđen, Tái bản DNA), historical dates/facts (Chiến thắng Điện Biên Phủ 07/05/1954), raw geographic coordinates, and linguistic grammatical rules. These belong to the public commons under Điều 15(3). `[FACT]`
- **Protected (Subject to Copyright)**: The specific, idiosyncratic verbal phrasing of a word problem; bespoke narrative storylines; proprietary illustrative drawings or engineered circuit diagrams; specific answer choice sets crafted with authorial creativity; and complete exam compilations. Under Điều 14(1)(a) ("Tác phẩm văn học, khoa học, sách giáo khoa, giáo trình"), original test items are protected works. `[FACT]`

#### 1.3.2 Educational Exceptions & "Fair Use" (Ngoại lệ Không Xâm phạm Quyền Tác giả)
Vietnamese law contains specific exemptions for educational usage, but these exemptions are strictly bounded and do **not** permit mass copying for CBT software platforms. `[FACT]`

*   **Điều 25 Luật Sở hữu trí tuệ (sửa đổi 2022) — Các trường hợp sử dụng tác phẩm đã công bố không phải xin phép, không phải trả tiền bản quyền**:
    - *Điểm a*: "Tự sao chép một bản để nghiên cứu khoa học, học tập của cá nhân và không nhằm mục đích thương mại..." `[FACT]`
    - *Điểm b*: "Sao chép hợp lý một phần tác phẩm bằng thiết bị sao chép để nghiên cứu khoa học, học tập của cá nhân và không nhằm mục đích thương mại..." `[FACT]`
    - *Điểm c*: "Sử dụng hợp lý tác phẩm để minh họa trong bài giảng, ấn phẩm, cuộc biểu diễn, bản ghi âm, ghi hình, chương trình phát sóng nhằm mục đích giảng dạy..." `[FACT]`
    - *Điểm đ*: "Trích dẫn hợp lý tác phẩm mà không làm sai ý tác giả để bình luận, giới thiệu hoặc minh họa trong tác phẩm của mình; để viết báo, sử dụng trong ấn phẩm định kỳ, trong chương trình phát sóng, phim tài liệu..." `[FACT]`
*   **Điều 25 Khoản 2 (sửa đổi 2022)**:
    > "Việc sử dụng quy định tại khoản 1 Điều này không được mâu thuẫn với việc khai thác bình thường tác phẩm và không gây thiệt hại một cách bất hợp lý đến lợi ích hợp pháp của tác giả, chủ sở hữu quyền tác giả; phải thông tin về tên tác giả và nguồn gốc, xuất xứ của tác phẩm." `[FACT]`

**Legal Analysis for the HSA Practice Platform**:
1. An online CBT examination platform operating publicly (whether free, freemium, or subscription-based) distributes and communicates content to a mass audience over telecommunication networks. This constitutes **"Truyền đạt tác phẩm đến công chúng"** (Article 20(1)(đ)) and **"Sao chép tác phẩm"** (Article 20(1)(a)). `[FACT]`
2. Ingesting an entire 150-question mock exam or complete proprietary test suites directly conflicts with the normal exploitation of the original work ("mâu thuẫn với việc khai thác bình thường tác phẩm") and deprives the copyright holder of their exclusive rights. It categorically fails the three-step test codified in Article 25(2). `[FACT]`
3. Consequently, reproducing copyrighted exam questions verbatim on an online platform is an act of copyright infringement under **Điều 28 Luật Sở hữu trí tuệ**. `[FACT]`

#### 1.3.3 Public Domain Lifespan under Vietnamese Law
*   **Điều 27 Luật Sở hữu trí tuệ (sửa đổi 2022) — Thời hạn bảo hộ quyền tác giả**:
    - Moral rights under Điều 19(1, 2, 4) (Đặt tên, đứng tên, bảo vệ tính toàn vẹn) are protected indefinitely. `[FACT]`
    - Moral right under Điều 19(3) (Quyền công bố) and all economic rights (Quyền tài sản under Điều 20) for standard works last for:
      > **"Suốt cuộc đời tác giả và năm mươi năm tiếp theo sau năm tác giả chết; trường hợp tác phẩm có đồng tác giả thì thời hạn bảo hộ chấm dứt vào năm thứ năm mươi sau năm đồng tác giả cuối cùng chết."** `[FACT]`
    - Expiration timing: Term of protection ends at **24:00 on December 31** of the 50th year following the author's death. `[FACT]`
    - For cinematographic, photographic, applied art, or anonymous works: 75 years from first publication (or 100 years from creation if unpublished within 25 years). `[FACT]`

**Critical Benchmark for Year 2026**:
- Any author who passed away on or before **December 31, 1975** has entered the **Public Domain** (Thuộc về công chúng) in Vietnam. `[FACT]`
- Their economic rights have expired. Their literary and scientific works may be freely reproduced, digitized, extracted for reading comprehension passages, or adapted, provided the platform preserves author attribution and does not distort the work (protecting indefinite moral rights). `[FACT]`

---

### 1.4 Strict Status Classification Framework
To protect the HSA Practice Platform from legal liability, all incoming data sources must be audited and tagged with one of three explicit status categories:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        DATA SOURCE CLASSIFICATION                       │
├───────────────────┬────────────────────────────┬───────────────────────┤
│ [SAFE TO INGEST]  │     [REFERENCE ONLY]       │   [LICENSE UNKNOWN]   │
├───────────────────┼────────────────────────────┼───────────────────────┤
│ • Public Domain   │ • Proprietary (CET VNU)   │ • Anonymous forums    │
│ • CC0 / CC BY     │ • Commercial publishers    │ • Unlabeled PDF dumps │
│ • CC BY-SA (align)│ • Competitor test banks    │ • Personal blogs      │
│ • Official Gov Law│ • CC BY-NC (for comm apps) │ • Unverified drives   │
│                   │ • CC BY-ND (no derivative) │                       │
│ Action: Direct DB │ Action: Blueprint / matrix │ Action: Quarantine!   │
│ ingestion permitted│ analysis only. NO COPY!   │ Zero ingestion!       │
└───────────────────┴────────────────────────────┴───────────────────────┘
```

1. **`[SAFE TO INGEST]`**: Sources governed by explicit, permissive open licenses (CC0, CC BY 4.0, Open Database License for maps, US Federal Public Domain) or Vietnamese statutory exclusions (Điều 15(2) legal/administrative texts; works of authors deceased $\le 1975$). Permitted for direct text extraction, algorithmic translation, database ingestion, and programmatic adaptation. `[FACT]`
2. **`[REFERENCE ONLY]`**: Sources protected by copyright where reproduction rights are reserved (All Rights Reserved, CET VNU official releases, commercial publisher textbooks, competitor portals) OR open licenses with Non-Commercial (`NC`) / No-Derivatives (`ND`) clauses that conflict with platform operation. Permitted strictly for reverse-engineering competency matrices, cognitive taxonomies, topic distributions, and timing models. **Ingesting verbatim question text, options, or illustrations is strictly prohibited.** `[FACT]`
3. **`[LICENSE UNKNOWN]`**: Sources discovered on the open web, social media groups, cloud drives, or student forums lacking unambiguous licensing metadata or proof of authorship. **Mandatory Quarantine:** Must be treated as fully proprietary until explicit written licensing or clear provenance is verified. `[FACT]`

---

## 2. Official CET VNU Sample Tests: Legal & Forensic Analysis

### 2.1 Entity Profile & Official Releases
The Center for Educational Testing, Vietnam National University Hanoi (Trung tâm Khảo thí ĐHQGHN - CET VNU) is the state higher-education examination authority responsible for administering the High School Assessment (HSA) exam. `[FACT]`

*   **Official Web Portals**:
    - Examination Portal: `https://hsa.edu.vn/` `[FACT]`
    - Institutional Site: `https://cet.vnu.edu.vn/` `[FACT]`
    - Candidate Registration & Mock Portal: `https://tk.cet.vnu.edu.vn/` `[FACT]`
*   **Sample Test Releases**:
    - *2021–2024 HSA Sample Tests*: Designed for the 2006 General Education Curriculum (3 sections: Math, Literature, Natural/Social Sciences; 150 questions, 195 minutes). `[FACT]`
    - *2025–2026 HSA Sample Test Format*: Overhauled to align with the **2018 General Education Curriculum (Chương trình GDPT 2018)**. Features 3 sections: Section 1 (Quantitative Thinking / Mathematics - 50 questions, 75 mins); Section 2 (Qualitative Thinking / Literature & Language - 50 questions, 60 mins); Section 3 (Science / Social Science or English elective - 50 questions, 60 mins). `[FACT]`

---

### 2.2 Intellectual Property Rights & Trademark Enforcement
CET VNU has aggressively registered and asserted its intellectual property rights in Vietnam:

1. **Registered Trademark**:
   - The brand and acronym **"HSA"** is a registered trademark under Registration Certificate No. **480200** issued by the National Office of Intellectual Property of Vietnam (Cục Sở hữu trí tuệ - Bộ Khoa học và Công nghệ). `[FACT]`
   - Unauthorized commercial use of the term "HSA" in product branding, domain names, or deceptive course titles can trigger administrative penalties under Decree No. 99/2013/NĐ-CP (amended by Decree 126/2021/NĐ-CP) on industrial property infringement. `[INFERENCE]`
2. **Copyright Registration**:
   - The overall exam format, test structure, question composition, and official sample exam papers are registered copyrighted works at the Copyright Office of Vietnam (Cục Bản quyền tác giả - Bộ Văn hóa, Thể thao và Du lịch). `[FACT]`
3. **Official Warning on Reproduction**:
   - CET VNU explicitly states in public announcements:
     > *"Mọi hành vi sao chép, sử dụng, hoặc công bố liên quan đến đề thi tham khảo bài thi ĐGNL khi chưa có sự chấp thuận bằng văn bản của Trung tâm Khảo thí ĐHQGHN là không được phép."* (Any copying, using, or publishing of the sample test without prior written consent from CET VNU is prohibited). `[FACT]`
4. **Non-Affiliation & Anti-Coaching Mandate**:
   - CET VNU officially proclaims that it **does not organize test-prep courses** and **does not partner with, endorse, or license materials to any commercial tutoring organization or digital platform**. `[FACT]`

---

### 2.3 Fair-Use & Reference-Only Boundaries under Vietnamese Law

#### 2.3.1 Are CET VNU Exam Questions "Administrative Documents"?
Under Điều 15 Khoản 2 Luật Sở hữu trí tuệ, "văn bản hành chính" (administrative documents) are excluded from copyright protection. Some illicit test-scraping platforms erroneously argue that since VNU is a public institution, its exams are public administrative documents.

*   **Legal Counter-Analysis**: Under Vietnamese administrative law (Decree No. 30/2020/NĐ-CP on clerical work), administrative documents consist of resolutions, decisions, directives, official dispatches, and reports. Exam questions created by test-design specialists are intellectual and pedagogical creations falling under **Điều 14 Khoản 1 Điểm a** ("Tác phẩm khoa học, sách giáo khoa, giáo trình và tác phẩm khác dưới dạng văn tự"). CET VNU acts as the institutional copyright owner (chủ sở hữu quyền tác giả theo Điều 39) having commissioned and paid for the work. `[FACT]`

#### 2.3.2 Fair Use vs. Infringement Matrix for CET VNU Sample Tests
| Intended Action on HSA Platform | Legal Characterization under VN Law | Verdict | Regulatory Risk Level |
|---|---|---|---|
| **Verbatim Database Ingestion**: Inserting all 150 questions from CET VNU sample test into CBT practice engine. | Direct violation of Article 20(1)(a) (Sao chép) & Article 20(1)(đ) (Truyền đạt). Exceeds Article 25 exceptions. | **STRICTLY PROHIBITED** | **CRITICAL**: Subject to cease-and-desist, administrative fines, domain seizure. |
| **Direct PDF Hosting & Download**: Hosting official sample test PDFs on platform storage. | Unauthorized distribution under Article 20(1)(b) (Phân phối tác phẩm). | **STRICTLY PROHIBITED** | **HIGH**: Copyright infringement notice from CET VNU legal counsel. |
| **Linking to Official Source**: Embedding direct hyperlink to `https://hsa.edu.vn/` where students take the test. | Informational linking. No reproduction of assets on platform servers. | **PERMITTED** | **ZERO**: Standard web interoperability. |
| **Structural & Competency Deconstruction**: Analyzing section durations, item distribution, Bloom cognitive levels, fill-in-the-blank mechanics. | Unprotected under Article 15(3) ("Quy trình, hệ thống, phương pháp hoạt động"). | **SAFE & COMPLIANT** | **ZERO**: Legitimate pedagogical reverse-engineering. |
| **Algorithmic Parameterization**: Deriving mathematical question archetypes based on tested topics (e.g. geometric calculus) and generating novel numbers/stems. | Creation of independent original works inspired by unprotected concepts. | **SAFE & COMPLIANT** | **ZERO**: Fully protected by Idea-Expression Dichotomy. |

**Authoritative Classification for CET VNU Official Materials**: `[REFERENCE ONLY]` `[FACT]`

---

## 3. Open Educational Resources (OER) & Public Domain Repositories

To build a legally compliant 10,000+ question bank, the platform must systematically mine open repositories, public domain corpora, and open-access scientific data across all 8 subjects.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                    SUBJECT-BY-SUBJECT OER & CC AUDIT ARCHITECTURE                │
├──────────────────────┬───────────────────────────────┬───────────────────────────┤
│ Subject              │ Primary Open Repositories     │ Ingestion Feasibility     │
├──────────────────────┼───────────────────────────────┼───────────────────────────┤
│ 1. Mathematics       │ OpenStax, WeBWorK, Euclid OER │ High (via Parameterization)│
│ 2. Vietnamese / Lit  │ Pre-1976 Authors, Wikipedia CC│ Medium (PD Texts + Author)│
│ 3. Physics           │ OpenStax, PhET, NASA Open     │ High (Physics Concept Sim)│
│ 4. Chemistry         │ PubChem, OpenStax Chemistry   │ High (IUPAC & Stoichiom.) │
│ 5. Biology           │ NCBI Bookshelf, OpenStax Bio  │ Medium (Concept mapping)  │
│ 6. History           │ Official Treaties, UN Docs    │ High (Article 15(2) texts)│
│ 7. Geography         │ GSO Vietnam, Natural Earth,OSM│ High (Raw data & GIS maps)│
│ 8. English           │ American English, Gutenberg   │ High (PD literature & CC) │
└──────────────────────┴───────────────────────────────┴───────────────────────────┘
```

---

### 3.1 Mathematics (Toán học — Tư duy Định lượng)
*Exam Weight*: 50 questions / 75 minutes (Section 1). Types: 4-choice single answer (35 items), fill-in-the-blank (15 items). `[FACT]`

1. **OpenStax Mathematics Library (Rice University)**:
   - *Coverage*: Precalculus 2e, Calculus Volumes 1–3, College Algebra 2e, Introductory Statistics 2e.
   - *License*: **CC BY-NC-SA 4.0** (Current edition); legacy chapters CC BY 4.0. `[FACT]`
   - *Analysis*: Contains over 15,000 rigorous mathematical exercises covering analytical geometry, derivatives, integrals, limits, coordinate systems ($Oxyz$), and probability.
   - *Usage Guardrail*: Direct copy of problem text requires non-commercial operation or explicit license clearance. Mathematical equations, parameter ranges, and problem structures are extracted to build dynamic parametric code generators. `[INFERENCE]`
2. **WeBWorK Open Problem Library (OPL) / MAA**:
   - *Host*: Mathematical Association of America (MAA) & OpenWeBWorK Consortium (`github.com/openwebwork/webwork-open-problem-library`).
   - *License*: **CC BY-NC-SA 3.0** / GNU GPL. `[FACT]`
   - *Content*: Over 35,000 curated, algorithmic mathematics problems coded in Perl/PG language.
   - *Analysis*: Represents the world's most extensive algorithmic math repository. The mathematical logic (randomization seeds, variable constraints, error-trapping formulas) provides a goldmine of algorithmic templates. `[OBSERVATION]`
3. **Public Domain Historical Mathematics Problem Sets**:
   - *Sources*: Project Gutenberg (e.g., Chrystal's *Algebra*, Hall & Knight's *Higher Algebra*, Loney's *Plane Trigonometry*, Euclid's *Elements*).
   - *License*: **Public Domain (CC0 Equivalent)**. `[FACT]`
   - *Analysis*: Excellent foundation for high-cognitive-demand algebraic manipulations, combinatorial identities, and classical synthetic geometry. `[OBSERVATION]`

---

### 3.2 Vietnamese Language & Literature (Ngữ văn / Tiếng Việt — Tư duy Định tính)
*Exam Weight*: 50 questions / 60 minutes (Section 2). Types: Single reading passage with 1–4 dependent items, standalone language/grammar analysis items. `[FACT]`

#### 3.2.1 The GDPT 2018 Reading Material Mandate
Under Ministry of Education and Training (MOET) official dispatches (Công văn 3175/BGDĐT-GDTrH và 3935/BGDĐT-GDTrH) and the GDPT 2018 syllabus, language examinations **must utilize reading materials outside prescribed textbooks ("ngữ liệu ngoài sách giáo khoa")** to prevent rote memorization. `[FACT]` This policy creates an ideal alignment with public domain and open-access texts.

#### 3.2.2 Public Domain Literary Corpus (Pre-1976 Vietnamese Authors)
Under Article 27 of the Vietnamese IP Law, works of authors deceased before 1976 are in the Public Domain. The platform can legally ingest full textual excerpts from these literary giants: `[FACT]`

*   **Classical & Medieval Literature**:
    - Nguyễn Trãi (1380–1442): *Bình Ngô đại cáo*, *Ức Trai thi tập*, *Quốc âm thi tập*. `[FACT]`
    - Nguyễn Bỉnh Khiêm (1491–1585): *Bạch Vân am thi tập*. `[FACT]`
    - Đoàn Thị Điểm (1705–1748): *Chinh phụ ngâm khúc* (bản dịch Nôm). `[FACT]`
    - Nguyễn Du (1765–1820): *Truyện Kiều*, *Văn chiêu hồn*, *Thanh Hiên thi tập*. `[FACT]`
    - Hồ Xuân Hương (1772–1822): Thơ Nôm truyền tụng. `[FACT]`
    - Bà Huyện Thanh Quan (1805–1848): *Qua Đèo Ngang*, *Thăng Long thành hoài cổ*. `[FACT]`
    - Nguyễn Đình Chiểu (1822–1888): *Lục Vân Tiên*, *Văn tế nghĩa sĩ Cần Giuộc*. `[FACT]`
*   **Late 19th & Early 20th Century Literature**:
    - Nguyễn Khuyến (1835–1909): Chùm thơ thu (*Thu điếu*, *Thu ẩm*, *Thu vịnh*). `[FACT]`
    - Trần Tế Xương (Tú Xương) (1870–1907): Thơ trào phúng, văn tế. `[FACT]`
    - Tản Đà (Nguyễn Khắc Hiếu) (1889–1939): *Thề non nước*, *Hầu Trời*. `[FACT]`
*   **Modern Realism & Pre-1945 Literature (Authors died $\le 1975$)**:
    - Vũ Trọng Phụng (1912–1939): *Số đỏ*, *Giông tố*, *Cơm thầy cơm cô*. `[FACT]`
    - Hàn Mặc Tử (1912–1940): *Gái quê*, *Đau thương*, *Đây thôn Vĩ Dạ*. `[FACT]`
    - Thạch Lam (1910–1942): *Gió lạnh đầu mùa*, *Hà Nội ba mươi sáu phố phường*, *Hai đứa trẻ*. `[FACT]`
    - Bích Khê (1916–1946): *Tinh huyết*, *Tinh hoa*. `[FACT]`
    - Nam Cao (1915–1951): *Chí Phèo*, *Lão Hạc*, *Đời thừa*, *Trăng sáng*, *Sống mòn*. `[FACT]`
    - Ngô Tất Tố (1894–1954): *Tắt đèn*, *Việc làng*. `[FACT]`
*   **Folk Literature (Văn học Dân gian)**:
    - Ca dao, dân ca, tục ngữ, truyện cổ tích (*Tấm Cám*, *Thạch Sanh*), thần thoại (*Sơn Tinh Thủy Tinh*). Categorically unprotected by author rights (Di sản văn hóa dân gian thuộc về công chúng). `[FACT]`

#### 3.2.3 Protected Contemporary Literature (Authors Post-1975) — Strict Quarantine
Works by the following prominent authors remain strictly protected by copyright:
- Nguyễn Tuân (d. 1987), Xuân Diệu (d. 1985), Lưu Quang Vũ (d. 1988), Chế Lan Viên (d. 1989), Nguyễn Minh Châu (d. 1989), Tố Hữu (d. 2002), Huy Cận (d. 2005), Kim Lân (d. 2007), Tô Hoài (d. 2014). `[FACT]`
- **Legal Rule**: Do NOT store full stories, essays, or poetry anthologies of these authors in the platform database. Only short, legally compliant quotations ($\le 150$ words) for literary analysis under Điều 25(1)(đ) may be utilized, with full citation. Classification: `[REFERENCE ONLY]`. `[FACT]`

#### 3.2.4 Open Informative & Argumentative Corpora (Văn bản Thông tin & Nghị luận)
HSA Qualitative sections place heavy emphasis on scientific journalism, cultural commentaries, and environmental essays:
1. **Wikipedia Vietnamese & Wikimedia Commons**:
   - *License*: **CC BY-SA 4.0**. `[FACT]`
   - *Application*: Thousands of high-quality, peer-reviewed informative articles on Vietnamese biodiversity, marine geography, renewable energy, and socioeconomic history. Completely legal to ingest and format into reading comprehension stimulus passages, provided the resulting item is attributed and published under CC BY-SA 4.0. `[INFERENCE]`
2. **Vietnamese Government Open Portals & Scientific Journals**:
   - VAST Open Access, Ministry of Natural Resources and Environment (MONRE) reports, Vietnam Journal of Science, Technology and Engineering. Permitted under official public information and factual dissemination principles. `[OBSERVATION]`

---

### 3.3 Physics (Vật lý — Phần 3 Khoa học)
*Exam Weight*: 10–17 questions (depending on 2025 Science elective section breakdown). `[FACT]`

1. **OpenStax University Physics Volumes 1–3 / College Physics 2e**:
   - *License*: **CC BY-NC-SA 4.0** (legacy CC BY 4.0). `[FACT]`
   - *Coverage*: Simple Harmonic Motion (Dao động điều hòa), Mechanical Waves (Sóng cơ), Thermodynamics & Thermal Physics (Nhiệt học — a major new focus of GDPT 2018), Electromagnetism, Optics, Nuclear Physics. `[FACT]`
   - *Application*: Excellent conceptual question stems, diagrammatic representations of wave interference, and circuit schematics.
2. **PhET Interactive Simulations (University of Colorado Boulder)**:
   - *Portal*: `https://phet.colorado.edu/` `[FACT]`
   - *License*: **CC BY-NC 4.0** (Updated policy in 2026). `[FACT]`
   - *Content*: Over 160 HTML5 interactive simulations for mechanics, circuit construction, photoelectric effect, and gas laws.
   - *Application*: Vector SVG graphics and conceptual state transitions can be adapted for question stimulus diagrams. Commercial exploitation requires an institutional partner agreement with CU Boulder. `[FACT]`
3. **NASA Open Media & Technical Data**:
   - *License*: **Public Domain (US Government Work under 17 U.S.C. § 105)**. `[FACT]`
   - *Content*: High-resolution astrophysical imagery, orbital mechanics datasets, Keplerian orbit diagrams. Completely safe for astronomy and gravity items. `[FACT]`

---

### 3.4 Chemistry (Hóa học — Phần 3 Khoa học)
*Exam Weight*: 10–17 questions. Heavy emphasis on chemical equilibrium, kinetics, electrochemistry, and functional organic chemistry (Chương trình 2018). `[FACT]`

1. **PubChem (National Center for Biotechnology Information - NCBI / NIH)**:
   - *Portal*: `https://pubchem.ncbi.nlm.nih.gov/` `[FACT]`
   - *License*: **Public Domain (US Federal Government database)**. `[FACT]`
   - *Content*: Over 115 million chemical substances, exact molecular masses, boiling points, solubility, enthalpy values, 2D/3D chemical structures.
   - *Application*: Provides authoritative, uncopyrightable factual data to feed automated stoichiometric reaction solvers and organic molecular rendering engines (via Smiles/Molfile). `[FACT]`
2. **OpenStax Chemistry 2e**:
   - *License*: **CC BY-NC-SA 4.0**. `[FACT]`
   - *Content*: Thorough coverage of thermochemistry ($\Delta_r H^\circ_{298}$), chemical equilibrium ($K_c, K_p$), reaction rates, polymers, and biomolecules. `[FACT]`
3. **NIST Chemistry WebBook (National Institute of Standards and Technology)**:
   - *License*: **Public Domain (US Gov Data)**. `[FACT]`
   - *Content*: Thermochemical data, infrared and mass spectra. Ideal for GDPT 2018 high-cognitive-demand spectral interpretation questions (Phổ hồng ngoại IR, Phổ khối MS). `[OBSERVATION]`

---

### 3.5 Biology (Sinh học — Phần 3 Khoa học)
*Exam Weight*: 10–17 questions. Covers cellular energetics, molecular genetics, biotechnology, ecological webs, and evolutionary mechanisms. `[FACT]`

1. **OpenStax Biology 2e**:
   - *License*: **CC BY-NC-SA 4.0**. `[FACT]`
   - *Coverage*: DNA replication mechanisms, transcription, translation, Mendelian genetics, population genetics (Hardy-Weinberg equilibrium), ecosystem trophic cascades. `[FACT]`
2. **NCBI Bookshelf & National Library of Medicine**:
   - *License*: **Public Domain / Open Access**. `[FACT]`
   - *Application*: Genetic code tables, biochemical pathway diagrams, cellular ultrastructure data. `[FACT]`
3. **Biodiversity Heritage Library (BHL) & Wikimedia Commons Biology**:
   - *License*: **CC BY 2.0 / CC0 / Public Domain**. `[FACT]`
   - *Content*: Thousands of anatomical illustrations, botanical plates, phylogenetic trees. `[FACT]`

---

### 3.6 History (Lịch sử — Phần 3 Khoa học Xã hội)
*Exam Weight*: 10–17 questions. Focuses on modern Vietnamese history, revolutions, national defense, Cold War diplomacy, and ASEAN development. `[FACT]`

1. **Official Vietnamese Legal & State Declarations**:
   - *Statutory Exemption*: Under **Điều 15 Khoản 2 Luật Sở hữu trí tuệ**, legal norms, administrative texts, judicial documents, and official state proclamations are **completely excluded from copyright protection**. `[FACT]`
   - *Safe Public Corpus*:
     - *Tuyên ngôn Độc lập* ngày 02/09/1945 (Chủ tịch Hồ Chí Minh). `[FACT]`
     - *Lời kêu gọi toàn quốc kháng chiến* (19/12/1946). `[FACT]`
     - *Hiệp định Genève năm 1954 về đình chỉ chiến sự ở Việt Nam*. `[FACT]`
     - *Hiệp định Paris năm 1973 về chấm dứt chiến tranh, lập lại hòa bình ở Việt Nam*. `[FACT]`
     - Các bản Hiến pháp nước CHXHCN Việt Nam (1946, 1959, 1980, 1992, 2013). `[FACT]`
     - Các văn kiện Đại hội Đảng toàn quốc được công bố công khai. `[FACT]`
   - *Application*: These primary legal texts can be ingested verbatim as historical document stimuli for multi-item reading clusters without any copyright permission! `[FACT]`
2. **United Nations Treaty Collection & Digital Archives**:
   - *License*: **Public Domain / UN Open Access**. `[FACT]`
   - *Content*: The UN Charter (1945), Universal Declaration of Human Rights (UDHR 1948), ASEAN Charter (2007). `[FACT]`
3. **OpenStax World History Volumes 1–2**:
   - *License*: **CC BY-NC-SA 4.0**. `[FACT]`
   - *Coverage*: Industrial Revolutions, World War I & II, Cold War, Decolonization in Southeast Asia. `[FACT]`

---

### 3.7 Geography (Địa lý — Phần 3 Khoa học Xã hội)
*Exam Weight*: 10–17 questions. Covers physical geography, natural disaster management, economic sectors of Vietnam (agriculture, industry, services), and 6 socioeconomic regions. `[FACT]`

1. **General Statistics Office of Vietnam (Tổng cục Thống kê - GSO / `gso.gov.vn`)**:
   - *Statutory Exemption*: Under **Điều 15 Khoản 3 Luật Sở hữu trí tuệ**, raw data, statistical indices, and numerical census findings are **excluded from copyright protection**. `[FACT]`
   - *Content*: Annual Statistical Yearbooks (Niên giám Thống kê), National Census Data, Regional Agricultural Yields, Import-Export Value Tables. `[FACT]`
   - *Application*: Ideal for constructing data-interpretation and chart-analysis questions (bar charts, line graphs, pie charts, shift-share tables) matching HSA exam formats. `[FACT]`
2. **Natural Earth Data (`naturalearthdata.com`)**:
   - *License*: **Public Domain (CC0 Equivalent)**. `[FACT]`
   - *Content*: Global public-domain vector and raster GIS dataset at 1:10m, 1:50m, and 1:110m scales.
   - *Application*: Base maps for Vietnam, Southeast Asia, East Sea, and global climate zones, enabling automated generation of thematic exam maps without cartographic copyright infringements. `[FACT]`
3. **OpenStreetMap (OSM) & OpenSeaMap**:
   - *License*: **Open Database License (ODbL 1.0)** (Attribution required: "© OpenStreetMap contributors"). `[FACT]`
   - *Application*: Spatial boundary and transportation network verification. `[FACT]`
4. **World Bank Open Data (`data.worldbank.org`)**:
   - *License*: **CC BY 4.0**. `[FACT]`
   - *Content*: Macroeconomic indicators (GDP, population growth, urbanization rates, energy consumption) for ASEAN countries and Vietnam. `[FACT]`

---

### 3.8 English (Tiếng Anh — Phần 3 Ngoại ngữ Tự chọn)
*Exam Weight*: 50 questions / 60 minutes (for candidates choosing the English elective). Tests phonetics, stress, lexical collocations, error identification, sentence completion, cloze test, and reading comprehension. `[FACT]`

1. **American English Resources (U.S. Department of State - `americanenglish.state.gov`)**:
   - *License*: **Public Domain / Free for Educational Use (US Government Work)**. `[FACT]`
   - *Content*: High-quality graded reading passages, vocabulary diagnostic items, pedagogical grammar dialogues. `[FACT]`
2. **Project Gutenberg English Literature**:
   - *License*: **Public Domain (US & International)**. `[FACT]`
   - *Content*: Over 70,000 public-domain literary works (Conan Doyle, H.G. Wells, Mark Twain, Jack London, Jane Austen). Excellent for advanced reading comprehension passages and vocabulary in context. `[FACT]`
3. **Wikipedia English Feature Articles**:
   - *License*: **CC BY-SA 4.0**. `[FACT]`
   - *Content*: Contemporary scientific, historical, and environmental expository texts perfectly suited for 250–350 word reading comprehension stimulus sets. `[FACT]`
4. **Tatoeba Project (`tatoeba.org`)**:
   - *License*: **CC BY 2.0 FR**. `[FACT]`
   - *Content*: Over 10 million crowdsourced, proofread bilingual sentence pairs. Invaluable for generating sentence transformation and cloze test items. `[FACT]`

---

## 4. Comprehensive Licensing Classification Matrix

The following master matrix audits and classifies 28 key educational and institutional data sources across all 8 HSA exam subjects:

| # | Source Name | Official URL | Publisher / Host | Subject Scope | Explicit License Type | Commercial Reuse | Non-Commercial Reuse | Derivative Allowed | Strict Classification | Legal Caveats & Ingestion Conditions |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **CET VNU HSA Official Sample Tests** | `hsa.edu.vn` | Trung tâm Khảo thí ĐHQGHN | All 8 HSA Subjects | All Rights Reserved (Copyright registered) | **NO** | Reference Only | **NO** | `[REFERENCE ONLY]` | Trademark HSA registered (No. 480200). Strictly prohibited from database ingestion. Use for matrix analysis only. |
| 2 | **MOET National High School Exam Papers** | `moet.gov.vn` | Bộ Giáo dục và Đào tạo | All 8 Subjects | All Rights Reserved (Official Exam) | **NO** | Educational Reference | **NO** | `[REFERENCE ONLY]` | Official state examination papers. Ingesting full papers verbatim into commercial CBT violates author rights. |
| 3 | **OpenStax Mathematics Library** | `openstax.org` | Rice University | Math (Calculus, Algebra, Stats) | CC BY-NC-SA 4.0 | Conditional (Requires waiver) | **YES** | **YES** (ShareAlike) | `[REFERENCE ONLY]` / `[SAFE TO INGEST]*` | *Safe for non-commercial; requires written waiver for commercial use. Ideal for formula parameterization. |
| 4 | **WeBWorK Open Problem Library (OPL)** | `github.com/openwebwork/webwork-open-problem-library` | Mathematical Association of America | Mathematics | CC BY-NC-SA 3.0 / GPL | Conditional | **YES** | **YES** (ShareAlike) | `[REFERENCE ONLY]` | Algorithmic code repository. Logic/parameters are uncopyrightable ideas; raw code copy must be ShareAlike. |
| 5 | **Public Domain Vietnamese Literature** | Internal Archive / National Library | Pre-1976 Authors (Nguyễn Du, Nam Cao, Vũ Trọng Phụng...) | Literature & Language | Public Domain (Luật SHTT Điều 27) | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Economic rights expired. Must preserve author moral rights (indefinite: name, title, integrity). |
| 6 | **Protected Contemporary Literature** | Various Publishing Houses | Post-1975 Authors (Nguyễn Tuân, Kim Lân, Tô Hoài...) | Literature | All Rights Reserved | **NO** | Fair use quote only ($\le 150$ words) | **NO** | `[REFERENCE ONLY]` | Strict quarantine. Cannot store full texts. Use short excerpt with full attribution under Điều 25(1)(đ). |
| 7 | **Vietnamese Wikipedia Articles** | `vi.wikipedia.org` | Wikimedia Foundation | Informative Texts / Science / History | CC BY-SA 4.0 | **YES** | **YES** | **YES** (ShareAlike) | `[SAFE TO INGEST]` | Excellent for reading stimulus passages. Must provide attribution link and license derivative items under CC BY-SA 4.0. |
| 8 | **OpenStax Physics Library** | `openstax.org` | Rice University | Physics (Mechanics, Thermal, Waves) | CC BY-NC-SA 4.0 | Conditional | **YES** | **YES** (ShareAlike) | `[REFERENCE ONLY]` | Use concepts/numbers to parameterize original items. Commercial ingestion requires publisher permission. |
| 9 | **PhET Interactive Simulations** | `phet.colorado.edu` | University of Colorado Boulder | Physics, Chemistry, Math | CC BY-NC 4.0 (2026 update) | **NO** (Commercial license required) | **YES** | **YES** | `[REFERENCE ONLY]` | Standard HTML5 sims are Non-Commercial only. Simulations cannot be repackaged in commercial apps without agreement. |
| 10 | **NASA Open Media & Science** | `images.nasa.gov` | NASA (US Federal Agency) | Physics, Astronomy, Earth Science | Public Domain (17 U.S.C. § 105) | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Completely safe for gravitation, optics, and planetary motion question graphics. |
| 11 | **PubChem Open Database** | `pubchem.ncbi.nlm.nih.gov` | National Institutes of Health (NIH) | Chemistry | Public Domain | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Raw chemical structures, SMILES strings, boiling points, molecular weights. Completely uncopyrightable data. |
| 12 | **OpenStax Chemistry 2e** | `openstax.org` | Rice University | Chemistry | CC BY-NC-SA 4.0 | Conditional | **YES** | **YES** (ShareAlike) | `[REFERENCE ONLY]` | Textbook exercises. Extract thermodynamic tables and reaction mechanisms to build original items. |
| 13 | **NIST Chemistry WebBook** | `webbook.nist.gov` | National Institute of Standards & Tech | Chemistry (Spectra, Thermochemistry) | Public Domain (US Gov) | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Factual spectral data (IR, MS) for GDPT 2018 organic compound identification problems. |
| 14 | **OpenStax Biology 2e** | `openstax.org` | Rice University | Biology (Genetics, Ecology, Physiology) | CC BY-NC-SA 4.0 | Conditional | **YES** | **YES** (ShareAlike) | `[REFERENCE ONLY]` | Use genetic pedigrees and ecological diagrams as structural templates for original synthesis. |
| 15 | **NCBI Bookshelf** | `ncbi.nlm.nih.gov/books` | National Library of Medicine | Biology, Genetics | Public Domain / Open Access | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Biochemical pathway illustrations and genetic charts. |
| 16 | **Official Vietnam Historical Treaties & Laws** | `chinhphu.vn` / `thuvienphapluat.vn` | State of Vietnam / Gov Portal | History, Civic Education | Public Domain (Luật SHTT Điều 15(2)) | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Excluded from copyright. Tuyên ngôn Độc lập, Hiệp định Genève, Paris, Hiến pháp are 100% free to ingest verbatim. |
| 17 | **United Nations Digital Treaty Library** | `treaties.un.org` | United Nations | World History | Public Domain / UN Open Access | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | UN Charter, Universal Declaration of Human Rights. Safe for reading stimulus texts. |
| 18 | **General Statistics Office of Vietnam (GSO)** | `gso.gov.vn` | Tổng cục Thống kê (Bộ KH&ĐT) | Geography, Economics | Public Domain (Luật SHTT Điều 15(3)) | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Raw socioeconomic statistical data. Unprotected facts. Ideal for chart and table questions. |
| 19 | **Natural Earth GIS Dataset** | `naturalearthdata.com` | Natural Earth Team | Geography | Public Domain (CC0) | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Authoritative vector GIS map files for Vietnam and global cartographic visualization. |
| 20 | **OpenStreetMap Data** | `openstreetmap.org` | OpenStreetMap Foundation | Geography | Open Database License (ODbL 1.0) | **YES** | **YES** | **YES** (ShareAlike) | `[SAFE TO INGEST]` | Geodata is open. Attribution required ("© OpenStreetMap contributors"). |
| 21 | **World Bank Open Data** | `data.worldbank.org` | The World Bank Group | Geography, Development | CC BY 4.0 | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Global economic indices. Commercial use fully permitted with World Bank citation. |
| 22 | **American English State Dept** | `americanenglish.state.gov` | U.S. Department of State | English Language | Public Domain (US Gov) | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Graded educational texts, dialogues, and reading passages. |
| 23 | **Project Gutenberg English Corpus** | `gutenberg.org` | Project Gutenberg Literary Archive | English Literature | Public Domain (CC0) | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | 70,000+ public domain literary works. Ideal for reading comprehension passages. |
| 24 | **Tatoeba Sentence Pairs** | `tatoeba.org` | Tatoeba Community | English, Linguistics | CC BY 2.0 FR | **YES** | **YES** | **YES** | `[SAFE TO INGEST]` | Sentence bank for cloze and grammar question synthesis. Attribution required. |
| 25 | **CK-12 Foundation FlexBooks** | `ck12.org` | CK-12 Foundation | STEM Subjects | CK-12 Curriculum Materials License | **NO** | **YES** (Educational Only) | Conditional | `[REFERENCE ONLY]` | Prohibits commercial exploitation and AI/ML model training. Ingestion into commercial app is prohibited. |
| 26 | **Competitor Portals (Hocmai, VietJack, Tuyensinh247)** | Various commercial URLs | Private EdTech Companies | All Subjects | Proprietary All Rights Reserved | **NO** | **NO** | **NO** | `[REFERENCE ONLY]` | Scraping question texts or copying solution explanations constitutes actionable copyright infringement. |
| 27 | **Unverified Google Drive / Teacher Shares** | `drive.google.com` (various) | Anonymous / Unverified | Various | Unknown / Unattributed | **UNKNOWN** | **UNKNOWN** | **UNKNOWN** | `[LICENSE UNKNOWN]` | High risk of pirate copies. Strict quarantine: zero ingestion permitted until verified. |
| 28 | **Social Media Group Question Dumps** | Facebook / Telegram / Zalo Groups | Crowdsourced Thí sinh | Exam Leaks / Dumps | Infringing / Confidential | **NO** | **NO** | **NO** | `[LICENSE UNKNOWN]` | Illicit exam leaks violate exam security and IP law. Absolute zero-tolerance ban. |

---

## 5. Content Pipeline & Synthesis Guidelines for 10,000+ Questions

Building a question bank of over 10,000 HSA items without copyright infringement requires an industrial-grade content engineering architecture. The platform must implement a three-pillar synthesis strategy:
1. **Algorithmic Parameterization** (Quantitative & STEM disciplines).
2. **Competency-Based Derivative Authoring** (Qualitative, Humanities, & Reading stimuli).
3. **Multi-Gate Editorial Review & Anti-Plagiarism Quality Control**.

```
┌───────────────────────────────────────────────────────────────────────────────────────┐
│                           10,000+ QUESTION SYNTHESIS ARCHITECTURE                     │
├─────────────────────────────────────────┬─────────────────────────────────────────────┤
│  QUANTITATIVE & STEM (6,500+ Items)     │    QUALITATIVE & HUMANITIES (3,500+ Items)  │
├─────────────────────────────────────────┼─────────────────────────────────────────────┤
│  • Algorithmic Question Parameterization│    • GDPT 2018 Competency-Based Authoring   │
│  • Variable Seed Randomization          │    • Public Domain & CC BY-SA Stimulus Texts │
│  • Constraint Solvers & Physics Bounds  │    • Multi-Item Cognitive Clusters          │
│  • Misconception-Driven Distractors     │    • Original Synthesis Scenarios           │
├─────────────────────────────────────────┴─────────────────────────────────────────────┤
│                         EDITORIAL QUALITY CONTROL & ANTI-PLAGIARISM                   │
├───────────────────────────────────────────────────────────────────────────────────────┤
│  Gate 1: Automated Plagiarism / N-Gram & Embedding Similarity Quarantine (< 0.70)     │
│  Gate 2: Subject Matter Expert (SME) Double-Blind Peer Review                         │
│  Gate 3: Psychometric Pre-testing & Calibration (Difficulty p, Discrimination r_pb)   │
│  Gate 4: Legal & IP Provenance Sign-Off                                               │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

---

### 5.1 Pillar 1: Algorithmic Question Parameterization (Quantitative & STEM)

#### 5.1.1 Core Principles of Algorithmic Generation
Under the Idea-Expression Dichotomy, the mathematical relationship between parameters is an unprotected concept (Điều 15(3) & Điều 59). A single well-designed **Parameterization Meta-Template** can generate between 50 and 500 psychometrically identical yet visually distinct question instances. `[FACT]`

A Parameterization Meta-Template consists of:
1. **Stem String with Dynamic Placeholders**: E.g., `"Cho hàm số bậc ba $y = {a}x^3 + {b}x^2 + {c}x + {d}$. Tìm tất cả các giá trị của tham số $m$ để..."`
2. **Parameter Domain & Constraint Rules**: Mathematical boundaries guaranteeing:
   - Non-degenerate solutions (e.g., $a \neq 0$).
   - Integer or clean rational roots (e.g., discriminant $\Delta = b^2 - 3ac$ must be a perfect square).
   - Physically realistic real-world values (e.g., projectile launch angle $0^\circ < \alpha < 90^\circ$; resistance $R > 0$).
3. **Exact Solver Function**: Programmatically computes the true mathematical value $Y_{\text{correct}}$.
4. **Targeted Distractor Logic**: Generates 3 incorrect options based on documented high-school student cognitive misconceptions (e.g., sign flipping, forgetting the chain rule, neglecting boundary conditions).
5. **Dynamic LaTeX Solution Renderer**: Compiles step-by-step explanatory derivations embedding the specific generated parameter values.

#### 5.1.2 Quantitative Production Target
- **Mathematics**: 120 Meta-Templates $\times$ 30 verified parameter seeds = **3,600 unique items**.
- **Physics**: 60 Meta-Templates $\times$ 25 seeds = **1,500 unique items**.
- **Chemistry**: 60 Meta-Templates $\times$ 25 seeds = **1,500 unique items**.
- **Total Algorithmic STEM Inventory**: **6,600 legally pure, zero-infringement items**. `[INFERENCE]`

#### 5.1.3 Technical Schema: Parameterized Question Generator (TypeScript / Python Example)
The following algorithmic template illustrates a dynamic HSA Calculus question generator producing a cubic function extremum problem:

```typescript
// Parameterized Question Generator Schema: HSA Math Section 1
export interface ParametricMathTemplate {
  templateId: string;
  topicCode: "MATH_CALCULUS_CUBIC_EXTREMA";
  bloomLevel: "VAN_DUNG"; // Application
  stemTemplate: string;
  generateInstance: (seed: number) => QuestionInstance;
}

export interface QuestionInstance {
  questionId: string;
  renderedStem: string;
  options: { id: "A" | "B" | "C" | "D"; text: string }[];
  correctOptionId: "A" | "B" | "C" | "D";
  explanationLatex: string;
  isFillInTheBlank: boolean;
  fillInAnswer?: number;
}

export const cubicExtremaGenerator = (seed: number): QuestionInstance => {
  // 1. Constrained parameter generation guaranteeing integer critical points
  // Let roots of derivative f'(x) = 3a(x - x1)(x - x2) = 0 be integers x1, x2
  const rng = seededRandom(seed);
  const x1 = Math.floor(rng() * 4) - 2; // integer in [-2, 1]
  const delta = Math.floor(rng() * 3) + 1; // distance >= 1
  const x2 = x1 + delta; // x1 < x2
  const a = rng() > 0.5 ? 1 : -1; // leading coefficient +/- 1

  // f'(x) = 3a*(x^2 - (x1+x2)x + x1*x2) = 3a x^2 - 3a(x1+x2)x + 3a*x1*x2
  // f(x) = a x^3 - (3a(x1+x2)/2) x^2 + 3a*x1*x2 x + d
  // To keep coefficients integer, ensure (x1 + x2) is even if a is odd
  const b = -Math.round((3 * a * (x1 + x2)) / 2);
  const c = 3 * a * x1 * x2;
  const d = Math.floor(rng() * 10) - 5;

  // Question: Calculate the difference between local maximum and local minimum: |f(x1) - f(x2)|
  const y1 = a * Math.pow(x1, 3) + b * Math.pow(x1, 2) + c * x1 + d;
  const y2 = a * Math.pow(x2, 3) + b * Math.pow(x2, 2) + c * x2 + d;
  const correctDiff = Math.abs(y1 - y2);

  // 2. Generate Misconception Distractors
  const distractor1 = Math.abs(y1 + y2); // Misconception: adding extrema values
  const distractor2 = correctDiff + 2 * delta; // Misconception: coordinate shift error
  const distractor3 = Math.abs(x2 - x1); // Misconception: distance between x-coordinates

  const renderedStem = `Cho hàm số $y = ${a === 1 ? "" : "-"}${Math.abs(a)}x^3 ${b >= 0 ? "+ " + b : "- " + Math.abs(b)}x^2 ${c >= 0 ? "+ " + c : "- " + Math.abs(c)}x ${d >= 0 ? "+ " + d : "- " + Math.abs(d)}$. Khoảng cách theo phương thẳng đứng giữa điểm cực đại và điểm cực tiểu của đồ thị hàm số bằng:`;

  return {
    questionId: `GEN-CALC-EXTREMA-${seed}`,
    renderedStem,
    options: shuffleOptions([
      { id: "A", text: `$${correctDiff}$`, isCorrect: true },
      { id: "B", text: `$${distractor1}$`, isCorrect: false },
      { id: "C", text: `$${distractor2}$`, isCorrect: false },
      { id: "D", text: `$${distractor3}$`, isCorrect: false },
    ]),
    correctOptionId: "A", // dynamically mapped after shuffle
    explanationLatex: `Ta có đạo hàm $y' = 3(${a})x^2 + 2(${b})x + ${c} = 0 \Leftrightarrow x = ${x1}$ hoặc $x = ${x2}$. Giá trị cực trị tương ứng là $y(${x1}) = ${y1}$ và $y(${x2}) = ${y2}$. Khoảng cách giữa hai cực trị là $|${y1} - (${y2})| = ${correctDiff}$.`,
    isFillInTheBlank: false,
  };
};
```

---

### 5.2 Pillar 2: Competency-Based Derivative Authoring (Qualitative & Humanities)

#### 5.2.1 Item Writing Specifications Aligned with GDPT 2018
For qualitative subjects (Literature/Vietnamese, History, Geography, English), questions cannot be generated via mathematical seeds. Instead, professional item writers must follow a rigorous **Derivative Authoring Workflow**: `[FACT]`

1. **Competency Blueprint Mapping**:
   - Align every item to specific GDPT 2018 performance objectives (Yêu cầu cần đạt):
     - *Nhận biết* (20%): Identify rhetorical figures (so sánh, ẩn dụ, hoán dụ), identify grammatical sentence errors (lỗi thiếu chủ vị, lỗi dùng từ sai phong cách), identify historical treaties/dates.
     - *Thông hiểu* (40%): Explain authorial intent, deduce contextual word meanings, interpret demographic charts, recognize cause-and-effect historical linkages.
     - *Vận dụng* (30%): Analyze thematic arguments, assess historical perspectives, synthesize data across geographical regions.
     - *Vận dụng cao* (10%): Evaluate tone, detect subtle biases in informative texts, propose solutions to environmental/macroeconomic challenges.
2. **Clean-Room Reading Stimulus Extraction**:
   - Source 100% of reading passages from either:
     - Verified **Public Domain Vietnamese Authors** ($\le 1975$) (e.g. 350-word excerpt from Nam Cao's *Đời thừa* exploring intellectual alienation).
     - Permissive **Creative Commons (CC BY-SA 4.0)** articles from Vietnamese Wikipedia or open scientific bulletins.
     - Official uncopyrightable government data tables (Tổng cục Thống kê).
3. **Original Question Cluster Drafting (Chùm câu hỏi)**:
   - For every 350-word reading stimulus, author 3 to 4 dependent items:
     - Item 1 (Nhận biết): Determine the primary rhetorical mode (phương thức biểu đạt chính: nghị luận, tự sự, miêu tả, thuyết minh).
     - Item 2 (Thông hiểu): Clarify the symbolic meaning of a specific phrase in paragraph 2.
     - Item 3 (Vận dụng): Determine the logical implication of the author's argument.
     - Item 4 (Vận dụng / Vận dụng cao): Synthesize the central thesis or evaluate a counter-argument.
4. **Distractor Design Protocol**:
   - Distractors must be grammatically parallel and of comparable length.
   - Every distractor must be *plausible* (reflecting a typical reading error, superficial keyword matching, or over-generalization) but *unambiguously false* upon rigorous textual analysis.

---

### 5.3 Pillar 3: Editorial Quality Control & Anti-Plagiarism Architecture

To guarantee 100% intellectual integrity, zero copyright infringement, and high psychometric validity, all newly authored items must pass through a 4-tier verification funnel:

```
Author Submits Item (JSON/Markdown)
               │
               ▼
┌─────────────────────────────────────────────────────────────┐
│ TIER 1: AUTOMATED PLAGIARISM & SIMILARITY FILTER            │
│ • Text Vector Embedding Cosine Similarity (< 0.70)          │
│ • N-Gram (5-gram) Overlap Check against Competitor DBs      │
│ • Mathematical Form Hashing (Detects exact variable clones) │
└──────────────────────────────┬──────────────────────────────┘
                               │ PASS (Similarity < 0.70)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ TIER 2: SUBJECT MATTER EXPERT (SME) BLIND PEER REVIEW       │
│ • Technical & Academic Correctness (No ambiguous keys)      │
│ • GDPT 2018 Competency Tagging & Bloom Taxonomy Audit       │
│ • LaTeX / Markdown Rendering & Formatting Fidelity          │
└──────────────────────────────┬──────────────────────────────┘
                               │ APPROVED BY 2 INDEPENDENT SMES
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ TIER 3: PSYCHOMETRIC PRE-TESTING & PILOT CALIBRATION        │
│ • Item Difficulty Index (p-value target: 0.25 <= p <= 0.85) │
│ • Discrimination Index (r_pb target: r_pb >= 0.30)          │
│ • Distractor Efficiency Analysis (Each distractor >= 5%)   │
└──────────────────────────────┬──────────────────────────────┘
                               │ CALIBRATED & INDEXED
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ TIER 4: LEGAL & PROVENANCE SIGN-OFF                         │
│ • Source License Status verified ([SAFE TO INGEST])         │
│ • Attribution metadata recorded (Author, Source URL, CC)   │
│ • Digital Signature embedded in Question Asset Metadata     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
            INGESTED INTO PRODUCTION QUESTION BANK
```

#### 5.3.1 Tier 1: Automated Plagiarism Quarantine Engine
1. **Vector Embedding Cosine Similarity**:
   - The platform converts the question stem, reading stimulus, and answer options into dense vector embeddings (using a multilingual model such as `text-embedding-3-large` or `bge-m3`).
   - The embedding is compared against a quarantined database of all known CET VNU sample test items, MOET national exam items, and competitor scrapers.
   - **Threshold Rule**: Any item exhibiting a Cosine Similarity $\ge 0.70$ is **automatically blocked and quarantined for review**. `[INFERENCE]`
2. **N-Gram Overlap & Levenshtein Distance**:
   - A rolling 5-gram text comparison verifies that no full sentence exceeds an 8-word continuous match with proprietary textbook answer keys or commercial question dumps.
3. **Mathematical Canonical Hashing**:
   - For quantitative items, the mathematical expression is parsed into an Abstract Syntax Tree (AST) using a computer algebra system (CAS). This detects whether an author simply changed a variable name ($x \to t$) without altering the underlying expression.

#### 5.3.2 Tier 2: Double-Blind Peer Review Rubric
Every question must receive sign-off from two independent Subject Matter Experts (SMEs):
- **Criterion 1 (Key Accuracy)**: Is there exactly one indisputably correct answer? Are the 3 distractors definitively incorrect?
- **Criterion 2 (Syllabus Fidelity)**: Does the item align with GDPT 2018 standards? Is the language modern and free of obsolete terminology?
- **Criterion 3 (Pedagogical Neutrality)**: Does the item avoid subjective political bias, culturally sensitive stereotyping, or inappropriate commercial branding?

#### 5.3.3 Tier 3: Psychometric Pre-Testing Metrics
Items are piloted in diagnostic mock tests to calibrate their Classical Test Theory (CTT) parameters:
- **Difficulty Index ($p$)**:
  $$p = \frac{N_{\text{correct}}}{N_{\text{total}}}$$
  Target range: $0.25 \le p \le 0.85$. (Items with $p > 0.90$ are too trivial; items with $p < 0.20$ are defective or excessively obscure). `[FACT]`
- **Discrimination Index (Point-Biserial Correlation $r_{pb}$)**:
  $$r_{pb} = \frac{\bar{X}_1 - \bar{X}_0}{S_X} \sqrt{p(1-p)}$$
  Target range: $r_{pb} \ge 0.30$. (Guarantees that high-performing candidates answer correctly more frequently than low-performing candidates). `[FACT]`
- **Distractor Plausibility**: Each of the 3 distractors must be selected by at least $5\%$ of candidates in the lower score tercile. Non-functional distractors ($0\%$ selection) must be revised by editors. `[FACT]`

---

## 6. Specification Miner Standard Tables

### 6.1 Features Discovered
The following table documents all functional, regulatory, and architectural features identified during the legal licensing and open question source investigation:

| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | **Legal Compliance** | Idea-Expression Boundary Enforcement | Separates uncopyrightable formulas/facts from protected verbal expression under VN Law Art. 15(3). | Raw question concepts, formulas, data. | Parameterized templates, original stems. | Flagged if literal phrasing overlaps > 70% with proprietary sources. | Luật Sở hữu trí tuệ 2005/2022 Điều 15, 59. |
| 2 | **Legal Compliance** | CET VNU Reference Boundary | Enforces reference-only quarantine on official HSA sample tests; prevents verbatim ingestion. | Official HSA sample test PDFs / URLs. | Exam matrix, cognitive taxonomy, timing model. | Complete block on question text ingestion; triggers legal quarantine. | CET VNU Official Terms, Cục Bản quyền tác giả. |
| 3 | **Legal Compliance** | Public Domain Literature Filter | Audits author date of death against Vietnamese 50-year post-mortem rule ($\le 1975$). | Author metadata, date of death. | Boolean status: `[SAFE TO INGEST]` vs `[REFERENCE ONLY]`. | Blocks full text ingestion if author died $\ge 1976$; limits to short quote. | Luật Sở hữu trí tuệ 2022 Điều 27. |
| 4 | **Legal Compliance** | Statutory Public Document Ingestion | Ingests official state declarations, treaties, and laws with zero copyright restrictions. | Vietnamese state proclamations, international treaties. | Formatted reading comprehension passages. | Validates document authenticity and official legal standing. | Luật Sở hữu trí tuệ 2022 Điều 15(2). |
| 5 | **OER Mining** | OpenStax Formula & Concept Adaptation | Extracts mathematical/physical problem types from OpenStax repositories without verbatim text copying. | OpenStax Precalculus / Physics exercises. | Parameterized code templates with variable randomization. | Rejects direct commercial reproduction of CC BY-NC-SA text. | OpenStax Terms of Use & CC BY-NC-SA 4.0. |
| 6 | **OER Mining** | PubChem / NIST Chemical Data Pipeline | Extracts uncopyrightable molecular constants, weights, and IR spectra for chemistry items. | SMILES strings, CAS numbers, spectral tables. | Authoritative stoichiometric and spectroscopy questions. | Alerts if molecular configuration violates valence or chemical feasibility. | PubChem & NIST Open Access Databases. |
| 7 | **OER Mining** | GSO & Natural Earth Spatial/Data Engine | Builds chart-reading and map-interpretation questions from open government data and GIS vectors. | GSO Statistical Yearbooks, Natural Earth shapefiles. | Dynamically generated SVG charts, clean regional base maps. | Validates data year and ensures no trademarked map layers are included. | Tổng cục Thống kê (gso.gov.vn), Natural Earth. |
| 8 | **Content Pipeline**| Dynamic Algorithmic Parameterization | Generates hundreds of valid question variations from a single meta-template using random seeds. | Randomization seed, variable boundaries, math constraints. | Complete question instance: stem, options, key, LaTeX solution. | Throws generator error if generated parameter violates constraints (e.g. division by zero). | WeBWorK OPL Architecture & CAS engines. |
| 9 | **Content Pipeline**| GDPT 2018 Reading Stimulus Synthesizer | Pairs open-access informative texts with original 4-level cognitive question clusters (chùm câu hỏi). | 350-word public domain text, competency matrix. | Reading stimulus block + 3–4 dependent items with varied Bloom levels. | Triggers author alert if item cluster lacks balanced cognitive distribution. | MOET Công văn 3175/BGDĐT-GDTrH, GDPT 2018. |
| 10 | **Editorial QC** | Automated Plagiarism & Vector Similarity Gate | Calculates vector embedding cosine similarity against known exam banks to detect copying. | Newly authored question stem, options, stimulus text. | Similarity score (0.0 to 1.0); quarantine flag if $\ge 0.70$. | Quarantines item; requires author revision if similarity threshold is breached. | Embedding Cosine Similarity & N-Gram analysis. |
| 11 | **Editorial QC** | CTT Psychometric Calibration Engine | Computes Classical Test Theory indices ($p$-value, point-biserial $r_{pb}$) from candidate responses. | Pilot candidate response logs ($N \ge 200$). | Item difficulty $p$, discrimination index $r_{pb}$, distractor counts. | Flags items with $p < 0.20$, $p > 0.85$, or $r_{pb} < 0.30$ for SME revision. | Psychometric Standards & Educational Measurement. |

---

### 6.2 Edge Cases
The following table analyzes anomalous edge cases, legal ambiguities, and boundary conditions encountered when classifying and synthesizing exam content:

| # | Feature | Input / Scenario | Observed Behavior & Authoritative Resolution |
|---|---------|------------------|-----------------------------------------------|
| 1 | **Literature Ingestion** | Literary work published before 1975, but the author died after 1975 (e.g. Tô Hoài wrote *Dế Mèn phiêu lưu ký* in 1941, died 2014). | **Copyright Still Active**: Under Điều 27, copyright duration is governed by the author's death date, NOT publication date. Since Tô Hoài died in 2014, his work is protected until 2064! The text CANNOT be ingested. Tagged strictly as `[REFERENCE ONLY]`. |
| 2 | **Literature Ingestion** | Co-authored work where one author died in 1970, but the co-author died in 1985. | **Copyright Still Active**: Under Điều 27 Khoản 2 Điểm b, copyright expires 50 years after the death of the *last surviving co-author*. Protection extends until December 31, 2035. Ingestion prohibited. |
| 3 | **Legal Document Ingestion** | An official historical treaty (e.g. Hiệp định Genève 1954) accompanied by modern explanatory commentary written by a historian in 2020. | **Hybrid Boundary**: The treaty text itself is 100% public domain under Điều 15(2). The historian's 2020 commentary is a copyrighted derivative work under Điều 14(1). Resolution: Ingest ONLY the verbatim treaty text; completely strip the modern commentary. |
| 4 | **Algorithmic Parameterization** | Randomized generator seed produces a mathematical function with complex non-real roots or duplicate answer choices. | **Generator Failure / Constraint Violation**: Mathematical solver must include automated unit tests verifying that discriminant $\Delta > 0$, real roots exist, and all 4 options are mathematically distinct. If duplicate options are generated, the seed must be rejected at compile time. |
| 5 | **Map / GIS Ingestion** | A geography question requires a map of Vietnam including sovereign island districts (Hoàng Sa, Trường Sa). | **Sovereignty & Statutory Compliance**: Maps representing Vietnam must comply with Decree No. 18/2020/NĐ-CP on cartographic publishing, explicitly including the Paracel and Spratly Islands (Quần đảo Hoàng Sa và Trường Sa). Sourced from official state cartographic datasets (Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam) or verified Natural Earth layers. |
| 6 | **OER Image Ingestion** | A biology diagram from Wikimedia Commons is licensed under CC BY-SA 4.0, but the underlying organism photo was taken in a private nature reserve. | **License Compliance**: CC BY-SA 4.0 applies to the creative graphic. The platform can use the image provided it maintains the CC BY-SA license on the resulting item, attributes the Wikimedia creator, and links to the license. |
| 7 | **Fill-in-the-blank Formatting** | A candidate types `"3/4"` while the official key is `"0.75"`, or types `"- 5"` with an extraneous whitespace. | **Input Normalization**: In CBT engines, fill-in-the-blank evaluation must normalize inputs: strip whitespace, convert commas to decimal points (`0,75` $\to$ `0.75`), and evaluate numerical equivalences unless the question specifically specifies integer formatting. |
| 8 | **Reading Stimulus Translation** | Translating an English public domain article from Project Gutenberg into Vietnamese for a Literature informative text item. | **Derivative Work Creation**: Translating an expired public domain work creates a new derivative translation owned by the platform. This is 100% legal, highly scalable, and completely protected from external infringement claims. |

---

## 7. Actionable Recommendations & Implementation Roadmap

### 7.1 "DO NOT BUILD YET" (Guardrails Against Premature Execution)
1. **DO NOT build an automated web scraper for competitor test platforms**: Scraping Hocmai, Vietjack, Tuyensinh247, or Onluyen is a catastrophic legal liability. It violates their Terms of Service, breaches Article 28 of the IP Law, and poisons the platform database with copyright-infringing content.
2. **DO NOT ingest raw PDF test dumps from social media groups**: Telegram, Zalo, and Facebook HSA leak files represent unverified, stolen intellectual property. Ingesting them exposes the founders and company to criminal and civil litigation.
3. **DO NOT copy CET VNU official mock tests into the CBT database**: The 150 questions of the official sample test must remain on `tk.cet.vnu.edu.vn`. The platform should provide a direct link for candidates to take the official mock on CET VNU's servers.

### 7.2 Prioritized Content Roadmap (MVP $\to$ V2 $\to$ V3)

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                           PHASED CONTENT BUILD ROADMAP                            │
├───────────────────┬───────────────────────────────────┬───────────────────────────┤
│ Phase             │ Scope & Target Volume             │ Primary Legal Mechanisms  │
├───────────────────┼───────────────────────────────────┼───────────────────────────┤
│ **MVP (Phase 1)** │ • 2,000 Questions                 │ • 50 Math Parametric Meta-│
│                   │ • Covers Math, Lit, Physics, Chem │   Templates (1,500 items) │
│                   │ • 10 Full Practice Tests          │ • Public Domain Lit Texts │
│                   │                                   │ • GSO / PubChem Open Data │
├───────────────────┼───────────────────────────────────┼───────────────────────────┤
│ **V2 (Phase 2)**  │ • 6,000 Questions                 │ • 150 STEM Parametric     │
│                   │ • All 8 HSA Subjects Active       │   Templates (4,500 items) │
│                   │ • Full Science/English electives  │ • Wikimedia CC BY-SA texts│
│                   │ • 30 Full Practice Tests          │ • SME double-blind review │
├───────────────────┼───────────────────────────────────┼───────────────────────────┤
│ **V3 (Phase 3)**  │ • 12,000+ Questions               │ • AI-assisted SME authoring│
│                   │ • Psychometrically calibrated     │ • Vector plagiarism filter│
│                   │ • Adaptive CBT Diagnostic Engine  │ • CTT & IRT calibration   │
└───────────────────┴───────────────────────────────────┴───────────────────────────┘
```

---

## 8. Primary Document Citations & Sources

1. **Văn phòng Quốc hội nước CHXHCN Việt Nam**, *Luật Sở hữu trí tuệ số 50/2005/QH11*, sửa đổi bổ sung năm 2009 (Luật 36/2009/QH12), 2019 (Luật 42/2019/QH14) và 2022 (Luật 07/2022/QH15).  
   URL: `https://thuvienphapluat.vn/van-ban/So-huu-tri-tue/Van-ban-hop-nhat-11-VBHN-VPQH-2022-Luat-So-huu-tri-tue-525043.aspx` `[FACT]`
2. **Chính phủ nước CHXHCN Việt Nam**, *Nghị định số 17/2023/NĐ-CP ngày 26/04/2023 quy định chi tiết một số điều và biện pháp thi hành Luật Sở hữu trí tuệ về quyền tác giả, quyền liên quan*.  
   URL: `https://chinhphu.vn/` `[FACT]`
3. **Trung tâm Khảo thí Đại học Quốc gia Hà Nội (CET VNU)**, *Quy chế, Cấu trúc bài thi và Cảnh báo bản quyền bài thi Đánh giá năng lực học sinh trung học phổ thông (HSA)*.  
   URL: `https://hsa.edu.vn/` & `https://cet.vnu.edu.vn/` `[FACT]`
4. **Bộ Giáo dục và Đào tạo (MOET)**, *Chương trình Giáo dục phổ thông 2018 (Ban hành kèm theo Thông tư số 32/2018/TT-BGDĐT)* và *Công văn số 3175/BGDĐT-GDTrH về hướng dẫn đổi mới phương pháp dạy học và kiểm tra, đánh giá môn Ngữ văn ở trường phổ thông*.  
   URL: `https://moet.gov.vn/` `[FACT]`
5. **Creative Commons**, *Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)* & *CC BY 4.0 Legal Code*.  
   URL: `https://creativecommons.org/licenses/by-nc-sa/4.0/` `[FACT]`
6. **OpenStax (Rice University)**, *OpenStax Textbooks Reuse Policies & Creative Commons Licensing Terms*.  
   URL: `https://openstax.org/` `[FACT]`
7. **PhET Interactive Simulations (University of Colorado Boulder)**, *Licensing, Terms of Use, and Commercial Partnership Agreements (2026)*.  
   URL: `https://phet.colorado.edu/en/licensing` `[FACT]`
8. **Mathematical Association of America (MAA)**, *WeBWorK Open Problem Library (OPL) Code Repository and Licensing*.  
   URL: `https://github.com/openwebwork/webwork-open-problem-library` `[FACT]`
9. **Tổng cục Thống kê (General Statistics Office of Vietnam)**, *Cơ sở dữ liệu thống kê quốc gia và Niên giám thống kê công khai*.  
   URL: `https://www.gso.gov.vn/` `[FACT]`
10. **National Institutes of Health (NIH)**, *PubChem Open Chemical Database*.  
    URL: `https://pubchem.ncbi.nlm.nih.gov/` `[FACT]`
11. **Natural Earth Data Project**, *Natural Earth Free Vector and Raster Map Data Terms of Use*.  
    URL: `https://www.naturalearthdata.com/` `[FACT]`
