# HSA MASTER — CORE ARCHITECTURE SPECIFICATION V2.0
> **Tài liệu đặc tả kỹ thuật kiến trúc lõi nền tảng khảo thí HSA Master**  
> **Phiên bản:** v2.0-CONTRACT-FROZEN  
> **Trạng thái:** SẴN SÀNG DUYỆT (Awaiting Tech Lead Sign-off)  
> **Tiêu chuẩn áp dụng:** Hexagonal Architecture, Contract-First, Zero-Mock Evidence, Immutable Hash-Chained Audit, Additive Scoring.

---

## 1. TỔNG QUAN KIẾN TRÚC & NGUYÊN TẮC BẤT BIẾN (ARCHITECTURE MANIFEST)

Hệ thống HSA Master được tổ chức theo kiến trúc **Hexagonal Architecture (Ports & Adapters)** chuẩn mực:
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            PRIMARY ADAPTERS (DRIVING)                       │
│   Web Exam Room (UI)  │  Admin Control Plane  │  Ingestion CLI & Tool Gate  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ (DTOs / Requests)
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          APPLICATION & ACTION LAYER                         │
│   AdminActionLayer  │  AssessmentEngine  │  ReGradingService  │  IngestGate │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                                 CORE DOMAIN                                 │
│  - QuestionVersion (Immutable)          - Cluster / Stimulus (Reading/Data) │
│  - OptionWithImage (Rich Choices)       - AttemptSnapshot (Frozen at Submit)│
│  - ScoreRevision (Additive Delta)       - AuditBlock (SHA-256 Hash Chain)   │
│  - NormalizationRule (Fill-in-blank)    - EmergencyState (Resume Token)     │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ (Ports)
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SECONDARY ADAPTERS (DRIVEN)                       │
│  JsonQuestionRepo  │  AtomicAuditStore  │  GeminiAiOpsClient  │  BlobStorage│
│  (Sẵn sàng tiến hóa PostgreSQL / Firestore mà không thay đổi Core Domain)   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. ĐẶC TẢ 8 BỔ SUNG BẮT BUỘC (THE 8 MUSTS)

### 🔴 MUST-1: CỔNG NHẬP LIỆU (INGESTION GATE) TỪ TOOL TRÍCH XUẤT HSA_EXAM_TOOL

Hệ thống đóng băng hợp đồng (Freeze Contract) giữa tool trích xuất thượng nguồn (`HSA_EXAM_TOOL`) và HSA Master. Mọi đề thi nhập vào **phải qua Gate kiểm định nghiêm ngặt**. Nếu không đạt 100% tiêu chí, toàn bộ lô nhập bị chặn và cách ly (Quarantined).

#### 1.1. Cấu Trúc Gói Nhập Liệu Chuẩn (Input Package Contract)
```text
exam_package_001/
├── manifest.json                  # Bảng kê băm SHA-256 và thông tin gói
├── exam_bank.json                 # Dữ liệu 50 câu (hoặc 150 câu full)
└── Images/                        # Toàn bộ hình ảnh liên quan
    ├── fig_cau_0001_stem_0.png
    └── fig_cau_0025_opt_A.png
```

#### 1.2. JSON Schema `manifest.json`
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "packageId": "pkg-hsa-2026-quant-01",
  "generatedAt": "2026-10-01T12:00:00Z",
  "generatorVersion": "HSA_EXAM_TOOL_v3.4",
  "subject": "quantitative",
  "targetExamType": "standard_50",
  "files": {
    "exam_bank.json": {
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "sizeBytes": 142580
    },
    "Images/fig_cau_0001_stem_0.png": {
      "sha256": "5d41402abc4b2a76b9719d911017c592",
      "sizeBytes": 34500
    }
  }
}
```

#### 1.3. 5 Rào Cản Kiểm Tra Của Ingestion Gate (The 5 Validation Gates)
1. **Gate 1 - Cố Định Số Lượng (Count Invariant)**:
   - Đề phân môn: Đúng chính xác **50/50 câu** (hoặc 150/150 với đề Full).
   - Tuyệt đối không chấp nhận 49 câu hay 51 câu.
2. **Gate 2 - Zero Failed Element**:
   - `grep` toàn bộ payload không chứa bất kỳ chuỗi `FAILED_*`, `ERR_*`, `UNPARSED_*`, `NaN`, `undefined`.
3. **Gate 3 - Khớp Ảnh Hai Chiều (Bi-directional Image Integrity)**:
   - **Chiều thuận**: Mọi URL ảnh được khai báo trong `text`, `stimulus`, `explanation`, `options[].image` phải tồn tại file vật lý hợp lệ trong thư mục `Images/`.
   - **Chiều nghịch (Zero Orphan)**: Mọi file trong thư mục `Images/` phải có ít nhất một câu hỏi trong `exam_bank.json` tham chiếu tới. Không cho phép rác tồn đọng.
4. **Gate 4 - Xác Thực Băm SHA-256 (Cryptographic Manifest Verification)**:
   - Tính toán lại SHA-256 của từng file vật lý; so khớp chính xác với `manifest.json`.
5. **Gate 5 - Schema Validation**:
   - Tuân thủ 100% schema `Question` và `Cluster` v2.

---

### 🔴 MUST-2: QUÉT RÒ RỈ ĐÁP ÁN KHI NHẬP (ANSWER KEY LEAKAGE SCANNER)

Hiện tượng ảnh trích xuất từ tài liệu photo/PDF có sẵn dấu khoanh tròn, viền đỏ/xanh quanh đáp án đúng sẽ phá hỏng tính khách quan của kỳ thi.

```
                    Ảnh Câu Hỏi / Phương Án
                              │
                              ▼
                 Ingestion Visual Analyzer
                              │
             ┌────────────────┴────────────────┐
             ▼                                 ▼
   Color Histogram Scan             OCR Label Area Masking
(Tỷ lệ pixel đỏ #EF4444 /        (Vùng chữ A, B, C, D có viền
 xanh #22C55E vượt ngưỡng)       hoặc dấu tick checkmark?)
             │                                 │
             └────────────────┬────────────────┘
                              ▼
                     Có viền nghi vấn?
                     ├── YES ──► [ QUARANTINE: FLAGGED_LEAK_SUSPECT ]
                     │           (Khóa câu hỏi, thông báo Admin review)
                     └── NO  ──► [ APPROVED FOR BANK ]
```

* **Quy chuẩn phát hiện**:
  * Tỷ lệ pixel đỏ rực (`Hue in [350, 10]`, `Sat > 0.6`, `Val > 0.5`) hoặc xanh lá (`Hue in [100, 140]`, `Sat > 0.6`) tập trung thành đường viền khép kín bao quanh một trong 4 phương án.
  * Nếu phát hiện: Đánh dấu `healthStatus = "LEAK_SUSPECT"`, cách ly không cho xuất bản vào đề thi thật.

---

### 🔴 MUST-3: THỰC THỂ CHÙM CÂU (CLUSTER) & HÌNH THEO PHƯƠNG ÁN (OPTION IMAGE)

Bản đặc tả v1 thiếu thực thể cụm câu hỏi và ảnh ở phương án. Bản v2 hoàn thiện đầy đủ mô hình dữ liệu lõi:

#### 3.1. Entity: `StimulusCluster` (Ngữ Liệu Chung Của Chùm Câu)
Áp dụng cho các câu 48–50 (Đọc hiểu số liệu chung, đoạn văn ngữ liệu Văn học/Tiếng Anh, bài toán thực nghiệm liên môn):
```typescript
export interface StimulusCluster {
  id: string;                      // Ví dụ: "stim-quant-hsa-048-050"
  title: string;                   // Tiêu đề: "Dữ liệu điện năng tiêu thụ EVN 2025"
  passageText: string;             // Đoạn trích dẫn / Ngữ liệu chung (Markdown + KaTeX)
  images: Array<{
    id: string;
    url: string;                   // "/Images/fig_cluster_evn_01.png"
    caption?: string;              // "Biểu đồ phụ tải hệ thống điện quốc gia"
    width?: number;
    height?: number;
  }>;
  sourceReference?: string;        // "Nguồn: Báo cáo thường niên EVN 2025"
  questionIds: string[];           // Danh sách các câu hỏi con thuộc chùm: ["q48", "q49", "q50"]
}
```

#### 3.2. Entity: `QuestionOption` (Phương Án Đa Phương Tiện)
Áp dụng cho các câu có hình vẽ ở từng phương án A, B, C, D (đồ thị hàm số, hình học không gian, mạch điện):
```typescript
export interface OptionImage {
  url: string;                     // "/Images/fig_cau_0025_opt_A.png"
  width?: number;
  height?: number;
  alt?: string;                    // "Đồ thị hàm số bậc ba có 2 điểm cực trị dương"
}

export interface QuestionOption {
  id: string;                      // "opt-A"
  label: "A" | "B" | "C" | "D";
  text?: string;                   // Text hoặc công thức LaTeX (nếu có)
  image?: OptionImage;             // Hình minh họa riêng của phương án
  isCorrect?: boolean;             // Chỉ có trên Server / Private Domain
}
```

#### 3.3. Entity: `Question` (Phiên bản v2 hoàn chỉnh)
```typescript
export interface Question {
  id: string;
  version: number;                 // Số phiên bản: 1, 2, 3...
  type: "multiple_choice" | "fill_in_the_blank" | "cluster_item";
  stimulusId?: string;             // Liên kết với StimulusCluster nếu thuộc chùm
  clusterIndex?: number;           // Vị trí trong chùm: 1, 2, 3...
  subject: "quantitative" | "qualitative" | "science_natural" | "science_social" | "english";
  topic: string;
  skillId: string;
  difficulty: "recognition" | "comprehension" | "application" | "high_application";
  text: string;
  imageUrl?: string;
  options?: QuestionOption[];
  fillInRule?: FillInBlankRule;    // Luật chuẩn hóa chấm điền đáp số
  correctAnswerId?: string;
  explanation?: string;
  status: "draft" | "review" | "published" | "quarantined" | "archived";
  checksum: string;                // SHA-256 của nội dung câu hỏi
}
```

---

### 🔴 MUST-4: LUẬT CHẤM CÂU ĐIỀN ĐÁP SỐ (TWO-PASS SCORING & NORMALIZATION)

Để tránh tình trạng "chấm sai im lặng" khi học sinh nhập phân số, số thập phân có dấu phẩy hoặc đơn vị, hệ thống áp dụng **Two-Pass Scoring Engine**:

```
                       User Input String
                              │
                              ▼
             [ Pass 1: String Normalization ]
             - Trim khoảng trắng thừa, lowercase
             - Thay dấu phẩy ',' bằng dấu chấm '.' ("1,68" -> "1.68")
             - Tách bỏ đơn vị đo phổ biến: "cm", "m/s", "kg", "%", "độ"
                              │
                              ▼
                    So khớp Exact String?
                    ├── MATCH ──► [ ĐÚNG 100% ]
                    └── NO MATCH
                              │
                              ▼
             [ Pass 2: Mathematical Evaluation ]
             - Nhận diện dạng phân số ("43/8" -> 5.375)
             - So khớp số học với Dung sai (Tolerance Epsilon):
               | Giá trị học sinh - Đáp án chuẩn | <= ε (mặc định 0.01)
                              │
                              ▼
                     Kết luận: ĐÚNG / SAI
```

#### Schema: `FillInBlankRule`
```typescript
export interface FillInBlankRule {
  acceptedRawAnswers: string[];    // ["43/8", "5.375", "5,375"]
  numericValue?: number;           // 5.375
  toleranceEpsilon?: number;       // 0.01 (hoặc 1e-4)
  allowFractionEquivalent: boolean;// true: cho phép 43/8 tương đương 5.375
  stripUnits: string[];            // ["cm", "m", "km/h", "%", "g", "kg"]
}
```

---

### 🔴 MUST-5: AUDIT BẤT BIẾN THẬT BẰNG CHUỖI BĂM (HASH-CHAINED IMMUTABLE AUDIT TRAIL)

Để biến Audit Log thành bản ghi **không thể chối bỏ (Non-repudiation)** và **phát hiện ngay lập tức nếu bị can thiệp file (Tamper-evident)**:

#### 5.1. Công thức băm liên kết (Cryptographic Hash Chain)
$$\text{Block}_{n}.\text{hash} = \text{SHA256}\Big(\text{Block}_{n-1}.\text{hash} + \text{timestamp} + \text{actorId} + \text{action} + \text{SHA256}(\text{payload}) + \text{nonce}\Big)$$

* **Genesis Block ($n=0$)**:
  `prevHash = "0000000000000000000000000000000000000000000000000000000000000000"`

#### 5.2. Cấu trúc bản ghi `AuditBlock`
```typescript
export interface AuditBlock {
  index: number;                   // 0, 1, 2, 3...
  prevHash: string;                // Hash của bản ghi trước đó
  hash: string;                    // Hash của chính bản ghi này
  timestamp: string;               // ISO 8601 UTC
  actorId: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: "question" | "exam" | "user" | "system" | "break_glass";
  targetId: string;
  payloadHash: string;             // SHA-256 của chi tiết payload
  metadata: Record<string, unknown>;
}
```

#### 5.3. Trình kiểm tra toàn vẹn định kỳ (Integrity Validator)
```typescript
export function verifyAuditChain(blocks: AuditBlock[]): { isValid: boolean; corruptedIndex?: number } {
  for (let i = 1; i < blocks.length; i++) {
    if (blocks[i].prevHash !== blocks[i - 1].hash) {
      return { isValid: false, corruptedIndex: i };
    }
    const computed = computeBlockHash(blocks[i]);
    if (blocks[i].hash !== computed) {
      return { isValid: false, corruptedIndex: i };
    }
  }
  return { isValid: true };
}
```

---

### 🔴 MUST-6: AI OPS PHẢI KẾ THỪA KỶ LUẬT TẦNG TRÍCH XUẤT

Ngăn chặn tuyệt đối việc nuốt lỗi (silent swallow), tràn rate limit, hoặc trôi dạt phiên bản prompt/model.

1. **Model Allowlist Cố Định**:
   - Model chính (Primary): `gemini-1.5-flash` / `gemini-2.5-flash`.
   - Cấm dùng model string tùy tiện hoặc fallback âm thầm sang model không kiểm soát.
2. **Sổ Tốc Độ Theo API Key (Rate Limit Ledger)**:
   - Thuật toán Token Bucket độc lập cho từng API Key: Tối đa **5 RPM** cho Free Tier và **60 RPM** cho Production Tier.
   - Khi chạm trần: Trả về trạng thái `429 RateLimitExceeded` kèm `retryAfterSeconds`, ghi log telemetry, không được treo luồng vô tận.
3. **Tem Phiên Chạy Bất Biến (Session Stamp)**:
   - Mỗi mẻ chạy AI Ops phải lưu kèm:
     `{ gitCommitHash: "ac4d085", promptVersion: "v2.1", temperature: 0.1, configHash: "sha256(params)" }`.
4. **Cách Ly Phản Hồi Thô (Raw Response Quarantine)**:
   - Khi Gemini trả về JSON sai cú pháp hoặc parse thất bại:
     - Ghi nguyên văn payload thô vào thư mục `quarantine/ai_raw/{jobId}.raw.txt`.
     - Bắn mã lỗi tường minh `AI_PARSE_CORRUPTED_RESPONSE`.
     - **Nghiêm cấm `catch (e) { return null; }` (Cấm nuốt lỗi)**.

---

### 🔴 MUST-7: XUNG ĐỘT AUTO-SAVE & CƠ CHẾ KHẨN CẤP GIỮA LÚC THI

#### 7.1. Chiến Lược Giải Quyết Xung Đột (Concurrency Control)
* Áp dụng **Server-Wins with Monotonic Sequence Counter**:
  * Mỗi lần Client gửi bản lưu tự động lên Server kèm số thứ tự tăng dần: `sequenceNumber = 1, 2, 3...` và `clientTimestamp`.
  * Server chỉ chấp nhận bản cập nhật nếu `req.sequenceNumber > current.sequenceNumber`. Nếu mạng trễ khiến bản lưu cũ đến sau bản lưu mới $\rightarrow$ Bị từ chối an toàn.
  * Heartbeat Ping: Định kỳ **45 giây/lần** Client gửi ping xác thực phiên và kiểm tra cờ hệ thống.

#### 7.2. Xử Lý Khi Có Lệnh Pause Submissions / Bảo Trì Khẩn Cấp
```
Admin kích hoạt Break-Glass / Pause Submissions
                    │
                    ▼
Heartbeat tiếp theo của Học Sinh nhận mã:
{ systemStatus: "PAUSED", maintenanceMode: true }
                    │
                    ▼
          Đóng Băng Phòng Thi
1. Timer đếm ngược dừng ngay lập tức (Freeze countdown)
2. Toàn bộ đáp án tại giây hiện tại được đóng băng & lưu snapshot
3. Server cấp 1 mã `ResumeToken` (thời hạn 24 giờ)
4. Màn hình hiện thông báo bảo trì chuyên nghiệp, không trừ giờ thi
                    │
                    ▼
Khi Admin tắt cờ bảo trì:
Học sinh dùng `ResumeToken` tiếp tục thi đúng số giây còn lại.
```

---

### 🔴 MUST-8: RE-GRADING KHÔNG ĐÈ SNAPSHOT (ADDITIVE SCORE REVISIONS)

**Nguyên tắc sống còn:** Lịch sử làm bài và điểm số thi ban đầu của học sinh là **bất biến tuyệt đối**. Khi một câu hỏi được sửa đáp án đúng:

```
Question v1 (Key A) ──► Sửa thành Question v2 (Key C)
                                │
                                ▼
                       Impact Analysis Engine
                       (Quét tất cả attempts chứa Q)
                                │
                                ▼
               KHÔNG GHI ĐÈ LÊN AttemptSnapshot.v1
                                │
                                ▼
              Sinh bản ghi Additive `ScoreRevision`:
              - attemptId: "att-001"
              - originalScore: 94
              - delta: +1.0
              - reason: "Sửa key câu 25 từ A -> C (v1 -> v2)"
              - approvedBy: "usr-admin-master"
              - status: "applied"
                                │
                                ▼
Điểm số công bố = originalScore + sum(approvedScoreRevisions.delta) = 95
```

---

## 3. NĂM NGUYÊN TẮC BỔ TRỢ (THE 5 SHOULDS)

1. **Tab-Switch Anti-Cheat**: Chỉ lưu cờ đếm `tabSwitchEvents: []` vào telemetry để phục vụ giám sát và hậu kiểm; **không tự động trừ điểm hay ép nộp bài** để tránh dương tính giả do thông báo hệ điều hành / trình duyệt.
2. **Readiness Index 110+**: Phổ điểm và tỷ lệ đỗ mục tiêu chỉ kích hoạt dự báo toán học khi số lượng mẫu đạt $N \ge 30$; dưới 30 mẫu hiển thị nhãn minh bạch: *"Dữ liệu sơ khởi (Cần tối thiểu 30 bài thi chuẩn hóa)"* kèm khoảng tin cậy $95\%$ Confidence Interval.
3. **Bảo Mật JWT**: Áp dụng Access Token (15 phút) + Refresh Token xoay vòng (7 ngày). Hành động khẩn cấp `revokeAllSessions` cần cơ chế xác nhận mật khẩu Master hoặc xác nhận kép.
4. **CDN Cache Key**: URL hình ảnh phân phối qua CDN bắt buộc mang version của câu hỏi:  
   `/cdn/questions/{questionId}/v{version}/fig_01.png` để tránh dính stale cache khi câu hỏi được sửa hình ở phiên bản mới.
5. **Regression Test CI**: Kết nối trực tiếp các fixture lỗi kinh điển từ đợt kiểm thử trích xuất (`_INCIDENT_3750_FRACTION_OVERLAP`, `_INCIDENT_IMGBUGS_CHART_RATIO`) vào bộ kiểm thử tự động của GitHub Actions / CI.

---

## 4. THỨ TỰ TRIỂN KHAI PHÁN QUYẾT (IMPLEMENTATION ROADMAP)

```text
GIAI ĐOẠN 1: ĐÓNG BĂNG HỢP ĐỒNG & INGESTION GATE
├── Đóng băng schema Input Package (manifest.json, bank.json, Images/)
└── Xây dựng IngestionGateService (5 Gate kiểm định + Leak Scanner)

GIAI ĐOẠN 2: LÕI DOMAIN & ENTITIES V2
├── Cập nhật Domain: QuestionVersion, StimulusCluster, QuestionOption (có image)
├── Cài đặt Luật chuẩn hóa điền đáp số Two-Pass Scoring
└── Xây dựng thực thể ScoreRevision (Additive Re-grading)

GIAI ĐOẠN 3: TẦNG ADAPTER & AUDIT CHUỖI BĂM
├── Atomic JsonRepository (ghi an toàn không race-condition)
└── Hash-Chained Audit Trail Adapter (mỗi block băm block trước)

GIAI ĐOẠN 4: ASSESSMENT ENGINE MVP (PHẦN 50 CÂU)
├── Áp dụng Auto-save Sequence Vector + ResumeToken khi Pause/Bảo trì
└── Kiểm thử luồng thi 50 câu chuẩn hóa trước khi scale lên 150 câu

GIAI ĐOẠN 5: AI OPS KỶ LUẬT & ACADEMIC ANALYTICS
├── Allowlist Model + Token Bucket 5 RPM + Raw Response Quarantine
└── Cohort Analytics với cỡ mẫu N >= 30 và Confidence Interval
```

---
*Tài liệu đã sẵn sàng trình Tech Lead phê duyệt chính thức trước khi bắt đầu viết code lõi.*
