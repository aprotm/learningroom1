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
  ShieldCheck,
  TrendingUp,
  Activity,
  Table as TableIcon,
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";

export interface ExampleData {
  id: string;
  number: number;
  title: string;
  question: string;
  questionTable?: {
    headers: string[];
    rows: string[][];
  };
  svgPath?: string;
  altText?: string;
  caption?: string;
  solutionSvgPath?: string;
  solutionAltText?: string;
  solutionCaption?: string;
  method: string;
  steps: { label: string; content: string }[];
  conclusion: string;
  correctAnswer: string;
  practiceType: "numeric" | "mcq";
  mcqOptions?: { key: string; text: string }[];
}

export const EXAMPLES_DATA_CD02: ExampleData[] = [
  {
    id: "vd-1",
    number: 1,
    title: "Xác định parabol qua giao điểm với Oy và hoành độ đỉnh",
    question:
      "Xác định phương trình parabol $(P): y = 3x^2 + bx + c$, biết rằng $(P)$ cắt trục tung $Oy$ tại điểm có tung độ bằng $7$ và đỉnh của parabol có hoành độ bằng $-3$.",
    method:
      "Thay tọa độ giao điểm với trục tung để xác định hệ số tự do $c$. Dùng công thức hoành độ đỉnh $x_I = -\\frac{b}{2a}$ để tìm hệ số $b$.",
    steps: [
      {
        label: "Bước 1: Tìm hệ số tự do c từ giao điểm với trục tung",
        content:
          "Parabol $(P): y = 3x^2 + bx + c$ cắt trục tung $Oy$ tại điểm có tung độ bằng $7$, tức là đồ thị đi qua điểm $(0; 7)$:\n$$7 = 3 \\cdot 0^2 + b \\cdot 0 + c \\iff c = 7$$",
      },
      {
        label: "Bước 2: Tìm hệ số b từ hoành độ đỉnh",
        content:
          "Hàm số có hệ số cao nhất $a = 3$.\nĐỉnh của parabol có hoành độ bằng $-3$:\n$$x_I = -\\frac{b}{2a} = -3 \\iff -\\frac{b}{2 \\cdot 3} = -3 \\iff -\\frac{b}{6} = -3 \\iff b = 18$$",
      },
      {
        label: "Bước 3: Viết phương trình parabol hoàn chỉnh",
        content:
          "Thay $b = 18$ và $c = 7$ vào công thức tổng quát của parabol:\n$$(P): y = 3x^2 + 18x + 7$$",
      },
    ],
    conclusion: "Vậy phương trình parabol là $y = 3x^2 + 18x + 7$. Chọn đáp án A.",
    correctAnswer: "A",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$y = 3x^2 + 18x + 7$" },
      { key: "B", text: "$y = 3x^2 - 18x + 7$" },
      { key: "C", text: "$y = 3x^2 + 9x + 7$" },
      { key: "D", text: "$y = 3x^2 - 6x + 7$" },
    ],
  },
  {
    id: "vd-2",
    number: 2,
    title: "Tính tích hai hệ số ab khi biết điểm đi qua và tung độ đỉnh",
    question:
      "Biết rằng parabol $(P): y = ax^2 + bx + 2$ (với điều kiện $a > 1$) đi qua điểm $M(-1; 6)$ và có tung độ đỉnh bằng $-\\frac{1}{4}$. Tính giá trị của tích $P = ab$.",
    method:
      "Thiết lập hệ phương trình gồm điều kiện điểm $M$ thuộc parabol và công thức tung độ đỉnh $y_I = -\\frac{\\Delta}{4a}$. Khử $b$ theo $a$, giải phương trình bậc hai đối với $a$ và đối chiếu điều kiện $a > 1$.",
    steps: [
      {
        label: "Bước 1: Khai thác điều kiện parabol đi qua điểm M(-1; 6)",
        content:
          "Điểm $M(-1; 6) \\in (P)$ nên tọa độ của $M$ thỏa mãn phương trình hàm số:\n$$6 = a(-1)^2 + b(-1) + 2 \\iff 6 = a - b + 2 \\iff b = a - 4$$",
      },
      {
        label: "Bước 2: Khai thác điều kiện tung độ đỉnh y_I = -1/4",
        content:
          "Tung độ đỉnh của parabol được xác định bởi công thức:\n$$y_I = -\\frac{\\Delta}{4a} = -\\frac{b^2 - 4ac}{4a}$$\nVới $c = 2$, ta có:\n$$-\\frac{b^2 - 8a}{4a} = -\\frac{1}{4} \\iff \\frac{b^2 - 8a}{a} = 1 \\iff b^2 - 8a = a \\iff b^2 = 9a$$",
      },
      {
        label: "Bước 3: Giải phương trình tìm a và b, tính tích P = ab",
        content:
          "Thế $b = a - 4$ vào phương trình $b^2 = 9a$:\n$$(a - 4)^2 = 9a \\iff a^2 - 8a + 16 = 9a \\iff a^2 - 17a + 16 = 0$$\nPhương trình có hai nghiệm:\n$$\\begin{bmatrix} a = 1 \\\\ a = 16 \\end{bmatrix}$$\nVì giả thiết yêu cầu $a > 1$ nên ta loại $a = 1$, nhận $a = 16$.\nSuy ra:\n$$b = a - 4 = 16 - 4 = 12$$\nDo đó giá trị của tích $P = ab$ là:\n$$P = 16 \\cdot 12 = 192$$",
      },
    ],
    conclusion: "Vậy giá trị của tích $P = ab = 192$.",
    correctAnswer: "192",
    practiceType: "numeric",
  },
  {
    id: "vd-3",
    number: 3,
    title: "Tìm tham số p để tập giá trị hàm số là nửa khoảng [0; +vô cùng)",
    question:
      "Tìm tất cả các giá trị của tham số $p$ để hàm số $f(x) = (p - 3)x^2 - 2px + 3p - 6$ có tập giá trị là $[0; +\\infty)$ với mọi $x \\in \\mathbb{R}$.",
    method:
      "Hàm số bậc hai có tập giá trị $[0; +\\infty)$ khi và chỉ khi đồ thị có bề lõm quay lên ($a > 0$) và giá trị nhỏ nhất tại đỉnh bằng $0$, tương đương biệt thức thu gọn $\\Delta' = 0$.",
    steps: [
      {
        label: "Bước 1: Xác định điều kiện bề lõm và cực tiểu",
        content:
          "Để hàm số bậc hai $f(x) = (p - 3)x^2 - 2px + 3p - 6$ có tập giá trị là $[0; +\\infty)$ thì:\n- Hệ số cao nhất phải dương để parabol có bề lõm quay lên trên: $p - 3 > 0 \\iff p > 3$.\n- Giá trị nhỏ nhất của hàm số phải bằng $0$, tức đỉnh của parabol tiếp xúc trục hoành $Ox$: $\\Delta' = 0$.",
      },
      {
        label: "Bước 2: Tính biệt thức thu gọn Delta' và giải phương trình",
        content:
          "Biệt thức thu gọn của tam thức bậc hai là:\n$$\\Delta' = (-p)^2 - (p - 3)(3p - 6) = p^2 - (3p^2 - 6p - 9p + 18)$$\n$$\\Delta' = p^2 - (3p^2 - 15p + 18) = -2p^2 + 15p - 18$$\nCho $\\Delta' = 0$:\n$$-2p^2 + 15p - 18 = 0 \\iff (2p - 3)(p - 6) = 0 \\iff \\begin{bmatrix} p = 1{,}5 \\\\ p = 6 \\end{bmatrix}$$",
      },
      {
        label: "Bước 3: Đối chiếu điều kiện",
        content:
          "Kết hợp với điều kiện $p > 3$:\n- $p = 1{,}5 < 3$ (loại).\n- $p = 6 > 3$ (thỏa mãn).\nVậy chỉ có duy nhất giá trị $p = 6$.",
      },
    ],
    conclusion: "Vậy giá trị cần tìm là $p = 6$. Chọn đáp án C.",
    correctAnswer: "C",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$p = 1{,}5$" },
      { key: "B", text: "$p = 4$" },
      { key: "C", text: "$p = 6$" },
      { key: "D", text: "$p = 7$" },
    ],
  },
  {
    id: "vd-4",
    number: 4,
    title: "Đánh giá dấu của biểu thức tổng hàm số và các đạo hàm",
    question:
      "Cho $f(x)$ là một hàm đa thức bậc hai thỏa mãn $f(x) > 0$ với mọi $x \\in \\mathbb{R}$. Xét hàm số $g(x) = f(x) + f'(x) + f''(x)$, mệnh đề nào sau đây là đúng?",
    method:
      "Khai triển dạng tổng quát $f(x) = ax^2 + bx + c$. Sử dụng tính chất $f(x) > 0, \\forall x \\in \\mathbb{R} \\iff a > 0$ và $\\Delta_f < 0$. Tính $f'(x), f''(x)$ để lập tam thức $g(x)$ và chứng minh $\\Delta_g < 0$.",
    steps: [
      {
        label: "Bước 1: Thiết lập biểu thức f(x) và điều kiện dương toàn cục",
        content:
          "Giả sử đa thức bậc hai có dạng $f(x) = ax^2 + bx + c$ với $a \\ne 0$.\nVì $f(x) > 0$ với mọi $x \\in \\mathbb{R}$ nên theo định lí dấu tam thức bậc hai:\n$$a > 0 \\quad \\text{và} \\quad \\Delta_f = b^2 - 4ac < 0$$",
      },
      {
        label: "Bước 2: Tính các đạo hàm và xác định hàm số g(x)",
        content:
          "Ta có các cấp đạo hàm của $f(x)$:\n$$f'(x) = 2ax + b$$\n$$f''(x) = 2a$$\nCộng các biểu thức lại:\n$$g(x) = (ax^2 + bx + c) + (2ax + b) + 2a$$\n$$g(x) = ax^2 + (2a + b)x + (2a + b + c)$$",
      },
      {
        label: "Bước 3: Xét dấu của tam thức bậc hai g(x)",
        content:
          "Hàm số $g(x)$ là một tam thức bậc hai đối với $x$ với hệ số cao nhất là $a > 0$.\nXét biệt thức $\\Delta_g$ của $g(x)$:\n$$\\Delta_g = (2a + b)^2 - 4a(2a + b + c)$$\n$$\\Delta_g = 4a^2 + 4ab + b^2 - 8a^2 - 4ab - 4ac$$\n$$\\Delta_g = -4a^2 + (b^2 - 4ac) = -4a^2 + \\Delta_f$$\nVì $a > 0 \\Rightarrow -4a^2 < 0$, kết hợp với $\\Delta_f < 0$, ta suy ra:\n$$\\Delta_g < 0$$\nTam thức $g(x)$ có hệ số $a > 0$ và $\\Delta_g < 0$ nên $g(x) > 0$ với mọi $x \\in \\mathbb{R}$.",
      },
    ],
    conclusion: "Vậy $g(x)$ nhận giá trị dương với mọi $x \\in \\mathbb{R}$. Chọn đáp án A.",
    correctAnswer: "A",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$g(x)$ nhận giá trị dương với mọi $x \\in \\mathbb{R}$" },
      { key: "B", text: "$g(x) = 0$ có nghiệm thực" },
      { key: "C", text: "$g(x)$ có thể nhận giá trị âm" },
      { key: "D", text: "$g(x)$ luôn nghịch biến trên $\\mathbb{R}$" },
    ],
  },
  {
    id: "vd-5",
    number: 5,
    title: "Định lí Vi-ét cho hai phương trình bậc hai liên hợp nghiệm",
    question:
      "Cho các số thực $\\alpha, \\beta$. Nếu $\\alpha$ và $\\beta^2$ là các nghiệm của phương trình bậc hai $x^2 - px + 1 = 0$, còn $\\alpha^2$ và $\\beta$ là các nghiệm của phương trình bậc hai $x^2 - qx + 8 = 0$, thì giá trị của $p + q$ bằng bao nhiêu? (Nhập dưới dạng phân số tối giản a/b hoặc số thập phân).",
    method:
      "Áp dụng định lí Vi-ét cho tích hai nghiệm của từng phương trình để tìm mối liên hệ tích $\\alpha\\beta$. Từ đó giải ra chính xác giá trị $\\alpha, \\beta$ rồi tính tổng hai nghiệm $p, q$.",
    steps: [
      {
        label: "Bước 1: Thiết lập hệ thức tích nghiệm theo định lí Vi-ét",
        content:
          "- Với phương trình $x^2 - px + 1 = 0$, tích hai nghiệm bằng $1$:\n$$\\alpha \\cdot \\beta^2 = 1$$\n- Với phương trình $x^2 - qx + 8 = 0$, tích hai nghiệm bằng $8$:\n$$\\alpha^2 \\cdot \\beta = 8$$",
      },
      {
        label: "Bước 2: Tìm tích alpha*beta và giải ra từng nghiệm",
        content:
          "Nhân hai đẳng thức theo từng vế:\n$$(\\alpha \\beta^2)(\\alpha^2 \\beta) = 1 \\cdot 8 \\iff \\alpha^3 \\beta^3 = 8 \\iff \\alpha\\beta = 2$$\nTừ $\\alpha \\beta^2 = 1$, ta tính được $\\beta$:\n$$\\beta = \\frac{\\alpha\\beta^2}{\\alpha\\beta} = \\frac{1}{2}$$\nTừ $\\alpha^2 \\beta = 8$, ta tính được $\\alpha$:\n$$\\alpha = \\frac{\\alpha^2\\beta}{\\alpha\\beta} = \\frac{8}{2} = 4$$",
      },
      {
        label: "Bước 3: Tính tổng hai nghiệm p, q và giá trị biểu thức p + q",
        content:
          "Theo định lí Vi-ét về tổng hai nghiệm:\n$$p = \\alpha + \\beta^2 = 4 + \\left(\\frac{1}{2}\\right)^2 = 4 + \\frac{1}{4} = \\frac{17}{4}$$\n$$q = \\alpha^2 + \\beta = 4^2 + \\frac{1}{2} = 16 + \\frac{1}{2} = \\frac{33}{2} = \\frac{66}{4}$$\nDo đó:\n$$p + q = \\frac{17}{4} + \\frac{66}{4} = \\frac{83}{4} = 20{,}75$$",
      },
    ],
    conclusion: "Vậy giá trị của $p + q = \\frac{83}{4}$ (tức 20,75).",
    correctAnswer: "83/4",
    practiceType: "numeric",
  },
  {
    id: "vd-6",
    number: 6,
    title: "Mô hình hàm số từng khúc tính cước phí taxi thực tế",
    question:
      "Bảng sau cho biết giá cước của một hãng taxi (đã bao gồm thuế VAT):\n- Nếu gọi $y$ (đồng) là số tiền phải trả thì $y$ có phải là hàm số của quãng đường $x$ (km) không? Xác định công thức $y(x)$.\n- Quãng đường $x$ có phải là hàm số của số tiền $y$ không?\n- Tính số tiền phải trả khi đi quãng đường $40\\text{ km}$ (đơn vị: đồng).",
    questionTable: {
      headers: ["Quãng đường (x km)", "0 < x ≤ 0,7", "0,7 < x ≤ 30", "x > 30"],
      rows: [
        [
          "Giá cước",
          "10.500 đồng\n(giá mở cửa)",
          "14.800 đồng/km",
          "12.200 đồng/km",
        ],
      ],
    },
    method:
      "Thiết lập công thức hàm số từng khúc $y = f(x)$ biểu diễn số tiền phải trả theo quãng đường $x$ (km) và tính giá trị cụ thể tại $x = 40$. Giải thích quan hệ hàm số theo định nghĩa một biến phụ thuộc đơn nhất.",
    steps: [
      {
        label: "Bước 1: Thiết lập công thức hàm số từng khúc y(x)",
        content:
          "Với mỗi $x > 0$ chỉ có duy nhất một giá trị $y$ tương ứng nên $y$ là hàm số của quãng đường $x$.\nCông thức tính tiền theo từng nấc cự ly:\n$$y = \\begin{cases} 10500 & \\text{nếu } 0 < x \\le 0{,}7 \\\\ 10500 + 14800(x - 0{,}7) & \\text{nếu } 0{,}7 < x \\le 30 \\\\ 10500 + 14800(30 - 0{,}7) + 12200(x - 30) & \\text{nếu } x > 30 \\end{cases}$$\nRút gọn các biểu thức:\n$$y = \\begin{cases} 10500 & \\text{nếu } 0 < x \\le 0{,}7 \\\\ 14800x + 140 & \\text{nếu } 0{,}7 < x \\le 30 \\\\ 12200x + 78140 & \\text{nếu } x > 30 \\end{cases}$$",
      },
      {
        label: "Bước 2: Giải thích quan hệ ngược lại (x theo y)",
        content:
          "Số chỉ quãng đường $x$ **không phải** là hàm số của số tiền phải trả $y$.\nBởi vì với mức giá mở cửa $y = 10500$ đồng, có vô số giá trị quãng đường tương ứng (chẳng hạn $x = 0{,}3\\text{ km}$ và $x = 0{,}5\\text{ km}$ đều ứng với cùng số tiền $10500$ đồng), vi phạm tính đơn nhất của định nghĩa hàm số.",
      },
      {
        label: "Bước 3: Tính cước phí cho quãng đường x = 15 km và x = 40 km",
        content:
          "- Với quãng đường $x = 15\\text{ km}$ ($0{,}7 < 15 \\le 30$):\n$$y(15) = 14800 \\cdot 15 + 140 = 222000 + 140 = 222140\\text{ đồng}$$\n- Với quãng đường $x = 40\\text{ km}$ ($40 > 30$):\n$$y(40) = 12200 \\cdot 40 + 78140 = 488000 + 78140 = 566140\\text{ đồng}$$",
      },
    ],
    conclusion: "Vậy số tiền phải trả khi đi quãng đường $40\\text{ km}$ là 566140 đồng.",
    correctAnswer: "566140",
    practiceType: "numeric",
  },
  {
    id: "vd-7",
    number: 7,
    title: "Xác định độ cao của con nhện trên cổng vòm parabol",
    question:
      "Một chiếc cổng hình parabol có chiều rộng đáy $12\\text{ m}$ và chiều cao đỉnh $15\\text{ m}$. Một con nhện bò từ chân cổng mặt đất điểm $A$ lên vị trí điểm $X$ trên vòm cổng. Biết vị trí điểm $X$ cách trục đối xứng của cổng là $4\\text{ m}$, hỏi con nhện đang ở độ cao bao nhiêu mét so với mặt đất? (Nhập dưới dạng phân số tối giản a/b).",
    svgPath: "/tikz/cd02/cd02_fig_2.svg",
    altText: "Cổng parabol và con nhện",
    caption: "Hình 2: Mô hình cổng parabol với vị trí con nhện $X$ cách trục đối xứng $4\\text{ m}$.",
    method:
      "Chọn hệ trục tọa độ $Oxy$ sao cho gốc $O$ tại trung điểm của đáy cổng, trục tung $Oy$ trùng trục đối xứng. Xác định phương trình parabol $(P): y = ax^2 + c$ và tính tung độ tại hoành độ $x = -4$.",
    steps: [
      {
        label: "Bước 1: Chọn hệ trục tọa độ và xác định tọa độ các điểm mốc",
        content:
          "Chọn hệ trục $Oxy$ với gốc $O$ tại trung điểm đoạn đáy $AB$, trục hoành nằm trên mặt đất.\n- Chiều rộng cổng $12\\text{ m}$ nên $A(-6; 0)$ và $B(6; 0)$.\n- Chiều cao đỉnh cổng $15\\text{ m}$ nên đỉnh parabol là $I(0; 15)$.",
      },
      {
        label: "Bước 2: Lập phương trình parabol của cổng",
        content:
          "Parabol nhận trục $Oy$ làm trục đối xứng nên phương trình có dạng:\n$$y = ax^2 + 15 \\quad (a < 0)$$\nĐồ thị đi qua điểm $B(6; 0)$, thay tọa độ vào:\n$$0 = a \\cdot 6^2 + 15 \\iff 36a = -15 \\iff a = -\\frac{15}{36} = -\\frac{5}{12}$$\nPhương trình parabol biểu diễn vòm cổng là:\n$$y = -\\frac{5}{12}x^2 + 15$$",
      },
      {
        label: "Bước 3: Tính độ cao của con nhện tại vị trí X",
        content:
          "Con nhện cách trục đối xứng $4\\text{ m}$ về phía bên trái nên có hoành độ $x = -4$.\nĐộ cao $h$ so với mặt đất là tung độ của điểm $X$:\n$$y_X = -\\frac{5}{12}(-4)^2 + 15 = -\\frac{5}{12} \\cdot 16 + 15 = -\\frac{20}{3} + 15 = \\frac{25}{3}\\text{ m} \\approx 8{,}33\\text{ m}$$",
      },
    ],
    conclusion: "Vậy con nhện đang ở độ cao $\\frac{25}{3}\\text{ m}$ so với mặt đất.",
    correctAnswer: "25/3",
    practiceType: "numeric",
  },
  {
    id: "vd-8",
    number: 8,
    title: "Tìm điều kiện tham số m để hàm số chứa căn thức xác định trên R",
    question:
      "Với giá trị nào của tham số $m$ thì hàm số $y = \\sqrt{x^2 - 4x + 3m - 2}$ có tập xác định là $D = \\mathbb{R}$?",
    method:
      "Hàm số chứa căn bậc hai $\\sqrt{f(x)}$ xác định trên $\\mathbb{R}$ khi và chỉ khi biểu thức trong căn không âm với mọi $x \\in \\mathbb{R}$. Sử dụng định lý về dấu của tam thức bậc hai với điều kiện $a > 0$ và $\\Delta' \\le 0$.",
    steps: [
      {
        label: "Bước 1: Thiết lập điều kiện xác định",
        content:
          "Hàm số $y = \\sqrt{x^2 - 4x + 3m - 2}$ xác định trên $\\mathbb{R}$ khi và chỉ khi biểu thức dưới dấu căn không âm với mọi $x \\in \\mathbb{R}$:\n$$f(x) = x^2 - 4x + 3m - 2 \\ge 0, \\quad \\forall x \\in \\mathbb{R}$$",
      },
      {
        label: "Bước 2: Áp dụng định lý về dấu tam thức bậc hai",
        content:
          "Tam thức bậc hai $f(x)$ có hệ số $a = 1 > 0$.\nĐể $f(x) \\ge 0$ với mọi $x \\in \\mathbb{R}$ thì biệt thức thu gọn phải không dương:\n$$\\Delta' \\le 0$$",
      },
      {
        label: "Bước 3: Giải bất phương trình tìm m",
        content:
          "Tính $\\Delta'$:\n$$\\Delta' = (-2)^2 - 1 \\cdot (3m - 2) = 4 - 3m + 2 = 6 - 3m$$\nĐiều kiện $\\Delta' \\le 0$ tương đương:\n$$6 - 3m \\le 0 \\iff 3m \\ge 6 \\iff m \\ge 2$$",
      },
    ],
    conclusion: "Vậy với $m \\ge 2$ thì hàm số có tập xác định là $\\mathbb{R}$. Chọn đáp án A.",
    correctAnswer: "A",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$m \\ge 2$" },
      { key: "B", text: "$m \\le 2$" },
      { key: "C", text: "$m > 2$" },
      { key: "D", text: "$m \\ge -2$" },
    ],
  },
  {
    id: "vd-9",
    number: 9,
    title: "Tính chiều cao cổng chào sự kiện hình parabol",
    question:
      "Tại một buổi khai trương, người ta làm một cổng chào có đường viền trong của mặt cắt là một đường parabol. Người ta đo khoảng cách giữa hai chân cổng là $4{,}5\\text{ m}$. Từ một điểm trên thân cổng, đo được khoảng cách tới mặt đất (điểm $H$) là $1{,}8\\text{ m}$ và khoảng cách từ $H$ tới chân cổng gần nhất là $1\\text{ m}$. Tính chiều cao của cổng chào (tính theo đường viền trong) theo đơn vị mét (làm tròn đến hàng phần mười).",
    svgPath: "/tikz/cd02/cd02_fig_3.svg",
    altText: "Cổng chào sự kiện đo đạc thực tế",
    caption: "Hình 3: Phối cảnh cổng chào sự kiện với khoảng cách hai chân cổng $4{,}5\\text{ m}$ và điểm đo đạc $B(1; 1{,}8)$.",
    solutionSvgPath: "/tikz/cd02/cd02_fig_4.svg",
    solutionAltText: "Mô hình hóa cổng chào parabol trên hệ trục Oxy",
    solutionCaption: "Hình 4: Thiết lập hệ trục tọa độ $Oxy$ gắn vào cổng chào và xác định đỉnh parabol $I\\left(\\frac{9}{4}; \\approx 2{,}6\\right)$.",
    method:
      "Đặt hệ trục tọa độ $Oxy$ với gốc $O$ tại một chân cổng. Lập hệ phương trình xác định hai hệ số $a, b$ của parabol $y = ax^2 + bx$, sau đó tính tung độ đỉnh parabol.",
    steps: [
      {
        label: "Bước 1: Chọn hệ trục tọa độ Oxy",
        content:
          "Chọn hệ trục tọa độ $Oxy$ sao cho:\n- Gốc $O(0; 0)$ trùng với một chân cổng bên trái.\n- Trục hoành $Ox$ nằm trên mặt đất nối hai chân cổng, chân cổng bên phải là $A(4{,}5; 0)$.\n- Điểm đo đạc trên thân cổng có hoành độ $x = 1$ và tung độ $y = 1{,}8$, ký hiệu là $B(1; 1{,}8)$.",
      },
      {
        label: "Bước 2: Lập hệ phương trình xác định hàm số parabol",
        content:
          "Vì parabol đi qua gốc $O(0; 0)$ nên hệ số tự do $c = 0$, phương trình có dạng:\n$$y = ax^2 + bx$$\nThay tọa độ của $A(4{,}5; 0)$ và $B(1; 1{,}8)$ vào phương trình:\n$$\\begin{cases} 4{,}5^2 a + 4{,}5b = 0 \\\\ 1^2 a + 1b = 1{,}8 \\end{cases} \\iff \\begin{cases} 4{,}5a + b = 0 \\\\ a + b = 1{,}8 \\end{cases} \\iff \\begin{cases} a = -\\frac{18}{35} \\\\ b = \\frac{81}{35} \\end{cases}$$\nVậy hàm số của vòm cổng là:\n$$y = -\\frac{18}{35}x^2 + \\frac{81}{35}x$$",
      },
      {
        label: "Bước 3: Tính chiều cao tại đỉnh cổng",
        content:
          "Đỉnh $I$ của parabol có hoành độ tại trung điểm hai chân cổng:\n$$x_I = -\\frac{b}{2a} = \\frac{4{,}5}{2} = \\frac{9}{4} = 2{,}25\\text{ m}$$\nChiều cao của cổng là tung độ đỉnh $y_I$:\n$$y_I = -\\frac{18}{35}\\left(\\frac{9}{4}\\right)^2 + \\frac{81}{35}\\left(\\frac{9}{4}\\right) = \\frac{729}{280} \\approx 2{,}60357\\text{ m}$$\nLàm tròn đến hàng phần mười, ta được $2{,}6\\text{ m}$.",
      },
    ],
    conclusion: "Vậy chiều cao của cổng chào khoảng $2{,}6\\text{ m}$.",
    correctAnswer: "2.6",
    practiceType: "numeric",
  },
  {
    id: "vd-10",
    number: 10,
    title: "Xác định khoảng cách quả bóng chạm đất từ quỹ đạo ném xiên",
    question:
      "Một vận động viên ném xiên một quả bóng từ vị trí $B$ cách mặt đất $1\\text{ m}$, quỹ đạo bay của quả bóng là một parabol. Khi quả bóng ở vị trí cao nhất $S$ thì cách mặt đất $\\frac{529}{88}\\text{ m}$ và cách đường thẳng đứng $OB$ một khoảng bằng $\\frac{21}{2}\\text{ m}$. Hỏi quả bóng chạm đất tại điểm cách đường thẳng đứng $OB$ bao nhiêu mét?",
    svgPath: "/tikz/cd02/cd02_fig_5.svg",
    altText: "Quỹ đạo parabol chuyển động của quả bóng ném xiên",
    caption: "Hình 5: Quỹ đạo parabol chuyển động của quả bóng ném xiên và hệ tọa độ $Oxh$ với điểm chạm đất $E$.",
    method:
      "Chọn hệ trục tọa độ $Oxh$ với trục $Ox$ là mặt đất và trục tung $Oh$ trùng đường thẳng đứng $OB$. Lập phương trình parabol qua đỉnh $S$ và điểm phát bóng $B$, sau đó giải phương trình $h(x) = 0$ để tìm điểm chạm đất.",
    steps: [
      {
        label: "Bước 1: Chọn hệ trục tọa độ và xác định tọa độ các điểm",
        content:
          "Chọn hệ trục $Oxh$ với trục hoành $Ox$ là mặt đất, trục tung $Oh$ đi qua vị trí ném bóng.\n- Vị trí ném bóng: $B(0; 1)$.\n- Đỉnh cao nhất của quỹ đạo: $S\\left(\\frac{21}{2}; \\frac{529}{88}\\right)$.",
      },
      {
        label: "Bước 2: Lập phương trình parabol quỹ đạo",
        content:
          "Phương trình parabol có dạng chính tắc qua đỉnh $S$:\n$$h(x) = a\\left(x - \\frac{21}{2}\\right)^2 + \\frac{529}{88}$$\nVì parabol đi qua điểm $B(0; 1)$ nên:\n$$1 = a\\left(0 - \\frac{21}{2}\\right)^2 + \\frac{529}{88} \\iff a \\cdot \\frac{441}{4} = 1 - \\frac{529}{88} = -\\frac{441}{88} \\iff a = -\\frac{1}{22}$$\nKhai triển ta được phương trình quỹ đạo:\n$$h(x) = -\\frac{1}{22}x^2 + \\frac{21}{22}x + 1$$",
      },
      {
        label: "Bước 3: Xác định vị trí bóng chạm đất",
        content:
          "Bóng chạm đất khi độ cao $h(x) = 0$:\n$$-\\frac{1}{22}x^2 + \\frac{21}{22}x + 1 = 0 \\iff x^2 - 21x - 22 = 0 \\iff (x - 22)(x + 1) = 0$$\nNghiệm của phương trình là $x = 22$ hoặc $x = -1$.\nVì bóng bay về phía trước theo chiều dương của trục $Ox$, ta chọn $x = 22\\text{ m}$.",
      },
    ],
    conclusion: "Vậy quả bóng chạm đất cách đường thẳng $OB$ một khoảng là $22\\text{ m}$.",
    correctAnswer: "22",
    practiceType: "numeric",
  },
  {
    id: "vd-11",
    number: 11,
    title: "Thiết kế độ cao vòm cổng parabol cho xe container đi lọt",
    question:
      "Một chiếc cổng gồm phần dưới là hai trụ thẳng đứng cách nhau $CD = 6\\text{ m}$, chiều cao $AD = 4\\text{ m}$, phía trên là vòm cong hình parabol. Người ta cần thiết kế cổng sao cho xe container chở hàng có bề ngang thùng xe $4\\text{ m}$ và chiều cao $5{,}6\\text{ m}$ có thể đi qua được (chiều cao tính từ mặt đường đến nóc thùng xe). Hỏi đỉnh $I$ của vòm parabol (theo mép dưới của cổng) cách mặt đất tối thiểu bao nhiêu mét? (Nhập dưới dạng phân số tối giản a/b).",
    svgPath: "/tikz/cd02/cd02_fig_6.svg",
    altText: "Phối cảnh cổng vòm parabol kết hợp trụ đứng và xe container",
    caption: "Hình 6: Phối cảnh chiếc cổng gồm khung chữ nhật $ABCD$ ($6\\text{ m} \\times 4\\text{ m}$) và xe container ($4\\text{ m} \\times 5{,}6\\text{ m}$).",
    solutionSvgPath: "/tikz/cd02/cd02_fig_7.svg",
    solutionAltText: "Hệ tọa độ Oxy vòm cổng parabol cho xe container",
    solutionCaption: "Hình 7: Hệ tọa độ $Oxy$ xác định phương trình vòm cổng parabol và điểm tới hạn $M(2; 1{,}6)$ của xe container.",
    method:
      "Chọn hệ trục tọa độ $Oxy$ với gốc $O$ tại trung điểm đoạn nối hai chân vòm (ở độ cao $4\\text{ m}$). Lập phương trình vòm parabol $y = ax^2 + c$ đi qua hai điểm chân vòm $(\\pm 3; 0)$ và điểm giới hạn mép thùng xe $M(2; 1{,}6)$.",
    steps: [
      {
        label: "Bước 1: Chọn hệ trục tọa độ gắn vào vòm cổng",
        content:
          "Chọn hệ trục $Oxy$ với gốc $O$ là trung điểm đoạn $AB$ (đỉnh hai trụ cổng, cách mặt đất $4\\text{ m}$), trục $Ox$ nằm ngang dọc theo $AB$, trục $Oy$ thẳng đứng qua đỉnh $I$.\n- Chiều rộng cổng $CD = AB = 6\\text{ m}$ nên hai chân vòm có tọa độ $A(-3; 0)$ và $B(3; 0)$.\n- Parabol đối xứng qua trục tung nên có phương trình:\n$$y = ax^2 + c \\quad (a < 0)$$",
      },
      {
        label: "Bước 2: Xác định điểm tới hạn khi xe container đi qua",
        content:
          "Để xe container đi qua thuận lợi nhất về chiều cao, xe đi ở chính giữa đường (tâm thùng xe nằm trên trục đối xứng $Oy$).\n- Bề ngang thùng xe $4\\text{ m}$ nên hai mép thùng xe ứng với $x = \\pm 2$.\n- Chiều cao thùng xe so với mặt đất là $5{,}6\\text{ m}$. Khoảng cách từ nóc thùng xe đến trục hoành $Ox$ là:\n$$y_M = 5{,}6 - 4 = 1{,}6\\text{ m}$$\nTrường hợp tối thiểu vừa chạm vòm cổng thì parabol đi qua điểm $M(2; 1{,}6)$.",
      },
      {
        label: "Bước 3: Lập hệ phương trình và tính độ cao tối thiểu",
        content:
          "Thay tọa độ điểm $B(3; 0)$ và điểm $M(2; 1{,}6)$ vào phương trình parabol:\n$$\\begin{cases} a \\cdot 3^2 + c = 0 \\\\ a \\cdot 2^2 + c = 1{,}6 \\end{cases} \\iff \\begin{cases} 9a + c = 0 \\\\ 4a + c = 1{,}6 \\end{cases} \\iff \\begin{cases} 5a = -1{,}6 \\\\ c = -9a \\end{cases} \\iff \\begin{cases} a = -\\frac{8}{25} \\\\ c = \\frac{72}{25} \\end{cases}$$\nĐỉnh $I$ có tung độ so với trục $Ox$ là $c = \\frac{72}{25}\\text{ m}$.\nKhoảng cách từ đỉnh $I$ đến mặt đất là:\n$$h = 4 + c = 4 + \\frac{72}{25} = \\frac{172}{25}\\text{ m} = 6{,}88\\text{ m}$$",
      },
    ],
    conclusion: "Vậy đỉnh $I$ của parabol cách mặt đất tối thiểu $\\frac{172}{25}\\text{ m}$ (tức 6,88 m).",
    correctAnswer: "172/25",
    practiceType: "numeric",
  },
  {
    id: "vd-12",
    number: 12,
    title: "Tính thời gian ngắn nhất bóng đạt độ cao 26m trong chuyển động parabol",
    question:
      "Quỹ đạo của quả bóng được đá lên là một cung parabol trong mặt phẳng tọa độ $Oth$ ($t$ tính bằng giây, $h$ tính bằng mét). Giả thiết quả bóng được đá từ độ cao $6\\text{ m}$ và đạt độ cao $17\\text{ m}$ sau $1$ giây, đồng thời đạt độ cao lớn nhất tại thời điểm giây thứ $6$. Tính thời gian ngắn nhất (theo giây) kể từ khi đá để quả bóng đạt độ cao $26\\text{ m}$.",
    solutionSvgPath: "/tikz/cd02/cd02_fig_8.svg",
    solutionAltText: "Đồ thị quỹ đạo bóng h(t) trên hệ trục Oth",
    solutionCaption: "Hình 8: Đồ thị hàm số quỹ đạo $h(t) = -t^2 + 12t + 6$ và xác định thời gian bóng đạt độ cao $26\\text{ m}$ ($t = 2\\text{ s}$ và $t = 10\\text{ s}$).",
    method:
      "Lập hàm số bậc hai $h(t) = at^2 + bt + c$. Giải hệ phương trình từ các dữ kiện ban đầu $h(0) = 6$, $h(1) = 17$ và hoành độ đỉnh $t_I = 6$. Sau đó giải phương trình $h(t) = 26$ và chọn nghiệm thời gian nhỏ nhất.",
    steps: [
      {
        label: "Bước 1: Thiết lập hệ phương trình xác định quỹ đạo h(t)",
        content:
          "Gọi phương trình parabol quỹ đạo là $h(t) = at^2 + bt + c$ ($a < 0$).\nTừ các dữ kiện đề bài:\n- Độ cao ban đầu lúc đá ($t = 0$): $h(0) = c = 6$.\n- Độ cao sau 1 giây ($t = 1$): $h(1) = a \\cdot 1^2 + b \\cdot 1 + 6 = 17 \\iff a + b = 11$.\n- Đạt độ cao cực đại tại thời điểm $t = 6$: Hoành độ đỉnh $-\\frac{b}{2a} = 6 \\iff b = -12a$.",
      },
      {
        label: "Bước 2: Tìm hệ số và viết phương trình hàm số",
        content:
          "Thay $b = -12a$ vào $a + b = 11$:\n$$a - 12a = 11 \\iff -11a = 11 \\iff a = -1$$\nSuy ra:\n$$b = -12(-1) = 12$$\nPhương trình parabol biểu diễn độ cao của quả bóng là:\n$$h(t) = -t^2 + 12t + 6$$",
      },
      {
        label: "Bước 3: Tìm thời gian để bóng đạt độ cao 26m",
        content:
          "Cho $h(t) = 26$:\n$$-t^2 + 12t + 6 = 26 \\iff t^2 - 12t + 20 = 0 \\iff (t - 2)(t - 10) = 0$$\nPhương trình có hai nghiệm $t = 2$ và $t = 10$.\nThời gian ngắn nhất kể từ khi đá để bóng đạt độ cao $26\\text{ m}$ là thời điểm bóng đang trên đường bay lên, tức $t = 2$ giây.",
      },
    ],
    conclusion: "Vậy thời gian ngắn nhất để quả bóng đạt độ cao $26\\text{ m}$ là 2 giây.",
    correctAnswer: "2",
    practiceType: "numeric",
  },
  {
    id: "vd-13",
    number: 13,
    title: "Đếm số giá trị tham số k để phương trình bậc hai có 2 nghiệm nguyên phân biệt",
    question:
      "Có bao nhiêu giá trị của tham số $k$ sao cho phương trình bậc hai $x^2 + kx + 36 = 0$ có hai nghiệm nguyên phân biệt?",
    method:
      "Áp dụng định lí Vi-ét: tích hai nghiệm $x_1 x_2 = 36$ và tổng hai nghiệm $x_1 + x_2 = -k$. Phân tích số $36$ thành tích của hai số nguyên phân biệt để suy ra số giá trị tương ứng của $k$.",
    steps: [
      {
        label: "Bước 1: Áp dụng hệ thức Vi-ét cho phương trình bậc hai",
        content:
          "Giả sử phương trình $x^2 + kx + 36 = 0$ có hai nghiệm nguyên phân biệt là $x_1$ và $x_2$ ($x_1 \\ne x_2$).\nTheo hệ thức Vi-ét:\n$$\\begin{cases} x_1 + x_2 = -k \\\\ x_1 x_2 = 36 \\end{cases} \\iff k = -(x_1 + x_2)$$",
      },
      {
        label: "Bước 2: Phân tích 36 thành tích của hai số nguyên phân biệt",
        content:
          "Vì $x_1, x_2$ là các số nguyên thỏa mãn $x_1 x_2 = 36$ và $x_1 < x_2$, ta liệt kê các cặp phân tích:\n- Các cặp ước nguyên dương:\n$$36 = 1 \\cdot 36 = 2 \\cdot 18 = 3 \\cdot 12 = 4 \\cdot 9$$\n(Lưu ý: cặp $6 \\cdot 6$ cho $x_1 = x_2 = 6$ là nghiệm kép, không thỏa mãn điều kiện phân biệt).\n- Các cặp ước nguyên âm:\n$$36 = (-36) \\cdot (-1) = (-18) \\cdot (-2) = (-12) \\cdot (-3) = (-9) \\cdot (-4)$$\n(Lưu ý: cặp $(-6) \\cdot (-6)$ cho nghiệm kép, không thỏa mãn).",
      },
      {
        label: "Bước 3: Tính các giá trị tương ứng của k",
        content:
          "Mỗi cặp $(x_1; x_2)$ cho một giá trị tương ứng của $k = -(x_1 + x_2)$:\n- Cặp $(1; 36) \\Rightarrow k = -37$; cặp $(-36; -1) \\Rightarrow k = 37$.\n- Cặp $(2; 18) \\Rightarrow k = -20$; cặp $(-18; -2) \\Rightarrow k = 20$.\n- Cặp $(3; 12) \\Rightarrow k = -15$; cặp $(-12; -3) \\Rightarrow k = 15$.\n- Cặp $(4; 9) \\Rightarrow k = -13$; cặp $(-9; -4) \\Rightarrow k = 13$.\nTổng cộng có đúng $8$ giá trị nguyên phân biệt của $k$ thỏa mãn yêu cầu bài toán.",
      },
    ],
    conclusion: "Vậy có 8 giá trị của tham số $k$ thỏa mãn. Chọn đáp án B.",
    correctAnswer: "B",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$6$" },
      { key: "B", text: "$8$" },
      { key: "C", text: "$10$" },
      { key: "D", text: "$4$" },
    ],
  },
];

// Smart, resilient numeric answer validator
function validateNumericAnswer(input: string, correct: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;

  // 1. Remove white spaces and common Vietnamese & unit suffixes
  let cleaned = trimmed
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/đồng|dong|đ|m|mét|met|s|giây|giay|km/g, "");

  // 2. Handle thousands separator dot like "566.140" -> "566140"
  if (/^\d{1,3}\.\d{3}$/.test(cleaned) && !correct.includes(".")) {
    cleaned = cleaned.replace(".", "");
  }

  // 3. Convert commas to decimal dots: "2,6" -> "2.6"
  cleaned = cleaned.replace(",", ".");

  const normCorrect = correct.toLowerCase().replace(/\s+/g, "").replace(",", ".");

  // Direct string match
  if (cleaned === normCorrect) return true;

  // Numerical value evaluation
  const parseVal = (str: string): number | null => {
    if (str.includes("/")) {
      const parts = str.split("/");
      if (parts.length === 2) {
        const num = parseFloat(parts[0]);
        const den = parseFloat(parts[1]);
        if (!isNaN(num) && !isNaN(den) && den !== 0) return num / den;
      }
    }
    const f = parseFloat(str);
    return isNaN(f) ? null : f;
  };

  const inputVal = parseVal(cleaned);
  const targetVal = parseVal(normCorrect);

  if (inputVal !== null && targetVal !== null) {
    return Math.abs(inputVal - targetVal) < 0.02;
  }

  return false;
}

export function ChuyenDe02InteractiveView() {
  const [activeTab, setActiveTab] = useState<"all" | "theory" | "examples">("all");

  return (
    <div className="w-full space-y-10">
      {/* Editorial Header */}
      <div className="border-b border-slate-200/90 pb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider">
            CHUYÊN ĐỀ 02 / 20
          </span>
          <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> TƯ DUY ĐỊNH LƯỢNG
          </span>
          <span className="text-xs text-slate-500 font-mono font-medium">
            MÃ: LEMP_CD02 • HSA 2026
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight mb-3">
          Hàm Số Bậc Nhất và Bậc Hai (Hàm Số & Đồ Thị)
        </h1>
        <div className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-4xl">
          <MathText text="Chuyên đề trọng tâm trong cấu trúc đề thi ĐGNL HSA: Khảo sát parabol $y = ax^2 + bx + c$, trục đối xứng, đỉnh $I$, dấu tam thức bậc hai, giải bất phương trình bậc hai và ứng dụng mô hình hóa thực tế (cổng parabol, quỹ đạo ném bóng, tối ưu hóa kích thước)." />
        </div>

        {/* View Mode Filters */}
        <div className="flex items-center gap-2.5 mt-6 flex-wrap">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Toàn bộ bài học
          </button>
          <button
            onClick={() => setActiveTab("theory")}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "theory"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Lý thuyết trọng tâm (5 mục)
          </button>
          <button
            onClick={() => setActiveTab("examples")}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "examples"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Hệ thống 13 Ví dụ Mẫu (Interactive)
          </button>
        </div>
      </div>

      {/* PHẦN 1: TÓM TẮT LÝ THUYẾT */}
      {(activeTab === "all" || activeTab === "theory") && (
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
              <BookOpen className="w-6 h-6 text-blue-600" />
              I. Lý Thuyết Trọng Tâm & Quy Tắc Khảo Sát
            </h2>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Trang 23 – 30 SGK EMP
            </span>
          </div>

          {/* Section 1: Hàm số bậc nhất & mô hình thực tế */}
          <div
            id="sec-1"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                1
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Hàm Số Bậc Nhất & Mô Hình Hàm Từng Khúc
              </h3>
            </div>

            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div>
                <MathText text="**Định nghĩa:** Hàm số bậc nhất là hàm số được cho bởi công thức $y = ax + b$, trong đó $a, b$ là các số thực cho trước và $a \\ne 0$. Tập xác định là $D = \\mathbb{R}$." />
              </div>
              <ul className="list-disc list-inside space-y-2 pl-2 text-slate-700">
                <li>
                  <MathText text="**Hệ số góc:** $k = a$. Đồ thị là đường thẳng có hướng dốc lên khi $a > 0$ (đồng biến trên $\\mathbb{R}$) và dốc xuống khi $a < 0$ (nghịch biến trên $\\mathbb{R}$)." />
                </li>
                <li>
                  <MathText text="**Vị trí tương đối:** Cho $(d): y = ax + b$ và $(d'): y = a'x + b'$: $(d) \\parallel (d') \\iff a = a', b \\ne b'$; $(d) \\equiv (d') \\iff a = a', b = b'$; $(d) \\perp (d') \\iff a \\cdot a' = -1$." />
                </li>
                <li>
                  <MathText text="**Mô hình hàm từng khúc (Piecewise Linear Model):** Trong thực tế, nhiều đại lượng kinh tế (giá cước taxi, biểu giá điện sinh hoạt bậc thang, cước viễn thông, thuế thu nhập lũy tiến) được biểu diễn bởi hàm số ghép từ nhiều công thức bậc nhất trên từng khoảng quãng đường hoặc tiêu thụ khác nhau." />
                </li>
              </ul>
            </div>
          </div>

          {/* Section 2: Khái niệm hàm số bậc hai */}
          <div
            id="sec-2"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                2
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Khái niệm Hàm số bậc hai
              </h3>
            </div>

            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <strong>Định nghĩa:</strong>
                <MathText text="Hàm số bậc hai là hàm số được cho bởi công thức:" />
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center my-2 shadow-2xs">
                <MathText text="$$y = ax^2 + bx + c$$" />
                <span className="text-xs text-slate-500 mt-1 block">
                  <MathText text="Trong đó $x$ là biến số; $a, b, c$ là các hằng số thực đã cho và điều kiện tiên quyết là $a \\ne 0$." />
                </span>
              </div>
              <div>
                <MathText text="Tập xác định của hàm số bậc hai luôn là $D = \\mathbb{R}$." />
              </div>
            </div>
          </div>

          {/* Section 3: Đồ thị hàm số bậc hai */}
          <div
            id="sec-3"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                3
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Đồ thị Parabol & Tọa độ đỉnh
              </h3>
            </div>

            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div>
                <MathText text="Đồ thị hàm số $y = ax^2 + bx + c \\,(a \\ne 0)$ là một đường parabol có các đặc trưng hình học sau:" />
              </div>
              <ul className="list-disc list-inside space-y-2 pl-2 text-slate-700">
                <li>
                  <MathText text="Tọa độ đỉnh: $I\\left(-\\frac{b}{2a}; -\\frac{\\Delta}{4a}\\right)$ với biệt thức $\\Delta = b^2 - 4ac$." />
                </li>
                <li>
                  <MathText text="Trục đối xứng: là đường thẳng thẳng đứng $x = -\\frac{b}{2a}$." />
                </li>
                <li>
                  <MathText text="Giao điểm với trục tung $Oy$: điểm $(0; c)$." />
                </li>
                <li>
                  <MathText text="Giao điểm với trục hoành $Ox$: là nghiệm của phương trình $ax^2 + bx + c = 0$ (nếu có)." />
                </li>
              </ul>

              {/* Parabol Graphics Figure (TikZ SVG) */}
              <figure className="my-6 p-4 sm:p-6 bg-white rounded-2xl border border-slate-200 flex flex-col items-center shadow-2xs">
                <div className="w-full flex justify-center overflow-x-auto py-2">
                  <img
                    src="/tikz/cd02/cd02_fig_1.svg"
                    alt="Đồ thị parabol với a > 0 và a < 0"
                    className="max-h-[320px] w-auto drop-shadow-2xs rounded-lg"
                  />
                </div>
                <figcaption className="text-xs font-semibold text-slate-500 mt-3 text-center">
                  <MathText text="Hình 1: Đồ thị hàm số bậc hai với $a > 0$ (bề lõm quay lên) và $a < 0$ (bề lõm quay xuống)." />
                </figcaption>
              </figure>

              {/* Chú ý chiều biến thiên */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-2">
                  <h4 className="font-bold text-blue-900 text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    <MathText text="Trường hợp $a > 0$ (Bề lõm quay lên trên)" />
                  </h4>
                  <ul className="text-xs sm:text-sm text-blue-950 space-y-1 list-disc pl-4">
                    <li><MathText text="Nghịch biến trên khoảng $\\left(-\\infty; -\\frac{b}{2a}\\right)$." /></li>
                    <li><MathText text="Đồng biến trên khoảng $\\left(-\\frac{b}{2a}; +\\infty\\right)$." /></li>
                    <li><MathText text="Giá trị nhỏ nhất: $y_{\\min} = -\\frac{\\Delta}{4a}$ tại $x = -\\frac{b}{2a}$." /></li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-2">
                  <h4 className="font-bold text-rose-900 text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-rose-600" />
                    <MathText text="Trường hợp $a < 0$ (Bề lõm quay xuống dưới)" />
                  </h4>
                  <ul className="text-xs sm:text-sm text-rose-950 space-y-1 list-disc pl-4">
                    <li><MathText text="Đồng biến trên khoảng $\\left(-\\infty; -\\frac{b}{2a}\\right)$." /></li>
                    <li><MathText text="Nghịch biến trên khoảng $\\left(-\\frac{b}{2a}; +\\infty\\right)$." /></li>
                    <li><MathText text="Giá trị lớn nhất: $y_{\\max} = -\\frac{\\Delta}{4a}$ tại $x = -\\frac{b}{2a}$." /></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Dấu của tam thức bậc hai */}
          <div
            id="sec-4"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                4
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Dấu của Tam Thức Bậc Hai
              </h3>
            </div>

            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div>
                <MathText text="Tam thức bậc hai là biểu thức có dạng $f(x) = ax^2 + bx + c$ ($a \\ne 0$). Biệt thức $\\Delta = b^2 - 4ac$ (hoặc $\\Delta' = b'^2 - ac$ với $b = 2b'$)." />
              </div>

              {/* Định lý dấu tam thức */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-2xs">
                <span className="font-bold text-slate-900 block text-base">
                  Định lí về dấu của tam thức bậc hai:
                </span>
                <ul className="space-y-2 pl-3 text-[15px] list-disc text-slate-700">
                  <li>
                    <span className="font-bold text-slate-900">Nếu <MathText text="$\Delta < 0$:" /></span> <MathText text="$f(x)$ cùng dấu với hệ số $a$ với mọi $x \in \mathbb{R}$ ($a \cdot f(x) > 0, \forall x \in \mathbb{R}$)." />
                  </li>
                  <li>
                    <span className="font-bold text-slate-900">Nếu <MathText text="$\Delta = 0$:" /></span> <MathText text="$f(x)$ cùng dấu với hệ số $a$ với mọi $x \ne -\frac{b}{2a}$ ($a \cdot f(x) \ge 0, \forall x \in \mathbb{R}$)." />
                  </li>
                  <li>
                    <span className="font-bold text-slate-900">Nếu <MathText text="$\Delta > 0$:" /></span> <MathText text="$f(x)$ có hai nghiệm phân biệt $x_1 < x_2$. Khi đó:" />
                    <div className="pl-5 pt-1 space-y-1 text-slate-600 text-sm">
                      <p><MathText text="- $f(x)$ **cùng dấu** với hệ số $a$ khi $x \\in (-\\infty; x_1) \\cup (x_2; +\\infty)$ (ngoài khoảng hai nghiệm)." /></p>
                      <p><MathText text="- $f(x)$ **trái dấu** với hệ số $a$ khi $x \\in (x_1; x_2)$ (trong khoảng hai nghiệm)." /></p>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Bảng tóm tắt quy tắc "Trong trái, ngoài cùng" */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-950 text-sm flex gap-3 items-start">
                <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold">Khẩu quyết giải nhanh HSA:</span>
                  <div>
                    <MathText text='Với $\\Delta > 0$: **"Trong trái – Ngoài cùng"**. Trong khoảng giữa hai nghiệm $x_1, x_2$ thì $f(x)$ trái dấu với hệ số $a$; ngoài khoảng hai nghiệm thì $f(x)$ cùng dấu với hệ số $a$.' />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Bất phương trình bậc hai & Hệ quả */}
          <div
            id="sec-5"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-5"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                5
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Bất Phương Trình Bậc Hai & Điều Kiện Tham Số Toàn Cục
              </h3>
            </div>

            <div className="space-y-4 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div>
                <MathText text="Bất phương trình bậc hai một ẩn có dạng $ax^2 + bx + c > 0$ (hoặc $\\ge 0, < 0, \\le 0$). Để giải bất phương trình, ta tìm nghiệm của tam thức và lập bảng xét dấu." />
              </div>

              {/* Bảng 4 công thức tham số kinh điển */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-2xs">
                <span className="font-bold text-slate-900 block text-base text-blue-800">
                  4 Hệ quả then chốt giải câu hỏi tham số m trong đề HSA:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <MathText text="$$f(x) > 0, \\forall x \\in \\mathbb{R} \\iff \\begin{cases} a > 0 \\\\ \\Delta < 0 \\end{cases}$$" />
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <MathText text="$$f(x) \\ge 0, \\forall x \\in \\mathbb{R} \\iff \\begin{cases} a > 0 \\\\ \\Delta \\le 0 \\end{cases}$$" />
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <MathText text="$$f(x) < 0, \\forall x \\in \\mathbb{R} \\iff \\begin{cases} a < 0 \\\\ \\Delta < 0 \\end{cases}$$" />
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <MathText text="$$f(x) \\le 0, \\forall x \\in \\mathbb{R} \\iff \\begin{cases} a < 0 \\\\ \\Delta \\le 0 \\end{cases}$$" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* PHẦN 2: HỆ THỐNG 13 VÍ DỤ MẪU */}
      {(activeTab === "all" || activeTab === "examples") && (
        <section id="practice-section" className="space-y-8">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
              <Target className="w-6 h-6 text-blue-600" />
              II. Hệ Thống 13 Ví Dụ Mẫu Toàn Diện (Đầy Đủ 100%)
            </h2>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Chuẩn Sư Phạm 3 Bước HSA
            </span>
          </div>

          <div className="space-y-8">
            {EXAMPLES_DATA_CD02.map((example) => (
              <ExampleCard key={example.id} {...example} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ExampleCard({
  id,
  number,
  title,
  question,
  questionTable,
  svgPath,
  altText,
  caption,
  solutionSvgPath,
  solutionAltText,
  solutionCaption,
  method,
  steps,
  conclusion,
  correctAnswer,
  practiceType,
  mcqOptions = [],
}: ExampleData) {
  const [showSolution, setShowSolution] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [selectedMcq, setSelectedMcq] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);

  const handleCheckAnswer = () => {
    if (practiceType === "numeric") {
      if (validateNumericAnswer(userAnswer, correctAnswer)) {
        setFeedback("correct");
      } else {
        setFeedback("incorrect");
      }
    } else if (practiceType === "mcq") {
      if (!selectedMcq) return;
      if (selectedMcq.toUpperCase() === correctAnswer.toUpperCase()) {
        setFeedback("correct");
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
        </div>
      </div>

      {/* Body */}
      <div className="p-6 sm:p-8 space-y-6">
        {/* Question Text */}
        <div className="text-slate-800 leading-relaxed text-[15px] sm:text-[16px] space-y-3">
          <MathText text={question} />

          {/* Formatted Table for Taxi Fare or Data */}
          {questionTable && (
            <div className="overflow-x-auto my-3 border border-slate-200 rounded-2xl bg-white">
              <table className="w-full text-center border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100/80 border-b border-slate-200">
                    {questionTable.headers.map((h, hIdx) => (
                      <th
                        key={hIdx}
                        className="py-2.5 px-3 font-bold text-slate-800 border-r last:border-r-0 border-slate-200"
                      >
                        <MathText text={h} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {questionTable.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/70 border-b last:border-b-0 border-slate-200">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="py-3 px-3 text-slate-700 border-r last:border-r-0 border-slate-200 whitespace-pre-line"
                        >
                          <MathText text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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

        {/* TikZ Graphic Figure for Question (LaTeX TikZ SVG) */}
        {svgPath && (
          <figure className="my-6 p-4 sm:p-6 bg-slate-50/80 rounded-2xl border border-slate-200/90 flex flex-col items-center">
            <div className="w-full flex justify-center overflow-x-auto py-2">
              <img
                src={svgPath}
                alt={altText || caption || "Hình vẽ mô họa bài toán"}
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
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 w-44 bg-white text-slate-900"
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
                className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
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

          <div
            className={
              showSolution
                ? "p-6 bg-white space-y-5 text-[15px] text-slate-700 border-t border-slate-200/80"
                : "hidden"
            }
          >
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

            {/* TikZ Graphic Figure inside Solution (Analytical Model) */}
            {solutionSvgPath && (
              <figure className="my-4 p-4 sm:p-6 bg-slate-50/90 rounded-2xl border border-slate-200 flex flex-col items-center">
                <div className="w-full flex justify-center overflow-x-auto py-2">
                  <img
                    src={solutionSvgPath}
                    alt={solutionAltText || solutionCaption || "Đồ thị phân tích lời giải"}
                    className="max-h-[360px] w-auto drop-shadow-2xs rounded-lg"
                  />
                </div>
                {solutionCaption && (
                  <figcaption className="text-xs font-semibold text-slate-500 mt-3 text-center">
                    <MathText text={solutionCaption} />
                  </figcaption>
                )}
              </figure>
            )}

            {/* Conclusion */}
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-sm font-bold text-emerald-950 leading-relaxed">
                <MathText text={conclusion} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
