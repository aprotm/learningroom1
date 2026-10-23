# CHUYÊN ĐỀ 11: ĐẠO HÀM TIẾP TUYẾN

> **Mã bài học:** `LEMP_CD11` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 167 - 171

---

## 1. ĐỊNH NGHĨA VÀ Ý NGHĨA CỦA ĐẠO HÀM

### a) Đạo hàm của hàm số tại một điểm

- **Định nghĩa:** Cho hàm số $y = f(x)$ xác định trên khoảng $(a; b)$ và điểm $x_0 \in (a; b)$. Nếu tồn tại, giới hạn (hữu hạn)
$$\lim_{x \to x_0} \frac{f(x) - f(x_0)}{x - x_0}$$
thì giới hạn đó được gọi là đạo hàm của $f(x)$ tại điểm $x_0$, kí hiệu là $f'(x_0)$ hoặc $y'(x_0)$.

- **Cách viết khác của định nghĩa:**
$$\prime(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}$$

- **Quy tắc tính đạo hàm của hàm số tại một điểm bằng định nghĩa:**
  - **Bước 1.** Tính $f(x) - f(x_0)$.
  - **Bước 2.** Lập và rút gọn tỉ số $\frac{f(x) - f(x_0)}{x - x_0}$ với $x \in (a; b), x \neq x_0$.
  - **Bước 3.** Tìm giới hạn $\lim_{x \to x_0} \frac{f(x) - f(x_0)}{x - x_0}$.

### b) Ý nghĩa hình học của đạo hàm

- Hệ số góc tiếp tuyến của đồ thị hàm số $y = f(x)$ tại điểm $M(x_0; f(x_0))$ là $k = f'(x_0)$ nếu đạo hàm $f'(x_0)$ tồn tại.
- Phương trình tiếp tuyến của đồ thị hàm số $y = f(x)$ tại điểm $M(x_0; y_0)$, $y_0 = f(x_0)$ là:
$$y - y_0 = f'(x_0)(x - x_0)$$

### c) Ý nghĩa vật lí của đạo hàm
Vận tốc tức thời của chuyển động $s = s(t)$ tại thời điểm $t$ là $v(t) = s'(t)$.

## 2. CÁC QUY TẮC TÍNH ĐẠO HÀM

### a) Phép toán
$$(u + v)' = u' + v'; \quad (ku)' = ku' \text{ ($k$ là hằng số);}$$
$$(u - v)' = u' - v'; \quad \left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2} \quad (v \neq 0);$$
$$(uv)' = u'v + uv'; \quad \left(\frac{1}{v}\right)' = -\frac{v'}{v^2} \quad (v \neq 0).$$

### b) Đạo hàm của hàm số hợp
Nếu hàm số $u = g(x)$ có đạo hàm $u'_x$ tại $x$ và hàm số $y = f(u)$ có đạo hàm $y'_u$ tại $u$ thì hàm số hợp $y = f(g(x))$ có đạo hàm $y'_x$ tại $x$ và ta có $y'_x = y'_u \cdot u'_x$.

### c) Công thức đạo hàm
$$(x^n)' = n x^{n - 1} \ (n \in \mathbb{N}); \quad (x^{\alpha})' = \alpha x^{\alpha - 1} \text{ (nếu } x^{\alpha - 1} \text{ có nghĩa);}$$
$$(\sqrt{x})' = \frac{1}{2\sqrt{x}}, x > 0; \quad (\sin x)' = \cos x;$$
$$(\cos x)' = -\sin x; \quad (a^x)' = a^x \ln a;$$
$$(\tan x)' = \frac{1}{\cos^2 x}, x \neq \frac{\pi}{2} + k\pi; \quad (\ln|x|)' = \frac{1}{x}, x \neq 0;$$
$$(\cot x)' = -\frac{1}{\sin^2 x}, x \neq k\pi; \quad (\log_a x)' = \frac{1}{x \ln a}, x > 0 \ (0 < a \neq 1);$$
$$(e^x)' = e^x.$$

## 3. ĐẠO HÀM CẤP HAI
- **Định nghĩa:** $f''(x) = (f'(x))'$.
- Ý nghĩa cơ học của đạo hàm cấp hai: Gia tốc tức thời của chuyển động có phương trình $s = s(t)$ là $a(t) = s''(t)$.

$$(u-v)' = u'-v'; \quad \left(\frac{u}{v}\right)' = \frac{u'v-uv'}{v^2} \quad (v \neq 0);$$
$$(uv)' = u'v+uv'; \quad \left(\frac{1}{v}\right)' = -\frac{v'}{v^2} \quad (v \neq 0).$$

**b) Đạo hàm của hàm số hợp**
Nếu hàm số $u = g(x)$ có đạo hàm $u'_x$ tại $x$ và hàm số $y = f(u)$ có đạo hàm $y'_u$ tại $u$ thì hàm số hợp $y = f(g(x))$ có đạo hàm $y'_x$ tại $x$ và ta có $y'_x = y'_u \cdot u'_x$.

**c) Công thức đạo hàm**
- $(x^n)' = n x^{n-1} \quad (n \in \mathbb{N});$
- $(x^{\alpha})' = \alpha x^{\alpha-1} \quad (\text{nếu } x^{\alpha-1} \text{ có nghĩa});$
- $(\sqrt{x})' = \frac{1}{2\sqrt{x}}, \quad x > 0;$
- $(\sin x)' = \cos x;$
- $(\cos x)' = -\sin x;
- $(a^x)' = a^x \ln a;
- $(\tan x)' = \frac{1}{\cos^2 x}, \quad x \neq \frac{\pi}{2} + k\pi;$
- $(\ln |x|)' = \frac{1}{x}, \quad x \neq 0;
- $(\cot x)' = -\frac{1}{\sin^2 x}, \quad x \neq k\pi;
- $(\log_a x)' = \frac{1}{x \ln a}, \quad x > 0 \ (0 < a \neq 1);$
- $(e^x)' = e^x$.

---

**3. Đạo hàm cấp hai**
* **Định nghĩa:** $f''(x) = (f'(x))'$.
* Ý nghĩa cơ học của đạo hàm cấp hai: Gia tốc tức thời của chuyển động có phương trình $s = s(t)$ là $a(t) = s''(t)$.

---

**B. VÍ DỤ MINH HOẠ**

**Ví dụ 1.** Cho $f(x) = x(x+1)(x+2)...(x+n)$ với $n \in \mathbb{N}^*$. Tính $f'(0)$.
- A. $f'(0) = 0$.
- B. $f'(0) = n$.
- C. $f'(0) = n!$.
- D. $f'(0) = \frac{n(n+1)}{2}$.

*Lời giải:* 
* **Chọn C**

Ta có:
$f'(0) = \lim_{x \to 0} \frac{f(x)-f(0)}{x-0} = \lim_{x \to 0} \frac{f(x)-0}{x} = \lim_{x \to 0} \frac{f(x)}{x} = \lim_{x \to 0} [(x+1)(x+2)...(x+n)] = n!$.

**Ví dụ 2.** Cho $f(x) = \sqrt{1+3x} - \sqrt[3]{1+2x}$. Giá trị của $f'(0)$ bằng
- A. $\frac{5}{6}$.
- B. $-\frac{5}{6}$.
- C. $0$.
- D. $1$.

Ta có $f(x)=\sqrt{1+3x}-\sqrt[3]{1+2x}=\sqrt{1+3x}-(1+2x)^{\frac{1}{3}}$

$\Rightarrow f'(x)=\frac{3}{2\sqrt{1+3x}}-2.\frac{1}{3}.(1+2x)^{-\frac{2}{3}} \Rightarrow f'(0)=\frac{3}{2.1}-\frac{1}{3}.1=\frac{3}{2}-\frac{2}{3}=\frac{5}{6}$.

**Ví dụ 3.** Cho hàm số $f(x)=\begin{cases} ax^2+bx+1, & x\ge 0 \\ ax-b-1, & x<0 \end{cases}$. Khi hàm số có đạo hàm tại $x_0=0$, tính $T=a+2b$.

A. $T=-4$.

B. $T=0$.

C. $T=-6$.

D. $T=4$.

**Giải – Chọn C**

Hàm số có đạo hàm tại $x=0$ nên sẽ liên tục tại $x=0$, do đó $\lim_{x\to 0^+} f(x)=\lim_{x\to 0^-} f(x)=f(0)$

hay $1=-b-1\Leftrightarrow b=-2$.

Do đó $f(x)=\begin{cases} x^2-2x+1 \text{ khi } x\ge 0 \\ ax+1 \text{ khi } x<0 \end{cases}$

Hàm số có đạo hàm tại $x=0$ nên đạo hàm bên phải và đạo hàm bên trái tại điểm $x=0$ đều bằng nhau

Đạo hàm bên phải tại $x=0$: $f'_{+}(0)=\left.(ax^2+bx+1)'\right|_{x=0}=2a.0+b=b$

Đạo hàm bên trái tại $x=0$: $f'_{-}(0)=\left.(ax-b-1)'\right|_{x=0}=a$

Do đó $a=b=-2$ nên $T=a+2b=-6$.

**Ví dụ 4.** Cho hàm số $y=\frac{x+3}{x+2}$ có đồ thị $(H)$. Gọi đường thẳng $(\Delta): y=ax+b$ là tiếp tuyến của $(H)$ tại giao điểm của $(H)$ với trục $Ox$. Khi đó $a+b$ bằng

A. $-\frac{10}{49}$.

B. $-\frac{2}{49}$.

C. $-4$.

D. $2$.

**Giải – Chọn C**

Phương trình hoành độ giao điểm của $(H)$ và trục $Ox$: $\frac{x+3}{x+2}=0 \Leftrightarrow x+3=0 \Leftrightarrow x=-3$.

Do đó tọa độ giao điểm là $(-3;0)$.

Đường thẳng $\Delta$ có phương trình: $y=y'(-3)(x+3)=-x-3$

nên $a=-1, b=-3 \Rightarrow a+b=-4$.

**Ví dụ 5.** Đường thẳng $x+y=2m$ là tiếp tuyến của đường cong $y=-x^3+2x+4$ khi và chỉ khi

A. $\begin{cases} m=-3 \\ m=1 \end{cases}$.

B. $\begin{cases} m=1 \\ m=3 \end{cases}$.

C. $\begin{cases} m=-1 \\ m=3 \end{cases}$.

D. $\begin{cases} m=-3 \\ m=-1 \end{cases}$.

**Chọn B**

**Ví dụ 6.** Nếu $f(0)=0, f'(0)=2$, thì đạo hàm của $y=f(f(f(f(x))))$ tại $x=0$ là

- (A) $2$.
- (B) $8$.
- (C) $16$.
- (D) $4$.

*Lời giải:*
Ta có: $y'(x)=f'(f(f(f(x)))) f'(f(f(x))) f'(f(x)) f'(x)$
$\Rightarrow y'(0)=f'(f(f(f(0)))) f'(f(f(0))) f'(f(0)) f'(0)$
$=f'(f(f(0))) f'(f(0)) f'(0) f'(0) = f'(f(0)) f'(0) f'(0) f'(0)$
$=f'(0) f'(0) f'(0) f'(0) = (f'(0))^4 = 2^4 = 16$

*Lưu ý:* Có thể giải bài toán nhanh hơn bằng cách đặc biệt hóa, ta chọn ra $1$ hàm số thỏa mãn $f(0)=0$ và $f'(0)=2$, ví dụ hàm số $f(x)=2x$ thỏa mãn.
Khi đó $f(f(x))=f(2x)=4x; f(f(f(x)))=f(4x)=2.4x=8x$ và $f(f(f(f(x))))=16x$

**Ví dụ 7.** Nếu $f(x)=x^3+x^2.f'(1)+x.f''(2)+f'''(3)$ với mọi $x\in\mathbb{R}$, tìm giá trị của $f(1)$.

*Lời giải - Chọn 4*

Đặt $a=f'(1); b=f''(2); c=f'''(3)$
Nên $f(x)=x^3+x^2.a+x.b+c$, ta có $f'(x)=3x^2+2ax+b; f''(x)=6x+2a$.
Ta có hệ phương trình: $\begin{cases} 3.1^2+2.1.a+b=a \\ 6.2+2a=b \\ 6=c \end{cases} \Rightarrow \begin{cases} c=6 \\ a=-5 \\ b=2 \end{cases} \Rightarrow f(1)=4$.

**Ví dụ 8.** Cho hàm số $y=x^3+mx^2+1$ có đồ thị $(C_m)$. Tổng tất cả các giá trị của tham số $m$ để đường thẳng $(d):y=1-x$ cắt đồ thị $(C_m)$ tại $3$ điểm phân biệt sao cho tiếp tuyến của đồ thị $(C_m)$ tại hai trong ba điểm đó vuông góc với nhau.

Đường thẳng $y = m(x + 2)$ cắt đồ thị $(C)$ tại ba điểm phân biệt sao cho tiếp tuyến với đồ thị $(C)$ tại ba điểm đó tạo thành tam giác vuông $\Leftrightarrow y'(x_1).y'(x_2) = -1$

$\Leftrightarrow (3x_1^2 + 6x_1)(3x_2^2 + 6x_2) = -1 \Leftrightarrow 9(x_1x_2)^2 + 18x_1x_2(x_1 + x_2) + 36x_1x_2 = -1$

$\Leftrightarrow 9(m + 2)^2 + 18(m + 2) - 36(m + 2) = -1 \Leftrightarrow 9m^2 + 18m + 1 = 0$

$\Leftrightarrow m = \frac{-3 \pm 2\sqrt{2}}{3}$ thỏa mãn điều kiện (*)

Vậy $m = \frac{-3 \pm 2\sqrt{2}}{3}$.