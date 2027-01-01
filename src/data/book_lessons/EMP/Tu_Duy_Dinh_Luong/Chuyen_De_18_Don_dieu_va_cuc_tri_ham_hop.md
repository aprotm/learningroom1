# CHUYÊN ĐỀ 18: ĐƠN ĐIỆU VÀ CỰC TRỊ HÀM HỢP

> **Mã bài học:** `LEMP_CD18` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 259 - 266

---

### 1. ĐẠO HÀM CỦA HÀM SỐ HỢP
$$\left[f(u(x))\right]' = f'(u(x)).u'(x)$$

### 2. BIỆN LUẬN NGHIỆM CỦA BẤT PHƯƠNG TRÌNH CÓ THAM SỐ
* Nếu hàm số $f(x)$ đạt giá trị lớn nhất và giá trị nhỏ nhất trên $[a; b]$ lần lượt là $C$ và $d$, khi đó:
	* $m \ge f(x) \; \forall x \in [a; b] \iff m \ge C$;
	* $m \le f(x) \; \forall x \in [a; b] \iff m \le d$.

### 3. CÙNG CHIỀU BIẾN THIÊN VÀ NGƯỢC CHIỀU BIẾN THIÊN
* Cho hàm số $f(u(x))$ xác định trên $[a; b]$, tập giá trị của $u(x)$ trên $[a; b]$ là $[c; d]$.
* Nếu hàm số $u(x)$ đồng biến trên $[a; b]$ thì
	* Hàm số $f(u(x))$ đồng biến trên $[a; b]$ khi và chỉ khi hàm $f(x)$ đồng biến trên $[c; d]$.
	* Hàm số $f(u(x))$ nghịch biến trên $[a; b]$ khi và chỉ khi hàm $f(x)$ nghịch biến trên $[c; d]$.
* Nếu hàm số $u(x)$ nghịch biến trên $[a; b]$ thì
	* Hàm số $f(u(x))$ đồng biến trên $[a; b]$ khi và chỉ khi hàm $f(x)$ nghịch biến trên $[c; d]$.
	* Hàm số $f(u(x))$ nghịch biến trên $[a; b]$ khi và chỉ khi hàm $f(x)$ đồng biến trên $[c; d]$.

* Tóm tắt bằng bảng biến thiên



$$\begin{array}{cc}
\textbf{Thuận chiều biến thiên:} & \textbf{Ngược chiều biến thiên:} \\
\begin{array}{|c|ccc|}
\hline
x & a & & b \\
\hline
u(x) & c & \nearrow & d \\
\hline
\end{array} &
\begin{array}{|c|ccc|}
\hline
x & a & & b \\
\hline
u(x) & c & \searrow & d \\
\hline
\end{array} \\
\begin{matrix}
f(u(x)) \to [a; b] \\
f(x) \to [c; d]
\end{matrix} &
\begin{matrix}
f(u(x)) \to [a; b] \\
f(x) \leftarrow [c; d]
\end{matrix}
\end{array}$$







**Ví dụ minh họa.** Cho hàm số $f(x)=2x^4+3$. Tìm $m$ để hàm số $g(x)=f(x-m)$ đồng biến trên khoảng $(-2;+\infty)$?

**Đáp số:** ............................

*Giải - Chọn $m \le -2$.*

$\star$ **Cách 1.** Ta có: $f'(x)=8x^3 \Rightarrow f'(x) \ge 0 \Leftrightarrow x \ge 0$.

Hàm số đã cho đồng biến trên $(-2;+\infty)$

$\Leftrightarrow g'(x) \ge 0 \; \forall x \in (-2;+\infty) \Leftrightarrow f'(x-m) \ge 0 \; \forall x \in (-2;+\infty) \Leftrightarrow x-m \ge 0 \; \forall x \in (-2;+\infty)$

$\Leftrightarrow \min_{x \in (-2;+\infty)} (x-m) \ge 0 \Leftrightarrow -2-m \ge 0 \Leftrightarrow m \le -2$.

$\star$ **Cách 2.** Đặt $u(x)=x-m$, ta thấy $u(x)$ đồng biến trên $(-2;+\infty)$ và có tập giá trị là $(-2-m;+\infty)$. Từ đó hàm số $g(x)=f(x-m)$ đồng biến trên $(-2;+\infty)$ khi và chỉ khi hàm số $f(x)$ đồng biến trên $(-2-m;+\infty)$. Điều này xảy ra khi và chỉ khi

$(-2-m;+\infty) \subset (0;+\infty) \Leftrightarrow 0 \le -2-m \Leftrightarrow m \le -2$.

--- 

### 4. NGHIỆM ĐƠN, NGHIỆM KÉP, NGHIỆM BỘI CHẴN, NGHIỆM BỘI LẺ

**a) Nghiệm đơn, nghiệm bội lẻ**

Nghiệm bội lẻ là nghiệm mà bội số của nghiệm bằng $1, 3, 5...$ (là một số lẻ), hiểu đơn giản, nghiệm đó chỉ xuất hiện một số lẻ lần khi phân tích thành nhân tử.

- Khi bội số của nghiệm bằng $1$, ta gọi nó là nghiệm đơn.
- Ví dụ phương trình $x^2-1=0$ có: $x^4-x^2=0 \Leftrightarrow x^2(x-1)(x+1)=0$, phương trình này có $3$ nghiệm phân biệt là $x=0, x=1$ và $x=-1$, trong đó các nghiệm $x=1, x=-1$ là các nghiệm đơn.
- Đặc điểm hình học: Đồ thị cắt trục hoành tại nghiệm này (tiếp xúc khi bội số của nghiệm lớn hơn $1$), hàm số đổi dấu khi $x$ đi qua nghiệm này.



![Đặc điểm đồ thị đổi dấu tại nghiệm đơn](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0260_fig_1.png)



**b) Nghiệm kép, nghiệm bội chẵn**

Nghiệm bội chẵn là nghiệm mà bội số của nghiệm bằng $2; 4; 6...$ (là một số chẵn), hiểu đơn giản, nghiệm đó chỉ xuất hiện một số chẵn lần khi phân tích thành nhân tử.

- Khi bội số của nghiệm bằng $2$, ta gọi nó là nghiệm kép.

**Bài toán:** Cho hàm số $f(x)$ đã biết thông tin về dấu của hàm số $f'(x)$. Tìm $m$ để hàm số $g(x) = f(u(x) + m)$ có $a$ điểm cực trị (với $a$ là một giá trị đã biết).

**Phương pháp giải:**

**Bước 1.** Tính $g'(x) = u'(x).f'(u(x) + m)$. Ta có $g'(x) = 0 ackslashLeftrightarrow egin{bmatrix} u'(x) = 0 \ f'(u(x) + m) = 0 
\end{bmatrix}$

**Bước 2.** Tìm các điểm làm $u'(x)$ đổi dấu (giả sử có $b$ điểm), các điểm đó sẽ là các điểm cực trị của hàm số $g(x)$.

**Bước 3.** Xét phương trình $f'(u(x) + m) = 0 ackslashLeftrightarrow egin{bmatrix} u(x) + m = x_1 \ u(x) + m = x_2 \ ... \ u(x) + m = x_n 
\end{bmatrix}$, ta cần tìm $m$ để hệ này có $a - b$ nghiệm đơn hoặc nghiệm bội lẻ, các nghiệm này sẽ làm cho $f'(u(x) + m)$ đổi dấu, dẫn đến $g'(x)$ đổi dấu.

**Bước 4.** Cô lập $m$:
$egin{bmatrix} m = x_1 - u(x) \ m = x_2 - u(x) \ ... \ m = x_n - u(x) 
\end{bmatrix}$, rồi vẽ trên cùng hệ trục tọa độ các đồ thị $y = x_1 - u(x)$, $y = x_2 - u(x)$, ..., $y = x_n - u(x)$. Ta cần tìm $m$ để đường thẳng $y = m$ cắt hệ đồ thị này tại $a - b$ điểm (không tính các điểm tiếp xúc không đổi dấu).

*Lưu ý 1:* Khi hàm số $f(x)$ hoặc hàm số $u(x)$ vẫn liên tục tại điểm $x_0$, có cực trị tại điểm $x_0$ nhưng không có đạo hàm tại điểm $x_0$, ta có thể coi hàm số có đạo hàm tại $x_0$ (điều này không ảnh hưởng tới kết quả bài toán), sau đó giải như trên.

*Lưu ý 2:* Ta có thể sử dụng phương pháp ghép trục để biện luận tham số $m$.

--- 

**6. SƠ ĐỒ V VÀ ĐỒ THỊ KÉP**

**BỎ ĐỀ:**

Nếu hàm số $f(u(x))$ liên tục trên $D$ thì số điểm cực trị của hàm số $f(u(x))$ bằng $A + B$, trong đó:

- $A$ là số điểm cực trị của $u(x)$
- $B$ là các nghiệm đơn hoặc nghiệm bội lẻ của hệ: $egin{bmatrix} u(x) = x_1 \ u(x) = x_2 \ ... \ u(x) = x_n 
\end{bmatrix}$ với $x_1, x_2, x_3, ..., x_n$ là tất cả các điểm cực trị của hàm số $f(x)$.

Do đó, khi xét số điểm cực trị của hàm số $f(u(x) + m)$, ta xét số điểm cực trị của hàm số $u(x)$ và số nghiệm đơn, bội lẻ của hệ: $egin{bmatrix} u(x) + m = x_1 \ u(x) + m = x_2 \ ... \ u(x) + m = x_n 
\end{bmatrix}$, tới đây ta có 2 cách:

> **Cách 1 (sơ đồ V):** Ta vẽ các đường thẳng $y = x_1, y = x_2, ..., y = x_n$ và vẽ đồ thị của hàm số $y = u(x) + m$, sau đó xét sự tương giao của các đường thẳng này với đồ thị hàm số $y = u(x) + m$.

> **Cách 2 (đồ thị kép):** Ta cô lập $m$; sau đó vẽ tất cả các đồ thị hàm số $y = u(x) - x_i (i \{1; 2; ...; n\})$, sau đó cho tương giao hệ đồ thị này với đường thẳng $y = -m$.

* Ví dụ minh họa 1. Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = x(x - 1)^3, orall x \in \mathbb{R}$. Hàm số $y = f(x^2 + x)$ có bao nhiêu điểm cực trị?

**A.** 5. 
**B.** 3. 
**C.** 4. 
**D.** 2.

*Giải – Chọn A*

Hàm số $f(x)$ có 2 điểm cực trị là $x = 0$ và $x = 1$. Xét $u(x) = x^2 + x$, ta biết số điểm cực trị của hàm số $f(u(x))$ là $A + B$, với $A$ là số điểm cực trị của $u(x)$ và $B$ là số nghiệm đơn hoặc nghiệm bội lẻ của hệ $egin{bmatrix} u(x) = 0 \ u(x) = 1 
\end{bmatrix}$.

**BỎ ĐỀ:**

Nếu hàm số $f(u(x))$ liên tục trên $D$ thì số điểm cực trị của hàm số $f(u(x))$ bằng $A + B$, trong đó
- $A$ là số điểm cực trị của $u(x)$
- $B$ là các nghiệm đơn hoặc nghiệm bội lẻ của hệ: $$\begin{cases} u(x) = x_1 \\ u(x) = x_2 \\ ... \\ u(x) = x_n \end{cases}, \text{ với } x_1, x_2, x_3, ..., x_n \text{ là tất cả các điểm cực trị của hàm số } f(x).$$

Do đó, khi xét số điểm cực trị của hàm số $f(u(x) + m)$, ta xét số điểm cực trị của hàm số $u(x)$ và số nghiệm đơn, bội lẻ của hệ: $$\begin{cases} u(x) + m = x_1 \\ u(x) + m = x_2 \\ ... \\ u(x) + m = x_n \end{cases}, \text{ tới đây ta có 2 cách:}$$

> **Cách 1 (sơ đồ V):** Ta vẽ các đường thẳng $y = x_1, y = x_2, ..., y = x_n$ và vẽ đồ thị của hàm số $y = u(x) + m$, sau đó xét sự tương giao của các đường thẳng này với đồ thị hàm số $y = u(x) + m$.
>
> **Cách 2 (đồ thị kép):** Ta cô lập $m$; sau đó vẽ tất cả các đồ thị hàm số $y = u(x) - x_i \ (i \in \{1; 2; ...; n\})$, sau đó cho tương giao hệ đồ thị này với đường thẳng $y = -m$.

> **Ví dụ minh họa 1.** Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = x(x - 1)^3, \forall x \in \mathbb{R}$. Hàm số $y = f(x^2 + x)$ có bao nhiêu điểm cực trị?
> 
> **A.** $5$.
> 
> **B.** $3$.
> 
> **C.** $4$.
> 
> **D.** $2$.

*Lời giải:* 

Hàm số $f(x)$ có $2$ điểm cực trị là $x = 0$ và $x = 1$. Xét $u(x) = x^2 + x$, ta biết số điểm cực trị của hàm số $f(u(x))$ là $A + B$, với $A$ là số điểm cực trị của $u(x)$ và $B$ là số nghiệm đơn hoặc nghiệm bội lẻ của hệ $\begin{cases} u(x) = 0 \\ u(x) = 1 \end{cases}$.

Ta có đồ thị:



![Đồ thị hàm số y=f(x)](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0263_fig_1.png)



Từ đó $A=1; B=4$ nên số điểm cực trị của hàm số $f(u(x))$ là $A+B=5$.

▶ **Ví dụ minh họa 2.** Cho hàm số $y=f(x)$ có $f'(x)=x^2+2x, \forall x \in \mathbb{R}$. Tìm $m$ để hàm số $g(x)=f(x^2-2x-m)$ có đúng 3 điểm cực trị.

*Lời giải:*

Ta có $f'(x)=0 \Leftrightarrow \begin{bmatrix} x = 0 \\ x = -2 \end{bmatrix}$. Hàm số $f(x)$ có 2 điểm cực trị là $0$ và $-2$.

Xét hàm số $u(x)=x^2-2x$, có $u'(x)=2x-2$ nên $u(x)$ có 1 điểm cực trị là $x=1$.

| $x$ | $-\infty$ | $1$ | $+\infty$ |
| :---: | :---: | :---: | :---: |
| $u'(x)$ | | $-$ | $0$ | $+$ |
| $u(x)$ | $+\infty$ | | $+\infty$ |

Vậy để hàm số $g(x)=f(u(x)-m)$ có đúng 3 điểm cực trị thì hệ $\begin{bmatrix} u(x)-m=0 \\ u(x)-m=-2 \end{bmatrix}$ có đúng 2 nghiệm đơn hoặc nghiệm bội lẻ.

* **Cách 1 (sơ đồ V).** Vẽ đồ thị hàm số $y=u(x)-m$ và các đường thẳng $y=0, y=-2$ trên cùng hệ trục tọa độ để có được 2 điểm cắt (không tính tiếp xúc):

Để có đúng 2 nghiệm đơn, bội lẻ thì điều kiện là $-2 \le -1-m < 0 \Leftrightarrow -1 < m \le 1$.



![Sơ đồ V](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0263_fig_2.png)



* **Cách 2 (đồ thị kép).** Ta có:

$$\begin{bmatrix} u(x)-m=0 \\ u(x)-m=-2 \end{bmatrix} \Leftrightarrow \begin{bmatrix} u(x)=m \\ u(x)+2=m \end{bmatrix}$$

Trên cùng hệ trục tọa độ, ta vẽ hai đồ thị hàm số $y=u(x)=x^2-2x$ và $y=u(x)+2$, rồi xét sự tương giao với đường thẳng $y=m$ để chúng có đúng 2 nghiệm đơn hoặc bội lẻ:

Dựa vào đồ thị, ta thấy điều kiện: $-1 < m \le 1$.



![Đồ thị kép](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0263_fig_3.png)

**Ví dụ 1.** Cho hàm số $y = f(x)$ xác định trên tập hợp $\mathbb{R}$ và có đồ thị như hình vẽ bên dưới. Hàm số $y = f(2 - x)$ nghịch biến trên khoảng nào sau đây?



![Đồ thị hàm số y = f(x) cho Ví dụ 1](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0264_fig_1.png)



*(A)* $(1; +\infty)$.

*(B)* $(1; 3)$.

*(C)* $(-\infty; 3)$.

*(D)* $(-1; 0)$.

**Đáp số:** ...

**Giải – Chọn D**

Ta có $y' = (2 - x)' \cdot f'(2 - x) = -f'(2 - x)$.

Hàm số $y = f(2 - x)$ nghịch biến khi $y' \le 0 \iff -f'(2 - x) \le 0 \iff f'(2 - x) \ge 0$.

Dựa vào đồ thị ta suy ra $\left[\begin{array}{l} 2 - x \le -1 \\ 2 - x \ge 1 \end{array}\right. \iff \left[\begin{array}{l} x \ge 3 \\ x \le 1 \end{array}\right.$.

Mà $(-1; 0) \subset (-\infty; 1)$ nên hàm số $y = f(2 - x)$ nghịch biến trên khoảng $(-1; 0)$.

**Ví dụ 2.** Cho hàm số $f(x)$ có $f'(x) = (x + 6)(x + 1)(x^2 + 1) \forall x \in \mathbb{R}$. Tìm tất cả các khoảng đồng biến của hàm số $y = f(x^2 - 10)$?

**Đáp số:** ...

**Giải**

Ta phác họa đồ thị để xét dấu $f'(x)$:



![Trục xét dấu cho Ví dụ 2](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0264_fig_2.png)



Xét $y' = 2x \cdot f'(x^2 - 10)$. Ta có $f'(x) = 0 \iff \left[\begin{array}{l} x = -6 \\ x = -1 \end{array}\right.$ và các nghiệm này đều là các nghiệm làm cho $f'(x)$ đổi dấu. Do đó

$$y'=0 \Leftrightarrow \begin{cases} 2x=0 \\ f'(x^2-10)=0 \end{cases} \Leftrightarrow \begin{cases} x=0 \\ x^2-10=-6 \\ x^2-10=-1 \end{cases} \Leftrightarrow \begin{cases} x=0 \\ x=\pm 2 \\ x=\pm 3 \end{cases}$$

Chú ý rằng khi $x>3$ thì $x^2-10>-1$ nên $f'(x^2-10)>0$, do đó $y'>0$.

Từ đó ta phác họa trên đồ thị để xét dấu của $y'$ như sau:



![Trục xét dấu y'](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0265_fig_1.png)



Do đó các khoảng đồng biến của hàm số đã cho là $(-3;-2);(0;2)$ và $(3;+\infty)$.

**Ví dụ 3:** Cho hàm số $f(x)$ có $f'(x)=x^2-13x \; \forall x \in \mathbb{R}$. Tìm $m$ để hàm số $f(2x-m)$ nghịch biến trên khoảng $(5;8)$?

**Đáp số:** ............................

*Lời giải:*

Xét $u(x)=2x-m$, ta có bảng biến thiên của hàm số $u(x)$ trên $(5;8)$ như sau:



$$\begin{array}{|c|ccc|}
\hline
x & 5 & & 8 \\
\hline
u(x) & 10-m & \nearrow & 16-m \\
\hline
\end{array}$$



Hàm số $f(u(x))$ nghịch biến trên khoảng $(5;8)$ khi và chỉ khi hàm số $f(x)$ nghịch biến trên khoảng $(10-m;16-m)$.



![Trục xét dấu f'(x)](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0265_fig_3.png)



Từ giả thiết, ta có $f'(x)\le 0 \Leftrightarrow 0\le x\le 13$, do đó $f(x)$ nghịch biến trên khoảng $(10-m;16-m)$ khi và chỉ khi $(10-m;16-m)\subset (0;13)$, hay:
$$\begin{cases} 0\le 10-m \\ 16-m\le 13 \end{cases} \Leftrightarrow 3\le m\le 10$$

**Ví dụ 4:** Cho hàm số $f'(x)=-x^2-100x$. Có bao nhiêu số nguyên $m$ để hàm số $f(m-x^2)$ nghịch biến trên khoảng $(5;8)$?

**Đáp số:** ............................

*Lời giải - Chọn 62*

Đặt $u(x)=m-x^2$, ta có $u'(x)=-2x<0 \forall x \in (5;8)$ nên ta có bảng biến thiên:



$$\begin{array}{|c|ccc|}
\hline
x & 5 & & 8 \\
\hline
u(x) & m-25 & \searrow & m-64 \\
\hline
\end{array}$$



Hàm số $f(u(x))$ nghịch biến trên khoảng $(5;8)$ khi và chỉ khi $f(x)$ đồng biến trên khoảng $(m-64; m-25)$.



$$\begin{array}{|c|ccccc|}
\hline
x & -\infty & -100 & & 0 & +\infty \\
\hline
f'(x) & - & 0 & + & 0 & - \\
\hline
\end{array}$$



Ta có $f'(x)\ge 0 \Leftrightarrow -100\le x\le 0$. Do đó hàm số $f(x)$ đồng biến trên khoảng $(m-64; m-25)$ thì $(m-64; m-25)\subset (-100;0)$, hay
$$-100\le m-64 < m-25 \le 0 \Leftrightarrow -36\le m\le 25.$$ 
Mà $m\in\mathbb{Z}$ nên $m\in\{-36; -35; \dots; 25\}$. Vậy có $62$ số nguyên $m$ thỏa mãn điều kiện đề bài.

**Ví dụ 5:** Cho hàm số $y=f(x)$, hàm số $y=f'(x)$ có đồ thị như hình vẽ. Có bao nhiêu giá trị nguyên của tham số $m$ để hàm số $y=f\left(\frac{1}{x}+m\right)$ đồng biến trên khoảng $\left(\frac{1}{5}; \frac{1}{4}\right)$?



![Đồ thị hàm số f'(x)](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd18_p0266_fig_3.png)



**Đáp số:** ...........................

*Lời giải - Chọn 5*

Đặt $u(x)=\frac{1}{x}+m$, có $u'(x)=-\frac{1}{x^2}<0 \forall x \in \left(\frac{1}{5}; \frac{1}{4}\right)$. Do đó ta có bảng biến thiên của hàm số $u(x)$ trên $\left(\frac{1}{5}; \frac{1}{4}\right)$ như sau:



$$\begin{array}{|c|ccc|}
\hline
x & 0{,}2 & & 0{,}25 \\
\hline
u' & & - & \\
\hline
u & 5+m & \searrow & 4+m \\
\hline
\end{array}$$