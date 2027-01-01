# CHUYÊN ĐỀ 16: TIỆM CẬN CỦA ĐỒ THỊ HÀM SỐ

> **Mã bài học:** `LEMP_CD16` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 231 - 235

---

### 1. ĐƯỜNG TIỆM CẬN NGANG

Đường thẳng $y = y_0$ được gọi là đường tiệm cận ngang của đồ thị hàm số $y = f(x)$ nếu:
$$\lim_{x \to +\infty} f(x) = y_0 \quad \text{hoặc} \quad \lim_{x \to -\infty} f(x) = y_0$$



![Đồ thị minh họa tiệm cận ngang](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd16_p0231_fig_1.png)



### 2. ĐƯỜNG TIỆM CẬN ĐỨNG

Đường thẳng $x = x_0$ được gọi là đường tiệm cận đứng của đồ thị hàm số $y = f(x)$ nếu ít nhất một trong các điều kiện sau được thoả mãn:
$$\lim_{x \to x_0^+} f(x) = +\infty; \quad \lim_{x \to x_0^+} f(x) = -\infty$$
$$\lim_{x \to x_0^-} f(x) = +\infty; \quad \lim_{x \to x_0^-} f(x) = -\infty$$



![Đồ thị minh họa tiệm cận đứng](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd16_p0231_fig_2.png)

Đường thẳng $y = ax + b \,(a \neq 0)$ được gọi là đường tiệm cận xiên của đồ thị hàm số $y = f(x)$ nếu:
$$\lim_{x \to +\infty} [f(x) - (ax + b)] = 0 \quad \text{hoặc} \quad \lim_{x \to -\infty} [f(x) - (ax + b)] = 0$$



![Đồ thị minh họa đường tiệm cận xiên](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd16_p0232_fig_1.png)



Để xác định hệ số $a, b$ của đường tiệm cận xiên $y = ax + b$ của đồ thị hàm số $y = f(x)$, ta có thể áp dụng công thức sau:
$$a = \lim_{x \to +\infty} \frac{f(x)}{x} \quad \text{và} \quad b = \lim_{x \to +\infty} [f(x) - ax]$$
hoặc
$$a = \lim_{x \to -\infty} \frac{f(x)}{x} \quad \text{và} \quad b = \lim_{x \to -\infty} [f(x) - ax].$$

## 4. MỘT SỐ LƯU Ý

* **Lưu ý 1:** Một đồ thị hàm số có thể vừa có tiệm cận ngang, vừa có tiệm cận đứng, vừa có tiệm cận xiên.
* **Ví dụ:** Đồ thị hàm số $y = \sqrt{x^2 + x + 1} - x + \frac{1}{x}$ có hình vẽ như sau:



![Đồ thị hàm số có tiệm cận ngang, tiệm cận đứng và tiệm cận xiên](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd16_p0232_fig_2.png)



Đồ thị hàm số này có đường tiệm cận xiên $y = -2x - \frac{1}{2}$, tiệm cận ngang $y = \frac{1}{2}$ và tiệm cận đứng $x = 0$.

* **Lưu ý 2:** Để tìm tiệm cận xiên của đồ thị hàm số $y = \frac{ax^2 + bx + c}{mx + n} \,(m \neq 0)$, ta làm như sau:
Phân tích $y = \frac{ax^2 + bx + c}{mx + n} = a'x + b' + \frac{c'}{mx + n}$ (có thể dùng phép chia đa thức), khi đó đường thẳng $y = a'x + b'$ là đường tiệm cận xiên của đồ thị hàm số đã cho.
* **Ví dụ:** Tìm tiệm cận xiên của đồ thị hàm số $y = \frac{10x^2 - 3x + 4}{5x + 6}$

*Lời giải:*
Ta có: $y = 2x - 3 + \frac{22}{5x + 6}$. Do đó phương trình đường tiệm cận xiên: $y = 2x - 3$.

## 5. ĐƯỜNG TIỆM CẬN XIÊN CỦA HÀM CĂN THỨC

Xét hàm số $f(x) = \sqrt{ax^2 + bx + c} + px + q$ với $a > 0$. Tìm các đường tiệm cận của đồ thị hàm số.

- Bước 1: Ta viết lại $f(x) = \sqrt{(\sqrt{ax}+m)^2+n}+px+q$
- Đồ thị hàm số $y = f(x)$ có đường tiệm cận: $y = \pm(\sqrt{ax}+m)+px+q$.

*Chú ý:* Khi $a = p^2$, đồ thị hàm số có 1 đường tiệm cận ngang và 1 đường tiệm cận xiên.

*Một số ví dụ*

- Đồ thị hàm số $y = \sqrt{x^2+1}$ có 2 đường tiệm cận xiên là $y = x$ và $y = -x$.



![Đồ thị hàm số y = \sqrt{x^2+1}](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd16_p0233_fig_1.png)



- Đồ thị hàm số $y = \sqrt{x^2-2x-5}$ có 2 đường tiệm cận xiên là $y = x-1$ và $y = -x+1$.



![Đồ thị hàm số y = \sqrt{x^2-2x-5}](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd16_p0233_fig_2.png)



- Đồ thị hàm số $y = \sqrt{4x^2+4x+2}-2x$ có đường $y = -4x-1$ làm tiệm cận xiên và đường $y = 1$ làm đường tiệm cận ngang.



![Đồ thị hàm số y = \sqrt{4x^2+4x+2}-2x](/Images/lessons/EMP/Tu_Duy_Dinh_Luong/emp_cd16_p0233_fig_3.png)

**Ví dụ 1.** Viết phương trình đường tiệm cận xiên của đồ thị hàm số $y=\frac{x^2+x+1}{2x+1}$.

*Lời giải:*
Viết lại: $f(x)=\frac{x^2+x+\frac{1}{4}+\frac{3}{4}}{2\left(x+\frac{1}{2}\right)}=\frac{\left(x+\frac{1}{2}\right)^2+\frac{3}{4}}{2\left(x+\frac{1}{2}\right)}=\frac{1}{2}x+\frac{1}{4}+\frac{3}{8\left(x+\frac{1}{2}\right)}$

Phương trình đường tiệm cận xiên: $y=\frac{1}{2}x+\frac{1}{4}$.

---

**Ví dụ 2.** Cho hàm số $y=\begin{cases} \frac{\sqrt{x^2+1}}{x} & \text{khi } x\ge 1 \\ \frac{2x}{x-1} & \text{khi } x<1 \end{cases}$. Tổng số đường tiệm cận ngang và tiệm cận đứng của đồ thị hàm số đã cho là

**A.** $1$.
**B.** $2$.
**C.** $3$.
**D.** $4$.

*Lời giải – Chọn C*

$\star$ Tiệm cận ngang: Ta có: $\lim_{x\to-\infty}y=\lim_{x\to-\infty}\frac{2x}{x-1}=2 \rightarrow y=2$ là đường tiệm cận ngang của đồ thị

Lại có: $\lim_{x\to+\infty}y=\lim_{x\to+\infty}\frac{\sqrt{x^2+1}}{x}=1 \rightarrow y=1$ là đường tiệm cận ngang của đồ thị.

$\star$ Tiệm cận đứng: $\lim_{x\to 1^-}y=\lim_{x\to 1^-}\frac{2x}{x-1}=\frac{2}{0^-}=-\infty \rightarrow x=1$ là đường tiệm cận đứng của đồ thị.

(chú ý rằng $\lim_{x\to 0}y=\lim_{x\to 0}\frac{2x}{x-1}=0$)

Vậy đồ thị hàm số đã cho có $1$ đường tiệm cận đứng và $2$ đường tiệm cận ngang.

---

**Ví dụ 3.** Tổng số đường tiệm cận ngang và tiệm cận đứng của đồ thị hàm số $y=\frac{\sin(22x)}{x^{22}+x}$ là

**A.** $1$.
**B.** $2$.
**C.** $3$.
**D.** $4$.

**Ví dụ 6:** Điều kiện cần và đủ để đồ thị hàm số $y = x + \sqrt{ax^2 + 1}$ có tiệm cận ngang là

*(A)* $a > 1$.
*(B)* $0 < a < 1$.
*(C)* $a = 1$.
*(D)* $a = -1$.

**Đáp án:** C

*Giải — Chọn C*

Khi $a > 0$, ta có $x + \sqrt{ax^2 + 1} \to x + \sqrt{ax^2} = x + \sqrt{a}|x| = \begin{cases} (1 + \sqrt{a})x & \text{khi } x > 0 \\ (1 - \sqrt{a})x & \text{khi } x < 0 \end{cases}$

Đồ thị hàm số có tiệm cận ngang khi và chỉ khi $1 - \sqrt{a} = 0 \Leftrightarrow a = 1$.

Khi $a \le 0$, rõ ràng đồ thị hàm số không có tiệm cận ngang.

**Ví dụ 7:** Biết đồ thị hàm số $y = 3x + \sqrt{9x^2 + ax - 22}$ có đường tiệm cận xiên cắt trục tung tại điểm có tung độ bằng $22$. Giá trị của $a$ bằng bao nhiêu?

**Đáp án:** $132$

*Giải — Chọn $132$

Ta có $9x^2 + ax - 22 = (3x)^2 - 2.3x.\frac{a}{6} + \left(\frac{a}{6}\right)^2 - \frac{a^2}{36} - 22 = \left(3x + \frac{a}{6}\right)^2 - \frac{a^2}{36} - 22$

Do đó $y \to 3x + \left|3x + \frac{a}{6}\right| = \begin{cases} 3x + 3x + \frac{a}{6} \\ 3x - 3x - \frac{a}{6} \end{cases}$

Từ đó đồ thị hàm số có tiệm cận xiên $y = 6x + \frac{a}{6}$ và tiệm cận ngang $y = -\frac{a}{6}$.

Đường tiệm cận xiên cắt trục tung tại điểm có tung độ bằng $22$ khi và chỉ khi

$\frac{a}{6} = 22 \Leftrightarrow a = 132$.