# QUY CHUẨN KỸ THUẬT HÌNH VẼ SVG VECTOR THUẦN ĐEN TRẮNG (HSA MONOCHROME SVG)

> Áp dụng bắt buộc cho: Toàn bộ hình vẽ minh họa, hình học không gian, đồ thị hàm số, sơ đồ tư duy toán học khi nạp vào ngân hàng câu hỏi (JSON) và render trên nền tảng HSARoom.

---

## 1. KỶ LUẬT BẢNG MÀU THUẦN ĐEN TRẮNG (PURE MONOCHROME)

1. **Tuyệt đối không dùng màu sắc:**
   - ❌ **CẤM:** Dùng mực đỏ, xanh dương, xanh lá, vàng, cam hoặc các dải màu gradient.
   - ✅ **BẮT BUỘC:** Chỉ sử dụng các giá trị màu đơn sắc chuẩn mực:
     - Nét vẽ / Chữ: `#000000` (đen tuyệt đối).
     - Nền: Trong suốt (`fill="none"`) hoặc `#FFFFFF` (trắng).
     - Miền nghiệm / bóng kỹ thuật (nếu có): `#F1F5F9` (Slate-100) kết hợp mẫu gạch sọc đen/xám nhạt `#CBD5E1` (`patterns`).

2. **Phân cấp độ dày nét vẽ (Stroke Hierarchy - 4 cấp độ chuẩn):**
   - **Cấp 1 - Đường bao ngoài & Cạnh nhìn thấy:** `stroke-width="1.8"`, nét liền (`solid`).
   - **Cấp 2 - Cạnh khuất & Đường gióng phụ:** `stroke-width="1.2"`, nét đứt (`stroke-dasharray="6,4"`).
   - **Cấp 3 - Trục tọa độ Oxy & Mũi tên vectơ:** `stroke-width="1.4"`, đầu mũi tên đặc (`stealth`).
   - **Cấp 4 - Ký hiệu góc vuông & Cung góc:** `stroke-width="1.0"`.

3. **Quy tắc thể hiện Miền nghiệm & Miền gạch sọc (Hatching & Shading):**
   - Đối với bài toán hệ bất phương trình hoặc tích phân có "miền không tô màu / miền tô màu":
     - ❌ **CẤM:** Để trắng toàn bộ đồ thị khi bài toán nói về miền nghiệm tô màu/không tô màu.
     - ✅ **BẮT BUỘC:** Miền bị loại bỏ (không thỏa mãn) PHẢI được phủ lớp nền `#F1F5F9` (Slate-100) kết hợp pattern gạch sọc đen/xám nhạt `#CBD5E1` (`stroke-width="1.2" stroke-linecap="round"`).
     - Miền nghiệm cần chọn giữ nguyên màu nền trắng (`#FFFFFF`) hoặc trong suốt để tạo độ tương phản tối đa.

---

## 2. KỸ THUẬT HÌNH HỌC, ĐỒ THỊ GIẢI TÍCH & PHÉP CHIẾU 3D CHÍNH XÁC

1. **CẤM tuyệt đối vẽ đồ thị hàm số bằng điểm điều khiển Bezier đoán mò (`C x1,y1 x2,y2 x,y`):**
   - ❌ **CẤM:** Tự bịa tọa độ điều khiển Bezier làm biến dạng đa thức, gãy khúc cực trị, tạo hình gậy khúc côn cầu hoặc nhọn hoắt như chữ V.
   - ✅ **BẮT BUỘC:** Mọi đồ thị hàm số ($y = ax^3+bx^2+cx+d$, parabol $y = ax^2+bx+c$, sóng hình sin, phân thức) PHẢI được tính toán tọa độ giải tích thực tế qua thuật toán lấy mẫu tối thiểu **60 đến 100 điểm** $(x_i, y_i = f(x_i))$ với bước nhảy đều $dx \le 0.05$:
     `<path d="M x0,y0 L x1,y1 L x2,y2 ... L xn,yn" stroke-width="1.8" />`
   - Đảm bảo điểm cực trị, điểm uốn và các giao điểm tương giao khớp chính xác 100% với nghiệm của phương trình đại số.

2. **Ký hiệu góc vuông trong không gian 3D:**
   - Hai nhánh của góc vuông bắt buộc phải **song song chính xác** với hai vectơ chỉ phương của hai cạnh tạo nên góc vuông đó theo góc nhìn phối cảnh trục đo.
   - ❌ **CẤM:** Vẽ góc vuông phẳng 2D góc 90° bằng hai nét vuông góc đứng/ngang làm sai lệch hình chiếu không gian.

3. **Quy tắc phân tách nét tại giao điểm (Intersections):**
   - Tuyệt đối không vẽ một nét liền hoặc một nét đứt dài xuyên suốt khi cạnh bị che khuất một phần.
   - Bắt buộc chia thành hai đoạn riêng biệt:
     - Đoạn nằm sau mặt phẳng: Nét đứt `stroke-dasharray="6,4"`, `stroke-width="1.2"`.
     - Đoạn lộ ra ngoài khối: Nét liền `stroke-width="1.8"`.

4. **Chống gai nhọn vỡ nét (Corner Rounding):**
   - Thẻ `<svg>` hoặc nhóm `<g>` bắt buộc phải khai báo:
     `stroke-linecap="round"` và `stroke-linejoin="round"`.

5. **Giới hạn biên đồ thị & Vùng đệm an toàn viền khung (Safety Padding Invariant):**
   - Mọi phần tử hình học, đường thẳng, và chữ viết PHẢI nằm cách biên `viewBox="0 0 W H"` tối thiểu `45px` ở 4 cạnh:
     $x \ge 45$, $x \le W - 45$, $y \ge 35$, $y \le H - 35$.
   - Các nhãn nằm sát biên phải bắt buộc dùng `text-anchor="end"` để chữ trải ngược vào lòng khung hình, tuyệt đối không dùng `text-anchor="start"` khiến chữ tràn ra ngoài màn hình và bị chém cụt.

---

## 3. KIỂU CHỮ & NHÃN ĐỈNH (TYPOGRAPHY & LABELS)

1. **Font chữ chuẩn toán học có chân (Serif Math Typography):**
   - Thẻ `<svg>` gốc bắt buộc khai báo thuộc tính:
     `font-family="Times New Roman, KaTeX_Math, Cambria Math, serif"`
   - Toàn bộ nhãn đỉnh, tên biến, chữ số trên trục phải in nghiêng có chân (`font-style="italic"`), tạo cảm giác chỉn chu, đồng nhất với sách giáo khoa và KaTeX.
   - Cỡ chữ đỉnh chính ($S, A, B, C, M, N$): `font-size="14px"`.
   - Cỡ chữ chỉ số phụ và giá trị trục ($x, y, O, 1, 2$): `font-size="12px"`.

2. **Kích thước Chấm tròn Đỉnh (Point Dot Radius):**
   - BẮT BUỘC dùng bán kính `r="2.0"` (tối đa `r="2.5"`), tuyệt đối không dùng `r="3.5"` hay `r="4.0"` tạo đốm mực đen thô kệch che lấp đường nét.

3. **Vị trí nhãn đỉnh & Khoảng cách an toàn (Label Offsets & Clearances):**
   - Nhãn chữ cái PHẢI cách tâm điểm tối thiểu `12px - 14px`, căn lề theo đúng hướng vector:
     - Đỉnh trên: `text-anchor="middle"`, vị trí $y - 10$.
     - Đỉnh dưới: `text-anchor="middle"`, vị trí $y + 16$.
     - Đỉnh bên trái: `text-anchor="end"`, vị trí $x - 10$.
     - Đỉnh bên phải: `text-anchor="start"`, vị trí $x + 10$.
   - Các chữ số tọa độ ($O, 1, 2, -1...$) PHẢI cách trục tọa độ và vạch chia tối thiểu `12px`, tuyệt đối không để số tọa độ chạm hoặc đè lên đường nét vẽ của đồ thị hàm số hay đường đứt nét.

4. **Giản lược thông số kích thước trên hình vẽ:**
   - Trên hình vẽ chỉ ghi tên các đỉnh ($A, B, C...$), các nhãn trục ($x, y, O$), và tên đường cong ($y = f(x)$).
   - ❌ **CẤM:** Chú thích thông số đo đạc ($12\text{ cm}, 6\text{ cm}, 380\text{ m}, h = 25/3\text{ m}$) chằng chịt trực tiếp lên hình vẽ. Toàn bộ số liệu đưa vào phần văn bản lời giải bên dưới để hình vẽ luôn tinh giản, thoáng đãng.

---

## 4. QUY CHUẨN THẺ SVG TRÊN NỀN TẢNG WEB

1. **Thẻ gốc `<svg>` chuẩn responsive:**
   ```xml
   <svg viewBox="0 0 520 320" xmlns="http://www.w3.org/2000/svg" 
        stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round"
        font-family="Times New Roman, KaTeX_Math, Cambria Math, serif"
        class="w-full max-h-[360px] h-auto mx-auto select-none">
     ...
   </svg>
   ```

2. **Bắt buộc dùng `viewBox`, cấm hardcode kích thước pixel cố định:**
   - Dùng `viewBox="0 0 W H"` để hình tự co giãn theo tỷ lệ trên mọi thiết bị mà không vỡ hạt hay tràn lề.

3. **Làm sạch mã SVG (Clean SVG):**
   - Loại bỏ toàn bộ thẻ metadata, comment, thuộc tính rác từ các phần mềm đồ họa.
   - Chỉ giữ các thẻ hình học cơ bản: `<path>`, `<line>`, `<circle>`, `<polygon>`, `<text>`, `<defs>`.
