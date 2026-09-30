---
lesson_id: l5_abs_inner_composition
topic: ham_hop_so_do_v_ghep_truc
display_number: 5
title: "Sơ đồ V phần 4"
subtitle: "Khi dấu tuyệt đối chui vào trong hàm"
version: 2.0.0
status: staging_candidate
skill_id: abs_inner_composition_counting
practice_tag: HSA_DKH_GIATRI_TUYETDOI
hsa_mapping: "Tư duy định lượng — nhánh cực trị hàm hợp với giá trị tuyệt đối nằm bên trong; dạng f(|u|) và |f(|u|)| xuất hiện ở câu vận dụng cao"
target_time: 120
estimated_minutes: 8
provenance: THIRD_PARTY
copyright_review_required: true
---

**MỞ ĐẦU**
Bài trước em khoác áo giá trị tuyệt đối cho **kết quả**: [math: \lvert f(u) \rvert]. Hôm nay ta nhét dấu đó vào **bên trong**: [math: f(\lvert u \rvert)]. Nhìn na ná nhau, nhưng thứ tự thay đổi hoàn toàn — và thứ tự trong toán học thì không bao giờ vô tội. Bài này thầy chỉ em cách gấp đúng chỗ, rồi mọi thứ lại quay về sơ đồ V quen thuộc.

[minh_hoa: Hai thứ tự khoác áo giá trị tuyệt đối | Bên trái: chuỗi khối u → f → |·|, chú thích "|f(u)|: gấp đồ thị SAU CÙNG, đã học ở Bài 4". Bên phải: chuỗi khối u → |·| → f, chú thích "f(|u|): gấp ĐẦU VÀO trước khi đưa vào f — bài này". Mũi tên hai chiều giữa hai chuỗi kèm dấu ≠.]

[skill: abs_inner_composition_counting | Đếm cực trị khi dấu giá trị tuyệt đối nằm bên trong hàm hợp]

[prerequisite: l4_abs_output_extrema | Đã biết đếm cực trị với |f(u)| | SOFT_WARN]

## HỌC XONG BÀI NÀY, EM LÀM ĐƯỢC BA VIỆC

- Em nhìn đề là nói được ngay dấu tuyệt đối nằm trong hay nằm ngoài, và mỗi trường hợp phải gấp đồ thị mấy lần.
- Em gấp được đồ thị [math: f] theo trục tung để tạo hàm mới [math: F(t) = f(\lvert t \rvert)], kể cả việc xét điểm [math: t = 0] có sinh cực trị hay không.
- Em đếm đúng cực trị của [math: f(\lvert u \rvert)] và của dạng kép [math: \lvert f(\lvert u \rvert) \rvert] bằng sơ đồ V quen thuộc.

Phạm vi: [math: u] bậc 2 hoặc bậc 3; dạng tìm tham số [math: m] là việc của Bài 6.

[mentor_note: Bài này có một tư duy đẹp đáng mang theo cả đời: thứ tự thực hiện phép toán quyết định kết quả. Mặc áo trước hay mặc quần trước thì cũng là mặc, nhưng sai thứ tự là hỏng cả bộ. Toán cũng vậy thôi.]

## VÍ DỤ MỞ ĐẦU — GẤP TRƯỚC, ĐẾM SAU

Đề cho đồ thị [math: f] là parabol ngửa có đỉnh tại [math: t = 1], giá trị [math: f(1) = -1]. Hỏi [math: g(x) = f(\lvert x^2 - 1 \rvert)] có bao nhiêu điểm cực trị?

**Bước gấp — tạo hàm mới [math: F(t) = f(\lvert t \rvert)]:**

Giữ nguyên nhánh phải của [math: f] (phần [math: t \ge 0]): vẫn còn đỉnh tại [math: t = 1]. Lấy ảnh gương qua trục tung: sinh thêm đỉnh tại [math: t = -1]. Còn điểm [math: t = 0]? Tính [math: f'(0)]: với [math: f(t) = (t-1)^2 - 1] thì [math: f'(0) = -2 \neq 0], nên chỗ gấp tạo góc nhọn — [math: F] có thêm một cực đại tại [math: t = 0], giá trị [math: F(0) = 0].

Vậy [math: F] có ba cực trị: [math: t = -1], [math: t = 0], [math: t = 1]. Đồ thị [math: F] mang dáng chữ W.

**Bước đếm — sơ đồ V quen thuộc với [math: u(x) = x^2 - 1]:**

1. Nhóm 1: [math: u'(x) = 2x = 0 \Rightarrow x = 0] → đếm **1**.
2. Nhóm 2, kẻ ba đường ngang lên parabol [math: u]:
   - [math: y = -1]: chạm đúng đỉnh parabol → gạch, không đếm (luật điểm chạm của Bài 2).
   - [math: y = 0]: cắt tại [math: x = \pm 1] → đếm **2**.
   - [math: y = 1]: cắt tại [math: x = \pm\sqrt{2}] → đếm **2**.

Đáp số: ==1 + 2 + 2 = 5== điểm cực trị.

[do_thi: Đếm trên parabol u với ba đường ngang | Parabol u(x) = x² - 1 đỉnh (0; -1). Đường ngang y = -1 chạm đỉnh, dấu X cam kèm chú thích "chạm: gạch". Đường ngang y = 0 cắt tại (-1; 0) và (1; 0), chấm xanh lá. Đường ngang y = 1 cắt tại (-√2; 1) và (√2; 1), chấm xanh lá. Trục Ox từ -3 đến 3, Oy từ -2 đến 2.]

[tip: Em để ý không: khâu đếm y hệt Bài 2, không có gì mới. Toàn bộ chất liệu mới của bài hôm nay nằm ở bước gấp. Gấp đúng thì phần còn lại là chuyện đã thuộc.]

## HAI BƯỚC THEN CHỐT

[add_table: Hai bước then chốt cho f(|u|) | Bước | Em làm gì | Chỗ dễ hỏng
Gấp đầu vào | Từ đồ thị [math: f], dựng [math: F(t) = f(\lvert t \rvert)]: giữ nhánh [math: t \ge 0], lấy ảnh gương qua trục tung cho nhánh [math: t < 0] | Quên xét điểm [math: t = 0]: nếu [math: f'(0) \neq 0] thì chỗ gấp sinh thêm một cực trị
Đếm như Bài 2 | Đọc mốc cực trị trên [math: F] (không phải trên [math: f]!), kẻ đường ngang lên [math: u], đếm cắt xuyên, cộng cực trị riêng của [math: u] | Cầm nhầm mốc của [math: f] gốc đi đếm]

[warning: Mốc để kẻ đường ngang là mốc của F — hàm đã gấp — không phải mốc của f gốc. Đây là chỗ trượt chân nhiều nhất của dạng bài này.]

## CÁI BẪY MÀ THẦY THẤY HỌC SINH MẮC NHIỀU NHẤT

Quay lại ví dụ trên. Một học sinh lười gấp, cầm thẳng mốc của [math: f] gốc (chỉ có [math: t = 1]) đi đếm: đường [math: y = 1] cắt parabol [math: u] tại [math: \pm\sqrt{2}], cộng nhóm 1 tại [math: x = 0], ra **3 điểm**. Sai: đáp án là 5.

Em mất 2 điểm cực trị ở đâu? Mất ở hai mốc mà phép gấp sinh ra: đỉnh ảnh gương tại [math: t = -1] và cực đại tại [math: t = 0].

~~Cầm mốc của f gốc đi đếm cho f(|u|)~~ — !!dấu tuyệt đối nằm trong nghĩa là ĐẦU VÀO bị gấp. Chưa gấp đồ thị f ra F mà đã đếm thì chắc chắn thiếu cực trị, và thiếu trong im lặng vì các bước sau vẫn chạy trơn tru!!.

[do_thi: Vì sao phải gấp — so sánh f gốc và F đã gấp | Bên trái: parabol f đỉnh (1; -1), chỉ một cực trị. Bên phải: đồ thị F(t) = f(|t|) dáng chữ W với ba cực trị tại (-1; -1), (0; 0), (1; -1). Mũi tên lớn màu tím nối từ trái sang phải ghi "gấp theo trục tung". Nhãn đỏ dưới hình trái: "đếm bằng mốc này → thiếu 2 cực trị".]

[warning: Thấy f(|...|) là tay vẽ phác ngay F ở giấy nháp. Ba giây gấp đồ thị cứu cả câu 0.75 điểm.]

[tip: Trường hợp dễ thở duy nhất: nếu f vốn là hàm chẵn (đối xứng sẵn qua trục tung) thì f(|t|) = f(t), gấp xong y như cũ. Nhưng đề thi thật hiếm khi tử tế vậy, nên mặc định là gấp.]

## DẠNG KÉP |f(|u|)| — GẤP HAI LẦN

Gặp [math: \lvert f(\lvert u \rvert) \rvert] thì sao? Bình tĩnh: mỗi dấu tuyệt đối đòi đúng một lần gấp, và gấp theo đúng thứ tự từ trong ra ngoài.

1. Gấp lần một (dấu bên trong): [math: f \to F(t) = f(\lvert t \rvert)] — gấp theo trục tung.
2. Gấp lần hai (dấu bên ngoài): [math: F \to G(t) = \lvert F(t) \rvert] — lật phần dưới trục hoành lên trên, y hệt Bài 4.
3. Đếm trên [math: G] bằng sơ đồ V — lần này có cả nhóm điểm chạm-nghiệm của Bài 4, vì dấu ngoài cùng đã quay lại.

[add_table: Ba dạng, số lần gấp, và luật đếm đi kèm | Dạng hàm | Gấp mấy lần, theo trục nào | Có nhóm nghiệm (kiểu Bài 4) không?
[math: f(u)] | Không gấp | Không
[math: \lvert f(u) \rvert] | Không gấp | Có
[math: f(\lvert u \rvert)] | Một lần, trục tung | Không
[math: \lvert f(\lvert u \rvert) \rvert] | Hai lần: trục tung rồi trục hoành | Có]

## MẸO THI THẬT — THẦY HAY DÙNG

- **Thời gian:** 120 giây/câu. Phần trội ra so với dạng trơn dành trọn cho bước gấp — bước này vội là hỏng.
- **Bước rút gọn:** gấp xong chỉ cần giữ lại danh sách mốc của [math: F] kèm giá trị âm/dương tại mỗi mốc; không cần vẽ [math: F] đẹp. ??Danh sách mốc là thứ duy nhất phải mang sang bước đếm??
- **Khi bí:** không chắc [math: t = 0] có sinh cực trị không, nhẩm [math: f'(0)]. Khác 0 thì chỗ gấp là góc nhọn, chắc chắn thêm cực trị; bằng 0 thì [math: F] mượt tại đó, xét như điểm thường.

## BẢNG GHI NHỚ NHANH — IN RA DÁN GÓC BÀN

[tra_cuu: true]

[add_table: Nhìn dạng đề, biết ngay phải gấp thế nào | Dạng đề cho | Thao tác chuẩn bị trước khi đếm | Mốc dùng để kẻ đường ngang
[math: f(u)] | Không có | Mốc của [math: f]
[math: \lvert f(u) \rvert] | Không có, nhưng cộng nhóm nghiệm của [math: f] | Mốc của [math: f] và nghiệm của [math: f]
[math: f(\lvert u \rvert)] | Gấp [math: f] theo trục tung ra [math: F] | Mốc của [math: F]
[math: \lvert f(\lvert u \rvert) \rvert] | Gấp trục tung ra [math: F], gấp trục hoành ra [math: G] | Mốc của [math: G] và nghiệm của [math: G]]

## MÁY TÍNH CASIO — SOI DÁNG HÀM ĐÃ GẤP

[casio_steps: VERIFIED | Lập bảng giá trị để soi dáng F(t) = f(|t|) | Bấm `MENU` rồi chọn `Table` | Nhập biểu thức F(t) = (|x| - 1)² - 1 | Cài `Range`: `Start` = -2, `End` = 2, `Step` = 0.5 | Đọc bảng: giá trị đổi chiều tại t = -1 (đáy), t = 0 (đỉnh), t = 1 (đáy) tạo dáng chữ W]

[add_img_pair: VERIFIED | Bảng giá trị F(t) = (|t|-1)² - 1 đối chiếu với dáng chữ W | (abs(x)-1)**2-1 | -2 | 2 | 0.5 | 0 | F(t)]

## TỰ LUYỆN — 5 CÂU THẦY CHỌN KỸ

[practice: q_l5_01,q_l5_02,q_l5_03,q_l5_04,q_l5_05 | targeted]

[cta_block: Năm câu này thầy xếp đúng theo bậc thang: gấp với u bậc nhất, f chẵn sẵn, dạng kép với u bậc nhất, gấp với u bậc ba, rồi dạng kép với u bậc hai. Leo hết bậc thang mà không vấp, em chính thức nắm gọn cả họ giá trị tuyệt đối. Muốn thêm biến thể, vào Practice Bank theo tag dưới đây. | nút 1: Vào luyện tag này → practice_tag HSA_DKH_GIATRI_TUYETDOI | nút 2: Xem bảng bắt bệnh bên dưới]

[next_lesson: l6_parameter_extrema_argument | Khi đề không hỏi "mấy cực trị" mà hỏi "m bằng bao nhiêu để có n cực trị" — Bài 6 dạy em cô lập m và đếm ngược.]

## BẮT BỆNH — NẾU EM RA ĐÁP SỐ LẠ

[add_table: Đáp số của em lệch kiểu này... | ...thì em đã mắc bệnh này | ...và cách chữa nằm ở đây
Thiếu đúng 2 điểm đối xứng nhau | Em quên gấp đồ thị, đếm bằng mốc của f gốc | Mục "Cái bẫy mà thầy thấy học sinh mắc nhiều nhất"
Sai riêng ở điểm t = 0 | Em gấp đúng nhưng quên xét f'(0) — góc nhọn chỉ sinh ra khi f'(0) khác 0 | Mục "Hai bước then chốt"
Dạng kép mà ra đáp số của một lần gấp | Em mới gấp trục tung, quên gấp trục hoành cho dấu ngoài cùng | Mục "Dạng kép |f(|u|)| — Gấp hai lần"
Ra đúng đáp số của |f(u)| | Em gấp nhầm thứ tự: gấp đồ thị cuối thay vì gấp đầu vào | Mục "Mở đầu" và hình so sánh hai thứ tự]

[mentor_note: Chốt một câu: dấu tuyệt đối nằm trong thì gấp đầu vào, nằm ngoài thì gấp kết quả, nằm cả hai thì gấp hai lần theo thứ tự từ trong ra ngoài. Cầm câu đó trong tay, họ giá trị tuyệt đối không còn cửa làm khó em.]
