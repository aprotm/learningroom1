# QUY CHUẨN KỸ THUẬT HÌNH VẼ SVG VECTOR THUẦN ĐEN TRẮNG (HSA MONOCHROME SVG STANDARD)

> [!IMPORTANT]
> **QUAN TRỌNG: TÀI LIỆU QUY CHUẨN KỸ THUẬT NỀN TẢNG (CORE SPECIFICATION)**
> Tài liệu này tóm lược các nguyên lý thiết kế đồ họa hình học. Bộ quy chuẩn chi tiết đầy đủ với 10 cổng kiểm tra tự động G1–G10, công thức cỡ chữ theo tỉ lệ viewBox, và biểu mẫu nghiệm thu bắt buộc xem tại: [SVG_RENDER_RULES.md](./SVG_RENDER_RULES.md) (Nguồn sự thật tối cao).

> Áp dụng bắt buộc cho: Toàn bộ hình vẽ minh họa, hình học không gian, đồ thị hàm số, sơ đồ số liệu khi nạp vào ngân hàng câu hỏi (JSON) và render trên nền tảng HSA.
> Phương châm: **Toán học chính xác – Nhị phân đen trắng 100% – Chống đè nét – Không lộ đáp án – Sinh hình từ tham số giải tích, cấm vẽ tay.**

---

## 1. NGUYÊN TẮC BẮT BUỘC VỀ NGUỒN GỐC HÌNH VẼ (FIGURE SPEC & GENERATION)

1. **CẤM tuyệt đối tự gõ tọa độ Bézier và tọa độ điểm theo cảm tính:**
   - ❌ **CẤM:** Dùng lệnh Bézier `C x1,y1 x2,y2 x,y` hoặc `S/Q` tự bịa làm phẳng đáy parabol, méo đồ thị bậc ba, gãy khúc cực trị.
   - ❌ **CẤM:** Tự đoán tọa độ điểm 3D trong không gian dẫn đến lệch tỉ lệ cạnh, sai góc, ba điểm thẳng hàng bị gãy.
   - ✅ **BẮT BUỘC:** Mỗi hình vẽ phải được định nghĩa bằng một cấu trúc đặc tả toán học (`figure_spec` JSON hoặc dataclass Python):
     - Đồ thị giải tích ($y = f(x)$, $y = g(x)$): Lấy mẫu liên tục tối thiểu **200 điểm** $(x_i, y_i = f(x_i))$ với bước nhảy đều $dx \le 0.02$. Dựng đường cong bằng polyline `<path d="M x0,y0 L x1,y1 ... L xn,yn" />`.
     - Tọa độ các điểm đặc biệt (cực trị, giao điểm, điểm thuộc đồ thị): Phải được tính toán trực tiếp từ phương trình hàm số, không được ước lượng.
     - Hình không gian 3D: Tính toán tọa độ không gian 3 chiều thực tế $(x, y, z)$, sau đó áp dụng **một ma trận chiếu cố định** (phối cảnh hoặc trục đo xiên cân/cavalier) để chuyển sang tọa độ phẳng $(X, Y)$ trên canvas.
     - Miền diện tích hình phẳng: Bắt buộc tạo từ danh sách điểm lấy mẫu khép kín của hai đường cong biên (`M ... L ... L ... Z`), cấm vẽ hình thấu kính hoặc hình đa giác xấp xỉ tự do.

2. **Kỷ luật kiểm định "Đề bài vs Hình vẽ" (Verification Table Invariant):**
   - Trước khi vẽ: Trích xuất toàn bộ ràng buộc từ đề bài (góc $\alpha$, tỉ lệ cạnh $AB:CD$, giá trị tại gốc $f(0), g(0)$, vị trí điểm chia tỉ lệ, nghiệm giao điểm).
   - Sau khi vẽ: Script Python phải tính toán đo ngược lại từ chính tọa độ trong chuỗi SVG sinh ra và xuất bảng đối chiếu.
   - **Dung sai tối đa cho phép:**
     + Sai số góc: $\le 1^\circ$.
     + Sai số tỉ lệ độ dài: $\le 2\%$.
     + Điểm thuộc đường cong: Sai số khoảng cách $\le 1\text{ px}$.

---

## 2. KỶ LUẬT BẢNG MÀU THUẦN NHỊ PHÂN ĐEN TRẮNG (100% PURE MONOCHROME)

1. **Tuyệt đối chỉ dùng 2 giá trị màu:**
   - ✅ Mực nét vẽ / Chữ / Điểm: `#000000` (đen tuyệt đối).
   - ✅ Nền canvas / Nền che chữ: `#ffffff` (trắng tuyệt đối) hoặc trong suốt (`fill="none"`).
   - ❌ **CẤM TOÀN BỘ CÁC MÀU XÁM VÀ MÀU ĐƠN SẮC NGOÀI:** Cấm tuyệt đối `#cbd5e1`, `#f1f5f9`, `#64748b`, `#f8fafc`, `#cccccc`, `#e2e8f0` và các màu xanh/đỏ/vàng.
   - Miền gạch sọc / Miền diện tích: BẮT BUỘC dùng thẻ `<pattern>` chuẩn với các nét gạch đen `#000000` (`stroke-width="1.0"` hoặc `1.2"`) trên nền trắng `#ffffff`.

2. **Phân cấp độ dày nét vẽ (Stroke Hierarchy - 4 cấp độ chuẩn):**
   - **Cấp 1 - Đường bao ngoài & Cạnh nhìn thấy & Đồ thị chính:** `stroke-width="1.8"`, nét liền (`solid`).
   - **Cấp 2 - Cạnh khuất & Đường gióng phụ:** `stroke-width="1.2"`, nét đứt (`stroke-dasharray="6,4"`).
   - **Cấp 3 - Trục tọa độ Oxy & Mũi tên vectơ:** `stroke-width="1.4"`, đầu mũi tên đặc (`stealth`).
   - **Cấp 4 - Ký hiệu góc vuông & Đường lưới phụ:** `stroke-width="1.0"`.

---

## 3. TYPOGRAPHY, NHÃN & KỸ THUẬT CHỐNG ĐÈ NÉT (ANTI-COLLISION)

1. **Bảo vệ nhãn chống nét vẽ chém ngang (Halo / Paint-Order Stroke):**
   - Mọi thẻ `<text>` chứa nhãn đỉnh, tên biến, số đo, biểu thức BẮT BUỘC phải có thuộc tính:
     ```xml
     paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round"
     ```
   - Lớp viền trắng dày `3px` sẽ tự động xóa sạch các nét đè qua thân chữ mà không làm biến dạng font chữ toán.

2. **Quy chuẩn ký tự toán học & Font chữ:**
   - **Font chữ:** Duy nhất 1 họ font serif toán học trên toàn bộ hệ thống:
     `font-family="'Times New Roman', 'KaTeX_Main', serif"`
     Cấm pha trộn font sans-serif vào các hình toán.
   - **Dấu trừ chuẩn:** Bắt buộc dùng ký tự Unicode `−` (`U+2212`), cấm dùng dấu gạch nối hyphen `-`.
   - **Chỉ số dưới:** Bắt buộc dùng `<tspan baseline-shift="sub" font-size="0.75em">` (hoặc `dy="3"`), cấm viết dồn ngang hàng như `t1`, `u6`, `A1`.

3. **Chấm tròn điểm (Point Dot):**
   - Bán kính chuẩn `r="2.0"` (tối đa `r="2.5"`), `fill="#000000"`, `stroke="#ffffff" stroke-width="0.5"`.
   - Cấm vẽ chấm to thô kệch `r="3.5"` hay `r="4.0"`.

---

## 4. KỶ LUẬT BẢO MẬT ĐỀ BÀI (ANTI-SOLUTION-LEAK)

1. **Tuyệt đối không lộ đáp án và dữ kiện suy luận trên hình của đề bài:**
   - ❌ **CẤM:** Vẽ sẵn nghiệm phương trình (ví dụ: vẽ đường $y = -1$ và đánh dấu $t_1 = -2, t_2 = 1$).
   - ❌ **CẤM:** Đánh dấu sẵn các điểm gặp nhau (ví dụ: $A_1, A_2, A_3, A_4$).
   - ❌ **CẤM:** Vẽ sẵn tiếp tuyến nằm ngang ($f'(2) = 0$).
   - ❌ **CẤM:** Ghi tiêu đề hay ký hiệu nhóm trùng với phát biểu cần chọn.
   - ❌ **CẤM:** Ghi sẵn độ lệch pha $\Delta x = 3/4\lambda$ hoặc đường tiệm cận/cắt phụ của bước giải.
2. **Quy tắc Single Source Figure ID:**
   - Mỗi hình vẽ gốc chỉ mang đúng 1 `figure_id` duy nhất.
   - Câu hỏi và lời giải tham chiếu chung 1 ID đó, không nhân bản hình trùng lặp gây phình dữ liệu.

---

## 5. QUY CHUẨN KỸ THUẬT WEB & RESPONSIVE

1. **Cấu trúc thẻ `<svg>` gốc:**
   ```xml
   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 W H" width="100%" 
        stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round"
        font-family="Times New Roman, KaTeX_Math, Cambria Math, serif">
     <defs>...</defs>
     ...
   </svg>
   ```
2. **CẤM thuộc tính `height="auto"` trực tiếp trên thẻ `<svg>`:**
   - Thuộc tính `height="auto"` trên thẻ SVG không hợp lệ theo chuẩn SVG specification và sẽ làm hình bị phình cao tới `800px` trên các trình duyệt thiếu CSS reset Tailwind.
   - Chỉ dùng thuộc tính `viewBox="0 0 W H"` và `width="100%"`. Tỉ lệ khung hình (aspect ratio) sẽ do trình duyệt tự nội suy chính xác.

---

## 6. QUY TRÌNH NGHIỆM THU 5 BƯỚC BẮT BUỘC (KARPATHY GATE)

Trước khi đóng gói hoặc báo hoàn thành bất kỳ bộ hình nào, BẮT BUỘC phải chạy qua script kiểm thử tự động với 5 chốt chặn:

1. **Chốt 1 - Kiểm tra số học (Math Verification):** Đo lại trực tiếp từ tọa độ SVG: các góc lệch $\le 1^\circ$, các tỉ lệ lệch $\le 2\%$, các điểm nằm trên đường cong lệch $\le 1\text{ px}$.
2. **Chốt 2 - Đo va chạm nhãn (Label Collision):** Không có tâm chữ hoặc bounding box nhãn nằm đè lên giao điểm hoặc đường stroke chính khi chưa có viền bảo vệ `paint-order`.
3. **Chốt 3 - Lọc lộ đáp án (Solution Token Filter):** Quét toàn bộ nội dung `<text>` trong SVG đề bài để đảm bảo không xuất hiện bất kỳ từ khóa nào trong danh sách `solution_tokens` của bài toán.
4. **Chốt 4 - Lọc kỹ thuật (Technical Lint):** Không có `height="auto"`, không có mã màu ngoài `#000000` và `#ffffff`, cấu trúc `<svg>...</svg>` hợp lệ.
5. **Chốt 5 - Render kiểm chứng bằng Chromium (Visual Contact Sheet):** Sử dụng headless Chromium chụp ảnh render thực tế của từng hình và ghép ảnh tổng hợp để người duyệt đối soát.
