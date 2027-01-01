# CHUYÊN ĐỀ 14: CỰC TRỊ CỦA HÀM SỐ

> **Mã bài học:** `LEMP_CD14` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 209 - 214

---

### 1. Tìm $m$ để hàm số đạt cực trị tại $x = x_0$

- Cho hàm số $f(x)$ có chứa tham số $m$, tìm $m$ để hàm số đạt cực trị tại điểm $x = x_0$
- Phương pháp giải: Tìm $m$ để hàm số $f'(x)$ đổi dấu khi $x$ đi qua $x_0$
- Đặc biệt: Xét hàm số bậc ba $f(x) = ax^3 + bx^2 + cx + d$ ($a \neq 0$).

- $x = x_0$ là điểm cực tiểu của hàm số $f(x)$ khi và chỉ khi $\begin{cases} f'(x_0) = 0 \\ f''(x_0) > 0 \end{cases}$

- $x = x_0$ là điểm cực đại của hàm số $f(x)$ khi và chỉ khi $\begin{cases} f'(x_0) = 0 \\ f''(x_0) < 0 \end{cases}$

- 💡 Lưu ý: Nếu $\begin{cases} f'(x_0) = 0 \\ f''(x_0) = 0 \end{cases}$ thì $x = x_0$ không phải là điểm cực trị của hàm số bậc ba $y = f(x)$. Điều kiện cần và đủ này chỉ áp dụng cho hàm số bậc ba.

- 📝 **Ví dụ:** Tìm $m$ để hàm số $f(x) = \frac{1}{3}x^3 - (m-1)x^2 - (2m-1)x + 99$ đạt cực tiểu tại $x = 99$.

🎯 **Giải**

Xét $f'(x) = x^2 - 2(m-1)x - (2m-1)$; $f''(x) = 2x - 2(m-1)$.

Hàm số $f(x)$ là hàm số bậc ba, nên đạt cực tiểu tại $x = 99$ khi và chỉ khi $\begin{cases} f'(99) = 0 \\ f''(99) > 0 \end{cases}$

$\Leftrightarrow \begin{cases} 99^2 - 2(m-1).99 - 2m + 1 = 0 \\ 99 - m + 1 > 0 \end{cases}$

$\Leftrightarrow \begin{cases} m = 50 \\ 100 - m > 0 \end{cases}$

$\Leftrightarrow m = 50$.

### 2. Đếm số điểm cực trị của hàm số

- Đếm số điểm cực trị của hàm số $y = f(x)$ khi biết thông tin về $f'(x)$
- Phương pháp giải: Đếm số lần $f'(x)$ đổi dấu
- 💡 Lưu ý: Nếu đề bài yêu cầu tìm $m$ để hàm số $f(x)$ có $a$ điểm cực trị, ta cần tìm $m$ để hàm số $f'(x)$ có $a$ lần đổi dấu.

**Ví dụ:** Cho hàm số $f(x)$ thỏa mãn $f'(x)=(x-1)(x^3-1)(x^2+4x+3)$. Hỏi hàm số $f(x)$ có bao nhiêu điểm cực trị?
A. $1$.
B. $2$.
C. $0$.
D. $3$.

*Lời giải:*
Ta có: $f'(x)=(x-1)(x-1)(x^2+x+1)(x+1)(x+3)=(x-1)^2(x^2+x+1)(x+1)(x+3)$.
Từ đó hàm số $f'(x)$ đổi dấu đúng $2$ lần qua các điểm $x=-1$ và $x=-3$, nên hàm số $f(x)$ có đúng $2$ điểm cực trị.

### 3. TỌA ĐỘ CÁC ĐIỂM CỰC TRỊ

- Dạng toán này thường đề cho hàm số bậc ba hoặc hàm số trùng phương có các điểm cực trị phụ thuộc vào tham số $m$, yêu cầu bài toán tìm $m$ để tọa độ các điểm cực trị thỏa mãn một điều kiện nào đó.
- **Bổ đề:** Trong mặt phẳng $Oxy$, cho $\Delta ABC$ có $\begin{cases} \overrightarrow{AB} = (x_1; y_1) \\ \overrightarrow{AC} = (x_2; y_2) \end{cases}$.
Khi đó: $S_{OAB} = \frac{1}{2}|x_1y_2 - x_2y_1|$.

**Ví dụ:** Tìm tất cả các giá trị thực của tham số $m$ để đồ thị hàm số $y=x^3-3mx^2+3m^2$ có hai điểm cực trị là $A, B$ và $\Delta OAB$ có diện tích bằng $24$.

*Lời giải:*
Xét $y'=3x^2-6mx=3x(x-2m)$. Ta có: $y'=0 \Leftrightarrow \begin{cases} x=0 \\ x=2m \end{cases}$.

Hàm số đã cho có $2$ điểm cực trị khi và chỉ khi $y'=0$ có $2$ nghiệm phân biệt, khi đó $m \neq 0$.
Tọa độ các điểm cực trị: $A(0; 3m^2)$ và $B(2m; 3m^2 - 4m^3)$.

- **Áp dụng bổ đề:** Ta có: $\begin{cases} \overrightarrow{OA} = (0; 3m^2) \\ \overrightarrow{OB} = (2m; 3m^2 - 4m^3) \end{cases}$, nên $S_{OAB} = \frac{1}{2}|-6m^3| = 3|m^3|$.

Ta có: $S_{OAB} = 24 \Leftrightarrow 3|m^3| = 24 \Leftrightarrow |m|=2 \Leftrightarrow \begin{cases} m=2 \\ m=-2 \end{cases}$.

### 4. CỰC TRỊ HÀM BẬC BA SỬ DỤNG ĐỊNH LÝ VIET
- **Định lý Viet:**
Xét phương trình $ax^2+bx+c=0$ ($a \neq 0$) có $2$ nghiệm phân biệt $x_1, x_2$.
Khi đó $\begin{cases} x_1+x_2 = -\frac{b}{a} \\ x_1x_2 = \frac{c}{a} \end{cases}$.

**Ví dụ:** Cho hàm số $y = \frac{1}{3}x^3 - mx^2 - (4m+7)x + 2$, với $m$ là tham số. Tìm giá trị lớn nhất của biểu thức $T = (1 - x_1^2)(x_2^2 - 1)$ với $x_1, x_2$ là hai điểm cực trị của hàm số đã cho.

A. $10$.

B. $11$.

C. $12$.

D. $9$.

*Lời giải:*
Ta có $y' = x^2 - 2mx - 4m - 7 \Rightarrow \Delta' = m^2 + 4m + 7 > 0, \forall m \in \mathbb{R}$ nên phương trình $y' = 0$ luôn có hai nghiệm $x_1, x_2$. Áp dụng định lý Viet: $\begin{cases} x_1 + x_2 = 2m \\ x_1 x_2 = -4m - 7 \end{cases}$.

Xét $T = (1 - x_1^2)(x_2^2 - 1) = x_1^2 + x_2^2 - (x_1 x_2)^2 - 1 = (x_1 + x_2)^2 - (x_1 x_2 + 1)^2 = 4m^2 - (4m + 6)^2$

$= -12m^2 - 48m - 36 = -12(m + 2)^2 + 12 \le 12$.

Dấu bằng xảy ra khi và chỉ khi $m = -2$. Chọn C.

***

**Ví dụ 1.** Tính diện tích tam giác $OAB$ với $O$ là gốc toạ độ, $A, B$ là hai điểm cực trị của đồ thị hàm số $y = 2x^3 - 3x^2 - 12x$.

*Lời giải:*
Ta có $y' = 6x^2 - 6x - 12 = 6(x+1)(x-2)$. Xét $y' = 0 \Leftrightarrow \begin{cases} x = -1 \rightarrow y(-1) = 7 \\ x = 2 \rightarrow y(2) = -20 \end{cases}$. Khi đó đồ thị hàm số đã cho có 2 điểm cực trị $A(-1; 7)$ và $B(2; -20)$. Ta tính được diện tích tam giác $OAB$:
$S_{OAB} = \frac{1}{2} |-1 \cdot (-20) - 7 \cdot 2| = 3$.

***

**Ví dụ 2.** Cho hàm số $f(x)$ thoả mãn $f'(x) = (|x|-x+1)(x^2-4)(x^2-6)$ với mọi $x \in \mathbb{R}$. Số điểm cực trị của hàm số $f(x)$ là

A. $4$.

B. $1$.

C. $2$.

D. $3$.

*Lời giải – Chọn A*
Chú ý rằng $|x| \ge x \forall x \in \mathbb{R}$, do đó $|x| - x + 1 > 0 \forall x \in \mathbb{R}$.

Vậy $f'(x) = 0 \Leftrightarrow \begin{cases} x^2 - 4 = 0 \\ x^2 - 6 = 0 \end{cases} \Leftrightarrow \begin{cases} x = 2 \\ x = -2 \\ x = \sqrt{6} \\ x = -\sqrt{6} \end{cases}$. Hàm số $f(x)$ có đúng $4$ điểm cực trị.

**Ví dụ 3.** Cho hàm số $f(x) = x^2 + mx + 5$. Tìm $m$ để hàm số $f(x)$ đạt cực trị tại $x = 1$.

*Lời giải:*

Ta có: $f'(x) = 2x + m$. Điều kiện cần để $f(x)$ đạt cực trị tại $x = 1$ là
$$f'(1) = 0 \

Ta thay lại vào $(ii) \Leftrightarrow (m-1)^2+m-1=2m \Leftrightarrow m^2-3m=0 \Leftrightarrow \begin{bmatrix} m=0 \\ m=3 \end{bmatrix}$.

Kiểm tra điều kiện $(i)$ ta thấy cả $2$ nghiệm $m=0$ và $m=3$ thoả mãn. Chọn D.

**Ví dụ 7.** Cho hàm số $f(x)=\frac{1}{3}x^3-mx^2+(m^2-m+1)x-3$, với $m$ là tham số. Có bao nhiêu giá trị thực của tham số $m$ để hàm số có hai điểm cực trị $x_1, x_2$ thoả mãn $x_1^2+2mx_2=9$?

A. $0$.

B. $2$.

C. $1$.

D. $3$.

Chọn C

Ta có $f'(x)=x^2-2mx+m^2-m+1$. Hàm số có hai điểm cực trị $\Leftrightarrow \Delta'_{f(x)}>0 \Leftrightarrow m>1$.

Khi đó phương trình $f'(x)=0$ có $2$ nghiệm phân biệt $x_1, x_2$. Áp dụng định lý Viet, ta được

$\begin{cases} x_1+x_2=2m \\ x_1x_2=m^2-m+1 \end{cases}$.

Vì $x_1$ là nghiệm của phương trình $f'(x)=0$ nên

$x_1^2-2mx_1+m^2-m+1=0 \Leftrightarrow x_1^2=2mx_1-m^2+m-1$.

Theo yêu cầu bài toán, ta có:

$x_1^2+2mx_2=9 \Leftrightarrow 2mx_1-m^2+m-1+2mx_2=9 \Leftrightarrow 2m(x_1+x_2)-m^2+m-10=0$

$\Leftrightarrow 3m^2+m-10=0 \Leftrightarrow \begin{bmatrix} m=-2 \\ m=\dfrac{5}{3} \end{bmatrix}$.

So sánh điều kiện $m>1$, chỉ có $m=\dfrac{5}{3}$ thoả mãn bài toán.

**Ví dụ 8.** Cho hàm số $y=x^5-mx^4+(m^3-3m^2-4m+12)x^3+1$. Có bao nhiêu giá trị nguyên của tham số $m$ để hàm số đã cho đạt cực đại tại $x=0$?

A. $2$.

B. $3$.

C. $1$.

D. $4$.

*Giải* - Chọn A

Ta có

$y'=5x^4-4mx^3+3(m^3-3m^2-4m+12)x^2=x^2\big[5x^2-4mx+3(m^3-3m^2-4m+12)\big]$.

Đặt $g(x)=5x^2-4mx+3(m^3-3m^2-4m+12) \Rightarrow g'(x)=10x-4m$. Để hàm số đạt cực đại tại $x=0$ thì điều kiện cần và đủ là $g(0)=0$ và $g(x)$ đổi dấu từ dương sang âm khi $x$ đi qua điểm $x=0$, hay

$\begin{cases} g(0)=0 \\ g'(0)<0 \end{cases} \Leftrightarrow \begin{cases} m^3-3m^2-4m+12=0 \\ -4m<0 \end{cases} \Leftrightarrow \begin{cases} \begin{bmatrix} m=-2 \\ m=2 \\ m=3 \end{bmatrix} \\ m>0 \end{cases} \Leftrightarrow \begin{bmatrix} m=2 \\ m=3 \end{bmatrix}$.

Vậy có $2$ giá trị nguyên $m$ thoả mãn.

**Ví dụ 9.** Cho hàm số $f(x)$ có đạo hàm trên $\mathbb{R}$ và có bảng biến thiên như sau:



$$\begin{array}{|c|ccccc|}
\hline
x & -\infty & & 0 & & +\infty \\
\hline
f(x) & +\infty & \searrow & -3 & \nearrow & 0 \\
\hline
\end{array}$$



Hàm số $g(x)=\frac{f(x)}{x^3}$ có bao nhiêu điểm cực trị trên khoảng $(0;+\infty)$?

A. Vô số.

B. $1$.

C. $2$.

D. $0$.

*Lời giải:* **Chọn D**

Xét $g(x)=\frac{f(x)}{x^3}\Rightarrow g'(x)=\frac{f'(x).x^3-3x^2.f(x)}{x^6}=\frac{x.f'(x)-3f(x)}{x^4}$

Dựa vào BBT: $\forall x \in (0;+\infty) \Rightarrow \begin{cases} f(x)<0 \\ f'(x)>0 \end{cases}$

$\Rightarrow xf'(x)-3f(x)>0, \forall x \in (0;+\infty) \Rightarrow g'(x)>0, \forall x \in (0;+\infty)$

$\Rightarrow g(x)$ không có điểm cực trị trên $(0;+\infty)$.

**Ví dụ 10.** Cho $f(x)$ là hàm số đa thức bậc bốn, nhận $x=1$ và $x=2$ làm 2 điểm cực trị, đồng thời $\lim_{x \to 0}\left(1+\frac{f(x)}{x^2}\right)=2$. Giá trị của $f(2)$ bằng

*Lời giải:*

Vì tồn tại giới hạn hữu hạn của $\frac{f(x)}{x^2}$ nên $f(x)$ phải có dạng $x^2(ax^2+bx+c)$.

Theo bài ra $\lim_{x \to 0}\left(1+\frac{f(x)}{x^2}\right)=2 \Rightarrow 1+c=2 \Rightarrow c=1$.

Vì $f(x)$ nhận $x=1; x=2$ làm cực trị nên $f'(1)=f'(2)=0$.

Từ đó ta tìm được $a=-\frac{1}{4}; b=-1$ nên $f(2)=0$