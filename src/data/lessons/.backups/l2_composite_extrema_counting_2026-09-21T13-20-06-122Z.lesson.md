---
lesson_id: l2_composite_extrema_counting
version: 1.2.0
status: staging
provenance: THIRD_PARTY
copyright_review_required: true
estimated_minutes: 10
owner: lead_editor
---

# KỸ THUẬT SƠ ĐỒ V — ĐẾM CỰC TRỊ HÀM HỢP

[mentor_note: Bài này giải quyết một dạng câu hỏi rất hay gặp: đề cho sẵn đồ thị hoặc bảng biến thiên của một hàm f, rồi hỏi số điểm cực trị của một hàm ghép như g(x) = f(x² - 1). Cách làm truyền thống là lập bảng biến thiên cho hàm ghép — dài và dễ sai. Kỹ thuật Sơ đồ V thay bước đó bằng thao tác đếm giao điểm trên hình vẽ. Mình sẽ đi chậm: thống nhất ngôn ngữ trước, học quy trình trên một ví dụ sạch, rồi mới xem các bẫy.]

[skill: composite_extrema_counting_from_graph | Đếm cực trị hàm hợp từ đồ thị/BBT bằng kỹ thuật Sơ đồ V]

[prerequisite: l1_derivative_composite_function | Bản chất đạo hàm hàm hợp]

## TRƯỚC KHI BẮT ĐẦU: THỐNG NHẤT NGÔN NGỮ

Rất nhiều bạn rối ở dạng bài này không phải vì toán khó, mà vì không rõ chữ [math: f] đang trỏ vào cái gì. Ta thống nhất như sau.

**f là hàm mà đề bài cho sẵn đồ thị hoặc bảng biến thiên.** Khi nhìn f đứng một mình, ta gọi biến đầu vào của nó là [math: t]. Vậy các điểm cực trị của f là các giá trị [math: t_1, t_2, \dots] đọc trực tiếp từ đồ thị hoặc BBT đã cho.

**u là hàm bên trong**, nhận [math: x] và trả ra một giá trị để ném vào f. Bài toán cần xét là:

[math: g(x) = f\big(u(x)\big)]

[highlight: Đừng bị ám ảnh bởi chữ cái. Trên đề thi, trục ngang của đồ thị đã cho có thể ghi là x. Hãy tự nhẩm lại trong đầu: đó chính là biến đầu vào t của f. Điều duy nhất quan trọng là các giá trị t_i mà tại đó f đạt cực trị.]

Hình dung theo mô hình hộp đen: [math: x] đi vào hộp [math: u], đầu ra [math: t = u(x)] đi vào hộp [math: f], đầu ra cuối cùng là [math: g(x)].

[add_img: Giải thích cấu trúc hàm hợp theo mô hình hộp đen | Sơ đồ luồng ba khối nối tiếp | khối chữ nhật nhãn x, mũi tên sang khối chữ nhật nhãn u, mũi tên sang khối chữ nhật nhãn f, mũi tên đi ra nhãn g(x), dòng chú thích nhỏ dưới mũi tên giữa ghi t = u(x) | x, u, f, g(x), t = u(x) | minimalist_math_hsa | nền trắng, tỷ lệ 16:9, SVG, bố cục ngang]

Vì sao cực trị của [math: g] lại liên quan đến hai thứ riêng biệt? Vì đạo hàm hàm hợp là một tích:

[math: g'(x) = u'(x) \cdot f'\big(u(x)\big)]

Một tích bằng 0 khi ít nhất một thừa số bằng 0. Từ đó sinh ra đúng hai nguồn cực trị, và toàn bộ kỹ thuật nằm ở chỗ đếm đủ hai nguồn này.

[add_table: Hai nguồn sinh cực trị của hàm hợp | Nguồn | Phương trình | Ý nghĩa | Điều kiện được tính
Nguồn 1 | [math: u'(x) = 0] | Hàm trong u tự đổi chiều | Nghiệm bội lẻ của u'
Nguồn 2 | [math: u(x) = t_i] | Hàm ngoài f đổi chiều khi đầu vào đi qua t_i | Đường ngang y = t_i cắt xuyên đồ thị u]

## QUY TRÌNH 4 BƯỚC CỦA KỸ THUẬT SƠ ĐỒ V

Giữ quy trình này trong đầu. Mọi dạng bài của phương pháp đều chạy trên đúng 4 bước này.

[highlight: Bước 1 — Đọc t_i:] liệt kê các hoành độ cực trị của f từ đồ thị hoặc BBT đã cho. Đây chính là cao độ các đường ngang ta sẽ kẻ.

[highlight: Bước 2 — Vẽ phác u(x):] chỉ cần dáng điệu (parabol, đường thẳng, cubic...), không cần chính xác tuyệt đối.

[highlight: Bước 3 — Đếm Nguồn 2:] kẻ các đường ngang [math: y = t_i] lên đồ thị u. Chỉ nhận những giao điểm mà đường ngang **cắt xuyên** qua đồ thị. Chạm rồi quay lại (tiếp xúc) thì loại.

[highlight: Bước 4 — Đếm Nguồn 1:] giải [math: u'(x) = 0] và cộng số nghiệm bội lẻ vào tổng.

Tổng của Bước 3 và Bước 4 chính là số điểm cực trị cần tìm.

## VÍ DỤ MẪU: CHẠY QUY TRÌNH TRÊN MỘT BÀI TOÁN SẠCH

**Đề bài:** Hàm [math: f] có đúng hai điểm cực trị, tại các giá trị đầu vào [math: t_1 = 1] và [math: t_2 = 4]. Tìm số điểm cực trị của [math: g(x) = f(x^2)].

**Bước 1.** [math: t_1 = 1], [math: t_2 = 4]. Ta sẽ kẻ hai đường ngang [math: y = 1] và [math: y = 4].

**Bước 2.** [math: u(x) = x^2] là parabol bề lõm hướng lên, đỉnh tại gốc [math: O].

**Bước 3.** Kẻ đường ngang và đếm giao điểm cắt xuyên:
- Đường [math: y = 1]: cắt parabol tại [math: x = \pm 1] → nhận **2**.
- Đường [math: y = 4]: cắt parabol tại [math: x = \pm 2] → nhận **2**.

**Bước 4.** [math: u'(x) = 2x = 0 \iff x = 0] → nhận **1**.

**Kết luận:** [math: 2 + 2 + 1 = \mathbf{5}] điểm cực trị.

[add_img: Minh họa ví dụ mẫu với cả hai đường ngang đều cắt xuyên | Parabol u(x)=x² cùng hai đường ngang y=1 và y=4 | đường cong parabol nét liền màu xanh dương có đỉnh tại gốc O, đường ngang nét đứt màu xanh lá y=1 cắt parabol tại hai điểm đánh dấu tick xanh lá, đường ngang nét đứt màu xanh lá y=4 cắt parabol tại hai điểm đánh dấu tick xanh lá | u(x)=x^2, y=1 NHẬN 2, y=4 NHẬN 2 | minimalist_math_hsa | nền trắng, tỷ lệ 16:9, SVG, trục hoành nhãn x, trục tung nhãn t]

[reveal: Kiểm chứng lại bằng đạo hàm | 
Ta có [math: g'(x) = 2x \cdot f'(x^2)]. Vì [math: f'] triệt tiêu (bội lẻ) tại [math: t = 1] và [math: t = 4] nên:
[math: g'(x) = C \cdot x \cdot (x^2 - 1) \cdot (x^2 - 4) = C \cdot x (x-1)(x+1)(x-2)(x+2)]
Cả năm nghiệm [math: x \in \{0;\, \pm 1;\, \pm 2\}] đều bội lẻ, nên [math: g'] đổi dấu tại cả năm điểm. Đúng **5 cực trị**, khớp với kết quả đếm.]

Chú ý một chi tiết nhỏ ở ví dụ này: giá trị [math: u(0) = 0] không trùng với [math: t_1] hay [math: t_2], nên điểm [math: x = 0] chỉ xuất hiện ở Nguồn 1. Mọi thứ gọn gàng. Nhưng đời không luôn gọn như vậy.

## BẪY TIẾP XÚC: KHI CÁCH ĐẾM NGÂY THƠ PHẢN BỘI BẠN

Bây giờ bạn đã có quy trình trong tay. Hãy xem điều gì xảy ra nếu bỏ qua hai chữ "cắt xuyên" ở Bước 3.

**Đề bài:** Hàm [math: f] có đúng hai điểm cực trị tại [math: t_1 = -1] và [math: t_2 = 1]. Tìm số điểm cực trị của [math: g(x) = f(x^2 - 1)].

**Cách đếm ngây thơ (sai):** kẻ hai đường ngang lên đồ thị [math: u(x) = x^2 - 1]:
- Đường [math: y = -1] chạm parabol tại [math: x = 0] → đếm 1 giao điểm.
- Đường [math: y = 1] cắt parabol tại [math: x = \pm\sqrt{2}] → đếm 2 giao điểm.
- Cộng thêm cực trị gốc của [math: u] tại [math: x = 0] → tổng [math: 3 + 1 = 4].

**Đáp án đúng là 3.** Và đây là cách chạy quy trình chuẩn:

**Bước 3 sửa lại.** Đường [math: y = -1] chỉ **chạm** đỉnh parabol rồi quay lại. Phương trình [math: x^2 - 1 = -1] cho nghiệm kép [math: x = 0], tức bội chẵn, đạo hàm không đổi dấu → **LOẠI**, đóng góp 0. Đường [math: y = 1] cắt xuyên tại [math: \pm\sqrt{2}] → nhận 2.

**Bước 4.** [math: u'(x) = 2x = 0 \iff x = 0] → nhận 1.

**Tổng:** [math: 0 + 2 + 1 = \mathbf{3}].

[add_img: Minh họa bẫy tiếp xúc khiến đếm thừa cực trị | Parabol u(x)=x²-1 cùng đường ngang y=-1 | đường cong parabol nét liền màu xanh dương có đỉnh tại (0;-1), đường thẳng nét đứt màu cam y=-1 nằm ngang tiếp xúc đúng tại đỉnh, dấu nhân đỏ đậm đặt tại điểm tiếp xúc (0;-1) | u(x)=x^2-1, y=-1, TIẾP XÚC TẠI ĐỈNH (x = 0) → NGHIỆM KÉP: LOẠI | minimalist_math_hsa | nền trắng, tỷ lệ 16:9, SVG, trục hoành nhãn x, trục tung nhãn t]

[warning: Sai lầm chí mạng: đếm cả những giao điểm tiếp xúc. Đường ngang chạm đồ thị u rồi quay lại tương ứng với nghiệm bội chẵn, tại đó đạo hàm không đổi dấu nên không sinh cực trị. Chỉ nhận giao điểm cắt xuyên, tức nghiệm bội lẻ.]

Để ý điều thú vị: cách đếm ngây thơ cũng ra con số gần đúng ở ví dụ trước, nên nhiều bạn không nhận ra mình sai. Hai lỗi (đếm thừa điểm tiếp xúc, và ở ví dụ này là đếm trùng điểm [math: x=0]) chỉ lộ ra khi đề bài được thiết kế đúng chỗ hiểm. Trong phòng thi, đó chính là câu phân loại.

## VÌ SAO HAI NGUỒN KHÔNG BAO GIỜ TRÙNG NHAU

Một câu hỏi tự nhiên: điểm [math: x = 0] ở ví dụ trên vừa là chỗ đường [math: y = -1] chạm parabol, vừa là cực trị của [math: u]. Vậy có phải trừ đi một lần đếm?

[highlight: Không. Nếu u'(x) có nghiệm bội lẻ tại x₀ thì u(x) - u(x₀) chắc chắn có nghiệm bội chẵn tại chính x₀. Hai nguồn luôn bù trừ nhau, nên không bao giờ cùng đếm một điểm hai lần.]

Kiểm tra lại trên ví dụ: tại [math: x = 0], phương trình Nguồn 2 cho nghiệm kép (bội chẵn → loại), còn phương trình Nguồn 1 cho nghiệm đơn (bội lẻ → nhận). Điểm đó được đếm đúng một lần.

[tip: Phép thử tự kiểm tra trong phòng thi: nếu bạn thấy mình đang phải trừ bớt điểm trùng lặp, gần như chắc chắn bạn đã đếm nhầm một tiếp điểm ở Bước 3. Quy trình đúng không bao giờ buộc bạn phải trừ.]

## BẢN ĐỒ 5 DẠNG

Dạng 1 bạn vừa học là gốc. Bốn dạng còn lại chỉ khác ở bước chuẩn bị đầu vào, sau đó chạy đúng quy trình 4 bước.

[add_table: Năm dạng bài của kỹ thuật Sơ đồ V | Dạng | Đề cho biết | Bước chuẩn bị trước khi chạy 4 bước
Dạng 1 | Đồ thị hoặc BBT của [math: f(x)] | Không cần
Dạng 2 | Đồ thị hoặc BBT của [math: f(ax+b)] | Khôi phục cực trị của f bằng tịnh tiến và co giãn hoành độ
Dạng 3 | Đồ thị hoặc BBT của [math: f(\lvert x \rvert)] hoặc [math: \lvert f(x) \rvert] | Khôi phục cực trị của f bằng đối xứng và gấp đồ thị
Dạng 4 | Đồ thị hoặc BBT của [math: f(x)], hỏi về [math: f(\lvert u \rvert)] hoặc [math: \lvert f(u) \rvert] | Biến đổi đồ thị đầu ra trước khi kẻ đường ngang
Dạng 5 | Đồ thị hoặc BBT của [math: f(x)], tìm [math: m] để có [math: n] cực trị | Cô lập m, vẽ phần chứa x trước rồi cộng m sau]

[mentor_note: Bạn không cần học năm dạng như năm công thức rời rạc. Cả năm đều chạy trên cùng một quy trình, chỉ khác cách chuẩn bị đầu vào. Hiểu được điều này, bạn sẽ không bị động trước biến thể nào của đề thi — kể cả biến thể bạn chưa từng gặp khi luyện.]

[tip: Dạng 5 chỉ dùng được khi cô lập hoàn toàn tham số m ra khỏi x. Nếu m vẫn dính với x bên trong u, kỹ thuật này không áp dụng được và bạn phải chuyển hướng khác.]

## BA LỖI CẦN THUỘC LÒNG

[common_mistake: Đếm cả giao điểm tiếp xúc | Trước khi đếm, tự hỏi: đường ngang cắt xuyên hay chỉ chạm? Chỉ chạm thì loại. Nghiệm bội chẵn không sinh cực trị.]

[common_mistake: Quên cộng cực trị gốc của u | Đếm xong giao điểm, bắt buộc giải thêm u'(x) = 0. Đó là Nguồn 1 và luôn phải cộng vào tổng.]

[common_mistake: Thấy phải trừ trùng lặp nhưng vẫn làm tiếp | Đó là tín hiệu bạn đã đếm sai ở Bước 3. Dừng lại, rà soát các tiếp điểm. Quy trình đúng không bao giờ yêu cầu trừ bớt.]

## KIỂM TRA NGAY

[checkpoint: chk_l2_composite_extrema_01 | instant_feedback]

[retry_hint: Quay lại bản chất: cực trị chỉ sinh ra khi đạo hàm đổi dấu. Với mỗi đường ngang y = t_i, kiểm tra nó cắt xuyên hay chỉ chạm đồ thị u(x). Sau đó xét riêng phương trình u'(x) = 0. Hai nguồn không bao giờ trùng nhau, nên chỉ cần cộng lại.]

## CÔNG CỤ: VẼ PHÁC u(x) BẰNG TABLE

[casio_steps: UNVERIFIED | Vẽ phác nhanh hình dạng u(x) khi gặp hàm lạ | Bấm MENU rồi chọn Table | Nhập biểu thức u(x), ví dụ x^3-3x | Cài đặt Range: Start = -3, End = 3, Step = 0.5 | Đọc bảng giá trị để xác định chiều biến thiên và vị trí cực trị]

## BƯỚC TIẾP THEO

Bạn đã có quy trình 4 bước, một ví dụ sạch, một cái bẫy đã tháo gỡ, và tấm bản đồ 5 dạng. Mảnh ghép còn thiếu là bước chuẩn bị đầu vào cho Dạng 2 và Dạng 3 — khi đề không cho [math: f(x)] gốc mà cho [math: f(ax+b)] hoặc [math: f(\lvert x \rvert)].

[next_lesson: l3_graph_transform_extreme_recovery | Học cách khôi phục cực trị của f(x) từ đồ thị đã bị biến đổi — bước chuẩn bị bắt buộc cho Dạng 2 và Dạng 3.]

[mentor_note: Chốt lại điều duy nhất cần mang ra khỏi bài này: cực trị của hàm ghép đến từ hai nguồn riêng biệt, và đường ngang chỉ được tính khi cắt xuyên. Nắm chắc hai câu đó, bạn đã đi trước phần lớn thí sinh ở dạng bài này. Phần còn chỉ là luyện tập.]

<!-- test save -->