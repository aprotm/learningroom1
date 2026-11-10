# SVG_RENDER_RULES.md — Quy tắc BẮT BUỘC khi tạo hình minh họa cho câu hỏi

Áp dụng cho mọi AI agent sinh SVG (hoặc TikZ, JSON nhúng) cho ngân hàng câu hỏi.
Từ khóa: **CẤM** = vi phạm là hình bị loại. **PHẢI** = bắt buộc. **NÊN** = mặc định, chỉ bỏ khi ghi lý do.

## 0. Nguyên tắc gốc

0.1. **Hình là dữ liệu, không phải tranh.** Đề bài là nguồn sự thật duy nhất. Hình chỉ được phép chứa thông tin suy ra từ đề.
0.2. **Không có bằng chứng thì chưa "xong".** Mọi tuyên bố "đã sửa / hoàn hảo / 100%" phải kèm số đo và ảnh chụp theo mục 9.
0.3. **Không chắc thì dừng và hỏi.** Đề thiếu dữ kiện để vẽ thì đánh dấu `needs_review: true` và nêu dữ kiện thiếu. CẤM tự bịa số liệu.

## 1. Quy trình 6 bước (không được bỏ bước)

1. **Trích ràng buộc**: liệt kê mọi đại lượng đề cho (độ dài, góc, tỉ lệ, giá trị hàm tại điểm, vị trí điểm chia, số ô, số cột…) thành bảng `constraints`.
2. **Viết `figure_spec`** (mục 8). Chưa có spec thì chưa được tạo SVG.
3. **Sinh SVG bằng script** từ spec (Python/Node). CẤM gõ tay tọa độ.
4. **Đo ngược** từ tọa độ trong SVG ra các đại lượng ở bước 1, in bảng `đề-vs-hình`.
5. **Chạy cổng kiểm tra tự động** (mục 7) và chụp ảnh thật (mục 9).
6. **Báo cáo** theo mẫu mục 10. Hình nào chưa đạt thì liệt kê ID, CẤM gộp vào "đã hoàn thành".

## 2. Tọa độ và hình học

2.1. **CẤM** gõ tay điểm điều khiển Bézier hoặc tọa độ đỉnh. Đường cong PHẢI lấy mẫu từ hàm số, tối thiểu 200 điểm, xuất thành `polyline` hoặc path `L`.
2.2. Điểm đánh dấu (cực trị, giao điểm, nghiệm, điểm trên đồ thị) PHẢI được **tính giải tích hoặc bằng nghiệm số từ chính hàm đó**. Khoảng cách từ điểm đến đường cong ≤ 0,5 đơn vị viewBox.
2.3. Hình hình học phẳng: góc sai số ≤ **1°**, tỉ lệ độ dài sai số ≤ **2%** so với đề. Điểm chia theo tỉ lệ (trung điểm, `JB = 3JD`…) PHẢI tính bằng công thức nội suy, không ước lượng bằng mắt.
2.4. Hình không gian: dùng **một** phép chiếu xiên cố định (ví dụ trục x nằm ngang, trục y thẳng đứng, trục z chiếu xiên với hệ số rút ngắn k). Cạnh cùng phương trục giữ đúng tỉ lệ độ dài của đề. Điểm nằm trên cạnh, trên mặt phải được tính bằng nội suy tuyến tính trong không gian 3D rồi chiếu. CẤM đặt tay.
2.5. Cạnh khuất vẽ nét đứt, cạnh thấy được vẽ nét liền. PHẢI suy ra từ hình học (mặt nào che cạnh nào), không đặt tay toàn bộ cạnh là nét đứt.
2.6. Nếu hình **buộc phải** không đúng tỉ lệ (sơ đồ minh họa), PHẢI đặt `to_scale: false` kèm lý do. Khi đó góc và các tỉ lệ đã ghi nhãn trên hình vẫn không được mâu thuẫn trực quan với số ghi (sai quá 5° tính là mâu thuẫn).
2.7. Đồ thị hàm số: tỉ lệ trục PHẢI nhất quán với các giá trị đề cho. Ví dụ nếu f(0) = −1/2 và g(0) = 1 thì độ lệch so với trục Ox phải theo tỉ lệ 1:2. Đường cong cắt trục tại đúng nghiệm. Nếu hai đồ thị phải cắt nhau tại các hoành độ cho trước thì PHẢI cắt đúng ở đó (kiểm bằng số, không bằng mắt).
2.8. Vùng tô (diện tích giữa hai đường): đa giác tô được tạo từ **chính hai dãy điểm đã lấy mẫu** của hai đường cong, giới hạn giữa các giao điểm tính được. CẤM vẽ vùng tô riêng bằng đường vẽ tay.
2.9. Parabol, cổng, vòm: dừng đúng ở điểm tiếp đất, không kéo dài xuống dưới mặt đất hoặc trục.
2.10. Ký hiệu góc vuông: dùng helper chuẩn, cạnh vuông cố định 8 đơn vị, hai chân nằm đúng trên hai cạnh của góc, không thò ra ngoài.
2.11. Cung góc: bán kính khác nhau cho các góc đồng đỉnh, hai đầu cung nằm **đúng trên hai tia**. Cung không được vượt qua tia.

## 3. Nhãn và chữ

3.1. Mọi `<text>` PHẢI có viền trắng: `stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"`.
3.2. Nhãn PHẢI cách mọi nét vẽ không phải của chính nó ≥ **4 đơn vị viewBox**. Vi phạm là lỗi (mục 7, G3). Nhãn có đường dẫn (leader) thì khai báo rõ.
3.3. Chỉ số dưới dùng `<tspan baseline-shift="sub" font-size="75%">`. Ví dụ A₁, t₂, x₁. CẤM viết `A1`, `t1`.
3.4. Dấu trừ dùng `−` (U+2212), không dùng `-`.
3.5. Biến là chữ nghiêng (`A, B, x, y, f(x)`); số, đơn vị, chữ tiếng Việt, tên hàm (`sin`, `ln`) là chữ đứng.
3.6. **Một** họ font cho toàn bộ ngân hàng: `font-family="'Times New Roman', 'KaTeX_Main', serif"`. CẤM trộn font giữa các hình.
3.7. Cỡ chữ: `font-size ≥ 10 × viewBox_width / 340` (đảm bảo ≥ 10px khi hình hiển thị rộng 340px trên điện thoại). Ví dụ viewBox 560 thì chữ ≥ 17.
3.8. **Mọi nhãn trong hình phải truy được về đề** (tên điểm, tên trục, giá trị đề cho). CẤM thêm tên điểm mà đề không định nghĩa (ví dụ C, D trong hình mà đề chỉ nêu A, B, M, N). Cần điểm phụ thì phải thêm vào đề, hoặc bỏ khỏi hình.

## 4. Không lộ đáp án

4.1. Mỗi câu có `solution_tokens`: danh sách đại lượng chỉ xuất hiện ở lời giải (nghiệm trung gian, tọa độ cực trị suy ra, hệ số góc, góc/độ dài tính được).
4.2. Nhãn, giá trị và đường vẽ trong hình đề **CẤM** chứa token nào trong danh sách đó. Ví dụ bị cấm: `t₁ = −2, t₂ = 1`; điểm A1–A4 là các điểm gặp nhau; tiếp tuyến nằm ngang tại điểm cần tính f′; tiêu đề "IA đến VIIIA" khi phát biểu (c) hỏi đúng điều đó; `Δx = 3/4 λ`; đường phụ y = 1/2 kèm chấm giao điểm.
4.3. Hình dành cho **lời giải** là hình riêng (`figure_id` khác), được phép có đường phụ và nhãn trung gian.
4.4. Dữ kiện đề cho bằng chữ thì được ghi lên hình (ví dụ 60°, IK = 380 m). Không được thiếu nhãn mà đề đã cho nếu đề nói "như hình vẽ".

## 5. Phong cách và kỹ thuật SVG

5.1. **Đơn sắc**: chỉ `#000000` và `#ffffff`. CẤM mọi màu khác (kể cả xám, `#cbd5e1`, `#f8fafc`, `currentColor`). Phân biệt bằng nét: liền, đứt `4,3`, chấm `1,3`, và gạch chéo.
5.2. Gạch chéo bằng `<pattern>` đen: nét 0,8, góc 45°, bước 6. Tô nền trắng phía dưới.
5.3. Độ dày nét chuẩn: đường cong và cạnh chính 1,8; trục 1,4; đường phụ 1,0; đồ thị thứ hai cùng độ dày để không "chính phụ" lệch.
5.4. Nền: luôn có `<rect width="100%" height="100%" fill="#fff"/>` để hình vẫn đọc được khi trang ở dark mode.
5.5. Kích thước: có `viewBox`, CẤM `height="auto"` (không hợp lệ, phình thành 800px khi thiếu CSS reset). Dùng `width="100%"` và `style="max-width:{N}px;height:auto;display:block;margin:auto"`. Không đặt thuộc tính `height`.
5.6. Mọi `id` trong SVG (pattern, clipPath, marker) PHẢI có tiền tố `fig-{figure_id}-` để không đụng nhau khi nhiều SVG nằm trong cùng một trang.
5.7. CẤM: `<script>`, `<foreignObject>`, `<image>` ngoài, `<style>` phụ thuộc CSS của trang, `@import`, font web, tham chiếu URL ngoài.
5.8. PHẢI có `role="img"`, `<title>` và `<desc>` mô tả hình bằng tiếng Việt (tối đa 2 câu, không chứa đáp án).
5.9. Mũi tên trục: dùng `<marker>` hoặc đa giác cố định 10×8, cùng một kiểu cho cả ngân hàng.
5.10. Dung lượng: một hình ≤ 12 KB. Hình lớn hơn nghĩa là lấy mẫu thừa hoặc chèn dữ liệu rác.

## 6. Quy tắc theo loại hình

**Đồ thị hàm số**: trục có mũi tên, nhãn `x`, `y`, `O`. Nếu đề không cho thang thì chỉ ghi các giá trị đề cho. Đường cong kéo đủ dài để thấy hướng ra vô cực, kết thúc bằng nét cắt gọn, không dừng giữa chừng ở vùng trống.

**Bảng biến thiên / bảng xét dấu**: dựng bằng lưới, mỗi giá trị x là một cột cố định. Mũi tên dốc nối đúng hai giá trị cực trị, giá trị nằm đúng cột của x tương ứng, dấu `+`, `−`, `0` nằm giữa hoặc đúng tại cột. CẤM thêm đường phụ không có trong bảng gốc.

**Biểu đồ cột / tròn / bảng số liệu**: chia tick đều, nhãn trục đầy đủ (kể cả tên trục x), chiều cao cột tính từ dữ liệu. Dùng gạch chéo để phân biệt hai chuỗi, không dùng màu.

**Hình không gian**: theo 2.4 và 2.5. Mặt phẳng vẽ bằng hình bình hành, tên mặt phẳng đặt ngoài hình bình hành, không đè lên cạnh.

**Hình phẳng có tam giác, đường tròn**: dựng từ tọa độ tính được (định lí sin, hệ tọa độ). Nếu độ lớn thật làm hình vượt khung thì đổi tỉ lệ cả hình, không bóp méo riêng điểm nào.

**Lưới ô vuông / bài đếm**: nét đều nhau, không thêm chấm ở mọi nút trừ khi đề dùng các nút đó.

## 7. Cổng kiểm tra tự động (gate)

Mọi hình phải qua toàn bộ cổng. Một cổng trượt là hình trượt.

| Cổng | Kiểm tra | Điều kiện đạt |
|---|---|---|
| G1 | Đề-vs-hình | Góc ≤ 1°, tỉ lệ ≤ 2%, giá trị hàm tại điểm đề cho trong sai số |
| G2 | Điểm trên đường cong | Khoảng cách ≤ 0,5 đơn vị viewBox |
| G3 | Va chạm nhãn | Với mỗi `<text>`, lấy `getBBox()` mở rộng 4, lấy mẫu mọi nét khác bằng `getPointAtLength`, số điểm rơi vào = 0 |
| G4 | Lộ đáp án | Không nhãn nào chứa token trong `solution_tokens` |
| G5 | Bảng màu | Chỉ `#000000`, `#ffffff` |
| G6 | Kỹ thuật SVG | Có viewBox, không có `height="auto"`, id đều có tiền tố, không có phần tử bị cấm |
| G7 | Cỡ chữ | Đạt 3.7 |
| G8 | Hiển thị | Chụp ở rộng 340px và 1000px bằng Chromium, không tràn khung, không cắt nhãn |
| G9 | Nhãn truy được về đề | Mọi nhãn nằm trong danh sách ký hiệu của đề |
| G10 | Trùng lặp | Mỗi `figure_id` xuất hiện đúng một lần trong ngân hàng |

## 8. Cấu trúc dữ liệu nhúng

Mỗi hình là một đối tượng riêng, câu hỏi chỉ tham chiếu:

```json
{
  "figure_id": "dl-02-q15-fig1",
  "question_id": "dinh-luong-02-q15",
  "role": "question",
  "type": "function_graph",
  "to_scale": true,
  "constraints": [
    { "name": "f(-1)", "value": 3 },
    { "name": "f(1)", "value": -1 }
  ],
  "spec": { "fn": "x**3 - 3*x + 1", "domain": [-2.2, 2.3], "marks": ["local_max", "local_min"] },
  "solution_tokens": ["-2", "t_1", "t_2"],
  "alt": "Đồ thị hàm số bậc ba có hai điểm cực trị.",
  "svg": "<svg viewBox=\"0 0 560 380\" ...>...</svg>",
  "gates": { "G1": "pass", "G2": "pass" }
}
```

8.1. Câu hỏi chứa `figure_ref: "dl-02-q15-fig1"`. Lời giải tham chiếu `figure_ref` của hình lời giải. CẤM nhúng cùng một SVG hai lần.
8.2. `svg` được sinh từ `spec`. Khi sửa hình thì sửa `spec` rồi sinh lại, CẤM sửa trực tiếp chuỗi SVG.
8.3. Nếu có hiển thị mã TikZ cho người xem thì TikZ PHẢI được sinh từ **cùng** `spec`. Cấm viết TikZ tay vì dễ lệch với SVG.
8.4. Khi trích ký hiệu toán trong `alt` và `<title>`, viết bằng chữ, không dùng LaTeX.

## 9. Bằng chứng nghiệm thu

9.1. Ảnh chụp từ **ứng dụng thật** tại đúng route hiển thị câu hỏi, bằng Chromium, ở hai độ rộng 340px và 1000px. CẤM dùng ảnh từ file HTML tự dựng làm bằng chứng.
9.2. Không chấp nhận "test PASS" làm bằng chứng cho lỗi hình học nếu test chỉ so chuỗi. Test hợp lệ phải đo tọa độ, góc hoặc va chạm theo mục 7.
9.3. Với mỗi hình sửa lại: ảnh trước, ảnh sau và bảng đề-vs-hình.
9.4. Chạy lại toàn bộ cổng trên **mọi hình trong ngân hàng** sau mỗi lần đổi helper. In ra số hình pass/fail và danh sách ID fail.

## 10. Mẫu báo cáo cuối

```
Tổng số figure_id: N | Pass đủ G1–G10: X | Fail: Y
Danh sách fail: [figure_id: cổng trượt: số đo cụ thể]
Bảng đề-vs-hình (mỗi hình): đại lượng | giá trị đề | giá trị đo từ SVG | sai số | đạt/không
Ảnh: đường dẫn ảnh 340px và 1000px của từng hình
Hình needs_review: [figure_id: dữ kiện còn thiếu]
Giả định đã dùng: [liệt kê, mỗi giả định một dòng]
```

CẤM mở đầu báo cáo bằng "hoàn thành 100%" khi Y > 0.

## 11. Danh sách lỗi đã từng xảy ra (không được lặp lại)

- Góc vẽ ra 26° và 44° trong khi đề cho 50° và 65°.
- Điểm (2, 7) đánh dấu nằm ngoài đường thẳng g; parabol vẽ bằng Bézier tay nên có đáy phẳng.
- Hai đồ thị chỉ cắt nhau 2 điểm trong khi đề nói 3 điểm; vùng tô là hình vẽ tay, không bám đường cong.
- Hai cạnh đề cho tỉ lệ 3:6 nhưng vẽ bằng nhau; điểm chia JB = 3JD vẽ thành 1/3.
- Đồ thị bậc ba có đoạn thẳng nằm ngang ở giữa hai đỉnh.
- Nhãn bị nét vẽ cắt ngang, A1 không có chỉ số dưới, dấu trừ là gạch nối.
- Hình đề ghi sẵn nghiệm trung gian, tiếp tuyến, điểm gặp nhau.
- Có màu xám xanh và nền pha màu trong hình được quảng cáo "100% monochrome".
- `height="auto"` làm hình phình ra khi thiếu CSS reset.
- Cùng một hình in hai lần trong một thẻ; cùng một ID xuất hiện 2–3 lần.
