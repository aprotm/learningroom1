# CHUYÊN ĐỀ 2: HÀM SỐ VÀ ĐỒ THỊ

> **Mã bài học:** `LEMP_CD02` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 23 - 30

---

### 1. KHÁI NIỆM HÀM SỐ BẬC HAI

Hàm số bậc hai là hàm số được cho bởi công thức:
$$y = ax^2 + bx + c$$
trong đó $x$ là biến số, $a, b, c$ là những hằng số và $a \neq 0$.
Tập xác định của hàm số bậc hai là $\mathbb{R}$.

### 2. ĐỒ THỊ HÀM SỐ BẬC HAI

Đồ thị hàm số $y = ax^2 + bx + c \,(a \neq 0)$ là một đường parabol có đỉnh là điểm $I\left(-\frac{b}{2a}; -\frac{\Delta}{4a}\right)$,

với $\Delta = b^2 - 4ac$ có trục đối xứng: $x = -\frac{b}{2a}$.

* **Chú ý:** 
- Nếu $a > 0$ thì parabol có bề lõm quay lên trên.
- Nếu $a < 0$ thì parabol có bề lõm quay xuống dưới.



![Đồ thị parabol với a > 0 và a < 0](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd02_p0023_fig_1.png)



### 3. DẤU CỦA TAM THỨC BẬC HAI

Tam thức bậc hai (đối với $x$) là biểu thức có dạng $ax^2 + bx + c$, trong đó $a, b, c$ là những số thực cho trước (với $a \neq 0$), được gọi là các hệ số của tam thức bậc hai.

* **Chú ý:** Nghiệm của phương trình bậc hai $ax^2 + bx + c = 0$ cũng được gọi là nghiệm của tam thức bậc hai $ax^2 + bx + c$.

* **Định lý:** Mối quan hệ giữa dấu của tam thức bậc hai $ax^2 + bx + c$ với dấu của hệ số $a$ trong từng trường hợp của $\Delta$ được phát biểu trong Định lí về dấu tam thức bậc hai sau đây:

- Cho tam thức bậc hai $f(x) = ax^2 + bx + c \,(a \neq 0)$, $\Delta = b^2 - 4ac$.
- Nếu $\Delta < 0$ thì $f(x)$ cùng dấu với hệ số $a$ với mọi $x \in \mathbb{R}$.
- Nếu $\Delta = 0$ thì $f(x)$ cùng dấu với hệ số $a$ với mọi $x \in \mathbb{R} \setminus \left\{-\frac{b}{2a}\right\}$.
- Nếu $\Delta > 0$ thì $f(x)$ có hai nghiệm phân biệt $x_1, x_2 \,(x_1 < x_2)$. Khi đó:
+ $f(x)$ cùng dấu với hệ số $a$ với mọi $x$ thuộc các khoảng $(-\infty; x_1)$ và $(x_2; +\infty)$.
+ $f(x)$ trái dấu với hệ số $a$ với mọi $x$ thuộc $(x_1; x_2)$.

### 4. BẤT PHƯƠNG TRÌNH BẬC HAI

* Bất phương trình bậc hai ẩn $x$ là bất phương trình có dạng $ax^2 + bx + c > 0$ (hoặc $ax^2 + bx + c \ge 0, ax^2 + bx + c < 0, ax^2 + bx + c \le 0$), trong đó $a, b, c$ là những số thực đã cho và $a \neq 0$.
* Số thực $x_0$ gọi là một nghiệm của bất phương trình bậc hai $ax^2 + bx + c > 0$, nếu $ax_0^2 + bx_0 + c > 0$. Tập hợp gồm tất cả các nghiệm của bất phương trình bậc hai $ax^2 + bx + c > 0$ gọi là tập nghiệm của bất phương trình.
* Giải bất phương trình bậc hai $f(x) = ax^2 + bx + c > 0$ là tìm tập nghiệm của nó, tức là tìm các khoảng mà trong đó $f(x)$ cùng dấu với hệ số $a$ (nếu $a > 0$) hay trái dấu với hệ số $a$ (nếu $a < 0$).

*Nhận xét:* Để giải bất phương trình bậc hai $ax^2 + bx + c > 0$ (hoặc $ax^2 + bx + c \ge 0, ax^2 + bx + c < 0, ax^2 + bx + c \le 0$) ta cần xét dấu tam thức $ax^2 + bx + c$, từ đó suy ra tập nghiệm.

Cho tam thức bậc hai $f(x) = ax^2 + bx + c \, (a \neq 0), \Delta = b^2 - 4ac$ .

- Nếu $\Delta < 0$ thì $f(x)$ cùng dấu với hệ số $a$ với mọi $x \in \mathbb{R}$ .

- Nếu $\Delta = 0$ thì $f(x)$ cùng dấu với hệ số $a$ với mọi $x \in \mathbb{R} \setminus \left\{ \frac{-b}{2a} \right\}$ .

- Nếu $\Delta > 0$ thì $f(x)$ có hai nghiệm phân biệt $x_1, x_2 \, (x_1 < x_2)$ . Khi đó: $f(x)$ cùng dấu với hệ số $a$ với mọi $x$ thuộc các khoảng $(-\infty; x_1)$ và $(x_2; +\infty)$ ; $f(x)$ trái dấu với hệ số $a$ với mọi $x$ thuộc khoảng $(x_1; x_2)$ .

## BẤT PHƯƠNG TRÌNH BẬC HAI

- Bất phương trình bậc hai ẩn $x$ là bất phương trình có dạng $ax^2 + bx + c > 0$ (hoặc $ax^2 + bx + c \ge 0, ax^2 + bx + c < 0, ax^2 + bx + c \le 0$), trong đó $a, b, c$ là những số thực đã cho và $a \neq 0$ .

- Số thực $x_0$ gọi là một nghiệm của bất phương trình bậc hai $ax^2 + bx + c > 0$, nếu $ax_0^2 + bx_0 + c > 0$ . Tập hợp gồm tất cả các nghiệm của bất phương trình bậc hai $ax^2 + bx + c > 0$ gọi là tập nghiệm của bất phương trình này.

- Giải bất phương trình bậc hai $f(x) = ax^2 + bx + c > 0$ là tìm tập nghiệm của nó, tức là tìm các khoảng mà trong đó $f(x)$ cùng dấu với hệ số $a$ (nếu $a > 0$) hay trái dấu với hệ số $a$ (nếu $a < 0$) .

*Nhận xét:* Để giải bất phương trình bậc hai $ax^2 + bx + c > 0$ (hoặc $ax^2 + bx + c \ge 0, ax^2 + bx + c < 0, ax^2 + bx + c \le 0$) ta cần xét dấu tam thức $ax^2 + bx + c$, từ đó suy ra tập nghiệm.

**Ví dụ 1.** Xác định parabol $(P): y = 3x^2 + bx + c$ biết $(P)$ cắt $Oy$ tại điểm có tung độ bằng $7$ và đỉnh có hoành độ bằng $-3$ .

*Lời giải:*
Chọn $y = 3x^2 + 18x + 7$

Parabol $(P): y = 3x^2 + bx + c$ cắt $Oy$ tại điểm có tung độ bằng $7$

$\Leftrightarrow 7 = 3.0^2 + b.0 + c \Leftrightarrow c = 7$

Đỉnh của parabol $(P): y = 3x^2 + bx + c$ có hoành độ bằng $-3$

$\Leftrightarrow -\frac{b}{2.3} = -3 \Leftrightarrow b = 18$

Vậy phương trình parabol $(P)$ là $y = 3x^2 + 18x + 7$ .

**Ví dụ 2.** Biết rằng $(P): y = ax^2 + bx + 2 \, (a > 1)$ đi qua điểm $M(-1; 6)$ và có tung độ đỉnh bằng $-\frac{1}{4}$ . Tính tích $P = ab$ bằng bao nhiêu?

*Đáp số:* .........................................................

**Ví dụ 3:** Tìm tất cả giá trị của $p$ để hàm số $f(x)=(p-3)x^2-2px+3p-6$ có tập giá trị là $[0;+\infty)$ với mọi $x \in \mathbb{R}$.
A. $p=1,5$.
B. $p=4$.
C. $p=6$.
D. $p=7$.

*Lời giải - Chọn C*

Để $f(x)$ có tập giá trị là $[0;+\infty)$ thì:
$$\left\{\begin{array}{l} p-3 > 0 \\ \Delta = 0 \end{array}\right. \Leftrightarrow \left\{\begin{array}{l} p > 3 \\ p^2-(p-3)(3p-6)=0 \end{array}\right. \Leftrightarrow p=6.$$

**Ví dụ 4:** Cho $f(x)$ là một hàm đa thức bậc hai và $f(x)>0$ với mọi $x \in \mathbb{R}$. Xét hàm số $g(x)=f(x)+f'(x)+f''(x)$, mệnh đề nào sau đây là đúng?
A. $g(x)$ nhận giá trị dương với mọi $x \in \mathbb{R}$.
B. $g(x)=0$ có nghiệm.
C. $g(x)$ có thể nhận giá trị âm.
D. $g(x)$ luôn nghịch biến trên $\mathbb{R}$.

*Lời giải - Chọn A*

Giả sử $f(x)=ax^2+bx+c$. Vì $f(x)>0 \forall x \in \mathbb{R}$ nên $a>0$ và $\Delta = b^2-4ac < 0$.
Ta có: $g(x)=ax^2+bx+c+2ax+b+2a=ax^2+(2a+b)x+2a+b+c$.
Xét $\Delta_g = (2a+b)^2-4a(2a+b+c)=-4a^2+b^2-4ac<0$, do đó $g(x)>0$ với mọi $x \in \mathbb{R}$.

**Ví dụ 5:** Cho $\alpha, \beta \in \mathbb{R}$. Nếu $\alpha, \beta^2$ là các nghiệm của phương trình bậc hai $x^2-px+1=0$ và $\alpha^2, \beta$ là các nghiệm của phương trình bậc hai $x^2-qx+8=0$, thì giá trị của $p+q$ bằng:

*Lời giải - Chọn 83/4*

Đối với phương trình: $x^2-px+1=0$ tích các nghiệm là: $\alpha\beta^2=1$.
Và đối với phương trình $x^2-qx+8=0$ tích các nghiệm là $\alpha^2\beta=8$.
Do đó, $(\alpha\beta^2)(\alpha^2\beta)=8 \Rightarrow \alpha^3\beta^3=8 \Rightarrow \alpha\beta=2$.
Từ $\alpha\beta^2=1$, ta có $\beta=\frac{1}{2}$ và từ $\alpha^2\beta=8$ ta có $\alpha=4$.
Theo định lí Vi ét ta có: $p=\alpha+\beta^2=4+\frac{1}{4}=\frac{17}{4}$ và $q=\alpha^2+\beta=16+\frac{1}{2}=\frac{33}{2}$.
Do đó $p+q=\frac{83}{4}$.

Theo định lí Vi ét ta có: $p = \alpha + \beta^2 = 4 + \frac{1}{4} = \frac{17}{4}$ và $q = \alpha^2 + \beta = 16 + \frac{1}{2} = \frac{33}{2}$.

Do đó $p + q = \frac{83}{4}$.

**Ví dụ 6.** Bảng sau cho biết bảng giá cước của một hãng taxi (đã bao gồm thuế VAT).

| Quãng đường ($x$ km) | $0 < x \le 0,7$ | $0,7 < x \le 30$ | $x > 30$ |
| :---: | :---: | :---: | :---: | 
| Giá cước | $10500$ đồng<br>(giá mở cửa) | $14800$ đồng/km | $12200$ đồng/km |

Nếu gọi $y$ (đồng) là số tiền phải trả thì $y$ có phải là hàm số của quãng đường $x$ (km) không? Nếu phải, hãy xác định công thức tính $y$.

Quãng đường $x$ (km) có phải là hàm số của số tiền phải trả $y$ (đồng) không? Giải thích.

Tính số tiền phải trả khi đi taxi hãng trên với quãng đường $15\text{ km}; 40\text{ km}$.

*Lời giải*

Với mỗi $x$ (km) quãng đường đi taxi chỉ có một giá trị tương ứng của số tiền phải trả $y$ (đồng) nên $y$ là hàm số của $x$.

$$y = \begin{cases} 10500 \text{ nếu } 0 < x \le 0,7 \\ 10500 + 14800(x - 0,7) \text{ nếu } 0,7 < x \le 30 \\ 10500 + 14800(30 - 0,7) + 12200(x - 30) \text{ nếu } x > 30 \end{cases}.$$

Hay $$y = \begin{cases} 10500 \text{ nếu } 0 < x \le 0,7 \\ 14800x + 140 \text{ nếu } 0,7 < x \le 30 \\ 12200x + 78140 \text{ nếu } x > 30 \end{cases}.$$

Số chỉ quãng đường $x$ không phải là hàm số của số tiền phải trả $y$ vì có 2 giá trị của số chỉ quãng đường là $0,3\text{ km}$ và $0,4\text{ km}$ đều tương ứng với số tiền $10500$ đồng.

Với $x = 15$ thì $y = 14800.15 + 140 = 222140$. Số tiền phải trả khi đi taxi với quãng đường $15\text{ km}$ là $222140$ đồng.

Với $x = 40$ thì $y = 12200.40 + 78140 = 566140$. Số tiền phải trả khi đi taxi với quãng đường $40\text{ km}$ là $566140$ đồng.

**Ví dụ 7.** Một chiếc cổng hình parabol như hình vẽ. Biết rằng chiều rộng của cổng và chiều cao của cổng là $12\text{ m}$ và $15\text{ m}$. Một con nhện bò từ mặt đất điểm $A$ và dừng lại ở vị trí điểm $X$ (hình vẽ). Biết con nhện cách trục đối xứng của cổng là $4\text{ m}$, hỏi con nhện đang ở độ cao bao nhiêu $m$ so với mặt đất?



![Hình vẽ minh họa cổng parabol và con nhện](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd02_p0026_fig_1.png)



**Đáp án:** ....................................

$(P)$ có đỉnh: $I(x_0;y_0)$ có phương trình: $y = a(x - x_0)^2 + y_0$.
Hay $(P): y = a(x - 0)^2 + 15 iff y = ax^2 + 15$.

$(P)$ đi qua $B(6; 0) iff 0 = a \. 6^2 + 15 iff a = -\frac{5}{12} iff (P): y = -\frac{5}{12}x^2 + 15$.

Xét $X(-4; y_X) \in (P) iff y_X = -\frac{5}{12}(-4)^2 + 15 = -\frac{25}{3}$.

**Ví dụ 8.** Với giá trị nào của tham số $m$ thì hàm số $y = \sqrt{x^2 - 4x + 3m - 2}$ có tập xác định là $\mathbb{R}$?

*Giải*

Xét tam thức $f(x) = x^2 - 4x + 3m - 2$ có hệ số $a = 1 > 0$.
Hàm số $y = \sqrt{x^2 - 4x + 3m - 2}$ có tập xác định là $\mathbb{R}$ khi tam thức $f(x)$ nhận giá trị không âm với mọi $x \in \mathbb{R}$.

Ta có: $f(x) \ge 0$ với mọi $x \in \mathbb{R}$ khi $\Delta' \le 0 iff 4 - (3m - 2) \le 0 iff m \ge 2$.

Vậy với $m \ge 2$ thì hàm số $y = \sqrt{x^2 - 4x + 3m - 2}$ có tập xác định là $\mathbb{R}$.

**Ví dụ 9.** Tại một buổi khai trương, người ta làm một cổng chào có đường viền trong của mặt cắt là đường parabol. Người ta đo khoảng cách giữa hai chân cổng là $4,5\text{ m}$. Từ một điểm trên thân cổng người ta đo được khoảng cách tới mặt đất (điểm $H$) là $1,8\text{ m}$ và khoảng cách từ điểm $H$ tới chân cổng gần nhất là $1\text{ m}$. Hãy tính chiều cao của cổng chào đó (tính theo đường viền trong) theo đơn vị mét (kết quả làm tròn đến hàng phần mười).



![Hình minh họa cổng chào](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd02_p0027_fig_1.png)



*Giải - Chọn 2,6*

Chọn hệ trục tọa độ sao cho gốc tọa độ $O$ trùng với một chân cổng, trục hoành nằm trên đường nối hai chân cổng (đơn vị trên các trục tính theo mét).



![Hệ trục tọa độ biểu diễn parabol của cổng chào](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd02_p0027_fig_2.png)



Gọi hàm số bậc hai có đồ thị chứa đường viền trong của cổng chào trên là $y = ax^2 + bx + c$.
Từ giả thiết, ta có đồ thị hàm số đi qua các điểm $O(0; 0), A(4,5; 0)$ và $B(1; 1,8)$.
Thay tọa độ các điểm vào hàm số, ta được $c = 0$ và hệ phương trình:

$$\begin{cases} 4,5^2 a + 4,5b = 0 \\ 1^2 a + 1b = 1,8 \end{cases} \Leftrightarrow \begin{cases} a = -\frac{18}{35} \\ b = \frac{81}{35} \end{cases}$$

Suy ra ta có hàm số: $y = -\frac{18}{35}x^2 + \frac{81}{35}x$.

Từ đó, đỉnh của đồ thị hàm số trên có tung độ là: $-\frac{18}{35}\left(\frac{9}{4}\right)^2 + \frac{81}{35}\cdot\frac{9}{4} \approx 2,6$

Vậy chiều cao của cổng là khoảng $2,6\text{ m}$.

**Ví dụ 11.** Xem hình vẽ bên dưới là một vận động viên ném bóng đã ném xiên một quả bóng từ vị trí $B$ cách trục $Ox$ (là mặt đất) $1\text{ m}$ và quả bóng đi theo hình parabol. Khi quả bóng ở vị trí $S$ cao nhất cách mặt đất $\frac{529}{88}\text{ m}$ và cách đường thẳng $OB$ một khoảng bằng $\frac{21}{2}\text{ m}$. Hỏi vận động viên ném quả bóng chạm đất cách đường thẳng $OB$ bao nhiêu mét?



![Hình minh họa quỹ đạo ném bóng của vận động viên](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd02_p0028_fig_1.png)



**Đáp số:** .............................................

**🎯 Giải**

Gọi phương trình parabol là $(P): h = ax^2 + bx + c$.

Ta thấy $(P)$ có đỉnh $S\left(\frac{21}{2}; \frac{529}{88}\right)$ và đi qua điểm $B(0; 1)$

$$\Leftrightarrow \begin{cases} 1 = a \cdot 0^2 + b \cdot 0 + c \\ \frac{529}{88} = a \cdot \left(\frac{21}{2}\right)^2 + b \cdot \frac{21}{2} + c \\ \frac{b}{2a} = \frac{21}{2} \end{cases} \Leftrightarrow \begin{cases} c = 1 \\ \frac{441}{4}a + \frac{21}{2}b + c = \frac{529}{88} \\ 21a + b = 0 \end{cases} \Leftrightarrow \begin{cases} a = -\frac{1}{22} \\ b = \frac{21}{22} \\ c = 1 \end{cases}$$

$$\Rightarrow h = -\frac{1}{22}x^2 + \frac{21}{22}x + 1 = 0 \Leftrightarrow \begin{bmatrix} x = 22 \\ x = -1 \end{bmatrix}$$

Vậy vận động viên ném quả bóng chạm đất cách đường thẳng $OB$ $22\text{ m}$.

**Ví dụ 11.** Một chiếc cổng như hình vẽ, trong đó $CD = 6m, AD = 4m$, phía trên cổng có dạng hình Parabol.



![Minh họa cổng parabol và xe container](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd02_p0029_fig_1.png)



Người ta cần thiết kế cổng sao cho những chiếc xe container chở hàng với bề ngang thùng xe là $4m$, chiều cao $5,6m$ có thể đi qua được (chiều cao được tính từ mặt đường đến nóc thùng xe và thùng xe có dạng hình hộp chữ nhật). Hỏi đỉnh $I$ của parabol (theo mép dưới của cổng) cách mặt đất tối thiểu bao nhiêu?

*Đáp số:* $4\frac{172}{25}m$

**Giải – Chọn 172/25**

Chọn hệ trục toạ độ như hình vẽ:



![Hệ tọa độ của parabol](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd02_p0029_fig_2.png)



Dựa vào cách chọn hệ trục toạ độ ta suy ra phương trình parabol có dạng
$$y = ax^2 + c, (a < 0)$$

Toạ độ các điểm $A, B$ là $A(-3; 0), B(3; 0)$.

Vì tính đối xứng của chiếc cổng nên ta xét vị trí container đi qua thuận lợi nhất về chiều cao khi tâm của thùng xe thuộc trục $Oy$.

Ta xét trường hợp khi container vừa chạm vòm cổng tức là parabol đi qua điểm $M(2; 1,6)$

Khi đó ta có hệ:
$$\left\{ \begin{aligned} 9a + c &= 0 \\ 4a + c &= 1,6 \end{aligned} \right. \Leftrightarrow \left\{ \begin{aligned} a &= -\frac{8}{25} \\ c &= \frac{72}{25} \end{aligned} \right. \Rightarrow I\left(0; \frac{72}{25}\right)$$

Vậy đỉnh $I$ cách mặt đất tối thiểu $4 + \frac{72}{25} = \frac{172}{25}m$

**Ví dụ 12.** Khi quả bóng được đá lên, nó sẽ đạt độ cao nào đó rồi rơi xuống đất. Biết rằng quỹ đạo của quả bóng là một cung parabol trong mặt phẳng với hệ tọa độ $Oth$, $t$ là thời gian tính theo giây, mốc thời gian là khi quả bóng được đá lên, $h$ là độ cao tính theo m. Giả thiết quả bóng được đá từ độ cao $6\text{m}$ và đạt được độ cao $17\text{m}$ sau $1$ giây, đồng thời quả bóng đạt được độ cao lớn nhất tại thời điểm giây thứ $6$ kể từ lúc đá. Tính thời gian ngắn nhất (theo giây) kể từ khi đá để quả bóng đạt độ cao $26\text{m}$.



![Quỹ đạo chuyển động của quả bóng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd02_p0030_fig_1.png)



**Đáp số:** $2$

*Lời giải:*

**Chọn 2**

Gọi phương trình của parabol quỹ đạo là $h(t) = at^2 + bt + c$.

Từ giả thiết suy ra parabol đi qua các điểm $A(0; 6)$, $B(1; 17)$ và có đỉnh tại hoành độ $t = 6$.

Từ đó ta có hệ phương trình:
$$\left\{\begin{aligned} c &= 6 \\ a + b + c &= 17 \\ -\frac{b}{2a} &= 6 \end{aligned}\right. \Leftrightarrow \left\{\begin{aligned} a &= -1 \\ b &= 12 \\ c &= 6 \end{aligned}\right.$$

$\Rightarrow$ Phương trình parabol quỹ đạo là $h(t) = -t^2 + 12t + 6$.

$$h(t) = 26 \Leftrightarrow t^2 - 12t + 20 = 0 \Leftrightarrow \left[\begin{aligned} t &= 2 \\ t &= 10 \end{aligned}\right.$$

Vậy thời gian ngắn nhất kể từ khi đá để quả bóng đạt độ cao $26\text{m}$ là $2$ giây.

**Ví dụ 13.** Có bao nhiêu giá trị của $k$ sao cho phương trình $x^2 + kx + 36 = 0$ có hai nghiệm nguyên phân biệt.

A. $6$.

B. $8$.

C. $10$.

D. $4$.

*Lời giải:*

**Chọn B**

Phương trình $x^2 + kx + 36 = 0$ có hai nghiệm phân biệt là $x_1$ và $x_2$.

Theo hệ thức Viet:
$$\left\{\begin{aligned} x_1 + x_2 &= -k \\ x_1 x_2 &= 36 \end{aligned}\right.$$

Ta có:
$$36 = 1.36 = 2.18 = 3.12 = 4.9 = (-1).(-36) = (-2).(-18) = (-3).(-12) = (-4).(-9)$$

$\Rightarrow$ có $8$ cặp $(x_1; x_2)$ là các số nguyên, phân biệt thoả mãn.

Mỗi cặp $(x_1; x_2)$ cho $1$ giá trị $k = -(x_1 + x_2)$. Vậy có $8$ giá trị $k$ thoả mãn.