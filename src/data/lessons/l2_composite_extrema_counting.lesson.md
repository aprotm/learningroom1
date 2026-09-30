---
lesson_id: l2_composite_extrema_counting
version: 2.1.0
status: golden_sample
estimated_minutes: 6
---

# KỸ THUẬT SƠ ĐỒ V — ĐẾM CỰC TRỊ HÀM HỢP

[mentor_note: Một kỹ năng duy nhất: đếm cực trị của hàm hợp thẳng từ đồ thị f(x) đề cho. Không lý thuyết rời, không mẹo vặt — một quy trình dùng được ngay.]

[skill: composite_extrema_counting_from_graph | Đếm cực trị hàm hợp từ đồ thị/BBT bằng kỹ thuật Sơ đồ V]

[prerequisite: l1_derivative_composite_function | Đạo hàm hàm hợp]

## MỤC TIÊU — 3 VIỆC BẠN LÀM ĐƯỢC SAU BÀI NÀY

- Viết được phương trình các đường ngang [math: y = t_i] từ đồ thị hoặc BBT của hàm số [math: f(x)].
- Thực hiện đúng quy trình 4 bước để đếm cực trị của hàm hợp [math: f(u(x))] mà không bỏ sót cực trị riêng của [math: u(x)].
- Phát hiện điểm chạm của đường ngang với đồ thị [math: u(x)] và đặt nó đúng bước đếm: gạch ở bước 3, cộng ở bước 4.

Phạm vi bài này: [math: u(x)] luôn là hàm bậc 2. Các dạng [math: u(x)] khác (bậc 3, [math: ax+b], chứa giá trị tuyệt đối) xử lý ở L3 trở đi.

## VÍ DỤ MẪU

Đề cho đồ thị hàm số [math: f(x)] có hai cực trị tại [math: x = 1] và [math: x = 4] (khi đặt [math: t = u(x)], các mốc này trở thành [math: t_1 = 1] và [math: t_2 = 4]). Hỏi hàm hợp [math: g(x) = f(x^2)] có mấy điểm cực trị?

1. Đọc mốc của [math: f(x)]: viết hai đường ngang [math: y = 1] và [math: y = 4].
2. Phác [math: u(x) = x^2]: parabol ngửa, đỉnh tại gốc tọa độ.
3. Kẻ đường ngang, đếm chỗ cắt xuyên: [math: y = 1] gặp [math: x = \pm 1], [math: y = 4] gặp [math: x = \pm 2] → đếm 4.
4. Cộng cực trị riêng của [math: u(x)]: [math: u'(x) = 2x = 0] cho [math: x = 0] → cộng 1.

Đáp số: [math: 4 + 1 = 5] điểm cực trị.

[add_img: Minh họa ví dụ mẫu với mũi tên V dò giao điểm | Parabol u(x)=x² với hai đường ngang y=1 và y=4 | parabol nét liền xanh dương đỉnh tại gốc O, đường nét đứt xanh lá y=1 cắt tại hai chấm xanh lá, đường nét đứt xanh lá y=4 cắt tại hai chấm xanh lá, từ mỗi đường ngang hai mũi tên xanh lá chụm xuống hai chấm tạo hình chữ V | u(x)=x^2, y=1, y=4, mũi tên V dò từ mốc xuống giao điểm | minimalist_math_hsa | nền trắng, 16:9, SVG, trục ngang nhãn x, trục đứng nhãn t]

[tip: Vì sao có bước 4: đạo hàm [math: g'(x) = u'(x) \cdot f'(u(x))] bằng 0 trong hai trường hợp — [math: u(x)] tự đổi chiều, hoặc [math: u(x)] đi ngang mốc cực trị của [math: f(x)]. Bỏ trường hợp nào là đếm thiếu trường hợp đó.]

## QUY TRÌNH 4 BƯỚC

[add_table: Checklist đếm cực trị | Bước | Bạn làm gì | Chốt kiểm tra
1 | Đọc các mốc cực trị [math: t_i] của [math: f(x)], viết đường ngang [math: y = t_i] | [math: t_i] là cực trị của f(x), không phải của u(x)
2 | Phác dáng đồ thị [math: u(x)] | Cần đúng chiều lên xuống, không cần đẹp
3 | Đếm giao điểm cắt xuyên giữa đường ngang và đồ thị [math: u(x)] | Gặp điểm chạm: gạch, không đếm ở đây
4 | Giải [math: u'(x) = 0], cộng số nghiệm đơn | Nhóm cực trị riêng của u(x), gồm cả các điểm chạm]

Tên "sơ đồ V" đến từ động tác kẻ từ mỗi mốc cực trị của [math: f(x)] dò xuống đồ thị [math: u(x)] như hai nhánh chữ V để gom giao điểm — đúng hình mũi tên trong ví dụ trên.

## CÁI BẪY DUY NHẤT: ĐIỂM CHẠM

Cũng quy trình đó, đề giờ là: cho đồ thị hàm số [math: f(x)] có cực trị tại [math: x = -1] và [math: x = 1]; hỏi số cực trị của hàm hợp [math: g(x) = f(x^2 - 1)].

Ở bước 3, đường [math: y = -1] chỉ tạo một điểm chạm với đỉnh parabol [math: u(x) = x^2 - 1]: phương trình [math: x^2 - 1 = -1] cho nghiệm kép [math: x = 0]. Gạch nó ở bước 3.

Vì sao gạch mà không mất cực trị? Vì điểm chạm luôn trùng với [math: u'(x) = 0] — ở đây là [math: x = 0] — nên điểm đó được cộng lại ở bước 4, trong nhóm cực trị riêng của [math: u]. Đếm nó ở cả hai bước mới là lỗi: ra 4 thay vì 3.

Bước 3 còn 2 (đường [math: y = 1] cắt tại [math: \pm\sqrt{2}]); bước 4 cộng 1 ([math: x = 0]). Đáp số [math: 3].

[add_img: Minh họa điểm chạm và cách hạch toán đúng | Parabol u(x)=x²-1 với đường ngang y=-1 tạo điểm chạm tại đỉnh | parabol nét liền xanh dương đỉnh tại (0;-1), đường nét đứt cam y=-1 chạm đúng đỉnh có dấu X đỏ, đường nét đứt xanh lá y=1 cắt hai chấm xanh lá với hai mũi tên xanh lá chụm xuống tạo chữ V | u(x)=x^2-1, y=-1 điểm chạm: gạch bước 3 cộng bước 4, y=1 đếm 2 | minimalist_math_hsa | nền trắng, 16:9, SVG, trục ngang nhãn x, trục đứng nhãn t]

[warning: Đường ngang tạo điểm chạm với đồ thị u thì gạch ở bước 3. Không lo mất cực trị: điểm đó luôn trùng u'(x) = 0 nên đã được cộng ở bước 4.]

[tip: Hai phép tự thử: thấy mình muốn trừ một điểm trùng nghĩa là bạn vừa đếm điểm chạm ở cả hai bước; đường ngang không gặp đồ thị [math: u] thì đóng góp 0, đừng cố ghép.]

## LUYỆN NGAY — 4 CÂU

[practice: q_l2_01,q_l2_02,q_l2_03,q_l2_04 | targeted]

[next_lesson: l3_graph_transform_extreme_recovery | Khi đề không cho f gốc mà cho f(ax+b) hoặc f(|x|) — bài L3 xử lý khúc chuẩn bị đó.]

[mentor_note: Mang ra khỏi bài này một câu: đếm ở hai chỗ — u tự đổi chiều và u đi ngang mốc cực trị của f — và điểm chạm thì gạch ở bước 3, cộng ở bước 4. Bốn câu luyện thấy dễ là bạn sẵn sàng sang bài sau.]
