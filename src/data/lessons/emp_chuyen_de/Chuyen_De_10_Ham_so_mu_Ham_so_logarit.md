# CHUYÊN ĐỀ 10: HÀM SỐ MŨ - HÀM SỐ LOGARIT

> **Mã bài học:** `LEMP_CD10` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 155 - 159

---

### 1. PHÉP TÍNH LOGARIT

a) Cho $a$ là một số thực dương khác $1$ và $M$ là một số thực dương. Số thực $\alpha$ để $a^\alpha = M$ được gọi là lôgarit cơ số $a$ của $M$ và kí hiệu là $\log_a M$.
$$\alpha = \log_a M \iff a^\alpha = M$$

* **Chú ý:** Không có lôgarit của số âm và số $0$. Cơ số của lôgarit phải dương và khác $1$.

b) Tính chất của lôgarit

* Với $0 < a \neq 1$, $M > 0$ và $\alpha$ là số thực tuỳ ý, ta có:
$$\log_a 1 = 0; \log_a a = 1; a^{\log_a M} = M; \log_a a^\alpha = \alpha$$

* Giả sử $a$ là số thực dương khác $1$, $M$ và $N$ là các số thực dương, $\alpha$ là số thực tuỳ ý. Khi đó:
$$\log_a (MN) = \log_a M + \log_a N$$
$$\log_a \left(\frac{M}{N}\right) = \log_a M - \log_a N$$
$$\log_a M^\alpha = \alpha \log_a M$$

* Với các cơ số lôgarit $a$ và $b$ bất kì ($0 < a \neq 1, 0 < b \neq 1$) và $M$ là số thực dương tuỳ ý, ta luôn có:
$$\log_a M = \frac{\log_b M}{\log_b a}$$

c) Lôgarit cơ số $10$ của một số dương $M$ gọi là lôgarit thập phân của $M$, kí hiệu là $\log M$ hoặc $\lg M$. Lôgarit cơ số $e$ của một số dương $M$ gọi là lôgarit tự nhiên của $M$, kí hiệu là $\ln M$.

### 2) HÀM SỐ MŨ, HÀM SỐ LOGARIT

Cho $a$ là số thực dương khác $1$. Hàm số $y = a^x$ được gọi là hàm số mũ cơ số $a$.

Hàm số mũ $y = a^x$:
* Có tập xác định là $\mathbb{R}$ và tập giá trị là $(0;+\infty)$;

- Đồng biến trên $\mathbb{R}$ khi $a > 1$ và nghịch biến trên $\mathbb{R}$ khi $0 < a < 1$;
- Liên tục trên $\mathbb{R}$;
- Có đồ thị đi qua các điểm $(0; 1)$, $(1; a)$ và luôn nằm phía trên trục hoành.

Cho $a$ là số thực dương khác $1$. Hàm số $y = \log_a x$ được gọi là hàm số lôgarit cơ số $a$.

Hàm số lôgarit $y = \log_a x$:
- Có tập xác định là $(0; +\infty)$ và tập giá trị là $\mathbb{R}$;
- Đồng biến trên $(0; +\infty)$ khi $a > 1$ và nghịch biến trên $(0; +\infty)$ khi $0 < a < 1$;
- Liên tục trên $(0; +\infty)$;
- Có đồ thị đi qua các điểm $(1; 0)$, $(a; 1)$ và luôn nằm bên phải trục tung.

### 3) PHƯƠNG TRÌNH, BẤT PHƯƠNG TRÌNH MŨ LOGARIT

- Phương trình mũ và phương trình logarit
- Bất phương trình mũ và bất phương trình logarit

Phương trình mũ cơ bản có dạng $a^x = b$ (với $0 < a \neq 1$).
- Nếu $b > 0$ thì phương trình có nghiệm duy nhất $x = \log_a b$.
- Nếu $b \le 0$ thì phương trình vô nghiệm.

Phương trình lôgarit cơ bản có dạng $\log_a x = b$ ($0 < a \neq 1$).
Phương trình lôgarit cơ bản $\log_a x = b$ có nghiệm duy nhất $x = a^b$.

Bất phương trình mũ cơ bản có dạng $a^x > b$ (hoặc $a^x \ge b$, $a^x < b$, $a^x \le b$) với $0 < a \neq 1$.

Xét bất phương trình dạng $a^x > b$:
- Nếu $b \le 0$ thì tập nghiệm của bất phương trình là $\mathbb{R}$.
- Nếu $b > 0$ thì bất phương trình tương đương với $a^x > a^{\log_a b}$.

Với $a > 1$, nghiệm của bất phương trình là $x > \log_a b$.

Với $0 < a < 1$, nghiệm của bất phương trình là $x < \log_a b$.

Bất phương trình lôgarit cơ bản có dạng $\log_a x > b$ (hoặc $\log_a x \ge b$, $\log_a x < b$, $\log_a x \le b$) với $0 < a \neq 1$.

Xét bất phương trình dạng $\log_a x > b$:
- Nếu $a > 1$ thì nghiệm của bất phương trình là $x > a^b$.
- Nếu $0 < a < 1$ thì nghiệm của bất phương trình là $0 < x < a^b$.

## B. VÍ DỤ LUYỆN TẬP

**Ví dụ 1.** Cho $x$, $y$ và $z$ là các số thực lớn hơn $1$ và gọi $w$ là số thực dương sao cho $\log_x w = 24$, $\log_y w = 40$ và $\log_{xyz} w = 12$. Tính $\log_z w$.

*A* $52$
*B* $-60$
*C* $60$
*D* $-52$

Ta có: $\log_x w = 24 \Rightarrow \log_w x = \frac{1}{24}$; $\log_y w = 40 \Rightarrow \log_w y = \frac{1}{40}$

Lại có: $\log_{xyz} w = 12 \Leftrightarrow \frac{1}{\log_w(xyz)} = 12 \Leftrightarrow \frac{1}{\log_w x + \log_w y + \log_w z} = 12$

$\Leftrightarrow \frac{1}{\frac{1}{24} + \frac{1}{40} + \log_w z} = 12 \Leftrightarrow \log_w z = \frac{1}{60} \Leftrightarrow \log_z w = 60$

**Ví dụ 2.** Cho $a, b, c, d$ là các số nguyên dương thoả mãn $\log_a b = \frac{3}{2}; \log_c d = \frac{5}{4}$. Nếu $a - c = 9$ thì $b - d$ nhận giá trị nào?

*(A)* $85$.

*(B)* $71$.

*(C)* $76$.

*(D)* $93$.

*Giải – Chọn D*

Ta có: $b = a^{\frac{3}{2}} = \left(\sqrt{a}\right)^3, d = c^{\frac{5}{4}} = \left(\sqrt[4]{c}\right)^5$.

Để $b \in \mathbb{Z}^+ \Rightarrow \sqrt{a} \in \mathbb{Z}^+ \Rightarrow a = x^2 \left(x \in \mathbb{Z}^+\right)$ tương tự với $c, d \Rightarrow c = y^4 \left(y \in \mathbb{Z}^+\right)$.

Ta có: $a - c = x^2 - y^4 = \left(x - y^2\right).\left(x + y^2\right) = 9$.

$\Rightarrow \begin{cases} x - y^2 = 1 \\ x + y^2 = 9 \end{cases} \Leftrightarrow \begin{cases} x = 5 \\ y = 2 \end{cases} \Rightarrow b - d = x^3 - y^5 = 93$.

**Ví dụ 3.** Có bao nhiêu giá trị nguyên của $m$ thuộc đoạn $[-2025; 2025]$ để hàm số $y = \log_5 \left(x^2 - 2x - m + 2\right)$ có tập xác định $\mathbb{R}$.

*(A)* $2026$.

*(B)* $2050$.

*(C)* $2421$.

*(D)* $2025$.

*Giải – Chọn A*

Hàm số $y = \log_5 \left(x^2 - 2x - m + 2\right)$ có tập xác định $\mathbb{R} \Leftrightarrow x^2 - 2x - m + 2 > 0, \forall x \in \mathbb{R}$.

$\Leftrightarrow \Delta' = 1 + m - 2 < 0 \Leftrightarrow m < 1$.

**Ví dụ 4.** Cho phương trình: $\log_3^2 x + \sqrt{\log_3^2 x + 1} - 5 = 0$. Tích các nghiệm của phương trình bằng bao nhiêu?

*Đáp số:* ....................................................

*Giải – Chọn 1*

Điều kiện $x > 0$.

Đặt $t = \sqrt{\log_3^2 x + 1} \ge 1$ ta có $t^2 - 1 + t - 5 = 0 \Leftrightarrow t^2 + t - 6 = 0 \Leftrightarrow \begin{cases} t_1 = -3 \\ t_2 = 2 \end{cases}$.

Với $t_1 = -3$ (loại), $t_2 = 2 \Leftrightarrow \log_3^2 x = 3 \Leftrightarrow \begin{cases} \log_3 x = \sqrt{3} \\ \log_3 x = -\sqrt{3} \end{cases} \Leftrightarrow \begin{cases} x = 3^{\sqrt{3}} \\ x = 3^{-\sqrt{3}} \end{cases}$.

Vậy tích các nghiệm của phương trình bằng $1$.

**Ví dụ 5.** Tổng tất cả các nghiệm của phương trình
$$\log_2(3x-1)+\frac{1}{\log_{x+3}2}=2+\log_2(x+1)$$
(A) $0$.
(B) $-\frac{4}{3}$.
(C) $1$.
(D) $\frac{-7}{3}$.

*Lời giải - Chọn C*

Điều kiện xác định $x>\frac{1}{3}$.

Phương trình tương đương: $\log_2(3x-1)+\log_2(x+3)=2+\log_2(x+1)$

$\Leftrightarrow \log_2(3x-1)(x+3)=\log_2 4(x+1)$

$\Leftrightarrow (3x-1)(x+3)=4(x+1) \Leftrightarrow 3x^2+8x-3=4x+4$

$\Leftrightarrow 3x^2+4x-7=0 \Leftrightarrow \begin{cases} x=1 \\ x=-\frac{7}{3} \end{cases}$

Chỉ có $x=1$ thoả mãn ĐKXĐ nên phương trình có nghiệm duy nhất $x=1$.

**Ví dụ 6.** Cho $p, q$ là các số dương thỏa mãn $\log_{16}p=\log_{20}q=\log_{25}(p+q)$. Tính $\frac{p}{q}$?
(A) $\frac{1}{2}(-1+\sqrt{5})$.
(B) $\frac{4}{5}$.
(C) $\frac{1}{2}(1+\sqrt{5})$.
(D) $\frac{8}{5}$.

*Lời giải - Chọn A*

Đặt $\log_{16}p=\log_{20}q=\log_{25}(p+q)=x \Rightarrow \begin{cases} p=16^x \\ q=20^x \\ p+q=25^x \end{cases} \Rightarrow 16^x+20^x=25^x$

$\Rightarrow \left(\frac{16}{25}\right)^x+\left(/frac{20}{25}\right)^x=1 \Leftrightarrow \left(\frac{4}{5}\right)^{2x}+\left(\frac{4}{5}\right)^x-1=0 \Leftrightarrow \left(\frac{4}{5}\right)^x=\frac{\sqrt{5}-1}{2}$

Mà $\frac{p}{q}=\frac{16^x}{20^x}=\frac{\sqrt{5}-1}{2}$.

**Ví dụ 7.** Số lượng của loại vi khuẩn $C$ trong một phòng thí nghiệm được tính theo công thức $S(t)=S(0).5^t$, trong đó $S(0)$ là số lượng vi khuẩn $C$ lúc ban đầu, $S(t)$ là số lượng vi khuẩn $C$ có sau $t$ phút. Biết sau $4$ phút thì số lượng vi khuẩn $C$ là $625$ nghìn con. Hỏi sau bao lâu, kể từ lúc ban đầu, số lượng vi khuẩn $C$ là $390625000$ con?
(A) $24$ phút.
(B) $17$ phút.
(C) $8$ phút.
(D) $10$ phút.

*Lời giải - Chọn C*

Sau $4$ phút ta có: $S(4)=S(0).5^4$

Tại thời điểm $t$ số lượng vi khuẩn $C$ là $390625000$ con nên ta có:

$S(t)=S(0).5^t \Leftrightarrow 5^t=\frac{S(t)}{S(0)} \Leftrightarrow 5^t=\frac{390625000}{1000} \Leftrightarrow 5^t=390625 \Leftrightarrow t=\log_5 390625=8$.

**Ví dụ 8.** Tập nghiệm của bất phương trình $25^x + 15^x - 2.9^x > 0$ là

A. $(0;+\infty)$.

B. $(-\infty;0)$.

C. $(-2;1)$.

D. $(-\infty;-2)\cup(1;+\infty)$.

*Giải — Chọn A*

Ta có: $25^x + 15^x - 2.9^x > 0 \Leftrightarrow \left(\frac{25}{9}\right)^x + \left(\frac{15}{9}\right)^x - 2 > 0 \Leftrightarrow \left(\frac{5}{3}\right)^{2x} + \left(\frac{5}{3}\right)^x - 2 > 0 \quad (1)$

Đặt $\left(\frac{5}{3}\right)^x = t$ với $t > 0$

$\Rightarrow (1) \Leftrightarrow \begin{cases} t > 0 \\ t^2 + t - 2 > 0 \end{cases} \Leftrightarrow t > 1 \Leftrightarrow \left(\frac{5}{3}\right)^x > 1 \Leftrightarrow x > 0$

Vậy tập nghiệm của bất phương trình $25^x + 15^x - 2.9^x > 0$ là $(0;+\infty)$.

**Ví dụ 9.** Có bao nhiêu giá trị nguyên của tham số $m$ để bất phương trình: $\log(2x^2 + 3) > \log(x^2 + mx + 1)$ nghiệm đúng với mọi $x \in \mathbb{R}$?

A. $2$

B. $4$

C. $3$

D. $5$

*Giải — Chọn C*

Điều kiện $\begin{cases} 2x^2 + 3 > 0 \\ x^2 + mx + 1 > 0 \end{cases} \Leftrightarrow x^2 + mx + 1 > 0$.

Bất phương trình tương đương $2x^2 + 3 > x^2 + mx + 1 \Leftrightarrow x^2 - mx + 2 > 0$.

Để bất phương trình nghiệm đúng với mọi $x \in \mathbb{R}$ thì $\begin{cases} x^2 + mx + 1 > 0 \\ x^2 - mx + 2 > 0 \end{cases} \quad \forall x \in \mathbb{R}$.

$\Leftrightarrow \begin{cases} \Delta_1 = m^2 - 4 < 0 \\ \Delta_2 = m^2 - 8 < 0 \end{cases} \Leftrightarrow m \in (-2;2)$

Do $m$ là số nguyên nên $m \in \{-1;0;1\}$ suy ra số giá trị là $3$.

**Ví dụ 10.** Cho bất phương trình:

$$\log_3\sqrt{x^2 - 5x + 6} + \log_{\frac{1}{3}}\sqrt{x-2} < \frac{1}{2}\log_{\frac{1}{3}}(x+3)$$

Bất phương trình trên có bao nhiêu nghiệm nguyên dương?

**Đáp số:** ............................

*Giải*

Tập xác định: $\begin{cases} x^2 - 5x + 6 > 0 \\ x - 2 > 0 \\ x + 3 > 0 \end{cases} \Leftrightarrow x > 3$

Bất phương trình tương đương: $\frac{1}{2}\log_3(x^2 - 5x + 6) - \frac{1}{2}\log_3(x-2) < -\frac{1}{2}\log_3(x+3)$