# CHUYÊN ĐỀ 3: HỆ THỨC LƯỢNG TRONG TAM GIÁC VÀ VECTƠ

> **Mã bài học:** `LEMP_CD03` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 41 - 50

---

## A. KIẾN THỨC CẦN NHỚ

### 1. MỘT SỐ ĐẲNG THỨC LƯỢNG GIÁC
Cho góc $\alpha$ ($0^\circ \le \alpha \le 180^\circ$). Khi đó:
$$\tan \alpha = \frac{\sin \alpha}{\cos \alpha} \quad (\alpha \neq 90^\circ)$$
$$\cot \alpha = \frac{\cos \alpha}{\sin \alpha} \quad (\alpha \neq 0^\circ, \alpha \neq 180^\circ)$$
$$\sin^2 \alpha + \cos^2 \alpha = 1$$
$$\tan \alpha \cdot \cot \alpha = 1 \quad (\alpha \neq 0^\circ; \alpha \neq 90^\circ; \alpha \neq 180^\circ)$$

### 2. ĐỊNH LÝ COSIN
Cho tam giác $ABC$ có $BC = a, CA = b, AB = c$. Khi đó:
$$a^2 = b^2 + c^2 - 2bc \cos A$$
$$b^2 = c^2 + a^2 - 2ca \cos B$$
$$c^2 = a^2 + b^2 - 2ab \cos C$$

Hệ quả (công thức tính góc):
$$\cos A = \frac{b^2 + c^2 - a^2}{2bc}, \quad \cos B = \frac{c^2 + a^2 - b^2}{2ca}, \quad \cos C = \frac{a^2 + b^2 - c^2}{2ab}$$

### 3. ĐỊNH LÝ SIN
Cho tam giác $ABC$ có $BC = a, CA = b, AB = c$ và bán kính đường tròn ngoại tiếp là $R$. Khi đó:
$$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$$

### 4. TÍNH DIỆN TÍCH TAM GIÁC
- **Công thức diện tích cơ bản:**
  $$S = \frac{1}{2}bc \sin A = \frac{1}{2}ca \sin B = \frac{1}{2}ab \sin C$$
- **Công thức Heron:**
  Với nửa chu vi $p = \frac{a+b+c}{2}$:
  $$S = \sqrt{p(p-a)(p-b)(p-c)}$$
- **Bán kính đường tròn ngoại tiếp $R$:**
  $$R = \frac{a}{2\sin A} = \frac{b}{2\sin B} = \frac{c}{2\sin C} = \frac{abc}{4S}$$
- **Bán kính đường tròn nội tiếp $r$:**
  $$r = \frac{S}{p}$$

### 5. CÔNG THỨC ĐỘ DÀI ĐƯỜNG TRUNG TUYẾN
Cho tam giác $ABC$ có các đường trung tuyến lần lượt là $m_a, m_b, m_c$:
$$m_a^2 = \frac{b^2 + c^2}{2} - \frac{a^2}{4}$$
$$m_b^2 = \frac{a^2 + c^2}{2} - \frac{b^2}{4}$$
$$m_c^2 = \frac{a^2 + b^2}{2} - \frac{c^2}{4}$$

### 6. TRUNG ĐIỂM CỦA ĐOẠN THẲNG
Nếu $I$ là trung điểm của đoạn thẳng $AB$, thì với điểm $M$ bất kì ta luôn có:
$$\vec{MA} + \vec{MB} = 2\vec{MI}$$

### 7. TRỌNG TÂM CỦA TAM GIÁC
Nếu $G$ là trọng tâm của tam giác $ABC$, thì với điểm $M$ bất kì ta luôn có:
$$\vec{MA} + \vec{MB} + \vec{MC} = 3\vec{MG}$$
$$MA^2 + MB^2 + MC^2 = 3MG^2 + GA^2 + GB^2 + GC^2$$

### 8. ĐIỀU KIỆN ĐỂ HAI VECTƠ CÙNG PHƯƠNG
- Điều kiện cần và đủ để hai vectơ $\vec{a}$ và $\vec{b}$ ($\vec{b} \neq \vec{0}$) cùng phương là tồn tại số thực $k$ sao cho:
  $$\vec{a} = k\vec{b}$$
- Điều kiện cần và đủ để ba điểm phân biệt $A, B, C$ thẳng hàng là tồn tại số thực $k$ sao cho:
  $$\vec{AB} = k\vec{AC}$$

### 9. TÍCH VÔ HƯỚNG CỦA HAI VECTƠ
Cho hai vectơ $\vec{OA}, \vec{OB}$ khác $\vec{0}$. Góc giữa hai vectơ được kí hiệu là $(\vec{OA}, \vec{OB})$.
Tích vô hướng của hai vectơ là một số thực:
$$\vec{OA} \cdot \vec{OB} = |\vec{OA}| \cdot |\vec{OB}| \cdot \cos(\vec{OA}, \vec{OB})$$

**⭐ Lưu ý quan trọng:**
- Khi $\vec{a}$ và $\vec{b}$ cùng hướng: $\vec{a} \cdot \vec{b} = |\vec{a}| \cdot |\vec{b}|$.
- Khi $\vec{a}$ và $\vec{b}$ ngược hướng: $\vec{a} \cdot \vec{b} = -|\vec{a}| \cdot |\vec{b}|$.
- Khi $\vec{a} \perp \vec{b}$ (góc $90^\circ$): $\vec{a} \cdot \vec{b} = 0$.
- Bình phương vô hướng: $\vec{a}^2 = |\vec{a}|^2 \ge 0$.

---

## B. HỆ THỐNG VÍ DỤ LUYỆN TẬP (13 VÍ DỤ MẪU)

### Ví dụ 1
Cho tam giác $ABC$ có $\hat{B} = 45^\circ$, $\hat{C} = 60^\circ$ và cạnh $BC = 30$. Tính độ dài các cạnh $AB$, $AC$ và bán kính đường tròn ngoại tiếp tam giác (làm tròn kết quả đến hàng phần mười).

![Hình 1: Tam giác ABC minh họa ví dụ 1](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0045_fig_1.png)

**Đáp số:** 15,5

**Phương pháp:**
- Áp dụng định lí tổng ba góc trong tam giác để tìm số đo góc $\hat{A} = 180^\circ - (\hat{B} + \hat{C})$.
- Áp dụng Định lí Sin để tính độ dài các cạnh $AB, AC$ và bán kính $R$.

**Lời giải chi tiết:**
- Bước 1: Tính số đo góc $\hat{A}$:
  $$\hat{A} = 180^\circ - 45^\circ - 60^\circ = 75^\circ$$
- Bước 2: Áp dụng định lý sin trong tam giác $ABC$:
  $$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$$
  Tương đương:
  $$\frac{BC}{\sin A} = \frac{AC}{\sin B} = \frac{AB}{\sin C} = 2R$$
- Bước 3: Tính toán các giá trị:
  $$AB = \frac{BC \cdot \sin C}{\sin A} = \frac{30 \cdot \sin 60^\circ}{\sin 75^\circ} \approx 26{,}9$$
  $$AC = \frac{BC \cdot \sin B}{\sin A} = \frac{30 \cdot \sin 45^\circ}{\sin 75^\circ} \approx 22{,}0$$
  $$R = \frac{BC}{2\sin A} = \frac{30}{2\sin 75^\circ} \approx 15{,}5$$

**Kết luận:**
Bán kính đường tròn ngoại tiếp tam giác là $R \approx 15{,}5$.
Đáp số cần điền là: 15,5.

---

### Ví dụ 2
Các nhà khảo cổ học tìm được một mảnh chiếc đĩa cổ hình tròn bị vỡ. Để xác định đường kính của chiếc đĩa, các nhà khảo cổ lấy ba điểm trên vành đĩa và tiến hành đo đạc thu được kết quả như sau: $BC \approx 28{,}5\text{ cm}$; $\widehat{BAC} \approx 120^\circ$. Tính đường kính của chiếc đĩa theo đơn vị xăng-ti-mét (làm tròn kết quả đến hàng đơn vị).

![Hình 2: Mảnh đĩa vỡ minh họa ví dụ 2](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0045_fig_2.png)

**Đáp số:** 33

**Phương pháp:**
- Chiếc đĩa cổ có dạng hình tròn, đường tròn này chính là đường tròn ngoại tiếp tam giác $ABC$.
- Áp dụng trực tiếp Định lí Sin: Đường kính $d = 2R = \frac{BC}{\sin\widehat{BAC}}$.

**Lời giải chi tiết:**
- Bước 1: Xác định mối quan hệ hình học:
  Ba điểm $A, B, C$ nằm trên vành đĩa nên tam giác $ABC$ nội tiếp đường tròn của chiếc đĩa.
- Bước 2: Áp dụng định lí sin trong tam giác $ABC$:
  $$2R = \frac{BC}{\sin A} = \frac{28{,}5}{\sin 120^\circ}$$
- Bước 3: Tính đường kính $d = 2R$:
  $$d = 2R = \frac{28{,}5}{\frac{\sqrt{3}}{2}} = \frac{57}{\sqrt{3}} \approx 32{,}91 \approx 33\text{ (cm)}$$

**Kết luận:**
Đường kính của chiếc đĩa cổ khoảng 33 cm.
Đáp số cần điền là: 33.

---

### Ví dụ 3
Từ một tấm bìa hình tròn, bạn An cắt ra được một hình tam giác có các cạnh $AB = 8\text{ cm}$, $BC = 15\text{ cm}$ và góc $\hat{B} = 60^\circ$. Tính độ dài cạnh $AC$ và bán kính $R$ của miếng bìa.

![Hình 3: Miếng bìa hình tam giác minh họa ví dụ 3](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0045_fig_3.png)

**Đáp số:** 13

**Phương pháp:**
- Sử dụng Định lí Cosin tính độ dài cạnh đối diện $AC$: $AC^2 = AB^2 + BC^2 - 2AB \cdot BC \cdot \cos B$.
- Dùng Định lí Sin tính bán kính đường tròn ngoại tiếp miếng bìa: $R = \frac{AC}{2\sin B}$.

**Lời giải chi tiết:**
- Bước 1: Áp dụng định lí cosin trong tam giác $ABC$:
  $$AC^2 = AB^2 + BC^2 - 2AB \cdot BC \cdot \cos B$$
  $$AC^2 = 8^2 + 15^2 - 2 \cdot 8 \cdot 15 \cdot \cos 60^\circ$$
  $$AC^2 = 64 + 225 - 240 \cdot 0{,}5 = 289 - 120 = 169$$
  $$\Rightarrow AC = \sqrt{169} = 13\text{ (cm)}$$
- Bước 2: Áp dụng định lí sin tính bán kính $R$:
  $$\frac{AC}{\sin B} = 2R \Rightarrow R = \frac{AC}{2\sin B}$$
  $$R = \frac{13}{2\sin 60^\circ} = \frac{13}{2 \cdot \frac{\sqrt{3}}{2}} = \frac{13\sqrt{3}}{3}\text{ (cm)}$$

**Kết luận:**
Độ dài cạnh $AC = 13\text{ cm}$ và bán kính $R = \frac{13\sqrt{3}}{3}\text{ cm}$.
Đáp số cần điền là: 13.

---

### Ví dụ 4
Người $A$ đứng ở đỉnh của toà nhà và quan sát chiếc diều, nhận thấy góc nâng là $\alpha = 35^\circ$; khoảng cách từ đỉnh toà nhà tới mắt người $A$ là $1{,}5\text{ m}$. Cùng lúc đó ở dưới chân toà nhà, người $B$ cũng quan sát chiếc diều và thấy góc nâng là $\beta = 75^\circ$; khoảng cách từ mặt đất đến mắt người $B$ cũng là $1{,}5\text{ m}$. Biết chiều cao của toà nhà là $h = 20\text{ m}$. Chiếc diều bay cao bao nhiêu mét so với mặt đất (làm tròn kết quả đến hàng đơn vị)?

![Hình 4: Bài toán diều bay minh họa ví dụ 4](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0046_fig_1.png)

**Đáp số:** 26

**Phương pháp:**
- Đặt tên các điểm: $M$ là vị trí mắt người $B$, $N$ là vị trí mắt người $A$, $D$ là vị trí chiếc diều. Khi đó $MN = h = 20\text{ m}$.
- Xác định các góc trong tam giác $MND$ và áp dụng Định lí Sin tính cạnh $MD$.
- Trong tam giác vuông chứa $MD$, tính độ cao hình chiếu rồi cộng thêm khoảng cách $1{,}5\text{ m}$ từ mặt đất đến mắt.

**Lời giải chi tiết:**
- Bước 1: Tính các góc của tam giác $MND$:
  Đoạn $MN$ thẳng đứng có độ dài $MN = 20\text{ m}$.
  $$\widehat{MND} = 90^\circ + \alpha = 90^\circ + 35^\circ = 125^\circ$$
  $$\widehat{NMD} = 90^\circ - \beta = 90^\circ - 75^\circ = 15^\circ$$
  $$\widehat{MDN} = 180^\circ - 125^\circ - 15^\circ = 40^\circ$$
- Bước 2: Áp dụng định lí sin trong tam giác $MND$:
  $$\frac{MD}{\sin\widehat{MND}} = \frac{MN}{\sin\widehat{MDN}}$$
  $$MD = \frac{MN \cdot \sin 125^\circ}{\sin 40^\circ} = \frac{20 \cdot \sin 125^\circ}{\sin 40^\circ} \approx 25{,}48\text{ (m)}$$
- Bước 3: Tính chiều cao của chiếc diều so với mặt đất:
  Trong tam giác vuông $MHD$ (với $MH$ nằm ngang qua mắt người $B$):
  $$HD = MD \cdot \sin 75^\circ \approx 25{,}48 \cdot \sin 75^\circ \approx 24{,}61\text{ (m)}$$
  Chiều cao con diều so với mặt đất:
  $$DE = HD + 1{,}5 \approx 24{,}61 + 1{,}5 = 26{,}11 \approx 26\text{ (m)}$$

**Kết luận:**
Chiếc diều bay cao khoảng 26 m so với mặt đất.
Đáp số cần điền là: 26.

---

### Ví dụ 5
Mặt tiền nhà ông An có chiều ngang $AB = 4\text{ m}$, ông An muốn thiết kế lan can nhô ra có dạng là một phần của đường tròn $(C)$ (hình vẽ). Vì phía trước vướng cây tại vị trí $F$ nên để an toàn, ông An cho xây đường cong cách cây $1\text{ m}$ tính từ trung điểm $D$ của $AB$. Biết $AF = 2\text{ m}$, $\widehat{DAF} = 60^\circ$ và lan can cao $1\text{ m}$ làm bằng inox với giá $2{,}2\text{ triệu/m}^2$. Tính số tiền ông An phải trả (đơn vị nghìn đồng làm tròn đến hàng đơn vị).

![Hình 5: Lan can vòng cung nhà ông An](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0047_fig_1.png)

**Đáp số:** 9977

**Phương pháp:**
- Xét tam giác $AFD$ có $AD = 2\text{ m}, AF = 2\text{ m}, \widehat{DAF} = 60^\circ \Rightarrow \Delta AFD$ là tam giác đều.
- Suy ra $FD = 2\text{ m} \Rightarrow ED = FD - FE = 1\text{ m}$.
- Dùng định lí cosin tính cạnh $EB$ trong tam giác $EDB$, rồi dùng định lí sin tính bán kính $R$ của đường tròn $(C)$.
- Tính góc ở tâm $\widehat{AOB}$ và độ dài cung tròn $l = R \cdot \theta$, từ đó tính chi phí làm lan can.

**Lời giải chi tiết:**
- Bước 1: Xác định các yếu tố trong tam giác $AFD$ và $EDB$:
  Vì $D$ là trung điểm $AB$ nên $AD = DB = 2\text{ m}$.
  Tam giác $AFD$ có $AF = AD = 2\text{ m}$ và $\widehat{DAF} = 60^\circ$ nên là tam giác đều:
  $$FD = 2\text{ m} \Rightarrow ED = 2 - 1 = 1\text{ m}$$
  $$\widehat{EAD} = 30^\circ, \quad \widehat{EDB} = 180^\circ - 60^\circ = 120^\circ$$
- Bước 2: Tính cạnh $EB$ và bán kính $R$ của đường tròn $(C)$:
  Trong tam giác $EDB$:
  $$EB^2 = DE^2 + DB^2 - 2DE \cdot DB \cdot \cos 120^\circ = 1^2 + 2^2 - 2 \cdot 1 \cdot 2 \cdot \left(-\frac{1}{2}\right) = 7 \Rightarrow EB = \sqrt{7}$$
  Áp dụng định lí sin trong tam giác $AEB$:
  $$\frac{EB}{\sin\widehat{EAD}} = 2R \Rightarrow 2R = \frac{\sqrt{7}}{\sin 30^\circ} = 2\sqrt{7} \Rightarrow R = \sqrt{7}\text{ (m)}$$
- Bước 3: Tính góc ở tâm $\widehat{AOB}$ và số tiền:
  Xét tam giác cân $OAB$ có $OA = OB = \sqrt{7}$ và $AB = 4$:
  $$\cos\widehat{AOB} = \frac{OA^2 + OB^2 - AB^2}{2 \cdot OA \cdot OB} = \frac{7 + 7 - 16}{2 \cdot 7} = -\frac{2}{14} = -\frac{1}{7}$$
  $$\Rightarrow \widehat{AOB} \approx 98{,}21^\circ \approx 1{,}714\text{ rad}$$
  Độ dài cung tròn $(C)$ là:
  $$l = R \cdot \alpha = \sqrt{7} \cdot 1{,}714 \approx 4{,}535\text{ m}$$
  Diện tích lan can: $S = l \cdot h = 4{,}535 \cdot 1 = 4{,}535\text{ m}^2$.
  Số tiền cần trả:
  $$T = 4{,}535 \times 2{,}2\text{ triệu} \approx 9{,}977\text{ triệu đồng} = 9977\text{ nghìn đồng}$$

**Kết luận:**
Số tiền ông An phải trả là 9977 nghìn đồng.
Đáp số cần điền là: 9977.

---

### Ví dụ 6
Cho hình bình hành $ABCD$ có $AB = 6, AD = 8, \widehat{BAD} = 60^\circ$. Tính độ dài các đường chéo $AC, BD$.

![Hình 6: Hình bình hành ABCD và các đường chéo](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0048_fig_1.png)

**Đáp số:** 2\sqrt{13}

**Phương pháp:**
- Trong hình bình hành, hai góc kề một cạnh bù nhau: $\widehat{ABC} = 180^\circ - \widehat{BAD} = 120^\circ$.
- Áp dụng Định lí Cosin trong tam giác $ABC$ để tính đường chéo dài $AC$.
- Áp dụng Định lí Cosin trong tam giác $ABD$ để tính đường chéo ngắn $BD$.

**Lời giải chi tiết:**
- Bước 1: Tính góc $\widehat{ABC}$:
  $$\widehat{ABC} = 180^\circ - \widehat{BAD} = 180^\circ - 60^\circ = 120^\circ$$
- Bước 2: Tính độ dài đường chéo $AC$:
  Áp dụng định lí cosin trong tam giác $ABC$ với $BC = AD = 8$:
  $$AC^2 = AB^2 + BC^2 - 2AB \cdot BC \cdot \cos\widehat{ABC}$$
  $$AC^2 = 6^2 + 8^2 - 2 \cdot 6 \cdot 8 \cdot \cos 120^\circ = 36 + 64 - 96 \cdot \left(-\frac{1}{2}\right) = 100 + 48 = 148$$
  $$\Rightarrow AC = \sqrt{148} = 2\sqrt{37}$$
- Bước 3: Tính độ dài đường chéo $BD$:
  Áp dụng định lí cosin trong tam giác $ABD$:
  $$BD^2 = AB^2 + AD^2 - 2AB \cdot AD \cdot \cos\widehat{BAD}$$
  $$BD^2 = 6^2 + 8^2 - 2 \cdot 6 \cdot 8 \cdot \cos 60^\circ = 100 - 96 \cdot 0{,}5 = 52$$
  $$\Rightarrow BD = \sqrt{52} = 2\sqrt{13}$$

**Kết luận:**
Độ dài hai đường chéo là $AC = 2\sqrt{37}$ và $BD = 2\sqrt{13}$.
Đáp số cần điền là: $2\sqrt{13}$.

---

### Ví dụ 7
Cho hình bình hành $ABCD$ có $AB = 3$, $AD = 4$, $\hat{A} = 60^\circ$. Điểm $M$ là trung điểm của $CD$. Tính tích vô hướng $\overrightarrow{AM} \cdot \overrightarrow{BD}$.

![Hình 7: Hình bình hành ABCD với trung điểm M](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0048_fig_2.png)

**Đáp số:** 17/2

**Phương pháp:**
- Phân tích các vectơ $\overrightarrow{AM}$ và $\overrightarrow{BD}$ theo hai vectơ gốc không cùng phương $\overrightarrow{AB}$ và $\overrightarrow{AD}$.
- Khai triển tích vô hướng và thay các giá trị $|\overrightarrow{AB}|, |\overrightarrow{AD}|$ và $\overrightarrow{AB} \cdot \overrightarrow{AD} = |\overrightarrow{AB}| \cdot |\overrightarrow{AD}| \cdot \cos 60^\circ$.

**Lời giải chi tiết:**
- Bước 1: Biểu diễn các vectơ qua $\overrightarrow{AB}$ và $\overrightarrow{AD}$:
  $$\overrightarrow{AM} = \overrightarrow{AD} + \overrightarrow{DM} = \overrightarrow{AD} + \frac{1}{2}\overrightarrow{DC} = \overrightarrow{AD} + \frac{1}{2}\overrightarrow{AB}$$
  $$\overrightarrow{BD} = \overrightarrow{AD} - \overrightarrow{AB}$$
- Bước 2: Khai triển tích vô hướng:
  $$\overrightarrow{AM} \cdot \overrightarrow{BD} = \left(\overrightarrow{AD} + \frac{1}{2}\overrightarrow{AB}\right) \cdot \left(\overrightarrow{AD} - \overrightarrow{AB}\right)$$
  $$= \overrightarrow{AD}^2 - \overrightarrow{AD} \cdot \overrightarrow{AB} + \frac{1}{2}\overrightarrow{AB} \cdot \overrightarrow{AD} - \frac{1}{2}\overrightarrow{AB}^2$$
  $$= \overrightarrow{AD}^2 - \frac{1}{2}\overrightarrow{AB} \cdot \overrightarrow{AD} - \frac{1}{2}\overrightarrow{AB}^2$$
- Bước 3: Thay số và tính toán:
  $$\overrightarrow{AD}^2 = 4^2 = 16$$
  $$\overrightarrow{AB}^2 = 3^2 = 9$$
  $$\overrightarrow{AB} \cdot \overrightarrow{AD} = 3 \cdot 4 \cdot \cos 60^\circ = 12 \cdot \frac{1}{2} = 6$$
  Do đó:
  $$\overrightarrow{AM} \cdot \overrightarrow{BD} = 16 - \frac{1}{2} \cdot 6 - \frac{1}{2} \cdot 9 = 16 - 3 - 4{,}5 = 8{,}5 = \frac{17}{2}$$

**Kết luận:**
Giá trị tích vô hướng là $\frac{17}{2}$.
Đáp số cần điền là: 17/2 (hoặc 8,5).

---

### Ví dụ 8
Một dòng sông chảy từ phía bắc xuống phía nam với vận tốc là $10\text{ km/h}$. Một chiếc ca nô chuyển động từ phía đông sang phía tây với vận tốc $40\text{ km/h}$ so với mặt nước. Tìm vận tốc của ca nô so với bờ sông.

![Hình 8: Ca nô chuyển động qua sông](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0049_fig_1.png)

**Đáp số:** 10\sqrt{17}

**Phương pháp:**
- Áp dụng công thức cộng vận tốc: $\vec{v}_2 = \vec{v}_1 + \vec{v}_0$, trong đó $\vec{v}_1$ là vận tốc ca nô so với nước, $\vec{v}_0$ là vận tốc dòng nước so với bờ.
- Do hai vectơ vuông góc nhau, áp dụng Định lí Pythagore tính độ lớn vận tốc $|\vec{v}_2| = \sqrt{|\vec{v}_1|^2 + |\vec{v}_0|^2}$.

**Lời giải chi tiết:**
- Bước 1: Biểu diễn các vectơ vận tốc:
  - $\vec{v}_0$: vận tốc của dòng nước so với bờ sông (hướng Bắc $\to$ Nam), $|\vec{v}_0| = 10\text{ km/h}$.
  - $\vec{v}_1$: vận tốc của ca nô so với nước (hướng Đông $\to$ Tây), $|\vec{v}_1| = 40\text{ km/h}$.
  - $\vec{v}_2$: vận tốc của ca nô so với bờ sông.
- Bước 2: Thiết lập hệ thức vectơ:
  $$\vec{v}_2 = \vec{v}_1 + \vec{v}_0$$
  Vì phương chuyển động của ca nô (Đông - Tây) vuông góc với hướng dòng nước (Bắc - Nam) nên $\vec{v}_1 \perp \vec{v}_0$.
- Bước 3: Áp dụng định lí Pythagore:
  $$|\vec{v}_2| = \sqrt{|\vec{v}_1|^2 + |\vec{v}_0|^2} = \sqrt{40^2 + 10^2} = \sqrt{1600 + 100} = \sqrt{1700} = 10\sqrt{17} \approx 41{,}23\text{ (km/h)}$$

**Kết luận:**
Vận tốc của ca nô so với bờ sông là $10\sqrt{17}\text{ km/h}$.
Đáp số cần điền là: $10\sqrt{17}$ (xấp xỉ 41,2).

---

### Ví dụ 9
Giả sử $CD = h$ là chiều cao của tháp trong đó $C$ là chân tháp. Chọn hai điểm $A, B$ trên mặt đất sao cho ba điểm $A, B$ và $C$ thẳng hàng. Ta đo được $AB = 24\text{ m}, \widehat{CAD} = 63^\circ, \widehat{CBD} = 48^\circ$. Tính chiều cao $h$ của tháp? (làm tròn đến hàng đơn vị).

![Hình 9: Chiều cao tháp CD](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0049_fig_2.png)

**Đáp số:** 61

**Phương pháp:**
- Xét tam giác $ABD$ có góc ngoài $\widehat{CAD} = \widehat{CBD} + \widehat{ADB} \Rightarrow \widehat{ADB} = \widehat{CAD} - \widehat{CBD}$.
- Dùng Định lí Sin trong tam giác $ABD$ để tính độ dài cạnh $AD$.
- Trong tam giác vuông $ACD$, tính chiều cao $h = CD = AD \cdot \sin\widehat{CAD}$.

**Lời giải chi tiết:**
- Bước 1: Tính góc $\widehat{ADB}$:
  $$\widehat{ADB} = 63^\circ - 48^\circ = 15^\circ$$
- Bước 2: Áp dụng định lí sin trong tam giác $ABD$:
  $$\frac{AD}{\sin\widehat{ABD}} = \frac{AB}{\sin\widehat{ADB}}$$
  $$AD = \frac{AB \cdot \sin 48^\circ}{\sin 15^\circ} = \frac{24 \cdot \sin 48^\circ}{\sin 15^\circ} \approx 68{,}91\text{ (m)}$$
- Bước 3: Tính chiều cao $h$ trong tam giác vuông $ACD$:
  $$h = CD = AD \cdot \sin 63^\circ \approx 68{,}91 \cdot \sin 63^\circ \approx 61{,}40 \approx 61\text{ (m)}$$

**Kết luận:**
Chiều cao của cái tháp khoảng 61 mét.
Đáp số cần điền là: 61.

---

### Ví dụ 10
Cho tứ giác $ABCD$ có $M$ và $N$ lần lượt là trung điểm của $AB$ và $CD$. Biết $AD = 2, BC = 3, AD \perp BC$. Tính $MN^2$?

![Hình 10: Tứ giác ABCD và đoạn nối hai trung điểm MN](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0050_fig_1.png)

**Đáp số:** 13/4

**Phương pháp:**
- Biểu diễn vectơ $\overrightarrow{MN}$ theo hai vectơ hai cạnh đối diện $\overrightarrow{AD}$ và $\overrightarrow{BC}$.
- Sử dụng tính chất $AD \perp BC \Rightarrow \overrightarrow{AD} \cdot \overrightarrow{BC} = 0$.
- Bình phương vô hướng để tính độ dài $MN^2$.

**Lời giải chi tiết:**
- Bước 1: Biểu diễn vectơ $\overrightarrow{MN}$ qua hai đường đi:
  $$\overrightarrow{MN} = \overrightarrow{MA} + \overrightarrow{AD} + \overrightarrow{DN}$$
  $$\overrightarrow{MN} = \overrightarrow{MB} + \overrightarrow{BC} + \overrightarrow{CN}$$
- Bước 2: Cộng từng vế hai đẳng thức:
  $$2\overrightarrow{MN} = (\overrightarrow{MA} + \overrightarrow{MB}) + (\overrightarrow{DN} + \overrightarrow{CN}) + \overrightarrow{AD} + \overrightarrow{BC}$$
  Vì $M, N$ lần lượt là trung điểm của $AB$ và $CD$ nên $\overrightarrow{MA} + \overrightarrow{MB} = \vec{0}$ và $\overrightarrow{DN} + \overrightarrow{CN} = \vec{0}$.
  $$\Rightarrow 2\overrightarrow{MN} = \overrightarrow{AD} + \overrightarrow{BC} \iff \overrightarrow{MN} = \frac{1}{2}(\overrightarrow{AD} + \overrightarrow{BC})$$
- Bước 3: Bình phương vô hướng:
  $$MN^2 = |\overrightarrow{MN}|^2 = \frac{1}{4}(\overrightarrow{AD} + \overrightarrow{BC})^2 = \frac{1}{4}(\overrightarrow{AD}^2 + \overrightarrow{BC}^2 + 2\overrightarrow{AD} \cdot \overrightarrow{BC})$$
  Do $AD \perp BC$ nên $\overrightarrow{AD} \cdot \overrightarrow{BC} = 0$.
  $$MN^2 = \frac{1}{4}(2^2 + 3^2 + 0) = \frac{1}{4}(4 + 9) = \frac{13}{4} = 3{,}25$$

**Kết luận:**
Giá trị $MN^2 = \frac{13}{4}$.
Đáp số cần điền là: 13/4 (hoặc 3,25).

---

### Ví dụ 11
Cho ba lực $\vec{F}_1 = \overrightarrow{OA}$, $\vec{F}_2 = \overrightarrow{OB}$ và $\vec{F}_3 = \overrightarrow{OC}$ cùng tác động vào một vật tại điểm $O$ và vật đứng yên. Cho biết cường độ của $\vec{F}_1, \vec{F}_2$ đều là $120\text{ N}$ và $\widehat{AOB} = 120^\circ$. Xác định cường độ và hướng của lực $\vec{F}_3$.

![Hình 11: Ba lực cân bằng tác động vào điểm O](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0050_fig_2.png)

**Đáp số:** 120

**Phương pháp:**
- Điều kiện cân bằng tĩnh học: $\vec{F}_1 + \vec{F}_2 + \vec{F}_3 = \vec{0} \Rightarrow \vec{F}_3 = -(\vec{F}_1 + \vec{F}_2)$.
- Dựng hình thoi $OADB$ với đường chéo $\overrightarrow{OD} = \overrightarrow{OA} + \overrightarrow{OB}$. Tính độ dài đường chéo $OD$.

**Lời giải chi tiết:**
- Bước 1: Dựng hợp lực của $\vec{F}_1$ và $\vec{F}_2$:
  Dựng hình bình hành $OADB$. Ta có:
  $$\overrightarrow{OA} + \overrightarrow{OB} = \overrightarrow{OD}$$
  Vì $OA = OB = 120\text{ N}$ nên tứ giác $OADB$ là hình thoi.
- Bước 2: Tính độ dài $OD$:
  Đường chéo $OD$ là phân giác của $\widehat{AOB} \Rightarrow \widehat{AOD} = \frac{1}{2} \cdot 120^\circ = 60^\circ$.
  Tam giác $OAD$ cân tại $A$ có góc $\widehat{AOD} = 60^\circ$ nên là tam giác đều:
  $$OD = OA = 120\text{ N}$$
- Bước 3: Xác định lực $\vec{F}_3$:
  Vì vật đứng yên cân bằng:
  $$\vec{F}_1 + \vec{F}_2 + \vec{F}_3 = \vec{0} \iff \overrightarrow{OD} + \overrightarrow{OC} = \vec{0} \iff \overrightarrow{OC} = -\overrightarrow{OD}$$
  Suy ra lực $\vec{F}_3$ ngược hướng với vectơ tổng hợp $\vec{F}_1 + \vec{F}_2$ và có độ lớn:
  $$|\vec{F}_3| = OD = 120\text{ N}$$

**Kết luận:**
Cường độ của lực $\vec{F}_3$ là 120 N, hướng ngược lại với hợp lực của $\vec{F}_1$ và $\vec{F}_2$.
Đáp số cần điền là: 120.

---

### Ví dụ 12
Cho hình bình hành $ABCD$. Đặt $\overrightarrow{AB} = \vec{a}, \overrightarrow{AD} = \vec{b}$. Gọi $O$ là giao điểm của $AC$ và $BD$, $M$ là trung điểm của $CD$, $G$ là trọng tâm của tam giác $OBC$. Biểu thị các vectơ $\overrightarrow{AC}, \overrightarrow{AO}, \overrightarrow{AM}, \overrightarrow{AG}, \overrightarrow{CG}$ theo hai vectơ $\vec{a}, \vec{b}$.

![Hình 12: Biểu diễn vectơ trong hình bình hành ABCD](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0051_fig_1.png)

**Đáp số:** Phân tích vectơ

**Phương pháp:**
- Sử dụng quy tắc hình bình hành: $\overrightarrow{AC} = \overrightarrow{AB} + \overrightarrow{AD}$.
- Sử dụng tính chất trung điểm: $\overrightarrow{AO} = \frac{1}{2}\overrightarrow{AC}$, $\overrightarrow{AM} = \frac{1}{2}(\overrightarrow{AC} + \overrightarrow{AD})$.
- Sử dụng tính chất trọng tâm tam giác: $\overrightarrow{AG} = \frac{1}{3}(\overrightarrow{AO} + \overrightarrow{AB} + \overrightarrow{AC})$.

**Lời giải chi tiết:**
- Bước 1: Biểu diễn $\overrightarrow{AC}$ và $\overrightarrow{AO}$:
  $$\overrightarrow{AC} = \overrightarrow{AB} + \overrightarrow{AD} = \vec{a} + \vec{b}$$
  Vì $O$ là trung điểm $AC$:
  $$\overrightarrow{AO} = \frac{1}{2}\overrightarrow{AC} = \frac{1}{2}\vec{a} + \frac{1}{2}\vec{b}$$
- Bước 2: Biểu diễn $\overrightarrow{AM}$:
  Vì $M$ là trung điểm $CD$:
  $$\overrightarrow{AM} = \frac{1}{2}(\overrightarrow{AC} + \overrightarrow{AD}) = \frac{1}{2}(\vec{a} + \vec{b} + \vec{b}) = \frac{1}{2}\vec{a} + \vec{b}$$
- Bước 3: Biểu diễn $\overrightarrow{AG}$ và $\overrightarrow{CG}$:
  Vì $G$ là trọng tâm tam giác $OBC$:
  $$\overrightarrow{AG} = \frac{1}{3}(\overrightarrow{AO} + \overrightarrow{AB} + \overrightarrow{AC}) = \frac{1}{3}\left[\left(\frac{1}{2}\vec{a} + \frac{1}{2}\vec{b}\right) + \vec{a} + (\vec{a} + \vec{b})\right]$$
  $$= \frac{1}{3}\left(\frac{5}{2}\vec{a} + \frac{3}{2}\vec{b}\right) = \frac{5}{6}\vec{a} + \frac{1}{2}\vec{b}$$
  Biểu diễn $\overrightarrow{CG}$:
  $$\overrightarrow{CG} = \overrightarrow{AG} - \overrightarrow{AC} = \left(\frac{5}{6}\vec{a} + \frac{1}{2}\vec{b}\right) - (\vec{a} + \vec{b}) = -\frac{1}{6}\vec{a} - \frac{1}{2}\vec{b}$$

**Kết luận:**
- $\overrightarrow{AC} = \vec{a} + \vec{b}$
- $\overrightarrow{AO} = \frac{1}{2}\vec{a} + \frac{1}{2}\vec{b}$
- $\overrightarrow{AM} = \frac{1}{2}\vec{a} + \vec{b}$
- $\overrightarrow{AG} = \frac{5}{6}\vec{a} + \frac{1}{2}\vec{b}$
- $\overrightarrow{CG} = -\frac{1}{6}\vec{a} - \frac{1}{2}\vec{b}$

---

### Ví dụ 13
Để tránh một cái hồ lớn, đường giao thông hiện tại phải đi vòng qua các điểm $B, C, D, E$ như mô hình trong hình vẽ. Biết $BC = 11\text{ km}, CD = 10\text{ km}, DE = 8\text{ km}, \widehat{BCD} = 101^\circ, \widehat{CDE} = 140^\circ$. Nếu bắc một chiếc cầu dân sinh thẳng từ $B$ đến $E$ thì độ dài chiếc cầu bằng bao nhiêu kilomet? (làm tròn đến hàng đơn vị).

![Hình 13: Xây cầu qua hồ nước](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd03_p0051_fig_2.png)

**Đáp số:** 19

**Phương pháp:**
- Nối $B$ với $D$. Áp dụng Định lí Cosin trong tam giác $BCD$ tính độ dài đoạn $BD$.
- Áp dụng Định lí Sin trong tam giác $BCD$ tính góc $\widehat{BDC}$, từ đó suy ra góc $\widehat{BDE} = \widehat{CDE} - \widehat{BDC}$.
- Áp dụng Định lí Cosin trong tam giác $BDE$ tính độ dài đoạn $BE$.

**Lời giải chi tiết:**
- Bước 1: Tính độ dài đoạn thẳng $BD$:
  Áp dụng định lí cosin trong tam giác $BCD$:
  $$BD^2 = BC^2 + CD^2 - 2BC \cdot CD \cdot \cos\widehat{BCD}$$
  $$BD^2 = 11^2 + 10^2 - 2 \cdot 11 \cdot 10 \cdot \cos 101^\circ = 121 + 100 - 220 \cdot (-0{,}1908) \approx 221 + 41{,}98 = 262{,}98$$
  $$\Rightarrow BD \approx \sqrt{262{,}98} \approx 16{,}22\text{ (km)}$$
- Bước 2: Tính góc $\widehat{BDC}$ và $\widehat{BDE}$:
  Áp dụng định lí sin trong tam giác $BCD$:
  $$\frac{BC}{\sin\widehat{BDC}} = \frac{BD}{\sin\widehat{BCD}} \Rightarrow \sin\widehat{BDC} = \frac{BC \cdot \sin 101^\circ}{BD} = \frac{11 \cdot \sin 101^\circ}{16{,}22} \approx 0{,}6656$$
  $$\Rightarrow \widehat{BDC} \approx 41{,}73^\circ \approx 42^\circ$$
  Suy ra góc $\widehat{BDE}$:
  $$\widehat{BDE} = \widehat{CDE} - \widehat{BDC} \approx 140^\circ - 42^\circ = 98^\circ$$
- Bước 3: Tính độ dài cây cầu $BE$:
  Áp dụng định lí cosin trong tam giác $BDE$:
  $$BE^2 = BD^2 + DE^2 - 2BD \cdot DE \cdot \cos\widehat{BDE}$$
  $$BE^2 \approx 16{,}22^2 + 8^2 - 2 \cdot 16{,}22 \cdot 8 \cdot \cos 98^\circ$$
  $$BE^2 \approx 263{,}09 + 64 - 259{,}52 \cdot (-0{,}1392) \approx 327{,}09 + 36{,}12 = 363{,}21$$
  $$\Rightarrow BE \approx \sqrt{363{,}21} \approx 19{,}06 \approx 19\text{ (km)}$$

**Kết luận:**
Độ dài chiếc cầu thẳng từ $B$ đến $E$ xấp xỉ 19 km.
Đáp số cần điền là: 19.