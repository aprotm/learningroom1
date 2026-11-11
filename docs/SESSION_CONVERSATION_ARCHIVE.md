# BIÊN BẢN LƯU TRỮ PHIÊN LÀM VIỆC & BÀN GIAO TRI THỨC
## (SESSION CONVERSATION ARCHIVE & HANDOVER SPECIFICATION)

> **Thời gian tạo:** 11/11/2026  
> **Mục đích:** Ghi nhận toàn bộ tiến trình trao đổi, các quyết định kiến trúc, tiêu chuẩn sư phạm đã thống nhất và danh mục file để chuẩn bị cho việc dọn dữ liệu phiên làm việc mà không làm mất mát ngữ cảnh.  
> **Nguyên tắc chỉ đạo:** `/karpathy-guidelines` (ngắn gọn, chính xác, trực tiếp vào việc) & `/idea-refine` (cô đọng thành tài liệu bàn giao hành động được ngay).

---

## 1. TIẾN TRÌNH LÀM VIỆC & CÁC MỐC QUYẾT ĐỊNH CỐT LÕI

### Mốc 1: Đại tu & Kiểm định Đồ họa Vector SVG
1. **Phát hiện nguyên nhân gốc sai lệch hình vẽ:**
   - 21 hình vẽ trước đây bị vẽ tay tọa độ Bézier tùy tiện (đáy parabol bị phẳng, góc không đúng tỉ lệ, chấm tọa độ nằm ngoài đường cong, lộ đáp án).
   - *Quyết định:* Chuyển 100% sang cơ chế sinh hình bằng Python script từ dữ liệu ràng buộc của đề (`figure_spec`), kiểm tra va chạm nhãn và sai số đo đạc trước khi xuất SVG.
2. **Xử lý hiển thị số đo góc & Kích thước hai chiều:**
   - Lỗi kẹp nhãn số đo góc (ví dụ: góc $50^\circ, 40^\circ$ trong câu BEMPK0014 bị nhét vào khe hẹp giữa 2 tia): Đã quy chuẩn dời nhãn ra ngoài cung góc theo phương phân giác tại vùng thoáng. Ban hành **Mục 7: Tọa độ cực & Hành lang góc** trong `hsa-monochrome-svg-standard.md`.
   - Ký hiệu chiều cao/độ dài: Ban hành **Mục 8: Ký hiệu kích thước 2 chiều** (mũi tên hai đầu $\updownarrow$) và cập nhật hàm `add_double_arrow()` trong `svg_base.py`.
3. **Kiểm nghiệm thành công 5 hình mẫu:**
   - Đã sinh lại chuẩn 5 hình: `BEMPK0008` (hợp lực), `BEMPK0014` (ăng-ten tòa nhà), `BEMPK0015` (ngọn núi), `BEMPK0019` (tháp Chàm), `BEMPK0020` (cây đổ bóng). Xem tại `e:\testcapture\preview_new_5.html`.

---

### Mốc 2: Tiến hóa Quy chuẩn Sư phạm Lời giải Đề thi HSA
Quá trình thảo luận đã đi qua 3 giai đoạn tinh chỉnh từ phức tạp đến tinh gọn tối thượng:

1. **Giai đoạn 1 (Bị loại bỏ): Mô hình 4 khối giáo điều**
   - Đề xuất chia bài giải thành 4 phần: `1. Phương pháp & mấu chốt`, `2. Chi tiết`, `3. Thực chiến Casio & Cảnh báo bẫy`, `4. Kết luận`.
   - *Lý do loại bỏ:* Quá cồng kềnh, mang tính giáo án lý thuyết, làm loãng giao diện và không phản ánh đúng áp lực 75–90 giây/câu của kỳ thi HSA.
2. **Giai đoạn 2 (Bị loại bỏ): Tính tay số lẻ trung gian & AI-Slop**
   - Từng thế số lẻ: $\tan 40^\circ \approx 0{,}83910$ rồi cộng trừ tay; chêm các cụm từ sáo rỗng: *"theo công thức bản chất SGK"*, *"theo định nghĩa nguyên hàm"*; tách thêm dòng *"Bấm máy tính ra S = 1/2"*; ghi đáp án nước đôi `"31/300 (hoặc 0,103)"`.
   - *Lý do loại bỏ:* Học sinh thi trắc nghiệm bấm `SHIFT SOLVE` 1 dòng; câu từ AI-slop gây khó chịu; đáp án nước đôi khiến hệ thống chấm tự động (grader) trên web bị lỗi parse.
3. **Giai đoạn 3 (ĐÃ CHỐT CHÍNH THỨC): 5 Tiêu chuẩn Key Thực chiến**
   - **Tiêu chuẩn 1 (Bản chất SGK tự nhiên):** Bắt buộc đi từ công thức gốc SGK ($u_n$ và $S_n = \dfrac{n(u_1+u_n)}{2}$; tam giác vuông $\dfrac{1}{h^2} = \dfrac{1}{a^2} + \dfrac{1}{b^2}$; cực trị từ nghiệm bội lẻ đạo hàm). Dùng từ nối toán tự nhiên: *"Ta có"*, *"Vì"*, *"Do đó"*, *"Suy ra"*. Tuyệt đối không xướng tên giáo điều.
   - **Tiêu chuẩn 2 (Thực chiến Casio):** Lập xong phương trình / biểu thức là bấm máy tính ra số ngay, không tính tay số lẻ trung gian.
   - **Tiêu chuẩn 3 (Nối liền kết quả, cấm dòng bấm máy thừa):** Kết quả tính toán nối liền trên biểu thức: $\dots = \dfrac{1}{2}$. Nếu có mẹo Casio thì ghi 1 dòng ngắn gọn: `Casio: ...`.
   - **Tiêu chuẩn 4 (Đáp án đơn trị tuyệt đối):** Dòng cuối cùng duy nhất: Trắc nghiệm ghi `**Đáp án:** A` (hoặc B/C/D); Điền khuyết ghi `**Đáp án:** [Phân số hoặc số nguyên]`. Tuyệt đối không ghi nước đôi.
   - **Tiêu chuẩn 5 (KaTeX Web-Safe):** Khối `$$...$$` tách dòng độc lập giữa 2 dòng trống, phân số dùng `\dfrac`, số thập phân tiếng Việt dùng `{,}`.

---

## 2. DANH MỤC FILE & TÀI NGUYÊN ĐÃ XUẤT XƯỞNG

| Loại tài nguyên | Đường dẫn file | Vai trò & Trạng thái |
|---|---|---|
| **Đặc tả Huấn luyện API (Master)** | [`e:\hsa-practice-platform\docs\API_SOLVER_TRAINING_SPEC.md`](file:///e:/hsa-practice-platform/docs/API_SOLVER_TRAINING_SPEC.md)<br>[`e:\testcapture\docs\API_SOLVER_TRAINING_SPEC.md`](file:///e:/testcapture/docs/API_SOLVER_TRAINING_SPEC.md) | **Tài liệu nguồn sự thật cao nhất cho API Solver.** Chứa 5 Tiêu chuẩn Key, System Prompt, 6 bài mẫu Few-Shot sạch slop và Rubric chấm điểm tự động. |
| **Quy chuẩn Sư phạm Lời giải** | [`e:\testcapture\.agents\rules\hsa-solution-pedagogy.md`](file:///e:/testcapture/.agents/rules/hsa-solution-pedagogy.md)<br>[`e:\hsa-practice-platform\.agents\rules\hsa-solution-pedagogy.md`](file:///e:/hsa-practice-platform/.agents/rules/hsa-solution-pedagogy.md) | Đã cập nhật nối tiếp (Append-only) Mục 6. |
| **Quy chuẩn Đồ họa Vector SVG** | [`e:\testcapture\.agents\rules\hsa-monochrome-svg-standard.md`](file:///e:/testcapture/.agents/rules/hsa-monochrome-svg-standard.md)<br>[`e:\hsa-practice-platform\.agents\rules\hsa-monochrome-svg-standard.md`](file:///e:/hsa-practice-platform/.agents/rules/hsa-monochrome-svg-standard.md) | Đã bổ sung Mục 7 (Tọa độ cực & Cung góc) và Mục 8 (Mũi tên kích thước 2 chiều). |
| **Mã nguồn Engine SVG** | [`e:\testcapture\svg_engine\svg_base.py`](file:///e:/testcapture/svg_engine/svg_base.py)<br>[`e:\testcapture\svg_engine\new_5_figures.py`](file:///e:/testcapture/svg_engine/new_5_figures.py) | Module dựng hình học, tích hợp `add_double_arrow()` và sinh 5 hình thực nghiệm. |
| **Dữ liệu Câu hỏi đã cập nhật** | `E:\testcapture\QII_PDF_EXTRACTOR\Output\EMP\Questions\Needs_Solution\Tu_Duy_Dinh_Luong\` | Đã cập nhật dữ liệu SVG & lời giải mẫu cho `BEMPK0008`, `BEMPK0014`, `BEMPK0015`, `BEMPK0019`, `BEMPK0020`. |
| **Trang Preview Nghiệm thu** | [`e:\testcapture\preview_new_5.html`](file:///e:/testcapture/preview_new_5.html) | Trang web hiển thị 5 câu hỏi có hình SVG chuẩn và lời giải thực chiến đã render KaTeX. |

---

## 3. CÁC BÀI TOÁN MẪU TIÊU BIỂU ĐÃ KIỂM ĐỊNH (FEW-SHOT REGISTRY)

1. **Cấp số cộng (Điền khuyết):**
   - Đề: $u_1 = 3, d = 4, S_n = 253 \implies n = ?$
   - Đi từ $u_n = 4n - 1 \implies S_n = n(2n+1) = 253 \implies 2n^2 + n - 253 = 0 \implies n = 11$.
   - **Đáp án:** 11
2. **Hình học không gian (Trắc nghiệm):**
   - Đề: Chóp $S.ABC$, đáy vuông tại $B$, $SA \perp (ABC)$, $SA = 4, AB = 3, BC = 4$. Tính $d(A, (SBC))$.
   - $BC \perp (SAB) \implies AH \perp SB \implies \dfrac{1}{AH^2} = \dfrac{1}{SA^2} + \dfrac{1}{AB^2} \implies AH = 2{,}4$.
   - **Đáp án:** 2,4
3. **Cực trị & Nghiệm bội (BEMPK0685 - Điền khuyết):**
   - Đề: $f'(x) = (x-1)(x^2-2)(x^4-4)$. Có bao nhiêu điểm cực trị?
   - Phân tích nhân tử $f'(x) = (x-1)(x^2-2)^2(x^2+2)$. Bỏ qua nghiệm bội chẵn $x = \pm\sqrt{2}$. Chỉ đổi dấu qua $x = 1$.
   - **Đáp án:** 1
4. **Nguyên hàm liên tiếp (BEMPK1197 - Trắc nghiệm):**
   - Đề: $f'(x) = 12x^2 + 2, f(1) = 3, F(0) = 2 \implies F(1) = ?$
   - Tích phân liên tiếp ra $f(x) = 4x^3+2x-3 \implies F(x) = x^4+x^2-3x+2 \implies F(1) = 1$.
   - `Casio: $F(1) = F(0) + \int_0^1 (4x^3 + 2x - 3)\mathrm{d}x = 2 + (-1) = 1$.`
   - **Đáp án:** B
5. **Diện tích hình phẳng (BEMPK0716 - Trắc nghiệm):**
   - Đề: Diện tích giới hạn bởi $y = x^3 - 3x^2 + 2$ và đường thẳng qua 2 cực trị.
   - Hai cực trị $(0; 2)$ và $(2; -2) \implies y = -2x + 2$.
   - $S = \int_0^2 |(x^3 - 3x^2 + 2) - (-2x + 2)|\mathrm{d}x = \int_0^2 |x^3 - 3x^2 + 2x|\mathrm{d}x = \dfrac{1}{2}$.
   - **Đáp án:** A
6. **Xác suất & Nghiệm nguyên Logarit (BEMPK0350 - Điền khuyết):**
   - Đề: Chọn $a, b$ phân biệt từ $\{2; 2^2; \dots; 2^{25}\}$. Tính xác suất $\log_a b \in \mathbb{Z}$.
   - $n(\Omega) = A_{25}^2 = 600$. Đếm số cặp $y = kx \le 25$ ($k \ge 2$) $\implies n(A) = 62 \implies P = \dfrac{62}{600} = \dfrac{31}{300}$.
   - **Đáp án:** 31/300

---

## 4. KẾ HOẠCH HÀNH ĐỘNG KHI BẮT ĐẦU PHIÊN TIẾP THEO

Khi người dùng dọn dẹp dữ liệu xong và bắt đầu phiên mới:
1. **Đọc ngay 2 file kim chỉ nam:**
   - [`e:\hsa-practice-platform\docs\API_SOLVER_TRAINING_SPEC.md`](file:///e:/hsa-practice-platform/docs/API_SOLVER_TRAINING_SPEC.md) (Quy chuẩn lời giải chuẩn mực).
   - [`e:\testcapture\docs\SESSION_CONVERSATION_ARCHIVE.md`](file:///e:/testcapture/docs/SESSION_CONVERSATION_ARCHIVE.md) (Tài liệu bàn giao này).
2. **Nhiệm vụ trọng tâm tiếp theo:**
   - Xây dựng script Python tích hợp API Solver (sử dụng System Prompt và Few-Shot trong `API_SOLVER_TRAINING_SPEC.md`) để tự động giải và cập nhật hàng loạt cho 785 câu hỏi trong `Needs_Solution\Tu_Duy_Dinh_Luong`.
   - Viết test suite kiểm tra tự động định dạng KaTeX, không có AI-slop và tính đơn trị của đáp án.
