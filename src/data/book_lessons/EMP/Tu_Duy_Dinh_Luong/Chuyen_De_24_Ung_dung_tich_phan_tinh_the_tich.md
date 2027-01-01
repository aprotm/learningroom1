# CHUYÊN ĐỀ 24: ỨNG DỤNG TÍCH PHÂN TÍNH THỂ TÍCH

> **Mã bài học:** `LEMP_CD24` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 350 - 357

---

### 1. TÍNH THỂ TÍCH THEO MẶT CẮT VUÔNG GÓC
Cho một vật thể trong không gian $Oxyz$. Gọi $B$ là phần vật thể giới hạn bởi hai mặt phẳng vuông góc với trục $Ox$ tại các điểm có hoành độ $x = a$ và $x = b$.



![Minh họa vật thể cắt bởi mặt phẳng vuông góc với trục Ox](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0350_fig_1.png)



Một mặt phẳng vuông góc với trục $Ox$ tại điểm có hoành độ bằng $x$ cắt vật thể theo mặt cắt có diện tích là $S(x)$.

Giả sử $S(x)$ là hàm số liên tục trên đoạn $[a; b]$. Khi đó thể tích $V$ của phần vật thể $B$ được tính bởi công thức: 
$$V = \int_{a}^{b} S(x) \, dx$$

### 2. TÍNH THỂ TÍCH KHỐI TRÒN XOAY
Cho hàm số $f(x)$ liên tục, không âm trên đoạn $[a; b]$. Khi quay hình phẳng giới hạn bởi đồ thị hàm số $y = f(x)$, trục hoành và hai đường thẳng $x = a, x = b$ xung quanh trục hoành, ta được hình gọi là khối tròn xoay.

Khi cắt khối tròn xoay đó bởi một mặt phẳng vuông góc với trục $Ox$ tại điểm $x \in [a; b]$, ta được một hình tròn có bán kính $f(x)$.

Thể tích của khối tròn xoay này là:
$$V = \pi \int_{a}^{b} f^2(x) \, dx$$

3. CÔNG THỨC TÍNH THỂ TÍCH CHỎM CẦU



![Chỏm cầu](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0351_fig_1.png)



Xét chỏm cầu (phần tô màu) trong hình vẽ, có chiều cao $h$ và khối cầu tạo nên chỏm cầu này có bán kính $R$. Thể tích chỏm cầu được tính bởi công thức:
$$V = \frac{1}{3}\pi h^2 (3R - h).$$

4. CÔNG THỨC TÍNH THỂ TÍCH CHẢO PARABOL



![Chảo parabol](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0351_fig_2.png)



Chảo parabol là một mặt tròn xoay khi ta quay đường parabol quanh trục đối xứng của nó. Thể tích của chảo parabol với đáy là hình tròn có bán kính bằng $R$ và chiều cao từ đỉnh đến đáy là $h$.

$$V = \frac{1}{2}\pi R^2 h$$

5. CÔNG THỨC TÍNH THỂ TÍCH KHỐI CHÓP CỤT, KHỐI NÓN CỤT

Công thức tính thể tích khối chóp cụt



![Khối chóp cụt](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0351_fig_3.png)



Hình chóp cụt là một phần của khối đa diện, được tạo thành khi cắt một hình chóp bởi một mặt phẳng song song với đáy của nó. Kết quả là một hình có hai đáy đồng dạng; đáy lớn từ hình chóp ban đầu và đáy nhỏ bởi thiết diện cắt. Khi đó thể tích khối chóp cụt với $B, b$ và $h$ lần lượt là diện tích đáy lớn, diện tích đáy bé và chiều cao của khối chóp cụt.

$$V = \frac{1}{3}h (B + Bb + \sqrt{Bb})$$

Hình nón cụt là một dạng hình học không gian, được tạo ra khi cắt một hình nón bằng mặt phẳng song song với đáy của nó. Kết quả là một hình có hai đáy là hai hình tròn song song và không cùng kích thước. Khi đó, thể tích khối nón cụt với $R, r, h$ lần lượt là bán kính của đáy lớn, bán kính của đáy bé và chiều cao của khối nón cụt là:

$$V = \frac{1}{3}\pi h (R^2 + Rr + r^2)$$



![Hình nón cụt](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0352_fig_1.png)



### B. VÍ DỤ LUYỆN TẬP

**Ví dụ 1.** Một bình chứa nước có hình dạng như sau. Biết rằng khi nước trong bình có chiều cao $x$ (dm) ($0 \le x \le 4$) thì mặt nước là hình vuông có cạnh $\sqrt{2+\frac{x^2}{4}}$ (dm). Tính dung tích của bình.



![Hình minh họa bình chứa nước](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0352_fig_2.png)



*Lời giải:*

Chọn trục $Ox$ sao cho mặt đáy của bình nước vuông góc với trục $Ox$ tại $x = 0$.

Khi đó mặt phẳng vuông góc với $Ox$ tại điểm có hoành độ $x$ ($0 \le x \le 4$) là hình vuông có cạnh $\sqrt{2+\frac{x^2}{4}}$, nên mặt cắt có diện tích $S(x) = \left(\sqrt{2+\frac{x^2}{4}}\right)^2 = 2 + \frac{x^2}{4} \text{ (dm}^2\text{)}$

Do đó, dung tích bình chứa nước là:

$$V = \int\limits_{0}^{4} S(x) \, dx = \int\limits_{0}^{4} \left(2 + \frac{x^2}{4}\right) \, dx = \left. \left(2x + \frac{x^3}{12}\right) \right|_{0}^{4} = \frac{40}{3} \text{ (dm}^3\text{)}$$

Vậy bình chứa nước có dung tích $\frac{40}{3} \text{ dm}^3$.

**Ví dụ 2.** Khi cắt một vật thể hình chiếc nêm bởi mặt phẳng vuông góc với trục $Ox$ tại điểm có hoành độ $x$ ($-2 \le x \le 2$), mặt cắt là tam giác vuông có một góc $45^\circ$ và độ dài một cạnh góc vuông là $\sqrt{4-x^2}$ (dm).



![Hình minh họa vật thể hình chiếc nêm](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0353_fig_1.png)



Tính thể tích vật thể?

*Lời giải:*

Vì mặt cắt là tam giác vuông và có một góc bằng $45^\circ$ nên ta có diện tích mặt vật thể vuông góc với $Ox$ tại điểm có hoành độ $x$ ($-2 \le x \le 2$) là:

$$S(x) = \frac{1}{2} \left(\sqrt{4-x^2}\right)^2 = \frac{1}{2}(4-x^2) = 2 - \frac{x^2}{2} \text{ (dm}^2\text{).}$$

Vì vậy thể tích vật thể là

$$V = \int_{-2}^{2} S(x) \, dx = \int_{-2}^{2} \left(2 - \frac{x^2}{2}\right) dx = \left. \left(2x - \frac{x^3}{6}\right) \right|_{-2}^{2} = \frac{16}{3} \text{ (dm}^3\text{).}$$

--- 

**Ví dụ 3.** Nếu cắt chậu nước có hình dạng như hình vẽ bằng mặt phẳng song song và cách mặt đáy $x$ (cm) ($0 \le x \le 16$) thì mặt cắt là hình tròn có bán kính $10 + \sqrt{x}$ (cm). Tính dung tích của chậu.



![Hình minh họa chậu nước](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0353_fig_2.png)



*Lời giải:*

Đặt trục $Ox$ vuông góc với mặt đáy của chậu nước sao cho mặt đáy của chậu nước vuông góc với $Ox$ tại $x = 0$.

Khi đó mặt cắt của chậu nước tại điểm có hoành độ $x$ ($0 \le x \le 16$) là hình tròn có bán kính $10 + \sqrt{x}$.

Khi đó diện tích mặt cắt của chậu nước có diện tích là $S(x) = \pi (10+\sqrt{x})^2$.

Vậy dung tích của chậu nước là

$$V = \int_{0}^{16} S(x) \, dx = \int_{0}^{16} \pi(10+\sqrt{x})^2 dx = \pi \int_{0}^{16} \left(100x + \frac{40}{3}x\sqrt{x} + \frac{x^2}{2}\right) \Big|_0^{16} = \frac{7744}{3}\pi \text{ (cm}^3\text{).}$$

**Ví dụ 4.** Một chiếc cối giã gạo bằng đá của đồng bào dân tộc ở tỉnh Hà Giang có dạng khối tròn xoay, phía bên ngoài là hình trụ, cao $50\text{ cm}$. Mặt cắt của chiếc cối bởi mặt phẳng đi qua tâm của đáy và vuông góc với đáy như hình vẽ.



![Mặt cắt chiếc cối giã gạo](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0354_fig_1.png)



Biết rằng đường cong bên trong mặt cắt là một đường parabol đỉnh tại $I$. Biết $AB = 70\text{ cm}, CD = 60\text{ cm}, IJ = 40\text{ cm}$, tính thể tích phần đá của chiếc cối (đơn vị $\text{dm}^3$, làm tròn đến hàng đơn vị).

A. $84\text{ dm}^3$.

B. $43\text{ dm}^3$.

C. $167\text{ dm}^3$.

D. $136\text{ dm}^3$.

*Lời giải – Chọn D*

Thể tích tổng thể chiếc cối (hình trụ) là:
$$V_1 = \pi \left(\frac{7}{2}\right)^2 \times 5 = \frac{245}{4} \pi \text{ (dm}^3\text{)}$$
Chọn hệ trục tọa độ gốc $I$, trục tung $IJ$ ta được phương trình đường parabol bên trong chiếc cối là $y = \frac{4}{9}x^2$. Suy ra nửa parabol phía bên phải trục tung có phương trình $x = \frac{3}{2}\sqrt{y}$.

Do đó thể tích của phần lõm bên trong cối là
$$V_2 = \pi \int_{0}^{40} \left(\frac{3}{2}\sqrt{y}\right)^2 \text{d}y = 18\pi \text{ (dm}^3\text{)}$$

Vậy, thể tích phần đá của chiếc cối là
$$V = V_1 - V_2 = \frac{245}{4} \pi - 18\pi = \frac{173}{4} \pi \approx 136 \text{ (dm}^3\text{)}.$$

**Ví dụ 5.** Một vật trang trí có dạng khối tròn xoay khi quay miền $(H)$ (phần gạch sọc trong hình vẽ bên dưới) quanh trục $AC$.



![Miền (H) quay quanh trục AC](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0354_fig_2.png)



Biết rằng $AC = 10\text{cm}, BC = 6\text{cm}$, miền $(H)$ được giới hạn bởi đoạn thẳng $AB$, cung tròn $BD$ có tâm $C$, đường cong elip $AD$ có trục $AC$ và $CD$. Thể tích của vật trang trí bằng

**Ví dụ 6.** Một cái bánh donut được hình thành bởi quay hình tròn $x^2 + y^2 = 1$ quanh đường thẳng $x = 2$. Tính thể tích của chiếc bánh donut đó (làm tròn đến hàng đơn vị).



![Minh họa hình tròn quay quanh trục](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0355_fig_1.png)



**Đáp số:** $....................................................$

**Giải - Chọn 39**

Ta xét hệ trục tọa độ $Oxy$, với chiếc bánh donut được mô tả là khối tròn xoay của hình tròn tâm $I(0; 2)$, bán kính $R = 1$ quay quanh trục $Ox$.



![Hệ trục tọa độ và đường tròn tâm I(0;2)](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0355_fig_2.png)



Phương trình đường tròn $(E): x^2 + (y - 2)^2 = 1 \\[3pt] \Leftrightarrow \begin{cases} y = 2 + \sqrt{1 - x^2} \\[3pt] y = 2 - \sqrt{1 - x^2} \end{cases}$

Vậy $V = \pi \int_{-1}^{1} \left[ \left(2 + \sqrt{1 - x^2}\right)^2 - \left(2 - \sqrt{1 - x^2}\right)^2 \right] \mathrm{d}x = \pi \int_{-1}^{1} 8\sqrt{1 - x^2} \mathrm{d}x = \pi . 8 . \frac{1}{2}\pi = 4\pi^2 \approx 39$.

**Ví dụ 7.** Cho vật thể đáy là hình tròn có bán kính bằng $1$. Khi cắt vật thể bằng mặt phẳng vuông góc với trục $Ox$ tại điểm có hoành độ $x (-1 \le x \le 1)$ thì được thiết diện là một tam giác đều. Thể tích $V$ của vật thể đó là :

- (A) $V = \sqrt{3}$.
- (B) $V = 3\sqrt{3}$.
- (C) $V = \frac{4\sqrt{3}}{3}$.
- (D) $V = \pi$.

*Giải – Chọn C*



![Hình vẽ minh họa vật thể](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0356_fig_1.png)



Tam giác đều cạnh: $2y_M = 2\sqrt{1 - x^2}$

$S(x) = \frac{\sqrt{3}}{4} \cdot \text{cạnh}^2 = \frac{\sqrt{3}}{4} \cdot 4(1 - x^2) = \sqrt{3}(1 - x^2)$.

Vậy thể tích của vật thể cần tính là:

$$V = \int_{-1}^{1} S(x) \mathrm{d}x = \int_{-1}^{1} \sqrt{3}(1 - x^2) \mathrm{d}x = \frac{4\sqrt{3}}{3}.$$

**Ví dụ 8.** Cho hình vuông $ABCD$ có cạnh bằng $2$, bị phân chia làm $2$ phần bởi $1$ đường parabol có đỉnh $O$ là trung điểm của $CD$ (như hình vẽ). Thể tích của khối tròn xoay khi quay hình phẳng phần tô đậm (như hình vẽ) quanh trục $CD$ là



![Hình vẽ minh họa hình vuông và parabol](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0356_fig_2.png)

$$V = \frac{91}{10}\pi.$$

*Lời giải – Chọn D*

Đặt hệ trục tọa độ $Oxy$ với gốc tọa độ $O$, tia $Ox$ trùng với tia $OD, Oy$ cùng hướng với tia $DA$.

Khi đó đường parabol có dạng $y = ax^2$, qua $A(1; 2) \Rightarrow 2 = a.1^2 \Rightarrow a = 2 \Rightarrow (P): y = 2x^2$.

$$V = \pi \int_{0}^{1} \left[ 2^2 - (2x^2)^2 \right] dx = \frac{32\pi}{5}$$

**Ví dụ 9:** Người ta thiết kế đầu đạn của một quả bom là một khối tròn xoay đặc, khoét vào trong. Biết rằng thiết diện qua trục đối xứng của đầu đạn là hai Parabol với các kích thước như hình vẽ dưới đây.



![Thiết diện qua trục đối xứng của đầu đạn](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd24_p0357_fig_1.png)



Thể tích đầu đạn đó bằng $a\pi$. Tìm $a$.

**Đáp số:** ............................

*Lời giải – Chọn 24*

Bổ đề tính thể tích chảo Parabol:

$$V_{\text{chảo}} = \frac{1}{2}V_{\text{trụ}} = \frac{1}{2}\pi R^2 h$$

$$V = V_{\text{chảo 1}} - V_{\text{chảo 2}} = \frac{1}{2}\left( \pi . 4^2 . 4 - \pi . 2^2 . 4 \right) = 24\pi$$