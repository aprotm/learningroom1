# BÁO CÁO KIỂM TOÁN SÂU: HIỂN THỊ LATEX, HÌNH MINH HỌA & ĐÁP ÁN KHO ĐỀ TOÁN HỌC (HSA)

- **Thời gian kiểm toán:** `2026-11-08T05:40:31.047Z`
- **Phạm vi quét:** `125` đề Tư duy Định lượng (`6215` câu hỏi) + `1132` câu Toán trong Studio (`BEMPK*`).

## 1. TỔNG QUAN SỐ LIỆU KIỂM TOÁN

| Phân Nhóm | Hạng Mục Kiểm Toán | Số Lượng Phát Hiện | Cơ Chế Xử Lý |
| :--- | :--- | :---: | :--- |
| **Nhóm A (Chờ Duyệt Nội Dung)** | Đề bài nhắc tới hình vẽ/đồ thị nhưng khuyết ảnh đính kèm | **41 câu** | Liệt kê chi tiết tại Mục 2.1 (Không tự ý vẽ bù/xóa câu) |
| **Nhóm A (Chờ Duyệt Nội Dung)** | Lệch giữa `correctAnswerId` (Key chấm) và Kết luận trong `explanation` | **0 câu** | Liệt kê đối chiếu tại Mục 2.2 (Không tự ý đổi Key) |
| **Nhóm A (Chờ Duyệt Nội Dung)** | Câu hỏi bị trống lời giải (`explanation: ""`) | **6 câu** | Liệt kê tại Mục 2.3 |
| **Nhóm A (Chờ Duyệt Nội Dung)** | Đề thi có số câu khác 50 câu chuẩn HSA | **17 đề** | Phân tích câu dư tại Mục 2.4 |
| **Nhóm B (Sửa Tự Động UI & JSON)** | Vị trí bị lẻ dấu `$` chưa đóng công thức trong 125 đề Toán | **0 vị trí** | Agent tự động cân bằng dấu `$` |
| **Nhóm B (Sửa Tự Động UI & JSON)** | Câu hỏi chứa lệnh LaTeX trần ngoài cặp `$...$` trong 125 đề Toán | **0 câu** | Agent tự động bọc `$...$` chuẩn KaTeX |
| **Nhóm B (Sửa Tự Động UI & JSON)** | Khai báo trùng ảnh (`imageUrl` + Markdown `![...]` trong `text`) | **0 câu** | Chuẩn hóa đồng nhất tránh lặp đôi hình |
| **Nhóm B (Sửa Tự Động UI & JSON)** | Phương án trắc nghiệm trong Studio chứa LaTeX trần (`\cos`, `\frac`...) | **0 phương án** | Chuẩn hóa trong `studio_questions.json` & `latexHelper.ts` |
| **Nhóm B (Sửa Tự Động UI & JSON)** | Câu hỏi Studio có `solution_images` nhưng giao diện Studio chưa hiển thị | **0 câu** | Nâng cấp `studioService.ts` & `studio/page.tsx` |
| **Nhóm B (Sửa Tự Động UI & JSON)** | File ảnh vật lý bị thiếu trên ổ đĩa `public/Images/` | **0 file** | Kiểm tra tồn tại 100% file ảnh vật lý |

---

## 2. CHI TIẾT NHÓM A: CÁC CÂU HỎI CẦN DUYỆT NỘI DUNG / ĐÁP ÁN

### 2.1. Danh sách 41 câu nhắc đến hình vẽ / đồ thị nhưng khuyết ảnh đề bài

| STT | File Đề | Câu Số | Mã Câu Hỏi | Cụm Từ Nhận Diện | Đáp Án | Có Ảnh Ở Lời Giải? | Nội Dung Đề Bài |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `dinh-luong-05.json` | Câu 13 | `dinh-luong-05-q13` | "bảng biến thiên như" | **A** | Không | Cho hàm số $f(x)$ xác định và liên tục trên $\mathbb{R} \setminus \{-1\}$ có bảng biến thiên như sau: Hỏi đồ thị hàm số $y = \frac{1}{f(x)}$ có tất cả bao nhiêu đường tiệm cận đứng và tiệm cận ngang? |
| 2 | `dinh-luong-13.json` | Câu 43 | `dinh-luong-13-q43` | "hình vẽ" | **5** | Có | Cho hàm số $y = f(x)$ có đạo hàm liên tục trên $\mathbb{R}$. Hàm số $y = f'(x)$ có đồ thị như hình vẽ. Gọi $S$ là tập hợp các giá trị nguyên $m \in [-5; 5]$ để hàm số $g(x) = f(x + m)$ nghịch biến trên khoảng $(1; 2)$. Tập hợp $S$ có bao nhiêu phần tử? |
| 3 | `dinh-luong-17.json` | Câu 31 | `dinh-luong-17-q31` | "hình vẽ" | **A** | Có | Cho hàm số bậc ba $y = f(x)$ có đồ thị như hình vẽ, biết $f(x)$ đạt cực tiểu tại điểm $x = 1$ và thỏa mãn $[f(x) + 1]$ và $[f(x) - 1]$ lần lượt chia hết cho $(x - 1)^2$ và $(x + 1)^2$. Gọi $S_1, S_2$ lần lượt là diện tích như trong hình vẽ. Tính $2S_2 + 8S_1$. |
| 4 | `dinh-luong-17.json` | Câu 42 | `dinh-luong-17-q42` | "hình vẽ" | **5** | Không | Cho hàm số $y = f(x)$ có đạo hàm liên tục trên $\mathbb{R}$. Hàm số $y = f'(x)$ có đồ thị như hình vẽ. Gọi $S$ là tập hợp các giá trị nguyên $m \in [-5; 5]$ để hàm số $g(x) = f(x + m)$ nghịch biến trên khoảng $(1; 2)$. Tập hợp $S$ có bao nhiêu phần tử? |
| 5 | `dinh-luong-19.json` | Câu 35 | `dinh-luong-19-q35` | "hình vẽ" | **8** | Có | Mái của một căn nhà nghiêng đều một góc $\alpha$ so với mặt đất được minh họa như hình vẽ. Biết rằng nếu đặt trong không gian $Oxyz$ thì mặt đất nằm tương ứng với mặt phẳng $(Oxy)$, đoạn $AB$ là một cạnh của mái nhà với $A\left(2;-4;3\right)$ và $B\left(-3;1;4\right)$. Góc $\alpha$ bằng bao nhiêu độ? (Kết quả làm tròn đến hàng đơn vị) |
| 6 | `dinh-luong-20.json` | Câu 38 | `dinh-luong-20-q38` | "hình vẽ" | **2** | Không | Cho một tấm nhôm hình vuông cạnh 12cm. Người ta cắt ở bốn góc của tấm nhôm đó bốn hình vuông bằng nhau, mỗi hình vuông có cạnh $x (cm)$, rồi gấp tấm nhôm lại như hình vẽ dưới đây để được cái hộp không nắp. Tìm x để được một cái hộp có thể tích lớn nhất. |
| 7 | `dinh-luong-21.json` | Câu 43 | `dinh-luong-21-q43` | "hình vẽ" | **700** | Có | Một người nhảy Bungee (một trò chơi mạo hiểm mà người chơi nhảy từ một nơi có địa thế cao xuống với dây đai an toàn buộc xung quanh người) từ một cây cầu và căng một sợi dây dài $100\text{m}$. Giả sử sau mỗi lần rơi xuống, người nhảy được kéo lên một quãng đường có độ cao bằng $75\%$ so với lần rơi trước đó và lại bị rơi xuống đúng bằng quãng đường vừa được kéo lên (Hình vẽ minh hoạ bên dưới). Tổng độ dài hành trình người đó từ lúc bắt đầu nhảy cho đến lúc dừng hẳn là bao nhiêu mét (kết quả làm tròn đến hàng đơn vị)? |
| 8 | `dinh-luong-23.json` | Câu 44 | `dinh-luong-23-q44` | "hình vẽ" | **700** | Có | Một người nhảy Bungee (một trò chơi mạo hiểm mà người chơi nhảy từ một nơi có địa thế cao xuống với dây đai an toàn buộc xung quanh người) từ một cây cầu và căng một sợi dây dài $100\text{ m}$. Giả sử sau mỗi lần rơi xuống, người nhảy được kéo lên một quãng đường có độ cao bằng $75\%$ so với lần rơi trước đó và lại bị rơi xuống đúng bằng quãng đường vừa được kéo lên (Hình vẽ minh hoạ bên dưới). Tổng độ dài hành trình người đó từ lúc bắt đầu nhảy cho đến lúc dừng hẳn là bao nhiêu mét (kết quả làm tròn đến hàng đơn vị)? |
| 9 | `dinh-luong-24.json` | Câu 36 | `dinh-luong-24-q36` | "bảng biến thiên như" | **2** | Có | Cho hàm số $f(x)=\frac{ax-6}{bx-c} (a, b, c \in \mathbb{R})$ có bảng biến thiên như sau: Từ bảng biến thiên của hàm số, ta thấy đồ thị có hai đường tiệm cận, trong đó tiệm cận đứng là đường thẳng $x=-2$ và tiệm cận ngang là đường thẳng $y=1$. |
| 10 | `dinh-luong-25.json` | Câu 1 | `dinh-luong-25-q1` | "bảng biến thiên như" | **B** | Có | Cho hàm số $y = f(x)$ có bảng biến thiên như sau: Hỏi hàm số đã cho đồng biến trên khoảng nào dưới đây? |
| 11 | `dinh-luong-27.json` | Câu 2 | `dinh-luong-27-q2` | "bảng biến thiên như" | **D** | Không | Cho hàm số $y = f(x)$ có bảng biến thiên như sau: $x$ \| $-\infty$ \| $-2$ \| $0$ \| $+\infty$ ---\|---\|---\|---\|--- $y'$ \| \| $+$ \| $0$ \| $-$ \| $0$ \| $+$ $y$ \| \| $+\infty$ \| $0$ \| $-4$ \| $+\infty$ Hàm số đã cho nghịch biến trên khoảng nào dưới đây? |
| 12 | `dinh-luong-27.json` | Câu 36 | `dinh-luong-27-q36` | "bảng biến thiên như" | **4** | Có | Cho hàm số $y = f(x)$ liên tục trên $\mathbb{R} \setminus \{1\}$ và có bảng biến thiên như sau: $\begin{array}{c\|lcc\|\|ccc} \\ \hline x & -\infty & & -2 & & 1 & & 2 & & +\infty \\ \\ \hline f'(x) & & - & 0 & + & \parallel & + & 0 & - & \\ \\ \hline f(x) & +\infty & & & & +\infty & & & 3 & & \\ & & \searrow & & earrow & & \parallel & & & & \searrow \\ & & & 2 & & & \parallel & -\infty & & & -\infty \\ \\ \hline \end{array}$ Đồ thị hàm số $y = \dfrac{1}{2f(x) - 5}$ có bao nhiêu đường tiệm cận đứng? |
| 13 | `dinh-luong-28.json` | Câu 1 | `dinh-luong-28-q1` | "hình vẽ" | **D** | Có | Cho hàm số $y = f(x)$ có bảng biến thiên như hình vẽ. Hàm số đã cho đồng biến trên khoảng nào dưới đây? |
| 14 | `dinh-luong-28.json` | Câu 33 | `dinh-luong-28-q33` | "hình vẽ" | **2** | Không | Cho một tấm nhôm hình vuông cạnh 12cm. Người ta cắt ở bốn góc của tấm nhôm đó bốn hình vuông bằng nhau, mỗi hình vuông có cạnh x (cm), rồi gấp tấm nhôm lại như hình vẽ dưới đây để được cái hộp không nắp. Tìm x để được một cái hộp có thể tích lớn nhất. |
| 15 | `dinh-luong-34.json` | Câu 38 | `dinh-luong-34-q38` | "hình vẽ" | **2** | Không | Cho một tấm nhôm hình vuông cạnh $12\text{cm}$. Người ta cắt ở bốn góc của tấm nhôm đó bốn hình vuông bằng nhau, mỗi hình vuông có cạnh $x\text{ (cm)}$, rồi gấp tấm nhôm lại như hình vẽ dưới đây để được cái hộp không nắp. Tìm $x$ để được một cái hộp có thể tích lớn nhất. |
| 16 | `dinh-luong-35.json` | Câu 43 | `dinh-luong-35-q43` | "hình vẽ" | **3** | Có | Cho hàm số $y = f(x)$ liên tục trên $\mathbb{R}$. Hàm số $y = f'(x)$ có bảng biến thiên như hình vẽ dưới. Số điểm cực trị của hàm số $g(x) = f(2x) - x$ bằng bao nhiêu? $$\begin{array}{c\|ccccc} x & -\infty & -1 & & 1 & +\infty \\ \hline f'(x) & & & 1 & & +\infty \\ & & \swarrow & & \searrow & \\ & -\infty & & & & -1 \end{array}$$ |
| 17 | `dinh-luong-38.json` | Câu 49 | `dinh-luong-38-q49` | "hình vẽ" | **A** | Không | Giả sử đáy bể là $ABCD$. Gọi $E$ là điểm (id: 409573) nằm ở đáy bể. Khoảng cách từ $E$ đến cạnh $AB$, $AD$ lần lượt là $30cm$ và $20cm$. Bác Linh ngăn bể làm 2 phần bởi thiết diện $MNPQ$ (như hình vẽ) là hình chữ nhật, $MN$ qua $E$, $MQ \parallel AA'$. Thể tích khối lăng trụ $AMN A'QP$ nhỏ nhất bằng bao nhiêu? |
| 18 | `dinh-luong-39.json` | Câu 31 | `dinh-luong-39-q31` | "hình vẽ" | **B** | Có | Cho một lưới ô vuông gồm $9$ ô vuông nhỏ, mỗi ô vuông nhỏ có kích thước $1 \times 1\ (m)$ như hình vẽ bên. Con kiến thứ nhất ở vị trí $A$ muốn di chuyển lên vị trí $B$, con kiến thứ hai ở vị trí $B$ muốn di chuyển xuống vị trí $A$. Biết rằng con kiến thứ nhất có thể di chuyển ngẫu nhiên về phía bên phải hoặc lên trên, con kiến thứ chỉ có thể di chuyển ngẫu nhiên về phía bên trái hoặc xuống dưới (theo cạnh của các hình vuông). Hai con kiến xuất phát cùng một thời điểm và có cùng vận tốc di chuyển là $1\ m$/phút. Xác suất để hai con kiến gặp nhau trên đường đi là |
| 19 | `dinh-luong-40.json` | Câu 9 | `dinh-luong-40-q9` | "bảng biến thiên như" | **B** | Không | Cho hàm số $y = f(x)$ có bảng biến thiên như sau: Đồ thị của hàm số $y = \|f(x)\|$ có bao nhiêu điểm cực trị? |
| 20 | `dinh-luong-40.json` | Câu 38 | `dinh-luong-40-q38` | "hình vẽ" | **-1** | Có | Một phần mềm 3D mô phỏng quá trình xây dựng một ngôi nhà đang thực hiện bước xây gạch thành bức tường như hình vẽ. Mặt trên của bức tường có phương trình $(P_1): x - y - z - 3 = 0$, mặt bên của bức tường có phương trình $(P_2): 2x + y + z = 0$, mặt trước của bức tường có phương trình $(P_3): ax + by + z + 2 = 0$. Giá trị của biểu thức $S = a + b$ bằng bao nhiêu để bức tường đảm bảo tính vuông vắn thẩm mỹ? |
| 21 | `dinh-luong-46.json` | Câu 1 | `dinh-luong-46-q1` | "hình vẽ" | **D** | Không | Cho hình lăng trụ tam giác (xem hình vẽ), chọn khẳng định sai. |
| 22 | `dinh-luong-46.json` | Câu 26 | `dinh-luong-46-q26` | "hình vẽ" | **B** | Không | Có bao nhiêu hình chữ nhật trong hình vẽ dưới đây? |
| 23 | `dinh-luong-48.json` | Câu 21 | `dinh-luong-48-q21` | "hình vẽ" | **A** | Không | Bạn An chơi trò chơi xếp các que diêm thành tháp theo quy tắc thể hiện như hình vẽ. Để xếp được tháp có 10 tầng thì bạn An cần đúng bao nhiêu que diêm? |
| 24 | `dinh-luong-54.json` | Câu 39 | `dinh-luong-54-q39` | "hình vẽ" | **2** | Không | Cho một tấm nhôm hình vuông cạnh 12cm. Người ta cắt ở bốn góc của tấm nhôm đó bốn hình vuông bằng nhau, mỗi hình vuông có cạnh $x\ (cm)$, rồi gấp tấm nhôm lại như hình vẽ dưới đây để được cái hộp không nắp. Tìm x để được một cái hộp có thể tích lớn nhất. |
| 25 | `dinh-luong-56.json` | Câu 17 | `dinh-luong-56-q17` | "hình vẽ" | **A** | Không | Bạn An chơi trò chơi xếp các que diêm thành tháp theo qui tắc thể hiện như hình vẽ. Để xếp được tháp có 10 tầng thì bạn An cần đúng bao nhiêu que diêm? |
| 26 | `dinh-luong-68.json` | Câu 32 | `dinh-luong-68-q32` | "hình vẽ" | **B** | Có | Cho một lưới ô vuông gồm 9 ô vuông nhỏ, mỗi ô vuông nhỏ có kích thước $1 \times 1 (m)$ như hình vẽ bên. Con kiến thứ nhất ở vị trí $A$ muốn di chuyển lên vị trí $B$, con kiến thứ hai ở vị trí $B$ muốn di chuyển xuống vị trí $A$. Biết rằng con kiến thứ nhất chỉ có thể di chuyển ngẫu nhiên về phía bên phải hoặc lên trên, con kiến thứ hai chỉ có thể di chuyển ngẫu nhiên về phía bên trái hoặc xuống dưới (theo cạnh của các hình vuông). Hai con kiến xuất phát cùng một thời điểm và có cùng vận tốc di chuyển là $1\text{ }m/phút$. Xác suất để hai con kiến gặp nhau trên đường đi là |
| 27 | `dinh-luong-69.json` | Câu 1 | `dinh-luong-69-q1` | "bảng biến thiên như" | **C** | Có | Cho hàm số $y = f(x)$ có bảng biến thiên như sau: $\begin{array}{c\|cccccc}x & -\infty & & -2 & & 0 & & 2 & & +\infty \\ \\ \hline f'(x) & & - & 0 & + & 0 & - & 0 & + & \\ \\ \hline f(x) & +\infty & \searrow & & earrow & 1 & \searrow & & earrow & +\infty \\ & & & -2 & & & & -2 & & \end{array}$ Hàm số đã cho nghịch biến trên trên khoảng nào dưới đây? |
| 28 | `dinh-luong-71.json` | Câu 41 | `dinh-luong-71-q41` | "hình vẽ" | **2** | Có | Cho một tấm nhôm hình vuông cạnh 12cm. Người ta cắt ở bốn góc của tấm nhôm đó bốn hình vuông bằng nhau, mỗi hình vuông có cạnh $x (cm)$, rồi gấp tấm nhôm lại như hình vẽ dưới đây để được cái hộp không nắp. Tìm $x$ để được một cái hộp có thể tích lớn nhất. |
| 29 | `dinh-luong-75.json` | Câu 22 | `dinh-luong-75-q22` | "hình vẽ" | **A** | Không | Bạn An chơi trò chơi xếp các que diêm thành tháp theo quy tắc thể hiện như hình vẽ. Để xếp được tháp có 10 tầng thì bạn An cần đúng bao nhiêu que diêm? |
| 30 | `dinh-luong-79.json` | Câu 27 | `dinh-luong-79-q27` | "hình vẽ" | **B** | Không | Có bao nhiêu hình chữ nhật trong hình vẽ dưới đây? |
| 31 | `dinh-luong-86.json` | Câu 5 | `dinh-luong-86-q5` | "hình vẽ" | **B** | Có | Tìm tọa độ của vecto $\vec{a}$ ở hình vẽ. |
| 32 | `dinh-luong-97.json` | Câu 28 | `dinh-luong-97-q28` | "hình vẽ" | **A** | Không | Cho một lưới ô vuông gồm $9$ ô vuông nhỏ, mỗi ô vuông nhỏ có kích thước $1 \times 1$ $(m)$ như hình vẽ bên. Con kiến thứ nhất ở vị trí $A$ muốn di chuyển lên vị trí $B$, con kiến thứ hai ở vị trí $B$ muốn di chuyển xuống vị trí $A$. Biết rằng con kiến thứ nhất chỉ có thể di chuyển ngẫu nhiên về phía bên phải hoặc lên trên, con kiến thứ hai chỉ có thể di chuyển ngẫu nhiên về phía bên trái hoặc xuống dưới (theo cạnh của các hình vuông). Hai con kiến xuất phát cùng một thời điểm và có cùng vận tốc di chuyển là $1 \text{ } m/$ phút. Xác suất để hai con kiến gặp nhau trên đường đi là |
| 33 | `dinh-luong-101.json` | Câu 39 | `dinh-luong-101-q39` | "hình vẽ" | **2** | Có | Cho một tấm nhôm hình vuông cạnh $12\text{cm}$. Người ta cắt ở bốn góc của tấm nhôm đó bốn hình vuông bằng nhau, mỗi hình vuông có cạnh $x (cm)$, rồi gấp tấm nhôm lại như hình vẽ dưới đây để được cái hộp không nắp. Tìm $x$ để được một cái hộp có thể tích lớn nhất. |
| 34 | `dinh-luong-102.json` | Câu 1 | `dinh-luong-102-q1` | "bảng biến thiên như" | **B** | Có | Cho hàm số $y = f(x)$ có bảng biến thiên như sau: Mệnh đề nào dưới đây sai? |
| 35 | `dinh-luong-103.json` | Câu 36 | `dinh-luong-103-q36` | "hình bên" | **10** | Không | Cho hàm số $y = f(x)$ liên tục trên đoạn $[-3; 6]$ và có đồ thị đường gấp khúc $ABCD$ như hình bên dưới. Biết $F(x)$ là nguyên hàm của $f(x)$ thoả mãn $F(4) = 6$. Giá trị của $F(-3) + 2F(1) - F(6)$ bằng bao nhiêu? |
| 36 | `dinh-luong-113.json` | Câu 1 | `dinh-luong-113-q1` | "hình vẽ" | **A** | Có | Cho hàm số $y = f(x)$ có bảng biến thiên như hình vẽ. Mệnh đề nào sau đây đúng? |
| 37 | `dinh-luong-114.json` | Câu 1 | `dinh-luong-114-q1` | "bảng biến thiên như" | **A** | Có | Cho hàm số $y = f(x)$ có bảng biến thiên như sau: x \| $-\infty$ \| $-2$ \| $1$ \| $+\infty$ ---\|---\|---\|---\|--- y' \| $+$ \| $0$ \| $-$ \| $0$ \| $+$ $y \| -\infty \|$arrow$\|$0$\|$\searrow$\|$-3$\|$ $earrow$ \| $+\infty$ Hàm số đã cho nghịch biến trên khoảng nào? |
| 38 | `dinh-luong-117.json` | Câu 1 | `dinh-luong-117-q1` | "bảng biến thiên như" | **D** | Có | Cho hàm số $f(x)$ có bảng biến thiên như sau: Hàm số đã cho đồng biến trên khoảng nào dưới đây? |
| 39 | `dinh-luong-120.json` | Câu 41 | `dinh-luong-120-q41` | "hình vẽ" | **2** | Có | Cho một tấm nhôm hình vuông cạnh $12\text{cm}$. Người ta cắt ở bốn góc của tấm nhôm đó bốn hình vuông bằng nhau, mỗi hình vuông có cạnh $x\text{ (cm)}$, rồi gấp tấm nhôm lại như hình vẽ dưới đây để được cái hộp không nắp. Tìm $x$ để được một cái hộp có thể tích lớn nhất. |
| 40 | `dinh-luong-121.json` | Câu 49 | `dinh-luong-121-q49` | "hình vẽ" | **C** | Không | Câu 49: Đường thẳng $y=k$ chia hình $(H)$ thành hai phần có diện tích $S_1; S_2$ như hình vẽ bên dưới. Nếu $k=4$ thì giá trị của $S_1 - S_2$ bằng |
| 41 | `dinh-luong-124.json` | Câu 5 | `dinh-luong-124-q5` | "hình vẽ" | **B** | Có | Cho $\vec{a}$ xác định như trong hình vẽ. Biểu diễn vecto $\vec{a}$ theo $\vec{i}$ và $\vec{j}$ ta được |

### 2.2. Danh sách 0 câu có Đáp án chấm (`correctAnswerId`) lệch với Kết luận Lời giải

| STT | File Đề | Câu Số | Mã Câu Hỏi | Key Đang Chấm | Kết Luận Lời Giải | Tóm Tắt Đề & Phương Án | Trích Đoạn Cuối Lời Giải |
| :---: | :--- | :---: | :--- | :---: | :---: | :--- | :--- |

### 2.3. Danh sách 6 câu bị trống lời giải (`explanation`)

| STT | File Đề | Câu Số | Mã Câu Hỏi | Key Hiện Tại | Nội Dung Đề Bài |
| :---: | :--- | :---: | :--- | :---: | :--- |
| 1 | `dinh-luong-08.json` | Câu 9 | `dinh-luong-08-q9` | `opt-9-a` | Trong không gian $Oxyz$, cho hai điểm $A(3; -2; 3)$ và $B(-1; 2; 5)$. Tìm tọa độ trung điểm $I$ của đoạn thẳng $AB$. |
| 2 | `dinh-luong-09.json` | Câu 49 | `dinh-luong-09-q49` | `opt-49-a` |  |
| 3 | `dinh-luong-11.json` | Câu 50 | `dinh-luong-11-q50` | `opt-50-a` |  |
| 4 | `dinh-luong-60.json` | Câu 8 | `dinh-luong-60-q8` | `opt-8-a` | Cho (H) là hình phẳng giới hạn bởi các đường $y = \sqrt{x}$ và $y = x^2$. Thể tích của khối tròn xoay tạo thành khi quay hình (H) quanh trục Ox bằng |
| 5 | `dinh-luong-69.json` | Câu 6 | `dinh-luong-69-q6` | `opt-6-a` | Phương trình $\log_3(3x + 6) = 4$ có nghiệm là: |
| 6 | `dinh-luong-102.json` | Câu 39 | `dinh-luong-102-q39` | `60` | Cho hình lập phương $ABCD.A'B'C'D'$ có cạnh bằng $a$. Góc giữa $(BA'C)$ và $(DA'C)$ bằng bao nhiêu độ? |

### 2.4. Danh sách 17 đề thi có số lượng câu khác 50

- **1. `dinh-luong-22.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #22):** Tổng số **48 câu**.
- **2. `dinh-luong-29.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #29):** Tổng số **46 câu**.
- **3. `dinh-luong-30.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #30):** Tổng số **46 câu**.
- **4. `dinh-luong-35.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #35):** Tổng số **49 câu**.
- **5. `dinh-luong-36.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #36):** Tổng số **46 câu**.
- **6. `dinh-luong-37.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #37):** Tổng số **48 câu**.
- **7. `dinh-luong-38.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #38):** Tổng số **49 câu**.
- **8. `dinh-luong-40.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #40):** Tổng số **49 câu**.
- **9. `dinh-luong-42.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #42):** Tổng số **47 câu**.
- **10. `dinh-luong-47.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #47):** Tổng số **49 câu**.
- **11. `dinh-luong-51.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #51):** Tổng số **49 câu**.
- **12. `dinh-luong-53.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #53):** Tổng số **48 câu**.
- **13. `dinh-luong-57.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #57):** Tổng số **46 câu**.
- **14. `dinh-luong-59.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #59):** Tổng số **48 câu**.
- **15. `dinh-luong-63.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #63):** Tổng số **49 câu**.
- **16. `dinh-luong-99.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #99):** Tổng số **49 câu**.
- **17. `dinh-luong-101.json` (Đề Luyện Thi Chuẩn HSA: Tư Duy Định Lượng #101):** Tổng số **49 câu**.

---

## 3. PHÂN TÍCH KỸ THUẬT NHÓM B & HƯỚNG XỬ LÝ TỰ ĐỘNG

### 3.1. Tại tầng Admin Studio (`/admin/studio` & `studioService.ts`)
1. **Ẩn 56 sơ đồ lời giải (`solution_images`):** Trong `src/ data/db/studio_questions.json`, có **0 câu Toán** chứa mảng ảnh lời giải trong trường `solution_images`. Tuy nhiên `studioService.ts` chưa parse trường này và `studio/page.tsx` chỉ mới render `q.images` (ảnh đề bài).
   - **Xử lý:** Bổ sung `solution_images: parseJsonSafe<string[]>(r.solution_images, [])` trong `studioService.ts` và render lưới ảnh lời giải kèm Lightbox trong `studio/page.tsx`.
2. **590 phương án chứa lệnh LaTeX trần:** Nhiều câu trong `studio_questions.json` (ví dụ `BEMPK0001`) lưu phương án dạng `"\\cos \\alpha < 0."`, thiếu dấu `$...$` bao quanh.
   - **Xử lý:** Chuẩn hóa tự động các phương án chứa lệnh LaTeX trần trong `studio_questions.json` và nâng cấp `latexHelper.ts` để tự động nhận diện.

### 3.2. Tại tầng Giao diện Phòng thi (`QuestionRenderer.tsx` & `MathText.tsx`)
1. **Đồng bộ `effectiveCorrectAnswerId`:** Tại dòng 285 của `QuestionRenderer.tsx`, biến `isCorrectOption` đang so sánh với `question.correctAnswerId` thay vì `effectiveCorrectAnswerId`, dẫn đến sai lệch màu xanh/đỏ khi sử dụng `reviewKey`.
2. **Chống lặp đôi ảnh lời giải (`effectiveKeyImageUrl`):** Kiểm tra `!isImageEmbeddedInText(effectiveExplanation, effectiveKeyImageUrl)` trước khi vẽ thẻ `<img>` độc lập ở cuối hộp lời giải.
3. **Hỗ trợ ảnh Markdown trong `MathText.tsx`:** Bổ sung parser cho cú pháp `![alt](url)` ngay trong `MathText.tsx` để mọi vị trí dùng `MathText` (Studio, thẻ câu hỏi, lời giải nhanh) đều hiển thị được hình ảnh.

### 3.3. Tại tầng Dữ liệu 125 Đề Toán (`src/data/exams/dinh-luong-*.json`)
1. **Cân bằng 0 vị trí lẻ dấu `$`:** Khắc phục triệt để lỗi đảo phân cực công thức (Delimiter Parity Inversion).
2. **Bọc `$...$` cho 0 câu có lệnh LaTeX trần:** Đảm bảo không còn ký hiệu `\frac`, `\sqrt`, `\overrightarrow`, `\widehat` hiển thị dạng mã nguồn thô.
3. **Khử trùng lặp khai báo ảnh trên 0 câu:** Chuẩn hóa các câu vừa nhúng `![...](/Images/...)` trong `text` vừa khai báo `imageUrl` trùng lặp.
