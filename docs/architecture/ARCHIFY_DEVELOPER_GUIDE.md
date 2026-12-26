# QUY TRÌNH QUẢN TRỊ KIẾN TRÚC BẰNG SKILL ARCHIFY
## Hướng Dẫn Dành Cho Developer & Multi-Agent: Vận Hành Hệ Thống Không Cần Đọc Mò Source Code

---

## 1. VẤN ĐỀ CỐT LÕI & NGUYÊN TẮC "EVIDENCE-FIRST"

### A. Vấn nạn "Đọc mò mã nguồn" (Code-Scouring Anti-Pattern)
Trong các dự án phần mềm quy mô lớn (như nền tảng luyện thi HSA với hơn 10.000 dòng code, hàng ngàn câu hỏi JSON, và nhiều module phức tạp từ render KaTeX đến quản lý streak):
- **Đối với Developer:** Khi được giao một task mới (ví dụ: *"Sửa lỗi render công thức Toán trên Daily Quiz"*), dev thường mất 30–60 phút đọc lướt qua hàng chục file (`CleanTechHomePage.tsx`, `dailyQuizService.ts`, `latexHelper.ts`, `MathText.tsx`...) chỉ để hiểu dữ liệu đi từ đâu về đâu.
- **Đối với AI Agent:** Agent tự động chạy lệnh `read_file` hàng ngàn dòng, làm phình to context window (Context Bloat), tiêu tốn token vô ích, dễ quên các chỉ thị nghiệp vụ quan trọng và tạo ra các hiệu ứng phụ (side-effects) làm gãy code ở module khác.

### B. Giải pháp với Archify: "Kiến trúc kèm bằng chứng" (Evidence-Backed Diagrams)
Archify giải quyết triệt để vấn đề này bằng cách tạo ra các **sơ đồ HTML tương tác độc lập (Standalone Interactive HTML)**.
Khác với ảnh chụp hay sơ đồ tĩnh (PNG, Mermaid phẳng):
1. **Mỗi nút bấm / Thành phần (Node) bắt buộc gắn liền với tọa độ mã nguồn (`sources`):**
   Chỉ rõ file nào, dòng bắt đầu, dòng kết thúc. Khi mở file HTML, rê chuột hoặc click vào một thành phần, hệ thống hiển thị chính xác lát cắt code chịu trách nhiệm.
2. **Độc lập và trực quan:**
   Chạy trực tiếp trên trình duyệt, có hỗ trợ giao diện Sáng/Tối (Light/Dark), chuyển động luồng dữ liệu (Live Motion), tìm kiếm thành phần và lọc theo ranh giới module (Boundaries).
3. **Mục tiêu tối thượng:**
   **Bất kỳ lập trình viên hay Sub-Agent nào chỉ cần mở 01 file HTML của Archify là nắm trọn vẹn 100% kiến trúc, biết chính xác cần sửa ở dòng nào mà không cần đọc lướt bất kỳ dòng code thừa nào.**

---

## 2. BẢNG PHÂN LOẠI SƠ ĐỒ THEO MỤC TIÊU (TYPE ROUTER)

Tùy vào câu hỏi kỹ thuật cần giải quyết, chọn đúng loại sơ đồ trong Archify:

| Loại sơ đồ | Khi nào sử dụng? | Mục tiêu giúp người đọc không cần đọc code |
|---|---|---|
| `architecture` | Thành phần, dịch vụ, ranh giới client/server, lưu trữ dữ liệu. | Biết module nào nằm ở Client Component, module nào nằm ở Service hoặc Database. |
| `workflow` | Quy trình người dùng, các bước làm bài, kiểm duyệt, chấm điểm. | Hiểu các bước nghiệp vụ từ lúc thí sinh nhấn "Chấm điểm" đến khi lưu XP. |
| `sequence` | Trình tự gọi hàm, API request/response, bắt sự kiện (`event bus`). | Thấy rõ thứ tự hàm nào gọi hàm nào, async hay sync. |
| `dataflow` | Luồng biến đổi dữ liệu (Pipeline, Parsing, Transformation). | Theo dõi chuỗi biến đổi từ raw JSON $\to$ chuỗi KaTeX $\to$ DOM render. |
| `erd` | Cấu trúc dữ liệu, quan hệ khóa chính/ngoại giữa các thực thể. | Nắm trọn schema ngân hàng đề, phiên làm bài mà không cần mở file JSON lớn. |
| `explainer` | Giải thích một quyết định kiến trúc, so sánh giải pháp, bàn giao task. | Tạo một trang báo cáo tóm tắt 1 trang (One-Page Explainer) có kết luận trước. |

---

## 3. QUY TRÌNH 4 BƯỚC TẠO SƠ ĐỒ CHO DEVELOPER

### Bước 1: Khởi tạo thư mục và xác định phạm vi
Mỗi sơ đồ kiến trúc mới phải được đặt trong thư mục riêng biệt theo định dạng:
`.archify/<type>-<tên-chủ-đề>-<YYYYMMDD-HHMMSS>/`

Ví dụ:
`.archify/workflow-daily-quiz-flow-20261102-180000/`

### Bước 2: Thu thập bằng chứng mã nguồn (Map Slice & Trace Evidence)
Không cần đọc hết toàn bộ file, chỉ đọc 20–40 dòng tại các điểm nối quan trọng:
1. **Điểm đón nhận tương tác (Trigger/Entry Point):** Ví dụ hàm `handleOptionSelect` trong `CleanTechHomePage.tsx`.
2. **Điểm xử lý logic (Service/Engine):** Ví dụ hàm `isAnswerCorrect` trong `scoringHelper.ts`.
3. **Điểm lưu trữ hoặc đồng bộ state (Side-Effect/Storage):** Ví dụ hàm `triggerDailyCheckIn` ghi vào `localStorage` và bắn sự kiện `hsa_streak_updated`.

Ghi lại chính xác: `path`, `line`, `end_line`.

### Bước 3: Soạn thảo file `candidate.json`
Tạo file `candidate.json` trong thư mục vừa tạo. 

Ví dụ cấu trúc chuẩn cho luồng **Daily Quiz & Đồng bộ Streak**:

```json
{
  "meta": {
    "title": "HSA Daily Quiz & Streak Synchronization Flow",
    "description": "Luồng tương tác câu hỏi hàng ngày, chấm điểm tự động và đồng bộ chuỗi học tập",
    "quality_profile": "showcase"
  },
  "nodes": [
    {
      "id": "ui-quiz-card",
      "label": "Giao diện Câu hỏi Daily Quiz",
      "kind": "component",
      "role": "Trình diễn câu hỏi, nhận phương án trắc nghiệm hoặc đáp án điền số",
      "sources": [
        { "path": "src/components/home/CleanTechHomePage.tsx", "line": 568, "end_line": 775 }
      ]
    },
    {
      "id": "scoring-engine",
      "label": "Hệ thống Chấm điểm Đa dạng",
      "kind": "service",
      "role": "Đối chiếu đáp án trắc nghiệm hoặc chuẩn hóa số nguyên/thập phân",
      "sources": [
        { "path": "src/lib/scoringHelper.ts", "line": 20, "end_line": 85 }
      ]
    },
    {
      "id": "streak-bus",
      "label": "Streak Event Bus & LocalStorage",
      "kind": "store",
      "role": "Lưu mảng ngày điểm danh, tăng số câu đúng và phát sự kiện đồng bộ toàn trang",
      "sources": [
        { "path": "src/components/home/CleanTechHomePage.tsx", "line": 220, "end_line": 263 }
      ]
    },
    {
      "id": "math-compiler",
      "label": "Bộ Biên dịch LaTeX & Phục hồi Thẻ",
      "kind": "service",
      "role": "Tách token bảo vệ thẻ HTML, biên dịch công thức toán học KaTeX an toàn",
      "sources": [
        { "path": "src/lib/latexHelper.ts", "line": 25, "end_line": 110 }
      ]
    }
  ],
  "edges": [
    {
      "from": "ui-quiz-card",
      "to": "scoring-engine",
      "label": "Gửi đáp án (fillValue / optId)"
    },
    {
      "from": "scoring-engine",
      "to": "streak-bus",
      "label": "Nếu đúng: Kích hoạt check-in & +20 XP"
    },
    {
      "from": "ui-quiz-card",
      "to": "math-compiler",
      "label": "Biên dịch nội dung đề & lời giải"
    }
  ]
}
```

### Bước 4: Biên dịch và kiểm định tự động (Finalize)
Chạy lệnh biên dịch bằng Node.js qua Archify CLI:

```bash
node "C:\Users\Admin\.gemini\config\skills\archify\bin\archify.mjs" finalize workflow candidate.json daily-quiz-architecture.html --repo-root . --quality showcase --json
```

**Cơ chế bảo vệ chất lượng tự động của Archify:**
- **Validate Gate:** Kiểm tra schema, đảm bảo không có trường thừa hoặc thiếu logic.
- **Provenance Check:** Xác minh các đường dẫn `sources` thực sự tồn tại trong repository.
- **Browser Check:** Tự động mở trình duyệt ngầm (Headless Browser) để kiểm tra giao diện không bị tràn khung (viewBox overflow), không đè chữ, không rối dây liên kết.
- Kết quả trả về là một file `.html` hoàn chỉnh, mở được trên mọi trình duyệt mà không cần cài thêm bất kỳ extension nào.

---

## 4. GIAO THỨC CHUYỂN GIAO CHO AGENT (AGENT HANDOFF PROTOCOL)

Khi một AI Agent nhận nhiệm vụ mới trong codebase, hãy sử dụng **Prompt mẫu** dưới đây để ngăn Agent đọc lan man:

```markdown
### NHIỆM VỤ: [Tên nhiệm vụ cần xử lý]

QUY TẮC ĐỌC MÃ NGUỒN (BẮT BUỘC):
1. Không được quét (grep/find) toàn bộ codebase hoặc tự ý nạp các file hàng ngàn dòng.
2. Hãy mở file workflow kiến trúc Archify chuẩn tại: 
   `E:\hsa-practice-platform\docs\architecture\hsa-web-workflow.html` 
   (hoặc đọc file `.archify/workflow-hsa-web-platform-20261217-204050/candidate.json`).
3. Đọc kỹ các node liên quan đến nhiệm vụ này và chỉ mở đúng các dải dòng (line ranges) được ghi trong mục `sources`.
4. Sau khi hoàn thành việc chỉnh sửa, kiểm tra lại luồng trên sơ đồ để đảm bảo không làm đứt gãy liên kết của các node phụ thuộc.
```

---

## 5. TỔ CHỨC LƯU TRỮ VÀ TRA CỨU TRONG DỰ ÁN

Để toàn bộ team dev và các agent có thể dùng chung, cấu trúc tài liệu kiến trúc được chuẩn hóa như sau:

```
E:\hsa-practice-platform\
├── docs\
│   └── architecture\
│       ├── ARCHIFY_DEVELOPER_GUIDE.md        # Tài liệu hướng dẫn này
│       ├── hsa-web-workflow.html             # [CHÍNH THỨC] Sơ đồ workflow web chuyển giao dự án
│       ├── visual-index.html                 # Trang mục lục liên kết tất cả sơ đồ HTML
│       └── diagrams\
│           ├── exam-engine.architecture.html # Sơ đồ lõi phòng thi & nộp bài
│           ├── daily-quiz.workflow.html      # Sơ đồ câu hỏi hàng ngày & streak
│           ├── latex-render.dataflow.html    # Sơ đồ pipeline xử lý KaTeX & Markdown
│           └── question-bank.erd.html        # Sơ đồ quan hệ ngân hàng câu hỏi
```

---

## 6. TÓM TẮT NGUYÊN TẮC VÀNG
1. **Một sơ đồ tốt là sơ đồ có tọa độ mã nguồn:** Đừng bao giờ vẽ một cái hộp trên sơ đồ mà không biết nó nằm ở dòng nào trong code.
2. **Xem sơ đồ trước, mở code sau:** 10 giây nhìn sơ đồ luồng dữ liệu tương đương với 30 phút đọc mò mã nguồn.
3. **Cập nhật sơ đồ khi tái cấu trúc:** Khi refactor di dời hàm hoặc tách file, cập nhật lại trường `sources` trong `candidate.json` và chạy lại lệnh `finalize`.
