# CHUYÊN ĐỀ 8: ĐẠI SỐ TỔ HỢP XÁC SUẤT VÀ BIẾN CỐ

> **Mã bài học:** `LEMP_CD08` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 116 - 123

---

### 1. QUY TẮC CỘNG
Giả sử một công việc có thể thực hiện được theo phương án $A$ hoặc phương án $B$. Phương án $A$ có $m$ cách thực hiện, phương án $B$ có $n$ cách thực hiện không trùng với bất kì cách nào của phương án $A$. Khi đó công việc có thể được thực hiện theo $m + n$ cách.



![Sơ đồ minh họa quy tắc cộng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0116_fig_1.png)



**Ví dụ:** Một ngày có 6 chuyến xe khách, 3 chuyến tàu hỏa và 4 chuyến máy bay từ thành phố $A$ đến thành phố $B$. Hỏi mỗi ngày có bao nhiêu cách chọn chuyến để di chuyển từ thành phố $A$ đến thành phố $B$ bằng một trong ba loại phương tiện trên?

### 2. QUY TẮC NHÂN
Giả sử một công việc được chia làm hai công đoạn. Công đoạn thứ nhất có $m$ cách thực hiện và ứng với mỗi cách đó có $n$ cách thực hiện công đoạn thứ hai. Khi đó công việc có thể thực hiện theo $m \cdot n$ cách.



![Sơ đồ minh họa quy tắc nhân](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0116_fig_2.png)



**Ví dụ:** Một đồng xu có hai mặt là sấp và ngửa. Tung đồng xu ba lần liên tiếp và ghi lại kết quả. Tìm số kết quả có thể xảy ra.

**Lưu ý:** Khi giải các bài toán về đếm, người ta có thể giải theo hai cách chính sau đây:
- Phương pháp trực tiếp: giải thẳng vào các yêu cầu bài toán đặt ra (hỏi gì, đếm nấy).

> Phương pháp gián tiếp (phép lấy phần bù): Đếm những cái không cần đếm để suy ra những cái cần đếm.

### NHỊ THỨC NEWTON $(a+b)^n$

Các công thức khai triển nhị thức Newton cho $(a+b)^4$ và $(a+b)^5$:
$$\begin{aligned}
(a+b)^4 &= C_4^0 a^4 + C_4^1 a^3b + C_4^2 a^2b^2 + C_4^3 ab^3 + C_4^4 b^4 \\
&= a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4;
\end{aligned}$$
$$\begin{aligned}
(a+b)^5 &= C_5^0 a^5 + C_5^1 a^4b + C_5^2 a^3b^2 + C_5^3 a^2b^3 + C_5^4 ab^4 + C_5^5 b^5 \\
&= a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5.
\end{aligned}$$

### HOÁN VỊ

Cho tập hợp $A$ có $n$ phần tử ($n \ge 1$). Mỗi cách sắp xếp $n$ phần tử của $A$ theo một thứ tự gọi là một **hoán vị** các phần tử đó (gọi tắt là hoán vị của $A$ hay của $n$ phần tử).

Kí hiệu $P_n$ là số hoán vị của $n$ phần tử, ta có:
$$P_n = n(n-1)(n-2)...2.1 = n!$$

* **Ví dụ:** Có $3$ người xếp vào $3$ chỗ ngồi, hỏi có bao nhiêu cách xếp?
* **Chú ý:** Hoán vị vòng quanh: Xếp $n$ người vào một bàn tròn thì số cách xếp là $(n-1)!$.

**Giải thích:** 
Ta sắp xếp một người vào một vị trí nào đó (chú ý vị trí đầu tiên này không đóng vai trò gì do đây là hoán vị theo đường tròn), thì $n-1$ phần tử còn lại được xếp vào $n-1$ vị trí còn lại, số cách xếp là $(n-1)!$.

* **Ví dụ:** $10$ người ngồi vào trong $1$ bàn tròn, thì số cách xếp là $9!$.

### CHÍNH HỢP

Cho tập hợp $A$ có $n$ phần tử ($n \ge 1$) và số nguyên $k$ với $1 \le k \le n$. Mỗi cách lấy $k$ phần tử từ $A$ và sắp chúng theo một thứ tự gọi là một **chỉnh hợp chập $k$** của $n$ phần tử đó.

Số các chỉnh hợp chập $k$ của $n$ phần tử bằng:
$$A_n^k = n(n-1)(n-2)...(n-k+1) = \frac{n!}{(n-k)!}$$

* **Ví dụ:** Phần thi chung kết nội dung chạy cự li $500\text{m}$ của một giải đấu có $10$ vận động viên tham gia. Có bao nhiêu khả năng về kết quả $3$ vận động viên đoạt huy chương vàng, bạc và đồng sau khi phần thi kết thúc? Biết rằng không có hai vận động viên nào về đích cùng lúc.

### TỔ HỢP

Cho tập hợp $A$ có $n$ phần tử ($n \ge 1$). Mỗi tập hợp con gồm $k$ phần tử ($1 \le k \le n$) của $A$ được gọi là một **tổ hợp chập $k$** của $n$ phần tử.

Số các tổ hợp chập $k$ của $n$ phần tử ($1 \le k \le n$) bằng:
$$C_n^k = \frac{n!}{k!(n-k)!}$$

* **Ví dụ:** Có bao nhiêu cách chọn ngẫu nhiên $2$ người từ một nhóm $3$ người $A, B, C$.

### PHÉP THỬ NGẪU NHIÊN

Phép thử ngẫu nhiên là một thí nghiệm hay hoạt động mà:
- Kết quả của nó không đoán trước được;
- Có thể xác định được tập hợp các kết quả có thể xảy ra của phép thử.

*Ví dụ:* Tung 1 con xúc xắc, rút ngẫu nhiên 1 quân bài từ bộ bài 52 lá...

### KHÔNG GIAN MẪU

Không gian mẫu là tập hợp các kết quả có thể xảy ra của phép thử. Kí hiệu: $\Omega$.

*Ví dụ:* Giao hai đồng xu phân biệt thì $\Omega = \{SS, SN, NS, NN\}$ (với $N$ kí hiệu cho mặt ngửa, $S$ kí hiệu cho mặt sấp).

### BIẾN CỐ

Biến cố là tập hợp con của không gian mẫu.
- Việc xảy ra hay không xảy ra tùy thuộc vào kết quả của phép thử.
- Mỗi kết quả của phép thử $T$ làm biến cố $A$ xảy ra được gọi là một kết quả thuận lợi của biến cố $A$.



![Biến cố A](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0118_fig_1.png)



- Tập hợp các kết quả thuận lợi của biến cố $A$ thường được kí hiệu $\Omega_A$.
- **Biến cố chắc chắn:** là biến cố luôn xảy ra khi thực hiện phép thử, kí hiệu $\Omega$.
- **Biến cố không thể:** là biến cố không bao giờ xảy ra khi thực hiện phép thử, kí hiệu $\varnothing$.
- **Biến cố đối:** là tập hợp $\Omega \setminus A$, kí hiệu $\bar{A}$.
- **Biến cố hợp:** Cho hai biến cố $A$ và $B$ (liên quan tới cùng 1 phép thử ), biến cố " $A$ hoặc $B$ xảy ra", kí hiệu $A \cup B$ gọi là hợp của hai biến cố $A$ và $B$.
- **Biến cố giao:** Cho hai biến cố $A$ và $B$ (liên quan tới cùng 1 phép thử ), biến cố "cả $A$ và $B$ cùng xảy ra", kí hiệu là $AB$, được gọi là giao của hai biến cố $A$ và $B$.
- **Biến cố xung khắc:** Biến cố này xảy ra thì biến cố kia không xảy ra, hay $A \cap B = \varnothing$.



![Biến cố xung khắc A và B](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0118_fig_2.png)



- **Lưu ý:** Các biến cố $A_1, A_2, \dots, A_n$ xung khắc với nhau nếu $A_i \cap A_j = \varnothing$, $\forall i,j \in \{1, 2, \dots, n\}$ và $i \neq j$.

- **Biến cố độc lập:** Hai biến cố độc lập với nhau nếu việc xảy ra hay không xảy ra của biến cố này không ảnh hưởng tới xác suất xảy ra của biến cố kia.
- Nếu $A$ và $B$ là hai biến cố độc lập thì $A$ và $\bar{B}$, $\bar{A}$ và $B$, $\bar{A}$ và $\bar{B}$ cũng độc lập với nhau.

### ĐỊNH NGHĨA XÁC SUẤT
Nếu một phép thử có tất cả $(m+n)$ kết quả xảy ra, các kết quả này đều đồng khả năng. Trong đó có $m$ kết quả thuận lợi của biến cố $A$, $n$ kết quả còn lại là các kết quả thuận lợi của biến cố $\bar{A}$ thì xác suất của biến cố $A$ tính bằng công thức: $P(A) = \frac{m}{m+n}$

$$\begin{aligned}
P(A) &= \frac{m}{m+n} \\
P(A) &= \frac{|\Omega_A|}{|\Omega|} \text{ (hay } P(A) = \frac{|A|}{|\Omega|})
\end{aligned}$$

### Tính chất
- $P(\Omega) = 1, P(\emptyset) = 0$;
- $0 \le P(A) \le 1$
- $P(\bar{A}) = 1 - P(A)$

### CÔNG THỨC CỘNG XÁC SUẤT
Nếu $A$ và $B$ là hai biến cố cùng liên quan tới một phép thử, thì
$$P(A \cup B) = P(A) + P(B) - P(A \cap B)$$



![Sơ đồ Venn biểu diễn giao của hai tập hợp A và B](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0119_fig_1.png)



**Hệ quả:** Nếu $A$ và $B$ là hai biến cố xung khắc thì $P(A \cup B) = P(A) + P(B)$.



![Sơ đồ Venn biểu diễn hai biến cố xung khắc A và B](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0119_fig_2.png)



Nếu các biến cố $A_1, A_2, \dots, A_k$ đôi một xung khắc thì ta có
$$P(A_1 \cup A_2 \cup \dots \cup A_k) = P(A_1) + P(A_2) + \dots + P(A_k)$$

### CÔNG THỨC NHÂN XÁC SUẤT
Nếu $A$ và $B$ là hai biến cố độc lập thì $P(A \cap B) = P(A).P(B)$.

### MỘT SỐ VẤN ĐỀ NÂNG CAO
**Định lý De Morgan:** Cho $A, B$ là hai tập hợp của tập hợp $U$, khi đó:
$$\overline{A \cup B} = \bar{A} \cap \bar{B}$$
$$\overline{A \cap B} = \bar{A} \cup \bar{B}$$

Một số công thức nâng cao

- $A \cup (B \cap C) = (A \cup B) \cap (A \cup C)$
- $A \cap (B \cup C) = (A \cap B) \cup (A \cap C)$

- Xác suất để ít nhất 1 trong 3 biến cố $A, B, C$ xảy ra:
$$P(A \cup B \cup C) = P(A) + P(B) + P(C) - P(A \cap B) - P(B \cap C) - P(C \cap A) + P(A \cap B \cap C)$$

- Xác suất để có ít nhất 2 trong 3 biến cố $A, B, C$ xảy ra:
$$P = P(B \cap C) + P(C \cap A) + P(A \cap B) - 2P(A \cap B \cap C)$$

- Xác suất để có đúng 1 biến cố trong 3 biến cố $A, B, C$ xảy ra:
$$P = P(A) + P(B) + P(C) - 2P(B \cap C) - 2P(C \cap A) - 2P(A \cap B) + 3P(A \cap B \cap C).$$

- Hoán vị lặp: Là hoán vị của $n$ phần tử, trong đó có những phần tử giống nhau và mỗi phần tử xuất hiện một số lần nhất định.

Giả sử ta có $n$ phần tử gồm:
$n_1$ phần tử loại 1; $n_2$ phần tử loại $2, ..., n_k$ phần tử loại $k$ thỏa mãn
$$n_1 + n_2 + ... + n_k = n$$

Số hoán vị của $n$ phần tử trên là:
$$P = \frac{n!}{n_1! n_2! ... n_k!}$$

Giải thích công thức:
- Nếu tất cả các phần tử đều khác nhau, số hoán vị là $n!$
- Khi có các phần tử trùng nhau, việc chia cho $n_i!$ để loại các hoán vị không phân biệt được do tráo đổi giữa các phần tử giống nhau.

---

### B. VÍ DỤ LUYỆN TẬP

**Ví dụ 1:** Giao ngẫu nhiên một con xúc xắc cân đối, đồng chất hai lần. Tính xác suất để có ít nhất 1 lần xuất hiện mặt 6 chấm?

*Đáp số:* ...

*Giải:*

* Cách 1 (giải theo quy tắc cộng)

Không gian mẫu $\Omega = \{(i, j) \mid 1 \le i, j \le 6\}$, trong đó $i$ là số chấm xuất hiện trong lần gieo thứ nhất, $j$ là số chấm xuất hiện trong lần gieo thứ hai. Ta có $n(\Omega) = 36$.

Xét $A$ là biến cố: “Lần đầu tiên xuất hiện mặt 6 chấm”; $B$ là biến cố: “Lần thứ hai xuất hiện mặt 6 chấm”.

Ta có: $A = \{(6, j) \mid 1 \le j \le 6\}, n(A) = 6$; $B = \{(i, 6) \mid 1 \le i \le 6\}, n(B) = 6$.

Xác suất cần tính là $P(A \cup B)$.

Xét $A \cap B = \{(6, 6)\} \rightarrow n(A \cap B) = 1$. Do đó $P(A \cap B) = \frac{n(A \cap B)}{n(\Omega)} = \frac{1}{36}$; $P(A) = P(B) = \frac{1}{6}$.

Vậy $P(A \cup B) = P(A) + P(B) - P(A \cap B) = \frac{1}{6} + \frac{1}{6} - \frac{1}{36} = \frac{11}{36}$.

* $\star$ Cách 2 (giải theo biến cố đối)

Gọi $C$ là biến cố: “Có ít nhất 1 lần gieo được mặt 6 chấm”.

Xét $\overline{C}$: “Cả 2 lần đều không gieo được mặt 6 chấm”.

Ta có: $n(\overline{C}) = 5 \cdot 5 = 25$. Do đó $P(C) = 1 - P(\overline{C}) = 1 - \frac{25}{36} = \frac{11}{36}$.

**Ví dụ 2.** Trong một toa tàu có 2 ghế sa lông đối mặt nhau, mỗi ghế có 4 chỗ ngồi. Có tám hành khách được xếp vào 2 ghế sa lông đó, trong đó có ba người muốn ngồi theo hướng tàu chạy, hai người muốn ngồi theo hướng ngược lại, ba người còn lại không có yêu cầu gì. Hỏi có bao nhiêu cách xếp chỗ thỏa mãn yêu cầu của khách?

**Đáp số:** $\dots\dots\dots\dots\dots\dots\dots\dots$

* **Giải**

Bài toán được giải theo quy tắc nhân:

* Bước 1: Chọn 3 vị trí ở ghế nhìn theo hướng tàu chạy, số cách chọn là: $n_1 = C_4^3 = 4$.
* Bước 2: Chọn 2 vị trí ở ghế đối diện (nhìn theo hướng ngược với hướng tàu chạy). Số cách chọn là $n_2 = C_4^2 = 6$.
* Bước 3: Với 3 vị trí chọn cho ghế ở bước 1, xếp 3 vị trí ngồi cho 3 khách nhìn theo hướng tàu chạy, số cách xếp là: $n_3 = 3! = 6$.
* Bước 4: Với 2 vị trí ghế đã chọn ở bước 2, có $n_4 = 2! = 2$ cách xếp chỗ cho 2 khách thích nhìn theo hướng ngược hướng tàu chạy.
* Bước 5: Xếp 3 vị trí cho 3 khách dễ tính. Số cách xếp là: $n_5 = 3! = 6$.

Theo quy tắc nhân, số cách bố trí xếp chỗ là:
$$n = n_1 n_2 n_3 n_4 n_5 = 4 \cdot 6 \cdot 6 \cdot 2 \cdot 6 = 1728$$

Vậy có $1728$ cách xếp chỗ cho 8 khách đi tàu đó.

**Ví dụ 3.** Xét một mạch điện có sơ đồ như sau, trong đó mỗi công tắc có hai trạng thái đóng hoặc mở:



![Sơ đồ mạch điện](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0121_fig_1.png)



Có bao nhiêu trạng thái có thể của mạch, trong đó có dòng điện chạy từ $A$ đến $B$?

**Đáp số:** $\dots\dots\dots\dots\dots\dots\dots\dots$

Có bao nhiêu trạng thái có thể của mạch, trong đó có dòng điện chạy từ $A$ đến $B$?

**Đáp án:** ......................................

*Lời giải:*

Ở khối mạch thứ nhất, có $2^4$ trạng thái, trong đó chỉ có 1 trạng thái khiến cho dòng điện không qua, nên có $2^4 - 1 = 15$ trạng thái để dòng điện qua khối đầu tiên.

Ở khối mạch thứ hai, có $2^3$ trạng thái, trong đó chỉ có 1 trạng thái khiến cho dòng điện không qua, nên có $2^3 - 1 = 7$ trạng thái để dòng điện qua khối thứ hai.

Ở khối mạch thứ 3, tương tự có $2^2 - 1 = 3$ trạng thái để dòng điện chạy qua.

Để dòng điện chạy từ $A$ đến $B$ thì cả 3 khối mạch phải được thông dòng điện, nên theo quy tắc nhân, số trạng thái của mạch thỏa mãn là: $15 . 7 . 3 = 315$ (trạng thái).

**Ví dụ 4:** Với 6 chữ số $0; 1; 2; 3; 4; 5$, thể thể lập được bao nhiêu số chẵn có 6 chữ số và các chữ số khác nhau?

**Đáp án:** ......................................

*Lời giải:*

Xét các chữ số chẵn có tận cùng là 2, có tất cả 5! hoán vị của $\{0; 1; 3; 4; 5\}$. Tuy nhiên cần loại ra các số có chữ số 0 ở đầu, số chữ số loại này là số hoán vị của $\{1; 3; 4; 5\}$ (do số 0 ở đầu, số 2 ở cuối), nên có 4! số có chữ số 0 ở đầu. Vậy có $5! - 4! = 96$ số.

Tương tự, cũng có 96 số chẵn có tận cùng là 4 thỏa mãn điều kiện đề bài. Riêng các số chẵn có tận cùng là 0, ta chỉ cần hoán vị $\{1; 2; 3; 4; 5\}$, có 5! số.

Vậy có tất cả: $96 + 96 + 5! = 312$ số.

*Lưu ý:* Với những bài toán xuất hiện số 0 ở đầu, ta có thể làm cách khác như sau:

- Ta chấp nhận việc một số có 6 chữ số có thể có 0 ở đầu, khi đó ta chỉ việc chọn ra chữ số hàng đơn vị (có 3 cách chọn là 0; 2 và 4), sau đó hoán vị 5 chữ số còn lại, số số là $3 . 5!$.
- Xét tất cả những số mà 0 ở đầu, ta chọn tiếp chữ số hàng đơn vị (có 2 số là 2 và 4), tiếp tục hoán vị 4 số ở giữa, có 4! hoán vị, nên số số là $2 . 4!$.
- Số số thỏa mãn là: $3 . 5! - 2 . 4! = 312$ (số).

**Ví dụ 5:** Một con gián nhảy trên một lưới ô vuông từ vị trí $A$ đến vị trí $B$ (như hình vẽ). Biết mỗi bước nhảy, con gián chỉ có thể di chuyển từ dưới lên trên hoặc từ trái qua phải đúng một ô. Con gián có bao nhiêu cách di chuyển?



![Hình vẽ minh họa con gián nhảy trên lưới ô vuông](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0122_fig_1.png)



**Đáp án:** ......................................

Mỗi lần con gỉan di chuyển sang phải, ta kí hiệu số 1, mỗi lần con gián di chuyển lên trên, ta kí hiệu số 0.

Mỗi bước nhảy của con gián tương ứng với chuỗi $abcdef$, trong đó các giá trị $a, b, c, d, e, f$ chỉ nhận giá trị 1 hoặc 0. Ví dụ trong trường hợp như hình vẽ, ta có chuỗi $110100$.

Theo cách di chuyển của con gián, sẽ có 3 lần con gián di chuyển từ trái qua phải và 3 lần di chuyển từ dưới lên trên, nên số cách di chuyển của con gián là 1 hoán vị của $111000$.

Theo công thức hoán vị lặp, số cách di chuyển là $\frac{6!}{3! . 3!} = 20$.



![Hình minh họa đường đi của con gián](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd08_p0123_fig_1.png)



**Ví dụ 6:** Cho hệ số của lũy thừa của $x$ trong số hạng thứ 2, thứ 3 và thứ 4 trong khai triển của $(1+x)^n$, với $n$ là số nguyên dương, lập thành một cấp số cộng. Tổng các hệ số của các lũy thừa lẻ của $x$ trong khai triển là

**Đáp số:** ...................................

*Lời giải:* **- Chọn 64**

Vì $C_n^1, C_n^2, C_n^3$ là một cấp số cộng, nên ta có tính chất của cấp số cộng:

$2C_n^2 = C_n^1 + C_n^3$

$\Rightarrow 2.\frac{n(n-1)}{2!} = n + \frac{n(n-1)(n-2)}{3!}$

$\Rightarrow n^2 - 9n + 14 = 0$

$\Rightarrow n = 7$ ($n \ge 2$)

Do đó, tổng các hệ số của các số hạng có bậc lẻ của $x$ trong khai triển $(1+x)^n$ là:

$2^{n-1} = 2^{7-1} = 2^6 = 64$

**Ví dụ 7:** Lớp 12A có 30 học sinh. Có bao nhiêu cách để cô giáo chọn ra 3 học sinh lập thành ban cán sự lớp gồm lớp trưởng, lớp phó và bí thư?

**Đáp số:** ...................................

*Lời giải:*

Chọn ra 3 học sinh tuy nhiên cần chọn chức vụ cho 3 bạn đó nên ta có thể hoán vị để tạo thành cách chọn mới. Suy ra số cách chọn thỏa mãn là $A_{30}^3$.

**Ví dụ 8:** Một tổ có 14 học sinh gồm 8 nam và 6 nữ. Cô giáo cần 3 bạn đại diện lên thuyết trình cho tổ và phải có đủ cả nam và nữ. Hỏi có bao nhiêu cách chọn?

**Đáp số:** ...................................

*Lời giải:*

Ta xét hai trường hợp

TH1: Có 2 nam và 1 nữ.