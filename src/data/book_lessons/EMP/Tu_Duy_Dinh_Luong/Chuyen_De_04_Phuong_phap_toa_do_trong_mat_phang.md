# CHUYÊN ĐỀ 4: PHƯƠNG PHÁP TỌA ĐỘ TRONG MẶT PHẲNG

> **Mã bài học:** `LEMP_CD04` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 62 - 69

---

### 1. PHƯƠNG TRÌNH ĐƯỜNG THẲNG

- Vecto $\vec{n}$ khác $\vec{0}$ được gọi là vecto pháp tuyến của đường thẳng $\Delta$ nếu giá của nó vuông góc với $\Delta$.

- Trong mặt phẳng toạ độ, mọi đường thẳng đều có phương trình tổng quát dạng $ax+by+c=0$, với $a$ và $b$ không đồng thời bằng $0$.

- Phương trình đường thẳng đi qua $M(x_0; y_0)$ và nhận $\vec{n}(a; b)$ là vecto pháp tuyến có dạng $a(x-x_0)+b(y-y_0)=0$ hay $ax+by-ax_0-by_0=0$.

- Mỗi phương trình dạng $ax+by+c=0$ ($a$ và $b$ không đồng thời bằng $0$) đều là phương trình tổng quát của một đường thẳng, nhận $\vec{n}(a; b)$ là vecto pháp tuyến.

- Vecto $\vec{u}$ khác $\vec{0}$ được gọi là vecto chỉ phương của đường thẳng $\Delta$ nếu giá của nó song song hoặc trùng với $\Delta$.

- Nếu $\vec{n}(a; b)$ là một vecto pháp tuyến của $\Delta$ thì $\vec{u}(-b; a)$ và $\vec{v}(b; -a)$ là các vecto chỉ phương của $\Delta$.

- Nếu $\vec{u}(a; b)$ là một vecto chỉ phương của $\Delta$ thì $\vec{n}_1(-b; a)$ và $\vec{n}_2(b; -a)$ là các vecto pháp tuyến của $\Delta$.

- Đường thẳng $\Delta$ đi qua điểm $M(x_0; y_0)$ và nhận $\vec{u}(a; b)$ là vecto chỉ phương. Khi đó phương trình tham số của đường thẳng $\Delta$ là $\left\{\begin{aligned} x &= x_0 + at \\ y &= y_0 + bt \end{aligned}\right.$

### 2. VỊ TRÍ TƯƠNG ĐỐI CỦA HAI ĐƯỜNG THẲNG

Trên mặt phẳng toạ độ, xét hai đường thẳng với phương trình tổng quát:

$\Delta_1: a_1x + b_1y + c_1 = 0$ và $\Delta_2: a_2x + b_2y + c_2 = 0$

Toạ độ điểm chung của $\Delta_1$ và $\Delta_2$ là nghiệm của hệ phương trình:

$$\left\{\begin{aligned} a_1x + b_1y + c_1 &= 0 \\ a_2x + b_2y + c_2 &= 0 \end{aligned}\right. (i)$$

Khi đó:

- $\Delta_1 \text{ cắt } \Delta_2 \iff \text{hệ } (i) \text{ có nghiệm duy nhất } \iff \begin{vmatrix} a_1 & b_1 \\ a_2 & b_2 \end{vmatrix} \neq 0 \iff a_1b_2 - a_2b_1 \neq 0$;

- $\Delta_1 \text{ song song với } \Delta_2 \iff \text{hệ } (i) \text{ vô nghiệm } \iff \begin{vmatrix} a_1 & b_1 \\ a_2 & b_2 \end{vmatrix} = 0 \text{ và } \begin{vmatrix} b_1 & c_1 \\ b_2 & c_2 \end{vmatrix} \neq 0 \text{ hoặc } \begin{vmatrix} c_1 & a_1 \\ c_2 & a_2 \end{vmatrix} \neq 0$;

- $\Delta_1 \text{ trùng } \Delta_2 \iff \text{hệ } (i) \text{ có vô số nghiệm } \iff \begin{vmatrix} a_1 & b_1 \\ a_2 & b_2 \end{vmatrix} = \begin{vmatrix} b_1 & c_1 \\ b_2 & c_2 \end{vmatrix} = \begin{vmatrix} c_1 & a_1 \\ c_2 & a_2 \end{vmatrix} = 0$.

**Lưu ý:** Trong trường hợp $a_2, b_2, c_2$ đều khác $0$ thì ta có:

- $\Delta_1 \text{ và } \Delta_2 \text{ cắt nhau } \iff \frac{a_1}{a_2} \neq \frac{b_1}{b_2}$;

- $\Delta_1 \text{ song song với } \Delta_2 \iff \frac{a_1}{a_2} = \frac{b_1}{b_2} \neq \frac{c_1}{c_2}$;

- $\Delta_1 \text{ trùng } \Delta_2 \iff \frac{a_1}{a_2} = \frac{b_1}{b_2} = \frac{c_1}{c_2}$.

Xét hai đường thẳng $\Delta_1$ và $\Delta_2$ có hai vecto chỉ phương $\vec{u}_1, \vec{u}_2$ và hai vecto pháp tuyến $\vec{n}_1, \vec{n}_2$. Lấy một điểm $M$ thuộc $\Delta_1$. Khi đó ta cũng có kết quả sau:

- $\Delta_1 \text{ và } \Delta_2$ trùng nhau khi và chỉ khi $\vec{n}_1$ cùng phương với $\vec{n}_2$ (hoặc $\vec{u}_1$ cùng phương với $\vec{u}_2$) và $M$ thuộc $\Delta_2$.

- $\Delta_1 \text{ và } \Delta_2$ song song khi và chỉ khi $\vec{n}_1$ cùng phương với $\vec{n}_2$ (hoặc $\vec{u}_1$ cùng phương với $\vec{u}_2$) và $M$ không thuộc $\Delta_2$.

- $\Delta_1 \text{ và } \Delta_2$ cắt nhau khi và chỉ khi $\vec{n}_1$ không cùng phương với $\vec{n}_2$ (hay khi và chỉ khi $\vec{u}_1$ không cùng phương với $\vec{u}_2$).

### 3. GÓC GIỮA HAI ĐƯỜNG THẲNG

Cho hai đường thẳng cắt nhau: $\Delta_1: a_1x + b_1y + c_1 = 0$ và $\Delta_2: a_2x + b_2y + c_2 = 0$.

Khi đó, $\vec{n}_1(a_1;b_1), \vec{n}_2(a_2;b_2)$ tương ứng là các vecto pháp tuyến của $\Delta_1, \Delta_2$ và góc $\varphi$ giữa hai đường thẳng $\Delta_1, \Delta_2$ được xác định thông qua công thức

$$\cos\varphi = \left|\cos(\vec{n}_1, \vec{n}_2)\right| = \frac{|\vec{n}_1.\vec{n}_2|}{|\vec{n}_1|.|\vec{n}_2|} = \frac{|a_1a_2 + b_1b_2|}{\sqrt{a_1^2 + b_1^2} \sqrt{a_2^2 + b_2^2}}$$

Hai đường thẳng $\Delta_1, \Delta_2$ vuông góc với nhau khi và chỉ khi

$$\cos\varphi = 0 \iff \vec{n}_1.\vec{n}_2 = a_1a_2 + b_1b_2 = 0$$

### 4. KHOẢNG CÁCH TỪ 1 ĐIỂM TỚI 1 ĐƯỜNG THẲNG

Cho điểm $M(x_0; y_0)$ và đường thẳng $\Delta: ax + by + c = 0$. Khoảng cách từ điểm $M$ đến đường thẳng $\Delta$, kí hiệu là $d(M, \Delta)$, được tính bởi công thức

$$d(M, \Delta) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$$

- Phương trình của đường tròn $(C)$ có tâm $I(a;b)$, bán kính $R$ là
$$(x-a)^2 + (y-b)^2 = R^2.$$
- Với các hằng số $a, b, c$ thoả mãn $a^2 + b^2 - c > 0$, phương trình
$$x^2 + y^2 - 2ax - 2by + c = 0$$
là phương trình của một đường tròn có tâm $I(a;b)$ và có bán kính $R = \sqrt{a^2 + b^2 - c}$.
- Cho đường tròn $(C)$ có tâm $I(a;b)$, bán kính $R$. Phương trình tiếp tuyến $\Delta$ của $(C)$ tại $M_0(x_0;y_0)$ là $(x-x_0).(x-x_0)+(b-y_0).(y-y_0)=0$.

### 6. BA ĐƯỜNG CONIC
- **Định nghĩa elip:** Cho hai điểm cố định và phân biệt $F_1, F_2$. Đặt $F_1F_2 = 2c > 0$. Cho số thực $a > c$. Tập hợp các điểm $M$ sao cho $MF_1 + MF_2 = 2a$ được gọi là đường elip $(E)$. Hai điểm $F_1, F_2$ được gọi là hai tiêu điểm và $F_1F_2 = 2c$ được gọi là tiêu cự của $(E)$. Phương trình chính tắc của elip $(E)$ có dạng $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$ với $a > b > 0$. Elip $(E)$ có hai tiêu điểm là $F_1(-c;0)$, $F_2(c;0)$ và có tiêu cự là $2c$, với $c = \sqrt{a^2 - b^2}$.
- **Định nghĩa hypebol:** Cho hai điểm phân biệt cố định $F_1$ và $F_2$. Đặt $F_1F_2 = 2c$. Cho số thực dương $a < c$. Tập hợp các điểm $M$ sao cho $|MF_1 - MF_2| = 2a$ được gọi là đường hypebol $(H)$. Hai điểm $F_1, F_2$ được gọi là hai tiêu điểm và $F_1F_2 = 2c$ được gọi là tiêu cự của $(H)$. Phương trình chính tắc của hypebol $(H)$ có dạng $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$ với $a, b > 0$. Hypebol $(H)$ có hai tiêu điểm là $F_1(-c;0)$, $F_2(c;0)$ và có tiêu cự là $2c$, với $c = \sqrt{a^2 + b^2}$.
- **Định nghĩa parabol:** Cho một điểm $F$ cố định và một đường thẳng $\Delta$ cố định không đi qua $F$. Tập hợp các điểm $M$ cách đều $F$ và $\Delta$ được gọi là đường parabol $(P)$. Điểm $F$ được gọi là tiêu điểm, $\Delta$ được gọi là đường chuẩn của $(P)$. Khoảng cách từ $F$ đến $\Delta$ được gọi là tham số tiêu của $(P)$. Phương trình chính tắc của parabol $(P)$ có dạng $y^2 = 2px$ với $p > 0$. Parabol $(P)$ có tiêu điểm là $F\left(\dfrac{p}{2}; 0\right)$, phương trình đường chuẩn $\Delta$ là $x = -\dfrac{p}{2}$.

### 7. MỘT SỐ BỔ ĐỀ QUAN TRỌNG
a) Công thức tính diện tích tam giác
Trong mặt phẳng $Oxy$, cho tam giác $ABC$ có $\overline{AB} = (x_1; y_1)$ và $\overline{AC} = (x_2; y_2)$. Khi đó diện tích tam giác $ABC$ được tính bởi công thức:
$$S = \dfrac{1}{2} |x_1 y_2 - x_2 y_1|$$

**Ví dụ áp dụng.** Diện tích của một tam giác là $5$ đơn vị diện tích. Hai đỉnh của nó là $(2,1)$ và $(3,-2)$. Đỉnh thứ ba nằm trên đường thẳng $y = x + 3$. Tọa độ của đỉnh thứ ba có thể là

- (A) $\left(-\frac{3}{2}; \frac{5}{2}\right)$
- (B) $\left(\frac{3}{4}; -\frac{3}{2}\right)$
- (C) $\left(\frac{7}{2}; \frac{13}{2}\right)$
- (D) $\left(-\frac{1}{4}; \frac{11}{4}\right)$

*Giải – Chọn C*

Gọi đỉnh thứ ba có tọa độ $A(x; x+3)$ (do thuộc đường thẳng $y = x + 3$)

Gọi hai đỉnh còn lại là $B(2;1)$ và $C(3;-2)$

$$\Rightarrow \overrightarrow{AB} = (2-x; -2-x); \overrightarrow{AC} = (3-x; -5-x)$$

Áp dụng công thức tính diện tích tam giác ta có

$$S_{\triangle ABC} = \frac{1}{2}|(2-x)(-5-x) - (3-x)(-2-x)|$$

Do diện tích bằng $5$ nên giải được $x = -1,5$ hoặc $x = 3,5$

Từ đó ta tìm được $A\left(\frac{7}{2}; \frac{13}{2}\right)$ hoặc $A(-1,5; 1,5)$.

b) **Đường thẳng, đường tròn đi qua giao điểm của hai đường tròn**

Trong mặt phẳng $Oxy$, cho hai đường tròn $(C_1): x^2 + y^2 + a_1x + b_1y + c_1 = 0$ và đường tròn $(C_2): x^2 + y^2 + a_2x + b_2y + c_2 = 0$. Giả sử $(C_1)$ cắt $(C_2)$ tại $2$ điểm $A$ và $B$. Khi đó:

Phương trình đường thẳng $AB$ là: $(a_1 - a_2)x + (b_1 - b_2)y + c_1 - c_2 = 0$.

Họ đường tròn đi qua hai điểm $A$ và $B$ có phương trình:

$$x^2 + y^2 + a_1x + b_1y + c_1 + k(x^2 + y^2 + a_2x + b_2y + c_2) = 0$$

**Ví dụ áp dụng.** Cho hai đường tròn $x^2 + y^2 = 6$ và $x^2 + y^2 - 6x + 8 = 0$. Khi đó, phương trình đường tròn đi qua giao điểm của hai đường tròn đã cho và điểm $(1;1)$ là

- (A) $x^2 + y^2 - 6x + 4 = 0$
- (B) $x^2 + y^2 - 3x + 1 = 0$
- (C) $x^2 + y^2 - 4x + 2 = 0$
- (D) $x^2 + y^2 - 5x + 3 = 0$

*Giải – Chọn B*

Phương trình đường tròn đi qua giao điểm của các đường tròn đã cho, là:

$$x^2 + y^2 - 6x + 8 + \lambda(x^2 + y^2 - 6) = 0 \quad (i)$$

Đường tròn này đi qua điểm $(1;1)$ thì: $1 + 1 - 6 + 8 + \lambda(1 + 1 - 6) = 0 \Rightarrow \lambda = 1$

Thay giá trị của $\lambda$ vào phương trình $(i)$, ta được: $2x^2 + 2y^2 - 6x + 2 = 0$

$$\Rightarrow x^2 + y^2 - 3x + 1 = 0$$. Đây là phương trình đường tròn cần tìm.

**Ví dụ 1.** Viết phương trình chính tắc của Parabol đi qua điểm $A(1;2)$.

A. $y^2 = 4x$.

B. $y^2 = 2x$.

C. $y^2 = 2x^2$.

D. $y^2 = x^2 + 2x - 1$.

*Giải — Chọn A*

Phương trình chính tắc của parabol $(P): y^2 = 2px; A(1; 2) ∈ (P) ⇒ 2p = 4$.

Vậy phương trình $(P): y^2 = 4x$.

---

**Ví dụ 2.** Một chiếc phà chở khách qua sông từ điểm $A(3; 4)$ đến điểm $B(3; 50)$ bên kia sông. Nhưng vì có gió và nước chảy mạnh nên chiếc phà qua bên kia sông tại điểm $C(38; 50)$. Góc lệch của chiếc phà với lúc dự tính ban đầu là bao nhiêu độ? (Kết quả làm tròn đến hàng đơn vị).

**Đáp số:** ............................

*Giải — Chọn 37*

Ta có: $\vec{AB} = (0; 46); \vec{AC} = (35; 46)$.

Do đó: $\cos(\vec{AB}, \vec{AC}) = \frac{0.35 + 46.46}{\sqrt{0^2 + 46^2} \cdot \sqrt{35^2 + 46^2}} = \frac{46}{\sqrt{3341}} ⇒ \widehat{A} \approx 37^\circ$.

---

**Ví dụ 3.** Tâm đường tròn nội tiếp của tam giác được tạo bởi các trục tọa độ và đường thẳng $3x + 4y = 12$ là

A. $\left(\frac{1}{2}; \frac{1}{2}\right)$.

B. $(1; 1)$.

C. $\left(1; \frac{1}{2}\right)$.

D. $\left(\frac{1}{2}; 1\right)$.

*Giải — Chọn B*

Diện tích tam giác là $S_{\Delta} = \frac{1}{2} \cdot 3 \cdot 4 = p.r$ với $p$ là nửa chu vi. 

Từ đó ta tính được bán kính đường tròn nội tiếp tam giác là: $r = 1$.

Do đường tròn tiếp xúc với $Ox, Oy$ nên tọa độ tâm là $(1; 1)$

![Tam giác tạo bởi các trục tọa độ và đường thẳng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd04_p0066_fig_1.png)

.

---

**Ví dụ 4.** Phương trình đường tròn $(C)$ có tâm $B(1; 1)$ và cắt $d: 3x + 4y + 8 = 0$ tại $M, N$ thoả mãn $MN = 8$ có đường kính bằng bao nhiêu?

**Đáp số:** ............................

*Giải — Chọn 10*

Gọi $H$ là hình chiếu của $B$ lên $d: 3x + 4y + 8 = 0$.

Khi đó khoảng cách từ điểm $B$ đến đường thẳng $d$ là $BH = \frac{|3.1 + 4.1 + 8|}{\sqrt{3^2 + 4^2}} = 3$.
$H$ là trung điểm của $MN$ nên $HM = 4$.
Suy ra bán kính đường tròn $(C)$ là: $R = \sqrt{BH^2 + HM^2} = \sqrt{3^2 + 4^2} = 5$.
Vậy đường kính đường tròn $(C)$ là: $10$.

**Ví dụ 5:** Trong mặt phẳng toạ độ $Oxy$, cho hai điểm $A(2; 0)$ và $B(6; 4)$. Biết rằng có hai đường tròn tiếp xúc với trục hoành tại điểm $A$ và khoảng cách từ tâm của hai đường tròn ấy đến điểm $B$ bằng $5$. Tính tổng đường kính của hai đường tròn đã cho.
*Đáp số:* ...........

### Giải - Chọn 16

Gọi $(C)$ là đường tròn cần tìm.
Đường tròn $(C)$ tiếp xúc với trục $Ox$ tại $A$ nên ta có tâm $I(2; b)$ và $d(I, Ox) = |b| = R$.
Mặt khác, $IB = 5 \Leftrightarrow IB^2 = 25 \Leftrightarrow (6 - 2)^2 + (4 - b)^2 = 25 \Leftrightarrow b = 7$ hoặc $b = 1$.
$+ b = 7 \Rightarrow I_1(2; 7), R_1 = 7 \Rightarrow d_1 = 14$
$+ b = 1 \Rightarrow I_2(2; 1), R_2 = 1 \Rightarrow d_2 = 2$
Khi đó, tổng đường kính của hai đường tròn đã cho bằng $16$.

**Ví dụ 6:** Trong mặt phẳng với hệ tọa độ $Oxy$, cho điểm $I(1; -1)$ và hai đường thẳng $d_1: x + y - 3 = 0$ và $d_2: x - 2y - 6 = 0$. Hai điểm $A, B$ lần lượt thuộc hai đường thẳng $d_1, d_2$ sao cho $I$ là trung điểm của đoạn thẳng $AB$. Đường thẳng $AB$ có một vectơ chỉ phương là
Ⓐ $\vec{u}_1 = (1; 2)$.
Ⓑ $\vec{u}_2 = (2; 1)$.
Ⓒ $\vec{u}_3 = (1; -2)$.
Ⓓ $\vec{u}_4 = (2; -1)$.

### Giải - Chọn A

Vì $A \in d_1$, giả sử $A(a; 3 - a)$; vì $B \in d_2$, giả sử $B(2b + 6; b)$
$I(1; -1)$ là trung điểm của đoạn thẳng $AB$ khi và chỉ khi
$$\left\{\begin{array}{l} \frac{a + 2b + 6}{2} = 1 \\ \frac{3 - a + b}{2} = -1 \end{array}\right. \Leftrightarrow \left\{\begin{array}{l} a + 2b = -4 \\ a - b = 5 \end{array}\right. \Leftrightarrow \left\{\begin{array}{l} a = 2 \\ b = -3 \end{array}\right. \Rightarrow A(2; 1), B(0; -3) \Rightarrow \vec{BA} = (2; 4)$$
$\Rightarrow \vec{BA} = 2\vec{u}_1$.
Vậy đường thẳng $AB$ có một vectơ chỉ phương là $\vec{u}_1 = (1; 2)$.

**Ví dụ 7:** Trong mặt phẳng với hệ tọa độ $Oxy$ cho tam giác $ABC$ có các đỉnh $A(-1; 0); B(4; 0); C(0; m)$ với $m \neq 0$. Điểm $G$ là trọng tâm của tam giác $ABC$. Xác định $m$ để $\Delta GAB$ vuông tại $G$.
*Đáp số:* ...........

**Ví dụ 10.** Một nhà vòm chứa máy bay có mặt cắt hình nửa elip cao $8\text{ m}$, rộng $20\text{ m}$. Khoảng cách theo phương thẳng đứng từ một điểm cách chân tường $5\text{ m}$ lên đến nóc nhà vòm là bao nhiêu mét? (Kết quả làm tròn đến hàng đơn vị)



![Hình minh họa nhà vòm hình nửa elip](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd04_p0068_fig_1.png)



*Lời giải:*

Chọn hệ trục tọa độ $Oxy$ như hình vẽ, gọi phương trình chính tắc elip là $(E): \frac{x^2}{a^2} + \frac{y^2}{b^2} = 1 \ (a > b > 0, y \ge 0)$

Ta có: $2a = 20 \Rightarrow a = 10, b = 8$.

Vậy phương trình elip mô tả nhà vòm là $(E): \frac{x^2}{100} + \frac{y^2}{64} = 1 \ (y \ge 0)$.

Gọi $M$ là điểm thuộc $(E)$ có hoành độ bằng $5$ (hoặc $-5$), chiều cao cần tìm chính là tung độ của điểm $M$.

Thay hoành độ $M$ vào phương trình $(E)$:
$$\frac{(\pm 5)^2}{100} + \frac{y^2}{64} = 1$$

$$\Rightarrow y^2 = 48 \Rightarrow y = 4\sqrt{3} \approx 7\text{ m}$.

**Đáp số:** $7\text{ m}$.

Chọn hệ trục tọa độ $Oxy$ như hình vẽ, gọi phương trình chính tắc elip là $(E): \frac{x^{2}}{a^{2}}+\frac{y^{2}}{b^{2}}=1 (a>b>0, y \ge 0)$ Ta có : $2a=20 \Rightarrow a=10, b=8$.



![Minh họa elip mô tả nhà vòm](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd04_p0069_fig_1.png)



Vậy phương trình elip mô tả nhà vòm là $(E): \frac{x^{2}}{100}+\frac{y^{2}}{64}=1 (y \ge 0)$.

Gọi $M$ là điểm thuộc $(E)$ có hoành độ bằng $5$ (hoặc $-5$), chiều cao cần tìm chính là tung độ của điểm $M$.

Thay hoành độ $M$ vào phương trình $(E): \frac{(\pm 5)^{2}}{100}+\frac{y^{2}}{64}=1$

$\Rightarrow y^{2}=48 \Rightarrow y=4\sqrt{3} \approx 7\text{ m}$.