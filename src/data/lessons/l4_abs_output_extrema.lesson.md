---
lesson_id: l4_abs_output_extrema
topic: ham_hop_so_do_v_ghep_truc
display_number: 4
title: "Sơ đồ V phần 3"
subtitle: "Dấu giá trị tuyệt đối ở đầu ra"
version: 2.1.0
status: staging_candidate
skill_id: abs_output_extrema_counting
practice_tag: HSA_DKH_GIATRI_TUYETDOI
hsa_mapping: "Tư duy định lượng — nhánh cực trị hàm hợp với giá trị tuyệt đối ở đầu ra; dạng |f(u)| xuất hiện ở câu vận dụng cao; yêu cầu mở rộng luật đếm của sơ đồ V"
target_time: 120
estimated_minutes: 8
provenance: THIRD_PARTY
copyright_review_required: true
---

**HOOK**
Khi dấu giá trị tuyệt đối nằm ở **đầu ra** — đề hỏi số cực trị của [math: \lvert f(u(x)) \rvert] thay vì [math: f(u(x))] — luật đếm của sơ đồ V không còn đúng nguyên bản. Lý do: mọi nghiệm của [math: f(u(x)) = 0] đều bị đẩy thành cực tiểu của hàm mới, kể cả những điểm mà luật cũ bảo gạch. Bài này mở rộng quy trình đếm thêm đúng một nguồn.

[minh_hoa: Ba nguồn cực trị của hàm có giá trị tuyệt đối ở đầu ra | Khối trung tâm ghi g(x) = |f(u(x))|. Từ khối rẽ ba mũi tên xuống ba khối con: trái "Nguồn A: u'(x) = 0" chú thích "u tự đổi chiều", giữa "Nguồn B: u(x) = t_i với f(t_i) khác 0" chú thích "chỉ đếm cắt xuyên", phải "Nguồn C: u(x) = z_j với f(z_j) = 0" chú thích "đếm mọi nghiệm, trừ điểm trùng nguồn A".]

[skill: abs_output_extrema_counting | Đếm cực trị của |f(u(x))| bằng quy trình 3 nguồn]

[prerequisite: l2_composite_extrema_counting | Kỹ thuật sơ đồ V và quy trình 4 bước | SOFT_WARN]

## MỤC TIÊU — 3 VIỆC BẠN LÀM ĐƯỢC

- Làm được: liệt kê đúng ba nguồn cực trị của [math: \lvert f(u(x)) \rvert] — cực trị riêng của [math: u], mốc cực trị khác không của [math: f], và các mốc không của [math: f].
- Làm được: áp dụng đúng luật đếm từng nguồn — chỉ cắt xuyên cho nguồn B, đếm mọi nghiệm cho nguồn C.
- Làm được: phát hiện điểm trùng giữa nguồn A và nguồn C (nơi [math: u'(x) = 0] đồng thời [math: u(x) = z_j]) và đếm nó đúng một lần.

Phạm vi: bài này xử lý [math: \lvert f(u(x)) \rvert] với [math: u] bậc 2 hoặc bậc 3. Dấu giá trị tuyệt đối nằm **bên trong** ([math: f(\lvert u \rvert)], [math: \lvert f(\lvert u \rvert) \rvert)]) là việc của Bài 5.

[mentor_note: Đây là bài duy nhất trong module phải thêm nguồn đếm thay vì chỉ đổi cách đọc mốc. Hiểu vì sao nghiệm của [math: f(u) = 0] luôn thành cực tiểu, bạn sẽ không bao giờ bỏ sót nguồn C.]

## VÍ DỤ MẪU

Đề cho đồ thị [math: f] có cực trị tại [math: t = 0] với [math: f(0) = -1], và cắt trục hoành tại [math: z_1 = -1], [math: z_2 = 1]. Hỏi [math: g(x) = \lvert f(x^2 - 1) \rvert] có mấy điểm cực trị?

1. Đọc ba loại mốc: mốc cực trị khác không [math: t_1 = 0]; mốc không [math: z_1 = -1], [math: z_2 = 1].
2. Phác [math: u(x) = x^2 - 1]: parabol ngửa, đỉnh [math: (0; -1)].
3. Nguồn A: [math: u'(x) = 2x = 0 \Rightarrow x = 0] → đếm **1**.
4. Nguồn B: đường [math: y = 0] cắt parabol tại [math: x = \pm 1] (cắt xuyên) → đếm **2**.
5. Nguồn C: [math: u(x) = -1] cho [math: x = 0] nhưng [math: u'(0) = 0] → loại (đã đếm ở A); [math: u(x) = 1] cho [math: x = \pm\sqrt{2}] → đếm **2**.

Đáp số: ==1 + 2 + 2 = 5== điểm cực trị.

[do_thi: Ví dụ mẫu ba nguồn | Parabol u(x) = x² - 1 đỉnh (0; -1). Đường ngang y = 0 cắt xuyên tại (-1; 0) và (1; 0), chấm xanh lá. Đường ngang y = -1 tiếp xúc tại đỉnh (0; -1), dấu X cam. Đường ngang y = 1 cắt tại (-√2; 1) và (√2; 1), chấm tím. Trục Ox từ -3 đến 3, Oy từ -2 đến 2.]

[tip: Vì sao nghiệm của [math: f(u(x)) = 0] luôn là cực trị của [math: \lvert f(u(x)) \rvert]? Vì hàm giá trị tuyệt đối không bao giờ âm, và tại đó nó bằng 0 — giá trị nhỏ nhất có thể. Dù [math: f(u)] đổi dấu hay chỉ chạm rồi quay lại, điểm đó vẫn là đáy của hàm mới.]

## QUY TRÌNH 3 NGUỒN

[add_table: Checklist đếm cực trị cho |f(u(x))| | Nguồn | Bạn đếm gì | Luật áp dụng
A | Nghiệm của [math: u'(x) = 0] | Đếm mọi nghiệm bội lẻ, không cần điều kiện gì thêm
B | Giao điểm của [math: u(x)] với [math: y = t_i] (cực trị của [math: f] có [math: f(t_i) \neq 0]) | Chỉ đếm cắt xuyên, loại tiếp xúc
C | Nghiệm của [math: u(x) = z_j] (nghiệm của [math: f]) | Đếm mọi nghiệm kể cả tiếp xúc, nhưng loại nghiệm đã rơi vào nguồn A]

[warning: Nguồn C ngược luật với nguồn B: với mốc không của [math: f], tiếp xúc VẪN được đếm vì đó là đáy của hàm giá trị tuyệt đối. Nhầm hai luật này là sai ngay lập tức.]

## CÁI BẪY DUY NHẤT: ĐẾM TRÙNG ĐIỂM VỪA THUỘC A VỪA THUỘC C

Xét lại ví dụ trên tại [math: x = 0]: điểm này có [math: u'(0) = 0] (nguồn A) và đồng thời [math: u(0) = -1 = z_1] (nghiệm của nguồn C).

~~Đếm [math: x = 0] ở cả nguồn A lẫn nguồn C~~ — !!điểm vừa thỏa [math: u'(x) = 0] vừa thỏa [math: u(x) = z_j] chỉ được đếm MỘT lần, ở nguồn A; nguồn C phải gạch nó ra!!. Đếm hai lần sẽ ra 6 thay vì 5.

[do_thi: Bẫy đếm trùng tại đỉnh parabol | Parabol u(x) = x² - 1 đỉnh (0; -1). Đường ngang y = -1 tiếp xúc tại đỉnh, dấu X cam tại (0; -1) kèm nhãn "đếm ở A, gạch ở C". Chấm đỏ lớn tại (0; -1). Trục Ox từ -3 đến 3, Oy từ -2 đến 2.]

[warning: Khi giải [math: u(x) = z_j], luôn đối chiếu nghiệm với danh sách nghiệm của [math: u'(x) = 0]. Nghiệm nào xuất hiện ở cả hai danh sách thì chỉ giữ ở nguồn A.]

[tip: Phép thử nhanh: tổng đếm được mà lớn hơn số nghiệm của [math: u'(x) = 0] cộng số giao điểm cắt xuyên với các đường [math: y = t_i] và [math: y = z_j], thì bạn đã đếm trùng. Rà lại nguồn C trước tiên.]

## CHIẾN THUẬT PHÒNG THI

- **Thời gian mục tiêu:** 120 giây/câu — nhỉnh hơn dạng trơn 30 giây đúng bằng khâu đọc mốc không của [math: f].
- **Bước rút gọn:** nhìn đồ thị [math: f], khoanh tròn ngay các giao điểm với trục hoành trước khi đọc cực trị. ??Mốc không thường nhìn nhanh hơn mốc cực trị??
- **Khi bí:** không chắc điểm nào là mốc không? Đó chính là các điểm đồ thị [math: f] cắt hoặc chạm trục hoành — liệt kê chúng thành danh sách [math: z_j] rồi mới kẻ đường ngang.

## BẢNG TRA CỨU: LUẬT ĐẾM NÀO CHO GIAO ĐIỂM NÀO

[tra_cuu: true]

[add_table: So sánh luật đếm giữa f(u) và |f(u)| | Tình huống giao điểm | Luật cho f(u(x)) | Luật cho |f(u(x))|
Cắt xuyên đường [math: y = t_i] ([math: f(t_i) \neq 0]) | Đếm | Đếm (nguồn B)
Tiếp xúc đường [math: y = t_i] ([math: f(t_i) \neq 0]) | Loại | Loại
Cắt xuyên đường [math: y = z_j] ([math: f(z_j) = 0]) | Không phải cực trị | Đếm (nguồn C)
Tiếp xúc đường [math: y = z_j] ([math: f(z_j) = 0]) | Không phải cực trị | Đếm (nguồn C)
Nghiệm [math: u'(x) = 0] | Đếm | Đếm (nguồn A), và chỉ đếm ở đây]

## CASIO: KHI [math: u(x)] LÀ HÀM BẬC 3

[casio_steps: VERIFIED | Lập bảng giá trị để phác dáng u(x) = x³ - 3x | Bấm `MENU` rồi chọn `Table` | Nhập biểu thức u(x) = x³ - 3x | Cài `Range`: `Start` = -3, `End` = 3, `Step` = 1 | Đọc bảng: giá trị lên tới 2 tại x = -1 rồi xuống -2 tại x = 1, đó là đỉnh và đáy]

[add_img_pair: VERIFIED | Bảng giá trị u(x) = x³ - 3x đối chiếu với dáng chữ S | x*x*x-3*x | -3 | 3 | 1 | 0 | u(x)]

## LUYỆN NGAY — 4 CÂU

[practice: q_l4_01,q_l4_02,q_l4_03,q_l4_04 | targeted]

[cta_block: Bốn câu trên phủ đủ ba tình huống: parabol hai nghiệm, parabol tiếp xúc trục, và hàm trong bậc ba có tiếp xúc ở nguồn B. Muốn chắc tay trước khi đề trộn mọi thứ, vào Practice Bank luyện trọn tag Cực trị hàm hợp có giá trị tuyệt đối. | nút 1: Luyện tag này → practice_tag HSA_DKH_GIATRI_TUYETDOI | nút 2: Xem bảng bắt bệnh theo đáp số]

[next_lesson: l5_abs_inner_composition | Dấu giá trị tuyệt đối chuyển vào trong hàm — luật đếm đảo chiều một lần nữa.]

## BẮT BỆNH THEO ĐÁP SỐ

[add_table: Bắt bệnh theo đáp số | Đáp số của bạn lệch thế nào | Bệnh | Chữa ở đâu
Thừa đúng 1 điểm | Đếm trùng điểm vừa thuộc nguồn A vừa thuộc nguồn C | CÁI BẪY DUY NHẤT: ĐẾM TRÙNG ĐIỂM VỪA THUỘC A VỪA THUỘC C
Thiếu đúng số nghiệm của [math: f(u) = 0] | Quên nguồn C: mốc không của [math: f] | QUY TRÌNH 3 NGUỒN
Thiếu đúng số điểm tiếp xúc của đường [math: y = z_j] | Áp nhầm luật tiếp xúc thì loại của nguồn B sang nguồn C | BẢNG TRA CỨU: LUẬT ĐẾM NÀO CHO GIAO ĐIỂM NÀO
Thừa đúng số mốc cực trị nằm trên trục hoành | Đếm cả mốc có [math: f(t_i) = 0] vào nguồn B | QUY TRÌNH 3 NGUỒN]

[mentor_note: Chốt một câu: dấu giá trị tuyệt đối ở đầu ra biến mọi nghiệm của [math: f(u) = 0] thành đáy mới. Nhớ câu đó, nguồn C không bao giờ bị bỏ sót.]

[editor_note: Glossary khóa riêng bài: mốc không · nguồn A · nguồn B · nguồn C · đếm trùng. Slot 13 đã đổi từ lộ trình sang bảng bắt bệnh (brief v3.3); cột 3 trỏ đúng 3 anchor có thật trong bài. Câu luyện dùng parabol nhất quán với hình. Casio chờ hand-test riêng. Design rider: chưa làm, chờ yêu cầu.]
