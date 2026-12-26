# SỔ TAY CÔNG THỨC & PHẢN XẠ TƯ DUY ĐỊNH LƯỢNG HSA (TOÁN HỌC & XỬ LÍ SỐ LIỆU)

> **Tài liệu lưu hành nội bộ phục vụ luyện thi Đánh giá Năng lực ĐHQGHN (HSA)**  
> **Cấu trúc mỗi chuyên đề:**  
> 1. Bản chất công thức KaTeX chuẩn mực  
> 2. Mẹo giải nhanh / Phản xạ tư duy 30s + Bấm máy Casio fx-580VN X  
> 3. Ví dụ điển hình trích trực tiếp từ kho đề kèm cảnh báo bẫy thi thường gặp  

---

## MỤC LỤC
1. [Chuyên đề 1: Thống kê số liệu ghép nhóm (Trọng tâm cấu trúc mới)](#chuyen-de-1-thong-ke-so-lieu-ghep-nhom)
2. [Chuyên đề 2: Cấp số cộng & Cấp số nhân](#chuyen-de-2-cap-so-cong--cap-so-nhan)
3. [Chuyên đề 3: Hàm số, Cực trị & Tương giao đồ thị](#chuyen-de-3-ham-so-cuc-tri--tuong-giao-do-thi)
4. [Chuyên đề 4: Nguyên hàm, Tích phân & Diện tích hình phẳng](#chuyen-de-4-nguyen-ham-tich-phan--dien-tich-hinh-phang)
5. [Chuyên đề 5: Mũ & Logarit – Đếm nghiệm nguyên & Bài toán lãi suất](#chuyen-de-5-mu--logarit)
6. [Chuyên đề 6: Hình học không gian – Khoảng cách, Góc & Oxyz hóa](#chuyen-de-6-hinh-hoc-khong-gian)
7. [Chuyên đề 7: Tổ hợp, Xác suất cổ điển & Xác suất có điều kiện](#chuyen-de-7-to-hop--xac-suat)
8. [Chuyên đề 8: Lượng giác & Hệ thức lượng trong tam giác thực tế](#chuyen-de-8-luong-giac--he-thuc-luong)
9. [Chuyên đề 9: Bảng tổng hợp phím tắt Casio fx-580VN X thực chiến 30s](#chuyen-de-9-casio-thuc-chien)
10. [Chuyên đề 10: Hình học giải tích Oxy & 3 đường Conic (Elip, Hyperbol, Parabol)](#chuyen-de-10-oxy-conic)
11. [Chuyên đề 11: Phương pháp Tọa độ hóa Oxyz nâng cao & Khối đa diện, Khối tròn xoay](#chuyen-de-11-oxyz-nang-cao)
12. [Chuyên đề 12: Đạo hàm hàm hợp, Cực trị hàm trị tuyệt đối & Bài toán tối ưu thực tế](#chuyen-de-12-ham-hop-toi-uu)

---

<a id="chuyen-de-1-thong-ke-so-lieu-ghep-nhom"></a>
## CHUYÊN ĐỀ 1: THỐNG KÊ SỐ LIỆU GHÉP NHÓM (TRỌNG TÂM CẤU TRÚC MỚI)

Mẫu số liệu ghép nhóm cho bởi $k$ nhóm $[a_i; a_{i+1})$ với tần số $m_i$, cỡ mẫu $n = \sum_{i=1}^k m_i$.

### 1. Bản chất công thức

- **Số trung bình cộng ($\bar{x}$):**
  $$\bar{x} = \dfrac{m_1 c_1 + m_2 c_2 + \dots + m_k c_k}{n}$$
  với $c_i = \dfrac{a_i + a_{i+1}}{2}$ là giá trị đại diện của nhóm thứ $i$.

- **Trung vị ($M_e$ hay $Q_2$):**
  Xác định nhóm $[a_p; a_{p+1})$ chứa trung vị khi nhóm này có tần số tích lũy $C_{p-1} < \dfrac{n}{2} \le C_p$:
  $$M_e = a_p + \dfrac{\dfrac{n}{2} - C_{p-1}}{m_p} \cdot (a_{p+1} - a_p)$$

- **Tứ phân vị thứ nhất ($Q_1$) và Tứ phân vị thứ ba ($Q_3$):**
  Tổng quát cho tứ phân vị $Q_p$ ($p \in \{1; 3\}$):
  $$Q_p = a_m + \dfrac{\dfrac{p \cdot n}{4} - C_{m-1}}{m_m} \cdot (a_{m+1} - a_m)$$
  Trong đó:
  - $a_m$: Đầu mút trái của nhóm chứa $Q_p$.
  - $m_m$: Tần số của nhóm chứa $Q_p$.
  - $C_{m-1}$: Tần số tích lũy của các nhóm đứng trước nhóm chứa $Q_p$.
  - Độ dài nhóm: $h = a_{m+1} - a_m$.

- **Khoảng biến thiên ($R$) và Khoảng tứ phân vị ($\Delta_Q$):**
  $$R = a_{k+1} - a_1$$
  $$\Delta_Q = Q_3 - Q_1$$

- **Mốt ($M_o$):**
  Nhóm chứa mốt là nhóm $[a_j; a_{j+1})$ có tần số lớn nhất $m_j$:
  $$M_o = a_j + \dfrac{m_j - m_{j-1}}{(m_j - m_{j-1}) + (m_j - m_{j+1})} \cdot (a_{j+1} - a_j)$$

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Phản xạ xác định vị trí:**
  - Nhẩm ngay giá trị $\dfrac{n}{4}$ (với $Q_1$) và $\dfrac{3n}{4}$ (với $Q_3$).
  - Viết hàng tần số tích lũy ngay dưới bảng đề bài để khoanh đúng nhóm trong 5 giây.
- **Bấm máy Casio fx-580VN X:**
  - Bật tần số: `SHIFT` $\to$ `MENU` $\to$ Cuộn xuống $\to$ `3: Thống kê (Statistics)` $\to$ `1: Bật (On)`.
  - Nhập dữ liệu: `MENU` $\to$ `6: Thống kê` $\to$ `1: Biến đơn (1-Variable)`.
  - Cột $X$: Nhập giá trị đại diện $c_i = \dfrac{a_i + a_{i+1}}{2}$.
  - Cột $FREQ$: Nhập tần số $m_i$.
  - Bấm `OPTN` $\to$ `3: 1-Variable Calc` $\to$ Đọc ngay: $\bar{x}$, $\sum x$, $s_x$ (độ lệch chuẩn mẫu), $s_x^2$ (phương sai mẫu).

### 3. Ví dụ điển hình & Cảnh báo bẫy thi
* **Đề bài (Trích câu `dinh-luong-01-q35`):**
  Khảo sát 50 khán giả cho điểm phim theo thang điểm 100:
  
  | Số điểm | $[50; 60)$ | $[60; 70)$ | $[70; 80)$ | $[80; 90)$ | $[90; 100)$ |
  | :--- | :---: | :---: | :---: | :---: | :---: |
  | **Số người** | 4 | 7 | 9 | 18 | 12 |

  Tính khoảng tứ phân vị $\Delta_Q$ (làm tròn đến hàng đơn vị).
* **Lời giải thực chiến:**
  Cỡ mẫu $n = 50$. Tần số tích lũy lần lượt là $4, 11, 20, 38, 50$.
  - Vị trí $Q_1$: $\dfrac{n}{4} = 12{,}5 \implies$ Rơi vào nhóm $[70; 80)$ (do $11 < 12{,}5 \le 20$).
    $$Q_1 = 70 + \dfrac{12{,}5 - 11}{9} \cdot 10 = 70 + \dfrac{5}{3} = \dfrac{215}{3} \approx 71{,}67$$
  - Vị trí $Q_3$: $\dfrac{3n}{4} = 37{,}5 \implies$ Rơi vào nhóm $[80; 90)$ (do $20 < 37{,}5 \le 38$).
    $$Q_3 = 80 + \dfrac{37{,}5 - 20}{18} \cdot 10 = 80 + \dfrac{175}{18} = \dfrac{1615}{18} \approx 89{,}72$$
  - Khoảng tứ phân vị:
    $$\Delta_Q = Q_3 - Q_1 = \dfrac{1615}{18} - \dfrac{215}{3} = \dfrac{325}{18} \approx 18{,}06 \implies \mathbf{18}$$
* **Cảnh báo bẫy:**
  - Nhầm lẫn giữa tần số của nhóm $m_m$ với tần số tích lũy $C_{m-1}$.
  - Quên nhân với độ dài nhóm $h = a_{m+1} - a_m$ (đặc biệt khi các nhóm có độ dài khác nhau).

---

<a id="chuyen-de-2-cap-so-cong--cap-so-nhan"></a>
## CHUYÊN ĐỀ 2: CẤP SỐ CỘNG & CẤP SỐ NHÂN

### 1. Bản chất công thức
| Đại lượng | Cấp số cộng $(u_n)$, công sai $d$ | Cấp số nhân $(u_n)$, công bội $q$ |
| :--- | :--- | :--- |
| **Định nghĩa** | $u_{n+1} = u_n + d$ | $u_{n+1} = u_n \cdot q$ |
| **Số hạng tổng quát** | $u_n = u_1 + (n - 1)d$ | $u_n = u_1 \cdot q^{n-1}$ |
| **Tính chất 3 số liên tiếp** | $u_{k-1} + u_{k+1} = 2u_k$ | $u_{k-1} \cdot u_{k+1} = u_k^2$ |
| **Tổng $n$ số hạng đầu** | $S_n = \dfrac{n(u_1 + u_n)}{2} = \dfrac{n[2u_1 + (n - 1)d]}{2}$ | $S_n = u_1 \cdot \dfrac{1 - q^n}{1 - q} \quad (q \neq 1)$ |
| **Tổng CSN lùi vô hạn ($|q| < 1$)** | Không có | $S = \dfrac{u_1}{1 - q}$ |

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Hệ phương trình cấp số:** Biểu diễn toàn bộ phương trình theo $u_1$ và $d$ (hoặc $u_1$ và $q$), bấm `MENU` $\to$ `9` $\to$ `1` $\to$ `2` giải hệ 2 ẩn.
- **Tìm chỉ số $n$ khi biết $S_n$:** Phương trình $S_n = \dfrac{n[2u_1 + (n - 1)d]}{2} = C$ thực chất là phương trình bậc hai theo ẩn $n$:
  $$\dfrac{d}{2} n^2 + \left(u_1 - \dfrac{d}{2}\right)n - C = 0$$
  Bấm Mode 9 giải bậc hai lấy nghiệm nguyên dương $n \in \mathbb{N}^*$.

### 3. Ví dụ điển hình & Cảnh báo bẫy thi
* **Đề bài:** Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và công sai $d = 4$. Biết tổng $n$ số hạng đầu $S_n = 253$. Tìm $n$.
* **Lời giải thực chiến:**
  Ta có:
  $$S_n = \dfrac{n[2(3) + 4(n - 1)]}{2} = n(2n + 1)$$
  Theo giả thiết:
  $$n(2n + 1) = 253 \iff 2n^2 + n - 253 = 0 \iff n = 11 \quad (n \in \mathbb{N}^*)$$
  **Đáp án:** 11.
* **Cảnh báo bẫy:**
  - Nhầm công thức số hạng tổng quát $u_n = u_1 + nd$ (sai) thay vì $u_1 + (n-1)d$.
  - Lấy cả nghiệm âm hoặc nghiệm phân số của phương trình bậc hai.

---

<a id="chuyen-de-3-ham-so-cuc-tri--tuong-giao-do-thi"></a>
## CHUYÊN ĐỀ 3: HÀM SỐ, CỰC TRỊ, TIỆM CẬN & TƯƠNG GIAO ĐỒ THỊ

### 1. Bản chất công thức
- **Tính đơn điệu:**
  - Hàm số đồng biến trên khoảng $K \iff y' \ge 0, \forall x \in K$ (dấu `$=$` chỉ xảy ra tại hữu hạn điểm).
  - Hàm phân thức bậc 1/bậc 1: $y = \dfrac{ax + b}{cx + d}$ có $y' = \dfrac{ad - bc}{(cx + d)^2}$ (không có cực trị, chỉ đồng biến hoặc nghịch biến trên từng khoảng xác định).
- **Cực trị hàm bậc ba $y = ax^3 + bx^2 + cx + d$ ($a \neq 0$):**
  - Có 2 điểm cực trị $\iff y' = 3ax^2 + 2bx + c = 0$ có 2 nghiệm phân biệt $\iff \Delta' = b^2 - 3ac > 0$.
  - **Đường thẳng đi qua 2 điểm cực trị:** Lấy $y$ chia cho $y'$ được phần dư bậc nhất $y = Ax + B$.
- **Tiệm cận của đồ thị hàm số $y = f(x)$:**
  - Tiệm cận đứng $x = x_0$: $\lim_{x \to x_0^+} f(x) = \pm\infty$ hoặc $\lim_{x \to x_0^-} f(x) = \pm\infty$.
  - Tiệm cận ngang $y = y_0$: $\lim_{x \to +\infty} f(x) = y_0$ hoặc $\lim_{x \to -\infty} f(x) = y_0$.
  - Tiệm cận xiên $y = ax + b$: $a = \lim_{x \to \pm\infty} \dfrac{f(x)}{x}$ ($a \neq 0$) và $b = \lim_{x \to \pm\infty} [f(x) - ax]$.

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Đếm số điểm cực trị của hàm hợp $y = f(u(x))$:**
  Giải $y' = u'(x) \cdot f'(u(x)) = 0 \iff \left[\begin{array}{l} u'(x) = 0 \\ f'(u(x)) = 0 \end{array}\right.$. Chỉ đếm **nghiệm đơn** hoặc **nghiệm bội lẻ** (bội chẵn không làm đổi dấu $y'$).
- **Tìm tiệm cận ngang bằng Casio:** Nhập $f(x)$, bấm `CALC` tại $x = 10^6$ và $x = -10^6$ (trích mẹo từ câu `dinh-luong-01-q12`).

### 3. Ví dụ điển hình & Cảnh báo bẫy thi
* **Đề bài:** Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = (x - 1)(x^2 - 2)(x^4 - 4)$. Hàm số có bao nhiêu điểm cực trị?
* **Lời giải thực chiến:**
  Ta có:
  $$x^4 - 4 = (x^2 - 2)(x^2 + 2) \implies f'(x) = (x - 1)(x^2 - 2)^2(x^2 + 2)$$
  Vì $x^2 + 2 > 0$ và $(x^2 - 2)^2 \ge 0$ (nghiệm bội chẵn $x = \pm\sqrt{2}$ không đổi dấu), nên $f'(x)$ chỉ đổi dấu khi đi qua nghiệm đơn $x = 1$.  
  **Đáp án:** 1.
* **Cảnh báo bẫy:** Đếm nhầm cả nghiệm bội chẵn $x = \pm\sqrt{2}$ thành 3 điểm cực trị.

---

<a id="chuyen-de-4-nguyen-ham-tich-phan--dien-tich-hinh-phang"></a>
## CHUYÊN ĐỀ 4: NGUYÊN HÀM, TÍCH PHÂN & DIỆN TÍCH HÌNH PHẲNG

### 1. Bản chất công thức

- **Bản chất nguyên hàm liên tiếp:**
  $$F(b) = F(a) + \int_a^b f(x)\mathrm{d}x$$

- **Diện tích hình phẳng giới hạn bởi 2 đồ thị $y = f(x)$ và $y = g(x)$ từ $x = a$ đến $x = b$:**
  $$S = \int_a^b |f(x) - g(x)|\mathrm{d}x$$

- **Công thức hiệu hai hàm đa thức khi biết trước hoành độ giao điểm:**
  Nếu $f(x) - g(x)$ là đa thức bậc 3 có hệ số bậc cao nhất là $a$, cắt nhau tại 3 điểm hoành độ $x_1, x_2, x_3$:
  $$f(x) - g(x) = a(x - x_1)(x - x_2)(x - x_3)$$
  Đồng nhất hệ số tự do: $f(0) - g(0) = -a \cdot x_1 x_2 x_3$ để tìm trực tiếp $a$.

- **Thể tích khối tròn xoay quanh trục $Ox$:**
  $$V = \pi \int_a^b f^2(x)\mathrm{d}x$$

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Tính nhanh tích phân diện tích:**
  Nhập thẳng vào máy: $\int_a^b |f(x) - g(x)|\mathrm{d}x$ bằng phím tích phân và dấu trị tuyệt đối (`SHIFT` $\to$ `(` tức `Abs`). Máy fx-580VN X tự chia khoảng và tính chính xác số thập phân / phân số trong 2–5 giây.
- **Kỹ thuật đồng nhất hệ số tìm hàm hiệu:**
  Không cần tìm riêng từng hệ số $a, b, c, d, e$. Tìm ngay hệ số cao nhất $a$ qua giá trị tại $x = 0$, sau đó bấm 1 dòng tích phân:
  $$\text{Casio: } |a| \cdot \int_{x_1}^{x_3} |(x - x_1)(x - x_2)(x - x_3)|\mathrm{d}x$$

### 3. Ví dụ điển hình & Cảnh báo bẫy thi
* **Đề bài (Trích câu `dinh-luong-07-q32`):**
  Cho hai hàm số $f(x) = ax^3 + bx^2 + cx - \dfrac{1}{2}$ và $g(x) = dx^2 + ex + 1$. Biết hai đồ thị cắt nhau tại 3 điểm có hoành độ lần lượt là $-3; -1; 1$. Tính diện tích hình phẳng giới hạn bởi hai đồ thị.
* **Lời giải thực chiến:**
  Phương trình hoành độ giao điểm có 3 nghiệm $-3, -1, 1$, suy ra hàm hiệu có dạng:
  $$f(x) - g(x) = a(x + 3)(x + 1)(x - 1) = a(x^3 + 3x^2 - x - 3)$$
  So sánh hệ số tự do tại $x = 0$:
  $$f(0) - g(0) = -\dfrac{1}{2} - 1 = -\dfrac{3}{2} \implies -3a = -\dfrac{3}{2} \implies a = \dfrac{1}{2}$$
  Diện tích hình phẳng cần tìm:
  $$S = \int_{-3}^1 |f(x) - g(x)|\mathrm{d}x = \dfrac{1}{2}\int_{-3}^1 |x^3 + 3x^2 - x - 3|\mathrm{d}x = 4$$
  Casio: Bấm $\dfrac{1}{2}\int_{-3}^1 |x^3 + 3x^2 - x - 3|\mathrm{d}x$ ra ngay $4$.  
  **Đáp án:** C.
* **Cảnh báo bẫy:**
  - Quên dấu trị tuyệt đối khiến tích phân triệt tiêu hai phần diện tích âm dương về $0$.
  - Nhầm lẫn cận tích phân: Cận dưới là nghiệm nhỏ nhất ($x = -3$), cận trên là nghiệm lớn nhất ($x = 1$).

---

<a id="chuyen-de-5-mu--logarit"></a>
## CHUYÊN ĐỀ 5: MŨ & LOGARIT – ĐẾM NGHIỆM NGUYÊN & BÀI TOÁN LÃI SUẤT

### 1. Bản chất công thức
- **Các quy tắc Logarit ($a > 0, a \neq 1; b, c > 0$):**
  $$\log_a(bc) = \log_a b + \log_a c \qquad \log_a\left(\dfrac{b}{c}\right) = \log_a b - \log_a c$$
  $$\log_{a^m}(b^n) = \dfrac{n}{m}\log_a b \qquad \log_a b = \dfrac{\log_c b}{\log_c a} = \dfrac{1}{\log_b a}$$
- **Đạo hàm hàm mũ và hàm logarit:**
  $$(a^x)' = a^x \ln a \qquad (e^x)' = e^x \qquad (\log_a x)' = \dfrac{1}{x \ln a} \qquad (\ln x)' = \dfrac{1}{x}$$
- **Bài toán Lãi suất kép & Tăng trưởng:**
  - Gửi một lần $P$ đồng, lãi suất $r\%/\text{kỳ}$, sau $n$ kỳ:
    $$A = P(1 + r)^n$$
  - Gửi đều đặn $P$ đồng vào đầu mỗi kỳ, sau $n$ kỳ:
    $$A = \dfrac{P(1 + r)\left[(1 + r)^n - 1\right]}{r}$$

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Bất phương trình mũ/logarit:** Luôn kiểm tra điều kiện xác định của biểu thức dưới dấu logarit ($u(x) > 0$) **trước tiên**. Nếu cơ số $0 < a < 1$, bắt buộc **đảo chiều bất đẳng thức** khi bỏ $\log_a$.
- **Đếm nghiệm nguyên bằng Casio (Table Mode 8):** Chuyển về vế trái $f(x) \le 0$, chạy bảng `Table` với `Step = 1` để đếm trực tiếp các giá trị $x \in \mathbb{Z}$ làm $f(x) \le 0$.

### 3. Ví dụ điển hình & Cảnh báo bẫy thi
* **Đề bài:** Tìm số nghiệm nguyên của bất phương trình $\log_{0{,}5}(x^2 - 5x + 6) \ge -1$.
* **Lời giải thực chiến:**
  Điều kiện: $x^2 - 5x + 6 > 0 \iff x < 2$ hoặc $x > 3$.  
  Vì cơ số $0{,}5 < 1$ nên đổi chiều bất phương trình:
  $$x^2 - 5x + 6 \le (0{,}5)^{-1} = 2 \iff x^2 - 5x + 4 \le 0 \iff 1 \le x \le 4$$
  Kết hợp điều kiện $x \in [1; 2) \cup (3; 4]$, lấy giá trị nguyên được $x \in \{1; 4\}$.  
  **Đáp án:** 2.
* **Cảnh báo bẫy:** Quên đổi chiều bất đẳng thức khi cơ số thuộc $(0; 1)$, hoặc lấy luôn nghiệm $x = 2, x = 3$ làm biểu thức dưới logarit bằng $0$.

---

<a id="chuyen-de-6-hinh-hoc-khong-gian"></a>
## CHUYÊN ĐỀ 6: HÌNH HỌC KHÔNG GIAN – KHOẢNG CÁCH, GÓC & OXYZ HÓA

### 1. Bản chất công thức

- **Mô hình 3 nét kẻ tính khoảng cách từ chân đường cao $A$ đến mặt bên $(SBC)$:**
  - Nét 1: Kẻ $AH \perp BC$ ($H \in BC$).
  - Nét 2: Nối $S$ với $H$ thành $SH$.
  - Nét 3: Kẻ $AK \perp SH$ ($K \in SH$).
  - Độ dài khoảng cách:
    $$d(A, (SBC)) = AK = \dfrac{SA \cdot AH}{\sqrt{SA^2 + AH^2}} \quad \left(\text{từ } \dfrac{1}{AK^2} = \dfrac{1}{SA^2} + \dfrac{1}{AH^2}\right)$$

- **Tỉ số khoảng cách (Dời điểm về chân đường cao):**
  $$\dfrac{d(M, (\alpha))}{d(A, (\alpha))} = \dfrac{MI}{AI} \quad (I = MA \cap (\alpha))$$

- **Khoảng cách giữa hai đường thẳng chéo nhau $\Delta_1$ và $\Delta_2$ qua $Oxyz$:**
  $$d(\Delta_1, \Delta_2) = \dfrac{|\left[\overrightarrow{u_1}, \overrightarrow{u_2}\right] \cdot \overrightarrow{M_1 M_2}|}{|\left[\overrightarrow{u_1}, \overrightarrow{u_2}\right]|}$$

- **Bán kính mặt cầu ngoại tiếp khối chóp:**
  - Chóp có cạnh bên vuông góc với đáy:
    $$R = \sqrt{R_{\text{đáy}}^2 + \left(\dfrac{h}{2}\right)^2}$$
  - Chóp đều (chiều cao $h$, cạnh bên $b$):
    $$R = \dfrac{b^2}{2h}$$

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Phản xạ 5 giây:** Đáy có góc vuông hoặc tam giác đều mà cạnh bên $SA \perp \text{đáy} \implies$ Ưu tiên chọn ngay gốc tọa độ tại chân đường cao $A(0;0;0)$.
- **Bấm máy tính khoảng cách trong không gian Oxyz:**
  - Nhập 2 vectơ chỉ phương vào `Vector A`, `Vector B`.
  - Tích có hướng: `VctA` $\times$ `VctB` gán vào `VctAns`.
  - Khoảng cách: Bấm phân số với tử số là trị tuyệt đối tích vô hướng `Abs(Dot(VctAns, VctC))` và mẫu số là độ dài `Norm(VctAns)`.

### 3. Ví dụ điển hình & Cảnh báo bẫy thi
* **Đề bài:** Cho hình chóp $S.ABC$ có đáy $ABC$ vuông tại $B$, $AB = 3$, $BC = 4$. Cạnh bên $SA \perp (ABC)$ và $SA = 4$. Tính khoảng cách từ $A$ đến mặt phẳng $(SBC)$.
* **Lời giải thực chiến:**
  Ta có $SA \perp (ABC) \implies SA \perp BC$. Kết hợp $BC \perp AB \implies BC \perp (SAB)$.
  Kẻ $AH \perp SB$ tại $H \implies AH \perp (SBC)$. Khi đó $d(A, (SBC)) = AH$.
  Trong tam giác vuông $SAB$:
  $$\dfrac{1}{AH^2} = \dfrac{1}{SA^2} + \dfrac{1}{AB^2} = \dfrac{1}{4^2} + \dfrac{1}{3^2} = \dfrac{25}{144} \implies AH = \dfrac{12}{5} = 2{,}4$$
  **Đáp án:** 2,4.
* **Cảnh báo bẫy:**
  - Kẻ đường vuông góc từ một điểm lơ lửng không phải chân đường cao mà không dời điểm.
  - Quên rằng tam giác $ABC$ đã vuông tại $B$, tự ý kẻ thêm đường vuông góc từ $A$ xuống $BC$ thành điểm khác ngoài $B$.

---

<a id="chuyen-de-7-to-hop--xac-suat"></a>
## CHUYÊN ĐỀ 7: TỔ HỢP, XÁC SUẤT CỔ ĐIỂN & XÁC SUẤT CÓ ĐIỀU KIỆN

### 1. Bản chất công thức

- **Chỉnh hợp vs Tổ hợp:**
  - Chọn $k$ phần tử từ $n$ phần tử **có thứ tự / phân vai trò**: Dùng chỉnh hợp $A_n^k = \dfrac{n!}{(n - k)!}$.
  - Chọn $k$ phần tử từ $n$ phần tử **không thứ tự / lập tập hợp con**: Dùng tổ hợp $C_n^k = \dfrac{n!}{k!(n - k)!}$.

- **Xác suất cổ điển:**
  $$P(A) = \dfrac{n(A)}{n(\Omega)}$$

- **Quy tắc xác suất biến cố đối:**
  $$P(\bar{A}) = 1 - P(A) \quad (\text{dùng khi gặp từ khóa: "ít nhất một", "có ít nhất"})$$

- **Xác suất có điều kiện và Công thức nhân:**
  $$P(A|B) = \dfrac{P(A \cap B)}{P(B)} \implies P(A \cap B) = P(B) \cdot P(A|B)$$
  Nếu $A$ và $B$ độc lập: $P(A \cap B) = P(A) \cdot P(B)$.

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Phím bấm:**
  - $A_n^k$: Bấm `n` $\to$ `SHIFT` $\to$ `×` $\to$ `k` ($n\text{P}r$).
  - $C_n^k$: Bấm `n` $\to$ `SHIFT` $\to$ `÷` $\to$ `k` ($n\text{C}r$).
- **Chiến thuật đếm chia trường hợp:** Khi đếm số nghiệm nguyên hoặc cặp số thỏa mãn tính chất chia hết (như $\log_a b \in \mathbb{Z}$), cố định biến có tập giá trị hẹp hơn (chặn biến) rồi đếm tuần tự.

### 3. Ví dụ điển hình & Cảnh báo bẫy thi
* **Đề bài:** Hai số $a, b$ phân biệt được chọn ngẫu nhiên từ tập $\{2; 2^2; 2^3; \dots; 2^{25}\}$. Tính xác suất để $\log_a b$ là số nguyên.
* **Lời giải thực chiến:**
  Số cách chọn 2 số phân biệt có thứ tự từ 25 phần tử:
  $$n(\Omega) = A_{25}^2 = 600$$
  Đặt $a = 2^x, b = 2^y$ với $x, y \in \{1; 2; \dots; 25\}$ và $x \neq y$.
  Để $\log_a b = \dfrac{y}{x} = k \in \mathbb{Z}$ ($k \ge 2$), ta đếm các cặp $(x, y)$ với $y = kx \le 25$:
  - $x = 1 \implies y \in \{2; 3; \dots; 25\}$: có 24 giá trị.
  - $x = 2 \implies y \in \{4; 6; \dots; 24\}$: có 11 giá trị.
  - $x = 3 \implies y \in \{6; 9; \dots; 24\}$: có 7 giá trị.
  - $x = 4 \implies y \in \{8; 12; 16; 20; 24\}$: có 5 giá trị.
  - $x = 5 \implies y \in \{10; 15; 20; 25\}$: có 4 giá trị.
  - $x = 6 \implies y \in \{12; 18; 24\}$: có 3 giá trị.
  - $x \in \{7; 8\} \implies y = 2x$: có 2 giá trị mỗi $x$ $\implies 4$ cặp.
  - $x \in \{9; 10; 11; 12\} \implies y = 2x$: có 1 giá trị mỗi $x$ $\implies 4$ cặp.
  Tổng số cặp thỏa mãn:
  $$n(A) = 24 + 11 + 7 + 5 + 4 + 3 + 4 + 4 = 62$$
  Xác suất:
  $$P(A) = \dfrac{62}{600} = \dfrac{31}{300}$$
  **Đáp án:** 31/300.
* **Cảnh báo bẫy:**
  - Nhầm không gian mẫu $C_{25}^2$ thay vì $A_{25}^2$ (do $\log_a b \neq \log_b a$, việc hoán vị vị trí cơ số và biểu thức dưới logarit tạo ra biến cố khác nhau).
  - Quên trường hợp $a = b$ đề bài đã yêu cầu chọn $a, b$ phân biệt ($x \neq y$).

---

<a id="chuyen-de-8-luong-giac--he-thuc-luong"></a>
## CHUYÊN ĐỀ 8: LƯỢNG GIÁC & HỆ THỨC LƯỢNG TRONG TAM GIÁC THỰC TẾ

### 1. Bản chất công thức
- **Định lý Sin:**
  $$\dfrac{a}{\sin A} = \dfrac{b}{\sin B} = \dfrac{c}{\sin C} = 2R$$
- **Định lý Côsin:**
  $$a^2 = b^2 + c^2 - 2bc\cos A \implies \cos A = \dfrac{b^2 + c^2 - a^2}{2bc}$$
- **5 công thức tính diện tích tam giác $ABC$:**
  $$S = \dfrac{1}{2}a h_a = \dfrac{1}{2}ab\sin C = \dfrac{abc}{4R} = p r = \sqrt{p(p - a)(p - b)(p - c)}$$
  với $p = \dfrac{a + b + c}{2}$ là nửa chu vi.
- **Độ dài đường trung tuyến:**
  $$m_a^2 = \dfrac{b^2 + c^2}{2} - \dfrac{a^2}{4}$$
- **Phương trình đường tròn tâm $I(a; b)$, bán kính $R$:**
  $$(x - a)^2 + (y - b)^2 = R^2$$
- **Phương trình chính tắc Elip:**
  $$\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1 \quad (a > b > 0, \ c^2 = a^2 - b^2)$$

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Chuyển đổi đơn vị góc trên Casio:** Trước khi bấm bài toán đo đạc thực tế (độ $^\circ$), kiểm tra màn hình có chữ **D** (Degree). Nếu đang ở **R** (Radian), bấm `SHIFT` $\to$ `MENU` $\to$ `2: Angle Unit` $\to$ `1: Degree`.
- **Giải tam giác thực tế:** Khi biết 1 cạnh và 2 góc, dùng ngay **Định lý Sin** rút độ dài cạnh cần tìm rồi bấm gộp một phép tính duy nhất trên máy tính để tránh sai số làm tròn trung gian.

### 3. Ví dụ điển hình & Cảnh báo bẫy thi
* **Đề bài (Trích câu `dinh-luong-02-q11`):**
  Từ trạm quan sát $K$ cách chân cầu $I$ một khoảng $IK = 380\text{ m}$, người ta nhìn hai chiếc ghe $A, B$ thẳng hàng với $I$ dưới góc nâng tương ứng là $65^\circ$ và $50^\circ$ (so với phương thẳng đứng tại $K$ hoặc góc bù tương ứng trong $\triangle IKA, \triangle IKB$). Tính khoảng cách $AB$.
* **Lời giải thực chiến:**
  Áp dụng Định lý Sin trong $\triangle IKA$ và $\triangle IKB$:
  $$IA = \dfrac{IK \cdot \sin(\widehat{IKA})}{\sin(\widehat{IAK})} \qquad IB = \dfrac{IK \cdot \sin(\widehat{IKB})}{\sin(\widehat{IBK})}$$
  Khi đó khoảng cách $AB = |IB - IA|$ (bấm trực tiếp một dòng trên Casio).
* **Cảnh báo bẫy:**
  - Để máy tính ở chế độ Radian (`R`) khi tính các góc đo bằng Độ (`°`).
  - Quên cộng chiều cao chân máy đo / đài quan sát nếu đề bài cho mắt người quan sát cách mặt đất $h\text{ (m)}$.

---

<a id="chuyen-de-9-casio-thuc-chien"></a>
## CHUYÊN ĐỀ 9: BẢNG TỔNG HỢP PHÍM TẮT CASIO FX-580VN X THỰC CHIẾN 30S

| Dạng toán cần giải | Chuỗi phím bấm trên Casio fx-580VN X | Thời gian xử lý | Mẹo ghi nhớ & Lưu ý |
| :--- | :--- | :---: | :--- |
| **Tích phân diện tích hình phẳng** | `∫` $\to$ `SHIFT` `(` (Abs) $\to$ $f(x) - g(x)$ $\to$ Cận $a$ $\to$ Cận $b$ $\to$ `=` | $3 - 5\text{s}$ | Bắt buộc có Abs để không bị triệt tiêu âm dương |
| **Dò nghiệm phương trình (SHIFT SOLVE)** | Nhập phương trình $\to$ `SHIFT` `CALC` (SOLVE) $\to$ Nhập giá trị khởi tạo gần nghiệm | $5 - 8\text{s}$ | Để tìm nghiệm khác: chia phương trình cho $(x - x_1)$ rồi SOLVE tiếp |
| **Giải hệ phương trình 2–4 ẩn** | `MENU` $\to$ `9` $\to$ `1` $\to$ Chọn số ẩn (2, 3, hoặc 4) | $3\text{s}$ | Tuyệt đối không giải tay thế ẩn khi đã có hệ tuyến tính |
| **Khảo sát bảng giá trị (Bảng Table)** | `MENU` $\to$ `8` $\to$ Nhập $f(x)$ $\to$ `Start`, `End`, `Step` $= \dfrac{\text{End} - \text{Start}}{29}$ | $10\text{s}$ | Dò tìm GTLN, GTNN và số nghiệm nguyên nhanh chóng |
| **Tính các đại lượng thống kê ghép nhóm** | `MENU` $\to$ `6` $\to$ `1` $\to$ Nhập giá trị đại diện và tần số $\to$ `OPTN` $\to$ `3` | $15\text{s}$ | Cần bật tần số trước: `SHIFT` `MENU` $\to$ Cuộn $\to$ Thống kê $\to$ On |
| **Tính toán vectơ Oxyz** | `MENU` $\to$ `5` $\to$ Nhập Vectơ A, B $\to$ `OPTN` tính tích có hướng `×`, tích vô hướng `Dot` | $15\text{s}$ | Khắc phục 100% lỗi nhầm dấu khi tính tay định thức |


---

<a id="chuyen-de-10-oxy-conic"></a>
## CHUYÊN ĐỀ 10: HÌNH HỌC GIẢI TÍCH OXY & 3 ĐƯỜNG CONIC (ELIP, HYPERBOL, PARABOL)

> **Điểm mới trong cấu trúc đề thi HSA 2025:** Tăng cường các câu hỏi liên môn và hình học tọa độ phẳng ứng dụng thực tiễn (quỹ đạo vệ tinh, vòm cầu, gương phản xạ).

### 1. Bản chất công thức

- **Đường thẳng trong mặt phẳng:**
  - Khoảng cách từ điểm $M(x_0; y_0)$ đến đường thẳng $\Delta: ax + by + c = 0$:
    $$d(M, \Delta) = \dfrac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$$
  - Góc giữa hai đường thẳng có vectơ pháp tuyến $\overrightarrow{n_1} = (a_1; b_1)$ và $\overrightarrow{n_2} = (a_2; b_2)$:
    $$\cos(\Delta_1, \Delta_2) = \dfrac{|\overrightarrow{n_1} \cdot \overrightarrow{n_2}|}{|\overrightarrow{n_1}| \cdot |\overrightarrow{n_2}|} = \dfrac{|a_1 a_2 + b_1 b_2|}{\sqrt{a_1^2 + b_1^2} \cdot \sqrt{a_2^2 + b_2^2}}$$

- **Đường tròn:**
  - Phương trình chính tắc tâm $I(a; b)$, bán kính $R$:
    $$(x - a)^2 + (y - b)^2 = R^2$$
  - Phương trình tổng quát: $x^2 + y^2 - 2ax - 2by + c = 0$ với điều kiện $a^2 + b^2 - c > 0 \implies R = \sqrt{a^2 + b^2 - c}$.
  - Phương trình tiếp tuyến tại điểm $M_0(x_0; y_0)$ nằm trên đường tròn:
    $$(x_0 - a)(x - a) + (y_0 - b)(y - b) = R^2$$

- **Ba đường Conic chính tắc:**
  | Đại lượng | Elip $(E)$ | Hyperbol $(H)$ | Parabol $(P)$ |
  | :--- | :--- | :--- | :--- |
  | **Phương trình chính tắc** | $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1 \ (a > b > 0)$ | $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1 \ (a, b > 0)$ | $y^2 = 2px \ (p > 0)$ |
  | **Mối liên hệ $a, b, c$** | $a^2 = b^2 + c^2$ | $c^2 = a^2 + b^2$ | $p$ là tham số tiêu |
  | **Tiêu cự** | $F_1 F_2 = 2c$ | $F_1 F_2 = 2c$ | — |
  | **Tiêu điểm** | $F_1(-c; 0), F_2(c; 0)$ | $F_1(-c; 0), F_2(c; 0)$ | $F\left(\dfrac{p}{2}; 0\right)$ |
  | **Đường chuẩn** | $\Delta_{1,2}: x = \pm \dfrac{a}{e}$ | $\Delta_{1,2}: x = \pm \dfrac{a}{e}$ | $\Delta: x = -\dfrac{p}{2}$ |
  | **Tâm sai $e$** | $e = \dfrac{c}{a} < 1$ | $e = \dfrac{c}{a} > 1$ | $e = 1$ |
  | **Đường tiệm cận** | Không có | $y = \pm \dfrac{b}{a}x$ | Không có |
  | **Diện tích hình phẳng** | $S = \pi a b$ | — | $S = \dfrac{2}{3} \cdot (\text{đáy}) \cdot (\text{cao})$ |

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Lập phương trình đường tròn qua 3 điểm $A, B, C$:**
  Dùng hệ phương trình 3 ẩn `MENU 9 1 3` với dạng $x^2 + y^2 - 2ax - 2by + c = 0$:
  $$\begin{cases} -2x_A a - 2y_A b + c = -(x_A^2 + y_A^2) \\ -2x_B a - 2y_B b + c = -(x_B^2 + y_B^2) \\ -2x_C a - 2y_C b + c = -(x_C^2 + y_C^2) \end{cases}$$
  Đọc ngay $a, b, c$ trong 10 giây, tính $R = \sqrt{a^2 + b^2 - c}$.

### 3. Cảnh báo bẫy thi
- Nhầm lẫn hệ thức tiêu cự: Elip là $a^2 = b^2 + c^2$ ($a$ lớn nhất), trong khi Hyperbol là $c^2 = a^2 + b^2$ ($c$ lớn nhất).
- Tâm sai của Elip luôn thỏa mãn $0 < e < 1$. Nếu đề cho $e > 1$ thì đó là Hyperbol.

---

<a id="chuyen-de-11-oxyz-nang-cao"></a>
## CHUYÊN ĐỀ 11: PHƯƠNG PHÁP TỌA ĐỘ HÓA OXYZ NÂNG CAO & KHỐI TRÒN XOAY

### 1. Bản chất công thức

- **Ứng dụng của tích có hướng $[\overrightarrow{u}, \overrightarrow{v}]$ trong $Oxyz$:**
  - Diện tích tam giác $ABC$:
    $$S_{ABC} = \dfrac{1}{2} \left|\left[\overrightarrow{AB}, \overrightarrow{AC}\right]\right|$$
  - Thể tích khối tứ diện $ABCD$:
    $$V_{ABCD} = \dfrac{1}{6} \left|\left[\overrightarrow{AB}, \overrightarrow{AC}\right] \cdot \overrightarrow{AD}\right|$$
  - Khoảng cách từ điểm $M$ đến đường thẳng $\Delta$ (qua $A$, VTCP $\overrightarrow{u}$):
    $$d(M, \Delta) = \dfrac{\left|\left[\overrightarrow{AM}, \overrightarrow{u}\right]\right|}{|\overrightarrow{u}|}$$
  - Khoảng cách giữa hai đường thẳng chéo nhau $\Delta_1$ (qua $M_1$, VTCP $\overrightarrow{u_1}$) và $\Delta_2$ (qua $M_2$, VTCP $\overrightarrow{u_2}$):
    $$d(\Delta_1, \Delta_2) = \dfrac{\left|\left[\overrightarrow{u_1}, \overrightarrow{u_2}\right] \cdot \overrightarrow{M_1 M_2}\right|}{\left|\left[\overrightarrow{u_1}, \overrightarrow{u_2}\right]\right|}$$

- **Công thức tính nhanh bán kính mặt cầu ngoại tiếp khối đa diện:**
  - Khối chóp có cạnh bên vuông góc với mặt phẳng đáy (chiều cao $h$):
    $$R = \sqrt{R_{\text{đáy}}^2 + \left(\dfrac{h}{2}\right)^2}$$
  - Khối chóp đều (cạnh bên $b$, chiều cao $h$):
    $$R = \dfrac{b^2}{2h}$$
  - Khối lăng trụ đứng có chiều cao $h$:
    $$R = \sqrt{R_{\text{đáy}}^2 + \left(\dfrac{h}{2}\right)^2}$$
  - Tứ diện vuông tại đỉnh $O$ ($OA = a, OB = b, OC = c$ đôi một vuông góc):
    $$R = \dfrac{\sqrt{a^2 + b^2 + c^2}}{2} \qquad \dfrac{1}{h_O^2} = \dfrac{1}{a^2} + \dfrac{1}{b^2} + \dfrac{1}{c^2}$$
  - Tứ diện gần đều (các cặp cạnh đối bằng nhau từng đôi một $a, b, c$):
    $$R = \sqrt{\dfrac{a^2 + b^2 + c^2}{8}}$$

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Tính khoảng cách hai đường chéo nhau trên Casio fx-580VN X:**
  - `MENU` $\to$ `5` (Vectơ) $\to$ Nhập Vectơ A ($\overrightarrow{u_1}$), Vectơ B ($\overrightarrow{u_2}$), Vectơ C ($\overrightarrow{M_1 M_2}$).
  - Gõ biểu thức: `Abs( (VctA × VctB) • VctC ) ÷ Abs( VctA × VctB )`.
  - Máy tính trả kết quả chính xác trong 8 giây mà không sợ sai dấu định thức.

---

<a id="chuyen-de-12-ham-hop-toi-uu"></a>
## CHUYÊN ĐỀ 12: ĐẠO HÀM HÀM HỢP, CỰC TRỊ HÀM TRỊ TUYỆT ĐỐI & BÀI TOÁN TỐI ƯU THỰC TẾ

### 1. Bản chất công thức

- **Đạo hàm hàm hợp:**
  $$[f(u(x))]' = u'(x) \cdot f'(u(x))$$
  Để xét dấu $y'$, giải phương trình $u'(x) = 0$ và $f'(u(x)) = 0$ (với các nghiệm của $f'(t) = 0$).

- **Quy tắc nghiệm bội lẻ và nghiệm bội chẵn:**
  - Chỉ có các nghiệm **bội lẻ** của đạo hàm mới làm đạo hàm đổi dấu và tạo ra **điểm cực trị**.
  - Các nghiệm bội chẵn (tiếp xúc) không làm đổi dấu đạo hàm $\implies$ bỏ qua khi đếm cực trị.

- **Số điểm cực trị của hàm số chứa dấu giá trị tuyệt đối:**
  - **Dạng 1: $y = |f(x)|$**
    $$\text{Số điểm cực trị của } y = |f(x)| = m + n$$
    Trong đó:
    - $m$: Số điểm cực trị của hàm số $y = f(x)$.
    - $n$: Số nghiệm đơn hoặc nghiệm bội lẻ của phương trình $f(x) = 0$ (số giao điểm cắt xuyên qua trục hoành $Ox$).
  - **Dạng 2: $y = f(|x|)$**
    $$\text{Số điểm cực trị của } y = f(|x|) = 2k + 1$$
    Trong đó $k$ là số điểm cực trị **dương** ($x > 0$) của hàm số $y = f(x)$.

- **Quy trình giải bài toán tối ưu thực tế (Optimization):**
  - Bước 1: Gọi biến $x$ kèm điều kiện thực tế (ví dụ: kích thước $x > 0$, góc $0 < \alpha < \pi/2$).
  - Bước 2: Biểu diễn đại lượng cần tối ưu (chi phí, diện tích, thể tích) thành hàm số một biến $f(x)$.
  - Bước 3: Tìm GTLN / GTNN trên khoảng xác định bằng đạo hàm $f'(x) = 0$ hoặc dùng máy tính `MENU 8` (Table).

### 2. Mẹo giải nhanh & Bấm máy Casio 30s
- **Đếm cực trị $y = |f(x)|$ trong 15s:**
  - Phác họa nhanh dáng điệu đồ thị $f(x)$ qua các điểm cực trị đã biết.
  - Kẻ trục hoành $y = 0$ cắt ngang đồ thị: Đếm ngay số giao điểm cắt xuyên $n$.
  - Cộng ngay $m + n$ là ra đáp án trắc nghiệm mà không cần đạo hàm phá trị tuyệt đối.
