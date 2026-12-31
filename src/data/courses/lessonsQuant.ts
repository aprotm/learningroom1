import type { CourseLesson } from "./curriculumTypes";

export const QUANT_LESSONS: CourseLesson[] = [
  {
    slug: "quy-hoach-tuyen-tinh",
    code: "ĐL-01 · ĐỊNH LƯỢNG",
    subject: "quant",
    subjectLabel: "Tư duy Định lượng",
    title: "Quy hoạch tuyến tính & Hệ BPT bậc nhất hai ẩn",
    shortTitle: "Quy hoạch tuyến tính & Hệ BPT",
    subtitle:
      "Xác định miền nghiệm đa giác, tìm giá trị lớn nhất–nhỏ nhất bằng Định lí cực biên, đường mức tịnh tiến và mô hình hóa bài toán thực tế.",
    readTime: "9 phút đọc",
    level: "Cơ bản đến Vận dụng",
    sourceBadges: ["EMP CĐ 1–2", "Toán thực tế Đỗ Văn Đức"],
    sourcesUsed: [
      "EMP Định lượng CĐ 1–2 (Bất phương trình & Hàm số bậc hai)",
      "Toán thực tế 12 — Thầy Đỗ Văn Đức",
    ],
    pdfPath: "/pdfs/courses/quy-hoach-tuyen-tinh.pdf",
    summaryBullets: [
      "Đường thẳng $ax + by = c$ chia mặt phẳng $Oxy$ thành hai nửa mặt phẳng; nếu $c \\neq 0$, thử nhanh gốc $O(0;0)$ để xác định miền cần giữ.",
      "Định lí cực biên: trên miền đa giác lồi đóng $M$, hàm bậc nhất $F(x;y) = ax + by$ luôn đạt giá trị lớn nhất và nhỏ nhất tại một trong các đỉnh của $M$.",
      "Với bài toán thực tế tối ưu bậc hai (diện tích, doanh thu), đưa về parabol $y = ax^2 + bx + c$ có đỉnh tại $x_I = -\\dfrac{b}{2a}$.",
      "Trong phòng thi HSA, ưu tiên lập hệ ràng buộc → giải giao điểm bằng máy tính → kiểm chứng lại toàn bộ điều kiện rồi mới thay vào $F(x;y)$.",
    ],
    coreNotes:
      "Chỉ áp dụng trực tiếp Định lí cực biên khi miền $M$ là đa giác đóng (bị chặn). Nếu $M$ không bị chặn (chỉ mở về một phía), cần kiểm tra đường mức tịnh tiến theo vectơ pháp tuyến $\\overrightarrow{n} = (a;b)$ để tránh kết luận nhầm.",
    coreFormula:
      "F(x;y) = ax + by \\implies \\max_M F,\\ \\min_M F \\text{ đạt tại đỉnh đa giác } M",
    simulatorKey: "linear-programming",
    simulatorTitle: "Đồ thị miền nghiệm $OAIC$ và đường mức $5x + 4y = C$",
    simulatorCaption:
      "Tịnh tiến đường mức $5x + 4y = C$ trên mặt phẳng $Oxy$ để quan sát vì sao $\\max F$ đạt tại đỉnh $I(1;3)$ ($F = 17$).",
    workflowTitle: "Quy trình 3 bước giải nhanh trong phòng thi",
    workflowSteps: [
      {
        number: "01",
        title: "Khoanh vùng miền nghiệm $M$",
        detail:
          "Vẽ các đường biên từ hệ bất phương trình, gạch bỏ nửa mặt phẳng sai bằng phép thử $O(0;0)$ (hoặc điểm $(1;0)$ nếu biên qua $O$).",
        formula: "ax + by \\le c",
      },
      {
        number: "02",
        title: "Tìm tọa độ đỉnh cực biên",
        detail:
          "Giải hệ hai đường thẳng cắt nhau tại từng góc đa giác. Loại ngay các giao điểm nằm ngoài điều kiện $x \\ge 0, y \\ge 0$.",
        formula: "\\begin{cases} a_1x + b_1y = c_1 \\\\ a_2x + b_2y = c_2 \\end{cases}",
      },
      {
        number: "03",
        title: "Thay đỉnh vào $F(x;y)$",
        detail:
          "Tính giá trị $F$ tại tất cả các đỉnh hợp lệ rồi so sánh để chốt $\\max$ hoặc $\\min$. Tuyệt đối không ước lượng bằng mắt.",
        formula: "F_{\\max} = \\max\\{F(A_i)\\}",
      },
    ],
    examples: [
      {
        id: "lp-ex-1",
        label: "Ví dụ 1 · Điền đáp án (Nhận biết)",
        sourceNote: "EMP Chuyên đề 1 — Ví dụ 1",
        prompt:
          "Biểu diễn tập nghiệm của hệ $\\begin{cases} 3x + y \\le 6 \\\\ x + y \\le 4 \\\\ x \\ge 0,\\ y \\ge 0 \\end{cases}$ ta được một miền đa giác. Tính diện tích đa giác đó.",
        methodTag: "Bù trừ hai tam giác vuông",
        steps: [
          {
            title: "Xác định tọa độ 4 đỉnh của miền tứ giác $OAIC$",
            content:
              "Bốn đỉnh gồm $O(0;0)$, $A(2;0)$ (giao với $Ox$), $C(0;4)$ (giao với $Oy$) và giao điểm $I$ giải từ hệ:\n\n$$\\begin{cases} 3x + y = 6 \\\\ x + y = 4 \\end{cases} \\iff \\begin{cases} 2x = 2 \\\\ y = 4 - x \\end{cases} \\iff \\begin{cases} x = 1 \\\\ y = 3 \\end{cases}$$",
          },
          {
            title: "Kéo dài $AI$ cắt $Oy$ tại $E(0;6)$ để bù trừ",
            content:
              "$$S_{OAIC} = S_{\\triangle AOE} - S_{\\triangle CIE} = \\dfrac{1}{2}\\cdot 2\\cdot 6 - \\dfrac{1}{2}\\cdot 1\\cdot (6 - 4) = 6 - 1 = 5$$",
          },
        ],
        answer: "5",
        keyTakeaway: "Với tứ giác có 2 cạnh nằm trên trục tọa độ, kéo dài cạnh xiên cắt trục giúp tính diện tích bằng hiệu 2 tam giác vuông trong 10 giây.",
      },
      {
        id: "lp-ex-2",
        label: "Ví dụ 2 · Trắc nghiệm (Thông hiểu)",
        sourceNote: "EMP Chuyên đề 1 — Ví dụ 2",
        prompt:
          "Trên miền nghiệm của hệ $\\begin{cases} 2x + 3y - 6 \\le 0 \\\\ x \\ge 0 \\\\ 2x - 3y - 1 \\le 0 \\end{cases}$, tìm giá trị lớn nhất $a$ và nhỏ nhất $b$ của $L = y - x$.",
        methodTag: "Định lí cực biên trên tam giác",
        steps: [
          {
            title: "Tìm tọa độ ba đỉnh của tam giác $ABC$",
            content:
              "Thay $x = 0$ vào hai đường biên được $B(0;2)$ và $C\\left(0;-\\dfrac{1}{3}\\right)$. Giải hệ hai đường chéo được $A\\left(\\dfrac{7}{4};\\dfrac{5}{6}\\right)$.",
          },
          {
            title: "Tính giá trị $L = y - x$ tại ba đỉnh",
            content:
              "$$L(A) = \\dfrac{5}{6} - \\dfrac{7}{4} = -\\dfrac{11}{12}, \\quad L(B) = 2 - 0 = 2, \\quad L(C) = -\\dfrac{1}{3} - 0 = -\\dfrac{4}{12}$$",
          },
        ],
        answer: "$a = 2;\\ b = -\\dfrac{11}{12}$",
        keyTakeaway: "Quy đồng cùng mẫu số trước khi so sánh để tránh nhầm dấu giữa $-\\frac{11}{12}$ và $-\\frac{1}{3}$.",
      },
      {
        id: "lp-ex-3",
        label: "Ví dụ 3 · Thực tế (Vận dụng)",
        sourceNote: "Mô hình hóa theo EMP Chuyên đề 1",
        prompt:
          "Một xưởng sản xuất hai mẫu bàn $A, B$. Mỗi bàn $A$ cần $2$ giờ gỗ, $1$ giờ sơn, lãi $3$ triệu đồng; mỗi bàn $B$ cần $1$ giờ gỗ, $2$ giờ sơn, lãi $4$ triệu đồng. Biết mỗi ngày tối đa có $8$ giờ gỗ và $7$ giờ sơn. Tìm lợi nhuận lớn nhất (triệu đồng).",
        methodTag: "Lập hệ ràng buộc thực tế",
        steps: [
          {
            title: "Gọi biến và lập hệ bất phương trình",
            content:
              "Gọi $x, y$ là số bàn mẫu $A, B$ ($x \\ge 0, y \\ge 0$). Ta có hệ:\n\n$$\\begin{cases} 2x + y \\le 8 \\\\ x + 2y \\le 7 \\\\ x \\ge 0,\\ y \\ge 0 \\end{cases}, \\qquad F(x;y) = 3x + 4y \\to \\max$$",
          },
          {
            title: "Tìm các đỉnh cực biên và tính $F$",
            content:
              "Các đỉnh gồm $O(0;0)$, $P(4;0)$, $Q(0;3{,}5)$ và giao điểm $I$ từ hệ $2x+y=8, x+2y=7 \\Rightarrow I(3;2)$. Tính lần lượt:\n\n$$F(O)=0, \\quad F(P)=12, \\quad F(Q)=14, \\quad F(I)=3\\cdot 3 + 4\\cdot 2 = 17$$",
          },
        ],
        answer: "$17$ triệu đồng",
        keyTakeaway: "Lợi nhuận đạt tối đa tại đỉnh nguyên $I(3;2)$ (sản xuất 3 bàn A và 2 bàn B).",
      },
    ],
    traps: [
      {
        title: "Bẫy lấy giao điểm ngoài miền nghiệm",
        warning:
          "Giải mọi cặp đường thẳng rồi thay vào $F$ mà quên kiểm tra giao điểm có thỏa mãn các bất phương trình còn lại hay không.",
        fix: "Luôn thử lại tọa độ mỗi giao điểm vào tất cả điều kiện còn lại trước khi đưa vào bảng so sánh.",
      },
      {
        title: "Bẫy làm tròn nghiệm nguyên thực tế",
        warning:
          "Khi $x, y$ là số sản phẩm nguyên, làm tròn lên tọa độ đỉnh có thể làm vi phạm điều kiện ràng buộc.",
        fix: "Kiểm tra các cặp nguyên lân cận nằm bên trong miền nghiệm rồi chọn giá trị tối ưu.",
      },
    ],
    quickChecks: [
      {
        id: "qc-lp-1",
        levelTag: "Nhận biết",
        prompt:
          "Miền không tô màu (không kể đường thẳng $m, n$) trong hình là miền nghiệm của hệ bất phương trình nào sau đây?",
        imageUrl: "/Images/qc_lp_q1_graph.svg",
        hint: "Thay tọa độ điểm $O(0;0)$ (nằm trong miền tô vàng) hoặc $(1;1)$ (nằm trong miền không tô màu) vào từng hệ.",
        type: "mcq",
        options: [
          { key: "A", text: "$\\begin{cases} x + y < 1 \\\\ x - 2y < 0 \\end{cases}$" },
          { key: "B", text: "$\\begin{cases} x + y > 1 \\\\ x - 2y < 0 \\end{cases}$" },
          { key: "C", text: "$\\begin{cases} x + y < 1 \\\\ x - 2y > 0 \\end{cases}$" },
          { key: "D", text: "$\\begin{cases} x + y > 1 \\\\ x - 2y \\le 0 \\end{cases}$" },
        ],
        correctAnswer: "B",
        explanation:
          "Điểm $(1;1)$ thuộc miền không tô màu: $1 + 1 = 2 > 1$ và $1 - 2(1) = -1 < 0$; đồng thời đề bài ghi không kể hai đường thẳng $m, n$ nên loại dấu $\\le$ ở D.",
      },
      {
        id: "qc-lp-2",
        levelTag: "Thông hiểu",
        prompt:
          "Trên miền tứ giác $OAIC$ với $O(0;0)$, $A(2;0)$, $I(1;3)$, $C(0;4)$, giá trị lớn nhất của $F(x;y) = 5x + 4y$ bằng bao nhiêu?",
        hint: "Tính $F$ tại cả 4 đỉnh $O, A, I, C$ rồi chọn số lớn nhất.",
        type: "numeric",
        correctAnswer: "17",
        explanation: "$F(O)=0$, $F(A)=10$, $F(C)=16$, $F(I)=5\\cdot 1 + 4\\cdot 3 = 17$. Giá trị lớn nhất là $17$.",
      },
      {
        id: "qc-lp-3",
        levelTag: "Vận dụng cao",
        prompt:
          "Biểu thức $F(x;y) = -2x + 3y$ trên tam giác có đỉnh $O(0;0), A(3;0), B(1;2)$ đạt giá trị nhỏ nhất bằng bao nhiêu?",
        hint: "Chú ý dấu âm của hệ số $x$ khi thay đỉnh $A(3;0)$.",
        type: "numeric",
        correctAnswer: "-6",
        explanation: "$F(O)=0$, $F(A)=-6$, $F(B)=-2+6=4$. Giá trị nhỏ nhất là $-6$ tại $A(3;0)$.",
      },
      {
        id: "qc-lp-4",
        levelTag: "Vận dụng",
        prompt:
          "Tìm hệ bất phương trình $\\begin{cases} ax + by > 0 \\\\ 2ax - y < -3b \\end{cases}$ biết đường thẳng $d: ax + by = 0$ đi qua điểm $(-4; 2)$ và miền nghiệm chứa điểm $A(1; 2)$.",
        hint: "Từ $d$ đi qua $(-4;2)$ suy ra $-4a + 2b = 0 \\iff b = 2a$, rồi thử điểm $A(1;2)$ để xác định dấu của $a$.",
        type: "mcq",
        options: [
          { key: "A", text: "$\\begin{cases} x - 2y > 0 \\\\ 2x - 5y < 3 \\end{cases}$" },
          { key: "B", text: "$\\begin{cases} x + 2y > 0 \\\\ 2x - 5y < -6 \\end{cases}$" },
          { key: "C", text: "$\\begin{cases} -x + 2y > 0 \\\\ -2x + 5y < 3 \\end{cases}$" },
          { key: "D", text: "$\\begin{cases} x + 2y > 0 \\\\ -2x + 5y < 3 \\end{cases}$" },
        ],
        correctAnswer: "B",
        explanation:
          "Từ $-4a + 2b = 0$ suy ra $b = 2a$. Thay $A(1;2)$ vào $ax + 2ay > 0 \\Rightarrow 5a > 0 \\Rightarrow a > 0$. Chọn $a = 1, b = 2$ được $\\begin{cases} x + 2y > 0 \\\\ 2x - y < -6 \\end{cases}$ (tương ứng đáp án B).",
      },
    ],
  },
  {
    slug: "luong-giac-day-so-gioi-han",
    code: "ĐL-02 · ĐỊNH LƯỢNG",
    subject: "quant",
    subjectLabel: "Tư duy Định lượng",
    title: "Lượng giác, Dãy số & Giới hạn",
    shortTitle: "Lượng giác, Dãy số & Giới hạn",
    subtitle:
      "Hệ thống phương trình lượng giác cơ bản, cấp số cộng–cấp số nhân lùi vô hạn và khử dạng vô định $\\dfrac{0}{0}$ trong giới hạn.",
    readTime: "8 phút đọc",
    level: "Thông hiểu đến Vận dụng",
    sourceBadges: ["EMP CĐ 5–7", "Sổ tay Định lượng"],
    sourcesUsed: ["EMP Định lượng CĐ 5–7", "Sổ tay Định lượng HSA (Chuyên đề 2)"],
    pdfPath: "/pdfs/courses/luong-giac-day-so-gioi-han.pdf",
    summaryBullets: [
      "Lượng giác: phương trình $\\sin u = \\sin \\alpha$ cho hai họ nghiệm $u = \\alpha + k2\\pi$ và $u = \\pi - \\alpha + k2\\pi$; phương trình $\\cos u = \\cos \\alpha$ cho $u = \\pm\\alpha + k2\\pi$.",
      "Cấp số cộng $(u_n)$ có $u_n = u_1 + (n-1)d$ và $S_n = \\dfrac{n[2u_1 + (n-1)d]}{2}$; khi biết $S_n$, đưa về phương trình bậc hai theo $n$.",
      "Cấp số nhân lùi vô hạn ($|q| < 1$) hội tụ về tổng $S_\\infty = \\dfrac{u_1}{1-q}$; với $q = 1$ thì $S_n = n\\cdot u_1$.",
      "Giới hạn dạng vô định $\\dfrac{0}{0}$: phân tích nhân tử $(x - x_0)$ hoặc nhân lượng liên hợp để triệt tiêu nhân tử gây bằng $0$ ở mẫu.",
    ],
    coreNotes:
      "Khi đếm số nghiệm phương trình lượng giác trên đoạn $[a;b]$, luôn đặt điều kiện $a \\le x(k) \\le b$ để chặn giá trị nguyên $k \\in \\mathbb{Z}$ thay vì nhẩm bằng tay.",
    coreFormula:
      "S_n = \\dfrac{n\\left[2u_1 + (n-1)d\\right]}{2}, \\qquad S_\\infty = \\dfrac{u_1}{1-q}\\ (|q| < 1)",
    simulatorKey: "sequence-convergence",
    simulatorTitle: "Đồ thị hội tụ cấp số nhân lùi vô hạn $S_n \\to S_\\infty$",
    simulatorCaption:
      "Điều chỉnh công bội $q$ ($|q| < 1$) để quan sát tổng riêng $S_1 \\dots S_8$ tiệm cận đường giới hạn $S_\\infty = \\dfrac{u_1}{1-q}$.",
    workflowTitle: "Quy trình 3 bước xử lý bài toán dãy số & lượng giác",
    workflowSteps: [
      {
        number: "01",
        title: "Quy giả thiết về ẩn gốc",
        detail:
          "Đưa toàn bộ số hạng cấp số về $u_1, d$ (hoặc $q$). Với lượng giác, đưa về $\\sin u = a$ hoặc $\\cos u = a$.",
        formula: "u_k = u_1 + (k-1)d",
      },
      {
        number: "02",
        title: "Giải hệ hoặc chặn khoảng $k$",
        detail:
          "Giải hệ 2 ẩn, phương trình bậc hai theo $n$, hoặc chặn bất đẳng thức $a \\le x(k) \\le b$ tìm $k \\in \\mathbb{Z}$.",
        formula: "\\dfrac{d}{2}n^2 + \\left(u_1 - \\dfrac{d}{2}\\right)n - S_n = 0",
      },
      {
        number: "03",
        title: "Đối chiếu điều kiện biên",
        detail:
          "Kiểm tra $n \\in \\mathbb{N}^*$, xét riêng $q = 1$, điều kiện $|q| < 1$ và loại nghiệm trùng giữa hai họ nghiệm.",
        formula: "n \\in \\mathbb{N}^*,\\ |q| < 1",
      },
    ],
    comparisonTable: {
      title: "Bảng đối chiếu Cấp số cộng & Cấp số nhân",
      headers: ["Đại lượng", "Cấp số cộng (công sai d)", "Cấp số nhân (công bội q)"],
      rows: [
        ["Số hạng tổng quát", "$u_n = u_1 + (n-1)d$", "$u_n = u_1 \\cdot q^{n-1}$"],
        ["Tính chất 3 số liên tiếp", "$u_{k-1} + u_{k+1} = 2u_k$", "$u_{k-1} \\cdot u_{k+1} = u_k^2$"],
        ["Tổng $n$ số hạng đầu", "$\\dfrac{n(u_1 + u_n)}{2}$", "$u_1\\dfrac{1-q^n}{1-q}$ ($q \\neq 1$)"],
        ["Tổng lùi vô hạn", "Không có", "$\\dfrac{u_1}{1-q}$ ($|q| < 1$)"],
      ],
    },
    examples: [
      {
        id: "seq-ex-1",
        label: "Ví dụ 1 · Tìm $n$ từ tổng CSC",
        sourceNote: "Sổ tay Định lượng HSA — Chuyên đề 2",
        prompt:
          "Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và công sai $d = 4$. Biết tổng $n$ số hạng đầu $S_n = 253$. Tìm $n$.",
        methodTag: "Đưa về phương trình bậc hai",
        steps: [
          {
            title: "Thay $u_1, d$ vào công thức tổng $S_n$",
            content: "$$S_n = \\dfrac{n[2(3) + 4(n-1)]}{2} = \\dfrac{n(4n + 2)}{2} = n(2n + 1)$$",
          },
          {
            title: "Giải phương trình bậc hai và chọn $n \\in \\mathbb{N}^*$",
            content: "$$2n^2 + n - 253 = 0 \\iff n = 11 \\text{ hoặc } n = -\\dfrac{23}{2} \\text{ (loại)}$$",
          },
        ],
        answer: "11",
        keyTakeaway: "Luôn kiểm tra điều kiện nguyên dương $n \\in \\mathbb{N}^*$ trước khi chốt kết quả.",
      },
      {
        id: "seq-ex-2",
        label: "Ví dụ 2 · CSN lùi vô hạn & Giới hạn",
        sourceNote: "EMP Chuyên đề 6–7",
        prompt:
          "Tính giới hạn $L = \\lim_{x \\to 2} \\dfrac{x^2 - 4}{x - 2}$ và tổng CSN lùi vô hạn có $u_1 = 6$, $q = \\dfrac{1}{3}$.",
        methodTag: "Khử dạng $\\dfrac{0}{0}$ & $|q| < 1$",
        steps: [
          {
            title: "Khử nhân tử $(x - 2)$ trong giới hạn",
            content: "$$L = \\lim_{x \\to 2} \\dfrac{(x-2)(x+2)}{x-2} = \\lim_{x \\to 2} (x+2) = 4$$",
          },
          {
            title: "Tính tổng CSN lùi vô hạn vì $|q| = \\dfrac{1}{3} < 1$",
            content: "$$S_\\infty = \\dfrac{u_1}{1 - q} = \\dfrac{6}{1 - \\dfrac{1}{3}} = 9$$",
          },
        ],
        answer: "$L = 4;\\ S_\\infty = 9$",
        keyTakeaway: "Với dạng $\\dfrac{0}{0}$ đa thức, phân tích nhân tử luôn nhanh và chính xác hơn thay số xấp xỉ.",
      },
      {
        id: "trig-ex-3",
        label: "Ví dụ 3 · Đếm nghiệm lượng giác",
        sourceNote: "EMP Chuyên đề 5",
        prompt:
          "Tìm số nghiệm của phương trình $\\sin 2x = \\dfrac{1}{2}$ trên đoạn $[0;\\ 2\\pi]$.",
        methodTag: "Chặn bất đẳng thức tìm $k \\in \\mathbb{Z}$",
        steps: [
          {
            title: "Viết hai họ nghiệm cơ bản",
            content: "$$2x = \\dfrac{\\pi}{6} + k2\\pi \\text{ hoặc } 2x = \\dfrac{5\\pi}{6} + k2\\pi \\iff x = \\dfrac{\\pi}{12} + k\\pi \\text{ hoặc } x = \\dfrac{5\\pi}{12} + k\\pi$$",
          },
          {
            title: "Chặn $k \\in \\mathbb{Z}$ với $0 \\le x \\le 2\\pi$",
            content: "Cả hai họ đều cho $k \\in \\{0;\\ 1\\}$, sinh ra 4 nghiệm phân biệt: $\\dfrac{\\pi}{12},\\ \\dfrac{5\\pi}{12},\\ \\dfrac{13\\pi}{12},\\ \\dfrac{17\\pi}{12}$.",
          },
        ],
        answer: "4",
        keyTakeaway: "Nhớ chia đôi chu kì từ $k2\\pi$ thành $k\\pi$ khi giải $\\sin 2x = a$.",
      },
    ],
    traps: [
      {
        title: "Bẫy quên chia đôi chu kì khi giải $\\sin 2x = a$",
        warning:
          "Viết thẳng $x = \\dfrac{\\pi}{12} + k2\\pi$ sẽ làm mất một nửa số nghiệm trên đoạn $[0;2\\pi]$.",
        fix: "Luôn chia cả vế phải lẫn $+k2\\pi$ cho hệ số $2$ của $x$.",
      },
      {
        title: "Bẫy chia cho $1 - q$ khi $q = 1$",
        warning:
          "Công thức $S_n = u_1\\dfrac{1-q^n}{1-q}$ mất nghĩa khi mẫu bằng $0$ ($q = 1$).",
        fix: "Khi $q = 1$, tổng luôn bằng $S_n = n \\cdot u_1$.",
      },
    ],
    quickChecks: [
      {
        id: "qc-seq-1",
        levelTag: "Vận dụng",
        prompt:
          "Cho một cấp số cộng $(u_n)$ có $u_1 = 1$ và tổng $100$ số hạng đầu bằng $24850$. Tính $S = \\dfrac{1}{u_1u_2} + \\dfrac{1}{u_2u_3} + \\dots + \\dfrac{1}{u_{49}u_{50}}$.",
        hint: "Tìm công sai $d$ từ $S_{100} = 24850$, rồi tách $\\dfrac{1}{u_k u_{k+1}} = \\dfrac{1}{d}\\left(\\dfrac{1}{u_k} - \\dfrac{1}{u_{k+1}}\\right)$ để khử liên tiếp.",
        type: "mcq",
        options: [
          { key: "A", text: "$S = 123$" },
          { key: "B", text: "$S = \\dfrac{4}{23}$" },
          { key: "C", text: "$S = \\dfrac{9}{246}$" },
          { key: "D", text: "$S = \\dfrac{49}{246}$" },
        ],
        correctAnswer: "D",
        explanation:
          "$S_{100} = 50(2 + 99d) = 24850 \\Rightarrow d = 5$, suy ra $u_{50} = 1 + 49\\cdot 5 = 246$. Do đó $S = \\dfrac{1}{5}\\left(1 - \\dfrac{1}{246}\\right) = \\dfrac{49}{246}$.",
      },
      {
        id: "qc-seq-2",
        levelTag: "Thông hiểu",
        prompt: "Cho cấp số cộng có $u_1 = 2$, $d = 5$. Giá trị của $u_6$ bằng bao nhiêu?",
        hint: "Áp dụng $u_n = u_1 + (n-1)d$ với $n = 6$.",
        type: "numeric",
        correctAnswer: "27",
        explanation: "$u_6 = u_1 + 5d = 2 + 5\\cdot 5 = 27$.",
      },
      {
        id: "qc-seq-3",
        levelTag: "Vận dụng cao",
        prompt: "Tính giới hạn $\\lim_{x \\to 3} \\dfrac{x^2 - 9}{x - 3}$.",
        hint: "Rút gọn tử thức theo hằng đẳng thức $x^2 - 9 = (x-3)(x+3)$.",
        type: "numeric",
        correctAnswer: "6",
        explanation: "Rút gọn còn $x + 3$, thay $x = 3$ được $6$.",
      },
      {
        id: "qc-seq-4",
        levelTag: "Vận dụng",
        prompt: "Phương trình $\\cos 2x = 0$ có bao nhiêu nghiệm trên đoạn $[0;\\ \\pi]$?",
        hint: "$2x = \\dfrac{\\pi}{2} + k\\pi \\iff x = \\dfrac{\\pi}{4} + \\dfrac{k\\pi}{2}$.",
        type: "numeric",
        correctAnswer: "2",
        explanation: "Trên $[0;\\pi]$ có đúng 2 nghiệm là $x = \\dfrac{\\pi}{4}$ ($k=0$) và $x = \\dfrac{3\\pi}{4}$ ($k=1$).",
      },
    ],
  },
  {
    slug: "so-do-v-ham-hop",
    code: "ĐL-03 · ĐỊNH LƯỢNG MŨI NHỌN",
    subject: "quant",
    subjectLabel: "Tư duy Định lượng",
    title: "Khảo sát hàm số, Sơ đồ V & Hàm hợp",
    shortTitle: "Sơ đồ V & Cực trị hàm hợp",
    subtitle:
      "Quy trình 4 bước đếm chính xác cực trị hàm hợp $f(u(x))$ và mở rộng cho hàm trị tuyệt đối $|f(u(x))|$ thẳng từ đồ thị hoặc bảng biến thiên.",
    readTime: "9 phút đọc",
    level: "Vận dụng đến Vận dụng cao",
    sourceBadges: ["Golden Sample L1–L5", "EMP CĐ 11, 13–18", "TDM Hàm số"],
    sourcesUsed: [
      "Golden Sample L2–L4 (l2–l4 composite extrema)",
      "EMP Định lượng CĐ 11, 13–18",
      "E:\\HSAcourse\\hamso (Các mô hình đơn điệu, cực trị 1–6)",
    ],
    pdfPath: "/pdfs/courses/so-do-v-ham-hop.pdf",
    summaryBullets: [
      "Đạo hàm $g'(x) = u'(x)\\cdot f'(u(x))$ chỉ đổi dấu ở hai nguồn: $u'(x) = 0$ (cực trị riêng của $u$) hoặc $u(x) = t_i$ cắt xuyên qua mốc cực trị $t_i$ của $f$.",
      "Mốc $t_i$ luôn đọc theo **hoành độ** cực trị của $f(x)$ (giá trị biến đầu vào), tuyệt đối không nhầm sang tung độ.",
      "Điểm tiếp xúc (chạm đỉnh) luôn gạch ở Bước 3 vì nó đã nằm trong nhóm nghiệm $u'(x) = 0$ ở Bước 4.",
      "Mở rộng hàm $|f(u(x))|$: số điểm cực trị bằng số cực trị của $f(u(x))$ cộng thêm số giao điểm **cắt xuyên** của $u(x)$ với các nghiệm đơn của $f(t) = 0$.",
    ],
    coreNotes:
      "Nếu đề cho đồ thị hàm đã biến đổi như $f(ax+b)$ hoặc $f(|x|)$, cần đổi biến ngược để khôi phục lại các mốc cực trị thật $t_i$ của hàm gốc $f$ trước khi chạy Sơ đồ V.",
    coreFormula:
      "g'(x) = u'(x)\\cdot f'(u(x)) \\implies N = N_{\\text{cắt xuyên}} + N_{u'(x)=0}",
    variationTableTitle: "Bảng biến thiên minh họa cho $g(x) = f(x^2 - 1)$ (với cực trị $f$ tại $-1$ và $1$)",
    variationTableLatex:
      "\\begin{array}{c|ccccccccc} x & -\\infty & & -\\sqrt{2} & & 0 & & \\sqrt{2} & & +\\infty \\\\ \\hline & +\\infty & & & & & & & & +\\infty \\\\ u = x^2-1 & & \\searrow & 1 & & & & 1 & \\text{↗} & \\\\ & & & & \\searrow & -1 & \\text{↗} & & & \\\\ \\hline g'(x) & & \\text{đổi} & 0 & \\text{đổi} & 0 & \\text{đổi} & 0 & \\text{đổi} & \\\\ \\end{array}",
    simulatorKey: "v-diagram",
    simulatorTitle: "Đồ thị Sơ đồ V hàm hợp $u(x) = x^2 - 1$",
    simulatorCaption:
      "Dịch chuyển đường ngang $t = t_0$ cắt qua đồ thị $u(x) = x^2 - 1$ để phân biệt giao điểm cắt xuyên tạo cực trị ($+2$) với điểm tiếp xúc đỉnh $(0;-1)$.",
    workflowTitle: "Quy trình 3 chặng Sơ đồ V",
    workflowSteps: [
      {
        number: "01",
        title: "Đọc mốc cực trị $t_i$ của $f$",
        detail:
          "Từ đồ thị hoặc BBT của $f(x)$, ghi lại các hoành độ cực trị $t_1, t_2, \\dots$ để kẻ các đường ngang $t = t_i$.",
        formula: "t = t_i",
      },
      {
        number: "02",
        title: "Phác chiều biến thiên $u(x)$",
        detail:
          "Chỉ cần đúng đỉnh và chiều đi lên/xuống của hàm trong $u(x)$, không cần vẽ đẹp theo đúng tỉ lệ.",
        formula: "t = u(x)",
      },
      {
        number: "03",
        title: "Đếm cắt xuyên + cộng $u'(x)=0$",
        detail:
          "Gạch bỏ điểm chạm ở bước cắt ngang; sau đó cộng số nghiệm đơn của $u'(x) = 0$ để chốt tổng số cực trị.",
        formula: "N = N_{\\text{cắt xuyên}} + N_{u'=0}",
      },
    ],
    examples: [
      {
        id: "v-ex-1",
        label: "Ví dụ 1 · Bẫy điểm chạm đỉnh",
        sourceNote: "Golden Sample L2",
        prompt:
          "Cho hàm số $f(x)$ có hai điểm cực trị tại $x = -1$ và $x = 1$. Hỏi hàm hợp $g(x) = f(x^2 - 1)$ có bao nhiêu điểm cực trị?",
        methodTag: "Sơ đồ V · Gạch điểm chạm",
        steps: [
          {
            title: "Kẻ $t = -1$ và $t = 1$ lên parabol $u(x) = x^2 - 1$",
            content:
              "Đường $t = -1$ chạm đúng đỉnh $(0;-1)$ nên **gạch ở Bước 3** ($0$ điểm cắt xuyên). Đường $t = 1$ cắt xuyên tại $x = \\pm\\sqrt{2}$ ($2$ điểm).",
          },
          {
            title: "Cộng cực trị riêng của $u(x)$",
            content:
              "Giải $u'(x) = 2x = 0$ cho $x = 0$ ($1$ nghiệm đơn). Tổng số điểm cực trị là $2 + 1 = 3$.",
          },
        ],
        answer: "3",
        keyTakeaway: "Đỉnh parabol tiếp xúc đường ngang luôn được hạch toán đúng 1 lần ở bước giải $u'(x) = 0$.",
      },
      {
        id: "v-ex-2",
        label: "Ví dụ 2 · Cắt xuyên toàn phần",
        sourceNote: "Golden Sample L2",
        prompt:
          "Cho hàm số $f(x)$ có hai điểm cực trị tại $x = 1$ và $x = 4$. Tìm số điểm cực trị của hàm hợp $g(x) = f(x^2)$.",
        methodTag: "Sơ đồ V cơ bản",
        steps: [
          {
            title: "Đếm giao điểm cắt xuyên với $u(x) = x^2$",
            content:
              "Đường $t = 1$ cắt xuyên tại $x = \\pm 1$ ($2$ điểm). Đường $t = 4$ cắt xuyên tại $x = \\pm 2$ ($2$ điểm). Tổng Bước 3 là $4$.",
          },
          {
            title: "Cộng nghiệm đơn của $u'(x) = 0$",
            content: "$u'(x) = 2x = 0 \\iff x = 0$ ($1$ điểm). Tổng số cực trị là $4 + 1 = 5$.",
          },
        ],
        answer: "5",
        keyTakeaway: "Mỗi đường ngang nằm phía trên đỉnh parabol luôn đóng góp đúng 2 điểm cắt xuyên.",
      },
      {
        id: "v-ex-3",
        label: "Ví dụ 3 · Mở rộng $|f(u(x))|$",
        sourceNote: "Golden Sample L4",
        prompt:
          "Cho hàm số $f(x)$ có 2 điểm cực trị tại $x = -1, x = 1$ và chỉ có 1 nghiệm đơn tại $x = 2$. Hỏi hàm số $h(x) = |f(x^2 - 1)|$ có bao nhiêu điểm cực trị?",
        methodTag: "Cộng thêm nghiệm đơn của $f(u(x)) = 0$",
        steps: [
          {
            title: "Đếm số cực trị của hàm gốc $g(x) = f(x^2 - 1)$",
            content: "Theo Ví dụ 1, $g(x)$ có đúng $3$ điểm cực trị (tại $x = -\\sqrt{2}, 0, \\sqrt{2}$).",
          },
          {
            title: "Cộng số điểm cắt xuyên của $u(x) = x^2 - 1$ với $t = 2$",
            content:
              "Phương trình $x^2 - 1 = 2 \\iff x^2 = 3 \\iff x = \\pm\\sqrt{3}$ ($2$ nghiệm đơn phân biệt, không trùng cực trị cũ). Vậy $h(x)$ có $3 + 2 = 5$ điểm cực trị.",
          },
        ],
        answer: "5",
        keyTakeaway: "Hàm trị tuyệt đối $|g(x)|$ giữ nguyên cực trị cũ của $g$ và thêm các nghiệm đổi dấu của $g(x) = 0$.",
      },
    ],
    traps: [
      {
        title: "Bẫy cộng đúp điểm chạm",
        warning: "Đếm điểm tiếp xúc ở cả Bước 3 và Bước 4 sẽ làm thừa đúng 1 cực trị (ra $4$ thay vì $3$).",
        fix: "Gặp điểm tiếp xúc (nghiệm bội chẵn): gạch ngay ở Bước 3, chỉ cộng 1 lần ở Bước 4.",
      },
      {
        title: "Bẫy đọc nhầm tung độ cực trị",
        warning: "Lấy giá trị $f(t_i)$ (tung độ) làm đường ngang thay vì hoành độ $t_i$ của điểm cực trị.",
        fix: "Nhớ $f'(u(x)) = 0$ giải theo biến đầu vào $u(x)$, tức hoành độ điểm cực trị của $f$.",
      },
    ],
    quickChecks: [
      {
        id: "qc-v-1",
        levelTag: "Nhận biết",
        prompt: "Khi đường ngang $t = t_i$ tiếp xúc đúng đỉnh parabol $u(x)$, ta xử lý thế nào?",
        hint: "Nghiệm tiếp xúc luôn đồng thời thỏa mãn $u'(x) = 0$.",
        type: "mcq",
        options: [
          { key: "A", text: "Gạch ở Bước 3, chỉ cộng 1 lần ở Bước 4 qua $u'(x) = 0$." },
          { key: "B", text: "Đếm ở cả Bước 3 lẫn Bước 4 để không sót." },
          { key: "C", text: "Loại bỏ hoàn toàn khỏi cả Bước 3 lẫn Bước 4." },
          { key: "D", text: "Tính là 2 nghiệm phân biệt." },
        ],
        correctAnswer: "A",
        explanation: "Điểm tiếp xúc đỉnh parabol trùng với nghiệm $u'(x) = 0$, nên chỉ tính một lần ở Bước 4.",
      },
      {
        id: "qc-v-2",
        levelTag: "Thông hiểu",
        prompt: "Nếu $f(x)$ có 2 cực trị tại $x = 1, 4$, hàm $g(x) = f(x^2)$ có bao nhiêu điểm cực trị?",
        hint: "Kẻ hai đường $t = 1$ và $t = 4$ cắt $u(x) = x^2$, sau đó cộng $u'(x) = 0$.",
        type: "numeric",
        correctAnswer: "5",
        explanation: "Cắt xuyên $2 + 2 = 4$, cộng 1 nghiệm $x = 0$ được $5$ điểm cực trị.",
      },
      {
        id: "qc-v-3",
        levelTag: "Vận dụng cao",
        prompt: "Cho $f(x)$ có 2 cực trị tại $x = -3$ và $x = 2$. Hàm $g(x) = f(x^2)$ có bao nhiêu điểm cực trị?",
        hint: "Đường $t = -3$ nằm dưới đỉnh parabol $u(x) = x^2$ nên không cắt.",
        type: "numeric",
        correctAnswer: "3",
        explanation: "$t = -3$ không cắt ($0$); $t = 2$ cắt xuyên tại $\\pm\\sqrt{2}$ ($2$); cộng $x = 0$ ($1$) được $3$.",
      },
      {
        id: "qc-v-4",
        levelTag: "Vận dụng",
        prompt: "Nếu $f(x)$ có cực trị tại $x = 0$ và $x = 2$, hàm $g(x) = f(x^2)$ có bao nhiêu điểm cực trị?",
        hint: "Đường $t = 0$ chạm đúng đỉnh $(0;0)$ của $u(x) = x^2$.",
        type: "numeric",
        correctAnswer: "3",
        explanation: "$t = 0$ là điểm chạm (gạch Bước 3); $t = 2$ cắt xuyên tại $\\pm\\sqrt{2}$ ($2$); cộng $x = 0$ ($1$) được $3$.",
      },
    ],
  },
  {
    slug: "oxyz-tam-ti-cu-vecto",
    code: "ĐL-04 · ĐỊNH LƯỢNG MŨI NHỌN",
    subject: "quant",
    subjectLabel: "Tư duy Định lượng",
    title: "Hình không gian Oxyz, Tâm tỉ cự & Vectơ dịch chuyển",
    shortTitle: "Oxyz, Tâm tỉ cự & Vectơ",
    subtitle:
      "Rút gọn tổng bình phương khoảng cách bằng tâm tỉ cự, xử lý chuyển động đều trong $Oxyz$ và tọa độ hóa hình chóp tính khoảng cách nhanh.",
    readTime: "9 phút đọc",
    level: "Vận dụng đến Vận dụng cao",
    sourceBadges: ["TDM Tâm tỉ cự", "TDM Vectơ Oxyz", "EMP CĐ 19–21"],
    sourcesUsed: [
      "E:\\HSAcourse\\tamticu (ĐỀ TDMYY208 — Câu 1)",
      "E:\\HSAcourse\\vecto don vi (ĐỀ TDMYR202 — Câu 1)",
      "EMP Định lượng CĐ 3–4, 9, 12, 19–21",
    ],
    pdfPath: "/pdfs/courses/oxyz-tam-ti-cu-vecto.pdf",
    summaryBullets: [
      "Tâm tỉ cự $I$ thỏa mãn $\\alpha\\overrightarrow{IA} + \\beta\\overrightarrow{IB} + \\gamma\\overrightarrow{IC} = \\overrightarrow{0}$ khi $k = \\alpha + \\beta + \\gamma \\neq 0$.",
      "Chèn $I$ vào từng vectơ cho $T = k\\cdot MI^2 + T(I)$: nếu $k > 0$ thì $T_{\\min}$ đạt tại $M \\equiv I$; nếu $k < 0$ thì $T_{\\max}$ đạt tại $M \\equiv I$.",
      "Với chuyển động đều trong $Oxyz$, vị trí sau $t$ giờ là $M(t) = M_0 + t\\cdot\\overrightarrow{v}$, biến khoảng cách ngắn nhất thành cực tiểu tam thức bậc hai.",
      "Tọa độ hóa hình chóp có 3 tia vuông góc đôi một tại gốc $A$: mặt phẳng chắn $(SBC)$ có phương trình $\\dfrac{x}{a} + \\dfrac{y}{b} + \\dfrac{z}{c} = 1$.",
    ],
    coreNotes:
      "Luôn kiểm tra dấu của $k = \\alpha + \\beta + \\gamma$ trước khi kết luận cực tiểu hay cực đại. Nếu $k = 0$, tâm tỉ cự không tồn tại và phải chuyển sang vectơ không đổi.",
    coreFormula:
      "I = \\dfrac{\\alpha A + \\beta B + \\gamma C}{\\alpha + \\beta + \\gamma}, \\qquad M(t) = M_0 + t\\cdot\\overrightarrow{v}",
    simulatorKey: "barycenter",
    simulatorTitle: "Hình minh họa tâm tỉ cự $I$ trong tam giác $ABC$",
    simulatorCaption:
      "Thay đổi bộ trọng số $(\\alpha;\\beta;\\gamma)$ để quan sát vị trí điểm $I$ và dấu của $k = \\alpha + \\beta + \\gamma$.",
    workflowTitle: "Các bước giải",
    workflowSteps: [
      {
        number: "01",
        title: "Kiểm tra tổng hệ số $k$",
        detail: "Tính $k = \\alpha + \\beta + \\gamma$. Xác định ngay bài toán cần tìm cực tiểu ($k > 0$) hay cực đại ($k < 0$).",
        formula: "k = \\alpha + \\beta + \\gamma",
      },
      {
        number: "02",
        title: "Chèn tâm tỉ cự hoặc lập $M(t)$",
        detail: "Tính tọa độ $I$ theo trung bình có trọng số, hoặc viết tọa độ hai vật chuyển động $X(t), Y(t)$ theo thời gian $t$.",
        formula: "\\overrightarrow{XY}(t) = \\overrightarrow{X_0Y_0} + t(\\overrightarrow{v_Y}-\\overrightarrow{v_X})",
      },
      {
        number: "03",
        title: "Chốt cực trị tại đỉnh parabol",
        detail: "Khi $M$ tự do, chọn $M \\equiv I$. Với hàm $f(t) = at^2 + bt + c$, đạt cực tiểu tại $t = -\\dfrac{b}{2a}$.",
        formula: "t_{\\min} = -\\dfrac{b}{2a}",
      },
    ],
    examples: [
      {
        id: "ttc-ex-1",
        label: "Ví dụ 1 · Tâm tỉ cự Oxyz",
        sourceNote: "E:\\HSAcourse\\tamticu — ĐỀ TDMYY208 Câu 1",
        prompt:
          "Trong không gian $Oxyz$, cho $A(1;0;1)$, $B(0;1;-2)$, $C(-3;2;0)$. Gọi $M(a;b;c)$ làm $T = 3MA^2 - MB^2 + 2MC^2$ nhỏ nhất. Tính $a + b + c$ (làm tròn hàng phần mười).",
        methodTag: "Chèn tâm tỉ cự I",
        steps: [
          {
            title: "Chọn điểm $I$ thỏa mãn $3\\overrightarrow{IA} - \\overrightarrow{IB} + 2\\overrightarrow{IC} = \\overrightarrow{0}$",
            content:
              "Tổng hệ số $k = 3 - 1 + 2 = 4 > 0$. Chèn $I$ vào từng bình phương:\n\n$$T = 4MI^2 + 2\\overrightarrow{MI}(3\\overrightarrow{IA}-\\overrightarrow{IB}+2\\overrightarrow{IC}) + T(I) = 4MI^2 + T(I)$$\n\nDo đó $T$ nhỏ nhất khi $M \\equiv I$.",
          },
          {
            title: "Tính tọa độ $I$ và tổng $a + b + c$",
            content:
              "$$\\begin{cases} x_I = \\dfrac{3(1)-0+2(-3)}{4} = -\\dfrac{3}{4} \\\\ y_I = \\dfrac{0-1+2(2)}{4} = \\dfrac{3}{4} \\\\ z_I = \\dfrac{3(1)-(-2)+0}{4} = \\dfrac{5}{4} \\end{cases} \\implies a+b+c = 1{,}25 \\approx 1{,}3$$",
          },
        ],
        answer: "$1{,}3$",
        keyTakeaway: "Bước chèn $I$ triệt tiêu toàn bộ tích vô hướng chứa $M$, đưa bài toán về hình học tối giản.",
      },
      {
        id: "vec-ex-2",
        label: "Ví dụ 2 · Hai khinh khí cầu",
        sourceNote: "E:\\HSAcourse\\vecto don vi — ĐỀ TDMYR202 Câu 1",
        prompt:
          "Trục $Ox$ hướng nam, $Oy$ hướng đông (đơn vị km). Khinh khí cầu $X(4;3;7)$ bay về hướng bắc $30\\text{ km/h}$; $Y(-3;-2;3)$ bay về hướng đông $15\\text{ km/h}$ (độ cao không đổi). Tìm khoảng cách ngắn nhất giữa $X$ và $Y$ (làm tròn hàng phần trăm).",
        methodTag: "Vectơ vận tốc theo thời gian $t$",
        steps: [
          {
            title: "Biểu diễn $X(t)$ và $Y(t)$ sau $t$ giờ",
            content:
              "Hướng bắc ngược chiều $Ox$ nên $X(4 - 30t;\\ 3;\\ 7)$. Hướng đông cùng chiều $Oy$ nên $Y(-3;\\ -2 + 15t;\\ 3)$.",
          },
          {
            title: "Khai triển và cực tiểu hóa $XY^2(t)$",
            content:
              "$$XY^2(t) = (30t - 7)^2 + (15t - 5)^2 + 4^2 = 1125t^2 - 570t + 90$$\n\nĐỉnh tại $t = \\dfrac{570}{2250} = \\dfrac{19}{75}$ (giờ), cho $XY_{\\min} = \\sqrt{17{,}8} \\approx 4{,}22\\text{ km}$.",
          },
        ],
        answer: "$4{,}22$ km",
        keyTakeaway: "Giữ ở dạng bình phương $XY^2(t)$ để không phải đạo hàm căn thức.",
      },
      {
        id: "oxyz-ex-3",
        label: "Ví dụ 3 · Tọa độ hóa tính khoảng cách",
        sourceNote: "Quy chuẩn giải nhanh hình không gian HSA",
        prompt:
          "Cho hình chóp $S.ABC$ có $SA \\perp (ABC)$, $AB \\perp AC$, $SA = a$, $AB = a$, $AC = a\\sqrt{2}$. Tính khoảng cách $d(A,(SBC))$ theo $a$.",
        methodTag: "Hệ thức mặt phẳng chắn",
        steps: [
          {
            title: "Chọn gốc $A(0;0;0)$ và 3 trục $AB, AC, AS$",
            content:
              "Khi đó $B(a;0;0)$, $C(0;a\\sqrt{2};0)$, $S(0;0;a)$. Áp dụng công thức khoảng cách từ gốc tới mặt phẳng chắn:",
          },
          {
            title: "Áp dụng công thức $\\dfrac{1}{d^2}$",
            content:
              "$$\\dfrac{1}{d^2} = \\dfrac{1}{AB^2} + \\dfrac{1}{AC^2} + \\dfrac{1}{AS^2} = \\dfrac{1}{a^2} + \\dfrac{1}{2a^2} + \\dfrac{1}{a^2} = \\dfrac{5}{2a^2} \\implies d = \\dfrac{a\\sqrt{10}}{5}$$",
          },
        ],
        answer: "$\\dfrac{a\\sqrt{10}}{5}$",
        keyTakeaway: "Hình chóp có 3 cạnh vuông góc đôi một tại đỉnh $A$ luôn giải khoảng cách bằng 1 dòng duy nhất.",
      },
    ],
    traps: [
      {
        title: "Bẫy dấu âm tổng hệ số $k$",
        warning: "Nếu $k < 0$, biểu thức $T = k\\cdot MI^2 + T(I)$ đạt **lớn nhất** tại $I$, không phải nhỏ nhất.",
        fix: "Luôn ghi rõ dấu của $k$ ngay dòng đầu tiên của lời giải.",
      },
      {
        title: "Bẫy nhầm chiều hướng Bắc–Nam trên trục $Ox$",
        warning: "Đề quy ước $Ox$ hướng Nam, nên chuyển động về hướng Bắc có vận tốc âm ($-30\\text{ km/h}$).",
        fix: "Vẽ nhanh 2 mũi tên quy ước trục trước khi viết tọa độ $X(t), Y(t)$.",
      },
    ],
    quickChecks: [
      {
        id: "qc-bary-1",
        levelTag: "Nhận biết",
        prompt: "Với $k = \\alpha + \\beta + \\gamma = -2$ và $M$ di động tự do, $T = k\\cdot MI^2 + T(I)$ đạt gì tại $M \\equiv I$?",
        hint: "Chú ý $MI^2 \\ge 0$, nhân với $-2$ thì bất đẳng thức đổi chiều.",
        type: "mcq",
        options: [
          { key: "A", text: "Giá trị lớn nhất vì $-2MI^2 \\le 0$." },
          { key: "B", text: "Giá trị nhỏ nhất vì $MI^2 \\ge 0$." },
          { key: "C", text: "Không tồn tại cực trị." },
          { key: "D", text: "Phụ thuộc vào tọa độ của $A, B, C$." },
        ],
        correctAnswer: "A",
        explanation: "Vì $k = -2 < 0$ và $MI^2 \\ge 0$, suy ra $T \\le T(I)$ nên đạt GTLN tại $M \\equiv I$.",
      },
      {
        id: "qc-bary-2",
        levelTag: "Thông hiểu",
        prompt: "Cho $A(0;0;0)$, $B(4;0;0)$ và trọng số $\\alpha = 1, \\beta = 3$. Hoành độ tâm tỉ cự $I$ bằng bao nhiêu?",
        hint: "Dùng công thức trung bình có trọng số $\\dfrac{\\alpha x_A + \\beta x_B}{\\alpha + \\beta}$.",
        type: "numeric",
        correctAnswer: "3",
        explanation: "$x_I = \\dfrac{1\\cdot 0 + 3\\cdot 4}{1 + 3} = 3$.",
      },
      {
        id: "qc-bary-3",
        levelTag: "Vận dụng cao",
        prompt: "Một vật xuất phát tại $M_0(2;1;0)$ chuyển động thẳng đều theo hướng ngược trục $Ox$ với tốc độ $10\\text{ km/h}$. Sau $0{,}5$ giờ, hoành độ của vật là bao nhiêu?",
        hint: "Ngược trục $Ox$ nên vận tốc theo $Ox$ là $-10$.",
        type: "numeric",
        correctAnswer: "-3",
        explanation: "$x(0{,}5) = 2 - 10\\cdot 0{,}5 = -3$.",
      },
      {
        id: "qc-bary-4",
        levelTag: "Vận dụng",
        prompt: "Cho tứ diện vuông $O.ABC$ tại $O$ có $OA = OB = OC = \\sqrt{3}$. Khoảng cách từ $O$ đến $(ABC)$ bằng bao nhiêu?",
        hint: "Áp dụng $\\dfrac{1}{d^2} = \\dfrac{1}{OA^2} + \\dfrac{1}{OB^2} + \\dfrac{1}{OC^2}$.",
        type: "numeric",
        correctAnswer: "1",
        explanation: "$\\dfrac{1}{d^2} = \\dfrac{1}{3} + \\dfrac{1}{3} + \\dfrac{1}{3} = 1 \\implies d = 1$.",
      },
    ],
  },
  {
    slug: "mu-logarit-tich-phan",
    code: "ĐL-05 · ĐỊNH LƯỢNG",
    subject: "quant",
    subjectLabel: "Tư duy Định lượng",
    title: "Mũ–Logarit & Ứng dụng Tích phân",
    shortTitle: "Mũ–Logarit & Tích phân",
    subtitle:
      "Kiểm soát điều kiện xác định của logarit, phân biệt tích phân đại số với diện tích hình phẳng và tính thể tích khối tròn xoay.",
    readTime: "7 phút đọc",
    level: "Thông hiểu đến Vận dụng",
    sourceBadges: ["EMP CĐ 10, 22–24", "Sổ tay Định lượng"],
    sourcesUsed: ["EMP Định lượng CĐ 10, 22–24", "Sổ tay Định lượng HSA (Chuyên đề 4 & 5)"],
    pdfPath: "/pdfs/courses/mu-logarit-tich-phan.pdf",
    summaryBullets: [
      "Logarit $\\log_a b$ chỉ xác định khi đồng thời $a > 0, a \\neq 1$ và $b > 0$; luôn viết điều kiện trước khi biến đổi.",
      "Cơ số $a > 1$ giữ nguyên chiều bất phương trình mũ/logarit; cơ số $0 < a < 1$ bắt buộc **đổi chiều**.",
      "Diện tích hình phẳng luôn dương: $S = \\int_a^b |f(x) - g(x)|\\,dx$ (phải tách cận tại nghiệm đổi dấu).",
      "Thể tích khối tròn xoay khi quay $y = f(x)$ quanh trục $Ox$ trên $[a;b]$ là $V = \\pi\\int_a^b [f(x)]^2\\,dx$ (luôn nhớ thừa số $\\pi$).",
    ],
    coreNotes:
      "Khi dùng Casio tính nhanh diện tích hình phẳng, vẫn cần tách cận tại nghiệm của $f(x) - g(x) = 0$ để máy tính không bị sai số khi lấy tích phân trị tuyệt đối.",
    coreFormula:
      "S = \\int_a^b |f(x)-g(x)|\\,dx, \\qquad V = \\pi\\int_a^b [f(x)]^2\\,dx",
    simulatorKey: "integral-area",
    simulatorTitle: "Khối tròn xoay $Ox$ và tích phân có dấu",
    simulatorCaption:
      "Quan sát khối tròn xoay tạo bởi $y = \\sqrt{x}$ trên $[0;4]$ với lát cắt bán kính $r = \\sqrt{x_0}$, hoặc chuyển sang chế độ khối nổi $y = x^2 - 1$ trên $[-1;2]$ để phân biệt tích phân đại số và diện tích.",
    workflowTitle: "Quy trình 3 bước tính diện tích hình phẳng chuẩn xác",
    workflowSteps: [
      {
        number: "01",
        title: "Tìm giao điểm hai đường cong",
        detail: "Giải $f(x) - g(x) = 0$ trên đoạn $[a;b]$ để xác định các mốc đổi dấu.",
        formula: "f(x) - g(x) = 0",
      },
      {
        number: "02",
        title: "Tách cận tại nghiệm bên trong",
        detail: "Chia đoạn $[a;b]$ thành các khoảng mà hiệu $f(x) - g(x)$ giữ nguyên một dấu.",
        formula: "\\int_a^b |h| = \\left|\\int_a^{x_0} h\\right| + \\left|\\int_{x_0}^b h\\right|",
      },
      {
        number: "03",
        title: "Cộng giá trị tuyệt đối từng miền",
        detail: "Tính từng tích phân, lấy trị tuyệt đối rồi cộng lại để đảm bảo kết quả luôn dương.",
        formula: "S > 0",
      },
    ],
    comparisonTable: {
      title: "Bảng quy tắc Mũ & Logarit hay dùng",
      headers: ["Phép biến đổi", "Công thức", "Điều kiện"],
      rows: [
        ["Tích → Tổng", "$\\log_a(xy) = \\log_a x + \\log_a y$", "$x > 0,\\ y > 0$"],
        ["Đổi cơ số", "$\\log_a b = \\dfrac{\\log_c b}{\\log_c a}$", "$a,b,c > 0;\\ a,c \\neq 1$"],
        ["Hạ mũ", "$\\log_{a^m} b^n = \\dfrac{n}{m}\\log_a b$", "$m \\neq 0,\\ b > 0$"],
      ],
    },
    examples: [
      {
        id: "int-ex-1",
        label: "Ví dụ 1 · Diện tích hình phẳng",
        sourceNote: "EMP Chuyên đề 23",
        prompt:
          "Tính diện tích hình phẳng giới hạn bởi $y = x^2 - 1$, trục hoành và hai đường thẳng $x = -1, x = 2$.",
        methodTag: "Tách cận tại $x = 1$",
        steps: [
          {
            title: "Tách cận tại nghiệm $x = 1$",
            content: "$$S = \\int_{-1}^1 (1 - x^2)\\,dx + \\int_1^2 (x^2 - 1)\\,dx$$",
          },
          {
            title: "Tính giá trị hai miền",
            content: "$$S = \\dfrac{4}{3} + \\dfrac{4}{3} = \\dfrac{8}{3}$$",
          },
        ],
        answer: "$\\dfrac{8}{3}$",
        keyTakeaway: "Nếu tính thẳng $\\int_{-1}^2 (x^2-1)\\,dx$ sẽ ra $0$ vì hai miền đối nhau triệt tiêu.",
      },
      {
        id: "log-ex-2",
        label: "Ví dụ 2 · Bất phương trình logarit",
        sourceNote: "EMP Chuyên đề 10",
        prompt: "Tìm số nghiệm nguyên của bất phương trình $\\log_{0{,}5}(x - 1) > -2$.",
        methodTag: "Đổi chiều do $0 < a < 1$",
        steps: [
          {
            title: "Điều kiện xác định và đổi chiều",
            content: "Điều kiện $x > 1$. Vì $0 < 0{,}5 < 1$ nên đổi chiều: $x - 1 < (0{,}5)^{-2} = 4 \\iff x < 5$.",
          },
          {
            title: "Đếm nghiệm nguyên",
            content: "Kết hợp $1 < x < 5$ được $x \\in \\{2;\\ 3;\\ 4\\}$ ($3$ nghiệm).",
          },
        ],
        answer: "3",
        keyTakeaway: "Khoanh tròn cơ số $a$ ngay khi đọc đề để không quên đổi chiều khi $0 < a < 1$.",
      },
      {
        id: "vol-ex-3",
        label: "Ví dụ 3 · Thể tích khối tròn xoay",
        sourceNote: "EMP Chuyên đề 24",
        prompt:
          "Tính thể tích khối tròn xoay tạo thành khi quay hình phẳng giới hạn bởi $y = \\sqrt{x}$, $y = 0$, $x = 0$, $x = 4$ quanh trục $Ox$.",
        methodTag: "Công thức $V = \\pi\\int_a^b [f(x)]^2\\,dx$",
        steps: [
          {
            title: "Thiết lập tích phân thể tích",
            content: "$$V = \\pi\\int_0^4 (\\sqrt{x})^2\\,dx = \\pi\\int_0^4 x\\,dx$$",
          },
          {
            title: "Tính nguyên hàm và thay cận",
            content: "$$V = \\pi\\left.\\dfrac{x^2}{2}\\right|_0^4 = \\pi\\cdot 8 = 8\\pi$$",
          },
        ],
        answer: "$8\\pi$",
        keyTakeaway: "Đừng quên bình phương hàm $f(x)$ và giữ nguyên thừa số $\\pi$ trong kết quả.",
      },
    ],
    traps: [
      {
        title: "Bẫy quên dấu trị tuyệt đối khi tính diện tích",
        warning: "Tính thẳng $\\int_{-1}^2 (x^2-1)\\,dx = 0$ sẽ mất sạch hai miền diện tích đối nhau.",
        fix: "Tìm nghiệm $f(x) = 0$ trên $[a;b]$ để tách cận trước khi tính tích phân.",
      },
      {
        title: "Bẫy quên $\\pi$ trong thể tích khối tròn xoay",
        warning: "Ghi kết quả $8$ thay vì $8\\pi$ trong câu điền số hỏi $V/\\pi$ hoặc trắc nghiệm có nhiễu.",
        fix: "Đọc kỹ đề hỏi $V$ hay hệ số trước $\\pi$ khi chốt đáp án.",
      },
    ],
    quickChecks: [
      {
        id: "qc-int-1",
        levelTag: "Nhận biết",
        prompt: "Diện tích hình phẳng giới hạn bởi $y = x^2 - 1$, $y = 0$, $x = -1$ và $x = 1$ bằng bao nhiêu?",
        hint: "Trên $[-1;1]$, đồ thị nằm dưới trục $Ox$ nên phải lấy $-(x^2 - 1) = 1 - x^2$.",
        type: "mcq",
        options: [
          { key: "A", text: "$\\dfrac{4}{3}$" },
          { key: "B", text: "$-\\dfrac{4}{3}$" },
          { key: "C", text: "$0$" },
          { key: "D", text: "$2$" },
        ],
        correctAnswer: "A",
        explanation: "$S = \\int_{-1}^1 (1 - x^2)\\,dx = \\dfrac{4}{3}$.",
      },
      {
        id: "qc-int-2",
        levelTag: "Thông hiểu",
        prompt: "Số nghiệm nguyên của bất phương trình $\\log_2 x \\le 3$ là bao nhiêu?",
        hint: "Nhớ điều kiện xác định $x > 0$ trước khi mũ hóa.",
        type: "numeric",
        correctAnswer: "8",
        explanation: "$0 < x \\le 2^3 = 8$, nên $x \\in \\{1;2;\\dots;8\\}$ có $8$ nghiệm.",
      },
      {
        id: "qc-int-3",
        levelTag: "Vận dụng cao",
        prompt: "Số nghiệm nguyên của $\\log_{0{,}5} x \\ge -2$ là bao nhiêu?",
        hint: "Cơ số $0{,}5 < 1$ nên đổi chiều thành $x \\le (0{,}5)^{-2} = 4$.",
        type: "numeric",
        correctAnswer: "4",
        explanation: "Kết hợp $x > 0$ và $x \\le 4$ cho $x \\in \\{1;2;3;4\\}$ ($4$ nghiệm).",
      },
      {
        id: "qc-int-4",
        levelTag: "Vận dụng",
        prompt: "Quay hình phẳng $y = 2$, $y = 0$, $x = 0$, $x = 3$ quanh trục $Ox$ được khối trụ có thể tích $V = k\\pi$. Tìm $k$.",
        hint: "$V = \\pi\\int_0^3 2^2\\,dx$.",
        type: "numeric",
        correctAnswer: "12",
        explanation: "$V = \\pi\\int_0^3 4\\,dx = 12\\pi \\implies k = 12$.",
      },
    ],
  },
  {
    slug: "to-hop-xac-suat-thong-ke",
    code: "ĐL-06 · ĐỊNH LƯỢNG",
    subject: "quant",
    subjectLabel: "Tư duy Định lượng",
    title: "Tổ hợp, Xác suất có điều kiện & Thống kê ghép nhóm",
    shortTitle: "Tổ hợp, Xác suất & Thống kê",
    subtitle:
      "Kết hợp bài toán chia kẹo Euler, sơ đồ cây xác suất toàn phần–Bayes và công thức khoảng tứ phân vị $\\Delta_Q$ trọng tâm cấu trúc mới.",
    readTime: "9 phút đọc",
    level: "Thông hiểu đến Vận dụng",
    sourceBadges: ["TDM Chia kẹo YF3", "EMP CĐ 8, 25", "Sổ tay Thống kê"],
    sourcesUsed: [
      "E:\\HSAcourse\\Tohop-xacsuat\\Tài liệu - YF3.pdf (Bài toán chia kẹo Euler)",
      "EMP Định lượng CĐ 8, 25",
      "Sổ tay Định lượng HSA (dinh-luong-01-q35)",
    ],
    pdfPath: "/pdfs/courses/to-hop-xac-suat-thong-ke.pdf",
    summaryBullets: [
      "Chia kẹo Euler: số nghiệm nguyên dương của $x_1 + \\dots + x_n = m$ là $C_{m-1}^{n-1}$; số nghiệm nguyên không âm là $C_{m+n-1}^{n-1}$.",
      "Xác suất toàn phần & Bayes: vẽ sơ đồ cây 2 tầng, nhân dọc theo nhánh và cộng ngang các nhánh cùng dẫn tới biến cố $B$.",
      "Thống kê ghép nhóm: lập hàng tần số tích lũy $C_i$ ngay dưới bảng để khoanh nhóm chứa $Q_1$ ($n/4$) và $Q_3$ ($3n/4$) trong 5 giây.",
      "Khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1$ đo độ phân tán của $50\\%$ số liệu trung tâm và không bị méo bởi giá trị ngoại lệ.",
    ],
    coreNotes:
      "Với điều kiện biến $a \\ge r$ trong chia kẹo Euler nguyên dương, luôn đổi biến $a' = a - (r - 1) \\ge 1$ để giữ đúng điều kiện nguyên dương của công thức gốc.",
    coreFormula:
      "P(A\\mid B) = \\dfrac{P(A)\\,P(B\\mid A)}{P(A)\\,P(B\\mid A) + P(\\bar{A})\\,P(B\\mid \\bar{A})}, \\qquad Q_p = a_m + \\dfrac{\\frac{pn}{4} - C_{m-1}}{m_m}\\cdot h",
    simulatorKey: "bayes-tree",
    simulatorTitle: "Sơ đồ cây xác suất toàn phần và công thức Bayes",
    simulatorCaption:
      "Điều chỉnh $P(A)$, $P(B\\mid A)$ và $P(B\\mid\\bar{A})$ để xem xác suất toàn phần $P(B)$ và hậu nghiệm Bayes $P(A\\mid B)$ cập nhật trực tiếp.",
    workflowTitle: "Quy trình 3 bước đọc nhanh bảng ghép nhóm",
    workflowSteps: [
      {
        number: "01",
        title: "Tính tần số tích lũy $C_i$",
        detail: "Cộng dồn tần số từ nhóm đầu đến nhóm cuối để biết vị trí tích lũy ở mỗi đầu mút nhóm.",
        formula: "C_i = m_1 + m_2 + \\dots + m_i",
      },
      {
        number: "02",
        title: "Khoanh nhóm chứa $Q_1$ và $Q_3$",
        detail: "Tính $n/4$ và $3n/4$, tìm nhóm đầu tiên có tần số tích lũy lớn hơn hoặc bằng mốc đó.",
        formula: "C_{m-1} < \\dfrac{pn}{4} \\le C_m",
      },
      {
        number: "03",
        title: "Nhân đúng độ rộng nhóm $h$",
        detail: "Thay đúng $a_m$ (mút trái), $m_m$ (tần số nhóm đó) và nhân với $h = a_{m+1} - a_m$.",
        formula: "\\Delta_Q = Q_3 - Q_1",
      },
    ],
    examples: [
      {
        id: "euler-ex-1",
        label: "Ví dụ 1 · Chia kẹo Euler",
        sourceNote: "E:\\HSAcourse\\Tohop-xacsuat — YF3 Câu 3",
        prompt: "Tìm số bộ số nguyên dương $(a; b; c)$ thỏa mãn $a + b + c = 22$ và $a \\ge 5$.",
        methodTag: "Đổi biến $a' = a - 4$",
        steps: [
          {
            title: "Đưa về bài toán nguyên dương chuẩn",
            content: "Vì $a \\ge 5$ nên $a' = a - 4 \\ge 1$. Phương trình thành $a' + b + c = 18$ ($a', b, c \\in \\mathbb{N}^*$).",
          },
          {
            title: "Áp dụng công thức chia kẹo Euler",
            content: "$$C_{18-1}^{3-1} = C_{17}^2 = \\dfrac{17\\cdot 16}{2} = 136$$",
          },
        ],
        answer: "136",
        keyTakeaway: "Thử lại giá trị nhỏ nhất $a = 5 \\Rightarrow a' = 1$ để không bao giờ nhầm sang $a - 5$.",
      },
      {
        id: "stat-ex-2",
        label: "Ví dụ 2 · Khoảng tứ phân vị $\\Delta_Q$",
        sourceNote: "Sổ tay Định lượng (dinh-luong-01-q35)",
        prompt:
          "Khảo sát 50 khán giả với số lượng $[50;60): 4$, $[60;70): 7$, $[70;80): 9$, $[80;90): 18$, $[90;100): 12$. Tính $\\Delta_Q$ (làm tròn hàng đơn vị).",
        methodTag: "Tần số tích lũy $4, 11, 20, 38, 50$",
        steps: [
          {
            title: "Tính $Q_1$ ($n/4 = 12{,}5$) và $Q_3$ ($3n/4 = 37{,}5$)",
            content:
              "$$Q_1 = 70 + \\dfrac{12{,}5 - 11}{9}\\cdot 10 = \\dfrac{215}{3}, \\qquad Q_3 = 80 + \\dfrac{37{,}5 - 20}{18}\\cdot 10 = \\dfrac{1615}{18}$$",
          },
          {
            title: "Tính $\\Delta_Q$ và làm tròn",
            content: "$$\\Delta_Q = \\dfrac{1615}{18} - \\dfrac{215}{3} = \\dfrac{325}{18} \\approx 18{,}06 \\approx 18$$",
          },
        ],
        answer: "18",
        keyTakeaway: "Lập hàng tần số tích lũy ngay dưới đề bài giúp tránh nhầm $C_{m-1}$ với $m_m$.",
      },
      {
        id: "bayes-ex-3",
        label: "Ví dụ 3 · Công thức Bayes",
        sourceNote: "EMP Chuyên đề 25",
        prompt:
          "Hai dây chuyền $L_1, L_2$ lần lượt sản xuất $60\\%$ và $40\\%$ tổng sản phẩm. Tỉ lệ phế phẩm của $L_1$ là $2\\%$, của $L_2$ là $5\\%$. Lấy ngẫu nhiên 1 sản phẩm bị lỗi ($D$), tính xác suất sản phẩm đó do $L_1$ sản xuất.",
        methodTag: "Sơ đồ cây 2 tầng + Bayes",
        steps: [
          {
            title: "Tính xác suất toàn phần $P(D)$",
            content: "$$P(D) = 0{,}6\\cdot 0{,}02 + 0{,}4\\cdot 0{,}05 = 0{,}012 + 0{,}020 = 0{,}032$$",
          },
          {
            title: "Áp dụng công thức Bayes",
            content: "$$P(L_1 \\mid D) = \\dfrac{0{,}012}{0{,}032} = \\dfrac{3}{8} = 0{,}375$$",
          },
        ],
        answer: "$\\dfrac{3}{8}$",
        keyTakeaway: "Luôn lấy đúng nhánh cần hỏi chia cho tổng tất cả các nhánh cùng dẫn tới biến cố đã xảy ra.",
      },
    ],
    traps: [
      {
        title: "Bẫy nhầm $C_{m-1}$ với $m_m$",
        warning: "Lấy tần số của nhóm trước thay vì tần số tích lũy cộng dồn $C_{m-1}$ ở tử số công thức $Q_p$.",
        fix: "Viết riêng một hàng $C_i$ tích lũy trước khi thay số.",
      },
      {
        title: "Bẫy hạ biến sai trong chia kẹo Euler",
        warning: "Với $a \\ge 5$ nguyên dương, phải đặt $a' = a - 4 \\ge 1$, không phải $a' = a - 5$.",
        fix: "Thay giá trị biên $a = 5$ kiểm tra xem $a'$ có đúng bằng $1$ hay không.",
      },
    ],
    quickChecks: [
      {
        id: "qc-stat-1",
        levelTag: "Nhận biết",
        prompt: "Số nghiệm nguyên dương của phương trình $x_1 + x_2 + x_3 = 6$ bằng bao nhiêu?",
        hint: "Áp dụng $C_{m-1}^{n-1}$ với $m = 6, n = 3$.",
        type: "numeric",
        correctAnswer: "10",
        explanation: "$C_{6-1}^{3-1} = C_5^2 = 10$.",
      },
      {
        id: "qc-stat-2",
        levelTag: "Thông hiểu",
        prompt: "Trong mẫu ghép nhóm cỡ $n = 40$, vị trí $\\dfrac{3n}{4}$ để xác định nhóm chứa $Q_3$ bằng bao nhiêu?",
        hint: "Tính trực tiếp $\\dfrac{3 \\cdot 40}{4}$.",
        type: "numeric",
        correctAnswer: "30",
        explanation: "$\\dfrac{3 \\cdot 40}{4} = 30$.",
      },
      {
        id: "qc-stat-3",
        levelTag: "Vận dụng cao",
        prompt: "Số nghiệm nguyên **không âm** của phương trình $x_1 + x_2 + x_3 = 4$ bằng bao nhiêu?",
        hint: "Với nghiệm không âm, dùng công thức $C_{m+n-1}^{n-1}$.",
        type: "numeric",
        correctAnswer: "15",
        explanation: "$C_{4+3-1}^{3-1} = C_6^2 = 15$.",
      },
      {
        id: "qc-stat-4",
        levelTag: "Vận dụng",
        prompt: "Biết $P(A)=0{,}5$, $P(B\\mid A)=0{,}6$, $P(B\\mid\\bar{A})=0{,}2$. Tính $P(A\\mid B)$ (dạng số thập phân).",
        hint: "$P(B) = 0{,}5\\cdot 0{,}6 + 0{,}5\\cdot 0{,}2$.",
        type: "numeric",
        correctAnswer: "0,75",
        explanation: "$P(B) = 0{,}4$, suy ra $P(A\\mid B) = \\dfrac{0{,}3}{0{,}4} = 0{,}75$.",
      },
    ],
  },
];
