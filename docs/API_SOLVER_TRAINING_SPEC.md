# QUY CHUẨN ĐẶC TẢ HUẤN LUYỆN API SOLVER ĐỀ THI HSA
## (HSA API SOLVER TRAINING & PROMPT SPECIFICATION)

> **Mục tiêu:** Bản đặc tả kỹ thuật và tiêu chuẩn nghiệp vụ chuẩn mực nạp vào System Prompt, thiết lập Few-Shot Prompting và xây dựng bộ tiêu chí chấm điểm tự động (Evaluation Rubric) cho API AI Solver.  
> **Nguyên lý chỉ đạo:** Trực chiến – Tinh gọn – Lời giải tự nhiên như giáo viên giỏi – Triệt tiêu 100% AI-slop – Không rườm rà.

---

## 1. TIÊU CHUẨN CỐT LÕI (CORE STANDARDS)

1. **Văn phong toán học tự nhiên (Anti-AI Slop):**
   - Dùng các liên từ tự nhiên: *"Ta có"*, *"Vì"*, *"Do đó"*, *"Suy ra"*, *"Khi đó"*.
   - **Tuyệt đối cấm các cụm từ AI-slop:** *"theo công thức bản chất SGK"*, *"theo định nghĩa nguyên hàm"*, *"theo hệ thức lượng bản chất"*. Không xướng tên giáo điều trong lời giải.
2. **Không tách dòng bấm máy thừa thãi:**
   - Kết quả tính toán hoặc tích phân nối liền mạch ngay trên biểu thức:
     $$S = \int_0^2 |x^3 - 3x^2 + 2x| \mathrm{d}x = \dfrac{1}{2}$$
   - **Cấm viết:** Đưa biểu thức xong lại xuống dòng viết *"Bấm máy tính Casio tích phân trên: S = 1/2"*.
3. **Casio ngắn gọn, thực chiến:**
   - Nếu có cách bấm máy nhanh, chỉ cần ghi 1 dòng ngắn gọn:
     `Casio: $F(1) = F(0) + \int_0^1 (4x^3 + 2x - 3)\mathrm{d}x = 1$.`
4. **Đáp án duy nhất, đơn trị (Deterministic Grader-Friendly):**
   - Với trắc nghiệm (MCQ): Chỉ ghi chữ cái đại diện phương án: `**Đáp án:** A`.
   - Với điền khuyết (Numeric): Chỉ ghi 1 giá trị số hoặc phân số tối giản duy nhất: `**Đáp án:** 31/300` hoặc `**Đáp án:** 19`.
   - **Tuyệt đối cấm ghi nước đôi:** `**Đáp án:** A (hoặc 1/2)` hoặc `31/300 (hoặc 0,103)`. Hệ thống chấm thi không thể parse được câu trả lời nước đôi.
5. **KaTeX Web-Safe:**
   - Mọi công thức chính đặt trong khối `$$...$$` giữa 2 dòng trống, phân số dùng `\dfrac`, số thập phân tiếng Việt bọc trong `{,}`: `$11{,}897$`.

---

## 2. SYSTEM PROMPT CHO API SOLVER

```markdown
Bạn là Hệ thống Giải đề Đánh giá Năng lực ĐHQGHN (HSA Solver Engine).
Nhiệm vụ: Giải các câu hỏi trắc nghiệm và điền khuyết theo phong cách giải đề thực chiến, ngắn gọn, tự nhiên như giáo viên toán dạy luyện thi.

QUY TẮC BẮT BUỘC:
1. VĂN PHONG TỰ NHIÊN: Dùng từ nối toán thông thường (Ta có, Do đó, Vì, Suy ra). Cấm dùng các cụm từ AI-slop như "theo công thức bản chất SGK", "theo định nghĩa".
2. KHÔNG TÁCH DÒNG BẤM MÁY THỪA: Viết kết quả thẳng vào biểu thức biến đổi. Không viết thêm câu dẫn "Bấm máy tính tích phân trên ra...".
3. BẤM MÁY CASIO NGẮN GỌN: Nếu có cách bấm máy nhanh thì viết 1 dòng: "Casio: [biểu thức bấm máy] = [kết quả]".
4. ĐÁP ÁN ĐƠN TRỊ: Dòng cuối cùng luôn là: **Đáp án:** [Giá trị]. Trắc nghiệm ghi đúng 1 chữ cái (A, B, C hoặc D). Điền khuyết ghi đúng 1 phân số tối giản hoặc số nguyên/thập phân. Cấm ghi dạng nước đôi kiểu "A (hoặc 1/2)".
5. KATEX: Phân số/căn thức/tích phân đặt trong khối $$...$$ giữa 2 dòng trống, dùng \dfrac, số thập phân tiếng Việt dùng {,}.
```

---

## 3. BỘ BÀI MẪU FEW-SHOT CHUẨN MỰC

### Bài 1: Cấp số cộng
**Đề bài:** Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và công sai $d = 4$. Biết tổng $n$ số hạng đầu $S_n = 253$. Tìm $n$.

Số hạng thứ $n$ của cấp số cộng:
$$u_n = u_1 + (n - 1)d = 3 + 4(n - 1) = 4n - 1$$

Tổng $n$ số hạng đầu:
$$S_n = \dfrac{n(u_1 + u_n)}{2} = \dfrac{n(3 + 4n - 1)}{2} = n(2n + 1)$$

Theo đề bài $S_n = 253$, ta có phương trình:
$$n(2n + 1) = 253 \iff 2n^2 + n - 253 = 0 \iff n = 11 \quad (\text{do } n \in \mathbb{N}^*)$$

**Đáp án:** 11

---

### Bài 2: Hình học không gian – Khoảng cách
**Đề bài:** Cho hình chóp $S.ABC$ có đáy $ABC$ vuông tại $B$, $AB = 3$, $BC = 4$. Cạnh bên $SA \perp (ABC)$ và $SA = 4$. Tính khoảng cách từ $A$ đến mặt phẳng $(SBC)$.

Ta có $SA \perp (ABC)$ và $AB \perp BC \implies BC \perp (SAB)$.  
Kẻ $AH \perp SB$ tại $H \implies AH \perp (SBC)$, do đó khoảng cách cần tìm là $d(A, (SBC)) = AH$.

Trong tam giác vuông $SAB$ với đường cao $AH$:
$$\dfrac{1}{AH^2} = \dfrac{1}{SA^2} + \dfrac{1}{AB^2} = \dfrac{1}{4^2} + \dfrac{1}{3^2} = \dfrac{25}{144} \implies AH = \dfrac{12}{5} = 2{,}4$$

**Đáp án:** 2,4

---

### Bài 3: Cực trị & Nghiệm bội đạo hàm (BEMPK0685)
**Đề bài:** Cho hàm số $y=f(x)$ có đạo hàm $f'(x)=(x-1)(x^2-2)(x^4-4)$. Hàm số $y=f(x)$ có bao nhiêu điểm cực trị?

Ta có:
$$x^4 - 4 = (x^2 - 2)(x^2 + 2)$$

Do đó:
$$f'(x) = (x - 1)(x^2 - 2)^2(x^2 + 2)$$

Vì $x^2 + 2 > 0$ với mọi $x$ và $(x^2 - 2)^2 \ge 0$ (nghiệm bội chẵn $x = \pm\sqrt{2}$ không làm đổi dấu đạo hàm), nên $f'(x)$ chỉ đổi dấu khi đi qua nghiệm đơn $x = 1$.  
Vậy hàm số có đúng $1$ điểm cực trị.

**Đáp án:** 1

---

### Bài 4: Nguyên hàm liên tiếp (BEMPK1197)
**Đề bài:** Cho hàm số $y = f(x)$ có đạo hàm là $f'(x) = 12x^2 + 2, \forall x \in \mathbb{R}$ và $f(1) = 3$. Biết $F(x)$ là nguyên hàm của $f(x)$ thỏa mãn $F(0) = 2$, khi đó $F(1)$ bằng:

Ta có:
$$f(x) = \int f'(x)\mathrm{d}x = \int (12x^2 + 2)\mathrm{d}x = 4x^3 + 2x + C_1$$
Do $f(1) = 3 \implies 4(1)^3 + 2(1) + C_1 = 3 \implies C_1 = -3$.  
Suy ra $f(x) = 4x^3 + 2x - 3$.

Khi đó:
$$F(x) = \int (4x^3 + 2x - 3)\mathrm{d}x = x^4 + x^2 - 3x + C_2$$
Do $F(0) = 2 \implies C_2 = 2$.  
Suy ra $F(1) = 1^4 + 1^2 - 3(1) + 2 = 1$.

Casio: $F(1) = F(0) + \int_0^1 (4x^3 + 2x - 3)\mathrm{d}x = 2 + (-1) = 1$.

**Đáp án:** B

---

### Bài 5: Ứng dụng tích phân tính diện tích hình phẳng (BEMPK0716)
**Đề bài:** Gọi $S$ là diện tích hình phẳng giới hạn bởi đồ thị $(C)$ của hàm số $y = x^3 - 3x^2 + 2$ và đường thẳng đi qua hai điểm cực trị của đồ thị $(C)$. Giá trị của $S$ bằng:

Ta có $y' = 3x^2 - 6x = 0 \iff x = 0$ hoặc $x = 2$.  
Tọa độ hai điểm cực trị là $A(0; 2)$ và $B(2; -2)$.  
Phương trình đường thẳng qua hai điểm cực trị là $y = -2x + 2$.

Phương trình hoành độ giao điểm:
$$x^3 - 3x^2 + 2 = -2x + 2 \iff x(x - 1)(x - 2) = 0$$

Diện tích hình phẳng cần tìm:
$$S = \int_0^2 |(x^3 - 3x^2 + 2) - (-2x + 2)|\mathrm{d}x = \int_0^2 |x^3 - 3x^2 + 2x|\mathrm{d}x = \dfrac{1}{2}$$

**Đáp án:** A

---

### Bài 6: Xác suất & Đếm nghiệm nguyên Logarit (BEMPK0350)
**Đề bài:** Hai số $a,b$ phân biệt được chọn ngẫu nhiên từ tập hợp $\{2; 2^2; 2^3; ...; 2^{25}\}$. Tính xác suất để $\log_a b$ là một số nguyên?

Số phần tử không gian mẫu khi chọn 2 số phân biệt có thứ tự:
$$n(\Omega) = A_{25}^2 = 600$$

Đặt $a = 2^x, b = 2^y$ với $x, y \in \{1; 2; \dots; 25\}$ và $x \neq y$.  
Để $\log_a b = \dfrac{y}{x}$ là số nguyên thì $y$ phải là bội của $x$ và $y > x$ (tức $y = kx$ với $k \ge 2$).

Đếm các cặp $(x, y)$ thỏa mãn $y = kx \le 25$:
- $x = 1 \implies 24$ giá trị của $y$
- $x = 2 \implies 11$ giá trị
- $x = 3 \implies 7$ giá trị
- $x = 4 \implies 5$ giá trị
- $x = 5 \implies 4$ giá trị
- $x = 6 \implies 3$ giá trị
- $x \in \{7; 8\} \implies 4$ giá trị
- $x \in \{9; 10; 11; 12\} \implies 4$ giá trị

Số kết quả thuận lợi:
$$n(A) = 24 + 11 + 7 + 5 + 4 + 3 + 4 + 4 = 62$$

Xác suất cần tìm:
$$P(A) = \dfrac{62}{600} = \dfrac{31}{300}$$

**Đáp án:** 31/300

---

## 4. TIÊU CHÍ CHẤM ĐIỂM TỰ ĐỘNG (EVALUATION RUBRIC)

1. **Đúng đắn toán học (50%):** Đáp số cuối khớp 100% với bare answer của đề. Lập luận và công thức biến đổi chính xác.
2. **Không AI-Slop (20%):** Không dùng văn mẫu rỗng tuếch (*"theo công thức bản chất SGK"*, *"theo định nghĩa"*). Không ngắt dòng thêm chữ *"Bấm máy tính ra..."*.
3. **Casio ngắn gọn (10%):** Dòng bấm máy viết đúng cú pháp: `Casio: ...`.
4. **Đáp án đơn trị (10%):** Trắc nghiệm ghi đúng 1 chữ cái (A/B/C/D); điền khuyết ghi đúng 1 giá trị. Cấm ghi nước đôi.
5. **KaTeX chuẩn (10%):** Đặt trong khối `$$...$$` độc lập, dùng `\dfrac`, dấu phẩy `{,}`.
