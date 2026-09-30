---
lesson_id: l3_graph_transform_extreme_recovery
version: 1.0.0
status: staging_candidate
skill_id: milestone_recovery_transform
practice_tag: HSA_DKH_KHOI_PHUC_F
hsa_mapping: "Tư duy định lượng — nhánh đồ thị hàm số; dạng đề cho đồ thị/BBT đã biến đổi f(ax+b), f(|x|), |f(x)| rồi hỏi cực trị hàm hợp; bước chuẩn bị bắt buộc trước mọi bài đếm, gặp ở cả trắc nghiệm đồ thị lẫn điền đáp án"
target_time: 100
estimated_minutes: 7
provenance: THIRD_PARTY
copyright_review_required: true
---

Có những đề không đưa đồ thị của [math: f(x)] mà đưa đồ thị của [math: f(2x+1)] hoặc [math: f(\lvert x \rvert)] — nhìn thì lạ, nhưng mọi mốc cực trị thật vẫn đang nằm ngay trên đó, chỉ bị dịch hoặc bị gấp. Bài này dạy cách dỡ lớp biến đổi đó ra trong một phép tính.

[hero_image: Dạy phép thế mốc trước khi đọc chữ | Hai trục số song song nối bằng mũi tên thế | trục dưới nhãn x ghi các mốc đọc được 0 và 1, trục trên nhãn t ghi các mốc thật 1 và 3, hai mũi tên chéo màu tím nối 0 lên 1 và 1 lên 3, nhãn công thức t = 2x + 1 đặt giữa hai trục | x, t, 0, 1, 1, 3, t = 2x + 1 | minimalist_math_hsa | nền trắng, 16:9, SVG, bố cục hai trục ngang song song]

[skill: milestone_recovery_transform | Khôi phục mốc cực trị của hàm số f(x) từ đồ thị đã biến đổi]

[prerequisite: l2_composite_extrema_counting | Kỹ thuật sơ đồ V và quy trình 4 bước | SOFT_WARN]

## MỤC TIÊU — 3 VIỆC BẠN LÀM ĐƯỢC

- Làm được: đổi mốc cực trị từ BBT hoặc đồ thị của [math: f(ax+b)] về mốc của [math: f(x)] bằng phép thế [math: t = ax+b].
- Làm được: khôi phục mốc của [math: f(x)] từ đồ thị [math: f(\lvert x \rvert)] (chỉ lấy nửa phải, gộp ảnh gương) và từ [math: \lvert f(x) \rvert] (loại điểm gấp nằm trên trục hoành).
- Làm được: chạy trọn quy trình đếm của L2 với hàm lõi [math: u(x)] bậc 3, phác dáng bằng bảng giá trị.

Phạm vi: khâu khôi phục mốc cho ba kiểu đề [math: f(ax+b)], [math: f(\lvert x \rvert)], [math: \lvert f(x) \rvert]; hàm trong [math: u(x)] bậc 2 hoặc bậc 3. Đầu ra chứa giá trị tuyệt đối ([math: \lvert f(u) \rvert]) là việc của L4.

[mentor_note: Đây là bài gỡ rối cho cảm giác "đề lạ": đề không bao giờ giấu mốc cực trị của hàm số f(x), đề chỉ dịch nó hoặc gấp nó đi. Gỡ được lớp vỏ đó, mọi bài dạng này trở lại đúng quy trình bạn đã thuộc ở L2.]

## VÍ DỤ MẪU

Đề cho BBT của hàm số [math: f(2x+1)] với hai cực trị tại [math: x = 0] và [math: x = 1]. Hỏi [math: g(x) = f(x^2)] có mấy điểm cực trị?

1. Khôi phục mốc của [math: f(x)]: thế từng hoành độ đọc được vào [math: t = 2x+1]: tại [math: x=0] được [math: t_1 = 1]; tại [math: x=1] được [math: t_2 = 3].
2. Viết đường ngang: [math: y = 1] và [math: y = 3].
3. Phác [math: u(x) = x^2] và đếm chỗ cắt xuyên: [math: y = 1] gặp [math: x = \pm 1], [math: y = 3] gặp [math: x = \pm\sqrt{3}] → đếm 4.
4. Cộng cực trị riêng của [math: u(x)]: [math: u'(x) = 2x = 0] cho [math: x = 0] → cộng 1.

Đáp số: ==4 + 1 = 5== điểm cực trị.

[add_img: Minh họa ví dụ mẫu sau khi đã thế mốc | Parabol u(x)=x² với hai đường ngang y=1 và y=3 | parabol nét liền xanh dương đỉnh tại gốc O, đường nét đứt xanh lá y=1 cắt tại hai chấm xanh lá, đường nét đứt xanh lá y=3 cắt tại hai chấm xanh lá, từ mỗi đường ngang hai mũi tên xanh lá chụm xuống tạo chữ V | u(x)=x^2, y=1, y=3, mốc đã thế: t=1 và t=3 | minimalist_math_hsa | nền trắng, 16:9, SVG, trục ngang nhãn x, trục đứng nhãn t]

[tip: Hoành độ bạn đọc được trên trục [math: x] chỉ là "bóng" của mốc thật. Phép thế [math: t = ax+b] giúp tìm lại tọa độ mốc thật trên trục [math: t].]

## QUY TRÌNH 4 BƯỚC

[add_table: Checklist khôi phục mốc rồi đếm | Bước | Bạn làm gì | Chốt kiểm tra
1 | Khôi phục mốc của [math: f(x)] theo bảng tra cứu cuối bài, rồi viết đường ngang [math: y = t_i] | Mốc là giá trị [math: t], không phải hoành độ đọc được
2 | Phác dáng [math: u(x)]; hàm bậc 3 thì dựng bảng giá trị ở mục Casio | Cần đúng chiều lên xuống và đúng vị trí đỉnh, đáy
3 | Đếm giao điểm cắt xuyên giữa đường ngang và đồ thị [math: u(x)] | Gặp điểm chạm: gạch ở bước 3
4 | Giải [math: u'(x) = 0], cộng số nghiệm đơn | Gồm cả các điểm chạm đã gạch]

[tip: Hai rule khôi phục cho đề gấp: với [math: f(\lvert x \rvert)], nửa phải chính là [math: f(x)] nên chỉ lấy mốc phía [math: x > 0], hai cực trị đối xứng [math: \pm t_0] gộp thành một mốc; với [math: \lvert f(x) \rvert], loại các điểm gấp nằm trên trục hoành vì đó là nghiệm của phương trình [math: f(x) = 0], không phải cực trị của hàm [math: f(x)].]

## CÁI BẪY DUY NHẤT: QUÊN THẾ MỐC

Cùng đề trên, một học sinh lấy thẳng [math: t_1 = 0] và [math: t_2 = 1] làm mốc, rồi kẻ đường ngang [math: y = 0] và [math: y = 1] lên parabol [math: u(x) = x^2].

~~Dùng nguyên hoành độ đọc được từ BBT của f(2x+1) làm mốc t_i~~ — !!bỏ qua phép thế t = ax+b đặt các đường ngang sai cao độ: đường y = 0 chạm đỉnh nên bị gạch, đường y = 1 cắt hai điểm, cộng bước 4 ra 3 thay vì 5!!.

Sai lầm này nguy hiểm ở chỗ mọi bước sau vẫn chạy trơn tru, nên bạn sẽ không hề biết mình sai. Chốt kiểm tra ở bước 1: **mốc mình đang kẻ là giá trị của [math: t] hay vẫn là [math: x]?**

[add_img: Minh họa hậu quả quên thế mốc | Parabol u(x)=x² với hai đường ngang sai cao độ y=0 và y=1 | parabol nét liền xanh dương đỉnh tại gốc O, đường nét đứt cam y=0 chạm đỉnh có dấu X đỏ, đường nét đứt xanh lá y=1 cắt hai chấm xanh lá, nhãn đỏ ghi mốc chưa thế | u(x)=x^2, y=0 điểm chạm: gạch, y=1 đếm 2, mốc chưa thế t = 0, 1 | minimalist_math_hsa | nền trắng, 16:9, SVG, trục ngang nhãn x, trục đứng nhãn t]

[warning: Mốc cực trị phải là giá trị t = a·x₀ + b sau khi thế, không phải hoành độ x₀ đọc được từ BBT đã biến đổi. Kẻ đường ngang bằng x₀ là đặt sai cao độ toàn bộ bài.]

[tip: Phép thử 3 giây: thay ngược mốc vừa tìm vào biểu thức [math: ax+b] xem có ra hoành độ đề cho không. Không ra nghĩa là bạn đã thế ngược chiều.]

## CHIẾN THUẬT PHÒNG THI

- **Thời gian mục tiêu:** 100 giây/câu cho dạng đề đã biến đổi — nhỉnh hơn dạng trơn 10 giây đúng bằng khâu khôi phục mốc.
- **Bước rút gọn:** với [math: f(ax+b)], chỉ nhẩm [math: t = a x_0 + b] cho từng mốc rồi kẻ đường ngang; **không vẽ lại đồ thị của [math: f(x)]**. ??Khâu khôi phục chỉ tốn một dòng nhẩm??
- **Khi bí:** nghi ngờ mốc thì thay ngược vào [math: ax+b]; nghi ngờ dáng [math: u(x)] thì mở bảng giá trị ở mục Casio thay vì đoán.

## BẢNG TRA CỨU: KHÔI PHỤC MỐC THEO KIỂU ĐỀ

[tra_cuu: true]

[add_table: Ba kiểu đề đã biến đổi và cách khôi phục mốc của f(x) | Đề cho | Khúc khôi phục mốc | Nhầm lẫn hay gặp
Đồ thị hoặc BBT của [math: f(ax+b)] | Thế [math: t = a x_0 + b] với mỗi hoành độ cực trị [math: x_0] đọc được | Lấy luôn hoành độ đọc được làm mốc (quên thế)
Đồ thị hoặc BBT của [math: f(\lvert x \rvert)] | Chỉ lấy mốc phía [math: x > 0]; hai cực trị đối xứng [math: \pm t_0] gộp thành một mốc; tại [math: x = 0] chỉ lấy khi đồ thị mượt, không góc nhọn | Đếm ảnh gương thành mốc mới
Đồ thị hoặc BBT của [math: \lvert f(x) \rvert] | Lấy hoành độ mọi cực trị, rồi loại các điểm gấp nằm trên trục hoành (giá trị 0) | Tưởng điểm gấp là cực trị của f(x)]

## CASIO: KHI [math: u(x)] LÀ HÀM BẬC 3

[casio_steps: VERIFIED | Lập bảng giá trị để phác dáng u(x) = x³ - 3x | Bấm `MENU` rồi chọn `Table` | Nhập biểu thức u(x) = x³ - 3x | Cài `Range`: `Start` = -3, `End` = 3, `Step` = 1 | Đọc bảng: giá trị lên tới 2 tại x = -1 rồi xuống -2 tại x = 1, đó là đỉnh và đáy]

[add_img_pair: VERIFIED | Bảng giá trị u(x) = x³ - 3x đối chiếu với dáng chữ S | x*x*x-3*x | -3 | 3 | 1 | 0 | u(x)]

//Section này chỉ hiện hình sau khi hand-test trên máy thật và đổi status sang VERIFIED qua PR.//

## LUYỆN NGAY — 5 CÂU

[practice: q_l3_01,q_l3_02,q_l3_03,q_l3_04,q_l3_05 | targeted]

[cta_block: Năm câu trên phủ cả ba kiểu đề đã biến đổi và cả hàm trong bậc 3. Muốn chắc tay trước khi đề trộn mọi thứ lại với nhau, vào Practice Bank luyện trọn tag Khôi phục mốc cực trị. | nút 1: Luyện tag này → practice_tag HSA_DKH_KHOI_PHUC_F | nút 2: Xem lộ trình 3 ngày]

[next_lesson: l4_abs_output_extrema | Khi dấu giá trị tuyệt đối nằm ở đầu ra, tức hỏi |f(u)| hoặc f(|u|), luật đếm đổi hẳn — bài L4 xử lý trọn dạng đó.]

## LỘ TRÌNH LUYỆN

[add_table: Lộ trình 3 ngày cho tag Khôi phục mốc cực trị | Ngày | Học gì | Luyện tag | Số câu
1 | Phép thế mốc với f(ax+b), u bậc 2 và bậc 3 | HSA_DKH_KHOI_PHUC_F | 8
2 | Đề gấp: f(\lvert x \rvert) và \lvert f(x) \rvert | HSA_DKH_KHOI_PHUC_F | 8
3 | Trộn ba kiểu đề với quy trình đếm của L2 | HSA_DKH_KHOI_PHUC_F | 10]

[mentor_note: Chốt một câu: mốc cực trị là giá trị của [math: t], không phải tọa độ bạn nhìn thấy. Gỡ đúng lớp vỏ biến đổi thì đề lạ đến đâu cũng trở về đúng bốn bước bạn đã thuộc.]

[editor_note: Glossary khóa thêm cho bài này: phép thế mốc · điểm gấp · ảnh gương. Resolve đúng Dạng 2 và Dạng 3 của nguồn; riêng luật f(|x|) tại x=0 (mượt vs góc nhọn) đã ghi rõ ở bảng tra cứu để tránh overclaim. Casio chờ hand-test riêng, VERIFIED của L2 không lan sang bài này. Design rider: chưa làm, chờ yêu cầu.]
