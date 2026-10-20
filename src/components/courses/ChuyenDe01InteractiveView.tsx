"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  Calculator,
  Compass,
  AlertCircle,
  Lightbulb,
  Layers,
  RotateCcw,
  Check,
  Target,
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";

export interface ExampleData {
  id: string;
  number: number;
  title: string;
  question: string;
  svgPath?: string;
  altText: string;
  caption?: string;
  method: string;
  steps: { label: string; content: string }[];
  conclusion: string;
  correctAnswer: string;
  practiceType: "numeric" | "mcq";
  mcqOptions?: { key: string; text: string }[];
}

export const EXAMPLES_DATA: ExampleData[] = [
  {
    id: "vd-1",
    number: 1,
    title: "Tính diện tích miền đa giác nghiệm",
    question:
      "Biểu diễn hình học tập nghiệm của hệ bất phương trình $\\begin{cases} 3x + y \\le 6 \\\\ x + y \\le 4 \\\\ x \\ge 0 \\\\ y \\ge 0 \\end{cases}$ ta được một miền đa giác. Tính diện tích của đa giác đó (đơn vị diện tích).",
    svgPath: "/tikz/cd01/cd01_fig_1.svg",
    altText: "Đồ thị miền tứ giác OAIC",
    caption: "Hình 1: Miền nghiệm tứ giác $OAIC$ của hệ bất phương trình.",
    method:
      "Xác định các đường biên của hệ và tìm tọa độ các giao điểm. Tách hoặc bù diện tích tứ giác thành hiệu diện tích của hai tam giác vuông có cạnh nằm trên các trục tọa độ.",
    steps: [
      {
        label: "Bước 1: Vẽ các đường biên trên mặt phẳng Oxy",
        content:
          "Vẽ các đường thẳng biên:\n- $d_1: 3x + y = 6$\n- $d_2: x + y = 4$\n- $d_3: x = 0$ (trục tung)\n- $d_4: y = 0$ (trục hoành)",
      },
      {
        label: "Bước 2: Xác định tọa độ các đỉnh của miền tứ giác OAIC",
        content:
          "Miền nghiệm là tứ giác $OAIC$ với:\n- $O(0;0)$\n- $A(2;0)$ (giao của $d_1$ với trục hoành)\n- $C(0;4)$ (giao của $d_2$ với trục tung)\n- Điểm $I$ là giao điểm của $d_1$ và $d_2$, giải hệ:\n$$\\begin{cases} 3x + y = 6 \\\\ x + y = 4 \\end{cases} \\iff \\begin{cases} x = 1 \\\\ y = 3 \\end{cases} \\Rightarrow I(1;3)$$",
      },
      {
        label: "Bước 3: Tính diện tích tứ giác OAIC",
        content:
          "Kéo dài cạnh $AI$ (đường thẳng $d_1: 3x + y = 6$) cắt trục tung tại điểm $E(0;6)$.\nKhi đó diện tích tứ giác $OAIC$ bằng hiệu diện tích hai tam giác vuông $AOE$ và $CIE$:\n$$S_{OAIC} = S_{\\triangle AOE} - S_{\\triangle CIE} = \\frac{1}{2} \\cdot OA \\cdot OE - \\frac{1}{2} \\cdot x_I \\cdot CE$$\n$$S_{OAIC} = \\frac{1}{2} \\cdot 2 \\cdot 6 - \\frac{1}{2} \\cdot 1 \\cdot (6 - 4) = 6 - 1 = 5$$",
      },
    ],
    conclusion: "Vậy diện tích của miền đa giác là 5.",
    correctAnswer: "5",
    practiceType: "numeric",
  },
  {
    id: "vd-2",
    number: 2,
    title: "Tìm GTLN và GTNN của biểu thức bậc nhất trên tam giác",
    question:
      "Biểu thức $L = y - x$, với $x$ và $y$ thoả mãn hệ bất phương trình $\\begin{cases} 2x + 3y - 6 \\le 0 \\\\ x \\ge 0 \\\\ 2x - 3y - 1 \\le 0 \\end{cases}$, đạt giá trị lớn nhất là $a$ và đạt giá trị nhỏ nhất là $b$. Hãy chọn kết quả đúng.",
    svgPath: "/tikz/cd01/cd01_fig_2.svg",
    altText: "Đồ thị miền tam giác ABC",
    caption: "Hình 2: Miền nghiệm tam giác $ABC$ trên hệ trục tọa độ $Oxy$.",
    method:
      "Áp dụng Định lí Cực biên: Giá trị lớn nhất và nhỏ nhất của hàm mục tiêu $L = y - x$ trên miền đa giác đóng luôn đạt tại một trong các đỉnh của đa giác đó.",
    steps: [
      {
        label: "Bước 1: Xác định tọa độ các đỉnh của miền tam giác ABC",
        content:
          "- Đường thẳng $2x + 3y - 6 = 0$ cắt trục tung tại $B(0; 2)$.\n- Đường thẳng $2x - 3y - 1 = 0$ cắt trục tung tại $C\\left(0; -\\frac{1}{3}\\right)$.\n- Tọa độ giao điểm $A$ là nghiệm của hệ phương trình:\n$$\\begin{cases} 2x + 3y = 6 \\\\ 2x - 3y = 1 \\end{cases} \\iff \\begin{cases} 4x = 7 \\\\ 6y = 5 \\end{cases} \\iff \\begin{cases} x = \\frac{7}{4} \\\\ y = \\frac{5}{6} \\end{cases} \\Rightarrow A\\left(\\frac{7}{4}; \\frac{5}{6}\\right)$$",
      },
      {
        label: "Bước 2: Tính giá trị biểu thức L tại từng đỉnh",
        content:
          "- Tại đỉnh $A\\left(\\frac{7}{4}; \\frac{5}{6}\\right)$:\n$$L(A) = \\frac{5}{6} - \\frac{7}{4} = \\frac{10 - 21}{12} = -\\frac{11}{12}$$\n- Tại đỉnh $B(0; 2)$:\n$$L(B) = 2 - 0 = 2$$\n- Tại đỉnh $C\\left(0; -\\frac{1}{3}\\right)$:\n$$L(C) = -\\frac{1}{3} - 0 = -\\frac{1}{3} = -\\frac{4}{12}$$",
      },
      {
        label: "Bước 3: So sánh và rút ra kết luận",
        content:
          "So sánh ba giá trị:\n$$-\\frac{11}{12} < -\\frac{4}{12} < 2$$\nDo đó:\n$$a = \\max L = 2 \\quad (\\text{tại } B(0; 2))$$\n$$b = \\min L = -\\frac{11}{12} \\quad \\left(\\text{tại } A\\left(\\frac{7}{4}; \\frac{5}{6}\\right)\\right)$$",
      },
    ],
    conclusion: "Vậy $a = 2; \\ b = -\\frac{11}{12}$. Chọn đáp án B.",
    correctAnswer: "B",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$a = \\frac{25}{8}; \\ b = -2$" },
      { key: "B", text: "$a = 2; \\ b = -\\frac{11}{12}$" },
      { key: "C", text: "$a = 3; \\ b = 0$" },
      { key: "D", text: "$a = 3; \\ b = -\\frac{9}{8}$" },
    ],
  },
  {
    id: "vd-3",
    number: 3,
    title: "Phương pháp đường mức tịnh tiến tìm GTLN",
    question:
      "Tìm giá trị lớn nhất của biểu thức $F = 5x + 4y$, biết $x, y$ là các số thực thỏa mãn hệ bất phương trình: $\\begin{cases} 2x + y \\ge 3 \\\\ 3y - x \\le 9 \\\\ 2x + y \\le 10 \\end{cases}$",
    svgPath: "/tikz/cd01/cd01_fig_3.svg",
    altText: "Tập phương án và vector pháp tuyến của đường mức",
    caption: "Hình 3: Tập phương án và hướng tịnh tiến theo vector pháp tuyến $\\vec{n} = (5; 4)$.",
    method:
      "Áp dụng phương pháp tịnh tiến đường mức $d: 5x + 4y = C$ theo hướng của vectơ pháp tuyến $\\vec{n} = (5; 4)$ hoặc kiểm tra các điểm nút của tập phương án.",
    steps: [
      {
        label: "Bước 1: Xác định tập phương án M trên mặt phẳng tọa độ",
        content:
          "Tập phương án $M$ là dải phẳng kẹp giữa hai đường thẳng song song $2x + y = 3$ và $2x + y = 10$, đồng thời nằm phía dưới đường thẳng $3y - x = 9$.\nCác điểm nút trên biên trên $3y - x = 9$ gồm:\n- Điểm $A(0; 3)$ là giao của $2x + y = 3$ và $3y - x = 9$.\n- Điểm $B(3; 4)$ là giao của $2x + y = 10$ và $3y - x = 9$:\n$$\\begin{cases} 2x + y = 10 \\\\ -x + 3y = 9 \\end{cases} \\iff \\begin{cases} x = 3 \\\\ y = 4 \\end{cases} \\Rightarrow B(3; 4)$$",
      },
      {
        label: "Bước 2: Tịnh tiến đường mức theo vector pháp tuyến",
        content:
          "Vẽ đường thẳng mức $d$ qua một điểm thuộc $M$ (chẳng hạn $I(3; 0)$), nhận vectơ pháp tuyến $\\vec{n} = (5; 4)$.\nVì bài toán yêu cầu tìm giá trị lớn nhất nên ta cho đường thẳng $d$ tịnh tiến theo hướng cùng chiều với vectơ $\\vec{n}$.",
      },
      {
        label: "Bước 3: Xác định vị trí d rời khỏi tập phương án M",
        content:
          "Vị trí cuối cùng trên $M$ mà từ đó đường thẳng $d$ bắt đầu rời khỏi tập phương án $M$ chính là đỉnh $B(3; 4)$.\nDo đó, giá trị lớn nhất của hàm mục tiêu $F$ đạt được tại $x = 3, y = 4$:\n$$F_{\\max} = 5 \\cdot 3 + 4 \\cdot 4 = 15 + 16 = 31$$",
      },
    ],
    conclusion: "Vậy giá trị lớn nhất của $F$ là 31.",
    correctAnswer: "31",
    practiceType: "numeric",
  },
  {
    id: "vd-4",
    number: 4,
    title: "Bài toán tìm tham số m trên miền nghiệm tứ giác",
    question:
      "Có bao nhiêu giá trị nguyên của tham số $m$ thuộc $[-20; 20]$ để bất phương trình $x - y + m \\le 0$ đúng với mọi cặp số $(x; y)$ thoả mãn hệ bất phương trình sau:\n$$\\begin{cases} -2x + y \\le 2 \\\\ -x + 2y \\le 4 \\\\ x + y \\le 5 \\\\ y \\ge 0 \\end{cases}$$",
    svgPath: "/tikz/cd01/cd01_fig_4.svg",
    altText: "Miền tứ giác ABCD chứa tham số m",
    caption: "Hình 4: Miền nghiệm tứ giác $ABCD$ với các điểm cực biên.",
    method:
      "Cô lập tham số: $x - y + m \\le 0 \\iff m \\le -x + y$. Để bất đẳng thức thỏa mãn với mọi điểm trên miền nghiệm thì $m \\le \\min F(x; y)$ với $F(x; y) = -x + y$.",
    steps: [
      {
        label: "Bước 1: Xác định tọa độ các đỉnh của miền tứ giác ABCD",
        content:
          "Miền nghiệm của hệ là miền tứ giác $ABCD$ với các đỉnh:\n- $A(-1; 0)$ (giao của $-2x + y = 2$ với trục hoành $y = 0$)\n- $B(5; 0)$ (giao của $x + y = 5$ với trục hoành $y = 0$)\n- $C(2; 3)$ (giao của $-x + 2y = 4$ và $x + y = 5$)\n- $D(0; 2)$ (giao của $-2x + y = 2$ và $-x + 2y = 4$)",
      },
      {
        label: "Bước 2: Khảo sát hàm mục tiêu F(x; y) = -x + y tại các đỉnh",
        content:
          "Tính giá trị của biểu thức $F(x; y) = -x + y$ tại 4 đỉnh cực biên:\n- Tại $A(-1; 0) \\Rightarrow F(A) = -(-1) + 0 = 1$\n- Tại $B(5; 0) \\Rightarrow F(B) = -5 + 0 = -5$\n- Tại $C(2; 3) \\Rightarrow F(C) = -2 + 3 = 1$\n- Tại $D(0; 2) \\Rightarrow F(D) = -0 + 2 = 2$",
      },
      {
        label: "Bước 3: Tìm điều kiện của m và đếm số giá trị nguyên",
        content:
          "Giá trị nhỏ nhất của $F(x; y)$ là:\n$$\\min_{(x;y) \\in ABCD} F(x; y) = -5 \\quad (\\text{đạt tại } B(5; 0))$$\nĐể $m \\le F(x; y)$ với mọi $(x; y) \\in ABCD$ thì:\n$$m \\le \\min F(x; y) \\iff m \\le -5$$\nKết hợp điều kiện $m \\in [-20; 20]$ và $m \\in \\mathbb{Z}$, ta có tập hợp các giá trị thỏa mãn:\n$$m \\in \\{-20; -19; -18; \\dots; -5\\}$$\nSố giá trị nguyên thỏa mãn là:\n$$-5 - (-20) + 1 = 16 \\text{ (giá trị)}$$",
      },
    ],
    conclusion: "Vậy có 16 giá trị nguyên của tham số $m$ thỏa mãn yêu cầu bài toán.",
    correctAnswer: "16",
    practiceType: "numeric",
  },
  {
    id: "vd-5",
    number: 5,
    title: "Mô hình quy hoạch sản xuất tối ưu lợi nhuận",
    question:
      "Một công ty sản xuất hai mẫu sản phẩm $A$ và $B$. Mỗi sản phẩm mẫu $A$ cần 9 giờ công để chế tạo và 1 giờ công để hoàn thiện. Mỗi sản phẩm mẫu $B$ cần 12 giờ công để chế tạo và 3 giờ công để hoàn thiện. Thời gian lao động tối đa ở các khâu chế tạo và hoàn thiện lần lượt là 180 giờ và 30 giờ. Công ty kiếm được lợi nhuận 80 nghìn đồng trên mỗi mẫu $A$ và 120 nghìn đồng trên mỗi mẫu $B$. Lợi nhuận tối đa công ty có thể thu được trong thời gian cho phép là bao nhiêu nghìn đồng?",
    svgPath: "/tikz/cd01/cd01_fig_5.svg",
    altText: "Miền phương án tứ giác OABC sản xuất mẫu A và B",
    caption: "Hình 5: Miền tứ giác phương án $OABC$ của bài toán sản xuất.",
    method:
      "Lập mô hình bài toán quy hoạch tuyến tính hai biến $x, y$ (số lượng từng mẫu sản phẩm), xác định miền phương án $M$ và tính giá trị của hàm mục tiêu lợi nhuận tại các đỉnh.",
    steps: [
      {
        label: "Bước 1: Thiết lập mô hình toán học",
        content:
          "Gọi $x, y$ lần lượt là số sản phẩm mẫu $A$ và mẫu $B$ dự kiến sản xuất ($x \\ge 0, y \\ge 0$).\n- Thời gian chế tạo: $9x + 12y \\le 180$\n- Thời gian hoàn thiện: $x + 3y \\le 30$\nHàm mục tiêu lợi nhuận (nghìn đồng):\n$$F(x; y) = 80x + 120y \\to \\max$$",
      },
      {
        label: "Bước 2: Xác định tọa độ các đỉnh của miền phương án",
        content:
          "Tập phương án $M$ trong mặt phẳng $Oxy$ là miền tứ giác $OABC$ với:\n- $O(0; 0)$\n- $A(0; 10)$ (giao của $x + 3y = 30$ với trục tung)\n- $B(12; 6)$ là giao điểm của hai đường thẳng:\n$$\\begin{cases} 9x + 12y = 180 \\\\ x + 3y = 30 \\end{cases} \\iff \\begin{cases} x = 12 \\\\ y = 6 \\end{cases}$$\n- $C(20; 0)$ (giao của $9x + 12y = 180$ với trục hoành)",
      },
      {
        label: "Bước 3: Tính giá trị hàm mục tiêu tại các đỉnh",
        content:
          "Tính giá trị của $F(x; y)$ tại 4 đỉnh:\n- $F(O) = 80(0) + 120(0) = 0$\n- $F(A) = 80(0) + 120(10) = 1200 \\text{ (nghìn đồng)}$\n- $F(B) = 80(12) + 120(6) = 960 + 720 = 1680 \\text{ (nghìn đồng)}$\n- $F(C) = 80(20) + 120(0) = 1600 \\text{ (nghìn đồng)}$",
      },
    ],
    conclusion:
      "Lợi nhuận tối đa công ty thu được là 1680 nghìn đồng khi sản xuất 12 sản phẩm mẫu $A$ và 6 sản phẩm mẫu $B$.",
    correctAnswer: "1680",
    practiceType: "numeric",
  },
  {
    id: "vd-6",
    number: 6,
    title: "Bài toán tối ưu canh tác nông nghiệp",
    question:
      "Bác An dự định trồng ngô và đậu xanh trên một mảnh đất có diện tích 6 ha. Nếu trồng 1 ha ngô thì cần 10 ngày công lao động và thu được 40 triệu đồng. Nếu trồng 1 ha đậu xanh thì cần 20 ngày công lao động và thu được 50 triệu đồng. Bác An thu được nhiều nhất bao nhiêu triệu đồng, biết bác An không thể trả tiền công quá 80 ngày lao động?",
    svgPath: "/tikz/cd01/cd01_fig_6.svg",
    altText: "Miền nghiệm tứ giác OABC canh tác nông nghiệp",
    caption: "Hình 6: Miền nghiệm tứ giác $OABC$ của bài toán canh tác.",
    method:
      "Lập hệ bất phương trình ràng buộc diện tích đất và số ngày công lao động. Khảo sát hàm mục tiêu thu nhập tại các đỉnh cực biên.",
    steps: [
      {
        label: "Bước 1: Thiết lập hệ điều kiện ràng buộc",
        content:
          "Gọi $x$ là số ha đất trồng ngô và $y$ là số ha đất trồng đậu xanh ($x \\ge 0, y \\ge 0$).\nTừ các giả thiết, ta có hệ bất phương trình ràng buộc:\n$$\\begin{cases} x + y \\le 6 \\quad (\\text{diện tích tối đa } 6\\text{ ha}) \\\\ 10x + 20y \\le 80 \\iff x + 2y \\le 8 \\quad (\\text{ngày công tối đa } 80) \\\\ x \\ge 0, \\ y \\ge 0 \\end{cases}$$\nHàm doanh thu cần tối đa hóa (đơn vị: triệu đồng):\n$$F(x; y) = 40x + 50y \\to \\max$$",
      },
      {
        label: "Bước 2: Xác định tọa độ các đỉnh của miền tứ giác OABC",
        content:
          "Miền nghiệm là tứ giác $OABC$ với:\n- $O(0; 0)$\n- $A(0; 4)$ (giao của $x + 2y = 8$ với trục tung)\n- $B(4; 2)$ là nghiệm của hệ phương trình:\n$$\\begin{cases} x + y = 6 \\\\ x + 2y = 8 \\end{cases} \\iff \\begin{cases} x = 4 \\\\ y = 2 \\end{cases}$$\n- $C(6; 0)$ (giao của $x + y = 6$ với trục hoành)",
      },
      {
        label: "Bước 3: Tính giá trị hàm mục tiêu tại các đỉnh",
        content:
          "Tính giá trị của $F(x; y)$ tại 4 đỉnh:\n- $F(O) = 40(0) + 50(0) = 0$\n- $F(A) = 40(0) + 50(4) = 200 \\text{ (triệu đồng)}$\n- $F(B) = 40(4) + 50(2) = 160 + 100 = 260 \\text{ (triệu đồng)}$\n- $F(C) = 40(6) + 50(0) = 240 \\text{ (triệu đồng)}$",
      },
    ],
    conclusion:
      "Vậy bác An thu được nhiều tiền nhất là 260 triệu đồng khi trồng 4 ha ngô và 2 ha đậu xanh.",
    correctAnswer: "260",
    practiceType: "numeric",
  },
  {
    id: "vd-7",
    number: 7,
    title: "Bài toán phân bổ nguyên liệu sản xuất hóa chất",
    question:
      "Một công ty sản xuất hai loại hóa chất $A$ và $B$ cần hai nguyên liệu thô $P$ và $Q$. Để sản xuất 1 đơn vị $A$ cần 3 đơn vị $P$ và 2 đơn vị $Q$. Để sản xuất 1 đơn vị $B$ cần 2 đơn vị $P$ và 5 đơn vị $Q$. Số lượng tối đa sẵn có của $P$ và $Q$ lần lượt là 120 và 160 đơn vị. Lợi nhuận bán 1 đơn vị $A$ là 35 nghìn đồng, 1 đơn vị $B$ là 40 nghìn đồng. Tính lợi nhuận tối đa công ty có thể thu được (đơn vị nghìn đồng, làm tròn đến hàng đơn vị).",
    altText: "Bảng số liệu phân bổ nguyên liệu hóa chất P và Q",
    caption: "Bảng định mức nguyên liệu thô $P, Q$ để sản xuất hóa chất $A, B$.",
    method:
      "Lập hệ bất phương trình theo bảng định mức nguyên liệu thô, tìm tọa độ giao điểm giữa các đường ràng buộc và xác định lợi nhuận lớn nhất tại các điểm cực biên.",
    steps: [
      {
        label: "Bước 1: Thiết lập hệ điều kiện ràng buộc",
        content:
          "Gọi $x, y$ lần lượt là số đơn vị hóa chất $A$ và $B$ sản xuất ($x \\ge 0, y \\ge 0$).\nTừ bảng định mức nguyên liệu, ta có hệ bất phương trình:\n$$\\begin{cases} 3x + 2y \\le 120 \\quad (\\text{nguyên liệu thô } P) \\\\ 2x + 5y \\le 160 \\quad (\\text{nguyên liệu thô } Q) \\\\ x \\ge 0, \\ y \\ge 0 \\end{cases}$$\nHàm lợi nhuận thu được (nghìn đồng):\n$$Z = 35x + 40y \\to \\max$$",
      },
      {
        label: "Bước 2: Tìm tọa độ các đỉnh của miền phương án",
        content:
          "Miền phương án là miền đa giác giới hạn bởi các đường biên:\n- Gốc tọa độ: $(0; 0)$\n- Giao với trục tung: $x = 0 \\Rightarrow 5y = 160 \\iff y = 32 \\Rightarrow (0; 32)$\n- Giao với trục hoành: $y = 0 \\Rightarrow 3x = 120 \\iff x = 40 \\Rightarrow (40; 0)$\n- Giao điểm của hai đường thẳng $3x + 2y = 120$ và $2x + 5y = 160$:\n$$\\begin{cases} 3x + 2y = 120 \\\\ 2x + 5y = 160 \\end{cases} \\iff \\begin{cases} x = \\frac{280}{11} \\\\ y = \\frac{240}{11} \\end{cases}$$",
      },
      {
        label: "Bước 3: So sánh lợi nhuận tại các điểm cực biên",
        content:
          "Tính giá trị của $Z$ tại các đỉnh:\n- Tại $(0; 32) \\Rightarrow Z = 40(32) = 1280 \\text{ (nghìn đồng)}$\n- Tại $(40; 0) \\Rightarrow Z = 35(40) = 1400 \\text{ (nghìn đồng)}$\n- Tại $\\left(\\frac{280}{11}; \\frac{240}{11}\\right)$:\n$$Z = 35 \\cdot \\frac{280}{11} + 40 \\cdot \\frac{240}{11} = \\frac{9800 + 9600}{11} = \\frac{19400}{11} \\approx 1763.64 \\text{ (nghìn đồng)}$$",
      },
    ],
    conclusion:
      "Làm tròn đến hàng đơn vị, lợi nhuận tối đa công ty có thể thu được là 1764 nghìn đồng.",
    correctAnswer: "1764",
    practiceType: "numeric",
  },
  {
    id: "vd-8",
    number: 8,
    title: "Bài toán pha chế tối ưu trên miền ngũ giác",
    question:
      "Trong một cuộc thi pha chế, hai đội $A, B$ được sử dụng tối đa $24\\text{ g}$ hương liệu, $9\\text{ lít}$ nước và $210\\text{ g}$ đường để pha chế nước cam và nước táo. Để pha chế $1\\text{ lít}$ nước cam cần $30\\text{ g}$ đường, $1\\text{ lít}$ nước và $1\\text{ g}$ hương liệu; $1\\text{ lít}$ nước táo cần $10\\text{ g}$ đường, $1\\text{ lít}$ nước và $4\\text{ g}$ hương liệu. Mỗi lít nước cam nhận được $60$ điểm thưởng, mỗi lít nước táo nhận được $80$ điểm thưởng. Đội $A$ pha chế được $x$ lít nước cam và $y$ lít nước táo và giành được điểm thưởng cao nhất. Hiệu số $x - y$ là:",
    svgPath: "/tikz/cd01/cd01_fig_8.svg",
    altText: "Miền ngũ giác OBCDE pha chế nước cam và nước táo",
    caption: "Hình 8: Miền ngũ giác phương án pha chế $OBCDE$.",
    method:
      "Thiết lập hệ bất phương trình theo 3 yếu tố nguyên liệu (đường, nước, hương liệu), xác định tọa độ các đỉnh của miền ngũ giác và tìm cực trị hàm mục tiêu tại các điểm cực biên.",
    steps: [
      {
        label: "Bước 1: Thiết lập hệ điều kiện ràng buộc",
        content:
          "Gọi $x, y$ lần lượt là số lít nước cam và nước táo mà đội $A$ pha chế ($x \\ge 0, y \\ge 0$).\nTừ các dữ kiện đề bài, ta có hệ bất phương trình:\n$$\\begin{cases} x \\ge 0, \\ y \\ge 0 \\\\ 30x + 10y \\le 210 \\iff 3x + y \\le 21 \\quad (\\text{đường}) \\\\ x + y \\le 9 \\quad (\\text{nước}) \\\\ x + 4y \\le 24 \\quad (\\text{hương liệu}) \\end{cases}$$\nHàm điểm thưởng cần tối đa hóa:\n$$P(x; y) = 60x + 80y \\to \\max$$",
      },
      {
        label: "Bước 2: Xác định tọa độ 5 đỉnh của miền ngũ giác OBCDE",
        content:
          "Miền nghiệm là miền ngũ giác $OBCDE$ với tọa độ các đỉnh:\n- $O(0; 0)$\n- $B(0; 6)$ (giao của $x + 4y = 24$ với trục tung)\n- $C(4; 5)$ (giao của $x + 4y = 24$ và $x + y = 9$)\n- $D(6; 3)$ (giao của $x + y = 9$ và $3x + y = 21$)\n- $E(7; 0)$ (giao của $3x + y = 21$ với trục hoành)",
      },
      {
        label: "Bước 3: Tính giá trị điểm thưởng tại từng đỉnh",
        content:
          "Thay lần lượt tọa độ các đỉnh vào hàm mục tiêu $P(x; y)$:\n- $P(O) = 0$\n- $P(B) = 60(0) + 80(6) = 480$\n- $P(C) = 60(4) + 80(5) = 240 + 400 = 640$\n- $P(D) = 60(6) + 80(3) = 360 + 240 = 600$\n- $P(E) = 60(7) + 80(0) = 420$\nĐiểm thưởng cao nhất là $640$ đạt được tại $C(4; 5) \\Rightarrow x = 4, y = 5$.\nDo đó hiệu số cần tìm là:\n$$x - y = 4 - 5 = -1$$",
      },
    ],
    conclusion: "Vậy $x - y = -1$. Chọn đáp án C.",
    correctAnswer: "C",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$1$" },
      { key: "B", text: "$3$" },
      { key: "C", text: "$-1$" },
      { key: "D", text: "$-6$" },
    ],
  },
  {
    id: "vd-9",
    number: 9,
    title: "Tối ưu chi phí bữa ăn dinh dưỡng 4 người",
    question:
      "Trong một cuộc thi về \"bữa ăn dinh dưỡng\", ban tổ chức yêu cầu để đảm bảo lượng dinh dưỡng hằng ngày thì mỗi gia đình có 4 thành viên cần ít nhất 900 đơn vị protein và 400 đơn vị lipid trong thức ăn hằng ngày. Mỗi kg thịt bò chứa 800 đơn vị protein và 200 đơn vị lipid; 1 kg thịt heo chứa 600 đơn vị protein và 400 đơn vị lipid. Biết rằng người nội trợ chỉ được chi tối đa 200 ngàn đồng để mua thịt. Giá 1 kg thịt bò là 200 ngàn đồng, 1 kg thịt heo là 100 ngàn đồng. Chi phí thấp nhất cho khẩu phần thức ăn mà vẫn đảm bảo đủ chất dinh dưỡng là bao nhiêu ngàn đồng?",
    svgPath: "/tikz/cd01/cd01_fig_9.svg",
    altText: "Miền nghiệm tứ giác ABCD bài toán dinh dưỡng",
    caption: "Hình 9: Miền tứ giác phương án $ABCD$ của bài toán dinh dưỡng.",
    method:
      "Lập hệ bất phương trình theo điều kiện đủ protein, đủ lipid và không vượt quá ngân sách. Xác định miền nghiệm tứ giác và tìm giá trị nhỏ nhất của hàm chi phí tại các điểm cực biên.",
    steps: [
      {
        label: "Bước 1: Thiết lập mô hình toán học",
        content:
          "Gọi $x$ là số kg thịt bò, $y$ là số kg thịt heo cần mua ($x \\ge 0, y \\ge 0$).\nTừ giả thiết, ta có hệ bất phương trình ràng buộc:\n$$\\begin{cases} 200x + 100y \\le 200 \\iff 2x + y \\le 2 \\quad (\\text{ngân sách}) \\\\ 200x + 400y \\ge 400 \\iff x + 2y \\ge 2 \\quad (\\text{lipid}) \\\\ 800x + 600y \\ge 900 \\iff 8x + 6y \\ge 9 \\quad (\\text{protein}) \\\\ x \\ge 0, \\ y \\ge 0 \\end{cases}$$\nHàm chi phí cần tối thiểu hóa (ngàn đồng):\n$$f(x; y) = 200x + 100y \\to \\min$$",
      },
      {
        label: "Bước 2: Xác định tọa độ các đỉnh của miền tứ giác ABCD",
        content:
          "Miền nghiệm là miền tứ giác $ABCD$ với:\n- $A(0.6; 0.7)$ là giao của $8x + 6y = 9$ và $x + 2y = 2$\n- $B(0; 1.5)$ là giao của $8x + 6y = 9$ với trục tung $Oy$\n- $C(0; 2)$ là giao của $2x + y = 2$ với trục tung $Oy$\n- $D\\left(\\frac{2}{3}; \\frac{2}{3}\\right)$ là giao của $2x + y = 2$ và $x + 2y = 2$",
      },
      {
        label: "Bước 3: Tính giá trị chi phí f(x; y) tại các đỉnh",
        content:
          "Tính giá trị của $f(x; y) = 200x + 100y$ tại các đỉnh:\n- Tại $A(0.6; 0.7) \\Rightarrow f(A) = 200(0.6) + 100(0.7) = 120 + 70 = 190 \\text{ (ngàn đồng)}$\n- Tại $B(0; 1.5) \\Rightarrow f(B) = 200(0) + 100(1.5) = 150 \\text{ (ngàn đồng)}$\n- Tại $C(0; 2) \\Rightarrow f(C) = 200(0) + 100(2) = 200 \\text{ (ngàn đồng)}$\n- Tại $D\\left(\\frac{2}{3}; \\frac{2}{3}\\right) \\Rightarrow f(D) = 200\\left(\\frac{2}{3}\\right) + 100\\left(\\frac{2}{3}\\right) = 200 \\text{ (ngàn đồng)}$",
      },
    ],
    conclusion:
      "Chi phí thấp nhất là 150 ngàn đồng (đạt tại $B(0; 1.5)$, nghĩa là mua 0 kg thịt bò và 1.5 kg thịt heo).",
    correctAnswer: "150",
    practiceType: "numeric",
  },
];

export function ChuyenDe01InteractiveView() {
  const [layoutMode, setLayoutMode] = useState<"studio" | "reader">("studio");
  const [activeTab, setActiveTab] = useState<"all" | "theory" | "examples">("all");
  const [activeExIdx, setActiveExIdx] = useState<number>(0);
  const [solvedMap, setSolvedMap] = useState<Record<number, boolean>>({});
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [theoryFilter, setTheoryFilter] = useState<"all" | "1" | "2" | "3" | "4">("all");

  const currentExample = EXAMPLES_DATA[activeExIdx] || EXAMPLES_DATA[0];

  const handleExampleSolved = (exNumber: number) => {
    setSolvedMap((prev) => ({ ...prev, [exNumber]: true }));
  };

  const navigateExample = (delta: number) => {
    const nextIdx = activeExIdx + delta;
    if (nextIdx >= 0 && nextIdx < EXAMPLES_DATA.length) {
      setActiveExIdx(nextIdx);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Studio Master Toolbar: Mode Switcher, Node Progress & Formula Drawer */}
      <div className="rounded-3xl bg-white border border-slate-200/90 shadow-2xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider">
              CHUYÊN ĐỀ 01
            </span>
            <span className="text-xs text-slate-500 font-bold hidden sm:inline">
              Bất phương trình & Quy hoạch tuyến tính
            </span>
          </div>

          {/* Action buttons: Mode Switcher & Formula Drawer */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLayoutMode("studio")}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  layoutMode === "studio"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ⚡ Split Studio
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode("reader")}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  layoutMode === "reader"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                📖 Reader View
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsDrawerOpen(!isDrawerOpen)}
              className="px-3.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50/80 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Sổ tay</span>
            </button>
          </div>
        </div>

        {/* Node Progress Timeline Bar */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0">
              Lộ trình bài học:
            </span>
            <div className="flex items-center gap-1.5">
              {/* 4 Theory Nodes */}
              {[1, 2, 3, 4].map((tNum) => (
                <button
                  key={`theory-${tNum}`}
                  type="button"
                  onClick={() => {
                    setLayoutMode("studio");
                    setTheoryFilter(tNum.toString() as any);
                  }}
                  className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs transition-all cursor-pointer ${
                    theoryFilter === tNum.toString()
                      ? "bg-blue-600 text-white ring-2 ring-blue-500/40 shadow-xs"
                      : "bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200/60"
                  }`}
                  title={`Lý thuyết mục ${tNum}`}
                >
                  L{tNum}
                </button>
              ))}

              <span className="w-px h-4 bg-slate-200 mx-1 shrink-0" />

              {/* 9 Example Nodes */}
              {EXAMPLES_DATA.map((ex, idx) => {
                const isCurrent = idx === activeExIdx && layoutMode === "studio";
                const isSolved = solvedMap[ex.number];
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      setLayoutMode("studio");
                      setActiveExIdx(idx);
                    }}
                    className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs transition-all cursor-pointer ${
                      isSolved
                        ? "bg-emerald-600 text-white shadow-xs"
                        : isCurrent
                        ? "bg-blue-600 text-white ring-2 ring-blue-500/40 shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 border border-slate-200/80"
                    }`}
                    title={`Ví dụ ${ex.number}: ${ex.title}${isSolved ? " (Đã hoàn thành)" : ""}`}
                  >
                    {isSolved ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : ex.number}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-500 shrink-0">
            <span>
              Đã xong:{" "}
              <strong className="text-emerald-600 font-bold">
                {Object.keys(solvedMap).length}
              </strong>
              /9 câu
            </span>
          </div>
        </div>
      </div>

      {/* Slide-out Quick Formula Drawer */}
      {isDrawerOpen && (
        <div className="rounded-3xl bg-gradient-to-br from-blue-50/90 to-indigo-50/80 border border-blue-200/90 p-5 sm:p-6 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-blue-200/60 pb-3">
            <h4 className="font-bold text-blue-900 text-sm sm:text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Sổ Tay Công Thức & Kỹ Thuật Giải Nhanh HSA (Phòng Thi)
            </h4>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 px-2.5 py-1 rounded-lg bg-white/80 border border-slate-200 cursor-pointer"
            >
              Đóng [✕]
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-white border border-blue-100 shadow-2xs space-y-1.5">
              <span className="font-bold text-blue-950 block">1. Định lí Cực biên</span>
              <div className="text-slate-600 leading-relaxed">
                <MathText text="Hàm số bậc nhất $F(x; y) = ax + by$ trên miền đa giác lồi đóng luôn đạt $\max$ và $\min$ tại các đỉnh của đa giác." />
              </div>
              <div className="text-blue-900 bg-blue-50 p-1.5 rounded-lg border border-blue-100 text-center font-bold">
                <MathText text="$F_{\max} = \max\{F(A), F(B), F(C)\}$" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-blue-100 shadow-2xs space-y-1.5">
              <span className="font-bold text-blue-950 block">2. Tọa độ giao điểm 2 đường biên</span>
              <div className="text-slate-600 leading-relaxed">
                <MathText text="Giải hệ 2 phương trình bậc nhất 2 ẩn bằng định thức Cramer hoặc máy tính Casio FX-580VNX:" />
              </div>
              <div className="text-blue-900 bg-blue-50 p-1.5 rounded-lg border border-blue-100 text-center font-bold">
                <MathText text="$x = \frac{D_x}{D}; \quad y = \frac{D_y}{D}$" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-blue-100 shadow-2xs space-y-1.5">
              <span className="font-bold text-blue-950 block">3. Tính diện tích đa giác bù trừ</span>
              <div className="text-slate-600 leading-relaxed">
                <MathText text="Kéo dài cạnh cắt các trục tọa độ để chia diện tích tứ giác thành hiệu diện tích của hai tam giác vuông." />
              </div>
              <div className="text-blue-900 bg-blue-50 p-1.5 rounded-lg border border-blue-100 text-center font-bold">
                <MathText text="$S_{OAIC} = S_{\triangle AOE} - S_{\triangle CIE}$" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 1: SPLIT STUDIO WORKSPACE (DEFAULT) */}
      {layoutMode === "studio" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Core Theory Hub (5 cols) */}
          <aside className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs space-y-5 max-h-[820px] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm sm:text-base">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>Lý Thuyết Cốt Lõi</span>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setTheoryFilter("all")}
                  className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer transition-all ${
                    theoryFilter === "all"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Tất cả
                </button>
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setTheoryFilter(n.toString() as any)}
                    className={`w-6 h-6 rounded-lg font-bold cursor-pointer transition-all ${
                      theoryFilter === n.toString()
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Section 1 */}
            {(theoryFilter === "all" || theoryFilter === "1") && (
              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                <span className="w-5 h-5 rounded-md bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                  1
                </span>
                <h4 className="font-bold text-slate-900 text-sm">
                  Bất phương trình bậc nhất hai ẩn
                </h4>
                <div className="text-xs text-slate-700 leading-relaxed space-y-1.5">
                  <div>
                    <MathText text="Dạng tổng quát: $ax + by \le c$ ($ax + by \ge c, ax + by < c, ax + by > c$), với $a^2 + b^2 \ne 0$." />
                  </div>
                  <div>
                    <MathText text="Cặp số $(x_0; y_0)$ thỏa mãn bất đẳng thức là một nghiệm của bất phương trình." />
                  </div>
                </div>
              </div>
            )}

            {/* Section 2 */}
            {(theoryFilter === "all" || theoryFilter === "2") && (
              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                <span className="w-5 h-5 rounded-md bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <h4 className="font-bold text-slate-900 text-sm">
                  Biểu diễn miền nghiệm bờ d
                </h4>
                <div className="text-xs text-slate-700 leading-relaxed space-y-1.5">
                  <div>
                    <MathText text="Đường thẳng bờ $d: ax + by = c$ chia mặt phẳng tọa độ $Oxy$ thành hai nửa mặt phẳng." />
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-950 text-xs">
                    <strong className="block mb-1 text-amber-900">Mẹo thử điểm O(0; 0):</strong>
                    <MathText text="Nếu $c \ne 0$, thay $(0; 0)$ vào biểu thức $ax + by = 0$. So sánh $0$ với $c$ để xác định ngay nửa mặt phẳng nghiệm mà không cần vẽ hình phức tạp." />
                  </div>
                </div>
              </div>
            )}

            {/* Section 3 */}
            {(theoryFilter === "all" || theoryFilter === "3") && (
              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-2">
                <span className="w-5 h-5 rounded-md bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                  3
                </span>
                <h4 className="font-bold text-slate-900 text-sm">
                  Hệ bất phương trình bậc nhất hai ẩn
                </h4>
                <div className="text-xs text-slate-700 leading-relaxed">
                  <MathText text="Miền nghiệm của hệ là phần giao nhau của các miền nghiệm thành phần, thường tạo thành một miền đa giác (tam giác, tứ giác, ngũ giác...)." />
                </div>
              </div>
            )}

            {/* Section 4 */}
            {(theoryFilter === "all" || theoryFilter === "4") && (
              <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-2.5">
                <div className="flex items-center gap-2 text-blue-900 font-bold text-xs">
                  <span className="w-5 h-5 rounded-md bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                    4
                  </span>
                  <span>Định lí Cực biên (Nguyên lí then chốt HSA)</span>
                </div>
                <div className="text-xs text-blue-950 leading-relaxed">
                  <MathText text="Hàm mục tiêu $F = ax + by$ trên miền đa giác đóng luôn đạt $\max$ và $\min$ tại một trong các đỉnh của đa giác đó." />
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-blue-200 text-center font-bold text-blue-900 text-xs">
                  <MathText text="$$F_{\max} = \max\{F(A), F(B), F(C), \dots\}$$" />
                </div>
              </div>
            )}
          </aside>

          {/* RIGHT COLUMN: Active Example Interactive Solver (7 cols) */}
          <main className="lg:col-span-7 space-y-4">
            <ExampleCard
              key={currentExample.id}
              {...currentExample}
              onSolved={() => handleExampleSolved(currentExample.number)}
              onNext={
                activeExIdx < EXAMPLES_DATA.length - 1
                  ? () => navigateExample(1)
                  : undefined
              }
              onPrev={activeExIdx > 0 ? () => navigateExample(-1) : undefined}
              currentIndex={activeExIdx + 1}
              totalCount={EXAMPLES_DATA.length}
            />
          </main>
        </div>
      )}

      {/* MODE 2: CLASSIC READER VIEW */}
      {layoutMode === "reader" && (
        <div className="space-y-10 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-2xs">
          {/* Editorial Header */}
          <div className="border-b border-slate-200/90 pb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
              Bất Phương Trình & Hệ Bất Phương Trình Bậc Nhất Hai Ẩn
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed">
              <MathText text="Giáo trình toàn phần gồm 4 mục lý thuyết chuyên sâu và trọn vẹn 9 ví dụ mẫu chuẩn hóa ĐGNL HSA." />
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "all"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Tất cả (Lý thuyết + 9 Ví dụ)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("theory")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "theory"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Chỉ xem Lý thuyết
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("examples")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "examples"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Chỉ xem 9 Ví dụ Mẫu
              </button>
            </div>
          </div>

          {/* Section 1-4 */}
          {(activeTab === "all" || activeTab === "theory") && (
            <section className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b pb-2">
                <BookOpen className="w-5 h-5 text-blue-600" /> I. Lý Thuyết Trọng Tâm
              </h3>
              {/* Sec 1 */}
              <div id="sec-1" className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-3">
                <h4 className="font-bold text-slate-900 text-base">1. Bất phương trình bậc nhất hai ẩn</h4>
                <div className="space-y-2 text-slate-700 text-sm leading-relaxed">
                  <MathText text="Dạng tổng quát: $ax + by \le c$ ($ax + by \ge c, ax + by < c, ax + by > c$), với $a^2 + b^2 \ne 0$." />
                  <div className="p-3 bg-white rounded-xl border text-center font-bold text-sm">
                    <MathText text="$$ax + by \le c$$" />
                  </div>
                </div>
              </div>
              {/* Sec 2 */}
              <div id="sec-2" className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-3">
                <h4 className="font-bold text-slate-900 text-base">2. Biểu diễn miền nghiệm bờ d</h4>
                <div className="space-y-2 text-slate-700 text-sm leading-relaxed">
                  <MathText text="Đường thẳng bờ $d: ax + by = c$ chia mặt phẳng Oxy thành hai nửa mặt phẳng. Dùng điểm $O(0;0)$ để xác định nửa mặt phẳng nghiệm." />
                </div>
              </div>
              {/* Sec 3 */}
              <div id="sec-3" className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-3">
                <h4 className="font-bold text-slate-900 text-base">3. Hệ bất phương trình bậc nhất hai ẩn</h4>
                <div className="space-y-2 text-slate-700 text-sm leading-relaxed">
                  <MathText text="Miền nghiệm của hệ là phần giao nhau của các miền nghiệm thành phần, thường là miền đa giác." />
                </div>
              </div>
              {/* Sec 4 */}
              <div id="sec-4" className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-3">
                <h4 className="font-bold text-slate-900 text-base">4. Bài toán Quy hoạch tuyến tính & Định lí Cực biên</h4>
                <div className="p-4 bg-blue-50/80 rounded-xl border border-blue-200 text-sm text-blue-950 font-medium">
                  <MathText text="Hàm số mục tiêu $F = ax + by$ luôn đạt giá trị lớn nhất và giá trị nhỏ nhất tại một trong các đỉnh của miền đa giác đóng $M$." />
                </div>
              </div>
            </section>
          )}

          {/* All 9 examples stacked */}
          {(activeTab === "all" || activeTab === "examples") && (
            <section className="space-y-8">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b pb-2">
                <Target className="w-5 h-5 text-blue-600" /> II. Hệ Thống 9 Ví Dụ Mẫu
              </h3>
              <div className="space-y-8">
                {EXAMPLES_DATA.map((example) => (
                  <ExampleCard
                    key={example.id}
                    {...example}
                    onSolved={() => handleExampleSolved(example.number)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

interface ExampleCardProps extends ExampleData {
  onSolved?: (num: number) => void;
  onNext?: () => void;
  onPrev?: () => void;
  currentIndex?: number;
  totalCount?: number;
}

function ExampleCard({
  id,
  number,
  title,
  question,
  svgPath,
  altText,
  caption,
  method,
  steps,
  conclusion,
  correctAnswer,
  practiceType,
  mcqOptions = [],
  onSolved,
  onNext,
  onPrev,
  currentIndex,
  totalCount,
}: ExampleCardProps) {
  const [showSolution, setShowSolution] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [selectedMcq, setSelectedMcq] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);

  const handleCheckAnswer = () => {
    if (practiceType === "numeric") {
      const trimmed = userAnswer.trim();
      if (!trimmed) return;
      if (trimmed === correctAnswer) {
        setFeedback("correct");
        onSolved?.(number);
      } else {
        setFeedback("incorrect");
      }
    } else if (practiceType === "mcq") {
      if (!selectedMcq) return;
      if (selectedMcq.toUpperCase() === correctAnswer.toUpperCase()) {
        setFeedback("correct");
        onSolved?.(number);
      } else {
        setFeedback("incorrect");
      }
    }
  };

  const handleReset = () => {
    setUserAnswer("");
    setSelectedMcq(null);
    setFeedback(null);
  };

  return (
    <article
      id={id}
      className="rounded-3xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden transition-all duration-300 hover:shadow-sm"
    >
      {/* Header */}
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-2xs">
            {number}
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            Ví dụ {number}: {title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase font-bold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200/60">
            {practiceType === "mcq" ? "TRẮC NGHIỆM 4 LỰA CHỌN" : "ĐIỀN ĐÁP SỐ NGẮN"}
          </span>

          {(onPrev || onNext) && (
            <div className="flex items-center gap-1 ml-2">
              <button
                type="button"
                onClick={onPrev}
                disabled={!onPrev}
                className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                title="Ví dụ trước"
              >
                <ArrowRight className="w-3.5 h-3.5 rotate-180" />
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={!onNext}
                className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                title="Ví dụ sau"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-6 sm:p-8 space-y-6">
        {/* Question Text */}
        <div className="text-slate-800 leading-relaxed text-[15px] sm:text-[16px]">
          <MathText text={question} />
        </div>

        {/* MCQ Choices if applicable */}
        {practiceType === "mcq" && mcqOptions.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {mcqOptions.map((opt) => {
              const isSelected = selectedMcq === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setSelectedMcq(opt.key);
                    setFeedback(null);
                  }}
                  className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-blue-50 border-blue-500 text-blue-900 font-bold ring-2 ring-blue-500/20"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50/60"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                      isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {opt.key}
                  </span>
                  <span className="flex-1 text-sm">
                    <MathText text={opt.text} />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* TikZ Graphic Figure (LaTeX TikZ SVG) */}
        {svgPath && (
          <figure className="my-6 p-4 sm:p-6 bg-slate-50/80 rounded-2xl border border-slate-200/90 flex flex-col items-center">
            <div className="w-full flex justify-center overflow-x-auto py-2">
              <img
                src={svgPath}
                alt={altText}
                className="max-h-[360px] w-auto drop-shadow-2xs rounded-lg"
              />
            </div>
            {caption && (
              <figcaption className="text-xs font-semibold text-slate-500 mt-3 text-center">
                <MathText text={caption} />
              </figcaption>
            )}
          </figure>
        )}

        {/* Interactive Practice Box */}
        <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Thử sức:
            </span>
            {practiceType === "numeric" ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Nhập đáp số..."
                  value={userAnswer}
                  onChange={(e) => {
                    setUserAnswer(e.target.value);
                    setFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCheckAnswer();
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 w-36 bg-white text-slate-900"
                />
              </div>
            ) : (
              <span className="text-xs text-slate-500 italic">
                {selectedMcq ? `Đã chọn: ${selectedMcq}` : "Chọn một đáp án A, B, C, D ở trên"}
              </span>
            )}

            <button
              type="button"
              onClick={handleCheckAnswer}
              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Kiểm tra
            </button>

            {(userAnswer || selectedMcq) && (
              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors"
                title="Làm lại"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Feedback message */}
          {feedback === "correct" && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Chính xác! Chúc mừng bạn.</span>
            </div>
          )}
          {feedback === "incorrect" && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-lg border border-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>Chưa chính xác. Xem lời giải chi tiết bên dưới nhé!</span>
            </div>
          )}
        </div>

        {/* Accordion: Lời giải chi tiết chuẩn HSA */}
        <div className="border border-slate-200/80 rounded-2xl overflow-hidden mt-4">
          <button
            type="button"
            onClick={() => setShowSolution(!showSolution)}
            className="w-full p-4 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-left transition-colors cursor-pointer"
          >
            <span className="text-sm font-bold text-blue-700 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              {showSolution ? "Ẩn lời giải chi tiết" : "Xem lời giải chi tiết (Quy chuẩn 3 bước HSA)"}
            </span>
            {showSolution ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {showSolution && (
            <div className="p-6 bg-white space-y-5 text-[15px] text-slate-700 border-t border-slate-200/80">
              {/* Method */}
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-blue-900 block">
                  Phương pháp giải:
                </span>
                <div className="text-sm text-blue-950 font-medium leading-relaxed">
                  <MathText text={method} />
                </div>
              </div>

              {/* Steps (Anti-cramped: each step on its own block with clear spacing) */}
              <div className="space-y-4">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 block">
                  Các bước biến đổi chi tiết:
                </span>
                {steps.map((st, sIdx) => (
                  <div
                    key={sIdx}
                    className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/70 space-y-2"
                  >
                    <span className="text-xs font-bold text-blue-700 block uppercase">
                      {st.label}
                    </span>
                    <div className="text-slate-800 leading-relaxed space-y-2">
                      <MathText text={st.content} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Conclusion */}
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-sm font-bold text-emerald-950 leading-relaxed">
                  <MathText text={conclusion} />
                </div>
              </div>
            </div>
          )}
        </div>

        {onNext && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
            >
              <span>Ví dụ tiếp theo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
