# CHUYÊN ĐỀ 19: TỌA ĐỘ VECTƠ, BIỂU THỨC TỌA ĐỘ CÁC PHÉP TOÁN VECTƠ

> **Mã bài học:** `LEMP_CD19` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 277 - 282

---

### 1. Biểu thức tọa độ của phép cộng hai vectơ, phép trừ hai vectơ, phép nhân một số với một vectơ



![Hệ tọa độ không gian Oxyz và các vectơ đơn vị](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd19_p0277_fig_1.png)



Nếu $\vec{u} = (x_1; y_1; z_1)$ và $\vec{v} = (x_2; y_2; z_2)$ thì
$$\vec{u} + \vec{v} = (x_1 + x_2; y_1 + y_2; z_1 + z_2)$$
$$\vec{u} - \vec{v} = (x_1 - x_2; y_1 - y_2; z_1 - z_2)$$
$$m\vec{u} = (mx_1; my_1; mz_1)$$
 với $m \in \mathbb{R}$.

> **Nhận xét:** Hai vectơ $\vec{u} = (x_1; y_1; z_1), \vec{v} = (x_2; y_2; z_2)$ ($\vec{v} \neq \vec{0}$) cùng phương khi và chỉ khi có một số thực $m$ sao cho $\begin{cases} x_1 = mx_2 \\ y_1 = my_2 \\ z_1 = mz_2 \end{cases}$.

### 2. Tọa độ trung điểm đoạn thẳng, tọa độ trọng tâm tam giác

Cho hai điểm $A(x_A; y_A; z_A)$ và $B(x_B; y_B; z_B)$. Nếu $M(x_M; y_M; z_M)$ là trung điểm đoạn thẳng $AB$ thì
$$x_M = \frac{x_A + x_B}{2}; y_M = \frac{y_A + y_B}{2}; z_M = \frac{z_A + z_B}{2}$$

Cho tam giác $ABC$ có $A(x_A; y_A; z_A), B(x_B; y_B; z_B), C(x_C; y_C; z_C)$. Nếu $G(x_G; y_G; z_G)$ là trọng tâm tam giác $ABC$ thì
$$x_G = \frac{x_A + x_B + x_C}{3}; y_G = \frac{y_A + y_B + y_C}{3}; z_G = \frac{z_A + z_B + z_C}{3}$$

Nếu $\vec{u} = (x_1; y_1; z_1)$ và $\vec{v} = (x_2; y_2; z_2)$ thì $\vec{u}\cdot\vec{v} = x_1x_2 + y_1y_2 + z_1z_2$.

▶ **Nhận xét:**

a) Nếu $\vec{a} = (x; y; z)$ thì $|\vec{a}| = \sqrt{\vec{a}\cdot\vec{a}} = \sqrt{x^2 + y^2 + z^2}$.

b) Nếu $A(x_1; y_1; z_1)$ và $B(x_2; y_2; z_2)$ thì
$$AB = |\vec{AB}| = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2 + (z_2 - z_1)^2}$$.

c) Với hai vectơ $\vec{u} = (x_1; y_1; z_1)$ và $\vec{v} = (x_2; y_2; z_2)$ khác vectơ $\vec{0}$, ta có:
$$\vec{u} \text{ và } \vec{v} \text{ vuông góc với nhau khi và chỉ khi } x_1x_2 + y_1y_2 + z_1z_2 = 0$$

d) $\cos(\vec{u}, \vec{v}) = \frac{\vec{u}\cdot\vec{v}}{|\vec{u}||\vec{v}|} = \frac{x_1x_2 + y_1y_2 + z_1z_2}{\sqrt{x_1^2 + y_1^2 + z_1^2}\cdot\sqrt{x_2^2 + y_2^2 + z_2^2}}$.

---

### B. VÍ DỤ LUYỆN TẬP

**Ví dụ 1.** Trong góc phòng treo hai chiếc đèn. Chiếc thứ nhất cách mặt đất $2\text{ m}$ và cách mỗi bức tường $1\text{ m}$. Chiếc thứ hai cách mặt đất $3\text{ m}$ và cách mỗi bức tường $2\text{ m}$.

a) Hãy lập một hệ toạ độ phù hợp trong không gian và tìm toạ độ vị trí của mỗi chiếc đèn trong hệ toạ độ đó.

b) Tính khoảng cách giữa hai chiếc đèn.

*Lời giải:*



![Hình minh hoạ hai chiếc đèn trong không gian](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd19_p0278_fig_1.png)



a) Chọn hệ toạ độ $Oxyz$ có gốc $O$ trùng với góc phòng, các trục $Ox, Oy, Oz$ trùng với các mép tường như hình bên. Đơn vị đo trong không gian $Oxyz$ được lấy theo mét. Khi đó toạ độ của chiếc đèn thứ nhất là $(1; 1; 2)$ và toạ độ của chiếc đèn thứ hai là $(2; 2; 3)$.

b) Khoảng cách giữa hai chiếc đèn là
$$\sqrt{(2 - 1)^2 + (2 - 1)^2 + (3 - 2)^2} = \sqrt{3} \approx 1,73 \text{ (m)}$$.

**Ví dụ 2.** Cho tứ diện $ABCD$ có $AB, AC, AD$ đôi một vuông góc và $AB = AC = AD = 1$.
Gọi $M$ là trung điểm của $BC$. Tính cosin góc giữa hai vectơ $\overline{AM}$ và $\overline{BD}$.



![Hình minh họa tứ diện ABCD](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd19_p0279_fig_1.png)



**Đáp số:** $\dots\dots\dots\dots\dots\dots\dots\dots\dots\dots$

*Giải – Chọn $-0,5$.*

Do $AB, AC, AD$ đôi một vuông góc và $AB = AC = AD = 1$ nên ta có:
$$\overline{AB}.\overline{AD} = \overline{AC}.\overline{AD} = \overline{AC}.\overline{AB} = 0, \overline{AB}^2 = 1.$$

Suy ra $\overline{AM}.\overline{BD} = \frac{1}{2}(\overline{AB} + \overline{AC}).(\overline{AD} - \overline{AB})$

$$= \frac{1}{2}\left(\overline{AB}.\overline{AD} - \overline{AB}^2 + \overline{AC}.\overline{AD} - \overline{AC}.\overline{AB}\right) = \frac{1}{2}(0 - 1 + 0 - 0) = -\frac{1}{2}.$$

Xét $\Delta ABD$ vuông tại $A$, ta có: $BD = \sqrt{AD^2 + AB^2} = \sqrt{2}$.

Tương tự xét tam giác $\Delta ABC$ vuông tại $A$, ta có:
$$AM = \frac{1}{2}BC = \frac{1}{2}\sqrt{AB^2 + AC^2} = \frac{\sqrt{2}}{2}.$$

Suy ra $\cos(\overline{AM}, \overline{BD}) = \frac{\overline{AM}.\overline{BD}}{\left|\overline{AM}\right|\left|\overline{BD}\right|} = \frac{-\frac{1}{2}}{\frac{\sqrt{2}}{2}.\sqrt{2}} = -\frac{1}{2}.$

**Ví dụ 3.** Một chiếc xe đang kéo căng sợi dây cáp $AB$ trong công trường xây dựng, trên đó đã thiết lập hệ tọa độ $Oxyz$ như hình vẽ với độ dài đơn vị trên các trục tọa độ bằng $1\text{m}$. Tìm tọa độ của vectơ $\overline{AB}$.



![Hình minh họa xe kéo dây cáp trong hệ trục Oxyz](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd19_p0279_fig_2.png)

**Ví dụ 4.** Người ta cần lắp một camera phía trên sân bóng để phát sóng truyền hình một trận bóng đá, camera có thể di động để luôn thu được hình ảnh rõ nét về diễn biến trên sân. Các kĩ sư dự định trồng bốn chiếc cột cao $30\text{ m}$ và sử dụng hệ thống cáp gắn vào bốn đầu cột để giữ camera ở vị trí mong muốn. Mô hình thiết kế được xây dựng như sau: Trong hệ thống tọa độ $Oxyz$ (đơn vị độ dài trên mỗi trục là $1\text{ m}$), các đỉnh của bốn chiếc cột lần lượt là các điểm $M(90;0;30)$, $N(90;120;30)$, $P(0;120;30)$, $Q(0;0;30)$. Giả sử $K_0$ là vị trí ban đầu của camera có cao độ bằng $25$, và $K_0M = K_0N = K_0P = K_0Q$. Để theo dõi quả bóng đến vị trí $A$, camera được hạ thấp theo phương thẳng đứng xuống điểm $K_1$ có cao độ bằng $19$.



![Mô hình định vị camera trên sân bóng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd19_p0280_fig_1.png)



Tìm tọa độ các điểm $K_0, K_1$ và vecto $\overline{K_0K_1}$.

*Lời giải:*

Gọi $I(x_1; y_1; z_1)$ là tâm của hình chữ nhật $MNPQ$.

Ta có $\overline{MI} = (x_1 - 90; y_1 - 0; z_1 - 30)$, $\overline{IP} = (0 - x_1; 120 - y_1; 30 - z_1)$.

$I$ là trung điểm của $MP$

$$\Leftrightarrow \overline{MI} = \overline{IP}$$

$$\Leftrightarrow \begin{cases} x_1 - 90 = 0 - x_1 \\ y_1 - 0 = 120 - y_1 \\ z_1 - 30 = 30 - z_1 \end{cases}$$

$$\Leftrightarrow \begin{cases} x_1 = 45 \\ y_1 = 60 \\ z_1 = 30 \end{cases}$$

Vậy tọa độ điểm $I(45; 60; 30)$.

Các điểm $I, K_0, K_1$ nằm trên đường thẳng vuông góc với mặt phẳng $(Oxy)$ mà $K_0$ có cao độ bằng $25$ nên $K_0(45; 60; 25)$; $K_1$ có cao độ bằng $19$ nên $K_1(45; 60; 19)$.

Suy ra $\overline{K_0K_1} = (0; 0; -6)$.

**Ví dụ 5.** Trong không gian $Oxyz$, cho các vectơ $\bar{u} = 2\vec{i} - 2\vec{j} + \vec{k}, \vec{v} = (m; 2; m+1), \forall m \in \mathbb{R}$. Có bao nhiêu số thực $m$ để $|\bar{u}| = |\bar{v}|$?

A. $0$.
B. $1$.
C. $2$.
D. $3$.

*Giải — Chọn C*

Ta có $\bar{u} = (2; -2; 1), \vec{v} = (m; 2; m+1)$. Khi đó:
$$\left| \bar{u} \right| = \left| \vec{v} \right| \Rightarrow \sqrt{2^2 + (-2)^2 + 1^2} = \sqrt{m^2 + 2^2 + (m+1)^2}$$
$$\Rightarrow 9 = 2m^2 + 2m + 5 \Leftrightarrow 2m^2 + 2m - 4 = 0 \Leftrightarrow \left[ \begin{aligned} &m = 1 \\ &m = -2 \end{aligned} \right.$$

Vậy có $2$ số thực $m$ thoả mãn yêu cầu bài toán.

---

**Ví dụ 6.** Cho $\Delta ABC$ có $B(-1; 1; -1), C(2; 3; 5)$. Điểm $A\left(x; \frac{1}{3}; z\right) (x > 0)$, hình chiếu của điểm $A$ trên $BC$ là $K\left(1; \frac{7}{3}; 3\right)$ và diện tích tam giác $ABC$ là $S = \frac{49}{3}$. Tính $x + z$.

*Đáp số:* $\frac{20}{3}$

*Giải — Chọn*

Ta có $\overline{BC} = (3; 2; 6) \Rightarrow BC = 7$. Do đó $AK = \frac{2S_{ABC}}{BC} = \frac{14}{3}$. Vậy nên:
$$(x - 1)^2 + \left(\frac{1}{3} - \frac{7}{3}\right)^2 + (z - 3)^2 = AK^2 = \frac{196}{9} \quad (1).$$

Lại có $AK \perp BC \Rightarrow \overline{KA} \cdot \overline{BC} = 0 \Leftrightarrow (x - 1; -2; z - 3) \cdot (3; 2; 6) = 0$
$$\Leftrightarrow 3(x - 1) - 4 + 6(z - 3) \Leftrightarrow 3x + 6z - 25 = 0 \quad (2).$$

Rút $z$ theo $x$ ở $(2)$, thế vào $(1)$, ta có:
$$\left[ \begin{aligned} &\left\{\begin{aligned} &x = -\frac{37}{15} \\ &z = \frac{27}{5} \end{aligned}\right. \quad (1, do \; x > 0) \\ &\left\{\begin{aligned} &x = 5 \\ &z = \frac{5}{3} \end{aligned}\right. \end{aligned} \right.$$

Vậy $x + z = 5 + \frac{5}{3} = \frac{20}{3}$.

---

**Ví dụ 7.** Một chiếc ô tô được đặt trên mặt đáy dưới của một khung sắt có dạng hình hộp chữ nhật với đáy trên là hình chữ nhật $ABCD$, mặt phẳng $(ABCD)$ song song với mặt phẳng nằm ngang. Khung sắt đó được buộc vào móc $E$ của chiếc cần cẩu sao cho các đoạn dây cáp $EA, EB, EC, ED$ có độ dài bằng nhau và cùng tạo với mặt phẳng $(ABCD)$ một góc bằng $60^{\circ}$ (Hình bên). Chiếc cần cẩu kéo khung sắt lên theo phương thẳng đứng. Tính trọng lượng 

![Hình minh họa cho Ví dụ 7](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd19_p0281_fig_1.png)

của chiếc xe ô tô (làm tròn kết quả đến hàng đơn vị). Biết rằng các lực căng $\vec{F}_1, \vec{F}_2, \vec{F}_3, \vec{F}_4$ đều có cường độ là $4700\text{ N}$ và trọng lượng của khung sắt là $3000\text{ N}$.



![Hình chóp tứ giác đều mô tả các lực căng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd19_p0282_fig_1.png)



### Giải

Gọi $A_1, B_1, C_1, D_1$ lần lượt là các điểm sao cho: $\vec{EA_1} = \vec{F}_1, \vec{EB_1} = \vec{F}_2, \vec{EC_1} = \vec{F}_3, \vec{ED_1} = \vec{F}_4$.

Do các lực căng $\vec{F}_1, \vec{F}_2, \vec{F}_3, \vec{F}_4$ đều có cường độ là $4700\text{ N}$ nên
$$\left| \vec{F}_1 \right| = \left| \vec{F}_2 \right| = \left| \vec{F}_3 \right| = \left| \vec{F}_4 \right| = 4700\text{ (N)}$$

Gọi $O$ là tâm của hình chữ nhật $A_1B_1C_1D_1$. Khi đó, $O$ là trung điểm của $A_1C_1$ và $B_1D_1$.



![Hình chóp với tâm O của đáy](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd19_p0282_fig_2.png)



Sử dụng quy tắc trung điểm ta có: $\vec{F}_1 + \vec{F}_3 = 2\vec{EO}$ và $\vec{F}_2 + \vec{F}_4 = 2\vec{EO}$.
$$\Rightarrow \vec{F}_1 + \vec{F}_2 + \vec{F}_3 + \vec{F}_4 = 4\vec{EO}$$

Mặt khác, do các cạnh $EA, EB, EC, ED$ tạo với với mặt phẳng $(ABCD)$ một góc bằng $60^\circ$ nên $\widehat{EA_1O} = \widehat{EB_1O} = \widehat{EC_1O} = \widehat{ED_1O} = 60^\circ$, do đó tam giác $EA_1C_1$ là tam giác đều cạnh $4700\text{ (N)}$ với đường cao $EO = 2350\sqrt{3}\text{ (N)}$.

Do khung sắt ở vị trí cân bằng nên $\vec{F}_1 + \vec{F}_2 + \vec{F}_3 + \vec{F}_4 = \vec{P}$, ở đó $\vec{P}$ là trọng lượng tác dụng lên chiếc xe ô tô và khung sắt. Ta tính được tổng trọng lượng có độ lớn là $4\left|\vec{OE}\right| = 9400\sqrt{3}\text{ (N)}$.

Vậy trọng lượng của ô tô bằng $9400\sqrt{3} - 3000 \approx 13281\text{ (N)}$.