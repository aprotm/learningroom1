---
lesson_id: l1_derivative_composite_function
topic: ham_hop_so_do_v_ghep_truc
display_number: 1
title: "Đạo hàm hàm hợp"
subtitle: "Nền tảng hai cửa"
version: 2.0.0
status: staging_candidate
skill_id: composite_derivative_setup
practice_tag: HSA_DKH_CUCTRI_HOP
hsa_mapping: "Tư duy định lượng — nền tảng của mọi câu cực trị hàm hợp; kỹ năng viết đạo hàm tích và tách hai họ phương trình xuất hiện ngầm trong 100% câu dạng này"
target_time: 30
estimated_minutes: 5
provenance: THIRD_PARTY
copyright_review_required: true
---

Mọi câu đếm cực trị hàm hợp đều bắt đầu bằng đúng một động tác: viết đạo hàm của [math: g(x) = f(u(x))] và tách nó thành hai cánh cửa. Bài này dạy động tác đó — làm không chắc ở đây thì mọi kỹ thuật đếm phía sau đều sụp.

[add_tikz: Tích đạo hàm mở ra hai cánh cửa | Sơ đồ phân nhánh từ phương trình tích ra hai họ phương trình]
\begin{tikzpicture}[>=latex, font=\footnotesize]
  % box trung tâm: phương trình tích
  \node[draw, fill=black!5, rounded corners, inner sep=8pt, minimum width=70mm] (eq) at (0,0)
    {$g'(x) \;=\; u'(x) \cdot f'(u(x)) \;=\; 0$};
  % hai cửa con
  \node[draw, fill=blue!8, rounded corners, inner sep=6pt, minimum width=55mm] (doorA) at (-4,-2.8)
    {\textbf{Cửa 1} \\[2pt] $u'(x)=0$};
  \node[draw, fill=violet!10, rounded corners, inner sep=6pt, minimum width=55mm] (doorB) at (4,-2.8)
    {\textbf{Cửa 2} \\[2pt] $u(x)=t_i$};
  % mũi tên phân nhánh
  \draw[->, thick, blue!70!black] (eq.south west) .. controls +(-0.5,-0.8) .. (doorA.north);
  \draw[->, thick, violet] (eq.south east) .. controls +(0.5,-0.8) .. (doorB.north);
  % chú thích nguồn
  \node[hsa label, blue!70!black, below=2pt] at (doorA.south) {u tự đổi chiều};
  \node[hsa label, violet, below=2pt] at (doorB.south) {u đi ngang mốc của f};
\end{tikzpicture}
[/add_tikz]

[skill: composite_derivative_setup | Viết đạo hàm hàm hợp và tách hai họ phương trình]

[prerequisite: none | Bài nền đầu tiên của module | SOFT_WARN]

## MỤC TIÊU — 3 VIỆC BẠN LÀM ĐƯỢC

- Làm được: viết đúng [math: g'(x) = u'(x) \cdot f'(u(x))] cho mọi hàm hợp đề cho.
- Làm được: tách từ phương trình tích thành đúng hai họ phương trình [math: u'(x) = 0] và [math: u(x) = t_i].
- Làm được: đọc mốc [math: t_i] từ đồ thị hoặc BBT của [math: f] mà **không nhầm sang tung độ** hay sang hoành độ cực trị của [math: g].

Phạm vi: bài này dừng ở bước **lập phương trình**. Việc đếm nghiệm để ra số cực trị là việc của Bài 2.

[mentor_note: Đây là bài nền ngắn nhất module nhưng gánh toàn bộ phần sau: mọi kỹ thuật đếm từ Bài 2 đến Bài 7 đều chạy trên hai họ phương trình bạn lập ở đây. Năm phút cho một động tác dùng cả kỳ thi.]

## VÍ DỤ MẪU

Đề cho đồ thị [math: f] có hai cực trị tại [math: t_1 = 0] và [math: t_2 = 2]. Xét [math: g(x) = f(x^3 - 3x)]. Hỏi phải xét tất cả mấy phương trình để tìm ứng viên cực trị của [math: g]?

1. Tách hàm trong: [math: u(x) = x^3 - 3x], suy ra [math: u'(x) = 3x^2 - 3].
2. Viết tích: [math: g'(x) = (3x^2 - 3) \cdot f'(x^3 - 3x)].
3. Mở cửa 1: [math: 3x^2 - 3 = 0] → **1 phương trình**.
4. Mở cửa 2: [math: u(x)] phải bằng từng mốc của [math: f] → [math: x^3 - 3x = 0] và [math: x^3 - 3x = 2] → **2 phương trình**.

Đáp số: ==3== phương trình cần xét.

[add_tikz: Chuỗi hộp đen và hai họ phương trình | Ba khối hộp nối tiếp kèm nhánh phương trình bên dưới]
\begin{tikzpicture}[>=latex, font=\footnotesize,
  box/.style={draw, fill=black!5, rounded corners, inner sep=5pt, minimum size=10mm}]
  % ba khối hộp
  \node[box] (X) at (0,0) {$x$};
  \node[box, fill=blue!8] (U) at (2.5,0) {$u(x)=x^3-3x$};
  \node[box, fill=violet!10] (F) at (5.2,0) {$f$};
  \draw[hsa axis] (X) -- (U);
  \draw[hsa axis] (U) -- (F);
  % phương trình dưới u (cửa 1)
  \node[hsa label, blue!70!black] at (2.5,-1.2) {Cửa 1: $u'(x)=3x^2-3=0$};
  % phương trình dưới f (cửa 2)
  \node[hsa label, violet] at (5.2,-1.2) {Cửa 2: $u(x)=0$ hoặc $u(x)=2$};
\end{tikzpicture}
[/add_tikz]

[tip: Một tích bằng 0 khi **ít nhất một thừa số** bằng 0. Đó là toàn bộ lý do tồn tại của hai cánh cửa — không có cửa thứ ba.]

## QUY TRÌNH 3 BƯỚC

[add_table: Checklist lập phương trình cực trị hàm hợp | Bước | Bạn làm gì | Chốt kiểm tra
1 | Gọi tên hàm trong [math: u(x)] rồi tính [math: u'(x)] | Chưa cần khai triển gì thêm
2 | Viết [math: g'(x) = u'(x) \cdot f'(u(x))] dưới dạng tích | Giữ nguyên [math: f'(u(x))], không cố khai triển
3 | Tách hai họ: [math: u'(x) = 0] và [math: u(x) = t_i] với [math: t_i] đọc từ đồ thị/BBT của [math: f] | [math: t_i] là **hoành độ** cực trị của f]

## CÁI BẪY DUY NHẤT: BỎ MẤT THỪA SỐ [math: u'(x)]

Một học sinh viết: ~~g'(x) = f'(x^3 - 3x)~~ rồi giải [math: x^3 - 3x \in \{0;\, 2\}] và kết luận xong. !!Bỏ thừa số u'(x) là đóng sập cửa 1: mất trắng họ phương trình u'(x) = 0, tức mất các điểm x = \pm 1 mà đáng ra phải xét!!.

Hệ quả: mọi bước đếm phía sau thiếu hẳn một nhóm cực trị, và sai mà không biết mình sai. Chốt kiểm tra sau khi viết tích: **đếm đủ hai thừa số chưa?**

[warning: Đạo hàm hàm hợp luôn là TÍCH của hai thừa số. Thiếu u'(x) là thiếu một họ phương trình, không phải thiếu một nghiệm.]

[tip: Phản xạ tự thử: viết xong [math: g'], lấy ngón tay che từng thừa số — nếu che đi mà danh sách phương trình không đổi, nghĩa là bạn chưa thật sự dùng thừa số đó.]

## CHIẾN THUẬT PHÒNG THI

- **Thời gian mục tiêu:** bước viết tích và tách hai họ phải xong trong **15 giây đầu** của ngân sách 90 giây/câu.
- **Bước rút gọn:** không khai triển [math: f'(u(x))], không giải gì ở bước này — chỉ cần dạng tích và danh sách phương trình. ??Giữ f'(u) nguyên dạng là cách nhanh nhất??
- **Khi bí:** nhớ đúng một câu — tích bằng 0 khi ít nhất một thừa số bằng 0 — rồi viết lại hai cửa từ đầu.

## BẢNG TRA CỨU: ĐỌC MỐC [math: t_i] Ở ĐÂU?

[tra_cuu: true]

[add_table: Ba nguồn đề thường cho và cách đọc mốc cực trị của f | Đề cho dưới dạng | Đọc t_i ở đâu | Nhầm lẫn hay gặp
Đồ thị của f | Hoành độ các đỉnh và đáy | Lấy nhầm tung độ (giá trị cực trị)
BBT của f | Cột x tại hàng y' đổi dấu | Lấy nhầm hàng y (giá trị cực trị)
Bảng giá trị của f | Không đọc trực tiếp được, đề sẽ cho BBT hoặc đồ thị | Tự suy mốc từ giá trị lớn nhất trong bảng]

## CASIO

N/A — bài này không cần phác dáng hàm lạ; máy tính chỉ vào cuộc từ Bài 2 khi phải vẽ nhanh [math: u(x)].

## LUYỆN NGAY — 5 CÂU

[practice: q_l1_01,q_l1_02,q_l1_03,q_l1_04,q_l1_05 | targeted]

[cta_block: Năm câu trên kiểm tra đúng một động tác: tách hai cửa. Muốn thấy động tác này thành kỹ năng đếm hoàn chỉnh, sang Bài 2 — nơi sơ đồ V xuất hiện. | nút 1: Luyện tag này → practice_tag HSA_DKH_CUCTRI_HOP | nút 2: Sang Bài 2 luôn]

[next_lesson: l2_composite_extrema_counting | Đã có hai họ phương trình, giờ học cách đếm nghiệm của chúng thẳng trên hình vẽ bằng sơ đồ V.]

## LỘ TRÌNH LUYỆN

[add_table: Lộ trình 2 ngày cho nền tảng đạo hàm hàm hợp | Ngày | Học gì | Luyện tag | Số câu
1 | Viết tích và tách hai họ phương trình | HSA_DKH_CUCTRI_HOP | 5
2 | Trộn với bài đọc mốc t_i trước khi vào Bài 2 | HSA_DKH_CUCTRI_HOP | 8]

[mentor_note: Chốt một câu: đạo hàm hàm hợp là một tích, và tích thì mở đúng hai cửa — u tự đổi chiều, hoặc u đi ngang mốc cực trị của f. Nhớ được câu đó, bạn bước vào Bài 2 với tư thế của người hiểu bài, không phải người học vẹt.]

[editor_note: Bài này resolve reference prerequisite của Bài 2 — cần merge trước khi Bài 2 lên production. Glossary khóa cho bài: thừa số · họ phương trình. Casio N/A có chủ đích. Design rider: chưa làm, chờ yêu cầu.]
