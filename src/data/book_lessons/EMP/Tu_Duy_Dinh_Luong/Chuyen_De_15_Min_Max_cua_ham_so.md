# CHUYÊN ĐỀ 15: MIN MAX CỦA HÀM SỐ

> **Mã bài học:** `LEMP_CD15` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 219 - 224

---

### 1. ĐỊNH NGHĨA
Cho hàm số $f(x)$ xác định trên $D$.
- Số $M$ được gọi là giá trị lớn nhất của hàm số $y = f(x)$ trên $D$, kí hiệu $M = \max_{D} f(x)$ nếu:
$$\begin{cases} f(x) \le M \ \forall x \in D \\ \exists x_0 \in D \mid f(x_0) = M \end{cases}$$
- Số $m$ được gọi là giá trị nhỏ nhất của hàm số $y = f(x)$ trên $D$, kí hiệu $m = \min_{D} f(x)$ nếu:
$$\begin{cases} f(x) \ge m \ \forall x \in D \\ \exists x_0 \in D \mid f(x_0) = m \end{cases}$$

### 2. TÌM GIÁ TRỊ LỚN NHẤT VÀ NHỎ NHẤT CỦA HÀM SỐ LIÊN TỤC
* **Lưu ý:** Mọi hàm số liên tục trên một đoạn đều có giá trị lớn nhất và giá trị nhỏ nhất trên đoạn đó.

Giả sử hàm số $f(x)$ liên tục trên đoạn $[a;b]$ và có đạo hàm trên khoảng $(ab)$, có thể trừ đi một số hữu hạn điểm. Nếu $f'(x) = 0$ chỉ tại một số hữu hạn điểm thuộc khoảng $(a;b)$ thì ta có quy tắc tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $f(x)$ trên đoạn $[a;b]$ như sau:

- **Bước 1.** Tìm các điểm $x_1, x_2, \dots, x_n$ thuộc khoảng $(a;b)$ mà tại đó hàm số có đạo hàm bằng 0 hoặc không tồn tại.
- **Bước 2.** Tính $f(x_1), f(x_2), \dots, f(x_n), f(a)$ và $f(b)$.
- **Bước 3.** So sánh các giá trị tìm được ở bước 2.

Số lớn nhất trong các giá trị đó là giá trị lớn nhất của hàm số $f(x)$ trên đoạn $[a;b]$, số nhỏ nhất trong các giá trị đó là giá trị nhỏ nhất của hàm số $f(x)$ trên đoạn $[a;b]$.

### 3. BẤT PHƯƠNG TRÌNH ĐÚNG VỚI MỌI
* **Bất phương trình đúng với mọi $x$:** Giả sử $\min_{D} f(x) = a; \max_{D} f(x) = A$. Ta có:
- $f(x) \ge m \ \forall x \in D \Leftrightarrow a \ge m$;
- $f(x) \le m \ \forall x \in D \Leftrightarrow A \le m$.

* **Dạng toán:** Tìm $m$ để hàm số $y = f(x,m)$ đồng biến (hoặc nghịch biến) trên $D$.
* **Phương pháp giải:** Tính $y' = f'(x;m)$, tìm $m$ để:
- Hàm đồng biến: $f'(x;m) \ge 0 \ \forall x \in D \Leftrightarrow \min_{D} f'(x;m) \ge 0$;
- Hàm nghịch biến: $f'(x;m) \le 0 \ \forall x \in D \Leftrightarrow \max_{D} f'(x;m) \le 0$.

### 4. MỘT SỐ LƯU Ý
**a) Lưu ý về giá trị lớn nhất và nhỏ nhất của hàm số $f(x) = a \sin x + b \cos x$.**
Cho hàm số $f(x) = a \sin x + b \cos x \ (a^2 + b^2 > 0)$. Khi đó:
$$\max_{D} f(x) = \sqrt{a^2 + b^2}; \ \min_{D} f(x) = -\sqrt{a^2 + b^2}$$
Hệ quả: $\max(a \sin x) = |a|; \ \min(a \sin x) = -|a|$.

**b) Lưu ý về giá trị lớn nhất và nhỏ nhất của hàm số $f(u(x))$ trên $D$.**
Đặt $t = u(x)$, với $x \in D$, giả sử ta tìm được tập giá trị của $u(x)$ trên $D$ là $K$. Khi đó:
$$\max_{x \in D} f(u(x)) = \max_{t \in K} f(t)$$

**c) Bất đẳng thức Cauchy (BĐT AM-GM) cho 2 số và cho 3 số**
Cho $a, b$ là các số thực không âm, khi đó:
$$\frac{a + b}{2} \ge \sqrt{ab}$$
Cho $a, b, c$ là các số thực không âm, khi đó:
$$\frac{a + b + c}{3} \ge \sqrt[3]{abc}$$
Hệ quả từ bất đẳng thức $AM-GM$ cho 2 số và 3 số không âm là:
$$ab \le \left(\frac{a + b}{2}\right)^2, \ abc \le \left(\frac{a + b + c}{3}\right)^3 \text{ với } a, b, c \ge 0$.

**a) Lưu ý về giá trị lớn nhất và nhỏ nhất của hàm số $f(x)=a\sin x+b\cos x$.**

Cho hàm số $f(x)=a\sin x+b\cos x(a^2+b^2>0)$. Khi đó:

$$\max f(x)=\sqrt{a^2+b^2}; \min f(x)=-\sqrt{a^2+b^2}$$

Hệ quả: $\max(a\sin x)=|a|; \min(a\sin x)=-|a|$.

**b) Lưu ý về giá trị lớn nhất và nhỏ nhất của hàm số $f(u(x))$ trên $D$.**

Đặt $t=u(x)$, với $x\in D$, giả sử ta tìm được tập giá trị của $u(x)$ trên $D$ là $K$. Khi đó:

$$\max_{x\in D} f(u(x))=\max_{t\in K} f(t)$$

**c) Bất đẳng thức Cauchy (BĐT AM-GM) cho 2 số và cho 3 số**

Cho $a, b$ là các số thực không âm, khi đó:

$$\frac{a+b}{2}\ge \sqrt{ab}.$$

Cho $a, b, c$ là các số thực không âm, khi đó:

$$\frac{a+b+c}{3}\ge \sqrt[3]{abc}.$$

Hệ quả từ bất đẳng thức $AM-GM$ cho 2 số và 3 số không âm là:

$$ab\le \left(\frac{a+b}{2}\right)^2, abc\le \left(\frac{a+b+c}{3}\right)^3 \text{ với } a,b,c\ge 0.$$

---

## B. VÍ DỤ MINH HỌA

**Ví dụ 1:** Cho hàm số $f(x)$ có $f'(x)=x^{2222}+1$ với mọi $x\in\mathbb{R}$. Giá trị nhỏ nhất của hàm số $f(x)$ trên đoạn $[-1;1]$ bằng

A. $f(-1)$.

B. $f(1)$.

C. $1$.

D. $f(0)$.

*Lời giải:* Chọn A

Ta có: $f'(x)=x^{2222}+1>0\forall x\in\mathbb{R}$, nên $f(x)$ đồng biến trên $\mathbb{R}$. Vậy $\min_{[-1;1]}f(x)=f(-1)$.

**Ví dụ 2.** Cho hàm số $y=\sqrt{4+x}+\sqrt{4-x}$. Khẳng định nào sau đây là đúng?

- (A) Giá trị lớn nhất của hàm số bằng $4$.
- (B) Giá trị nhỏ nhất của hàm số bằng $4$.
- (C) Hàm số đạt giá trị lớn nhất tại $x=4$.
- (D) Hàm số đạt giá trị nhỏ nhất tại $x=0$.

*Giải – Chọn A*

Hàm số $y=\sqrt{4+x}+\sqrt{4-x}$ có tập xác định: $D=[-4;4]$.

Ta có: $y'=\frac{1}{2\sqrt{4+x}}-\frac{1}{2\sqrt{4-x}}, \forall x \in (-4;4)$ nên $y'=0 \Leftrightarrow x=0$.

Hàm số đã cho liên tục trên đoạn $[-4;4]$, có $y'=0$ tại $x=0$ nên:

$\max y = \max \{y(-4), y(0), y(4)\} = \max \{2\sqrt{2}; 4\} = 4$.

$\min y = \min \{y(-4), y(-0), y(4)\} = \min \{2\sqrt{2}; 4\} = 2\sqrt{2}$.

***

**Ví dụ 3.** Tìm giá trị lớn nhất của hàm số $y=x+\frac{1024}{x}$ trên $(-\infty;0)$?

*Đáp số:* $-64$.

*Giải – Chọn $-64$

Hàm số $f(x)=x+\frac{1024}{x}$ xác định trên $(-\infty;0)$, có $f'(x)=1-\frac{1024}{x^2}=\frac{x^2-1024}{x^2}=\frac{(x-32)(x+32)}{x^2}$.

Từ đó $f'(x)=0 \Leftrightarrow \begin{cases} x=32 \notin (-\infty;0) \\ x=-32 \in (-\infty;0) \end{cases}$. Ta có bảng biến thiên của hàm số $f(x)$ như sau:

| $x$ | $-\infty$ & $-32$ & $0$ |
|---|---|---|---|
| $y'$ | | $+$ | $0$ | $-$ | $|$ |
| $y$ | | | $\cdot$ | $-64$ | $\cdot$ | $\rightarrow$ |

Từ bảng biến thiên trên, ta thấy $\max_{(--\infty;0)} y = -64$.

***

**Ví dụ 4.** Tìm giá trị lớn nhất của hàm số $y=\frac{1}{\sqrt{-x^2+x+2}}$ trên đoạn $[0;1]$.

- (A) $\frac{1}{3}$
- (B) $\frac{2}{3}$
- (C) $\frac{\sqrt{2}}{2}$
- (D) $\frac{3}{2}$

*Giải – Chọn C*

Hàm số đã cho liên tục trên đoạn $[0;1]$.

Ta có $y'=\frac{-\left(\sqrt{-x^2+x+2}\right)'}{-x^2+x+2}=\frac{2x-1}{2\sqrt{-x^2+x+2}\left(-x^2+x+2\right)} \Rightarrow y'=0 \Leftrightarrow x=\frac{1}{2}$.

Vì hàm số đã cho liên tục trên đoạn $[0; 1]$ và ta có
$$\begin{aligned}
&y(0) = \frac{1}{\sqrt{2}} \\
&y\left(\frac{1}{2}\right) = \frac{2}{3} \\
&y(1) = \frac{\sqrt{2}}{2}
\end{aligned}$$
nên suy ra $\max_{[0;1]} y = \frac{1}{\sqrt{2}}$.

**Ví dụ 5.** Giá trị nhỏ nhất của hàm số $y = x^3 + \frac{3}{x}$ trên khoảng $(0; 1000)$ là

A. $1$.

B. $3$.

C. $4$.

D. $2$.

*Giải – Chọn C*

Áp dụng bất đẳng thức AM-GM, ta có:
$$y = x^3 + \frac{3}{x} = x^3 + \frac{1}{x} + \frac{1}{x} + \frac{1}{x} \ge 4\sqrt[4]{x^3 \cdot \frac{1}{x} \cdot \frac{1}{x} \cdot \frac{1}{x}} = 4 \quad \forall x > 0.$$
Dấu bằng xảy ra khi và chỉ khi: $x^3 = \frac{1}{x} \Leftrightarrow x = 1$ (do $x > 0$). Vậy $\min_{x \in (0; 1000)} y = 4$.

**Ví dụ 6.** Một miếng bìa hình tam giác đều $ABC$ có cạnh bằng $16$. Học sinh cắt một hình chữ nhật $MNPQ$ từ miếng bìa trên làm biển trông xe cho lớp học buổi ngoại khóa (với $M, N$ thuộc cạnh $BC$ và $P, Q$ lần lượt thuộc cạnh $AC$ và $AB$). Gọi $S$ là giá trị lớn nhất của diện tích hình chữ nhật $MNPQ$. Giá trị $S^2$ bằng

Đáp số: .......................................



![Hình minh họa tam giác ABC và hình chữ nhật MNPQ](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd15_p0222_fig_1.png)



*Giải – Chọn 3072*

Gọi $H$ là trung điểm của $BC$. Kẻ $AH$ cắt $PQ$ tại $K$. Đặt $KP = x$.
Ta có $PQ = 2x$ ($0 < x < 8$).



![Hình minh họa chi tiết tính toán diện tích MNPQ](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd15_p0222_fig_2.png)



Có $PNHA$ nên $\frac{PN}{AH} = \frac{CN}{CH} \Rightarrow \frac{PN}{\sqrt{3}} = \frac{8 - x}{8} \Rightarrow PN = \sqrt{3}(8 - x)$.

Do đó
$$S_{MNPQ} = PQ \cdot PN = 2x \cdot \sqrt{3}(8 - x) = 2\sqrt{3}x(8 - x) \le 2\sqrt{3}\left(\frac{x + 8 - x}{2}\right)^2$$

(áp dụng $ab \le \left(\frac{a + b}{2}\right)^2 \forall a, b \in \mathbb{R}$). Vậy $S^2 = \left(32\sqrt{3}\right)^2 = 3072$.

**Ví dụ 7.** Một hòn đảo ở vị trí $C$ cách bờ biển $d$ một khoảng $BC = 4\text{ km}$. Trên bờ biển $d$ người ta xây một nhà máy điện ở vị trí $A$. Để kéo đường dây điện ra ngoài đảo, người ta đặt một trụ điện ở vị trí $S$ trên bờ biển (như hình vẽ). Biết rằng khoảng cách từ $B$ đến $A$

là $16\text{ km}$, chi phí để lắp đặt mỗi km dây điện dưới nước là $20$ triệu đồng/km và lắp đặt ở đất liền là $12$ triệu đồng/km. Hỏi trụ điện cách nhà máy điện một khoảng bao nhiêu km để chi phí lắp đặt thấp nhất?



![Sơ đồ bài toán đường dây điện](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd15_p0223_fig_1.png)



**Đáp số:** ......................................

### ➬ Giải – Chọn 13

Đặt $BS = x (\text{km})$, ta có $0 \le x \le 16$. Ta có $SA = 16 - x$ và $SC = \sqrt{16 + x^2}$.

Chi phí lắp đặt được tính bởi công thức: $C = 20\sqrt{16 + x^2} + 12(16 - x)$.

Xét hàm số $f(x) = 20\sqrt{16 + x^2} + 12(16 - x)$.

Ta có $f'(x) = 20 \cdot \frac{x}{\sqrt{16 + x^2}} - 12 \Rightarrow f'(x) = 0 \Leftrightarrow \frac{x}{\sqrt{16 + x^2}} = \frac{12}{20} \Leftrightarrow x = 3$.

Hàm số $f(x)$ liên tục trên $[0; 16]$ nên

$\min_{x \in [0; 6]} f(x) = \min \{f(0), f(3), f(16)\} = \min \{272; 257; 80\sqrt{17}\} = 257$.

Dấu bằng xảy ra khi và chỉ khi $x = 3$. Khi đó $SA = 16 - x = 13$.

**Ví dụ 8.** Hàm số $y = f(x)$ có đạo hàm $f'(x) = (3 - x)(x + 3)$ với mọi $x \in \mathbb{R}$. Có bao nhiêu giá trị nguyên âm của tham số $m$ để hàm số $g(x) = f(-x + m)$ có giá trị nhỏ nhất trên khoảng $(0; +\infty)$?

A. $1$.

B. $2$.

C. $3$.

D. $4$.

### ➬ Giải – Chọn B

Từ đề bài, ta có bảng biến thiên của $f(x)$ như sau:



$$\begin{array}{|c|ccccccc|}
\hline
x & -\infty & & -3 & & 3 & & +\infty \\
\hline
f'(x) & & - & 0 & + & 0 & - & \\
\hline
f(x) & & \searrow & & \nearrow & & \searrow & \\
\hline
\end{array}$$



Xét $g(x) = f(-x + m) \Rightarrow g'(x) = -f'(-x + m)$. Khi đó

$$g'(x)=0 \Leftrightarrow \left[\begin{array}{l} -x+m=-3 \\ -x+m=3 \end{array}\right. \Leftrightarrow \left[\begin{array}{l} x=m-3 \\ x=m+3 \end{array}\right.$$

Ta có bảng biến thiên của $g(x)$ như sau:

| $x$ | $-\infty$ | $m-3$ | $m+3$ | $+\infty$ |
|---|---|---|---|---|
| $g'(x)$ | | $+$ | $0$ | $-$ | $0$ | $+$ |
| $g(x)$ | $-\infty$ | $\nearrow$ | $g(m-3)$ | $\searrow$ | $g(m+3)$ | $\nearrow$ $+\infty$ |

Vì $m \in \mathbb{Z}^- \Rightarrow m-3 < 0$, do đó để hàm số $g(x)$ đạt giá trị nhỏ nhất trên khoảng $(0;+\infty)$ thì $m+3 > 0 \Leftrightarrow m > -3$. Vậy có $2$ giá trị nguyên âm của $m$ thoả mãn bài toán.

**Ví dụ 9.** Tìm tập hợp tất cả các giá trị của tham số thực $m$ để hàm số $y = \ln(x^2+1) - mx + 1$ đồng biến trên khoảng $(%-\infty;+\infty)$.

**A.** $(-\infty;-1]$.
**B.** $(-\infty;-1)$.
**C.** $[-1;1]$.
**D.** $(-1;1)$.

*Giải - Chọn B*

Xét $y' = \frac{2x}{x^2+1} - m$, ta cần $y' \ge 0 \forall x \in \mathbb{R} \Leftrightarrow \frac{2x}{x^2+1} - m \ge 0 \forall x \in \mathbb{R} \Leftrightarrow \min_{\mathbb{R}}\left(\frac{2x}{x^2+1}-m\right) \ge 0$

Ta có $\frac{2x}{x^2+1} + 1 = \frac{x^2+2x+1}{x^2+1} = \frac{(x+1)^2}{x^2+1} \ge 0 \forall x \in \mathbb{R}$ nên

$$\min_{\mathbb{R}}\left(\frac{2x}{x^2+1}-m\right) = -1 - m \ge 0 \Leftrightarrow m \le -1.$$

**Ví dụ 10.** Cho hàm số $f(x) = (a+3)x^4 - 2ax^2 + 1$ với $a$ là tham số thực. Biết $\max_{[0;3]} f(x) = f(2)$ thì $\min_{[0;3]} f(x)$ bằng

**A.** $-8$.
**B.** $-9$.
**C.** $4$.
**D.** $1$.

*Giải - Chọn A*

Ta có $\max_{[0;3]} f(x) = f(2) \Rightarrow x=2$ là 1 điểm cực trị của hàm số $y = f(x)$ nên $f'(2) = 0$

Xét $f'(x) = 4(a+3)x^3 - 4ax$, ta có $f'(2) = 0 \Leftrightarrow 8(a+3) - 2a = 0 \Leftrightarrow a = -4$

Khi đó $f(x) = -x^4 + 8x^2 + 1$ (thỏa mãn $\max_{[0;3]} f(x) = f(2)$) nên dễ dàng tìm được $\min_{[0;3]} f(x) = -8$.