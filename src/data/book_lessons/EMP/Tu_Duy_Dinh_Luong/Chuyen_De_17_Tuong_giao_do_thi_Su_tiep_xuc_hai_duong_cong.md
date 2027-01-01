# CHUYÊN ĐỀ 17: TƯƠNG GIAO ĐỒ THỊ - SỰ TIẾP XÚC HAI ĐƯỜNG CONG

> **Mã bài học:** `LEMP_CD17` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 242 - 249

---

### 1. TƯƠNG GIAO HAI ĐỒ THỊ HÀM SỐ

Xét $(C)$ và $(C')$ là đồ thị của các hàm số $y = f(x)$ và $y = g(x)$. Hoành độ giao điểm của $(C)$ và $(C')$ (nếu có) là nghiệm của phương trình $f(x) = g(x)$.

**Lưu ý:**
- Phương trình $f(x) = g(x)$ gọi là phương trình hoành độ giao điểm của $(C)$ và $(C')$.
- Nếu phương trình $f(x) = g(x)$ vô nghiệm thì đồ thị không có điểm chung.
- Số nghiệm của phương trình $f(x) = g(x)$ là số giao điểm của đồ thị $(C)$ và $(C')$.

> **Ví dụ minh họa:** Tìm số giao điểm của đồ thị hàm số $y = x^2$ và $y = x^3$.

*Lời giải:*

Phương trình hoành độ giao điểm: 
$$x^2 = x^3 \Leftrightarrow x^2(1 - x) = 0 \Leftrightarrow \left[ \begin{aligned} x &= 0 \\ x &= 1 \end{aligned} \right.$$ 

Vậy hai đồ thị trên cắt nhau tại đúng $2$ điểm.

### 2. BIỆN LUẬN SỐ NGHIỆM CỦA PHƯƠNG TRÌNH CÓ THAM SỐ

Xét phương trình $f(x; m) = 0$. Tìm $m$ để phương trình có đúng $\alpha$ nghiệm.

**Phương pháp giải:**

- **Bước 1.** Cô lập $m$, phương trình tương đương $g(x) = m$.
- **Bước 2.** Lập bảng biến thiên của hàm số $y = g(x)$, từ đó biện luận số nghiệm của phương trình là số giao điểm của đồ thị hàm số $y = g(x)$ và đường thẳng $y = m$.

> **Ví dụ minh họa:** Tìm tất cả các giá trị nguyên của tham số $m$ để phương trình $x^4 - 4x^3 + 8x + m = 0$ có đúng $4$ nghiệm phân biệt?

**A.** $8$.

**B.** $7$.

**C.** $9$.

**D.** $10$.

*Lời giải – Chọn A*

Xét phương trình $x^4 - 4x^3 + 8x + m = 0 \Leftrightarrow x^4 - 4x^3 + 8x = -m$. Để thoả mãn yêu cầu bài toán thì đường thẳng $y = -m$ phải cắt đồ thị $y = x^4 - 4x^3 + 8x$ tại $4$ điểm phân biệt $(i)$.

Xét $g(x) = x^4 - 4x^3 + 8x$ có $g'(x) = 4x^3 - 12x^2 + 8 \Rightarrow g'(x) = 0 \Leftrightarrow \left[ \begin{aligned} x &= 1 - \sqrt{3} \\ x &= 1 + \sqrt{3} \\ x &= 1 \end{aligned} \right.$

Ta có bảng biến thiên:

| $x$ | $-\infty$ | $1 - \sqrt{3}$ | $0$ | $1 + \sqrt{3}$ | $+\infty$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---:
| $g'(x)$ | | $-$ | $0$ | $+$ | $0$ | $-$ | $0$ | $+$ |
| $g(x)$ | $+\infty$ | $\searrow$ | $-4$ | $\nearrow$ | $5$ | $\searrow$ | $-4$ | $\nearrow$ $+\infty$ |

Từ đó, $(i) \Leftrightarrow -4 < -m < 5 \Leftrightarrow -5 < m < 4$. Vì $m \in \mathbb{Z}$ nên $m \in \{-4; -3; ...; 3\}$. Vậy có $8$ giá trị nguyên $m$ thoả mãn.

### 3. ĐỊNH LÝ VIET BẬC HAI

Xét phương trình $ax^2 + bx + c = 0 \ (a \neq 0)$ có $\Delta = b^2 - 4ac$.
- Nếu $\Delta > 0$ thì phương trình có $2$ nghiệm $x_1, x_2$ thỏa mãn $\left\{ \begin{aligned} x_1 + x_2 &= -\frac{b}{a} \\ x_1 x_2 &= \frac{c}{a} \end{aligned} \right.$
- Nếu $\Delta = 0$ thì phương trình có nghiệm kép $x_0 = -\frac{b}{2a}$.
- Nếu $\Delta < 0$ thì phương trình vô nghiệm.

> **Ví dụ minh họa:** Biết đường thẳng $y = 2x + 1$ cắt đồ thị hàm số $y = \frac{-x+2}{x+1}$ tại hai điểm phân biệt có hoành độ là $x_1$ và $x_2$. Giá trị của $x_1 x_2$ bằng

**A.** $-\frac{1}{2}$.

**B.** $\frac{1}{2}$.

**C.** $1$.

**D.** $-1$.

*Lời giải – Chọn A*

Phương trình hoành độ giao điểm:
$$2x + 1 = \frac{-x+2}{x+1} \Leftrightarrow (2x+1)(x+1) = -x + 2 \Leftrightarrow 2x^2 + 4x - 1 = 0 \Rightarrow x_1 x_2 = -\frac{1}{2}$$

### 4. ĐỊNH LÝ VIET BẬC BA

Cho phương trình bậc ba $ax^3 + bx^2 + cx + d = 0, \ (a \neq 0)$, có các nghiệm là $x_1, x_2, x_3$ (kể cả nghiệm bội)...

Xét phương trình $ax^2 + bx + c = 0 \, (a \neq 0)$ có $\Delta = b^2 - 4ac$.

* Nếu $\Delta > 0$ thì phương trình có 2 nghiệm $x_1, x_2$ thỏa mãn $\begin{cases} x_1 + x_2 = -\dfrac{b}{a} \\ x_1x_2 = \dfrac{c}{a} \end{cases}$.
* Nếu $\Delta = 0$ thì phương trình có nghiệm kép $x_0 = -\dfrac{b}{2a}$.
* Nếu $\Delta < 0$ thì phương trình vô nghiệm.

**Ví dụ minh họa.** Biết đường thẳng $y = 2x + 1$ cắt đồ thị hàm số $y = \dfrac{-x+2}{x+1}$ tại hai điểm phân biệt có hoành độ là $x_1$ và $x_2$. Giá trị của $x_1x_2$ bằng

(A) $-\dfrac{1}{2}$.

(B) $\dfrac{1}{2}$.

(C) $1$.

(D) $-1$.

*Lời giải:* **Chọn A**

Phương trình hoành độ giao điểm:
$$2x + 1 = \dfrac{-x+2}{x+1} \Leftrightarrow (2x+1)(x+1) = -x+2 \Leftrightarrow 2x^2 + 4x - 1 = 0 \implies x_1x_2 = -\dfrac{1}{2}$$.

**4. ĐỊNH LÝ VIET BẬC BA**

Cho phương trình bậc ba $ax^3 + bx^2 + cx + d = 0, (a \neq 0)$, có các nghiệm là $x_1, x_2, x_3$ (kể cả các nghiệm bội). Khi đó:
$$\begin{cases} x_1 + x_2 + x_3 = -\dfrac{b}{a} \\ x_1x_2 + x_2x_3 + x_3x_1 = \dfrac{c}{a} \\ x_1x_2x_3 = -\dfrac{d}{a} \end{cases}$$

* **Lưu ý:** Xét hàm số $f(x) = ax^3 + bx^2 + cx + d \, (a \neq 0)$ có 2 điểm cực trị, gọi giá trị cực đại và giá trị cực tiểu lần lượt là $y_{CD}$ và $y_{CT}$. Khi đó:
* Phương trình $f(x) = m$ có 3 nghiệm phân biệt khi và chỉ khi $y_{CT} < m < y_{CD}$.
* Phương trình $f(x) = m$ có đúng 2 nghiệm khi và chỉ khi $\left[ \begin{array}{l} m = y_{CD} \\ m = y_{CT} \end{array} \right.$.
* Phương trình $f(x) = m$ có nghiệm duy nhất khi và chỉ khi $\left[ \begin{array}{l} m > y_{CD} \\ m < y_{CT} \end{array} \right.$.

**Ví dụ minh họa.** Gọi $x_1, x_2, x_3$ là hoành độ giao điểm của đồ thị hàm số $f(x) = x^3 + 3x^2 - 3x - 2$ và đường thẳng $y = x + 10$. Tính $f(x_1) + f(x_2) + f(x_3)$

*Lời giải:*
Ta có: $x^3 + 3x^2 - 3x - 2 = x + 10 \Leftrightarrow x^3 + 3x^2 - 4x - 12 = 0$.
Phương trình này có 3 nghiệm phân biệt, theo định lý Viet:
$$x_1 + x_2 + x_3 = -\dfrac{b}{a} = -3$$
Ta có: $\begin{cases} y_1 = f(x_1) = x_1 + 10 \\ y_2 = f(x_2) = x_2 + 10 \\ y_3 = f(x_3) = x_3 + 10 \end{cases}$ nên $f(x_1) + f(x_2) + f(x_3) = x_1 + x_2 + x_3 + 30 = 27$.

**5. TIẾP TUYẾN CỦA ĐỒ THỊ HÀM SỐ**

Cho hàm số $y = f(x)$ có đạo hàm tại $x_0$. Phương trình tiếp tuyến của đồ thị hàm số $y = f(x)$ tại điểm có hoành độ $x_0$ là $y = f'(x_0)(x - x_0) + f(x_0)$.

* **Lưu ý:**
* Hệ số góc của tiếp tuyến là đạo hàm tại hoành độ tiếp điểm.
* Xét đường thẳng $d: y = ax + b$ và $d': y = a'x + b'$, hệ số góc của hai đường thẳng này lần lượt là $a$ và $a'$. Khi đó:
* $d \parallel d' \Leftrightarrow \begin{cases} a = a' \\ b \neq b' \end{cases}$
* $d \perp d' \Leftrightarrow aa' = -1$.

$$\begin{cases} x_1 + x_2 + x_3 = -\frac{b}{a} \\ x_1x_2 + x_2x_3 + x_3x_1 = \frac{c}{a} \\ x_1x_2x_3 = -\frac{d}{a} \end{cases}$$

các nghiệm bội). Khi đó: 

* **Lưu ý:** Xét hàm số $f(x) = ax^3 + bx^2 + cx + d \ (a \neq 0)$ có 2 điểm cực trị, gọi giá trị cực đại và giá trị cực tiểu lần lượt là $y_{CT}$ và $y_{C\text{T}}$. Khi đó:
* Phương trình $f(x) = m$ có 3 nghiệm phân biệt khi và chỉ khi $y_{C\text{T}} < m < y_{C\text{D}}$.
* Phương trình $f(x) = m$ có đúng 2 nghiệm khi và chỉ khi $\left[ \begin{aligned} m &= y_{C\text{D}} \\ m &= y_{C\text{T}} \end{aligned} \right.$.
* Phương trình $f(x) = m$ có nghiệm duy nhất khi và chỉ khi $\left[ \begin{aligned} m &> y_{C\text{D}} \\ m &< y_{C\text{T}} \end{aligned} \right.$.

* **Ví dụ minh họa.** Gọi $x_1, x_2, x_3$ là hoành độ giao điểm của đồ thị hàm số $f(x) = x^3 + 3x^2 - 3x - 2$ và đường thẳng $y = x + 10$. Tính $f(x_1) + f(x_2) + f(x_3)$

* **Giải:**

Ta có: $x^3 + 3x^2 - 3x - 2 = x + 10 \Leftrightarrow x^3 + 3x^2 - 4x - 12 = 0$.

Phương trình này có 3 nghiệm phân biệt, theo định lý Viet:
$$x_1 + x_2 + x_3 = -\frac{b}{a} = -3$$

Ta có: 
$$\begin{cases} y_1 = f(x_1) = x_1 + 10 \\ y_2 = f(x_2) = x_2 + 10 \\ y_3 = f(x_3) = x_3 + 10 \end{cases}$$ 

nên $f(x_1) + f(x_2) + f(x_3) = x_1 + x_2 + x_3 + 30 = 27$.

## 5. TIẾP TUYẾN CỦA ĐỒ THỊ HÀM SỐ

Cho hàm số $y = f(x)$ có đạo hàm tại $x_0$. Phương trình tiếp tuyến của đồ thị hàm số $y = f(x)$ tại điểm có hoành độ $x_0$ là $y = f'(x_0)(x - x_0) + f(x_0)$.

* **Lưu ý:**
* Hệ số góc của tiếp tuyến là đạo hàm tại hoành độ tiếp điểm.
* Xét đường thẳng $d: y = ax + b$ và $d': y = a'x + b'$, hệ số góc của hai đường thẳng này lần lượt là $a$ và $a'$. Khi đó:
* $d \parallel d' \Leftrightarrow \begin{cases} a = a' \\ b \neq b' \end{cases}$
* $d \perp d' \Leftrightarrow aa' = -1$.

**6. SỰ TIẾP XÚC CỦA HAI ĐƯỜNG CONG**

Đồ thị của hai hàm số $y = f(x)$ và $y = g(x)$ tiếp xúc với nhau khi và chỉ khi hệ
$$\left\{\begin{aligned}f(x) &= g(x)\\f'(x) &= g'(x)\end{aligned}\right.$$ có nghiệm.



![Minh họa sự tiếp xúc của hai đường cong](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd17_p0245_fig_1.png)



* **Lưu ý:** Nghiệm của hệ chính là hoành độ tiếp điểm. Nếu có $n$ nghiệm thì hai đồ thị tiếp xúc với nhau tại $n$ điểm.

**Ví dụ minh họa:** Cho hàm số $f(x) = (x+1)^2$ và hàm số $g(x) = -2x^2 + m$. Tìm $m$ để đồ thị hàm số $y = f(x)$ tiếp xúc với đồ thị hàm số $y = g(x)$.

*Lời giải:*
Đồ thị hàm số $y = f(x)$ tiếp xúc với đồ thị hàm số $y = g(x)$ khi và chỉ khi hệ sau có nghiệm:
$$\left\{\begin{aligned}f(x) &= g(x)\\f'(x) &= g'(x)\end{aligned}\right.\Leftrightarrow\left\{\begin{aligned}(x+1)^2 &= -2x^2 + m\\2(x+1) &= -4x\end{aligned}\right.\Leftrightarrow\left\{\begin{aligned}(x+1)^2 + 2x^2 &= m\\x &= -\frac{1}{3}\end{aligned}\right.\Leftrightarrow\left\{\begin{aligned}m &= \frac{2}{3}\\x &= -\frac{1}{3}\end{aligned}\right.$$

Vậy khi $m = \frac{2}{3}$ thì hai đồ thị tiếp xúc với nhau tại điểm $x = -\frac{1}{3}$.

**Ví dụ 1.** Cho hàm số $y = f(x)$ có bảng biến thiên như hình vẽ



$$\begin{array}{|c|ccccccccc|}
\hline
x & -\infty & & 0 & & 1 & & 2 & & +\infty \\
\hline
y' & & - & \| & + & 0 & - & \| & + & \\
\hline
y & 2 & \searrow & & \nearrow & 5 & \searrow & \| & & +\infty \\
& & & 1 & & & -\infty & -2 & \nearrow & \\
\hline
\end{array}$$



Số nghiệm của phương trình $|f(x)| = 2$ là

A. $3$.

B. $4$.

C. $5$.

D. $6$.

*Lời giải - Chọn B*

Phương trình tương đương với:
$$\left[ \begin{aligned} &f(x)=2 \\ &f(x)=-2 \end{aligned} \right.$$
Từ bảng biến thiên, ta thấy phương trình $f(x)=2$ có đúng 3 nghiệm, phương trình $f(x)=-2$ có nghiệm duy nhất ($x_0 \in (1; 2)$) nên phương trình $|f(x)| = 2$ có $4$ nghiệm.

**Ví dụ 2.** Cho hàm số bậc ba $y = f(x)$ có bảng biến thiên như hình vẽ



$$\begin{array}{|c|ccccccc|}
\hline
x & -\infty & & 0 & & 2 & & +\infty \\
\hline
f'(x) & & + & 0 & - & 0 & + & \\
\hline
f(x) & -\infty & \nearrow & 1 & \searrow & -3 & \nearrow & +\infty \\
\hline
\end{array}$$



Số nghiệm của phương trình $f^2(x) = 4|f(x)|$ là

A. $5$.

B. $7$.

C. $9$.

D. $3$.

*Lời giải - Chọn A*

Phương trình tương đương:
$$f^2(x) = 4|f(x)| \Leftrightarrow (|f(x)|)^2 = 4|f(x)| \Leftrightarrow |f(x)|(|f(x)|-4) = 0$$
$$\Leftrightarrow \left[ \begin{aligned} &f(x)=0 \\ &|f(x)|=4 \end{aligned} \right. \Leftrightarrow \left[ \begin{aligned} &f(x)=0 \\ &f(x)=-4 \\ &f(x)=4 \end{aligned} \right.$$
Xét sự tương giao của đồ thị hàm số $y=f(x)$ với các đường $y=0; y=4; y=-4$ ta thấy phương trình đã cho có tất cả $5$ nghiệm.

Phương trình tương đương:
$$f^2(x)=4|f(x)| \Leftrightarrow |f(x)|^2=4|f(x)| \Leftrightarrow |f(x)|(|f(x)|-4)=0$$
$$\Leftrightarrow \begin{cases} f(x)=0 \\ |f(x)|=4 \end{cases} \Leftrightarrow \begin{bmatrix} f(x)=0 \\ f(x)=-4 \\ f(x)=4 \end{bmatrix}$$

Xét sự tương giao của đồ thị hàm số $y=f(x)$ với các đường $y=0; y=4; y=-4$ ta thấy phương trình đã cho có tất cả 5 nghiệm.

**Ví dụ 3:** Cho hàm số $y=f(x)$ có đồ thị là đường cong như hình vẽ. Số nghiệm của phương trình $\frac{f(x)}{\ln x}=0$ là



![Đồ thị hàm số Ví dụ 3](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd17_p0247_fig_1.png)



A. 1.

B. 2.

C. 3.

D. 4.

*Lời giải:*

Ta xét ĐKXĐ: $\begin{cases} \ln x \neq 0 \\ x > 0 \end{cases} \Leftrightarrow \begin{cases} x \neq 1 \\ x > 0 \end{cases}$. PT bài toán $\Leftrightarrow f(x)=0 \Leftrightarrow \begin{bmatrix} x = -2 (l) \\ x = -1 (l) \\ x = 1 (l) \\ x = 2 (tm) \end{bmatrix}$

Vậy PT đã cho có nghiệm duy nhất $x=2$.

**Ví dụ 4:** Cho hàm số $y=f(x)$ có đồ thị như hình bên. Số nghiệm thực của phương trình $\frac{3-f(x)}{1+f(x)}=5$ là



![Đồ thị hàm số Ví dụ 4](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd17_p0247_fig_2.png)



A. 3.

B. 5.

C. 2.

D. 4.

**Ví dụ 5.** Có bao nhiêu số nguyên $m \in [-10;10]$ để đồ thị hàm số $(C)$ $y = x^3 - 3x^2 + 2$ cắt đường thẳng $d: y = mx - m$ tại $3$ điểm phân biệt?

A. $13$.

B. $12$.

C. $7$.

D. $8$.

*Lời giải:* 

Xét PT hoành độ giao điểm:

$x^3 - 3x^2 + 2 = m(x-1) \Leftrightarrow (x-1)(x^2-2x-2) - m(x-1) = 0$

$\Leftrightarrow (x-1)(x^2-2x-2-m) = 0 \Leftrightarrow \begin{cases} x = 1 \\ x^2 - 2x - 2 - m = 0 \text{ } (i) \end{cases}$

Để $d$ cắt $(C)$ tại $3$ điểm phân biệt thì PT hoành độ giao điểm phải có $3$ nghiệm phân biệt

$\Leftrightarrow \text{PT } (i) \text{ phải có } 2 \text{ nghiệm phân biệt khác } 1$

$\Leftrightarrow \begin{cases} \Delta' > 0 \\ 1 - 2 - 2 - m \neq 0 \end{cases} \Leftrightarrow \begin{cases} 1 + 2 + m > 0 \\ m \neq -3 \end{cases} \Leftrightarrow m > -3$

Mà $m \in \mathbb{Z}, m \in [-10;10]$ nên ta có $13$ giá trị nguyên $m$ thỏa mãn.

**Ví dụ 6.** Gọi $S$ là tập hợp tất cả các giá trị của $m$ để đồ thị hàm số $y = x^3 + 3x^2 - 9x + 2m + 1$ và trục $Ox$ có đúng hai điểm chung phân biệt. Tính tổng $T$ của tất cả các phần tử của $S$.

A. $T = 12$.

B. $T = 10$.

C. $T = -10$.

D. $T = -12$.

*Lời giải:* 

Xét $y = x^3 + 3x^2 - 9x + 2m + 1 \Leftrightarrow x^3 + 3x^2 - 9x + 1 = -2m$.

Theo yêu cầu bài toán, tương đương đường thẳng $y = -2m$ cắt đồ thị $y = x^3 + 3x^2 - 9x + 1$ tại $2$ điểm phân biệt.

Xét $f(x) = x^3 + 3x^2 - 9x + 1$ có $f'(x) = 3x^2 + 6x - 9 = 3(x-1)(x+3)$. Ta có bảng biến thiên của $f(x)$ như sau:



$$\begin{array}{|c|ccccccc|}
\hline
x & -\infty & & -3 & & 1 & & +\infty \\
\hline
f'(x) & & + & 0 & - & 0 & + & \\
\hline
f(x) & -\infty & \nearrow & 28 & \searrow & -4 & \nearrow & +\infty \\
\hline
\end{array}$$



Vậy để thoả mãn bài toán thì $\begin{cases} -2m = 28 \\ -2m = -4 \end{cases} \Leftrightarrow \begin{cases} m = -14 \\ m = 2 \end{cases}$.

Tổng các phần tử của $S$ là $-14 + 2 = -12$.

$\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_$

$\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_$

$\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_$

$\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_$

$\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_$

**Ví dụ 7.** Nếu hàm số $f(x) = x^3 - 3(m-2)x^2 + 3mx + 7$ tăng trên $(0;1)$ và giảm trên $(1;5)$ thì số nghiệm thực của phương trình $\frac{f(x)-14}{x-1} = 0$ là

(A) $0$.

(B) $2$.

(C) $3$.

(D) $1$.

*Giải - Chọn D*

Do hàm số tăng trên $(0;1)$ và giảm trên $(1;5)$ nên $x=1$ là một điểm cực trị của hàm số $f(x)$ nên ta sẽ có $f'(1) = 0$.

$f'(x) = 3x^2 - 6(m-2)x + 3m$, do $f'(1) = 0$ nên $3 - 6(m-2) + 3m = 0 \Leftrightarrow m=5$.

Lúc này $f(x) = x^3 - 9x^2 + 15x + 7$.

Xét PT: $\frac{f(x)-14}{x-1} = 0 \Leftrightarrow \frac{x^3 - 9x^2 + 15x + 7 - 14}{x-1} = 0 \Leftrightarrow \begin{cases} x = 1 \\ x = 7 \Leftrightarrow x = 7. \\ x \neq 1 \end{cases}$

Vậy PT đã cho có duy nhất một nghiệm.

**Ví dụ 8.** Gọi $M$, $N$ là giao điểm của đồ thị hàm số $y = \frac{x+1}{x-2}$ và đường thẳng $d: y = x+2$. Hoành độ trung điểm $I$ của đoạn $MN$ là

(A) $1$.

(B) $-\frac{1}{2}$.

(C) $\frac{1}{2}$.

(D) $-\frac{5}{2}$.

*Giải - Chọn C*

Xét phương trình hoành độ giao điểm của 2 hàm số, ta có:

$\frac{x+1}{x-2} = x+2 \Leftrightarrow x^2 - 4 = x+1 \Leftrightarrow x^2 - x - 5 = 0$

Gọi $x_1, x_2$ là hai nghiệm của phương trình trên nên $M(x_1; y_1)$ và $N(x_2; y_2)$ là 2 giao điểm của 2 đồ thị trên, mà $I$ là trung điểm của $MN$ nên $x_I = \frac{x_1+x_2}{2}$, theo Viet $x_1+x_2 = 1$ nên $x_I = \frac{1}{2}$.

**Ví dụ 9.** Cho hàm số $f(x) = x^2 - 4x + 3$. Có bao nhiêu giá trị nguyên của tham số $m$ để phương trình $f^2(|x|) - (m-6)f(|x|) - m + 5 = 0$ có $6$ nghiệm thực phân biệt?

(A) $3$.

(B) $4$.

(C) $1$.

(D) $2$.