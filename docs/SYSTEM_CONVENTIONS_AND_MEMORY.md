# TÀI LIỆU KÝ ỨC HỆ THỐNG VÀ QUY CHUẨN KIẾN TRÚC BẤT BIẾN
## (HSA MASTER — SYSTEM CONVENTIONS & PERSISTENT MEMORY)

> **Mục tiêu tài liệu:** Lưu trữ vĩnh viễn toàn bộ tri thức kỹ thuật, các bài học kinh nghiệm, quy chuẩn thiết kế, công thức toán học và cạm bẫy môi trường đã được kiểm chứng thực tế qua toàn bộ lịch sử phát triển nền tảng HSA Master.
> **Đối tượng áp dụng:** Bắt buộc cho mọi AI Agent (Antigravity, Cursor, Claude Code, GitHub Copilot...) và kỹ sư tham gia tiếp quản phiên làm việc.

---

## 1. BẢN ĐỒ QUY TẮC HIỆU LỰC (SOURCE OF TRUTH REGISTRY)

Hệ thống được vận hành trên 7 quy chuẩn chính thức tại `.agents/rules/`:

| Thứ Tự | Tên Quy Tắc | Phạm Vi Áp Dụng | Vai Trò & Quyền Hạn |
| :---: | :--- | :--- | :--- |
| **0** | [`hsa-web-workflow.html`](architecture/hsa-web-workflow.html) | **Chuyển giao dự án & Luồng Web** | **Điểm vào bắt buộc khi bàn giao.** Sơ đồ Archify chuẩn cho toàn bộ luồng CBT, Auth/RBAC, Thông báo & DB (`.archify/workflow-hsa-web-platform-20261217-204050/candidate.json`). |
| **1** | [`SVG_RENDER_RULES.md`](../.agents/rules/SVG_RENDER_RULES.md) | **Đồ họa minh họa (Vector SVG)** | **Nguồn sự thật tối cao về hình vẽ.** 100% nhị phân đen trắng `#000000`/`#ffffff`, 10 cổng kiểm tra tự động G1–G10, `figure_spec`, chống lộ đáp án `solution_tokens`. |
| **2** | [`hsa-monochrome-svg-standard.md`](../.agents/rules/hsa-monochrome-svg-standard.md) | **Đồ họa tóm lược & Hình 3D** | Quy chuẩn phân cấp nét vẽ 4 cấp độ, mô hình 3 nét kẻ, ngắt nét thấy/khuất. |
| **3** | [`clean-tech-design-system.md`](../.agents/rules/clean-tech-design-system.md) | **Giao diện & Design Tokens** | Bảng màu 60-30-10 Clean Tech Studio (`#F8FAFC`, `#FFFFFF`, `#2563EB`, `#10B981`, `#0F172A`), viền đổ bóng đa tầng mềm, typography 2 font. |
| **4** | [`hsa-exam-structure.md`](../.agents/rules/hsa-exam-structure.md) | **Khung Đề thi & Timer ĐHQGHN** | 150 câu / 195 phút, 3 phần độc lập, 35 MCQ + 15 điền số ở Phần 1, 5 chùm x 5 câu ở Phần 2, tự chọn B1 (Khoa học 3 môn) hoặc B2 (Tiếng Anh). |
| **5** | [`hsa-solution-pedagogy.md`](../.agents/rules/hsa-solution-pedagogy.md) | **Soạn thảo lời giải (Chuẩn Sếp Huỳnh)** | 3 khối (`Phương pháp`, `Lời giải chi tiết`, `Kết luận`), công thức toán xuống dòng độc lập `$$...$$`, thuần Việt 100%, cấm tiếng Anh chêm, ưu tiên $Oxyz$. |
| **6** | [`hsa-question-authoring-defects.md`](../.agents/rules/hsa-question-authoring-defects.md) | **Kiểm định chất lượng câu hỏi** | Phòng chống 6 nhóm dị tật (lỗi escape `\r\right)`, `ight)`, nhồi bài đọc vào `groupInstruction`, khuyết ảnh) kèm checklist 8 bước. |
| **7** | [`hsa-student-ux-standards.md`](../.agents/rules/hsa-student-ux-standards.md) | **Trải nghiệm học sinh** | Chống flex công nghệ nội bộ (dùng tên môn học chuẩn, cấm ghi "Toán 3D", "TikZ"), bản sắc bàn học toán `math-grid-paper`, trắc nghiệm 2 cột. |

---

## 2. BIA TƯỞNG NIỆM TRI THỨC ĐÃ BÃI BỎ (DEAD KNOWLEDGE TOMBSTONE)

Tuyệt đối **KHÔNG** quay lại các định dạng sau vì đã bị bãi bỏ hoàn toàn:
* ❌ **CẤM màu đỏ rượu Fervid Burgundy (`#240B0F`, `#821A2C`):** Toàn bộ giao diện đã chuyển sang Clean Tech Studio / Light Academic.
* ❌ **CẤM màu xanh ngọc đậm HSARoom Emerald (`#0B3B24`):** Đồ họa đề thi đã chuyển hẳn sang 100% nhị phân đen trắng mực in SGK chuẩn.
* ❌ **CẤM cắt ảnh raster PNG 1024px tại thư mục tĩnh (`public/images/exams/`):** Gây mờ vỡ nét trên mobile và tốn ổ đĩa. Toàn bộ hình vẽ bắt buộc dùng vector SVG nhúng trực tiếp.
* ❌ **CẤM các thư mục template rác:** `.agents/rules/python/` đã chuyển vào `archive/`.

---

## 3. QUY CHUẨN ĐỒ HỌA SVG & CÔNG THÁI HỌC KÍCH THƯỚC (FOLD DISCIPLINE)

### 3.1. Bảng Kích thước & Tỉ lệ Khung hình Chuẩn 5 Dạng
Mỗi loại hình có tỉ lệ `viewBox` và giới hạn `max-width` tương ứng:

1. **Đồ thị hàm số & Giải tích (Parabol, bậc 3, phân thức):**
   * `viewBox="0 0 460 320"` | `style="max-width: 420px;"` | Tỉ lệ $16:11$ | Chiều cao hiển thị: $240\text{px} - 280\text{px}$.
2. **Hình học không gian 3D (Khối chóp, lăng trụ, nón, trụ, cầu):**
   * `viewBox="0 0 480 380"` | `style="max-width: 440px;"` | Tỉ lệ $4:3$ | Chiều cao hiển thị: $280\text{px} - 320\text{px}$.
3. **Bảng biến thiên / Bảng xét dấu (Dáng ngang dẹt):**
   * `viewBox="0 0 560 180"` | `style="max-width: 540px;"` | Tỉ lệ $28:9$ | Chiều cao hiển thị: $140\text{px} - 160\text{px}$ (tiết kiệm 50% chiều cao).
4. **Biểu đồ thống kê & Xử lý số liệu (Cột, đường, tròn):**
   * `viewBox="0 0 520 320"` | `style="max-width: 480px;"` | Tỉ lệ $16:10$ | Chiều cao hiển thị: $240\text{px} - 270\text{px}$.
5. **Sơ đồ sóng cơ, Mạch điện & Thí nghiệm:**
   * `viewBox="0 0 500 260"` | `style="max-width: 460px;"` | Tỉ lệ $25:13$ | Chiều cao hiển thị: $200\text{px} - 230\text{px}$.

### 3.2. Bất biến Kỹ thuật SVG
* **Kỷ luật nếp gấp di động (Fold Discipline):** Chiều cao hiển thị của hình luôn $\le 320\text{px}$ trên màn hình di động $385\text{px}$ để đảm bảo **Thân đề + Hình vẽ + Cả 4 phương án [A], [B], [C], [D]** cùng hiển thị trên 1 màn hình đầu tiên mà không bị trôi trang.
* **Công thức cỡ chữ toán học:** $\text{font-size} \ge 11 \times \dfrac{W_{\text{viewBox}}}{340}$ (chữ không nhỏ dưới $11\text{px}$ khi co về điện thoại).
* **Bảo vệ nhãn (Halo anti-collision):** Mọi `<text>` bắt buộc có `paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round"`.
* **Chấm đỉnh:** Bán kính cố định $r = 2.0$ (tối đa $2.5$), cấm vẽ chấm to thô $r=3.5-4.0$.
* **Font duy nhất:** `'Times New Roman', 'KaTeX_Main', serif`.
* **CẤM:** Thuộc tính `height="auto"` trực tiếp trên thẻ `<svg>` (gây lỗi phình 800px). Bắt buộc dùng `style="height: auto; max-width: ...;"`.
* **Dung lượng tệp:** $\le 12\text{ KB}$/hình.

---

## 4. KÝ ỨC NỀN TẢNG VỀ CASIO & RÀNG BUỘC DỮ LIỆU ĐỀ THI

### 4.1. Quy chuẩn Thẻ Casio (`casio-tag-spec.md`)
Hỗ trợ tự động hóa việc hiển thị màn hình Casio fx-580VNX song song với đồ thị giải tích thông qua tag cú pháp:
```text
[add_img_pair: VERIFIED | Bảng giá trị u(x) = x² – 1 và dáng đồ thị | x*x-1 | -3 | 3 | 1 | 0 | u(x)]
```
Agent tự động nhận diện tag này để sinh cặp hình: màn hình bảng số liệu TABLE bên trái và đồ thị giải tích bên phải.

### 4.2. Bộ Ràng buộc Ghép Đề & Soạn Đề (`EXAM_ASSEMBLY_CONSTRAINTS.md`)
* **Lọc sạch mã rác OCR:** Tự động xóa sạch các chuỗi định danh nội bộ: `(id: 246428)`, `[[ ]]`, `__PAGE_BREAK__`.
* **Sửa lỗi âm tiết tiếng Việt bị xé dấu:** Tự động sửa các lỗi OCR xé từ: `t ổ chức` $\to$ `tổ chức`, `v ề` $\to$ `về`, `v ới` $\to$ `với`, `T rung tâm` $\to$ `Trung tâm`.
* **Cấm khoảng trắng trong thẻ HTML:** `<u >` hay `< / u >` bị cấm tuyệt đối vì ký tự `<` sẽ phá vỡ bộ phân tích bất đẳng thức toán học.
* **Chuẩn hóa Vectơ:** Toàn bộ vectơ 2 điểm phải là `\overrightarrow{AB}`, không dùng `\vec{AB}`.

### 4.3. Kiến trúc Lục giác (Hexagonal Architecture - ADR 0001 & 0002)
* Tách biệt 100% logic nghiệp vụ khảo thí (chấm điểm, phân tích ma trận năng lực, tính điểm mục tiêu) ra khỏi tầng hiển thị Next.js.
* Mọi tính toán nằm trong các pure functions có thể kiểm thử tự động (Unit Test).

---

## 5. PHÒNG NGỪA 6 NHÓM DỊ TẬT KATEX & MA TRẬN ĐỀ THI

1. **Dị tật TeX Escape:** Ký hiệu `\right)` trong chuỗi JSON phải luôn có 2 gạch chéo `\\right)`. Quét regex `/(^|[^a-zA-Z\\])ight[)\]}|.]/` phải luôn trả về 0 kết quả (chống mã điều khiển Carriage Return `\r\right)`).
2. **Dị tật Công thức nhiều dòng:** Mọi khối `$$...$$` có dấu xuống dòng `\\` bắt buộc bọc trong `\begin{aligned} ... \end{aligned}`.
3. **Dị tật Ngữ liệu Đọc hiểu:** Cấm nhồi toàn bộ bài trích vào `groupInstruction`. Bắt buộc phân tách 3 trường:
   * `passageTitle`: Nhãn ngắn $\le 60$ ký tự (ví dụ: `"Tuyên ngôn Độc lập - Hồ Chí Minh"`).
   * `groupInstruction`: 1 câu chỉ dẫn duy nhất (ví dụ: `"Dựa vào thông tin dưới đây để trả lời các câu hỏi từ 16 đến 20:"`).
   * `sharedPassage`: Chứa nội dung văn bản thuần túy.
4. **Dị tật Ma trận Đề:** Phần 1 Tư duy Định lượng bắt buộc có đúng 35 câu trắc nghiệm 4 lựa chọn + 15 câu điền số ngắn.

---

## 6. CẠM BẪY MÔI TRƯỜNG LỆNH (SHELL & TOOL TRAPS)

1. **Bẫy PowerShell String Interpolation trên Windows:**
   * PowerShell tự động nuốt các ký tự `$1`, `$math`, `\\` trong câu lệnh `node -e "..."`.
   * **Giải pháp bắt buộc:** Luôn tạo tệp script `.js` trong thư mục `scripts/` rồi chạy bằng `node scripts/...`.
2. **Cú pháp chụp ảnh Chromium Headless chuẩn:**
   * Không dùng `chrome.exe --screenshot=...` trực tiếp trong chuỗi lệnh vì dễ bị đứt tiến trình.
   * Sử dụng PowerShell `Start-Process ... -Wait`:
     ```powershell
     Start-Process "C:\Program Files\Google\Chrome\Application\chrome.exe" `
       -ArgumentList "--headless", "--disable-gpu", "--screenshot=path\to\shot.png", "--window-size=1280,2400", "file:///path/to/page.html" -Wait
     ```
3. **Kiến trúc 2 Tầng Remote (Dev Test vs Product) & Quy chuẩn Triển khai:**
   * Hệ thống áp dụng cơ chế cô lập an toàn giữa bản thử nghiệm và bản chính thức:
     * **Remote `dev-test`:** `https://github.com/aprotm/learningroom1.git` — Bản thử nghiệm. Toàn bộ tính năng mới, sửa lỗi và cập nhật được đẩy lên đây:
       ```bash
       git push dev-test main
       ```
     * **Remote `origin` (Product):** `https://github.com/aprotm/learningroom.git` — Bản chính thức. Bảo vệ nguyên vẹn 100%, tuyệt đối KHÔNG push tự động. **Chỉ push khi có lệnh phê duyệt chính thức**:
       ```bash
       git push origin main
       ```
   * ❌ **CẤM:** Tuyệt đối không đẩy song song cả 2 remote cùng lúc mà chưa qua giai đoạn phê duyệt trên `dev-test`.
   * **Tra cứu nhanh lệnh đồng bộ:**
     * Kiểm tra remote: `git remote -v`
     * Đẩy bản thử nghiệm: `git push dev-test main`
     * Kéo bản thử nghiệm về local: `git pull dev-test main`
     * Đẩy vào bản chính thức (sau phê duyệt): `git push origin main`

---

## 7. NHẬT KÝ THAY ĐỔI & TRẠNG THÁI TÍNH NĂNG (FEATURE PROGRESSION & ROADMAP)

### 7.1. Cột mốc hoàn thành (Commit `35a3fbb`)
1. **Bảo mật tài khoản Quản trị:** Mật khẩu admin đã cập nhật thành `18121812aB` (hash chuẩn bcrypt trong `users.json` và `db.ts`).
2. **Thông suốt Iframe Preview:** Xóa bỏ header `X-Frame-Options: SAMEORIGIN` trong `next.config.ts` để triệt tiêu tình trạng chặn cross-origin khiến webview bị đơ/không tương tác được.
3. **Tương tác Bộ tính điểm mục tiêu (`TargetScoreCalculator.tsx`):**
   * Nút stepper `[ - ]` và `[ + ]` kích thước `w-9 h-9` (36px), icon `w-4 h-4`, phản hồi nảy `active:scale-90`.
   * Bổ sung click trực tiếp lên thanh tiến trình 3 phần (Toán / Văn / Tự chọn) để nhảy điểm ngay.
   * Thêm viền nhấn `ring-2 ring-emerald-400` và cuộn mượt xuống bảng điểm chuẩn khi chọn trường đại học.
4. **Chuẩn hóa tài nguyên:** Thay thế các đường dẫn hỏng bằng symlink tương đối trong `public/images/`.

### 7.2. Kế hoạch Nâng cấp UX "Admin Studio" (Chuẩn bị triển khai)
1. **Optimistic In-Place Update (Bảo toàn vị trí cuộn 100%):** Không unmount hay reload danh sách câu hỏi khi thao tác; đổi trạng thái và màu badge ngay tại chỗ trong 16ms, triệt tiêu hoàn toàn hiện tượng giật trang lên đầu.
2. **Quarantine Modal (Màn hình xác nhận cô lập):** Modal hiển thị trích đoạn câu hỏi, cảnh báo ẩn khỏi phòng thi, kèm bộ chọn nhanh lý do (sai đề, lệch key, lỗi KaTeX, khuyết hình...).
3. **Multi-Choice & Floating Bulk Action Bar:** Checkbox từng câu kèm thanh công cụ nổi bo tròn ở chân màn hình để thực hiện tác vụ hàng loạt: cô lập, đánh dấu đã khắc phục hoặc bác bỏ.

---

## 8. QUY CHUẨN GIẢI ĐỀ TỰ ĐỘNG QUY MÔ LỚN (LARGE-SCALE SOLVER & API THROUGHPUT)

### 8.1. Thách thức Nút thắt Cổ chai (API Bottleneck) khi Xử lý 1000+ Câu
* **Đặc tính thời gian thực thi:** Khi chạy tuần tự `1 request / câu`, mỗi câu hỏi mất trung bình $\approx 3.5\text{s}$ (gồm khứ hồi mạng, sinh token CoT, đối soát lược đồ JSON, ghi tệp đĩa). Với tập 1,218 câu (`E3CTV`) hoặc 787 câu (`EMP`), tổng thời gian lên tới $70 - 80\text{ phút}$.
* **Bản chất giới hạn Rate Limit của Google Cloud / AI Studio:**
  * Free Tier áp đặt hạn mức **15 RPM (Requests Per Minute)** tính theo cấp độ **GCP Project**, KHÔNG tính riêng theo từng API key nếu các key đó cùng chung một dự án.
  * Việc nạp 10 key chung project vào bộ luân chuyển (Round-robin) chỉ giúp chia tải token hạn mức ngày (RPD), hoàn toàn không né được lỗi `HTTP 429 ResourceExhausted` khi bứt tốc RPM.
  * Muốn tăng throughput thực sự mà không bị 429: Các key phải thuộc các GCP Project độc lập khác nhau, hoặc sử dụng tài khoản thanh toán Pay-As-You-Go (1000 RPM).

### 8.2. Chiến lược Phân luồng Prompt theo Nhóm Môn (Subject Dispatch Strategy)
1. **Môn Toán học & Tư duy Định lượng (Toán):**
   * **BẮT BUỘC giữ nguyên chế độ gọi đơn lẻ 1-to-1 prompt** (1 câu hỏi / 1 request API).
   * **Lý do chuyên môn:** Môn Toán yêu cầu chuỗi suy luận sâu (Chain-of-Thought), tính toán đại số ma trận, giải phương trình tham số, kiểm tra điều kiện xác định và bố cục KaTeX độc lập giữa 2 dòng trống. Việc gộp batch nhiều câu Toán sẽ gây loãng context, suy giảm chỉ số IQ mô hình và cắt cụt công thức.
2. **Môn Định tính (Tiếng Anh, Lịch sử, Địa lí, Lý thuyết KHTN):**
   * **Cho phép áp dụng Batch Prompting (3 - 5 câu / 1 request API)**.
   * **Lợi ích thực tế:** Giảm số lượt gọi mạng từ $60\% - 70\%$, tăng tốc độ xử lý gấp $3\times - 4\times$, ở mức $5$ request/phút (cực kỳ an toàn với trần 15 RPM) mà vẫn đảm bảo 100% độ chính xác cho các câu trắc nghiệm định tính hoặc điền từ vựng.

---

## 9. QUY CHUẨN KIẾN TRÚC & CHUẨN SƯ PHẠM HSI v1.0 (QUALITY GATES & SOLVER)

### 9.1. Ba Chế độ Sư phạm Thích ứng (`pedagogical_mode`)
Hệ thống giải đề tuân thủ nghiêm ngặt lược đồ `schemas/hsi_solution.schema.json` với 3 chế độ:
1. **Chế độ Cô đọng (`concise` — Mức độ 1-2: Nhận biết, Thông hiểu):**
   * Giải thích trực diện quy tắc ngữ pháp, ngữ nghĩa hoặc định luật cốt lõi trong `2 - 5` dòng.
   * Không chia bước giả tạo (`Bước 1`, `Bước 2`), không nhồi nhét văn mẫu Casio khi không có giá trị thực chiến.
2. **Chế độ Từng bước Tường minh (`step_by_step` — Mức độ 3-5: Vận dụng, Vận dụng cao):**
   * Chỉ rõ dấu hiệu nhận biết ("tại sao chọn hướng giải này") trong `method_summary`.
   * Chia thành các bước logic có thứ tự; công thức trọng tâm đặt trong khối `$$...$$` độc lập giữa 2 dòng trống.
   * Bắt buộc giữ và kiểm tra đầy đủ điều kiện xác định làm thay đổi tập nghiệm.
3. **Chế độ Từ chối Chẩn đoán (`diagnostic_refusal` — Đề lỗi, thiếu dữ kiện, khuyết bài đọc/hình ảnh):**
   * **CẤM ÉP CHỌN ĐÁP ÁN:** Khi đề bài thiếu bài đọc (`shared_passage`), thiếu hình vẽ, hoặc dữ kiện mâu thuẫn, solver từ chối chọn gượng một phương án A-D.
   * Ghi nhận mã lỗi trong `diagnosis`, đặt `final_answer.refused_forced_choice = true`, `correctAnswerId: ""`, và giữ trạng thái `NEEDS_REVIEW` hoặc `FAILED` (tuyệt đối không `VERIFIED`).

### 9.2. Các Bản vá Lõi Đã Kiểm chứng (Gate 6, Gate 8, Pipeline Sync)
1. **Gate 6 & Gate 8 cho Môn Tiếng Anh (`short_answer`):**
   * Cho phép đáp án điền từ/cụm từ tiếng Anh (`/^[A-Za-z0-9\s\-',/()]+$/`), tiếp nhận các giá trị như `CONSUMPTION`, `popularity`, `illnesses`.
   * Các môn Toán học và KHTN tiếp tục bị giới hạn ngặt nghèo bởi regex số/phân số (`numOrFracRegex`).
2. **Gate 6 cho Diagnostic Refusal:**
   * Cho phép `correctAnswerId: ""` khi `isDiagRefusal === true`, không kích hoạt lỗi định dạng trắc nghiệm A/B/C/D.
3. **Cơ chế Cách ly Hai tầng (Dual-Sync Quarantine):**
   * Trong `book_pipeline_manager.js`, các câu hỏi `isDiagnosticRefusal === true` được an toàn giữ lại trong thư mục `Needs_Solution/` với log thông tin `[i]`, cấm tuyệt đối đồng bộ sang thư mục `Ready/`.

### 9.3. Bất biến Ngôn ngữ, KaTeX và Tính Trung thực
* **Thuần Việt 100% & Chống AI Slop:** Cấm tuyệt đối từ ngữ sáo rỗng (`delve`, `robust`, `seamless`, `theo công thức bản chất SGK`, `theo định nghĩa`, `dễ thấy rằng`), cấm chêm tiếng Anh thừa thãi (`Telescoping` $\to$ `Triệt tiêu sai phân` / `Khử liên tiếp từng cặp`, `Normalizing` $\to$ `Chuẩn hóa số liệu`).
* **Cấm 100% Emoji & Icon:** Tuyệt đối không dùng emoji hoặc icon trang trí trong toàn bộ lời giải và văn bản kiểm định.
* **KaTeX Web-Safe:** Tổng số ký tự `$` chưa thoát phải luôn chẵn; không lồng `$` trong `$$...$$`; vectơ dùng `\overrightarrow{AB}`; góc dùng `\widehat{BAC}` hoặc `\angle A`; khối display nhiều dòng dùng `\begin{aligned}`.

---

## 10. QUY TRÌNH KIỂM THỬ ĐỐI KHÁNG & ĐỒNG BỘ SONG SONG (DUAL-REPO SYNC)

### 10.1. Kỷ luật Đồng bộ Byte-for-Byte giữa Hai Kho Mã
* Mã nguồn `e:\testcapture` (Development) và `E:\hsa-practice-platform` (Production Platform) phải đồng bộ tuyệt đối về nội dung file (`scripts/engine/hsa_qa_tester_engine.js`, `scripts/scanner_exam_linter.js`, `scripts/engine/book_pipeline_manager.js`, `tests/hsi-edge-case-risks.test.js`, `reports/risk_report.md`).
* Mọi thay đổi kỹ thuật trên một kho phải được sao chép và xác thực tính toàn vẹn (bằng SHA-256 hoặc `fc.exe /b`) sang kho còn lại trước khi kết thúc phiên.

### 10.2. Bộ Bài Kiểm Tra Hồi quy Toàn diện (Regression Gatekeeper)
Trước khi bàn giao hoặc đẩy mã lên nhánh thử nghiệm `dev-test`, bắt buộc chạy qua 3 bài kiểm định:
1. **Unit & Integration Suite (19 suites, 82 tests):**
   ```powershell
   node --test tests/hsi-*.test.js tests/contact-sheet-and-gates.test.js
   ```
2. **Opaque-Box E2E Suite (16 Features F1-F16, 190 tests):**
   ```powershell
   node tests/e2e_hsi/run_e2e.js
   ```
3. **Edge-Case Risk Suite (3 suites, 13 tests):**
   ```powershell
   node --test tests/hsi-edge-case-risks.test.js
   ```

### 10.3. Kỷ luật Bảo mật Khóa API (Secret Hygiene)
* Tuyệt đối không bao giờ in, log hoặc commit raw Gemini API keys ra terminal, file log, file báo cáo markdown hay git tracking.
* Cơ chế Key Pool phải tự động ẩn các ký tự bí mật (`redactedKey`), bảo vệ an toàn cho hệ thống.
