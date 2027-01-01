# CHUYÊN ĐỀ 7: GIỚI HẠN - HÀM SỐ LIÊN TỤC

> **Mã bài học:** `LEMP_CD07` | **Sách:** `EMP` | **Môn:** `Tu_Duy_Dinh_Luong` | **Trang:** 104 - 106

---

### 1. GIỚI HẠN

#### a) Dãy số có giới hạn $0$

Ta nói dãy số $(u_n)$ có giới hạn là $0$ khi $n$ dần tới dương vô cực, nếu $|u_n|$ có thể nhỏ hơn một số dương bé tuỳ ý, kể từ một số hạng nào đó trở đi, kí hiệu $\lim_{n\to+\infty} u_n = 0$ hay $u_n \to 0$ khi $n \to +\infty$.

* **Chú ý:** Từ định nghĩa dãy số có giới hạn $0$, ta có các kết quả sau:
- $\lim_{n\to+\infty} \frac{1}{n^k} = 0$ với $k$ là một số nguyên dương;
- $\lim_{n\to+\infty} q^n = 0$ nếu $|q|<1$;
- Nếu $|u_n| \le v_n$ với mọi $n \ge 1$ và $\lim_{n\to+\infty} v_n = 0$ thì $\lim_{n\to+\infty} u_n = 0$.

#### b) Dãy số có giới hạn hữu hạn

Ta nói dãy số $(u_n)$ có giới hạn là số thực $a$ khi $n$ dần tới dương vô cực nếu $\lim_{n\to+\infty} (u_n - a) = 0$, kí hiệu $\lim_{n\to+\infty} u_n = a$ hay $u_n \to a$ khi $n \to +\infty$.

#### c) Định lí về giới hạn hữu hạn của dãy số

Ta có định lí về giới hạn hữu hạn của một tổng, của một hiệu, của một tích, của một thương và của một căn thức như sau:

a) Nếu $\lim u_n = a, \lim v_n = b$ thì:
- $\lim (u_n + v_n) = a+b$;
- $\lim (u_n - v_n) = a-b$;
- $\lim (u_n \cdot v_n) = a \cdot b$;
- $\lim \frac{u_n}{v_n} = \frac{a}{b}$ ($v_n \neq 0, b \neq 0$).

b) Nếu $u_n \ge 0$ với mọi $n$ và $\lim u_n = a$ thì $a \ge 0$ và $\lim \sqrt{u_n} = \sqrt{a}$.

d) Tổng của cấp số nhân lùi vô hạn
Trong trường hợp tổng quát, ta có:

Cấp số nhân vô hạn $u_1, u_2, ..., u_n q^{n-1}, ...$ có công bội $q$ thỏa mãn $|q| < 1$ được gọi là cấp số nhân lùi vô hạn.

Tổng của cấp số nhân lùi vô hạn đã cho là $S_n = u_1 + u_1 q + u_1 q^2 + ... = \frac{u_1}{1-q}$.

e) Giới hạn vô cực

Ta có định nghĩa về dãy số có giới hạn vô cực như sau:

- Ta nói dãy số $(u_n)$ có giới hạn $+\infty$ khi $n \to +\infty$, nếu $u_n$ có thể lớn hơn một số dương bất kì, kể từ một số hạng nào đó trở đi.

Kí hiệu $\lim_{n \to +\infty} u_n = +\infty$ hay $\lim u_n = +\infty$ hay $u_n \to +\infty$ khi $n \to +\infty$.

- Ta nói dãy số $(u_n)$ có giới hạn $-\infty$ khi $n \to +\infty$ nếu $\lim_{n \to +\infty} (-u_n) = +\infty$.

Kí hiệu $\lim_{n \to +\infty} u_n = -\infty$ hay $\lim u_n = -\infty$ hay $u_n \to -\infty$ khi $n \to +\infty$.

f) Giới hạn hữu hạn của hàm số tại một điểm

Khái niệm giới hạn tại một điểm

Giả sử $(a; b)$ là một khoảng chứa điểm $x_0$ và hàm số $y = f(x)$ xác định trên khoảng $(a; b)$, có thể trừ điểm $x_0$. Ta nói hàm số $f(x)$ có giới hạn là số $L$ khi $x$ dần tới $x_0$ nếu với dãy số $(x_n)$ bất kì, $x_n \in (a; b), x_n \neq x_0$ và $x_n \to x_0$, ta có $f(x_n) \to L$, kí hiệu $\lim_{x \to x_0} f(x) = L$ hay $f(x) \to L$ khi $x \to x_0$.

Ta thừa nhận các định lý sau:

a) Nếu $\lim_{x \to x_0} f(x) = L$ và $\lim_{x \to x_0} g(x) = M$ ($L, M \in \mathbb{R}$) thì

- $\lim_{x \to x_0} [f(x) + g(x)] = L + M$

- $\lim_{x \to x_0} [f(x) - g(x)] = L - M$

- $\lim_{x \to x_0} [f(x).g(x)] = L.M$

- $\lim_{x \to x_0} \frac{f(x)}{g(x)} = \frac{L}{M}$ (nếu $M \neq 0$)

b) Nếu $f(x) \geq 0$ và $\lim_{x \to x_0} f(x) = L$ thì $L \geq 0$ và $\lim_{x \to x_0} \sqrt{f(x)} = \sqrt{L}$.

- Cho hàm số $y = f(x)$ xác định trên khoảng $(x_0; b)$. Ta nói số $L$ là giới hạn bên phải của $f(x)$ khi $x 	o x_0$ nếu với dãy số $(x_n)$ bất kì thoả mãn $x_0 < x_n < b$ và $x_n 	o x_0$, ta có $f(x_n) 	o L$, kí hiệu $\lim_{x 	o x_0^+} f(x) = L$.
- Cho hàm số $y = f(x)$ xác định trên khoảng $(a; x_0)$. Ta nói số $L$ là giới hạn bên trái của $f(x)$ khi $x 	o x_0$ nếu với dãy số $(x_n)$ bất kì thoả mãn $a < x_n < x_0$ và $x_n 	o x_0$, ta có $f(x_n) 	o L$, kí hiệu $\lim_{x 	o x_0^-} f(x) = L$.

h) Khái niệm giới hạn tại vô cực
- Cho hàm số $y = f(x)$ xác định trên khoảng $(a; +\infty)$. Ta nói hàm số $f(x)$ có giới hạn là số $L$ khi $x 	o +\infty$ nếu với dãy số $(x_n)$ bất kì, $x_n > a$ và $x_n 	o +\infty$, ta có $f(x_n) 	o L$, kí hiệu $\lim_{x 	o +\infty} f(x) = L$ hay $f(x) 	o L$ khi $x 	o +\infty$.
- Cho hàm số $y = f(x)$ xác định trên khoảng $(-\infty; b)$. Ta nói hàm số $f(x)$ có giới hạn là số $L$ khi $x 	o -\infty$ nếu với dãy số $(x_n)$ bất kì, $x_n < b$ và $x_n 	o -\infty$, ta có $f(x_n) 	o L$, kí hiệu $\lim_{x 	o -\infty} f(x) = L$ hay $f(x) 	o L$ khi $x 	o -\infty$.

i) Giới hạn vô cực của hàm số tại một điểm
Giả sử khoảng $(a;b)$ chứa $x_0$ và hàm số $y = f(x)$ xác định trên $(a;b) \setminus \{x_0\}$. Ta nói hàm số $f(x)$ có giới hạn $+\infty$ khi $x 	o x_0$ nếu với dãy số $(x_n)$ bất kì, $x_n \in (a;b) \setminus \{x_0\}, x_n 	o x_0$, ta có $f(x_n) 	o +\infty$, kí hiệu $\lim_{x 	o x_0} f(x) = +\infty$. Ta nói hàm số $f(x)$ có giới hạn $-\infty$ khi $x 	o x_0$, kí hiệu $\lim_{x 	o x_0} f(x) = -\infty$, nếu $\lim_{x 	o x_0} [-f(x)] = +\infty$.

## 2. HÀM SỐ LIÊN TỤC
a) Hàm số liên tục tại một điểm
Cho hàm số $y = f(x)$ xác định trên khoảng $(a;b)$ chứa điểm $x_0$. Hàm số $f(x)$ được gọi là liên tục tại điểm $x_0$ nếu $\lim_{x 	o x_0} f(x) = f(x_0)$.
Hàm số $f(x)$ không liên tục tại $x_0$ được gọi là gián đoạn tại điểm đó.

b) Hàm số liên tục trên một khoảng
- Hàm số $y = f(x)$ được gọi là liên tục trên khoảng $(a;b)$ nếu nó liên tục tại mọi điểm thuộc khoảng này.
- Hàm số $y = f(x)$ được gọi là liên tục trên đoạn $[a;b]$ nếu nó liên tục trên khoảng $(a;b)$ và $\lim_{x 	o a^+} f(x) = f(a)$, $\lim_{x 	o b^-} f(x) = f(b)$.