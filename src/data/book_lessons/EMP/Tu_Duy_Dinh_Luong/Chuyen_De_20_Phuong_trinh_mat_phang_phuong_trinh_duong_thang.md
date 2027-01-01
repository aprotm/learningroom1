# CHUYÊN ĐỀ 20: PHƯƠNG TRÌNH MẶT PHẲNG - PHƯƠNG TRÌNH ĐƯỜNG THẲNG

> **Mã bài học:** `LEMP_CD20` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 291 - 298

---

### 1. VECTƠ PHÁP TUYẾN VÀ CẶP VECTƠ CHỈ PHƯƠNG CỦA MẶT PHẮNG

**Vectơ pháp tuyến**

Cho mặt phẳng $(P)$. Nếu vectơ $\vec{n}$ khác $\vec{0}$ và có giá vuông góc với mặt phẳng $(P)$ thì $\vec{n}$ được gọi là vectơ pháp tuyến của mặt phẳng $(P)$.

**Cặp vectơ chỉ phương**

Cho mặt phẳng $(P)$. Hai vectơ không cùng phương có giá song song hoặc nằm trong mặt phẳng $(P)$ được gọi là cặp vectơ chỉ phương của mặt phẳng $(P)$.

Xác định vectơ pháp tuyến của mặt phẳng khi biết cặp vectơ chỉ phương



![Xác định vectơ pháp tuyến từ cặp vectơ chỉ phương](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd20_p0291_fig_1.png)



Nếu hai vectơ $\bar{a}=(a_1;a_2;a_3), \bar{b}=(b_1;b_2;b_3)$ là cặp vectơ chỉ phương của mặt phẳng $(P)$ thì $\vec{n}=[\vec{a},\vec{b}]=(a_2b_3-a_3b_2;a_3b_1-a_1b_3;a_1b_2-a_2b_1)=\left(\left|\begin{matrix}a_2&a_3\\b_2&b_3\end{matrix}\right|;\left|\begin{matrix}a_3&a_1\\b_3&b_1\end{matrix}\right|;\left|\begin{matrix}a_1&a_2\\b_1&b_2\end{matrix}\right|\right)$

là một vectơ pháp tuyến của mặt phẳng $(P)$.

### 2. PHƯƠNG TRÌNH TỔNG QUÁT CỦA MẶT PHẮNG

Phương trình $Ax+By+Cz+D=0$ ($A,B,C$ không đồng thời bằng $0$) là phương trình tổng quát của mặt phẳng. Hệ số $D$ gọi là hệ số tự do của phương trình tổng quát.

### 3. PHƯƠNG TRÌNH MẶT CHẮN

Mặt phẳng đi qua ba điểm $A(a;0;0), B(0;b;0)$ và $C(0;0;c)$ với $abc \neq 0$ có phương trình là: $\frac{x}{a}+\frac{y}{b}+\frac{z}{c}=1$.

Phương trình đó còn được gọi là phương trình mặt phẳng theo đoạn chắn.

a. Điều kiện song song của hai mặt phẳng

Cho mặt phẳng $(P_1)$ có phương trình tổng quát $A_1x + B_1y + C_1z + D_1$ và mặt phẳng $(P_2)$ có phương trình tổng quát $A_2x + B_2y + C_2z + D_2 = 0$.



![Minh họa điều kiện song song của hai mặt phẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd20_p0292_fig_1.png)



Gọi $\vec{n}_1 = (A_1; B_1; C_1)$, $\vec{n}_2 = (A_2; B_2; C_2)$ lần lượt là vecto pháp tuyến của hai mặt phẳng $(P_1)$ và $(P_2)$. Khi đó: $(P_1) \parallel (P_2)$ khi và chỉ khi tồn tại số thực $k \neq 0$ sao cho $\begin{cases} \vec{n}_1 = k\vec{n}_2 \\ D_1 \neq kD_2 \end{cases}$.

**Chú ý:**

* Trong trường hợp $A_2B_2C_2D_2 \neq 0$ thì $(P_1) \parallel (P_2) \Leftrightarrow \frac{A_1}{A_2} = \frac{B_1}{B_2} = \frac{C_1}{C_2} \neq \frac{D_1}{D_2}$.

* Trong trường hợp $A_2B_2C_2D_2 \neq 0$ thì $(P_1) = (P_2) \Leftrightarrow \frac{A_1}{A_2} = \frac{B_1}{B_2} = \frac{C_1}{C_2} = \frac{D_1}{D_2}$.

* $(P_1)$ và $(P_2)$ cắt nhau khi và chỉ khi $\vec{n}_1$ và $\vec{n}_2$ không cùng phương.

b. Điều kiện vuông góc của hai mặt phẳng



![Minh họa điều kiện vuông góc của hai mặt phẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd20_p0292_fig_2.png)

Cho mặt phẳng $(P_1)$ có phương trình tổng quát là $A_1x+B_1y+C_1z+D_1=0$ và mặt phẳng $(P_2)$ có phương trình tổng quát là $A_2x+B_2y+C_2z+D_2=0$. Khi đó:
$$(P_1) \perp (P_2) \Leftrightarrow A_1A_2+B_1B_2+C_1C_2=0$$

### 5. KHOẢNG CÁCH TỪ MỘT ĐIỂM ĐẾN MỘT MẶT PHẲNG



![Khoảng cách từ điểm đến mặt phẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd20_p0293_fig_1.png)



Khoảng cách từ điểm $M_0(x_0;y_0;z_0)$ đến mặt phẳng $(P): A{x}+By+Cz+D=0$ ($A^2+B^2+C^2>0$)
được tính theo công thức: $d(M_0,(P))=\dfrac{|A{x}_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}$

### 6. VECTƠ CHỈ PHƯƠNG CỦA ĐƯỜNG THẲNG

Cho đường thẳng $\Delta$ và vecto $\vec{u}$ khác $\vec{0}$. Vecto $\vec{u}$ được gọi là vecto chỉ phương của đường thẳng $\Delta$ nếu giá của $\vec{u}$ song song hoặc trùng với $\Delta$.

### 7. PHƯƠNG TRÌNH THAM SỐ CỦA ĐƯỜNG THẲNG



![Phương trình tham số của đường thẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd20_p0293_fig_2.png)



Hệ phương trình $\begin{cases} x=x_0+at \\ y=y_0+bt \\ z=z_0+ct \end{cases}$, trong đó $a, b, c$ không đồng thời bằng $0$, $t$ là tham số, được gọi là phương trình tham số của đường thẳng $\Delta$ đi qua $M_0(x_0;y_0;z_0)$ và có vecto chỉ phương $\vec{u}=(a;b;c)$.

### 8. PHƯƠNG TRÌNH CHÍNH TẮC CỦA ĐƯỜNG THẲNG

Nếu $abc \neq 0$ thì hệ phương trình $\dfrac{x-x_0}{a}=\dfrac{y-y_0}{b}=\dfrac{z-z_0}{c}$ được gọi là phương trình chính tắc của đường thẳng $\Delta$ đi qua $M(x_0;y_0;z_0)$ và có vecto chỉ phương $\vec{u}=(a;b;c)$.

## 9. LẬP PHƯƠNG TRÌNH ĐƯỜNG THẲNG ĐI QUA HAI ĐIỂM CHO TRƯỚC

Đường thẳng $\Delta$ đi qua hai điểm $A(x_0; y_0; z_0), B(x_1; y_1; z_1)$ có:

Phương trình tham số là $\begin{cases} x = x_0 + (x_1 - x_0)t \\ y = y_0 + (y_1 - y_0)t \\ z = z_0 + (z_1 - z_0)t \end{cases}$ ($t$ là tham số).

Phương trình chính tắc là: $\dfrac{x - x_0}{x_1 - x_0} = \dfrac{y - y_0}{y_1 - y_0} = \dfrac{z - z_0}{z_1 - z_0}$ (với $x_0 \neq x_1, y_0 \neq y_1, z_0 \neq z_1$).

## 10. VỊ TRÍ TƯƠNG ĐỐI CỦA HAI ĐƯỜNG THẲNG

### Khái niệm về hai vectơ cùng phương, ba vectơ đồng phẳng

Trong không gian, hai vectơ được gọi là cùng phương nếu các giá của chúng cùng song song với một đường thẳng, ba vectơ được gọi là đồng phẳng nếu các giá của chúng cùng song song với một mặt phẳng.

Định lý: Trong không gian $Oxyz$, cho ba vectơ $\vec{u}_1 = (a_1; b_1; c_1)$, $\vec{u}_2 = (a_2; b_2; c_2)$ và $\vec{u}_3 = (a_3; b_3; c_3)$.

- Hai vectơ $\vec{u}_1$ và $\vec{u}_2$ được gọi là cùng phương khi và chỉ khi $[\vec{u}_1, \vec{u}_2] = \vec{0}$.
- Ba vectơ $\vec{u}_1, \vec{u}_2, \vec{u}_3$ là đồng phẳng khi và chỉ khi $[\vec{u}_1, \vec{u}_2]\vec{u}_3 = 0$.

### Vị trí tương đối của hai đường thẳng

Cho hai đường thẳng $\Delta_1$ và $\Delta_2$ lần lượt đi qua điểm $M_1, M_2$ và tương ứng có hai vectơ chỉ phương là $\vec{u}_1$ và $\vec{u}_2$. Xét $\vec{n} = [\vec{u}_1, \vec{u}_2]$.



![Sơ đồ vị trí tương đối của hai đường thẳng trong không gian](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd20_p0294_fig_1.png)



- Song song: $\begin{cases} \vec{n} = \vec{0} \\ M_1 \notin \Delta_2 \end{cases}$
- Trùng nhau: $\begin{cases} \vec{n} = \vec{0} \\ M_1 \in \Delta_2 \end{cases}$
- Cắt nhau: $\begin{cases} \vec{n} \neq \vec{0} \\ [\vec{u}_1, \vec{u}_2]\vec{M_1M_2} = 0 \end{cases}$
- Chéo nhau: $\vec{n}\vec{M_1M_2} \neq 0$.

*Chú ý:* Trong một số trường hợp, để xét vị trí tương đối của hai đường thẳng, ta có thể giải hệ phương trình được lập từ những phương trình xác định hai đường thẳng đó, sau đó xét cặp vectơ chỉ phương của hai đường thẳng đó có cùng phương hay không (nếu cần thiết).

**Ví dụ 1.** Thể tích của tứ diện giới hạn bởi mặt phẳng $(P): 4x - 5y + 6z = 120$ và các mặt phẳng tọa độ là $600\lambda$. Khi đó, giá trị của $\lambda$ là

**Đáp số:** ...................................

*Lời giải:* - Chọn 4

Mặt phẳng cắt $Ox, Oy, Oz$ lần lượt tại $(30;0;0); (0;-24;0); (0;0;20)$.

Tứ diện tạo thành là tứ diện vuông nên $600.\lambda = \frac{1}{6}.30.24.20 = 2400 \Rightarrow \lambda = 4$.

---

**Ví dụ 2.** Cho đường thẳng $\frac{x - 2}{3} = \frac{y - 1}{-5} = \frac{z + 2}{2}$ nằm trong mặt phẳng $x + 3y - \alpha z + \beta = 0$, thì giá trị của $\alpha$ và $\beta$ là

A. $\alpha = -6, \beta = 7$.

B. $\alpha = -5, \beta = 5$.

C. $\alpha = 6, \beta = -7$.

D. $\alpha = -6, \beta = -7$.

*Lời giải:* - Chọn A

Đường thẳng đi qua điểm $A(2; 1; -2)$ và có VTCP là $\vec{u}(3; -5; 2)$.

Nên ta có hệ sau: 
$$\begin{cases} 2 + 3.1 - \alpha.(-2) + \beta = 0 \\ 1 + 3.3 - 5 - \alpha.2 = 0 \end{cases} \Rightarrow \begin{cases} \alpha = -6 \\ \beta = 7 \end{cases}$$

---

**Ví dụ 3.** Trong không gian $Oxyz$, cho mặt phẳng $(P): x - my + (m + 1)z - 4 = 0$. Mặt phẳng $(P)$ luôn đi qua điểm cố định nào sau đây?

A. $(1; 1; 1)$.

B. $(2; 2; 2)$.

C. $(2; 1; 1)$.

D. $(0; 1; 1)$.

*Lời giải:* - Chọn B

Ta có: $(P): x - my + (m + 1)z - 4 = 0 \Leftrightarrow x + z - 4 - m(y - z) = 0$

Xét hệ $\begin{cases} x + z - 4 = 0 \\ y - z = 0 \end{cases}$, điểm $(2; 2; 2)$ thoả mãn.

---

**Ví dụ 4.** Trong không gian cho mặt phẳng $(P): x + y - 2z - m = 0$ và $A(1; 2; 1)$. Tập hợp tất cả các giá trị của $m$ sao cho khoảng cách từ $A$ đến mặt phẳng $(P)$ bằng $\sqrt{6}$ là:

A. $\begin{cases} m = 5 \\ m = -5 \end{cases}$

B. $\begin{cases} m = 5 \\ m = -7 \end{cases}$

C. $\begin{cases} m = 1 - \sqrt{6} \\ m = 1 + \sqrt{6} \end{cases}$

D. $\begin{cases} m = -5 \\ m = 7 \end{cases}$

*Lời giải:* - Chọn D

$$d(A,(P)) = \frac{|1 + 2 - 2.1 - m|}{\sqrt{1^2 + 1^2 + (-2)^2}} = \frac{|1 - m|}{\sqrt{6}} = \sqrt{6} \Leftrightarrow |1 - m| = 6 \Leftrightarrow \left[\begin{aligned} m &= -5 \\ m &= 7 \end{aligned}\right.$$ 

**Ví dụ 5.** Tọa độ hình chiếu của điểm $P(1; 2; 3)$ lên đường thẳng đi qua $(6; 7; 7)$ và có vecto chỉ phương $\vec{u} = (3; 2; -2)$ là 

**(A)** $(3; -5; 9)$. 
**(B)** $(3; 5; -9)$. 
**(C)** $(3; 5; 9)$. 
**(D)** $(-3; 5; 9)$. 

*Giải – Chọn C* 

Phương trình đường thẳng đi qua $(6; 7; 7)$ và có VTCP là $(3; 2; -2)$ là: $$\left\{\begin{aligned} x &= 3t + 6 \\ y &= 2t + 7 \\ z &= -2t + 7 \end{aligned}\right.$$ 
Gọi hình chiếu của $P$ lên đường thẳng là $H(3t + 6; 2t + 7; -2t + 7)$ 
$$\Rightarrow \vec{PH}(3t + 5; 2t + 5; -2t + 4)$$ 
Vì $PH \perp (d) \Rightarrow \vec{PH}.\vec{u} = 0 \Rightarrow (3t + 5).3 + (2t + 5).2 + (-2t + 4).(-2) = 0 \Rightarrow t = -1$ 
Từ đó ta tìm được điểm $H(3; 5; 9)$. 

**Ví dụ 6.** Trong không gian $Oxyz$, viết phương trình mặt phẳng $(\alpha)$ đi qua hai điểm $A(3; 1; -1), B(2; -1; 4)$ và vuông góc với mặt phẳng $(\beta)$ có phương trình $2x - y + 3z - 1 = 0$. 

*Giải* 

Gọi $\vec{n}_{\beta} = (2; -1; 3)$ là một vecto pháp tuyến của mặt phẳng $(\beta)$. 
$(\alpha)$ vuông góc với $(\beta)$ nên $\vec{n}_{\beta} = (2; -1; 3)$ có giá song song hoặc nằm trong $(\alpha)$. 
$(\alpha)$ đi qua $A$ và $B$ nên $\vec{AB} = (-1; -2; 5)$ có giá nằm trong $(\alpha)$. 
Hơn nữa $\vec{AB} = (-1; -2; 5)$ và $\vec{n}_{\beta} = (2; -1; 3)$ không cùng phương nên chúng là cặp vecto chỉ phương của mặt phẳng $(\alpha)$. 
Do đó mặt phẳng $(\alpha)$ có vecto pháp tuyến $\vec{n}_{\alpha} = [\vec{AB}, \vec{n}_{\beta}] = (-1; 13; 5)$. 
Vậy phương trình của $(\alpha)$ là: 
$$-1(x - 3) + 13(y - 1) + 5(z + 1) = 0 \text{ hay } x - 13y - 5z + 5 = 0.$$ 

**Ví dụ 7.** Khoảng cách từ điểm có tọa độ $(-1; 2; 6)$ đến đường thẳng đi qua điểm $(2; 3; -4)$ và có vecto chỉ phương là $(6; 3; -4)$ là 

**(A)** $10$. 
**(B)** $7$. 
**(C)** $5$. 
**(D)** $3$. 

*Giải – Chọn B* 

Gọi $\vec{u}(6; 3; -4), A(-1; 2; 6)$ và $B(2; 3; -4) \Rightarrow \vec{AB} = (3; 1; -10)$. 
Khoảng cách cần tính bằng: $d = \frac{\left|[\vec{u}, \vec{AB}]\right|}{|\vec{u}|} = 7$.

**Ví dụ 8.** Trong không gian $Oxyz$, cho hai đường thẳng $d_1: \dfrac{x-2}{1} = \dfrac{y+1}{2} = \dfrac{z+3}{2}$ và $d_2: \dfrac{x-1}{1} = \dfrac{y-1}{2} = \dfrac{z+1}{2}$ chéo nhau. Gọi $M, N$ lần lượt là các điểm di động trên $d_1, d_2$, tính giá trị nhỏ nhất của độ dài đoạn $MN$.

A. $4\sqrt{2}$.

B. $\dfrac{4\sqrt{2}}{3}$.

C. $\dfrac{4}{3}$.

D. $2\sqrt{3}$.

*Lời giải – Chọn B*

$d_1$ qua $A(2; -1; -3)$ và có VTCP $\vec{u}_1 = (1; 2; 2)$.

$d_2$ qua $B(1; 1; -1)$ và có VTCP $\vec{u}_2 = (1; 2; 2)$.

Nhận xét: $d_1 \parallel d_2$ nên $MN_{\min} = d(d_1, d_2) = d(A, d_2) = \dfrac{\left|[\vec{AB}, \vec{u}_2]\right|}{\left|\vec{u}_2\right|} = \dfrac{4\sqrt{2}}{3}$.

---

**Ví dụ 9.** Trong không gian $Oxyz$, cho đường thẳng $\Delta: \dfrac{x+1}{2} = \dfrac{y-5}{2} = \dfrac{z}{-1}$ và hai điểm $A(-2; -2; 1), B(1; 2; -3)$. Tìm vecto chỉ phương của đường thẳng $d$ đi qua $A$ vuông góc với đường thẳng $\Delta$ đồng thời cách điểm $B$ một khoảng cách bé nhất.

A. $\vec{u} = (2; 1; 6)$.

B. $\vec{u} = (1; 0; 2)$.

C. $\vec{u} = (25; -29; -6)$.

D. $\vec{u} = (2; 2; -1)$.

*Lời giải – Chọn B*

Gọi $(P)$ là mặt phẳng đi qua $A$ và vuông góc với $\Delta$. Phương trình mặt phẳng $(P)$ là
$$2(x+2) + 2(y+2) - (z-1) = 0 \Leftrightarrow 2x + 2y - z + 9 = 0.$$

Đường thẳng $d$ đi qua $A$ và vuông góc $\Delta$ nên $d$ nằm trong $(P)$.



![Hình minh họa vị trí các điểm A, B, H, K và đường thẳng d, Delta](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd20_p0297_fig_1.png)



Gọi $K, H$ lần lượt là hình chiếu vuông góc của $B$ lên $d$ và $(P)$.

Ta có khoảng cách từ $B$ đến $d$ là $BK \ge BH = d(B, (P)) = 6$.

Đẳng thức xảy ra khi $d$ đi qua $A$ và $H$.

Đường thẳng $a$ đi qua $B(1; 2; -3)$ và vuông góc với $(P)$ có phương trình $\begin{cases} x = 1+2t \\ y = 2+2t \\ z = -3-t \end{cases}$.

Vì $H \in a$ nên $H(1+2t; 2+2t; -3-t)$.

Mặt khác $H \in (P)$ nên
$$2(1+2t) + 2(2+2t) - (-3-t) + 9 = 0 \Leftrightarrow 9t + 18 = 0 \Leftrightarrow t = -2.$$

Khi đó, $H(-3; -2; -1)$ và $\overline{AH} = (-1; 0; -2)$ là một vecto chỉ phương của $d$.

Vậy một vecto chỉ phương của $d$ là $\vec{u} = (1; 0; 2)$.

Khi đó, $H(-3;-2;-1)$ và $\vec{AH}=(-1;0;-2)$ là một vecto chỉ phương của $d$.

Vậy một vecto chỉ phương của $d$ là $\bar{u}=(1;0;2)$.

**Ví dụ 10.** Một phần ở góc của một vật hình hộp chữ nhật được tách ra khỏi vật như hình vẽ. Tính diện tích phần tách ra (làm tròn kết quả đến hàng đơn vị)

<!-- FIGURE_1 -->

**Đáp số:** ............................

*Giải - Chọn 12*

Đặt hệ trục tọa độ như trong hình vẽ ta có tọa độ của ba điểm
$$A(4;8;0), B(2;8;4), C(4;3;4).$$

Ta có diện tích tam giác $ABC$ bằng
$$S = \frac{1}{2} [\vec{AB}, \vec{AC}] = \sqrt{141} \approx 11,87.$$