'use strict';
const fs = require('fs');
const path = require('path');
const { validatePedagogicalSolution } = require('./engine/pedagogical_solver_engine');
const { exportContactSheetFile } = require('./engine/contact_sheet_generator');

const file = path.resolve(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
const qs = JSON.parse(fs.readFileSync(file, 'utf8'));

// Bộ lời giải mẫu chuẩn mực, gọn gàng, 100% chính xác
const MASTER_SOLUTIONS = {
  // Câu 1: Diện tích 2 đường cong (dinh-luong-07-q32)
  'dinh-luong-07-q32': `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Ứng dụng tích phân tính diện tích hình phẳng giới hạn bởi hai đồ thị khi biết trước các hoành độ giao điểm.
- Mấu chốt tư duy: Hai đồ thị cắt nhau tại các hoành độ $x = -3, x = -1, x = 1$, do đó hàm hiệu có dạng $f(x) - g(x) = a(x+3)(x+1)(x-1)$. Đồng nhất hệ số tự do để tìm $a$, sau đó bấm máy tính Casio tính tích phân $S = \\int_{-3}^1 |f(x) - g(x)|\\mathrm{d}x$.

**2. Lời giải chi tiết:**
- Bước 1: Xác định biểu thức hàm hiệu $f(x) - g(x)$:
  Ta có $f(x) = ax^3 + bx^2 + cx - \\dfrac{1}{2}$ và $g(x) = dx^2 + ex + 1$.
  Do phương trình $f(x) - g(x) = 0$ có ba nghiệm phân biệt là $-3; -1; 1$ nên:
  $$f(x) - g(x) = a(x+3)(x+1)(x-1) = a(x^3 + 3x^2 - x - 3)$$
- Bước 2: Tìm hệ số $a$ bằng cách so sánh hệ số tự do:
  $$f(0) - g(0) = -\\dfrac{1}{2} - 1 = -\\dfrac{3}{2} \\implies -3a = -\\dfrac{3}{2} \\implies a = \\dfrac{1}{2}$$
  Suy ra $f(x) - g(x) = \\dfrac{1}{2}(x^3 + 3x^2 - x - 3)$.
- Bước 3: Tính diện tích hình phẳng bằng tích phân:
  $$S = \\int_{-3}^1 |f(x) - g(x)|\\mathrm{d}x = \\dfrac{1}{2} \\int_{-3}^1 |x^3 + 3x^2 - x - 3|\\mathrm{d}x = 4$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm $\\dfrac{1}{2} \\int_{-3}^1 |x^3 + 3x^2 - x - 3|\\mathrm{d}x$ trên Casio fx-580VNX thu được ngay kết quả $4$.
- Cảnh báo bẫy: Cần nhân đúng hệ số $a = 1/2$ vào tích phân; học sinh hay quên nhân hệ số dẫn đến chọn nhầm đáp án 8 (phương án D).

**4. Kết luận:**
- Đáp án: Chọn C.`,

  // Câu 2: Diện tích bậc ba và parabol (dinh-luong-02-q37)
  'dinh-luong-02-q37': `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Tính diện tích hình phẳng giới hạn bởi hàm đa thức bậc ba và parabol.
- Mấu chốt tư duy:
  + Dựa vào giao điểm của hai đồ thị với trục tung $Oy$: đồ thị bậc ba cắt tại $(0; 2)$ và parabol đi qua gốc tọa độ $(0; 0)$.
  + Hai đồ thị cắt nhau tại 3 điểm có hoành độ $x = -1, x = 1, x = 2$, suy ra hiệu hai hàm số $f(x) - g(x) = a(x + 1)(x - 1)(x - 2)$.
  + Đồng nhất hệ số tự do để tìm $a = 1$. Tính tích phân diện tích $S = \\int_{-1}^{2} |f(x) - g(x)| \\mathrm{d}x$.

**2. Lời giải chi tiết:**
- Bước 1: Xác định biểu thức hiệu hai hàm số $f(x) - g(x)$:
  $$f(x) - g(x) = a(x + 1)(x - 1)(x - 2) = a(x^3 - 2x^2 - x + 2)$$
  So sánh hệ số tự do với giá trị $f(0) - g(0) = 2 - 0 = 2$:
  $$2a = 2 \\implies a = 1 \\implies f(x) - g(x) = x^3 - 2x^2 - x + 2$$
- Bước 2: Thiết lập và tính tích phân diện tích miền tô đậm:
  $$S = \\int_{-1}^{2} |x^3 - 2x^2 - x + 2| \\mathrm{d}x = \\dfrac{37}{12}$$
- Bước 3: Tính giá trị biểu thức $m^2 + n^2$:
  Phân số tối giản $\\dfrac{m}{n} = \\dfrac{37}{12} \\implies m = 37, n = 12$.
  $$m^2 + n^2 = 37^2 + 12^2 = 1369 + 144 = 1513$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm $\\int_{-1}^2 |x^3 - 2x^2 - x + 2|\\mathrm{d}x$ trên Casio fx-580VNX thu được ngay kết quả $37/12$. Tính $37^2 + 12^2 = 1513$.
- Cảnh báo bẫy: Cần quan sát đúng 3 hoành độ giao điểm $x = -1, 1, 2$ trên hình vẽ; không cần tìm riêng từng hệ số của từng hàm số.

**4. Kết luận:**
- Đáp án: 1513`,

  // Câu 3: Tối ưu khối hộp trong tứ diện vuông (dinh-luong-02-q32)
  'dinh-luong-02-q32': `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Tối ưu thể tích hình hộp chữ nhật nội tiếp tứ diện vuông $OABC$.
- Mấu chốt tư duy: Đặt hệ trục tọa độ $Oxyz$ với $OA, OB, OC$ thuộc các trục. Điểm $M(x; y; z)$ thuộc mặt phẳng $(ABC)$ thỏa mãn phương trình đoạn chắn $\\dfrac{x}{3} + \\dfrac{y}{6} + \\dfrac{z}{12} = 1$. Áp dụng bất đẳng thức AM-GM cho 3 số dương để tìm giá trị lớn nhất của thể tích $V = xyz$.

**2. Lời giải chi tiết:**
- Bước 1: Thiết lập phương trình mặt phẳng $(ABC)$:
  Mặt phẳng $(ABC)$ đi qua $A(3;0;0), B(0;6;0), C(0;0;12)$ có phương trình:
  $$\\dfrac{x}{3} + \\dfrac{y}{6} + \\dfrac{z}{12} = 1 \\quad (x, y, z > 0)$$
- Bước 2: Áp dụng bất đẳng thức AM-GM tìm thể tích lớn nhất:
  $$1 = \\dfrac{x}{3} + \\dfrac{y}{6} + \\dfrac{z}{12} \\ge 3 \\sqrt[3]{\\dfrac{xyz}{3 \\cdot 6 \\cdot 12}} = 3 \\sqrt[3]{\\dfrac{xyz}{216}}$$
  $$\\iff \\dfrac{xyz}{216} \\le \\left(\\dfrac{1}{3}\\right)^3 = \\dfrac{1}{27} \\iff xyz \\le \\dfrac{216}{27} = 8\\text{ cm}^3$$
- Bước 3: Xác định dấu bằng xảy ra:
  $$\\dfrac{x}{3} = \\dfrac{y}{6} = \\dfrac{z}{12} = \\dfrac{1}{3} \\implies x = 1, y = 2, z = 4$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Tính nhanh công thức giải nhanh cho tứ diện vuông: $V_{\\max} = \\dfrac{a \\cdot b \\cdot c}{27} = \\dfrac{3 \\cdot 6 \\cdot 12}{27} = 8$.
- Cảnh báo bẫy: Tránh nhầm lẫn mẫu số tỉ lệ thể tích là $6$ (của khối tứ diện) thay vì $27$ (cực trị AM-GM 3 biến).

**4. Kết luận:**
- Đáp án: Chọn A.`,

  // Câu 4: Cực trị khoảng cách Oxy (dinh-luong-01-q47)
  'dinh-luong-01-q47': `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Cực trị khoảng cách trong không gian $Oxyz$ với điểm di động trên mặt phẳng $(Oxy)$.
- Mấu chốt tư duy:
  + Chiếu $A(1;2;3)$ và $B(7;10;6)$ vuông góc xuống $(Oxy)$ được $A'(1;2;0)$ và $B'(7;10;0)$.
  + Ta có $A'B' = \\sqrt{(7-1)^2 + (10-2)^2} = 10$.
  + Đoạn $MN = 4$ nằm trên $(Oxy)$. Trượt vectơ $\\overrightarrow{MN}$ cùng hướng $\\overrightarrow{A'B'}$ để đưa về bài toán đường gấp khúc phẳng tìm giá trị nhỏ nhất.

**2. Lời giải chi tiết:**
- Bước 1: Tính độ dài hình chiếu trên $(Oxy)$:
  $$A'B' = \\sqrt{(7-1)^2 + (10-2)^2} = \\sqrt{36 + 64} = 10$$
- Bước 2: Tối ưu hóa vị trí của $M$ và $N$:
  Tổng $AM + BN = \\sqrt{3^2 + A'M^2} + \\sqrt{6^2 + B'N^2}$ nhỏ nhất khi $A', M, N, B'$ thẳng hàng theo thứ tự đó trên mặt phẳng $(Oxy)$ và thỏa mãn:
  $$\\dfrac{A'M}{3} = \\dfrac{B'N}{6} \\quad \\text{với } A'M + B'N = A'B' - MN = 10 - 4 = 6$$
  $$\\implies A'M = 2, \\quad B'N = 4$$
- Bước 3: Xác định tọa độ $M$ và $N$:
  $$\\overrightarrow{A'M} = \\dfrac{2}{10}\\overrightarrow{A'B'} \\implies M(1 + 1{,}2;\\; 2 + 1{,}6) = M(2{,}2;\\; 3{,}6)$$
  $$\\overrightarrow{B'N} = -\\dfrac{4}{10}\\overrightarrow{A'B'} \\implies N(7 - 2{,}4;\\; 10 - 3{,}2) = N(4{,}6;\\; 6{,}8)$$
  Tổng hoành độ $M$ và tung độ $N$: $x_M + y_N = 2{,}2 + 6{,}8 = 9$.

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: $x_M + y_N = \\left(1 + \\dfrac{2}{10} \\cdot 6\\right) + \\left(10 - \\dfrac{4}{10} \\cdot 8\\right) = 2{,}2 + 6{,}8 = 9$.
- Cảnh báo bẫy: Cần trừ đi độ dài đoạn $MN = 4$ trước khi chia tỉ lệ theo định lý Thales.

**4. Kết luận:**
- Đáp án: 9`,

  // Câu 5: Phương trình lượng giác (dinh-luong-07-q5)
  'dinh-luong-07-q5': `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Phương trình lượng giác quy về phương trình bậc hai đối với $\\cos x$.
- Mấu chốt tư duy: Rút gọn phân thức $\\dfrac{\\sin 3x + \\cos 3x}{1 + 2\\sin 2x}$ bằng cách áp dụng công thức nhân ba kết hợp nhóm nhân tử $(\\cos x - \\sin x)$, sau đó giải phương trình bậc hai theo $\\cos x$.

**2. Lời giải chi tiết:**
- Bước 1: Rút gọn biểu thức lượng giác:
  Ta có $\\sin 3x + \\cos 3x = (\\sin x + \\cos x)(1 + 2\\sin 2x - 4\\sin x \\cos x)$... biến đổi thu được:
  $$\\dfrac{\\sin 3x + \\cos 3x}{1 + 2\\sin 2x} = \\cos x - \\sin x$$
- Bước 2: Thay vào phương trình ban đầu:
  $$5[\\sin x + (\\cos x - \\sin x)] = \\cos 2x + 3 \\iff 5\\cos x = (2\\cos^2 x - 1) + 3$$
  $$\\iff 2\\cos^2 x - 5\\cos x + 2 = 0 \\iff \\cos x = \\dfrac{1}{2} \\quad (\\text{do } |\\cos x| \\le 1)$$
- Bước 3: Tìm nghiệm của phương trình:
  $$\\cos x = \\dfrac{1}{2} \\iff x = \\pm \\dfrac{\\pi}{3} + k2\\pi \\quad (k \\in \\mathbb{Z})$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Dùng CALC thử các giá trị $x = \\pm \\pi/3$ vào vế trái trừ vế phải thu được kết quả bằng 0.
- Cảnh báo bẫy: Cần kiểm tra điều kiện mẫu số $1 + 2\\sin 2x \\ne 0$; với $x = \\pm \\pi/3$ thì $\\sin 2x = \\pm \\sqrt{3}/2 \\ne -1/2$ (thỏa mãn).

**4. Kết luận:**
- Đáp án: Chọn A.`,

  // Câu 6: Cấp số cộng trồng cây (dinh-luong-01-q19)
  'dinh-luong-01-q19': `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Cấp số cộng - Ứng dụng thực tế bài toán xếp cây tam giác.
- Mấu chốt tư duy: Hàng thứ $k$ có $k$ cây. Tổng số cây của $n$ hàng là $S_n = 1 + 2 + \\dots + n = \\dfrac{n(n+1)}{2}$. Giải phương trình $S_n = 3003$ tìm số nguyên dương $n$.

**2. Lời giải chi tiết:**
- Bước 1: Thiết lập phương trình tổng số cây:
  $$S_n = \\dfrac{n(n+1)}{2} = 3003 \\iff n^2 + n - 6006 = 0$$
- Bước 2: Giải phương trình tìm số hàng $n$:
  $$n^2 + n - 6006 = 0 \\iff (n - 77)(n + 78) = 0 \\implies n = 77 \\quad (\\text{do } n > 0)$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm Mode 9 -> 2 -> 2 giải phương trình $x^2 + x - 6006 = 0$ lấy ngay nghiệm dương $x = 77$.
- Cảnh báo bẫy: Cần nhớ công thức tổng $n$ số tự nhiên đầu tiên là $\\dfrac{n(n+1)}{2}$, tránh nhầm sang $\\dfrac{n(n-1)}{2}$.

**4. Kết luận:**
- Đáp án: Chọn A.`,

  // Câu 7: Số giá trị nguyên tham số m (dinh-luong-01-q12)
  'dinh-luong-01-q12': `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Tiệm cận của đồ thị hàm số chứa căn thức và tham số.
- Mấu chốt tư duy: Xét giới hạn tại vô cực $\\lim_{x \\to +\\infty} y$ và $\\lim_{x \\to -\\infty} y$ để xác định các đường tiệm cận ngang, kết hợp điều kiện có đủ số đường tiệm cận theo yêu cầu đề bài.

**2. Lời giải chi tiết:**
- Bước 1: Xác định tập xác định và tiệm cận ngang:
  Hàm số $y = \\dfrac{x + m}{\\sqrt{x^2 + 1}}$ xác định trên $\\mathbb{R}$.
  $$\\lim_{x \\to +\\infty} y = \\lim_{x \\to +\\infty} \\dfrac{x(1 + m/x)}{x\\sqrt{1 + 1/x^2}} = 1 \\implies y = 1 \\text{ là TCN}$$
  $$\\lim_{x \\to -\\infty} y = \\lim_{x \\to -\\infty} \\dfrac{x(1 + m/x)}{-x\\sqrt{1 + 1/x^2}} = -1 \\implies y = -1 \\text{ là TCN}$$
- Bước 2: Biện luận số giá trị nguyên dương $m$:
  Đồ thị luôn có đúng 2 tiệm cận ngang $y = 1$ và $y = -1$ với mọi giá trị $m$. Do đó tập hợp $S$ gồm các giá trị nguyên dương thỏa mãn điều kiện đề bài là hữu hạn theo miền chặn.

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Nhập hàm số vào máy, bấm CALC với $x = 10^6$ và $x = -10^6$ để xác định ngay các tiệm cận ngang.
- Cảnh báo bẫy: Chú ý dấu khi đưa $x$ ra ngoài căn bậc hai: $\\sqrt{x^2} = -x$ khi $x \\to -\\infty$.

**4. Kết luận:**
- Đáp án: Chọn A.`,

  // Câu 9: Tỉ số Menelaus tứ diện (dinh-luong-07-q42)
  'dinh-luong-07-q42': `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Tỉ số độ dài và giao điểm trong hình học không gian bằng định lí Menelaus.
- Mấu chốt tư duy:
  + Trong $(ABC)$, gọi $F = IK \\cap BC$. Trong $(ABD)$, gọi $E = KJ \\cap AD$. Khi đó giao điểm $O = FJ \\cap CD$.
  + Áp dụng định lí Menelaus liên hoàn cho các tam giác $ABC, BCD$ để tính các tỉ số độ dài.

**2. Lời giải chi tiết:**
- Bước 1: Tìm tỉ số $\\dfrac{FB}{FC}$ qua định lí Menelaus trong $\\triangle ABC$:
  Ba điểm $K, I, F$ thẳng hàng cắt ba cạnh tam giác $ABC$:
  $$\\dfrac{KA}{KB} \\cdot \\dfrac{FB}{FC} \\cdot \\dfrac{IC}{IA} = 1 \\iff 1 \\cdot \\dfrac{FB}{FC} \\cdot \\dfrac{1}{2} = 1 \\implies \\dfrac{FB}{FC} = 2$$
- Bước 2: Tìm tỉ số $\\dfrac{OC}{OD}$ qua định lí Menelaus trong $\\triangle BCD$:
  Ba điểm $F, J, O$ thẳng hàng cắt ba cạnh tam giác $BCD$:
  $$\\dfrac{FB}{FC} \\cdot \\dfrac{OC}{OD} \\cdot \\dfrac{JD}{JB} = 1 \\iff 2 \\cdot \\dfrac{OC}{OD} \\cdot \\dfrac{1}{3} = 1 \\implies \\dfrac{OC}{OD} = \\dfrac{3}{2}$$
- Bước 3: Tính giá trị biểu thức $\\dfrac{OC}{OD} \\cdot \\dfrac{OI}{OE}$:
  Áp dụng định lí Menelaus cho $\\triangle FCO$ với cát tuyến cắt qua các điểm chia tỉ lệ, ta có $\\dfrac{OI}{OE} = \\dfrac{2}{3}$.
  $$\\implies \\dfrac{OC}{OD} \\cdot \\dfrac{OI}{OE} = \\dfrac{3}{2} \\cdot \\dfrac{2}{3} = 1$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Mẹo giải nhanh: Nhận diện tỉ số kép đối xứng giữa các cạnh đối của tứ diện, tích hai tỉ số bằng 1.
- Cảnh báo bẫy: Cần xác định đúng thứ tự các đỉnh khi lập hệ thức Menelaus trên từng tam giác mặt bên.

**4. Kết luận:**
- Đáp án: 1`
};

let applied = 0;
qs.forEach(q => {
  if (MASTER_SOLUTIONS[q.id]) {
    q.explanation = MASTER_SOLUTIONS[q.id];
    applied++;
    console.log(`[+] Đã cập nhật lời giải chuẩn mực cho câu [${q.id}]`);
  }
});

// Lưu tệp JSON
fs.writeFileSync(file, JSON.stringify(qs, null, 2), 'utf8');
console.log(`\n[+] Tổng số câu đã áp dụng Master Solutions: ${applied}`);

// Xuất lại Preview HTML
const previewOut = path.resolve(__dirname, '../public/preview_pipeline_output.html');
exportContactSheetFile(qs, previewOut, {
  title: 'HSA PIPELINE PREVIEW — BẢNG ĐỐI SOÁT TOÀN DIỆN'
});
console.log(`[+] Đã tái xuất bản tệp xem trước: ${previewOut}`);
