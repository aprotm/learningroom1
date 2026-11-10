# TÀI LIỆU KÝ ỨC HỆ THỐNG VÀ QUY CHUẨN KIẾN TRÚC BẤT BIẾN
## (HSA MASTER — SYSTEM CONVENTIONS & PERSISTENT MEMORY)

> **Mục tiêu tài liệu:** Lưu trữ vĩnh viễn toàn bộ tri thức kỹ thuật, các bài học kinh nghiệm, quy chuẩn thiết kế, công thức toán học và cạm bẫy môi trường đã được kiểm chứng thực tế qua toàn bộ lịch sử phát triển nền tảng HSA Master.
> **Đối tượng áp dụng:** Bắt buộc cho mọi AI Agent (Antigravity, Cursor, Claude Code, GitHub Copilot...) và kỹ sư tham gia tiếp quản phiên làm việc.

---

## 1. BẢN ĐỒ QUY TẮC HIỆU LỰC (SOURCE OF TRUTH REGISTRY)

Hệ thống được vận hành trên 7 quy chuẩn chính thức tại `.agents/rules/`:

| Thứ Tự | Tên Quy Tắc | Phạm Vi Áp Dụng | Vai Trò & Quyền Hạn |
| :---: | :--- | :--- | :--- |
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
* **Khoảng cách nhãn tọa độ (Coordinate Clearance):** Số đo tọa độ ($O, 1, 2$) và vạch chia phải cách xa trục và đường kẻ đồ thị tối thiểu **$14\text{px}$** để tránh dính nét.
* **Quy tắc Miền nghiệm Bất phương trình (Shading & Hatching):**
  * Miền bị loại bỏ (không thỏa mãn): Bắt buộc phủ nền vàng nhạt `#FEF9C3` kết hợp kẻ sọc xám `#CBD5E1` (`stroke-width="1.2"`).
  * Miền nghiệm khả thi: Giữ nguyên màu nền trắng `#ffffff`.
* **Giới hạn biên đồ thị (Containment):** Nét vẽ đường thẳng hay parabol phải kết thúc trước khi chạm biên `viewBox` tối thiểu `20px`, tuyệt đối không để nét vẽ chém tràn ra ngoài khung.
* **Vị trí nhãn đường thẳng ($m, n, d$):** Đặt in đậm nghiêng ở **đầu mút tự do** ngoài cùng của đường thẳng, không đặt ở đoạn giữa thân hay tại giao điểm.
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

1. **Dị tật TeX Escape & Bẫy Regex Hoàn Nguyên:**
   * Ký hiệu `\right)` trong chuỗi JSON phải luôn có 2 gạch chéo `\\right)`. Quét regex `rightEscapeRegex` phải luôn trả về 0 kết quả (chống mã điều khiển Carriage Return `\r\right)` và biến thể mất nét `ight)`).
   * **Bẫy Regex nghiêm trọng:** Tuyệt đối không dùng `replace(/(^|[^\\])ight([)\]}|.])/g, "$1\\right$2")` vì ký tự đứng trước `ight` trong `\right)` là `r`, khớp với `[^\\]` và biến ngược lại thành `r\right)` (gây chữ đỏ KaTeX).
   * **Công thức chuẩn tắc bắt buộc:**
     ```javascript
     const rightEscapeRegex = /(?:\\r\\right|\r\\?right|(?<!\\r)(?<!r)ight(?=[)\]}|.]))/i;
     t = t.replace(/(?:\\r|\r)\\?right/g, "\\right");
     t = t.replace(/(?<!r)ight([)\]}|.])/g, "\\right$1");
     ```
2. **Dị tật Lồng Dấu `$` & Công thức nhiều dòng:**
   * Tuyệt đối không lồng dấu `$` đơn lẻ bên trong khối `$$...$$`. Khi tự sửa lỗi, strip toàn bộ `$` nằm trong `$$...$$`.
   * Mọi khối `$$...$$` có dấu xuống dòng `\\` bắt buộc bọc trong `\begin{aligned} ... \end{aligned}`.
3. **Dị tật Ngữ liệu Đọc hiểu:** Cấm nhồi toàn bộ bài trích vào `groupInstruction`. Bắt buộc phân tách 3 trường:
   * `passageTitle`: Nhãn ngắn $\le 60$ ký tự (ví dụ: `"Tuyên ngôn Độc lập - Hồ Chí Minh"`).
   * `groupInstruction`: 1 câu chỉ dẫn duy nhất (ví dụ: `"Dựa vào thông tin dưới đây để trả lời các câu hỏi từ 16 đến 20:"`).
   * `sharedPassage`: Chứa nội dung văn bản thuần túy.
   * Chặn hoàn toàn câu hỏi mồ côi (*orphan passage question*) nhắc tới bài trích nhưng thiếu `sharedPassage`.
4. **Dị tật Ma trận Đề:** Phần 1 Tư duy Định lượng bắt buộc có đúng 35 câu trắc nghiệm 4 lựa chọn + 15 câu điền số ngắn, đồng hồ độc lập 75 phút.
5. **Dị tật Phương án & Khóa đáp án:**
   * Mọi biểu thức toán trong options bắt buộc bọc trong `$...$`, cấm để lệnh LaTeX trần.
   * `correctAnswerId` phải khớp 1-1 với `id` của một trong các phần tử trong `options`.
6. **Kỷ luật Đối soát Ground-Truth & Phân định Stem vs Explanation:**
   * Cấm tạo vector SVG từ ảnh crop lẻ loi nếu chưa đối chiếu với file gốc `_SLICE_DE0001_VERIFIED/chunk_xxx.png` để tránh hallucination (như crop nhầm options thành BBT hay chèn công thức rác).
   * `imageUrl`: Chỉ dành cho hình vẽ thuộc về đề bài gốc.
   * Toàn bộ hình dựng thêm, hình học 3D giải thích, bảng xét dấu đạo hàm thuộc về bài giải bắt buộc chuyển vào `explanation`.
7. **Chốt chặn Typography WCAG AA:**
   * Cấm sử dụng class micro-text dưới 12px (như `text-[11px]`, `text-[10px]`) trên toàn bộ component giao diện. Kích thước chữ nhỏ nhất cho phép là `text-xs` (12px).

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
3. **Quy trình Vận hành Git 2 Tầng Remote (Dev Test vs Product):**
   * Repository `hsa-practice-platform` kết nối với 2 remote đồng thời:
     * `anti`: `https://github.com/aprotm/learningroom1.git` (Môi trường Dev Test - Thử nghiệm tính năng, sửa bug, kiểm thử)
     * `origin`: `https://github.com/aprotm/learningroom.git` (Môi trường Product - Triển khai sản phẩm chính thức)
   * **Quy tắc phân tầng:** Mọi thay đổi chưa được nghiệm thu phải đẩy lên `anti`. Chỉ đẩy vào `origin` khi:
     1. `tests/exam-assembly-constraints.test.js` đạt 15/15 subtests PASS.
     2. `tests/homepage-uiux-motion.test.js` đạt 6/6 tests PASS.
     3. `tsc --noEmit` đạt 0 lỗi biên dịch.
     4. Người dùng kiểm tra và phê duyệt.
   * **Lệnh chuẩn:**
     ```bash
     git push anti main     # Thử nghiệm trên Dev Test
     git push origin main   # Đóng gói đưa vào Product chính thức
     ```

---

## 7. ĐẶC TẢ DUNG LƯỢNG LƯU TRỮ & HẠN MỨC (STORAGE & LIMIT BENCHMARKS)

### 7.1. Hạn mức trên GitHub (`learningroom` & `learningroom1`)
* **Giới hạn từng file đơn lẻ:**
  * File $< 50\text{ MB}$: Tải lên bình thường.
  * File $50\text{ MB} - 100\text{ MB}$: GitHub kích hoạt cảnh báo vàng (Warning).
  * File $> 100\text{ MB}$: **GitHub chặn hoàn toàn (Push bị Reject)**. Bắt buộc cấu hình Git LFS (Large File Storage) nếu bắt buộc lưu trữ.
* **Giới hạn dung lượng Repository:**
  * Khuyến nghị: $< 1\text{ GB}$.
  * Hạn mức trần (Hard cap): $5\text{ GB}$.
* **Hiện trạng dự án thực tế:**
  * Thư mục `.git`: **130 MB** (chỉ chiếm xấp xỉ **2.6%** hạn mức 5 GB của GitHub).
  * File nặng nhất: Ảnh mockup tablet `cbt-hero-tablet-mockup.jpg` chỉ **0.5 MB**.
  * Toàn bộ thư mục nặng: `node_modules` (968 MB) và `.next` (438 MB) đã được chặn an toàn trong `.gitignore`, không bao giờ bị push lên remote.

### 7.2. Hạn mức trên Cloud Linux VM
* **Dung lượng đĩa:** Phân vùng `/home/antigravity` có tổng cộng 19 GB, hiện đang dùng 2.5 GB, còn trống **16 GB (86% dung lượng trống)**.
* **RAM & CPU:** 8 GB RAM, 2 vCPU.
* **Quy chuẩn chạy nền:** Dev server Next.js chạy qua `run_command` với cờ `IsDaemon: true` trên cổng `3000`.
* **Cơ chế làm nóng (Pre-warming):** Sau khi khởi động server, dùng lệnh `curl` gọi trước các route `/`, `/exams`, `/exam/dinh-luong-01` để nạp cache, giảm thời gian phản hồi từ 15 giây xuống **~160 ms**.

---

## 8. NHẬT KÝ THAY ĐỔI & TRÍCH XUẤT QUYẾT ĐỊNH (CHANGE LOG & MEMORY EXTRACT)

### 8.1. Các thay đổi đã đồng bộ
* **Mật khẩu Quản trị viên (Admin Account):** Mật khẩu chính thức cập nhật thành `18121812aB` (đã mã hóa bcrypt trong `src/data/db/users.json`, xác thực qua `src/lib/db.ts` và `src/app/admin/login/page.tsx`).
* **Cấu hình nhúng Webview:** Gỡ bỏ header `X-Frame-Options: SAMEORIGIN` trong `next.config.ts` để iframe preview IDE không bị chặn cross-origin.
* **Tối ưu trải nghiệm bộ tính điểm (`TargetScoreCalculator.tsx`):**
  * Mở rộng kích thước nút stepper `[ - ]` và `[ + ]` thành 36x36px (`w-9 h-9`), icon `w-4 h-4`, hiệu ứng nảy tactile `active:scale-90`.
  * Hỗ trợ click trực tiếp trên thanh tiến trình phân khúc 3 phần (Toán / Văn / Tự chọn) để chuyển điểm mục tiêu ngay lập tức.
  * Active pill của 14 trường đại học hiển thị viền nổi `ring-2 ring-emerald-400 font-extrabold` và kích hoạt hiệu ứng cuộn mượt xuống bảng điểm chuẩn.
* **Khôi phục tài nguyên ảnh:** Thay thế đường dẫn hỏng bằng symlink tương đối trong `public/images/`.

### 8.2. Đặc tả nâng cấp UI/UX Pro Max cho Admin Studio (`src/app/admin/(dashboard)/reports/page.tsx`)
* **Vấn đề phản ánh từ Lead:** Khi thao tác "Đã khắc phục" hoặc "Cô lập", trang web bị reload, DOM co về 0, mất vị trí cuộn chuột; hộp thoại xác nhận là `window.confirm` mặc định gây gián đoạn trải nghiệm; thiếu chức năng chọn nhiều câu để xử lý hàng loạt.
* **Quy chuẩn giải pháp đã thống nhất:**
  1. **Optimistic In-Place Update (Bảo toàn Scroll 100%):**
     * Tuyệt đối không bật cờ `loading = true` khi thao tác trên từng thẻ báo cáo (vì `loading = true` sẽ unmount toàn bộ danh sách, làm sụt chiều cao trang về 0 và giật scroll về đỉnh).
     * Cập nhật trực tiếp trạng thái thẻ trong bộ nhớ React State trong vòng 16ms (đổi huy hiệu màu, tăng/giảm thẻ KPI).
     * Gọi API đồng bộ ngầm. Thay thế toàn bộ `window.alert` bằng Toast thông báo nổi góc màn hình.
  2. **Quarantine Modal (Screen xác nhận cô lập chuyên nghiệp):**
     * Header cảnh báo khiên bảo vệ `ShieldAlert` màu hổ phách.
     * Thẻ tóm tắt hiển thị rõ: ID câu hỏi, tên đề thi, nội dung đề bài và phản ánh của thí sinh.
     * Bảng minh bạch tác động (Impact Summary): Ẩn câu hỏi khỏi phòng thi học sinh, chuyển trạng thái vé sang "Đang xem xét (Đã cô lập)".
     * Chip chọn lý do nhanh: *Sai đề/thiếu dữ kiện*, *Lệch đáp án*, *Lỗi LaTeX/mờ hình*, *Khác*.
  3. **Multi-Choice & Floating Bulk Action Bar:**
     * Checkbox tròn ở từng thẻ báo cáo + checkbox "Chọn tất cả" trên thanh lọc.
     * Khi chọn $\ge 1$ câu, thanh tác vụ nổi bo tròn kính mờ xuất hiện ở đáy màn hình (`fixed bottom-6 z-50 backdrop-blur-md`):
       * `[Cô lập tất cả đã chọn]`
       * `[Đánh dấu đã khắc phục hàng loạt]`
       * `[Chuyển trạng thái Đang xem xét]`
       * `[Bác bỏ hàng loạt]`
