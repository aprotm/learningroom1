# CHUYÊN ĐỀ 21: PHƯƠNG TRÌNH MẶT CẦU - GÓC VÀ KHOẢNG CÁCH

> **Mã bài học:** `LEMP_CD21` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 305 - 311

---

### 1. PHƯƠNG TRÌNH MẶT CẦU



![Mặt cầu tâm I bán kính R trong không gian Oxyz](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0305_fig_1.png)



Trong không gian $Oxyz$, mặt cầu $(S)$ tâm $I(a;b;c)$, bán kính $R$ có phương trình là:
$$(x-a)^2 + (y-b)^2 + (z-c)^2 = R^2$$

* **Nhận xét:** Phương trình $x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$, với $a^2 + b^2 + c^2 - d > 0$ là phương trình của mặt cầu tâm $I(a;b;c)$, bán kính $R = \sqrt{a^2 + b^2 + c^2 - d}$.

### 2. CÔNG THỨC TÍNH GÓC GIỮA HAI ĐƯỜNG THẲNG



![Góc giữa hai đường thẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0305_fig_2.png)



Trong không gian $Oxyz$, cho hai đường thẳng $\Delta$ và $\Delta'$ tương ứng có vecto chỉ phương $\vec{u} = (a;b;c)$ và $\vec{u}' = (a';b';c')$. Khi đó:
$$\cos(\Delta, \Delta') = \left|\cos(\vec{u}, \vec{u}')\right| = \frac{|aa' + bb' + cc'|}{\sqrt{a^2 + b^2 + c^2} \cdot \sqrt{a'^2 + b'^2 + c'^2}}$$

3. CÔNG THỨC TÍNH GÓC GIỮA ĐƯỜNG THẲNG VÀ MẶT PHẲNG



![Góc giữa đường thẳng và mặt phẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0306_fig_1.png)



Trong không gian $Oxyz$, cho đường thẳng $\Delta$ có vecto chỉ phương $\vec{u} = (a; b; c)$ và mặt phẳng $(P)$ có vecto pháp tuyến $\vec{n} = (A; B; C)$. Khi đó
$$\sin(\Delta, (P)) = |\cos(\vec{u}, \vec{n})| = \frac{|aA + bB + cC|}{\sqrt{a^2 + b^2 + c^2} \cdot \sqrt{A^2 + B^2 + C^2}}$$

4. CÔNG THỨC TÍNH GÓC GIỮA HAI MẶT PHẲNG



![Góc giữa hai mặt phẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0306_fig_2.png)



Trong không gian $Oxyz$, cho hai mặt phẳng $(P), (Q)$ tương ứng có các vecto pháp tuyến là $\vec{n} = (a; b; c), \vec{n}' = (a'; b'; c')$. Khi đó
$$\cos((P), (Q)) = |\cos(\vec{n}, \vec{n}')| = \frac{|aa' + bb' + cc'|}{\sqrt{a^2 + b^2 + c^2} \cdot \sqrt{{a'}^2 + {b'}^2 + {c'}^2}}$$

5. MỘT SỐ LƯU Ý

a) Tọa độ chân đường phân giác trong một tam giác



![Tọa độ chân đường phân giác](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0306_fig_3.png)



Cho tam giác $ABC$, phân giác trong $AD (D \in BC)$. Khi đó:

* $\frac{DB}{DC} = \frac{AB}{AC} \Rightarrow D$ chia $BC$ theo tỉ số $k = -\frac{AB}{AC}$.

* Xét không gian $Oxyz$, với $B(x_B; y_B; z_B)$ và $C(x_C; y_C; z_C)$ thì
$$D\left(\frac{x_B - kx_C}{1-k}; \frac{y_B - ky_C}{1-k}; \frac{z_B - kz_C}{1-k}\right)$$

b) Phương trình đường phân giác trong và phân giác ngoài góc $A$ của tam giác $ABC$

* Cho $\triangle ABC$ đã biết tọa độ các đỉnh. Viết phương trình đường phân giác trong và ngoài của góc $A$

* Phân giác trong $At$:
$$\left\{\begin{array}{l}\text{Qua } A\\ \text{VTCP: } \vec{u} = \dfrac{\overline{AB}}{\overline{AB}} + \dfrac{\overline{AC}}{\overline{AC}}\end{array}\right.$$

* Phân giác ngoài $At'$:
$$\left\{\begin{array}{l}\text{Qua } A\\ \text{VTCP: } \vec{u} = \dfrac{\overline{AB}}{\overline{AB}} - \dfrac{\overline{AC}}{\overline{AC}}\end{array}\right.$$

## 6. KHOẢNG CÁCH TỪ MỘT ĐIỂM TỚI MỘT MẶT PHẲNG

Khoảng cách từ điểm $M_0(x_0; y_0; z_0)$ đến mặt phẳng $(P): A{x} + By + Cz + D = 0 (A^2 + B^2 + C^2 > 0)$ được tính theo công thức:
$$d(M_0, (P)) = \dfrac{|Ax_0 + By_0 + Cz_0 + D|}{\sqrt{A^2 + B^2 + C^2}}$$

* Lưu ý 1: Khoảng cách từ điểm $M(x_M; y_M; z_M)$ lên các mặt phẳng tọa độ:
* $d(M; (Oxy)) = |z_M|$
* $d(M; (Oyz)) = |x_M|$
* $d(M; (Ozx)) = |y_M|$

* Lưu ý 2: Xét hai mặt phẳng song song:
$(P): ax + by + cz + d = 0$ và $(Q): ax + by + cz + d' = 0$

Khoảng cách giữa $(P)$ và $(Q)$ là: $d((P), (Q)) = \dfrac{|d - d'|}{\sqrt{a^2 + b^2 + c^2}}$

## 7. TÍNH CHẤT MỞ RỘNG CỦA TÍCH CÓ HƯỚNG CỦA HAI VECTƠ

Cho hai vectơ $\vec{u} = (x_1, y_1, z_1)$ và $\vec{v} = (x_2, y_2, z_2)$. Tích có hướng của hai vectơ $\vec{u}$ và $\vec{v}$ là một vectơ, được kí hiệu: $[\vec{u}, \vec{v}]$ và được xác định:
$$[\vec{u}, \vec{v}] = \left( \begin{vmatrix} y_1 & z_1 \\ y_2 & z_2 \end{vmatrix}, \begin{vmatrix} z_1 & x_1 \\ z_2 & x_2 \end{vmatrix}, \begin{vmatrix} x_1 & y_1 \\ x_2 & y_2 \end{vmatrix} \right)$$

Công thức tính độ dài tích có hướng của hai vectơ: $|[\vec{u}, \vec{v}]| = |\vec{u}|.|\vec{v}|.\sin(\vec{u}, \vec{v})$



![Minh họa tích có hướng của hai vectơ và hình học không gian](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0307_fig_1.png)

- Hệ quả: Diện tích hình bình hành: $S = |[\vec{AB}, \vec{AD}]|$
- Hệ quả: Cho khối hộp $ABCD.A'B'C'D'$. Khi đó $V = |[\vec{AB}, \vec{AD}].\vec{AA'}|$

### 8. KHOẢNG CÁCH TỪ MỘT ĐIỂM TỚI MỘT ĐƯỜNG THẲNG



![Khoảng cách từ điểm tới một đường thẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0308_fig_1.png)



Cho điểm $M(x_M; y_M; z_M)$ và đường thẳng $\Delta: \begin{cases} M'(x_0; y_0; z_0) \\ \text{VTCP: } \vec{u} = (a; b; c) \end{cases}$

Khoảng cách từ điểm $M$ đến đường thẳng $\Delta$ được tính bởi: $d(M; \Delta) = \frac{|[\vec{u}, \vec{MM'}]|}{|\vec{u}|}$

### 9. KHOẢNG CÁCH GIỮA HAI ĐƯỜNG THẲNG CHÉO NHAU



![Khoảng cách giữa hai đường thẳng chéo nhau](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0308_fig_2.png)



Cho đường thẳng $d$ đi qua $M$ và có vecto chỉ phương $\vec{u}$; đường thẳng $d'$ đi qua điểm $M'$ và có vecto chỉ phương $\vec{u'}$. Khi đó khoảng cách giữa hai đường thẳng $d$ và $d'$ được tính bởi:
$$d = \frac{|[\vec{u}, \vec{u'}].\vec{MM'}|}{|[\vec{u}, \vec{u'}]|}$$

### 10. TÂM TỈ CỰ

Cho 3 điểm $A, B, C$ (có thể cho 2 điểm hoặc $n$ điểm trong trường hợp tổng quát). Điểm $I$ gọi là tâm tỉ cự của hệ 3 điểm $A, B, C$ gắn với các hệ số $\alpha, \beta, \gamma$ ($\alpha + \beta + \gamma \neq 0$):

1) Tọa độ điểm $I$ thỏa mãn $\alpha \vec{IA} + \beta \vec{IB} + \gamma \vec{IC} = \vec{0} \Rightarrow \begin{cases} x_I = \frac{\alpha x_A + \beta x_B + \gamma x_C}{\alpha + \beta + \gamma} \\ y_I = \frac{\alpha y_A + \beta y_B + \gamma y_C}{\alpha + \beta + \gamma} \\ z_I = \frac{\alpha z_A + \beta z_B + \gamma z_C}{\alpha + \beta + \gamma} \end{cases}$

2) Với mọi điểm $M$, ta đều có
$$\left\{\begin{array}{l}\alpha\overrightarrow{MA}+\beta\overrightarrow{MB}+\gamma\overrightarrow{MC}=(\alpha+\beta+\gamma)\overline{MI}\\ \alpha MA^2+\beta MB^2+\gamma MC^2=(\alpha+\beta+\gamma)MI^2+\alpha IA^2+\beta IB^2+\gamma IC^2\end{array}\right.$$
Đặc biệt: Nếu $\alpha=\beta=\gamma=1$ thì $M$ là trọng tâm $\Delta ABC$.

**Ví dụ 1.** Trong không gian $Oxyz$, cho mặt phẳng $2x-2y-z+9=0$ và mặt cầu $(S):(x-3)^2+(y+2)^2+(z-1)^2=100$. Tìm tọa độ điểm $M$ nằm trên mặt cầu $(S)$ sao cho khoảng cách từ điểm $M$ đến mặt phẳng $(P)$ đạt giá lớn nhất.

*(A)* $M\left(\frac{-29}{3};\frac{26}{3};\frac{-7}{3}\right)$
*(B)* $M\left(\frac{11}{3};\frac{14}{3};\frac{-13}{3}\right)$
*(C)* $M\left(\frac{-11}{3};\frac{14}{3};\frac{13}{3}\right)$
*(D)* $M\left(\frac{29}{3};\frac{-26}{3};\frac{-7}{3}\right)$

*Lời giải - Chọn D*

Mặt cầu $(S)$ có tâm $I(3;-2;1)$ và bán kính $R=10$. Khoảng cách từ $I$ đến mặt phẳng $(P)$ là $d(I;(P))=6<R$ nên $(P)$ cắt $(S)$.

Nhận xét: Khoảng cách từ $M$ thuộc $(S)$ đến $(P)$ nhỏ nhất $\Rightarrow M\in d$ với $d$ đi qua $I$ và vuông góc với $(P)$. Đường thẳng $d$ qua tâm $I(3;-2;1)$ và nhận $\vec{n}_p=(2;-2;-1)$ làm vecto chỉ phương nên có phương trình $d:\left\{\begin{array}{l}x=3+2t\\y=-2-2t\\z=1-t\end{array}\right.$. Ta có $M\in(d)\Rightarrow M(3+2t;-2-2t;1-t)$

Mặt khác: $M\in(S)\Rightarrow(3+2t-3)^2+(-2-2t+2)^2+(1-t-1)^2=100$

$$\Leftrightarrow\left[\begin{array}{l}t=\frac{10}{3}\Rightarrow M_1\left(\frac{29}{3};\frac{-26}{3};\frac{-7}{3}\right)\\t=-\frac{10}{3}\Rightarrow M_2\left(-\frac{11}{3};\frac{14}{3};\frac{13}{3}\right)\end{array}\right.$$

Thử lại ta thấy $d(M_1,(P))>d(M_2,(P))$ nên $M_1\left(\frac{29}{3};\frac{-26}{3};\frac{-7}{3}\right)$ thoả yêu cầu bài toán.

**Ví dụ 2.** Trong không gian $Oxyz$, cho hai điểm $A(-1;0;1)$, $B(1;-2;3)$ và điểm $M$ thỏa mãn $\overline{MA}\overline{MB}=1$, điểm $N$ thuộc mặt phẳng $(P): 2x-y+2z+4=0$. Tìm giá trị nhỏ nhất độ dài $MN$

*(A)* $5$.
*(B)* $1$.
*(C)* $3$.
*(D)* $2$.

**Giải – Chọn B**

Gọi $M(x;y;z)$, suy ra $\overline{MA} = (x+1; y; z-1)$, $\overline{MB} = (x-1; y+2; z-3)$.

Ta có $\overline{MA}\cdot\overline{MB} = 1 \Leftrightarrow (x+1)(x-1) + y(y+2) + (z-1)(z-3) = 1$

$\Leftrightarrow x^2 + (y+1)^2 + (z-2)^2 = 4$.

Do đó $M \in (S)$ với $(S)$ là mặt cầu tâm $I(0;-1;2)$, bán kính $R=2$.

Vì $d(M;(P)) = 3 > R = 2$ nên $(P)$ không cắt mặt cầu $(S)$.

Khi đó $M \in (S)$ và $N \in (P)$ sao cho $MN$ nhỏ nhất khi và chỉ khi

$MN = d(I;(P)) - R = 3 - 2 = 1$.

**Ví dụ 3.** Trong không gian với hệ tọa độ $Oxyz$ cho ba điểm $A(2;0;1), B(1;0;0), C(1;1;1)$ và mặt phẳng $(P): x+y+z-2=0$. Tính bán kính của mặt cầu đi qua ba điểm $A, B, C$ và có tâm thuộc mặt phẳng $(P)$.

**Đáp số:** ............................

**Giải – Chọn 1**

$I(x;y;z)$ là tâm mặt cầu cần tìm $\Leftrightarrow I \in (P)$ và $IA = IB = IC$

Ta có: $IA^2 = (x-2)^2 + y^2 + (z-1)^2$; $IB^2 = (x-1)^2 + y^2 + z^2$;

$IC^2 = (x-1)^2 + (y-1)^2 + (z-1)^2$.

Suy ra hệ phương trình:

$$\begin{cases} x+y+z-2=0 \\ IA^2 = IB^2 \\ IB^2 = IC^2 \end{cases} \Leftrightarrow \begin{cases} x+y+z=2 \\ x+z=2 \\ y+z=1 \end{cases} \Leftrightarrow x=z=1; y=0.$$

$R = IA = 1 \Rightarrow$ Phương trình mặt cầu là $(x-1)^2 + y^2 + (z-1)^2 = 1$.

**Ví dụ 4.** Một hình tam giác có tọa độ các đỉnh lần lượt là $A(4;0;0), B(0;4;0), C(0;0;2)$. Trên hình tam giác này có một lỗ tròn bao quanh tâm $M'(1;1;1)$ có bán kính $r'=1$. Một quả bóng $K$ dạng hình cầu có bán kính $r=\sqrt{10}$ được đặt cố định trong lỗ này. Khi đó tâm $M$ của quả bóng có tọa độ $(a;b;c)$ thì $a+b+c$ bằng bao nhiêu? (kết quả làm tròn tới hàng đơn vị)?



![Minh họa hình học Ví dụ 4](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd21_p0310_fig_1.png)

Phương trình mặt phẳng $(ABC)$:
$$\frac{x}{4}+\frac{y}{4}+\frac{z}{2}=1 \Leftrightarrow x+y+2z=4$$
$$\Rightarrow M' \in (ABC) \Rightarrow MM' = \sqrt{r^2-r'^2}=3$$
$$\overline{MM'} = k \vec{n}_{ABC} = k(1;1;2) \Rightarrow MM' = |k|\sqrt{6}=3 \Rightarrow k=\pm \frac{\sqrt{6}}{2}$$
$M$ và $O$ nằm khác phía so với $(ABC) \Rightarrow x_M+y_M+2z_M-4>0$
$$M\left(1-k;1-k;1-2k\right) \Rightarrow k<0 \Rightarrow k=-\frac{\sqrt{6}}{2} \Rightarrow M\left(1+\frac{\sqrt{6}}{2};1+\frac{\sqrt{6}}{2};1+\sqrt{6}\right)$$
$$\Rightarrow a+b+c=3+2\sqrt{6}\approx 8$$

**Ví dụ 5.** Tại buổi lễ tri ân và trưởng thành cho học sinh khối 12, khi kết thúc buổi lễ, một học sinh đại diện đã thả một khinh khí cầu với khát vọng bay cao và vươn xa. Trong không gian với hệ tọa độ $Oxyz$, mỗi đơn vị trên trục ứng với $1\text{ m}$, giả sử khinh khí cầu là mặt cầu $(S)$ có phương trình: $(x-1)^2+(y-2)^2+(z-10)^2=2$. Cùng thời điểm đó có ba chiếc flycam $A, B, C$ cách nhau $3\text{ m}, 4\text{ m}, 5\text{ m}$ và tạo thành tam giác $ABC$ có ba cạnh tiếp xúc với mặt cầu $(S)$, biết rằng mặt phẳng $(ABC)$ song song với mặt phẳng $(P): 2x-y+2z-17=0$ và có phương trình dạng $2x+ay+bz+c=0$. Tổng giá trị của $T=a+b+c$ là bao nhiêu.

*Lời giải:*

Vì mặt phẳng $(ABC)$ song song với $(P) \Rightarrow \begin{cases} a=-1 \\ b=2 \end{cases}$.

Ba chiếc flycam $A, B, C$ cách nhau $3\text{ m}, 4\text{ m}, 5\text{ m}$ và tạo thành tam giác $ABC$ có ba cạnh tiếp xúc với mặt cầu $(S) \Rightarrow$ giao tuyến của mặt cầu $(S)$ và mặt phẳng $(ABC)$ là đường tròn nội tiếp tam giác $ABC$.

Ta có: $S_{ABC} = pr$ với $p = \frac{AB+BC+CA}{2}$ và $r$ là bán kính đường tròn nội tiếp $\Delta ABC$.
$$\Rightarrow r = \frac{\frac{1}{2}.3.4}{\frac{1}{2}(3+4+5)}=1.$$

Gọi $I(1;2;10)$ là tâm mặt cầu $(S)$.
Ta có $R^2 = d^2(I,(ABC))+r^2 \Rightarrow d(I,(ABC)) = \sqrt{R^2-r^2} = \sqrt{2-1^2}=1$.
$$\Rightarrow \frac{|2.1-2+2.10+c|}{\sqrt{2^2+1^2+2^2}}=1 \Rightarrow \begin{cases} c=-17 (loại) \\ c=-23 \end{cases}$$
$$\Rightarrow T=a+b+c=-1+2-23=-22.$$