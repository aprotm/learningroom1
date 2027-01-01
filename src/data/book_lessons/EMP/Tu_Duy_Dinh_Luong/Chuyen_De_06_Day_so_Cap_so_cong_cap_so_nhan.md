# CHUYÊN ĐỀ 6: DÃY SỐ. CẤP SỐ CỘNG, CẤP SỐ NHÂN

> **Mã bài học:** `LEMP_CD06` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 90 - 95

---

### 1. DÃY SỐ

a) Dãy số vô hạn.
- Mỗi hàm số $u$ xác định trên tập các số nguyên dương $\mathbb{N}^*$ được gọi là một dãy số vô hạn (gọi tắt là dãy số), kí hiệu là $u = u(n)$.
- Ta thường viết $u_n$ thay cho $u(n)$ và kí hiệu dãy số $u = u(n)$ bởi $(u_n)$, do đó dãy số $(u_n)$ được viết dưới dạng khai triển $u_1, u_2, u_3, \dots, u_n, \dots$. Số $u_1$ gọi là số hạng đầu, $u_n$ là số hạng thứ $n$ và gọi là số hạng tổng quát của dãy số.

* Chú ý: Nếu $\forall n \in \mathbb{N}^*, u_n = c$ thì $(u_n)$ được gọi là dãy số không đổi.

b) Dãy số hữu hạn.
- Mỗi hàm số $u$ xác định trên tập $M = \{1; 2; 3; \dots; m\}$ với $m \in \mathbb{N}^*$ được gọi là một dãy số hữu hạn.
- Dạng khai triển của dãy số hữu hạn là $u_1, u_2, \dots, u_m$. Số $u_1$ gọi là số hạng đầu, số $u_m$ gọi là số hạng cuối.

c) Dãy số tăng, dãy số giảm
- Dãy số $(u_n)$ được gọi là dãy số tăng nếu $u_{n+1} > u_n$ với mọi $n \in \mathbb{N}^*$.
- Dãy số $(u_n)$ được gọi là dãy số giảm nếu $u_{n+1} < u_n$ với mọi $n \in \mathbb{N}^*$.

d) Dãy số bị chặn
- Dãy số $(u_n)$ được gọi là bị chặn trên nếu tồn tại một số $M$ sao cho $u_n \le M$ với mọi $n \in \mathbb{N}^*$.
- Dãy số $(u_n)$ được gọi là bị chặn dưới nếu tồn tại một số $m$ sao cho $u_n \ge m$ với mọi $n \in \mathbb{N}^*$.
- Dãy số $(u_n)$ được gọi là bị chặn nếu nó vừa bị chặn trên, vừa bị chặn dưới; tức là tồn tại các số $m$ và $M$ sao cho $m \le u_n \le M$ với mọi $n \in \mathbb{N}^*$.

### a) Định nghĩa
- Cấp số cộng là một dãy số (hữu hạn hay vô hạn), trong đó kể từ số hạng thứ hai, mỗi số hạng đều bằng số hạng đứng ngay trước nó cộng với một số không đổi $d$. Số $d$ được gọi là công sai của cấp số cộng.
- Cấp số cộng $(u_n)$ với công sai $d$ được cho bởi hệ thức truy hồi:
$$u_n = u_{n-1} + d \text{ với } n \ge 2$$

### b) Số hạng tổng quát
Nếu cấp số cộng $(u_n)$ có số hạng đầu $u_1$ và công sai $d$ thì số hạng tổng quát $u_n$ được xác định bởi công thức:
$$u_n = u_1 + (n-1)d \text{ với } n \ge 2$$

### c) Tổng $n$ số hạng đầu của một cấp số cộng
Cho cấp số cộng $(u_n)$ với công sai $d$. Đặt $S_n = u_1 + u_2 + ... + u_n$. Khi đó
$$S_n = \frac{n}{2}[2u_1 + (n-1)d].$$

### 3. CẤP SỐ NHÂN
### a) Định nghĩa
- Cấp số nhân là một dãy số (hữu hạn hay vô hạn), trong đó kể từ số hạng thứ hai, mỗi số hạng đều là tích của số hạng đứng ngay trước nó với một số không đổi $q$. Số $q$ được gọi là công bội của cấp số nhân.
- Cấp số nhân $(u_n)$ với công bội $q$ được cho bởi hệ thức truy hồi:
$$u_n = u_{n-1} \cdot q \text{ với } n \ge 2$$

### b) Số hạng tổng quát
Nếu cấp số nhân $(u_n)$ có số hạng đầu $u_1$ và công bội $q$ thì số hạng tổng quát $u_n$ được xác định bởi công thức: $u_n = u_1 \cdot q^{n-1}$ với $n \ge 2$.

### c) Tổng $n$ số hạng đầu của một cấp số nhân
Cho cấp số nhân $(u_n)$ với công bội $q \neq 1$. Đặt $S_n = u_1 + u_2 + u_3 + ... + u_n$. Khi đó:
$$S_n = \frac{u_1(1-q^n)}{1-q}$$

**Ví dụ 1.** Hình ảnh ruộng bậc thang thể hiện nét đẹp văn hoá, là công trình nghệ thuật độc đáo của đồng bào vùng cao phía Bắc.

Một ruộng bậc thang có thửa thấp nhất (bậc thứ nhất) nằm ở độ cao $950\text{ m}$ so với mực nước biển, độ chênh lệch giữa thửa trên và thửa dưới trung bình là $1,5\text{ m}$. Hỏi thửa ruộng ở bậc thứ $12$ có độ cao bao nhiêu mét so với mực nước biển?

*Đáp số:* ...........

*Lời giải:*
Ký hiệu $u_n$ là chiều cao so với mực nước biển của thửa ruộng ở bậc thứ $n$.
Khi đó, dãy số $(u_n)$ là một cấp số cộng với $u_1 = 950$ và $d = 1,5$.
Ta có $u_{12} = u_1 + 11d = 950 + 11 	imes 1,5 = 966,5$.
Vậy thửa ruộng ở bậc thứ $12$ có độ cao $966,5\text{ m}$ so với mực nước biển.

**Ví dụ 2.** Ban đầu, một quả lắc đồng hồ dao động theo một cung tròn dài $46\text{ cm}$ (hình vẽ bên). Sau mỗi lần đu liên tiếp, độ dài của cung tròn bằng $0,98$ độ dài cung tròn ở ngay lần trước đó. Sau $15$ lần dao động, quả lắc sẽ đi được quãng đường tổng cộng là bao nhiêu? (Kết quả tính theo centimet và làm tròn đến chữ số hàng đơn vị).



![Quả lắc đồng hồ](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd06_p0092_fig_1.png)



*Đáp số:* ...........

*Lời giải – Chọn 601*
Gọi $u_n$ là độ dài cung tròn ở lần thứ $n$ khi con lắc dao động. Do lần một, quả lắc đồng hồ dao động theo một cung tròn dài $46\text{ cm}$, sau mỗi lần dao động liên tiếp, độ dài của cung tròn bằng $0,98$ độ dài cung tròn ở ngay lần trước đó nên dãy số $(u_n)$ lập thành một cấp số nhân có $u_1 = 46$ và công bội $q = 0,98$. Sau $15$ lần dao động, quả lắc sẽ đi được quãng đường tổng cộng là $S_{15} = u_1 rac{1 - q^{15}}{1 - q} = 46 rac{1 - 0,98^{15}}{1 - 0,98} \\approx 601,29(\text{cm})$.

**Ví dụ 3.** Một nhà hát có dãy ghế đầu tiên có $50$ ghế, dãy ghế thứ hai có $48$ ghế, và cứ như thế, dãy ghế sau có ít hơn dãy ghế trước đó $2$ ghế. Biết dãy ghế cuối cùng có $10$ ghế. Gọi $a$ là tổng số ghế và $b$ là tổng số dãy ghế trong nhà hát. Giá trị $a+b$ bằng bao nhiêu?

A. $617$.

B. $620$.

C. $630$.

D. $651$.

*Lời giải - Chọn D*

Có $u_n$ là số ghế ở dãy ghế thứ $n$; $(u_n)$ là cấp số cộng với $\left\{\begin{aligned}u_1&=50\\d&=-2\\u_n&=10\end{aligned}\right.$

Ta có: $u_n-u_1=(n-1)d \Rightarrow 10-50=(n-1)(-2) \Leftrightarrow n=21$.

Có $21$ dãy ghế. Tổng số ghế là

$$S_{21}=u_1+u_2+...+u_{21}=\frac{(u_1+u_{21}).21}{2}=\frac{(50+10).21}{2}=630 \Rightarrow a=630.$$

Vậy $a+b=21+630=651$.

**Ví dụ 4.** Một cấp số nhân có số hạng thứ sáu là $2$ thì tích của $11$ số hạng đầu tiên của cấp số nhân đó bằng:

**Đáp án:** ........................................................

*Lời giải*

Gọi $11$ số lần lượt là $\frac{a}{r^5}; \frac{a}{r^4}; \frac{a}{r^3}; \frac{a}{r^2}; \frac{a}{r}; a; ar; ar^2; ar^3; ar^4; ar^5 \Rightarrow a=2$.

Vậy tích $\frac{a}{r^5}.\frac{a}{r^4}.\frac{a}{r^3}.....ar^3.ar^4.ar^5 = a^{11} = 2^{11} = 2048$.

**Ví dụ 5.** Cho một cấp số nhân gồm các số hạng dương. Biết số hạng thứ $10$ bằng $1536$ và số hạng thứ $12$ bằng $6144$. Tìm số hạng thứ $20$ của cấp số nhân đó.

**Đáp án:** ........................................................

*Lời giải*

Giả sử $u_1$ là số hạng đầu và $q$ là công bội của cấp số nhân đã cho.

Ta có: $\left\{\begin{aligned}u_{10}&=u_1.q^9=1536\\u_{12}&=u_1.q^{11}=6144\end{aligned}\right.$

Từ đây suy ra $q^2=4$, tức là $q=2$ hoặc $q=-2$.

Với $q=2$, ta tính được $u_1=3$.

Với $q=-2$ ta tính được $u_1=-3$ (trường hợp này ta loại vì $u_1>0$ theo giả thiết).

Do đó $u_1=3$ và $q=2$.

Vậy số hạng thứ $20$ của cấp số nhân đã cho cho $u_{20}=u_1.q^{19}=3.2^{19}=1572864$.

**Ví dụ 6.** Cho cấp số cộng $(u_n)$ có $u_1 = 222$ và $u_2 - u_{22} = 400$. Số $2$ là số hạng thứ bao nhiêu của cấp số cộng?

A. $9$.
B. $11$.
C. $12$.
D. $10$.

*Giải* - Chọn **C**

*Bổ đề:* Cho cấp số cộng $(u_n)$ có công sai $d, a, b \in \mathbb{N}^*$ và $a \neq b$ thì $\frac{u_a - u_b}{a - b} = d$

Áp dụng vào bài ta có $\frac{u_2 - u_{22}}{2 - 22} = d \Leftrightarrow d = -20$.

Xét $u_n = 2 \Rightarrow \frac{u_n - u_1}{n - 1} = d \Rightarrow \frac{2 - 222}{n - 1} = -20 \Leftrightarrow n = 12$.

**Ví dụ 7.** Nếu $1, \log_{81}(3^x + 48), \log_9\left(3^x - \frac{8}{3}\right)$ lập thành một cấp số cộng thì giá trị của $x$ bằng

A. $9$.
B. $6$.
C. $2$.
D. $4$.

*Giải* - Chọn **C**

Vì ba số trên tạo thành cấp số cộng nên: $2.\log_{81}(3^x + 48) = 1 + \log_9\left(3^x - \frac{8}{3}\right)$

Phương trình trên tương đương:

$\log_9(3^x + 48) = \log_9\left(9.\left(3^x - \frac{8}{3}\right)\right)$

$\Rightarrow 3^x + 48 = 9.3^x - 24$

$\Leftrightarrow 3^x = 9$

$\Leftrightarrow x = 2$

**Ví dụ 8.** Tìm số nguyên dương $k$ sao cho các số $36 + k; 300 + k$ và $596 + k$ là bình phương 3 số hạng liên tiếp của một cấp số cộng

Đáp số: $925$

*Giải* - Chọn **925**

Ba số hạng liên tiếp của cấp số cộng đó là $a - d; a$ và $a + d$. Theo giả thiết, ta có:

$$\begin{cases} 36 + k = (a - d)^2 \\ 300 + k = a^2 \\ 596 + k = (a + d)^2 \end{cases}$$

Từ đó suy ra $\begin{cases} d^2 - 2ad = -264 \\ d^2 + 2ad = 296 \end{cases} \Rightarrow \begin{cases} d^2 = 16 \\ ad = 140 \end{cases} \Rightarrow k = 925$.

**Ví dụ 9.** Xét dãy số số gồm vô số số tự nhiên theo quy luật: $1; 2; 2; 3; 3; 3; 4; 4; 4; 4; 5; 5; 5; 5; 5; 6; 6; 6; 6; 6; 6 \dots$

Tìm số hạng thứ $2000$ của dãy?

Đáp số: $63$

Ta hãy viết các số hạng theo các nhóm như sau: $(1), (2, 2), (3, 3, 3), (4, 4, 4, 4), \dots$ gọi tên là nhóm $1$, nhóm $2$, nhóm $3$, nhóm $4$, $\dots$, với nhóm $i$ có $i$ số hạng ($i \in \mathbb{N}^*$).

Giả sử số hạng thứ $2000$ rơi vào nhóm thứ $n$.
$$\Rightarrow \frac{(n-1)n}{2} < 2000 \le \frac{n(n+1)}{2} \Rightarrow n(n-1) < 4000 \le n(n+1)$$
Từ đó $63 \le n < 64 \Rightarrow n = 63$. Vậy số hạng thứ $2000$ của dãy là $63$.

**Ví dụ 10.** Ta biết rằng trong một hồ sen, số lá sen ngày hôm sau bằng ba lần số lá sen ngày hôm trước. Biết rằng nếu ngày đầu tiên có $1$ lá sen thì tới ngày thứ $22$ hồ sẽ đầy lá sen. Hỏi nếu ngày đầu tiên có $9$ lá sen thì tới ngày thứ mấy hồ sẽ đầy lá sen?

**Đáp số:** $\dots\dots\dots\dots\dots\dots\dots\dots\dots\dots$

*Lời giải - Chọn 20*

Nếu ngày đầu tiên có $1$ lá sen thì ngày thứ $3$ (sau $2$ ngày), hồ sẽ có $9$ lá sen.

Do vậy nếu ngày đầu tiên có $9$ lá sen thì thời gian lá sen phủ kín hồ sẽ giảm đi $2$ ngày so với việc ban đầu hồ có $1$ lá sen..

Do đó thời gian lá sen đầy hồ là: $22 - 2 = 20$ ngày.

**Ví dụ 11.** Trong một dãy số gồm $21$ số hạng, $11$ số hạng đầu tiên lập thành một cấp số cộng với công sai bằng $2$ và $11$ số hạng cuối cùng lập thành một cấp số nhân với công bội bằng $2$. Nếu số hạng chính giữa của cấp số cộng bằng số hạng chính giữa của cấp số nhân, thì số hạng chính giữa của toàn bộ dãy số là:

**(A)** $\frac{10}{31}$

**(B)** $\frac{10}{31}$

**(C)** $\frac{2}{31}$

**(D)** $\frac{31}{32}$

*Lời giải - Chọn A*

Gọi số hạng đầu tiên là $a$, $11$ số hạng đầu là:
$$a; a+2; a+4; a+6; a+8; a+10; a+12; \dots; a+20$$
$11$ số hạng tiếp theo của dãy số là:
$$(a+20); (a+20).2; (a+20).2^2; \dots; (a+20).2^{10}$$
Số hạng chính giữa của cấp số cộng là số hạng thứ $6$, bằng $a+5.2=a+10$
Số hạng chính giữa của cấp số nhân là số hạng thứ $6$ của cấp số nhân, bằng $(a+20).2^5$.
Từ giả thiết, ta có: $a+10 = (a+20)2^5 \Rightarrow -31a = 630 \Rightarrow a = -\frac{630}{31}$.
Số hạng chính giữa của toàn bộ dãy số là số hạng thứ $11$ của dãy số, có giá trị là $a+20$.
Ta có: $a+20 = -\frac{630}{31} + 20 = -\frac{10}{31}$.