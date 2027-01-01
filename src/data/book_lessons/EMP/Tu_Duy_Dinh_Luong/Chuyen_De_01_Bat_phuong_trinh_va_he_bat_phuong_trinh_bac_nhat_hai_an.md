# CHUYÊN ĐỀ 1: BẤT PHƯƠNG TRÌNH VÀ HỆ BẤT PHƯƠNG TRÌNH BẬC NHẤT HAI ẨN

> **Mã bài học:** `LEMP_CD01` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 6 - 13

---

### 1. Bất phương trình bậc nhất hai ẩn

**Khái niệm:**

Bất phương trình bậc nhất hai ẩn $x, y$ có dạng tổng quát là:

$$ax + by \le c \quad (ax + by \ge c, ax + by < c, ax + by > c)$$

Trong đó $a, b, c$ là các số thực đã cho, $a$ và $b$ không đồng thời bằng $0$, $x$ và $y$ là các ẩn số.

Cặp số $(x_0, y_0)$ được gọi là **nghiệm** của bất phương trình bậc nhất hai ẩn $ax + by \le c$ nếu bất đẳng thức $ax_0 + by_0 \le c$ đúng.

### 2. Biểu diễn miền nghiệm của bất phương trình bậc nhất hai ẩn

Trong mặt phẳng tọa độ $Oxy$, tập hợp các điểm có tọa độ là nghiệm của bất phương trình được gọi là miền nghiệm của bất phương trình đó.

*Chú ý:* Nghiệm và miền nghiệm của các bất phương trình dạng $ax + by > c$, $ax + by \le c$ và $ax + by \ge c$ được định nghĩa tương tự.

Người ta chứng minh được rằng đường thẳng $d$ có phương trình $ax + by = c$ chia mặt phẳng tọa độ $Oxy$ thành hai nửa mặt phẳng bờ $d$:

- Một nửa mặt phẳng (không kể bờ $d$) gồm các điểm có tọa độ $(x; y)$ thỏa mãn $ax + by > c$;
- Nửa mặt phẳng còn lại (không kể bờ $d$) gồm các điểm có tọa độ $(x; y)$ thỏa mãn $ax + by < c$.
- Bờ $d$ gồm các điểm có tọa độ $(x; y)$ thỏa mãn $ax + by = c$.

*Chú ý:* Đối với bất phương trình dạng $ax + by \le c$ hoặc $ax + by \ge c$ thì miền nghiệm là nửa mặt phẳng kể cả đường thẳng $d$.

**3. HỆ BẤT PHƯƠNG TRÌNH BẬC NHẤT HAI ẨN**

* **Khái niệm:**

Hệ bất phương trình bậc nhất hai ẩn $x, y$ là một hệ gồm hai hay nhiều bất phương trình bậc nhất hai ẩn $x, y$. Mỗi nghiệm chung của các bất phương trình trong hệ được gọi là một nghiệm của hệ bất phương trình đó.

**4. BÀI TOÁN QUY HOẠCH TUYẾN TÍNH**

Bài toán quy hoạch tuyến tính hai biến $x, y$ là bài toán tìm giá trị nhỏ nhất hoặc giá trị lớn nhất của biểu thức $F = F(x; y) = ax + by$, trong đó $a, b$ là các hằng số không đồng thời bằng $0$ và $(x; y)$ thuộc tập nghiệm $M$ của một hệ bất phương trình bậc nhất theo hai biến $x, y$. Biểu thức $F = ax + by$ gọi là hàm mục tiêu và tập $M$ gọi là tập phương án của bài toán.

Bài toán tìm giá trị nhỏ nhất viết dưới dạng: $$\begin{cases} F = ax + by \rightarrow \min \\ (x; y) \in M \end{cases}$$

Bài toán tìm giá trị lớn nhất viết dưới dạng: $$\begin{cases} F = ax + by \rightarrow \max \\ (x; y) \in M \end{cases}$$

* **Lưu ý:** Nếu tập $M$ là miền đa giác (miền đóng), thì $F$ đạt giá trị lớn nhất hoặc giá trị nhỏ nhất tại một trong các đỉnh của đa giác (gọi là các điểm cực biên).

Xét bài toán quy hoạch tuyến tính với hàm mục tiêu $F = ax + by$ với tập phương án $M$.

* **Bước 1.** Biểu diễn tập phương án $M$ của bài toán trên mặt phẳng $Oxy$.
* **Bước 2.** Lấy một điểm $I$ bất kì thuộc tập $M$. Vẽ đường thẳng $d$ đi qua $I$ nhận $\vec{n} = (a; b)$ làm vectơ pháp tuyến.
* **Bước 3.** Cho đường thẳng $d$ tịnh tiến theo một vectơ cùng phương với vectơ $\vec{n}$ sao cho $d$ luôn có điểm chung với $M$.

Đối với bài toán tìm giá trị nhỏ nhất, cho $d$ tịnh tiến theo vectơ ngược hướng với vectơ $\vec{n}$.

Đối với bài toán tìm giá trị lớn nhất, cho $d$ tịnh tiến theo vectơ cùng hướng với vectơ $\vec{n}$.

* **Bước 4.** Tìm điểm $(x_0; y_0) \in M \cap d$ mà từ đó $d$ bắt đầu rời khỏi $M$. Điểm $(x_0; y_0)$ chính là nghiệm của bài toán.

Nếu đường thẳng $d$ luôn có điểm chung và không rời khỏi tập phương án $M$, ta kết luận bài toán vô nghiệm.

**Ví dụ 1.** Biểu diễn hình học tập nghiệm của hệ bất phương trình $\begin{cases} 3x + y \le 6 \\ x + y \le 4 \\ x \ge 0 \\ y \ge 0 \end{cases}$ ta được một miền đa giác. Tính diện tích của đa giác đó (đơn vị diện tích).

Đáp số: ...................

*Lời giải – Chọn 5*

Vẽ các đường thẳng trên cùng một hệ trục toạ độ $Oxy$ các đường thẳng: $d_1: 3x + y = 6$; $d_2: x + y = 4$; $d_3: x = 0$; $d_4: y = 0$.

Miền nghiệm là miền tứ giác $OAIC$ (trong hình vẽ), với $A(2;0), I(1;3)$ và $C(0;4)$.

$AI: 3x + y = 6$ cắt trục tung tại điểm $E(0;6)$.

Ta có: $S_{AOCI} = S_{AOE} - S_{CIE} = \frac{1}{2}.2.6 - \frac{1}{2}.2.1 = 5$.



![Đồ thị miền nghiệm ví dụ 1](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0008_fig_1.png)



**Ví dụ 2.** Biểu thức $L = y - x$, với $x$ và $y$ thoả mãn hệ bất phương trình $\begin{cases} 2x + 3y - 6 \le 0 \\ x \ge 0 \\ 2x - 3y - 1 \le 0 \end{cases}$, đạt giá trị lớn nhất là $a$ và đạt giá trị nhỏ nhất là $b$. Hãy chọn kết quả đúng.

(A) $a = \frac{25}{8}; b = -2$.

(B) $a = 2; b = -\frac{11}{12}$.

(C) $a = 3; b = 0$.

(D) $a = 3; b = -\frac{9}{8}$.

*Lời giải – Chọn B*

Ta biểu diễn miền ngiệm của hệ bất phương trình $\begin{cases} 2x + 3y - 6 \le 0 \\ x \ge 0 \\ 2x - 3y - 1 \le 0 \end{cases}$ trên hệ trục tọa độ.

Miền nghiệm là phần được tô đậm như hình vẽ.



![Đồ thị miền nghiệm ví dụ 2](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0008_fig_2.png)



Miền nghiệm là tam giác $ABC$ với $A\left(\frac{7}{4}; \frac{5}{6}\right)$, $B(0;2)$, $C\left(0; -\frac{1}{3}\right)$.

Biểu thức $L = y - x$ chỉ đạt giá trị lớn nhất và nhỏ nhất tại các điểm $A, B, C$. Thay các tọa độ các điểm $A, B, C$ vào biểu thức $L$, ta tìm được $a = 2; b = -11/12$.

**Ví dụ 3.** Tìm giá trị lớn nhất của $F = 5x + 4y$, biết $x, y$ là các số thực thỏa mãn
$$\begin{cases} 2x + y \ge 3 \\ 3y - x \le 9 \\ 2x + y \le 10 \end{cases}$$

**Đáp số:** ...................................

*Lời giải – Chọn 31*

Tập phương án $M$ của bài toán là phần được tô màu ở hình vẽ, với $A(0; 3), B(3; 4)$.



![Đồ thị miền nghiệm ví dụ 3](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0009_fig_1.png)



Lấy điểm $I(3; 0)$ thuộc $M$. Vẽ đường thẳng $d$ qua $I$, nhận $\vec{n} = (5; 4)$ làm vecto pháp tuyến.

Do bài toán yêu cầu tìm giá trị lớn nhất nên $d$ tịnh tiến theo vecto cùng hướng với $\vec{n}$. Điểm $B \in M$ chính là vị trí trên $M$ mà từ đó $d$ bắt đầu dời khỏi $M$. Vậy giá trị lớn nhất của $F$ đạt được tại $x = 3; y = 4$, hay giá trị lớn nhất: $F = 5.3 + 4.4 = 31$.

**Ví dụ 4.** Có bao nhiêu giá trị nguyên của tham số $m$ thuộc $[-20; 20]$ để $x - y + m \le 0$ với mọi cặp số $(x; y)$ thoả mãn hệ bất phương trình sau
$$\begin{cases} -2x + y \le 2 \\ -x + 2y \le 4 \\ x + y \le 5 \\ y \ge 0 \end{cases}$$

**Đáp số:** ...................................

*Lời giải – Chọn 16*

Miền nghiệm của hệ là miền tứ giác $ABCD$ với $A(-1; 0), B(5; 0), C(2; 3)$ và $D(0; 2)$.



![Đồ thị miền nghiệm ví dụ 4](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0009_fig_2.png)



Ta có $x - y + m \le 0 \iff m \le -x + y$. Đặt $F = -x + y$, để $m \le F$ với mọi $x, y$ thỏa mãn điều kiện đề bài thì $m \le \min F(x; y)$, giá trị nhỏ nhất của $F$ tại một trong các điểm cực biên $A, B, C, D$. Ta thay các điểm đó vào, giá trị $F$ lần lượt là $1; -5; 1; 2$. Do đó $m \le -5$.

Vậy trong đoạn $[-20; 20]$ thì có $16$ giá trị nguyên của $m$ thoả mãn bài toán.

**Ví dụ 5.** Một công ty sản xuất hai mẫu sản phẩm $A$ và $B$. Mỗi sản phẩm mẫu $A$ cần 9 giờ công để chế tạo và 1 giờ công để hoàn thiện. Mỗi sản phẩm mẫu $B$ cần 12 giờ công để chế tạo và 3 giờ công để hoàn thiện. Thời gian lao động tối đa ở các khâu chế tạo và hoàn thiện lần lượt là 180 giờ và 30 giờ. Công ty kiếm được lợi nhuận $80000$ đồng trên mỗi mẫu $A$ và $120000$ đồng trên mỗi mẫu $B$. Công ty cần lên kế hoạch số sản phẩm cần sản xuất ở mỗi loại sao cho lợi nhuận thu được là tối đa trong thời gian cho phép. Lập mô hình toán học cho vấn đề mà công ty cần giải quyết. Nêu rõ hàm mục tiêu và tập phương án của bài toán trong mô hình đó.

*Lời giải – 12 sản phẩm mẫu $A$ và 6 sản phẩm mẫu $B$

Gọi $x, y$ lần lượt là số sản phẩm mẫu $A$ và số sản phẩm mẫu $B$ công ty dự kiến sản xuất. Lợi nhuận công ty thu được là $F = 80x + 120y$ (nghìn đồng). Thời gian chế tạo và thời gian gia công hai mẫu sản phẩm $A$ và $B$ theo dự kiến lần lượt là $9x + 12y$ (giờ) và $x + 3y$ (giờ).

Theo đề bài, các biểu thức này phải thỏa mãn điều kiện: $\begin{cases} 9x + 12y \le 180 \\ x + 3y \le 30 \end{cases}$

Mô hình toán học cho bài toán trên là: 
$$\begin{cases} F = 80x + 120y \to \max \\ 9x + 12y \le 180 \\ x + 3y \le 30 \\ x \ge 0 \\ y \ge 0 \end{cases}$$

Tập phương án $M$ được biểu diễn trong mặt phẳng $Oxy$ là miền tứ giác $OABC$ với tọa độ các đỉnh $O(0; 0), A(0; 10), B(12; 6)$ và $C(20; 0)$.

Giá trị của hàm mục tiêu $F$ tại các đỉnh $O, A, B, C$ lần lượt là $0; 1200; 1680; 1600$.

$F$ đạt giá trị lớn nhất là $1680$ (nghìn đồng) tại $B(12; 6)$. Do đó để công ty thu được lợi nhuận tối đa trong thời gian cho phép, cần sản xuất $12$ sản phẩm mẫu $A$ và $6$ sản phẩm mẫu $B$.

Ta có $x-y\le 0 \Leftrightarrow m\le -x+y$. Đặt $F=-x+y$, để $m\le F$ với mọi $x, y$ thỏa mãn điều kiện để bài thì $m\le \min F(x; y)$, giá trị nhỏ nhất của $F$ tại một trong các điểm cực biên $A, B, C, D$. Ta thay các điểm đó vào, giá trị $F$ lần lượt là $1; -5; 1; 2$. Do đó $m\le -5$.

Vậy trong đoạn $[-20; 20]$ thì có $16$ giá trị nguyên của $m$ thoả mãn bài toán.



![Đồ thị miền nghiệm ví dụ](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0010_fig_1.png)



**Ví dụ 5.** Một công ty sản xuất hai mẫu sản phẩm $A$ và $B$. Mỗi sản phẩm mẫu $A$ cần $9$ giờ công để chế tạo và $1$ giờ công để hoàn thiện. Mỗi sản phẩm mẫu $B$ cần $12$ giờ công để chế tạo và $3$ giờ công để hoàn thiện. Thời gian lao động tối đa ở các khâu chế tạo và hoàn thiện lần lượt là $180$ giờ và $30$ giờ. Công ty kiếm được lợi nhuận $80000$ đồng trên mỗi mẫu $A$ và $120000$ đồng trên mỗi mẫu $B$. Công ty cần lên kế hoạch số sản phẩm cần sản xuất ở mỗi loại sao cho lợi nhuận thu được là tối đa trong thời gian cho phép. Lập mô hình toán học cho vấn đề mà công ty cần giải quyết. Nêu rõ hàm mục tiêu và tập phương án của bài toán trong mô hình đó.

*Lời giải – $12$ sản phẩm mẫu $A$ và $6$ sản phẩm mẫu $B$*

Gọi $x, y$ lần lượt là số sản phẩm mẫu $A$ và số sản phẩm mẫu $B$ công ty dự kiến sản xuất. Lợi nhuận công ty thu được là $F=80x+120y$ (nghìn đồng). Thời gian chế tạo và thời gian gia công hai mẫu sản phẩm $A$ và $B$ theo dự kiến lần lượt là $9x+12y$ (giờ) và $x+3y$ (giờ).

Theo đề bài, các biểu thức này phải thỏa mãn điều kiện: $\begin{cases} 9x+12y\le 180 \\ x+3y\le 30 \end{cases}$

Mô hình toán học cho bài toán trên là: 
$$\begin{cases} F=80x+120y \to \max \\ 9x+12y\le 180 \\ x+3y\le 30 \\ x\ge 0 \\ y\ge 0 \end{cases}$$

Tập phương án $M$ được biểu diễn trong mặt phẳng $Oxy$ là miền tứ giác $OABC$ với tọa độ các đỉnh $O(0;0), A(0;10), B(12;6)$ và $C(20;0)$.

Giá trị của hàm mục tiêu $F$ tại các đỉnh $O, A, B, C$ lần lượt là $0; 1200; 1680; 1600$.

$F$ đạt giá trị lớn nhất là $1680$ (nghìn đồng) tại $B(12;6)$. Do đó để công ty thu được lợi nhuận tối đa trong thời gian cho phép, cần sản xuất $12$ sản phẩm mẫu $A$ và $6$ sản phẩm mẫu $B$.

**Ví dụ 6.** Bác An dự định trồng ngô và đậu xanh trên một mảnh đất có diện tích $6$ ha (ha). Nếu trồng $1$ ha ngô thì cần phải trả tiền công cho $10$ ngày lao động và thu được $40$ triệu đồng. Nếu trồng $1$ ha đậu xanh thì cần phải trả tiền công cho $20$ ngày lao động và thu được $50$ triệu đồng. Bác An thu được nhiều nhất bao nhiêu triệu đồng? Biết bác An không thể trả tiền công quá $80$ ngày lao động.

*Đáp án:* ............................................

*Lời giải:* Chọn $260$

Gọi $x$ là số hecta (ha) đất trồng ngô và $y$ là số hecta đất trồng đậu xanh.

Từ các giả thiết, ta có hệ điều kiện ràng buộc: 
$$\begin{cases} x+y \le 6 \\ 10x+20y \le 80 \\ x \ge 0 \\ y \ge 0 \end{cases}$$

Biểu diễn miền nghiệm của hệ bất phương trình này trên hệ trục tọa độ $Oxy$ ta được miền tứ giác $OABC$. Toạ độ các đỉnh của tứ giác đó là: $O(0;0), A(0;4), B(4;2), C(6;0)$



![Biểu diễn miền nghiệm của hệ bất phương trình](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0011_fig_1.png)



Gọi $F$ là số tiền (đơn vị: triệu đồng) bác An thu được, ta có: $F(x;y) = 40x+50y$

$F(0;0)=0$, $F(0;4)=200$, $F(4;2)=260$, $F(6;0)=240$

$F$ đạt giá trị lớn nhất bằng $260$ tại điểm $B$. Vậy bác An thu được nhiều tiền nhất là $260$ triệu đồng.

**Ví dụ 7.** Một công ty sản xuất hai loại hóa chất $A$ và $B$. Mỗi loại hóa chất này đều cần đến cùng một loại nguyên liệu thô là $P$ và $Q$. Bảng dưới đây cho biết số đơn vị của $P$ và $Q$ cần thiết để sản xuất một đơn vị của $A$ và một đơn vị của $B$, cùng với số lượng tối đa sẵn có của $P$ và $Q$.

| Nguyên liệu thô \ Hóa chất | A | B | Số lượng tối đa |
|---|---|---|---|
| P | 3 | 2 | 120 |
| Q | 2 | 5 | 160 |

Công ty thu được lợi nhuận lần lượt là $35$ nghìn đồng và $40$ nghìn đồng khi bán một đơn vị hóa chất $A$ và một đơn vị hóa chất $B$. Nếu toàn bộ sản phẩm $A$ và $B$ được bán hết, tính lợi nhuận tối đa công ty có thể thu được (đơn vị nghìn đồng, làm tròn đến hàng đơn vị).

**Đáp số:** \dots

*Lời giải – Chọn $1764$*

Gọi số đơn vị $A$ mà công ty sản xuất là $x$, số đơn vị $B$ mà công ty sản xuất là $y$ thì ta có
$$\begin{cases} 3x+2y \le 120 \\ 2x+5y \le 160 \\ x \ge 0 \\ y \ge 0 \end{cases}$$

Lợi nhuận được tính bởi $Z = 35x+40y$. Ta có giao điểm của hai đường thẳng $3x+2y=120$ và $2x+5y=160$ có tọa độ $\left(\frac{280}{11}; \frac{240}{11}\right)$.

Vậy lợi nhuận tối đa là $Z = 35.\frac{280}{11}+40.\frac{240}{11} \approx 1764$ (nghìn đồng)

--- 

**Ví dụ 8.** Trong một cuộc thi pha chế, hai đội $A, B$ được sử dụng tối đa $24\text{ g}$ hương liệu, $9\text{ lít}$ nước và $210\text{ g}$ đường để pha chế nước cam và nước táo. Để pha chế $1\text{ lít}$ nước cam cần $30\text{ g}$ đường, $1\text{ lít}$ nước và $1\text{g}$ hương liệu; pha chế $1\text{ lít}$ nước táo cần $10\text{ g}$ đường, $1\text{ lít}$ nước và $4\text{ g}$ hương liệu. Mỗi lít nước cam nhận được $60$ điểm thưởng, mỗi lít nước táo nhận được $80$ điểm thưởng. Đội $A$ pha chế được $x$ lít nước cam và $y$ lít nước táo và dành được điểm thưởng cao nhất. Hiệu số $x-y$ là

A. $1$.

B. $3$.

C. $-1$.

D. $-6$.

*Lời giải – Chọn C*

Ta có $x, y$ lần lượt là số lít nước cam và số lít nước táo mà đội $A$ cần pha chế để dành được điểm thưởng cao nhất.

Suy ra số gam đường cần dùng là: $30x+10y$, số lít nước cần dùng là: $x+y$, số gam hương liệu cần dùng là: $x+4y$.

Theo giả thiết ta có: 
$$\begin{cases} x \ge 0 \\ y \ge 0 \\ 30x+10y \le 210 \, (*) \\ x+y \le 9 \\ x+4y \le 24 \end{cases}$$

Số điểm thưởng nhận được sẽ là $P(x;y)=60x+80y$.

Ta đi tìm giá trị nhỏ nhất của biểu thức $P$ với $x,y$ thỏa mãn $(*)$

Miền nghiệm là phần hình vẽ tô màu ở hình dưới, hay là ngũ giác $OBCDE$ với $O(0;0)$, $B(0;6)$, $C(4;5)$, $D(6;3)$, $E(7;0)$. Biểu thức $P = 60x+80y$ đạt GTLN tại $(x;y)$ là tọa độ một trong các đỉnh của ngũ giác.



![Đồ thị miền nghiệm ngũ giác OBCDE](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0012_fig_1.png)

Thay lần lượt tọa độ các điểm $O, B, C, D, E$ vào biểu thức $P(x; y)$ ta được: $P(0; 0) = 0$; $P(0; 6) = 480$; $P(4; 5) = 640$; $P(6; 3) = 600$; $P(7; 0) = 420$

$\Rightarrow x = 4; y = 5 \Rightarrow x - y = -1$



![Đồ thị miền nghiệm ví dụ](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0013_fig_1.png)



**Ví dụ 9.** Trong một cuộc thi về "bữa ăn dinh dưỡng", ban tổ chức yêu cầu để đảm bảo lượng dinh dưỡng hằng ngày thì mỗi gia đình có $4$ thành viên cần ít nhất $900$ đơn vị prôtêin và $400$ đơn vị Lipit trong thức ăn hằng ngày. Mỗi kg thịt bò chứa $800$ đơn vị prôtêin và $200$ đơn vị Lipit, $1$ kg thịt heo chứa $600$ đơn vị prôtêin và $400$ đơn vị Lipit. Biết rằng người nội trợ chỉ được chi tối đa $200$ ngàn đồng để mua thịt. Biết rằng $1$ kg thịt bò giá $200$ ngàn đồng, $1$ kg thịt heo giá $100$ ngàn đồng. Chi phí thấp nhất cho khẩu phần thức ăn mà vẫn đảm bảo chất dinh dưỡng?

**Đáp số:** ...................................

*Giải – Chọn 150*

Gọi $x$ là số kg thịt bò, $y$ là số kg thịt heo cần mua ($x \ge 0, y \ge 0$).

Chi phí để mua thức ăn là $200x + 100y$ (ngàn đồng)

Lượng dinh dưỡng prôtêin của đồ ăn là $800x + 600y$.

Lượng dinh dưỡng Lipit của đồ ăn là $200x + 400y$.

Theo giả thiết ta có hệ bất phương trình: 
$$\left\{\begin{array}{l}200x + 100y \le 200\\200x + 400y \ge 400\\800x + 600y \ge 900\\x \ge 0\\y \ge 0\end{array}\right. \Leftrightarrow \left\{\begin{array}{l}2x + y \le 2\\x + 2y \ge 2\\8x + 6y \ge 9 \quad (*)\\x \ge 0\\y \ge 0\end{array}\right.$$

Bài toán trở thành: Tìm các số $x$ và $y$ thỏa mãn hệ bất phương trình $(*)$ sao cho $f(x; y) = 200x + 100y$ nhỏ nhất.

Vẽ miền nghiệm của hệ bất phương trình $(*)$, ta có miền nghiệm là miền tứ giác $ABCD$ như hình bên.



![Đồ thị miền nghiệm tứ giác ABCD](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd01_p0013_fig_2.png)



Với $A\left(0, 6; 0, 7\right), B\left(0; 1, 5\right), C\left(0; 2\right), D\left(\frac{2}{3}; \frac{2}{3}\right)$.

Xét tại các đỉnh $A, B, C, D$ ta có tìm giá trị của $f(x; y)$ lần lượt là $190; 150; 200; 200$.