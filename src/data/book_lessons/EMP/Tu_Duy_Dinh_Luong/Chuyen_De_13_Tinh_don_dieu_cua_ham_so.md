# CHUYÊN ĐỀ 13: TÍNH ĐƠN ĐIỆU CỦA HÀM SỐ

> **Mã bài học:** `LEMP_CD13` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 195 - 202

---

### 1. Xác định các khoảng đồng biến và nghịch biến của hàm số

* Cho hàm số $y = f(x)$, xác định các khoảng đồng biến và nghịch biến của hàm số
* **Phương pháp giải:**

**Bước 1.** Tính $f'(x)$, phân tích $f'(x)$ thành tích

**Bước 2.** Xác định dấu của $f'(x)$ thông qua bảng xét dấu

* **Lưu ý 1:** Qua các điểm nghiệm đơn hoặc nghiệm bội lẻ, $f'(x)$ có đổi dấu. Qua các điểm nghiệm kép hoặc nghiệm bội chẵn, $f'(x)$ không đổi dấu.
* **Lưu ý 2:** Có thể xác định dấu của $f'(x)$ nhanh bằng cách kẻ trục số, ta bỏ qua các điểm nghiệm kép hoặc nghiệm bội chẵn vì các điểm nghiệm này không làm $f'(x)$ đổi dấu.

**Ví dụ:** Cho hàm số $f(x) = x^8 - \frac{16}{3}x^6 + 8x^4 + \frac{2}{7}$ nghịch biến trên khoảng nào dưới đây?

A. $(-1; 1)$.

B. $(-2; -1)$.

C. $(\sqrt{2}; 4)$.

D. $(0; \sqrt{2})$.

*Lời giải:* - **Chọn B**

Ta có: $f'(x) = 8x^7 - 32x^5 + 32x^3 = 8x^3(x^4 - 4x^2 + 4) = 8x^3(x^2 - 2)^2$.

Từ đó, ta có bảng xét dấu của $f'(x)$ như sau:



$$\begin{array}{|c|ccccccccc|}
\hline
x & -\infty & & -\sqrt{2} & & 0 & & \sqrt{2} & & +\infty \\
\hline
f'(x) & & - & 0 & - & 0 & + & 0 & + & \\
\hline
\end{array}$$



Từ bảng biến thiên trên, ta thấy hàm số nghịch biến trên khoảng $(-\infty; 0)$.

* **Lưu ý:** $(x^2 - 2)^2 \ge 0 \quad \forall x \in \mathbb{R}$ nên ta có thể bỏ qua các điểm $x = -\sqrt{2}$ và $x = \sqrt{2}$ để có thể giải nhanh bài toán theo phương pháp trắc nghiệm.

a) Hàm số $f(x) = \frac{ax+b}{cx+d} (c \neq 0)$ đơn điệu trên từng khoảng xác định

- Hàm số $f(x)$ đồng biến trên từng khoảng xác định khi và chỉ khi $ad - bc > 0$;
- Hàm số $f(x)$ nghịch biến trên từng khoảng xác định khi và chỉ khi $ad - bc < 0$.

b) Hàm số $f(x) = \frac{ax+b}{cx+d} (c \neq 0)$ đơn điệu trên $K$, với $K$ là một khoảng, một đoạn hoặc một nửa khoảng

- Hàm số $f(x)$ đồng biến trên $K$ khi và chỉ khi $\begin{cases} ad - bc > 0 \\ -\frac{d}{c} \notin K \end{cases}$.

- Hàm số $f(x)$ nghịch biến trên $K$ khi và chỉ khi $\begin{cases} ad - bc < 0 \\ -\frac{d}{c} \notin K \end{cases}$.

**Ví dụ:** Có bao nhiêu giá trị nguyên của tham số $m$ để hàm số $y = \frac{x+3}{x+3m}$ nghịch biến trên khoảng $(0;+\infty)$?

(A) $3$.

(B) $0$.

(C) $2$.

(D) $1$.

*Lời giải:* Chọn D

Tập xác định: $D = \mathbb{R} \setminus \{-3m\}$. Ta có $y' = \frac{3m-3}{(x+3m)^2}$, để hàm số nghịch biến trên khoảng $(0;+\infty)$ thì:
$$\begin{cases} 3m-3 < 0 \\ -3m \notin (0;+\infty) \end{cases} \Leftrightarrow \begin{cases} 3m < 3 \\ -3m \le 0 \end{cases} \Leftrightarrow \begin{cases} m < 1 \\ m \ge 0 \end{cases} \Leftrightarrow 0 \le m < 1.$$

Vậy chỉ có $1$ giá trị nguyên $m$ thoả mãn.

c) Hàm số $f(x) = \frac{au(x)+b}{cu(x)+d} (c \neq 0)$ đơn điệu trên $K$, với $K$ là một khoảng, một đoạn hoặc một nửa khoảng

* Phương pháp giải

- Đặt $u(x) = t$, với $x \in K$ thì tập giá trị của $t$ là khoảng $H$.
- Nếu $u(x)$ đồng biến trên $K$ thì $f(x)$ đồng biến (hoặc nghịch biến) trên $K$ khi và chỉ khi $g(t)$ đồng biến (hoặc nghịch biến) trên $H$.
- Nếu $u(x)$ nghịch biến trên $K$ thì $f(x)$ đồng biến (hoặc nghịch biến) trên $K$ khi và chỉ khi $g(t)$ nghịch biến (hoặc đồng biến) trên $H$.

**3. TÌM M ĐỂ HÀM SỐ $f(x,m)$ ĐƠN ĐIỆU TRÊN MỘT KHOẢNG**

* Bài toán: Tìm tham số $m$ để hàm số $y = f(x,m)$ đơn điệu trên khoảng $(\alpha, \beta)$.

**Lưu ý 1:**

Cho hàm số $f(x) = ax^3 + bx^2 + cx + d \quad (a \neq 0)$.

Nếu $a > 0$, hàm số $f(x)$ nghịch biến trong khoảng $(\alpha; \beta) \Leftrightarrow \begin{cases} f'(\alpha) \le 0 \\ f'(\beta) \le 0 \end{cases}$.

Nếu $a < 0$, hàm số $f(x)$ đồng biến trong khoảng $(\alpha; \beta) \Leftrightarrow \begin{cases} f'(\alpha) \ge 0 \\ f'(\beta) \ge 0 \end{cases}$.

**Ví dụ:** Tìm điều kiện của tham số $m$ để hàm số $f(x) = 2x^3 + 3x^2 + 6mx - 1$ nghịch biến trên khoảng $(0; 2)$.

A. $m \le -6$.

B. $m < -6$.

C. $m \ge \frac{1}{4}$.

D. $-6 \le m \le \frac{1}{4}$.

*Lời giải:*

Ta có $f'(x) = 6x^2 + 6x + 6m$.

Theo đề, điều kiện cần và đủ để hàm số đã cho nghịch biến trên khoảng $(0; 2)$ là:

$$\begin{cases} f'(0) \le 0 \\ f'(2) \le 0 \end{cases} \Leftrightarrow \begin{cases} m \le 0 \\ 6 + m \le 0 \end{cases} \Leftrightarrow m \le -6.$$

Chọn A.

**Lưu ý 2:** Cho hàm số $f(x) = ax^2 + bx + c \quad (a \neq 0)$.

Nếu $\Delta \le 0$, $af(x) \ge 0 \quad \forall x \in \mathbb{R}$. Khi đó:

- $a > 0, f(x) \ge 0 \quad \forall x \in \mathbb{R}$.

- $a < 0, f(x) \le 0 \quad \forall x \in \mathbb{R}$.

Nếu $\Delta > 0$, $f(x)$ có 2 nghiệm phân biệt $x_1 < x_2$, đỉnh của đồ thị có hoành độ $x = -\frac{b}{2a}$.

- $a > 0$:

$$p \in (-\infty; x_1] \Leftrightarrow \begin{cases} f(p) \ge 0 \\ p < -\frac{b}{2a} \end{cases}; \quad p \in [x_1; x_2] \Leftrightarrow f(p) \le 0; \quad p \in [x_2; +\infty) \Leftrightarrow \begin{cases} f(p) \ge 0 \\ p > -\frac{b}{2a} \end{cases}$$

- $a < 0$:

$$p \in (-\infty; x_1] \Leftrightarrow \begin{cases} f(p) \le 0 \\ p < -\frac{b}{2a} \end{cases}; \quad p \in [x_1; x_2] \Leftrightarrow f(p) \ge 0; \quad p \in [x_2; +\infty) \Leftrightarrow \begin{cases} f(p) \le 0 \\ p > -\frac{b}{2a} \end{cases}$$

**Ví dụ 1.** Điều kiện cần và đủ để hàm số $f(x)=2e^x-ae^{-x}+(2a+1)x-3$ đồng biến trên $\mathbb{R}$

A. $a<0$.

B. $a\le 0$.

C. $a\ge 0$.

D. $a>0$.

*Lời giải – Chọn C*

Ta có: $f'(x)=2e^x+ae^{-x}+2a+1=e^{-x}(2e^{2x}+(2a+1)e^x+a)$

Hàm số đồng biến trên $\mathbb{R} \Leftrightarrow f'(x)\ge 0 \forall x\in\mathbb{R} \Leftrightarrow 2e^{2x}+(2a+1)e^x+a\ge 0 \forall x\in\mathbb{R}$.

Ta có: $2e^{2x}+(2a+1)e^x+a=(2e^x+1)(e^x+a)$, mà $2e^x+1>0 \forall x\in\mathbb{R}$ nên ta cần có $e^x+a\ge 0 \forall x\in\mathbb{R} \Leftrightarrow a\ge -e^x \forall x\in\mathbb{R} \Leftrightarrow a\ge 0$.

---

**Ví dụ 2.** Tìm các giá trị của $m$ để hàm số $y=\frac{mx+m-7}{5x-m+3}$ đồng biến trên mọi khoảng xác định

A. $m\in(-7;5)$.

B. $m\in\left(-\frac{1}{2};1\right)$.

C. $m\in\left[-1;\frac{3}{2}\right]$.

D. $m\in(6;15)$.

*Lời giải – Chọn A*

Tập xác định $D=\mathbb{R}\setminus\left\{\frac{m-3}{5}\right\}$. Ta có: $y'=\frac{-m^2-2m+35}{(5x-m+3)^2}$

Hàm số đồng biến trên mọi khoảng của tập xác định khi và chỉ khi

$y'>0, \forall x\neq\frac{m-3}{5} \Leftrightarrow -m^2-2m+35>0 \Leftrightarrow m\in(-7;5)$.

---

**Ví dụ 3.** Tìm tất cả các giá trị thực của tham số $m$ để hàm số $y=\frac{mx+1}{x+m}$ đồng biến trên $(2;+\infty)$.

A. $m\in\left(-\frac{1}{2};1\right)$.

B. $m\in[-2;1)\cup(1;+\infty)$.

C. $m\in[-1;2]$.

D. $m\in(-1;1)$.

*Lời giải – Chọn B*

Tập xác định $D=\mathbb{R}\setminus\{-m\}$

$y'=\frac{m^2-1}{(x+m)^2}, x\neq -m$

Hàm số $y=\frac{mx+1}{x+m}$ đồng biến trên $(2;+\infty) \Leftrightarrow y'>0 \forall x \in (2;+\infty)$

$\Leftrightarrow \begin{cases} -m\le 2 \\ m^2-1>0 \end{cases} \Leftrightarrow \begin{cases} m\ge -2 \\ \begin{bmatrix} m<-1 \\ m>1 \end{cases} \end{cases} \Leftrightarrow m\in[-2;-1)\cup(1;+\infty)$.

**Ví dụ 4.** Tìm các giá trị của tham số $m$ để hàm số $y = \frac{\sqrt{x-3}}{\sqrt{x-m}}$ nghịch biến trên khoảng $(4; 16)$.
A. $m \ge 4$.
B. $m > 3$.
C. $m = \frac{33}{16}$.
D. $3 < m \le 4$.

*Lời giải:* - Chọn A

Ta có: $y' = \frac{3-m}{2(\sqrt{x-m})^2 \sqrt{x}}$. Hàm số nghịch biến trên $(4; 16)$ khi và chỉ khi
$$
\begin{cases} 3-m < 0 \\ \sqrt{x-m} \neq 0 \forall x \in (4; 16) \end{cases} \Leftrightarrow \begin{cases} m > 3 \\ m \notin (2; 4) \end{cases} \Leftrightarrow \begin{cases} m > 3 \\ m \ge 4 \lor m \ge 4 \\ m \le 2 \end{cases} \Leftrightarrow m \ge 4.
$$

---

**Ví dụ 5.** Tìm các giá trị của tham số $m$ để hàm số $y = \frac{\sqrt{5-x}+m}{\sqrt{5-x}-m+1}$ đồng biến trên $(-4; 1)$.
A. $\frac{1}{2} < m < 3$.
B. $m \le -\frac{1}{2}$.
C. $\begin{cases} m \ge 4 \\ \frac{1}{2} < m \le 3 \end{cases}$.
D. $m \ge 4$.

*Lời giải:* - Chọn C

Đặt $\sqrt{5-x} = t$, dễ thấy $t(x)$ là hàm số nghịch biến trên $(-4; 1)$ và nhận giá trị thuộc $(2; 3)$.

Xét hàm số $g(t) = \frac{t+m}{t-m+1}$, ta cần tìm $m$ để $g(t)$ nghịch biến trên $(2; 3)$.

Ta có: $g'(t) = \frac{-m+1-m}{(t-m+1)^2} = \frac{-2m+1}{(t-m+1)^2}$. Hàm số nghịch biến trên $(2; 3)$ khi và chỉ khi
$$
\begin{cases} -2m+1 < 0 \\ m-1 \notin (2; 3) \end{cases} \Leftrightarrow \begin{cases} m > \frac{1}{2} \\ m-1 \ge 4 \lor m-1 \le 3 \end{cases} \Leftrightarrow \begin{cases} m \ge 4 \\ 1 < m \le 3 \end{cases}.
$$

---

**Ví dụ 6.** Tìm các giá trị của $m$ để hàm số $y = x^3 - 3x^2 + 3(m+2)x + 3m - 1$ đồng biến trên $\mathbb{R}$.
A. $m \ge 1$.
B. $m < 1$.
C. $m = 0$.
D. $m \ge -1$.

*Lời giải:* - Chọn D

Xét $y' = 3x^2 - 6x + 3(m+2)$, cần tìm $m$ để $y' \ge 0 \forall x \in \mathbb{R}$
$$
\Leftrightarrow \begin{cases} a > 0 \\ \Delta' \le 0 \end{cases} \Leftrightarrow \begin{cases} 3 > 0 \\ 9 - 9(m+2) \le 0 \end{cases} \Leftrightarrow m \ge -1.
$$

---

**Ví dụ 7.** Tìm $m$ để hàm số $y = x^3 - (2m+1)x^2 + (m^2+2m)x + 1$ đồng biến trên khoảng $(0; +\infty)$.
A. $m \le 2$.
B. $\begin{cases} m \le -2 \\ m = 1 \end{cases}$.
C. $\begin{cases} m \le -2 \\ m > 1 \end{cases}$.
D. $m \ge -1$.

**Ví dụ 8.** Có bao nhiêu giá trị nguyên của tham số $m \in [-10;10]$ để hàm số $y = x^2(m-x)-m$ đồng biến trên $(1;2)$?

* **A.** $8$.
* **B.** $9$.
* **C.** $7$.
* **D.** $6$.

*Lời giải - Chọn A*

Ta có: $y = -x^3 + mx^2 - m \Rightarrow y' = -3x^2 + 2mx$.
Hàm số đồng biến trên $(1;2)$ khi và chỉ khi
$$\begin{cases} y'(1) \ge 0 \\ y'(2) \ge 0 \end{cases} \Leftrightarrow \begin{cases} -3 + 2m \ge 0 \\ -12 + 4m \ge 0 \end{cases} \Leftrightarrow \begin{cases} m \ge \frac{3}{2} \\ m \ge 3 \end{cases} \Leftrightarrow m \ge 3$$

Mà $\begin{cases} m \in \mathbb{Z} \\ m \in [-10;10] \end{cases} \Rightarrow m \in \{3; 4; ...; 10\}$.
Có $8$ giá trị nguyên của $m$ thỏa mãn điều kiện đề bài.

***

**Ví dụ 9.** Cho hàm số $y = f(x)$, hàm số $f'(x) = x(x+m) \forall x \in \mathbb{R}$. Số tự nhiên $m$ nhỏ nhất để hàm số $f(x)$ nghịch biến trên $(-2222; -100)$ là

* **A.** $-2222$.
* **B.** $2222$.
* **C.** $2223$.
* **D.** $-2223$.

*Lời giải - Chọn B*

Ta có: $f'(x) = 0 \Leftrightarrow \left[ \begin{aligned} &x = 0 \\ &x = -m \end{aligned} \right.$

Trường hợp 1: $m = 0$, $f'(x) = x^2 \forall x \in \mathbb{R} \Rightarrow f'(x) \ge 0 \forall x \in \mathbb{R}$ (loại).
Trường hợp 2: $m \ge 1$ (do $m \in \mathbb{N}$), ta có $f(x)$ nghịch biến trên $(-m; 0)$.
Điều kiện: $(-2222; -100) \subset (-m; 0) \Leftrightarrow -m \le -2222 \Leftrightarrow m \ge 2222$.

**Ví dụ 10.** Tìm tất cả các giá trị của tham số $m$ để hàm số $y = mx^3 + 3x + 1$ nghịch biến trên $(-1; 1)$.
A. $m > 0$.
B. $m \ge 0$.
C. $m < 0$.
D. $m \in \varnothing$.

*Lời giải - Chọn D*

Ta có: $y' = 3mx^2 + 3 = 3(mx^2 + 1)$.
Nếu $m = 0$, ta có $y' = 3 > 0$ nên hàm số đồng biến trên $(-1; 1)$.
Nếu $m > 0$, hiển nhiên $mx^2 + 1 > 0$ nên $y' > 0$ với mọi $x \in \mathbb{R}$.
Nếu $m < 0$, $y' \le 0 \ \forall x \in (-1; 1) \Leftrightarrow x^2 \ge -\frac{1}{m} \ \forall x \in (-1; 1) \Leftrightarrow -\frac{1}{m} \le 0 \Leftrightarrow m > 0$ (loại).
Vậy không tồn tại giá trị của $m$ để hàm số nghịch biến trên $(-1; 1)$.

--- 

**Ví dụ 11.** Cho hàm số $f(x)$ có $f'(x) = x^2(x - m)(x + 1)$. Tìm tất cả các giá trị của $m$ để hàm số đồng biến trên $(-1; +\infty)$.
A. $m \le -1$.
B. $m < -1$.
C. $m \ge -1$.
D. $m > -1$.

*Lời giải - Chọn A*

Hàm số đồng biến trên $(-1; +\infty)$ khi và chỉ khi $f'(x) \ge 0$ với mọi $x \in (-1; +\infty)$
$\Leftrightarrow x^2(x - m)(x + 1) \ge 0 \ \forall x \in (-1; +\infty)$
$\Leftrightarrow x - m \ge 0 \ \forall x \in (-1; +\infty) \Leftrightarrow x \ge m \ \forall x \in (-1; +\infty) \Leftrightarrow m \le -1$. Chọn A

--- 

**Ví dụ 12.** Cho hàm số $f(x) = (m^2 - 1)x^4 - x^3 + mx - 1$. Có bao nhiêu giá trị của tham số $m$ để $f(x)$ nghịch biến trên $\mathbb{R}$?
A. $0$.
B. $1$.
C. $2$.
D. $3$.

*Lời giải - Chọn B*

Nếu $m^2 \neq 1$ thì $f(x)$ là hàm đa thức bậc 4, không thể nghịch biến trên $\mathbb{R}$.
Nếu $m = 1$, ta có $f(x) = -x^3 + x - 1$, có $f'(x) = -3x^2 + 1$ nên $f'(x) > 0 \Leftrightarrow -\frac{1}{\sqrt{3}} < x < \frac{1}{\sqrt{3}}$, do đó hàm số $f(x)$ không nghịch biến trên $\mathbb{R}$.
Nếu $m = -1$, ta có $f(x) = -x^3 - x - 1$, $f'(x) = -3x^2 - 1$ nên hàm số $f(x)$ nghịch biến trên $\mathbb{R}$. Vậy có 1 giá trị $m$ thỏa mãn.

--- 

**Ví dụ 13.** Tổng tất cả các số tự nhiên $m$ để hàm số $y = x^4 - 2(m - 1)x^2 + m - 2$ đồng biến trên khoảng $(1; 3)$ là
A. $0$.
B. $1$.
C. $2$.
D. $3$.

*Lời giải - Chọn D*

Ta có: $y' = 4x^3 - 4(m - 1)x = 4x[x^2 - (m - 1)]$.
Hàm số đồng biến trên $(1; 3)$ khi và chỉ khi

$$y' \ge 0 \quad \forall x \in (1;3) \Leftrightarrow x^2+1-m \ge 0 \quad \forall x \in (1;3) \Leftrightarrow x^2+1 \ge m \quad \forall x \in (1;3) \quad (1)$$
Xét hàm số $f(x)=x^2+1$ có $f'(x)=2x$, rõ ràng $f'(x)>0 \quad \forall x \in (1;3)$ nên $f(x)$ đồng biến trên $(1;3)$ Do đó $(1) \Leftrightarrow m \le f(1) \Leftrightarrow m \le 2$. Mà $m \in \mathbb{N}$ nên $m \in \{0;1;2\}$.

**Ví dụ 14:** Cho hàm số $f(x)=(x+2a)(x+2b-a)(ax+1)$. Có bao nhiêu cặp $(a;b)$ để hàm số $f(x)$ đồng biến trên $\mathbb{R}$?

- (A) $0$.
- (B) $1$.
- (C) $2$.
- (D) Vô số.

*Giải - Chọn B*

Với $a=0$, hàm số $f(x)$ trở thành hàm số bậc hai nên không đồng biến trên $\mathbb{R}$.

Với $a \neq 0$, hàm số $f(x)$ là hàm bậc ba. Xét phương trình $f(x)=0 \Leftrightarrow \begin{cases} x = -2a \\ x = a - 2b \\ x = -\dfrac{1}{a} \end{cases}$.

Nếu phương trình $f(x)=0$ có nhiều hơn $1$ nghiệm thì đương nhiên hàm số $f(x)$ có cực trị, nên $f(x)$ không đồng biến trên $\mathbb{R}$. Nếu $f(x)=0$ có đúng $1$ nghiệm duy nhất $-2a = a-2b = -\dfrac{1}{a}$, khi đó $f(x)=a(x+2a)^3$, để $f(x)$ đồng biến trên $\mathbb{R}$ thì ta cần có thêm điều kiện $a>0$.

$$\text{Vậy } \begin{cases} a>0 \\ -2a=a-2b=-\dfrac{1}{a} \end{cases} \Leftrightarrow \begin{cases} a>0 \\ a^2 = \dfrac{1}{2} \\ 3a=2b \end{cases} \Leftrightarrow \begin{cases} a=\dfrac{1}{\sqrt{2}} \\ b=\dfrac{3}{2\sqrt{2}} \end{cases}$$

Vậy chỉ có $1$ cặp $(a;b)$ thoả mãn bài toán.

**Ví dụ 15:** Cho hàm số $y=f(x)$ bậc bốn có đồ thị của hàm số $y=f'(x)$ như hình. Khoảng nào sau đây là khoảng đồng biến của hàm số $g(x)=2f(x)-x^2+2x$?
- (A) $(-\infty;-2)$.
- (B) $(-1;1)$.
- (C) $(1;2)$.
- (D) $(3;+\infty)$.



![Đồ thị hàm số y = f'(x) và đường thẳng y = x - 1](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd13_p0202_fig_1.png)



*Giải - Chọn A*

Ta có $g'(x)=2f'(x)-2x+2=2(f'(x)-x+1)$ nên $g'(x)=0 \Leftrightarrow f'(x)=x-1$.

Ta vẽ đồ thị hàm số $y=f'(x)$ và $y=x-1$ trên cùng hệ trục tọa độ như hình vẽ.



![Đồ thị tương giao của y = f'(x) và y = x - 1](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd13_p0202_fig_2.png)



Chúng tương giao tại $3$ điểm là $-1; 1$ và $3$. Với $x \in (3;+\infty)$ thì đồ thị hàm số $y=f'(x)$ nằm trên đường thẳng $y=x-1$ nên $f'(x)>x-1$, từ đó ta có bảng xét dấu $g'(x)$ như sau: