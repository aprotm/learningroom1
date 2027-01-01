# CHUYÊN ĐỀ 22: MỞ ĐẦU VỀ NGUYÊN HÀM TÍCH PHÂN

> **Mã bài học:** `LEMP_CD22` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 320 - 326

---

### 1. KHÁI NIỆM NGUYÊN HÀM

Với $K$ là một khoảng, đoạn hoặc nửa khoảng của tập số thực $\mathbb{R}$, ta có định nghĩa sau:

Cho hàm số $f(x)$ xác định trên $K$. Hàm số $F(x)$ được gọi là nguyên hàm của hàm số $f(x)$ trên $K$ nếu $F'(x) = f(x)$ với mọi $x \in K$.

*Chú ý:* Trường hợp $K = [a;b]$ thì các đẳng thức $F'(a) = f(a)$ và $F'(b) = f(b)$ được hiểu là đạo hàm bên phải tại điểm $x = a$ và đạo hàm bên trái tại điểm $x = b$ của hàm số $F(x)$, tức là
$$\lim_{x \to a^+} \frac{F(x)-F(a)}{x-a} = f(a) \text{ và } \lim_{x \to b^-} \frac{F(x)-F(b)}{x-b} = f(b).$$

### Họ nguyên hàm:

Giả sử hàm số $F(x)$ là một nguyên hàm của hàm số $f(x)$ trên $K$. Khi đó

a) Với mỗi hằng số $C$, hàm số $G(x) = F(x) + C$ cũng là một nguyên hàm của hàm số $f(x)$ trên $K$.

b) Ngược lại, với mỗi nguyên hàm $H(x)$ của hàm số $f(x)$ trên $K$ thì tồn tại hằng số $C$ sao cho $H(x) = F(x) + C$ với mọi $x \in K$.

Họ (hay tập hợp) tất cả các nguyên hàm của hàm số $f(x)$ trên $K$ được kí hiệu: $\int f(x) \mathrm{d}x$.

### Nhận xét:

Nếu $F(x)$ là một nguyên hàm của hàm số $f(x)$ trên $K$ thì mọi nguyên hàm của hàm số $f(x)$ trên $K$ đều có dạng $F(x) + C$, với $C$ là hằng số. Vì vậy:
$$\int f(x) \mathrm{d}x = F(x) + C.$$

Mọi hàm số liên tục trên $K$ đều có nguyên hàm trên $K$.

*Chú ý:*
Biểu thức $f(x)\mathrm{d}x$ được gọi là vi phân của nguyên hàm $F(x)$, kí hiệu $\mathrm{d}F(x)$. Vậy:
$$\mathrm{d}F(x) = F'(x)\mathrm{d}x = f(x)\mathrm{d}x$$

- Khi tìm nguyên hàm của một hàm số mà không chỉ rõ tập $K$, ta hiểu là tìm nguyên hàm của hàm số đó trên tập xác định của nó.
- $\int 0 \mathrm{d}x = C$ và nếu ta quy ước $\int 1 \mathrm{d}x = \int \mathrm{d}x$ thì $\int \mathrm{d}x = x + C$.

## 2. TÍNH CHẤT CỦA NGUYÊN HÀM

Cho $K$ là một khoảng, đoạn hoặc nửa khoảng của tập số thực $\mathbb{R}$.

* **Tính chất 1**

$$\int kf(x)\mathrm{d}x = k\int f(x)\mathrm{d}x \quad (k \neq 0)$$

* **Tính chất 2**

$$\int [f(x) + g(x)]\mathrm{d}x = \int f(x)\mathrm{d}x + \int g(x)\mathrm{d}x$$
$$\int [f(x) - g(x)]\mathrm{d}x = \int f(x)\mathrm{d}x - \int g(x)\mathrm{d}x$$

## 3. NGUYÊN HÀM CỦA MỘT SỐ HÀM SỐ SƠ CẤP

| | |
| :--- | :--- |
| $\int 0 \mathrm{d}x = C$ | $\int 1 \mathrm{d}x = x + C$ |
| $\int x^{\alpha} \mathrm{d}x = \frac{x^{\alpha+1}}{\alpha+1} + C \quad (\alpha \neq -1)$ | $\int \frac{1}{x} \mathrm{d}x = \ln|x| + C$ |
| $\int e^{x} \mathrm{d}x = e^{x} + C$ | $\int a^{x} \mathrm{d}x = \frac{a^{x}}{\ln a} + C \quad (0 < a \neq 1)$ |
| $\int \cos x \mathrm{d}x = \sin x + C$ | $\int \sin x \mathrm{d}x = -\cos x + C$ |
| $\int \frac{1}{\cos^{2} x} \mathrm{d}x = \tan x + C$ | $\int \frac{1}{\sin^{2} x} \mathrm{d}x = -\cot x + C$ |

Nếu $f(x)$ có một nguyên hàm của hàm số $F(x)$ thì

$$\int f(ax+b)\mathrm{d}x = \frac{1}{a}F(ax+b)+C$$

## 4. ĐỊNH NGHĨA TÍCH PHÂN

Cho $f(x)$ là hàm số liên tục trên đoạn $[a; b]$. Nếu $F(x)$ là một nguyên hàm của hàm số $f(x)$ trên đoạn $[a; b]$ thì hiệu số $F(b) - F(a)$ được gọi là tích phân từ $a$ đến $b$ của số $f(x)$, kí hiệu là $\int_{a}^{b} f(x) \mathrm{d}x$.

Hiệu $F(b) - F(a)$ thường được kí hiệu là $F(x)\Big|_{a}^{b}$. Như vậy:

$$\int_{a}^{b} f(x) \mathrm{d}x = F(x)\Big|_{a}^{b} = F(b) - F(a)$$

Ta gọi $\int_a^b f(x)\,dx$ là dấu tích phân, $a$ là cận dưới, $b$ là cận trên, $f(x)$ là biểu thức dưới dấu tích phân và $f(x)$ là hàm số dưới dấu tích phân.

* **Chú ý:**
  - Trong trường hợp $a=b$ hoặc $a>b$, ta quy ước: $\int_a^a f(x)\,dx = 0; \int_b^a f(x)\,dx = -\int_a^b f(x)\,dx$.
  - Tích phân của hàm số $f$ từ $a$ đến $b$ chỉ phụ thuộc vào $f$ và các cận $a, b$ mà không phụ thuộc vào biến số $x$ hay $t$, nghĩa là $\int_a^b f(x)\,dx = \int_a^b f(t)\,dt$.
  - Nếu hàm số $y=f(x)$ liên tục và không âm trên đoạn $[a; b]$ thì $\int_a^b f(x)\,dx$ là diện tích $S$ của hình thang cong giới hạn bởi đồ thị hàm số $y=f(x)$, trục hoành và hai đường thẳng $x=a, x=b$. Ta viết: $S = \int_a^b f(x)\,dx$.
  - Ta đã biết rằng, đạo hàm của quãng đường di chuyển của vật theo thời gian bằng tốc độ của chuyển động tại mỗi thời điểm ($v(t)=s'(t)$). Do đó, nếu biết tốc độ $v(t)$ tại mọi thời điểm $t \in [a; b]$ thì tính được quãng đường di chuyển trong khoảng thời gian từ $a$ đến $b$ theo công thức $s = s(b) - s(a) = \int_a^b v(t)\,dt$.
  - Nếu hàm số $f(x)$ có đạo hàm $f'(x)$ và $f'(x)$ liên tục trên đoạn $[a; b]$ thì $f(b)-f(a) = \int_a^b f'(x)\,dx$.

--- 

### 5. TÍNH CHẤT CỦA TÍCH PHÂN

**Tính chất 1**
Cho hàm số $y=f(x)$ liên tục trên đoạn $[a; b], k$ là số thực. Khi đó:
$$\int_a^b kf(x)\,dx = k\int_a^b f(x)\,dx$$

**Tính chất 2**
Cho hai hàm số $y=f(x), y=g(x)$ liên tục trên đoạn $[a; b]$. Khi đó:
$$\int_a^b [f(x) + g(x)]\,dx = \int_a^b f(x)\,dx + \int_a^b g(x)\,dx$$
$$\int_a^b [f(x) - g(x)]\,dx = \int_a^b f(x)\,dx - \int_a^b g(x)\,dx$$

**Tính chất 3**
Cho hàm số $y=f(x)$ liên tục trên đoạn $[a; b], c \in (a; b)$. Khi đó:
$$\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx$$

a) Tích phân hàm số lũy thừa

Với $\alpha \neq -1$, ta có $\int_a^b x^{\alpha} dx = \left. \frac{x^{\alpha+1}}{\alpha+1} \right|_a^b = \frac{b^{\alpha+1}-a^{\alpha+1}}{\alpha+1}$.

b) Tích phân hàm số $f(x)=\frac{1}{x}$

Với hàm số $f(x)$ liên tục trên đoạn $[a;b]$, ta có:
$$\int_a^b \frac{1}{x} dx = \left. \ln|x| \right|_a^b = \ln|b| - \ln|a|$.

c) Tích phân hàm số lượng giác

$$\int_a^b \sin x dx = \left. -\cos x \right|_a^b = \cos a - \cos b; \quad \int_a^b \cos x dx = \left. \sin x \right|_a^b = \sin b - \sin a;$$

Nếu hàm số $y=\frac{1}{\sin^2 x}$ liên tục trên $[a;b]$, ta có: $\int_a^b \frac{1}{\sin^2 x} dx = \left. -\cot x \right|_a^b = \cot a - \cot b$;

Nếu hàm số $y=\frac{1}{\cos^2 x}$ liên tục trên $[a;b]$, ta có: $\int_a^b \frac{1}{\cos^2 x} dx = \left. \tan x \right|_a^b = \tan b - \tan a$.

d) Tích phân hàm số mũ

Với $a>0, a \neq 1$, ta có: $\int_a^b a^x dx = \left. \frac{a^x}{\ln a} \right|_a^b = \frac{a^b-a^a}{\ln a}$.

---

**7. TÍCH PHÂN CỦA HÀM SỐ $f(ax+b) \quad (a \neq 0)$**

Ta đã biết: Nếu hàm số $f(x)$ có một nguyên hàm là $F(x)$ thì một nguyên hàm của hàm số $f(ax+b)$ là $\frac{1}{a}F(ax+b)+C$.

Từ đó ta dễ dàng chứng minh bổ đề sau: 


![Bổ đề tích phân hàm số hợp](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd22_p0323_fig_1.png)



---

**B. VÍ DỤ LUYỆN TẬP**

**(Ví dụ 1.)** Xét hai hàm số $f(x), g(x)$ là hàm số liên tục, có $F(x), G(x)$ lần lượt là nguyên hàm của $f(x), g(x)$. Xét các mệnh đề sau:

(i). $F(x)+G(x)$ là một nguyên hàm của hàm số $f(x)+g(x)$.

(ii). $kF(x)$ là một nguyên hàm của hàm số $kf(x)$ với $k \in \mathbb{R}$.

(iii). $F(x).G(x)$ là một nguyên hàm của hàm số $f(x).g(x)$.

**Ví dụ 2.** Biết trên $\mathbb{R}$ thì $\int f(x) \text{d}x = 4x^3 + 3x^2 + C$. Tìm hàm số $f(x)$ 
 A. $f(x) = 12x^2 + 6x + C$. 
 B. $f(x) = x^4 + x^3 + C$. 
 C. $f(x) = 12x^2 + 6x$. 
 D. $f(x) = x^4 + x^3$. 
 *Lời giải - Chọn C* 
 Theo định nghĩa, ta có $\int f(x) \text{d}x = F(x) + C$, tức là $[F(x)+C]' = f(x)$. 
 Áp dụng vào bài toán, suy ra ta có được $f(x) = [4x^3 + 3x^2 + C]' = 12x^2 + 6x$. 

 **Ví dụ 3.** Cho hàm số $y = f(x)$ thỏa mãn $f'(x) = (x+1)e^x$ với mọi $x \in \mathbb{R}$ và $\int f(x) \text{d}x = (ax+b)e^x + C$, với $a, b, C$ là các hằng số. Tính tích $ab$. 
 Đáp số: ................................. 
 *Lời giải - Chọn -1* 
 Theo giả thiết, ta có $[(ax+b)e^x + C]' = f(x) \Rightarrow f(x) = ae^x + (ax+b)e^x$. 
 Suy ra $f'(x) = ae^x + ae^x + (ax+b)e^x = (ax+2a+b)e^x = (x+1)e^x$. 
 Do đó $\begin{cases} a=1 \\ 2a+b=1 \end{cases} \Leftrightarrow \begin{cases} a=1 \\ b=-1 \end{cases}$. Vậy tích $ab = -1$. 

 **Ví dụ 4.** $\int \sin^2\left(\frac{x}{2}\right) \text{d}x$ bằng: 
 A. $\frac{x - \cos x}{2} + C$. 
 B. $\frac{x + \sin x}{2} + C$. 
 C. $\frac{x + \cos x}{2} + C$. 
 D. $\frac{x - \sin x}{2} + C$. 
 *Lời giải - Chọn D* 
 Ta có $\int \sin^2\left(\frac{x}{2}\right) \text{d}x = \int \frac{1-\cos x}{2} \text{d}x = \frac{1}{2}\int \text{d}x - \frac{1}{2}\int \cos x \text{d}x = \frac{x - \sin x}{2} + C$. 

 **Ví dụ 5.** Biết $F(x)$ là một nguyên hàm của hàm số $f(x) = e^{x+\ln 10}$ và thỏa mãn $F(1) = e, F(0) = a+be \quad (a, b \in \mathbb{Q})$. Giá trị của $a+b$ là:

Ta có $F(x)=\int f(x)dx=\int e^{x+\ln 10}dx=\int 10e^xdx=10\int e^xdx=10(e^x+C)$.

$F(1)=e\Leftrightarrow 10(e+C)=e\Leftrightarrow 10C=-9e$.

$\Rightarrow F(x)=10e^x-9e\Rightarrow F(0)=10-9e$.

Vậy $a=10$, $b=-9$ và $a+b=10-9=1$.

**Ví dụ 6.** Cho hàm số $y=f(x)$ có đạo hàm liên tục trên $\mathbb{R}$ và thỏa mãn các điều kiện

$f'(x)=f(x)+e^x\cos x\;\forall x\in\mathbb{R};\;f(0)=0$.

Tìm số nghiệm thuộc đoạn $[-222;222]$ của phương trình $f(x)=0$?

**Đáp số:** ...................................................

*Lời giải:*

Ta có: $e^{-x}f'(x)-e^{-x}f(x)=\cos x\Leftrightarrow [f(x)e^{-x}]'=\cos x$, lấy nguyên hàm hai vế, ta được:

$f(x)e^{-x}=\sin x+C$.

Mà $f(0)=0$ nên thay $x=0$ vào, ta có $\sin 0+C=0\Leftrightarrow C=0$.

Do đó $f(x).e^{-x}=\sin x\Leftrightarrow f(x)=e^x.\sin x$.

Phương trình $f(x)=0\Leftrightarrow e^x.\sin x=0\Leftrightarrow \sin x=0\Leftrightarrow x=k\pi\;(k\in\mathbb{Z})$.

Với $-222\le x\le 222$, ta có $-222\le k\pi\le 222\Leftrightarrow-\frac{222}{\pi}\le k\le\frac{222}{\pi}$.

Vì $k\in\mathbb{Z}$ nên $k\in\{-70;-69;-68;...;70\}$, do đó phương trình có $141$ nghiệm.

**Ví dụ 7.** Tính: $\int_{0}^{1}(2x-1)^{10}dx$

*Lời giải:*

Xét hàm số $f(x)=x^{10}$, ta có $f(2x-1)=(2x-1)^{10}$.

Do đó $I=\int_{0}^{1}f(2x-1)dx=\frac{1}{2}\int_{-1}^{1}f(x)dx=\frac{1}{2}\int_{-1}^{1}x^{10}dx=\frac{1}{2}\left.\frac{x^{11}}{11}\right|_{-1}^{1}=\frac{1}{22}(1-(-1))=\frac{1}{11}$.

**Ví dụ 8.** Dùng ý nghĩa hình học của tích phân để tính $\int_{0}^{2}\sqrt{4-x^2}dx$.

*Lời giải:*

Ta có: $y=\sqrt{4-x^2}\Leftrightarrow\begin{cases} y^2=4-x^2 \\ y\ge 0 \end{cases}\Leftrightarrow\begin{cases} x^2+y^2=4 \\ y\ge 0 \end{cases}$.

<!-- FIGURE_1 -->

Vậy đồ thị hàm số $y=\sqrt{4-x^2}$ là phương trình nửa phía trên trục hoành của đường tròn tâm tại gốc tọa độ $O$ và bán kính bằng $2$. Do đó, tích phân cần tính là diện tích của $\frac{1}{4}$ của hình tròn có bán kính bằng $2$.

Vậy diện tích cần tính là $S=\frac{1}{4}\cdot 2^2\pi=\pi$. Vậy $\int_{0}^{2}\sqrt{4-x^2}dx=\pi$.

**Ví dụ 9.** Một xe ô tô đang chạy với vận tốc $108\text{ km/h}$ thì người lái xe bất ngờ phát hiện chướng ngại vật trên đường cách đó $80\text{m}$. Người lái xe phản ứng một giây sau đó bằng cách đạp phanh khẩn cấp. Kể từ thời điểm này, ô tô chuyển động chậm dần đều với vận tốc

$v(t)=-10t+30\;(m/s)$

in trong đó $t$ tính bằng giây kể từ lúc đạp phanh. Gọi $s(t)$ là quãng đường xe ô tô đi được trong $t$ (giây) kể từ lúc đạp phanh.

a) Lập công thức biểu diễn hàm số $s(t)$.

b) Thời gian kể từ lúc đạp phanh đến khi xe ô tô dừng hẳn là bao nhiêu giây?

c) Quãng đường xe ô tô đã di chuyển kể từ lúc người lái xe phát hiện chướng ngại vật trên đường đến khi xe ô tô dừng hẳn là bao nhiêu mét? Xe ô tô liệu có gặp tai nạn do va chạm với chướng ngại vật trên đường hay không?

*Lời giải:*

a) Ta biết công thức tính quãng đường $s(t)$ là một nguyên hàm của $v(t)$

Xét $\int(-10t+30)dt=-5t^2+30t+C$.

Vì $s(t)$ là quãng đường ô tô đi được trong $t(s)$ từ lúc đạp phanh nên $s(0)=0\Rightarrow C=0$.

Vậy $s(t)=-5t^2+30t$.

b) Xe ô tô dừng hẳn khi $v(t)=0$ tương đương $-10t+30=0$ tương đương $t=3$.

Thời gian kể từ lúc đạp phanh đến lúc ô tô dừng hẳn là $3$ giây.

c) Đổi $108\text{ km/h}=30\text{ m/s}$

Quãng đường ô tô di chuyển được kể từ lúc phát hiện chướng ngại vật đến lúc bắt đầu đạp phanh: $s_1=vt=30.1=30(\text{m})$

Quãng đường ô tô di chuyển được kể từ lúc bắt đầu đạp phanh đến lúc dừng hẳn là: $s_2=s(3)=-5.3^2+30.3=45(\text{m})$.

Vậy đồ thị hàm số $y=\sqrt{4-x^2}$ là phương trình nửa phía trên trục hoành của đường tròn tâm tại gốc tọa độ $O$ và bán kính bằng $2$. Do đó, tích phân cần tính là diện tích của $\frac{1}{4}$ của hình tròn có bán kính bằng $2$.

Vậy diện tích cần tính là $S=\frac{1}{4}\cdot 2^2\pi=\pi$.

Vậy $\int\limits_0^2\sqrt{4-x^2}\text{d}x=\pi$.



![Đồ thị nửa đường tròn](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd22_p0326_fig_1.png)



**Ví dụ 9:** Một xe ô tô đang chạy với vận tốc $100\text{ km/h}$ thì người lái xe bất ngờ phát hiện chướng ngại vật trên đường cách đó $80\text{ m}$. Người lái xe phản ứng một giây sau đó bằng cách đạp phanh khẩn cấp. Kể từ thời điểm này, ô tô chuyển động chậm dần đều với vận tốc
$$v(t)=-10t+30\text{ (m/s)}$$
trong đó $t$ tính bằng giây kể từ lúc đạp phanh. Gọi $s(t)$ là quãng đường xe ô tô đi được trong $t$ (giây) kể từ lúc đạp phanh.

a) Lập công thức biểu diễn hàm số $s(t)$.

b) Thời gian kể từ lúc đạp phanh đến khi xe ô tô dừng hẳn là bao nhiêu giây?

c) Quãng đường xe ô tô đã di chuyển kể từ lúc người lái xe phát hiện chướng ngại vật trên đường đến khi xe ô tô dừng hẳn là bao nhiêu mét? Xe ô tô có gặp tai nạn do va chạm với chướng ngại vật trên đường hay không?

*Lời giải:*

a) Ta biết công thức tính quãng đường $s(t)$ là một nguyên hàm của $v(t)$.

Xét $\int (-10t+30)\text{d}t=-5t^2+30t+C$.

Vì $s(t)$ là quãng đường ô tô đi được trong $t\text{ (s)}$ từ lúc đạp phanh nên $s(0)=0\Rightarrow C=0$.

Vậy $s(t)=-5t^2+30t$.

b) Xe ô tô dừng hẳn khi $v(t)=0$ tương đương $-10t+30=0$ tương đương $t=3$.

Thời gian kể từ lúc đạp phanh đến lúc ô tô dừng hẳn là $3\text{ giây}$.

c) Đổi $108\text{ km/h}=30\text{ m/s}$.

Quãng đường ô tô di chuyển được kể từ lúc phát hiện chướng ngại vật đến lúc bắt đầu đạp phanh: $s_1=vt=30.1=30\text{ (m)}$.

Quãng đường ô tô di chuyển được kể từ lúc bắt đầu đạp phanh đến lúc dừng hẳn là:
$$s_2=s(3)=-5.3^2+30.3=45\text{ (m)}$$.