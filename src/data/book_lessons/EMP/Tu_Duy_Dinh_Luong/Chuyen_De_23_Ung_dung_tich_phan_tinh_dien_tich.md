# CHUYÊN ĐỀ 23: ỨNG DỤNG TÍCH PHÂN TÍNH DIỆN TÍCH

> **Mã bài học:** `LEMP_CD23` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 334 - 334

---

### 1. DIỆN TÍCH HÌNH PHẢNG GIỚI HẠN BỞI ĐỒ THỊ HÀM SỐ $y = f(x)$, TRỤC HOÀNH VÀ HAI ĐƯỜNG THẲNG $x = a, x = b$

Cho hàm số $y = f(x)$ liên tục trên đoạn $[a; b]$. Khi đó diện tích $S$ của hình phẳng giới hạn bởi đồ thị hàm số $y = f(x)$, trục hoành và hai đường thẳng $x = a, x = b$ là: $S = \int_{a}^{b} |f(x)| \mathrm{d}x$.

**Ví dụ:** Đồ thị hàm số $y = x^3 - 3x$ như hình vẽ



![Đồ thị hàm số y = x^3 - 3x](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd23_p0334_fig_1.png)



Diện tích hình phẳng giới hạn bởi đồ thị hàm số này và các đường thẳng $x = -2; x = 1$ và trục hoành là: $S = \int_{-2}^{1} |x^3 - 3x| \mathrm{d}x = \frac{15}{4}$.

### 2. DIỆN TÍCH HÌNH PHẢNG GIỚI HẠN BỞI ĐỒ THỊ CÁC HÀM SỐ $y = f(x)$, $y = g(x)$ VÀ HAI ĐƯỜNG THẲNG $x = a, x = b$

Cho các hàm số $y = f(x)$, $y = g(x)$ liên tục trên đoạn $[a; b]$. Khi đó diện tích hình phẳng giới hạn bởi đồ thị các hàm số $y = f(x)$, $y = g(x)$ và hai đường thẳng $x = a, x = b$ là $S = \int_{a}^{b} |f(x) - g(x)| \mathrm{d}x$.

**Ví dụ:** Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y = x^3 - 3x$, $y = x^2 - 2$ và các đường thẳng $x = -2; x = 1$ được tính bằng công thức: $S = \int_{-2}^{1} |(x^3 - 3x) - (x^2 - 2)| \mathrm{d}x = \frac{5}{12}(10\sqrt{5} - 9)$.



![Đồ thị hàm số y = x^3 - 3x và y = x^2 - 2](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd23_p0334_fig_2.png)



### 3. DIỆN TÍCH HÌNH PHẢNG GIỚI HẠN BỞI ĐỒ THỊ HÀM SỐ $y = f(x)$ VÀ $y = g(x)$

Nếu hàm số $f(x)$ và $g(x)$ liên tục trên $\mathbb{R}$ để tính diện tích hình phẳng giới hạn bởi đồ thị số $y = f(x)$ và đồ thị hàm số $y = g(x)$, ta làm như sau:

Bước 1: Giải phương trình $f(x) = g(x)$, gọi $a$ là nghiệm bé nhất và $b$ là nghiệm lớn nhất của phương trình này

Bước 2: Tính $S = \int_{a}^{b} |f(x) - g(x)| \mathrm{d}x$.