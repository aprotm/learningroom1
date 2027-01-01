# CHUYÊN ĐỀ 25: XÁC SUẤT CÓ ĐIỀU KIỆN

> **Mã bài học:** `LEMP_CD25` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 369 - 376

---

### 1. XÁC SUẤT CÓ ĐIỀU KIỆN

* **Định nghĩa:** Cho hai biến cố $A$ và $B$. Xác suất của biến cố $A$, tính trong điều kiện biết rằng biến cố $B$ đã xảy ra, được gọi là xác suất của $A$ với điều kiện $B$ và kí hiệu $P(A|B)$.
* **Công thức xác suất có điều kiện:** Cho hai biến cố $A$ và $B$ bất kì, với $P(B)>0$. Khi đó:
$$\left(A|B\right)=\frac{P(AB)}{P(B)}$$

* **Lưu ý:** Nếu $A$ và $B$ là hai biến cố độc lập thì $P(A|B)=P(A)$ và $P(B|A)=P(B)$. Ngoài ra, ta cũng có $P(\overline{A}|B)=P(\overline{A})$ và $P(A|\overline{B})=P(A)$.

### 2. CÔNG THỨC NHÂN XÁC SUẤT

* Với hai biến cố $A, B$ bất kì thì ta có công thức $P(AB)=P(B)P(A|B)$.
* **Chú ý:** Nếu $P(B)=0$ thì $P(AB)=0$ nên công thức tính $P(AB)$ ở trên đúng với mọi biến cố $A, B$.
* **Nhận xét:** Vì $AB=BA$ nên với hai biến cố $A$ và $B$ bất kì, ta cũng có:
$$P(AB)=P(A)P(B|A)$$

Một số công thức xác suất cần lưu ý:
* Công thức cộng: $P(A\cup B)=P(A)+P(B)-P(AB)$.
* $P(\overline{AB})=1-P(A\cup B)$.
* Nếu $P(B)>0$ thì $P(\overline{A}|B)=1-P(A|B)$.

### 3. CÔNG THỨC XÁC SUẤT TOÀN PHẦN

* **Định nghĩa:** Cho hai biến cố $A$ và $B$ với $0<P(B)<1$. Khi đó ta có công thức sau:
$$P(A)=P(A\cap B)+P(A\cap\overline{B})=P(B).P(A|B)+P(\overline{B}).P(A|\overline{B})$$
* Công thức trên được gọi là công thức xác suất toàn phần.

![Sơ đồ nhóm đầy đủ các biến cố](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd25_p0370_fig_1.png)



**Tổng quát:** Giả sử biến cố $A$ có thể xảy ra đồng thời với một trong các biến cố $H_1, H_2, ..., H_n$. Nhóm $H_1, H_2, ..., H_n$ là nhóm đầy đủ các biến cố. Lúc đó xác suất của biến cố $A$ được tính bởi công thức sau đây:

$$P(A) = P(H_1).P(A|H_1) + P(H_2).P(A|H_2) + ... + P(H_n).P(A|H_n)$$

### Chứng minh

Vì các biến cố $H_1, H_2, ..., H_n$ tạo nên một nhóm đầy đủ các biến cố nên biến cố $A$ chỉ có thể xảy ra đồng thời với một trong các biến cố đó:

$$A = H_1A \cup H_2A \cup ... \cup H_nA$$

Vì các biến cố $H_1, H_2, ..., H_n$ xung khắc từng đôi, nên các biến cố $H_1A, H_2A, ..., H_nA$ cũng xung khắc từng đôi.

Do đó $P(A) = P(H_1A) + P(H_2A) + ... + P(H_nA)$

Áp dụng định lý nhân xác suất, ta có:

$$P(A) = P(H_1).P(A|H_1) + P(H_2).P(A|H_2) + ... + P(H_n).P(A|H_n)$$

### Giải toán bằng sơ đồ hình cây

Một phương pháp mô tả trực quan công thức xác suất toàn phần là dùng sơ đồ hình cây. Ta xét ví dụ sau:

**Ví dụ minh họa:** Có 2 hộp đựng sản phẩm, hộp thứ nhất có 10 sản phẩm trong đó có 9 chính phẩm. Hộp thứ hai có 20 sản phẩm, trong đó có 18 chính phẩm. Từ hộp thứ nhất, ta lấy ngẫu nhiên một sản phẩm bỏ sang hộp thứ hai, sau đó lấy ngẫu nhiên một sản phẩm từ hộp thứ hai. Tìm xác suất để sản phẩm lấy ra là chính phẩm?

*Lời giải:*

Gọi $A$ là biến cố: “Lấy được chính phẩm từ hộp thứ hai”. Biến cố $A$ có thể xảy ra đồng thời với một trong hai biến cố sau đây tạo nên một nhóm đầy đủ các biến cố:

$B$: “Sản phẩm bỏ từ hộp thứ nhất sang hộp thứ hai là chính phẩm”;

$\bar{B}$: “Sản phẩm bỏ từ hộp thứ nhất sang hộp thứ hai là phế phẩm”.

Ta có: $P(B) = \frac{9}{10} = 0,9; P(\bar{B}) = \frac{1}{10} = 0,1$

Xác suất có điều kiện để từ hộp thứ hai lấy được chính phẩm khi các biến cố $B$ và $\bar{B}$ xảy ra là:

$$P(A|B)=\frac{19}{21}; P(A|\bar{B})=\frac{18}{21}=\frac{6}{7}$$

Ta vẽ sơ đồ hình cây như sau:



![Sơ đồ cây](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd25_p0371_fig_1.png)



Trên nhánh cây $OB$ và $O\bar{B}$ tương ứng ghi $P(B)$ và $P(\bar{B})$;
Trên nhánh cây $BA$ và $B\bar{A}$ tương ứng ghi $P(A|B)$ và $P(\bar{A}|B)$;
Trên nhánh cây $\bar{B}A$ và $\bar{B}\bar{A}$ tương ứng ghi $P(A|\bar{B})$ và $P(\bar{A}|\bar{B})$.

Có hai nhánh cây đi tới $A$ là $OBA$ và $O\bar{B}A$.

Vậy $P(A)=0,9.\frac{19}{21}+0,1.\frac{6}{7}=\frac{9}{10}$.

### 4. CÔNG THỨC BAYES

* **Định nghĩa:** Với hai biến cố $A, B$ mà $P(B)>0$. Khi đó ta có công thức sau
$$P(A|B)=\frac{P(A).P(B|A)}{P(A).P(B|A)+P(\bar{A}).P(B|\bar{A})}$$

Công thức trên có tên là công thức Bayes.

* **Chú ý:** Theo công thức xác suất toàn phần, ta có: $P(B)=P(A).P(B|A)+P(\bar{A}).P(B|\bar{A})$.
Do đó công thức Bayes còn có thể viết dưới dạng:
$$P(A|B)=\frac{P(A).P(B|A)}{P(B)}$$

* Xét một phép thử với các biến cố $H_1, H_2, ..., H_n$ là 1 hệ biến cố đầy đủ, và biến cố $A$ được xét trong hệ biến cố này:
$$P(H_1|A)=\frac{P(H_1).P(A|H_1)}{P(A)}=\frac{P(H_1).P(A|H_1)}{P(H_1).P(A|H_1)+P(H_2).P(A|H_2)+...+P(H_n).P(A|H_n)}$$

* Xác suất tiên nghiệm, xác suất hậu nghiệm: Các biến cố $H_1, H_2, \dots, H_n$ thường được gọi là các giả thuyết. Các xác suất $P(H_i)$ được xác định trước khi phép thử được tiến hành, thường được gọi là xác suất tiên nghiệm. Các biến cố $P(H_1|A), P(H_2|A), \dots, P(H_n|A)$ được xác định sau khi phép thử được tiến hành và biến cố $A$ đã xảy ra, được gọi là xác suất hậu nghiệm.

* Ý nghĩa: Một nhà nghiên cứu quan tâm đến xác suất xảy ra của biến cố $A$. Theo tính toán ban đầu, $A$ có xác suất là $P(A) = p$. Sau đó, nhà nghiên cứu có được thông tin rằng: "Biến cố $B$ đã xảy ra". Với thông tin mới này, nhà nghiên cứu sẽ cập nhật hiểu biết của mình về khả năng xảy ra của biến cố $A$, bằng cách tính $P(A|B)$, xác suất của $A$ khi biết $B$ đã xảy ra. Công thức Bayes giúp ta tính $P(A|B)$.

**Ví dụ minh họa:** Một người môi giới bất động sản có 10 chìa khóa để mở 10 ngôi nhà mới. Mỗi chìa khóa chỉ mở được đúng 1 ngôi nhà. Biết có 4 ngôi nhà không khóa cửa, và người môi giới chọn ngẫu nhiên 3 chìa khóa mang theo. Người môi giới chọn ngẫu nhiên một ngôi nhà để vào. Tính xác suất để ngôi nhà này khóa cửa, biết người môi giới có thể vào được nhà.

*Lời giải:*

Gọi $E$ là biến cố: "Ngôi nhà được chọn đang khóa". Khi đó $\overline{E}$ là biến cố: "Ngôi nhà được chọn mở khóa". Gọi $A$ là biến cố: "Người môi giới đó vào được nhà".

Từ giả thiết ta có: $P(\overline{E}) = 40\% = 0,4 \Rightarrow P(E) = 0,6$.

Nếu ngôi nhà đó đang khóa, xác suất để người môi giới vào được nhà là:
$$P(A|E) = \frac{1 \cdot C_9^2}{C_{10}^3} = 0,3$$

Nếu ngôi nhà không khóa, xác suất để người môi giới vào được nhà là: $P(A|\overline{E}) = 1$.

Sơ đồ cây:

<!-- FIGURE_1 -->

Áp dụng công thức xác suất toàn phần ta có:
$$P(A) = P(E).P(A|E) + P(\overline{E}).P(A|\overline{E}) = 0,6 \cdot 0,3 + 1 \cdot 0,4 = 0,58$$

Xác suất cần tính là $P(E|A)$. Áp dụng công thức Bayes:
$$P(E|A) = \frac{P(EA)}{P(A)} = \frac{0,6 \cdot 0,3}{0,58} = \frac{9}{29}$$

**Ví dụ 1.** Nếu tung một con xúc xắc, thì không gian mẫu là $S = \{1, 2, 3, 4, 5, 6\}$. Cho các biến cố $A = \{1, 3, 5\}$, $B = \{2, 4, 6\}$ và $C = \{2, 3, 5\}$. Tìm $P(A|C) + P(C|B)$

*Lời giải - Chọn 1*

Ta có:
$P(A|C) = \frac{n(AC)}{n(C)} = \frac{2}{3}$

Lại có:
$P(C|B) = \frac{n(CB)}{n(B)} = \frac{1}{3}$

Do đó:
$P(A|C) + P(C|B) = \frac{2}{3} + \frac{1}{3} = 1$

**Ví dụ 2.** Cho hai biến cố $A$ và $B$ thỏa mãn $P(A) = P(A|B) = \frac{1}{4}$ và $P(B|A) = \frac{1}{2}$. Trong các mệnh đề dưới đây, mệnh đề nào là sai?

A. $P(\bar{A}|B) = \frac{3}{4}$

B. $P(\bar{B}|\bar{A}) = \frac{1}{2}$

C. $P(A \cup B) = \frac{3}{4}$

D. $P(AB) = \frac{1}{8}$

*Lời giải - Chọn C*

Ta có:
$P(A) = P(A|B) = \frac{1}{4}$

suy ra $A$ và $B$ là hai biến cố độc lập
$\Rightarrow P(B|A) = P(B) = \frac{1}{2}$

Do đó:
$P(\bar{A}|B) = P(\bar{A}) = 1 - P(A) = \frac{3}{4}$

$P(\bar{B}|\bar{A}) = P(\bar{B}) = 1 - P(B) = \frac{1}{2}$

Lại có:
$P(A \cup B) = P(A) + P(B) - P(AB) = \frac{1}{4} + \frac{1}{2} - \frac{1}{2} \cdot \frac{1}{2} = \frac{5}{8}$

Trái với đáp án C

Và $P(AB) = P(A).P(B) = \frac{1}{8}$

**Ví dụ 3.** Có 10 bạn nam và 7 bạn nữ tham gia văn nghệ. Thầy giáo chọn lần lượt hai bạn.
a) Tìm xác suất để lần thứ hai chọn được bạn nam, biết rằng lần thứ nhất đã chọn bạn nam?
b) Tìm xác suất để chọn được cả hai bạn đều là bạn nam?

*Lời giải*

a) Gọi $A$ là biến cố: "lần thứ nhất chọn được bạn nam"; $B$ là biến cố: "lần thứ hai chọn được bạn nam". Xác suất cần tính là $P(B|A)$. Sau khi chọn được bạn nam ở lần thứ nhất thì chỉ còn lại 9 bạn nam và 7 bạn nữ. Do đó xác suất có điều kiện của $B$ bằng:
$P(B|A) = \frac{9}{16} = 0,5625$

b) Xác suất để chọn được cả hai bạn đều là bạn nam bằng $P(AB)$.
Ta có: $P(A)$ là xác suất lần thứ nhất chọn được bạn nam, nên $P(A) = \frac{10}{17}$. Do đó:
$P(AB) = P(A) \cdot P(B|A) = \frac{10}{17} \cdot \frac{9}{16} = \frac{45}{136}$

b) Xác suất để chọn được cả hai bạn đều là nam bằng $P(AB)$.

Ta có: $P(A)$ là xác suất lần thứ nhất chọn được bạn nam, nên $P(A)=\frac{10}{17}$. Do đó:

$$P(AB)=P(A).P(B|A)=\frac{10}{17}\cdot\frac{9}{16}=\frac{45}{136}$$

**Ví dụ 4.** Câu lạc bộ cờ vua của nhà trường gồm 35 thành viên, mỗi thành viên biết chơi ít nhất một trong hai môn cờ vua hoặc cờ tướng. Biết rằng có 25 thành viên biết chơi cờ vua và 20 thành viên biết chơi cờ tướng. Chọn ngẫu nhiên một thành viên của câu lạc bộ. Tính xác suất thành viên được chọn biết chơi cờ vua, biết rằng thành viên đó biết chơi cờ tướng?

**Đáp số:** $\frac{1}{2}$

*Lời giải:* 

$$\text{Giải} - \text{Chọn } \frac{1}{2}$$

Gọi $A$ là biến cố "Thành viên được chọn biết chơi cờ tướng" và $B$ là biến cố "Thành viên được chọn biết chơi cờ vua".

Số thành viên của câu lạc bộ biết chơi cả hai môn là $20+25-35=10$.

Do đó, trong số 20 thành viên biết chơi cờ tướng, có đúng 10 thành viên biết chơi cờ vua.

Do đó xác suất thành viên được chọn biết chơi cờ vua, biết rằng thành viên đó biết chơi cờ tướng là $P(B|A)=\frac{10}{20}=0,5$.

**Ví dụ 5.** Một lô sản phẩm có 25 sản phẩm, trong đó có 8 sản phẩm chất lượng thấp. Lấy liên tiếp 2 sản phẩm trong lô sản phẩm trên, trong đó sản phẩm lấy ra ở lần thứ nhất không được bỏ lại vào lô sản phẩm. Tính xác suất để cả hai sản phẩm được lấy ra đều có chất lượng thấp?

**Đáp số:** $\frac{7}{75}$

*Lời giải:* 

$$\text{Giải} - \text{Chọn } \frac{7}{75}$$

Xét các biến cố:

$A$: "Lần thứ nhất lấy ra sản phẩm chất lượng thấp";

$B$: "Lần thứ hai lấy ra sản phẩm chất lượng thấp";

$C$: "Cả hai lần đều lấy ra sản phẩm chất lượng thấp".

Khi đó, xác suất để lần thứ hai lấy ra sản phẩm chất lượng thấp, biết lần thứ nhất lấy ra sản phẩm chất lượng thấp, là xác suất có điều kiện $P(B|A)$ và $P(C)=P(B|A)$.

Ta có: $P(A)=\frac{8}{15}$; $P(B|A)=\frac{7}{24} \Rightarrow P(C)=P(BA)=P(A).P(B|A)=\frac{8}{25}\cdot\frac{7}{24}=\frac{7}{75}$.

Vậy xác suất để cả hai sản phẩm được lấy ra đều có chất lượng thấp là $\frac{7}{75}$.

**Ví dụ 6.** Có 2 linh kiện điện tử, xác suất để mỗi linh kiện hỏng trong một thời điểm bất kì lần lượt là $0,01; 0,02$. Hai linh kiện đó được lắp vào một mạch điện theo sơ đồ ở hình 1 và hình 2. Trong mỗi trường hợp, tính xác suất để trong mạch điện có dòng điện chạy qua. Từ đó tính tổng của hai xác suất vừa tính.



![Sơ đồ mạch điện Hình 1 và Hình 2](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd25_p0375_fig_1.png)



*Lời giải – Chọn $\frac{197}{100}$*

Gọi $A$ là biến cố: “Linh kiện thứ nhất không bị hỏng”, $B$ là biến cố: “Linh kiện thứ hai không bị hỏng”. Khi đó, $P(A) = 0,99, P(B) = 0,98$.

Trong Hình 1: Mạch điện là mạch điện nối tiếp nên để mạch điện có dòng điện chạy qua thì mọi linh kiện đều phải không bị hỏng.

Do đó, xác suất để trong mạch điện có dòng điện chạy qua là: $P = P(A).P(B) = 0,9702$

Trong Hình 2: Mạch điện là mạch điên mắc song song. Để mạch điện không có dòng điện chạy qua thì mọi linh kiện đều phải hỏng. Do đó, $P(C) = P(\overline{A}).P(\overline{B}) = 0,01.0,02$.

Vậy xác suất để trong mạch điện có dòng điện chạy qua là:
$$P = 1 - P(C) = 0,9998 = \frac{4999}{5000}$$

Vậy tổng của hai xác suất vừa tính: $\frac{197}{100}$.

**Ví dụ 7.** Một cuộc thi có 3 vòng. Vòng 1 lấy $80\%$ số thí sinh, vòng 2 lấy $70\%$ số thí sinh của vòng 1 và vòng 3 lấy $50\%$ số thí sinh của vòng 2. Biết khả năng năng của các thí sinh là như nhau.

a) Tính xác suất để thí sinh đó lọt qua cả 3 vòng.

b) Tính xác suất để thí sinh đó bị loại ở vòng thứ 2, bảng rằng thí sinh đó bị loại.

*Lời giải*

a) Gọi $A_1$ là biến cố: “thí sinh vượt qua vòng 1”; $A_2$ là biến cố: “thí sinh vượt qua vòng 2”; và $A_3$ là biến cố: “thí sinh vượt qua vòng 3”.

Thí sinh vượt qua cả 3 vòng là $A_1A_2A_3$.
Ta có: $P(A_1A_2A_3) = P(A_1)P(A_2)P(A_3) = 0,8.0,7.0,5 = 0,28$ (do tính độc lập của các biến cố).

b) Gọi $B$ là biến cố: “thí sinh bị loại”. Theo câu a, ta có $P(B) = 1 - 0,28 = 0,72$.

Gọi $A$ là biến cố: “Thí sinh bị loại ở vòng 2”, khi đó $A|B$ là biến cố: “Thí sinh bị loại ở vòng 2, với điều kiện thí sinh bị loại”. Ta có: $P(A|B) = \frac{P(AB)}{P(B)}$.

Xét $P(AB) = P(A\bar{A_2}) = P(A_1).P(\bar{A_2}) = 0,8.0,3 = 0,24$.

Do đó $P(A|B) = \frac{0,24}{0,72} = \frac{1}{3}$.

**Ví dụ 8.** Hai vận động viên An và Bình trong một đội tham gia thi đấu cầu lông nội dung đơn nam và An thi đấu trước Bình. Biết rằng An có khả năng thắng là $80\%$. Do ảnh hưởng tâm lý, nếu An thắng thì Bình có $60\%$ thắng trận, nếu An thua thì Bình chỉ còn $30\%$ thắng trận.



![Hình minh họa vận động viên An và Bình](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd25_p0376_fig_1.png)



a) Tính xác suất để Bình thắng trận.
b) Tính xác suất để đội này thắng ít nhất một trận?
c) Biết rằng Bình đã chiến thắng, hỏi xác suất An chiến thắng là bao nhiêu?

**Đáp số:** ...

*Lời giải*

a) Gọi $A$ là biến cố: “An thắng trận”; $B$ là biến cố: “Bình thắng trận”.

Ta có: $P(A) = 0,8; P(\bar{A}) = 0,2$. Theo đề bài, $P(B|A) = 0,6$ và $P(B|\bar{A}) = 0,3$.

Do đó $P(B) = P(A).P(B|A) + P(\bar{A}).P(B|\bar{A}) = 0,8.0,6 + 0,2.0,3 = 0,54$.

b) Gọi $C$ là biến cố: “Đội này thắng ít nhất 1 trận”.

* **Cách 1:**

Ta có: $P(C) = P(AB + A\bar{B} + \bar{A}B) = P(AB) + P(A\bar{B}) + P(\bar{A}B)$

Xét $P(AB) = P(A).P(B|A) = 0,8.0,6 = 0,48$.

Xét $P(\bar{A}B) = P(\bar{A}).P(B|\bar{A}) = 0,2.0,3 = 0,06$.