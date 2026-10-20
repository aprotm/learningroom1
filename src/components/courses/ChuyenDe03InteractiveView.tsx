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
  Ruler,
  Maximize2,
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

export const EXAMPLES_DATA_CD03: ExampleData[] = [
  {
    id: "vd-1",
    number: 1,
    title: "Tính cạnh và bán kính đường tròn ngoại tiếp bằng Định lí Sin",
    question:
      "Cho tam giác $ABC$ có $\\hat{B} = 45^\\circ$, $\\hat{C} = 60^\\circ$ và cạnh $BC = 30$. Tính độ dài các cạnh $AB$, $AC$ và bán kính đường tròn ngoại tiếp tam giác $R$ (làm tròn kết quả bán kính $R$ đến hàng phần mười để điền vào ô trống).",
    svgPath: "/tikz/cd03/cd03_fig_1.svg",
    altText: "Tam giác ABC minh họa ví dụ 1",
    caption: "Hình 1: Tam giác $ABC$ với hai góc đáy $\\hat{B}=45^\\circ, \\hat{C}=60^\\circ$ và cạnh đáy $BC=30$.",
    method:
      "Áp dụng định lí tổng ba góc trong tam giác để tìm góc $\\hat{A} = 180^\\circ - (\\hat{B} + \\hat{C})$. Sau đó áp dụng Định lí Sin để tính độ dài các cạnh và bán kính $R$.",
    steps: [
      {
        label: "Bước 1: Tính số đo góc A",
        content:
          "Trong tam giác $ABC$, tổng ba góc bằng $180^\\circ$:\n$$\\hat{A} = 180^\\circ - \\hat{B} - \\hat{C} = 180^\\circ - 45^\\circ - 60^\\circ = 75^\\circ$$",
      },
      {
        label: "Bước 2: Áp dụng định lí sin tính cạnh AB và AC",
        content:
          "Theo định lí sin trong tam giác $ABC$:\n$$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$$\nThay các giá trị đã biết vào hệ thức:\n$$AB = \\frac{BC \\cdot \\sin C}{\\sin A} = \\frac{30 \\cdot \\sin 60^\\circ}{\\sin 75^\\circ} \\approx 26{,}9$$\n$$AC = \\frac{BC \\cdot \\sin B}{\\sin A} = \\frac{30 \\cdot \\sin 45^\\circ}{\\sin 75^\\circ} \\approx 22{,}0$$",
      },
      {
        label: "Bước 3: Tính bán kính đường tròn ngoại tiếp R",
        content:
          "Từ công thức $2R = \\frac{BC}{\\sin A}$, ta có:\n$$R = \\frac{BC}{2\\sin A} = \\frac{30}{2\\sin 75^\\circ} \\approx 15{,}5$$",
      },
    ],
    conclusion: "Vậy bán kính đường tròn ngoại tiếp tam giác là $R \\approx 15{,}5$. Đáp số cần điền là: 15,5.",
    correctAnswer: "15.5",
    practiceType: "numeric",
  },
  {
    id: "vd-2",
    number: 2,
    title: "Ứng dụng Định lí Sin xác định đường kính cổ vật hình tròn",
    question:
      "Các nhà khảo cổ học tìm được một mảnh chiếc đĩa cổ hình tròn bị vỡ. Để xác định đường kính của chiếc đĩa, các nhà khảo cổ lấy ba điểm trên vành đĩa và tiến hành đo đạc thu được kết quả: $BC \\approx 28{,}5\\text{ cm}$; $\\widehat{BAC} \\approx 120^\\circ$. Tính đường kính của chiếc đĩa theo đơn vị xăng-ti-mét (làm tròn kết quả đến hàng đơn vị).",
    svgPath: "/tikz/cd03/cd03_fig_2.svg",
    altText: "Mảnh đĩa vỡ minh họa ví dụ 2",
    caption: "Hình 2: Mảnh đĩa cổ hình tròn với tam giác nội tiếp $ABC$.",
    method:
      "Vành đĩa có dạng đường tròn đi qua ba điểm $A, B, C$, tức là đường tròn ngoại tiếp tam giác $ABC$. Áp dụng trực tiếp Định lí Sin: Đường kính $d = 2R = \\frac{BC}{\\sin A}$.",
    steps: [
      {
        label: "Bước 1: Nhận diện mô hình hình học",
        content:
          "Mảnh đĩa cổ là một phần của hình tròn đi qua ba điểm đo đạc $A, B, C$.\nDo đó, đường kính của chiếc đĩa chính là đường kính đường tròn ngoại tiếp tam giác $ABC$, kí hiệu là $d = 2R$.",
      },
      {
        label: "Bước 2: Áp dụng định lí sin",
        content:
          "Trong tam giác $ABC$, áp dụng định lí sin:\n$$2R = \\frac{BC}{\\sin\\widehat{BAC}}$$\nThay $BC \\approx 28{,}5\\text{ cm}$ và $\\widehat{BAC} = 120^\\circ$:\n$$2R = \\frac{28{,}5}{\\sin 120^\\circ} = \\frac{28{,}5}{\\frac{\\sqrt{3}}{2}} = \\frac{57}{\\sqrt{3}} \\approx 32{,}91\\text{ (cm)}$$",
      },
      {
        label: "Bước 3: Làm tròn kết quả",
        content:
          "Làm tròn kết quả đến hàng đơn vị theo yêu cầu bài toán:\n$$d \\approx 33\\text{ cm}$$",
      },
    ],
    conclusion: "Vậy đường kính của chiếc đĩa khoảng 33 cm. Đáp số cần điền là: 33.",
    correctAnswer: "33",
    practiceType: "numeric",
  },
  {
    id: "vd-3",
    number: 3,
    title: "Kết hợp Định lí Cosin và Sin tính cạnh và bán kính miếng bìa",
    question:
      "Từ một tấm bìa hình tròn, bạn An cắt ra được một hình tam giác có các cạnh $AB = 8\\text{ cm}$, $BC = 15\\text{ cm}$ và góc $\\hat{B} = 60^\\circ$. Tính độ dài cạnh $AC$ và bán kính $R$ của miếng bìa ban đầu (nhập độ dài cạnh $AC$ để điền vào ô trống).",
    svgPath: "/tikz/cd03/cd03_fig_3.svg",
    altText: "Miếng bìa hình tam giác minh họa ví dụ 3",
    caption: "Hình 3: Tấm bìa tròn chứa tam giác $ABC$ với $AB=8\\text{ cm}, BC=15\\text{ cm}, \\hat{B}=60^\\circ$.",
    method:
      "Bước 1 dùng Định lí Cosin tính cạnh đối diện $AC^2 = AB^2 + BC^2 - 2AB \\cdot BC \\cdot \\cos B$. Bước 2 dùng Định lí Sin tính bán kính đường tròn ngoại tiếp $R = \\frac{AC}{2\\sin B}$.",
    steps: [
      {
        label: "Bước 1: Áp dụng định lí cosin tính cạnh AC",
        content:
          "Trong tam giác $ABC$, ta có:\n$$AC^2 = AB^2 + BC^2 - 2AB \\cdot BC \\cdot \\cos B$$\nThay số:\n$$AC^2 = 8^2 + 15^2 - 2 \\cdot 8 \\cdot 15 \\cdot \\cos 60^\\circ$$\n$$AC^2 = 64 + 225 - 240 \\cdot \\frac{1}{2} = 289 - 120 = 169$$\n$$\\Rightarrow AC = \\sqrt{169} = 13\\text{ (cm)}$$",
      },
      {
        label: "Bước 2: Áp dụng định lí sin tính bán kính R",
        content:
          "Bán kính của miếng bìa tròn chính là bán kính đường tròn ngoại tiếp tam giác $ABC$:\n$$\\frac{AC}{\\sin B} = 2R \\Rightarrow R = \\frac{AC}{2\\sin B}$$\nThay $AC = 13$ và $\\hat{B} = 60^\\circ$:\n$$R = \\frac{13}{2\\sin 60^\\circ} = \\frac{13}{2 \\cdot \\frac{\\sqrt{3}}{2}} = \\frac{13}{\\sqrt{3}} = \\frac{13\\sqrt{3}}{3}\\text{ (cm)}$$",
      },
    ],
    conclusion: "Vậy $AC = 13\\text{ cm}$ và $R = \\frac{13\\sqrt{3}}{3}\\text{ cm}$. Đáp số cần điền là: 13.",
    correctAnswer: "13",
    practiceType: "numeric",
  },
  {
    id: "vd-4",
    number: 4,
    title: "Bài toán thực tế: Đo độ cao diều bay từ hai vị trí quan sát",
    question:
      "Người $A$ đứng ở đỉnh của toà nhà quan sát chiếc diều, góc nâng là $\\alpha = 35^\\circ$; mắt người $A$ cách đỉnh tòa nhà $1{,}5\\text{ m}$. Cùng lúc đó ở dưới chân toà nhà, người $B$ quan sát chiếc diều và thấy góc nâng $\\beta = 75^\\circ$; mắt người $B$ cách mặt đất $1{,}5\\text{ m}$. Chiều cao toà nhà là $h = 20\\text{ m}$. Chiếc diều bay cao bao nhiêu mét so với mặt đất (làm tròn kết quả đến hàng đơn vị)?",
    svgPath: "/tikz/cd03/cd03_fig_4.svg",
    altText: "Hình minh họa bài toán diều bay",
    caption: "Hình 4: Mô hình đo độ cao chiếc diều $D$ từ hai vị trí mắt $M$ và $N$ trên cùng trục thẳng đứng.",
    method:
      "Tạo tam giác $MND$ với $M, N$ là vị trí mắt của người $B$ và người $A$ ($MN = h = 20\\text{ m}$). Tính các góc trong tam giác $MND$, dùng Định lí Sin tính $MD$, rồi tính độ cao hình chiếu vuông góc $HD$ và cộng thêm $1{,}5\\text{ m}$.",
    steps: [
      {
        label: "Bước 1: Xác định các góc của tam giác MND",
        content:
          "Đoạn $MN$ thẳng đứng có độ dài bằng chiều cao tòa nhà: $MN = 20\\text{ m}$.\n- Góc tại $N$:\n$$\\widehat{MND} = 90^\\circ + \\alpha = 90^\\circ + 35^\\circ = 125^\\circ$$\n- Góc tại $M$:\n$$\\widehat{NMD} = 90^\\circ - \\beta = 90^\\circ - 75^\\circ = 15^\\circ$$\n- Góc tại $D$:\n$$\\widehat{MDN} = 180^\\circ - 125^\\circ - 15^\\circ = 40^\\circ$$",
      },
      {
        label: "Bước 2: Áp dụng định lí sin tính cạnh MD",
        content:
          "Áp dụng định lí sin trong tam giác $MND$:\n$$\\frac{MD}{\\sin\\widehat{MND}} = \\frac{MN}{\\sin\\widehat{MDN}}$$\n$$\\Rightarrow MD = \\frac{MN \\cdot \\sin 125^\\circ}{\\sin 40^\\circ} = \\frac{20 \\cdot \\sin 125^\\circ}{\\sin 40^\\circ} \\approx 25{,}48\\text{ (m)}$$",
      },
      {
        label: "Bước 3: Tính độ cao chiếc diều so với mặt đất",
        content:
          "Xét tam giác vuông $MHD$ (với $MH$ nằm ngang từ mắt người $B$):\n$$HD = MD \\cdot \\sin 75^\\circ \\approx 25{,}48 \\cdot \\sin 75^\\circ \\approx 24{,}61\\text{ (m)}$$\nKhoảng cách từ chiếc diều đến mặt đất là:\n$$DE = HD + 1{,}5 \\approx 24{,}61 + 1{,}5 = 26{,}11 \\approx 26\\text{ (m)}$$",
      },
    ],
    conclusion: "Vậy con diều bay cao khoảng 26 m so với mặt đất. Đáp số cần điền là: 26.",
    correctAnswer: "26",
    practiceType: "numeric",
  },
  {
    id: "vd-5",
    number: 5,
    title: "Ứng dụng hình học: Tính chi phí thiết kế lan can cong",
    question:
      "Mặt tiền nhà ông An có chiều ngang $AB = 4\\text{ m}$, ông An muốn thiết kế lan can nhô ra có dạng một phần đường tròn $(C)$. Phía trước vướng cây tại $F$ nên ông An cho xây đường cong cách cây $1\\text{ m}$ tính từ trung điểm $D$ của $AB$. Biết $AF = 2\\text{ m}, \\widehat{DAF} = 60^\\circ$ và lan can cao $1\\text{ m}$ làm bằng inox với giá $2{,}2\\text{ triệu/m}^2$. Tính số tiền ông An phải trả (đơn vị nghìn đồng làm tròn đến hàng đơn vị).",
    svgPath: "/tikz/cd03/cd03_fig_5.svg",
    altText: "Lan can nhà ông An",
    caption: "Hình 5: Thiết kế mặt tiền lan can hình cung tròn $(C)$ đi qua $A, E, B$ với tâm $O$.",
    method:
      "Xét tam giác đều $AFD$ để xác định tọa độ tương đối của điểm $E$ trên cung tròn ($ED = 1\\text{ m}$). Dùng định lí cosin trong tam giác $EDB$ tính dây cung $EB$, dùng định lí sin tính bán kính $R = \\sqrt{7}$. Từ đó tính góc ở tâm $\\widehat{AOB}$, độ dài cung tròn và tổng chi phí.",
    steps: [
      {
        label: "Bước 1: Khảo sát tam giác AFD và EDB",
        content:
          "Vì $D$ là trung điểm $AB$ nên $AD = DB = 2\\text{ m}$.\nTam giác $AFD$ có $AF = AD = 2\\text{ m}$ và $\\widehat{DAF} = 60^\\circ$ nên là tam giác đều:\n$$FD = 2\\text{ m} \\Rightarrow ED = FD - FE = 2 - 1 = 1\\text{ m}$$\n$$\\widehat{EAD} = 30^\\circ, \\quad \\widehat{EDB} = 180^\\circ - 60^\\circ = 120^\\circ$$",
      },
      {
        label: "Bước 2: Tính cạnh EB và bán kính R của cung tròn (C)",
        content:
          "Trong tam giác $EDB$, theo định lí cosin:\n$$EB^2 = DE^2 + DB^2 - 2DE \\cdot DB \\cdot \\cos 120^\\circ = 1^2 + 2^2 - 2 \\cdot 1 \\cdot 2 \\cdot \\left(-\\frac{1}{2}\\right) = 7$$\n$$\\Rightarrow EB = \\sqrt{7}$$\nÁp dụng định lí sin trong tam giác $AEB$:\n$$\\frac{EB}{\\sin\\widehat{EAD}} = 2R \\Rightarrow 2R = \\frac{\\sqrt{7}}{\\sin 30^\\circ} = 2\\sqrt{7} \\Rightarrow R = \\sqrt{7}\\text{ (m)}$$",
      },
      {
        label: "Bước 3: Tính góc ở tâm AOB, độ dài cung và chi phí",
        content:
          "Trong tam giác cân $OAB$ với $OA = OB = \\sqrt{7}$ và $AB = 4$:\n$$\\cos\\widehat{AOB} = \\frac{OA^2 + OB^2 - AB^2}{2 \\cdot OA \\cdot OB} = \\frac{7 + 7 - 16}{2 \\cdot 7} = -\\frac{2}{14} = -\\frac{1}{7}$$\n$$\\Rightarrow \\widehat{AOB} \\approx 98{,}21^\\circ \\approx 1{,}714\\text{ rad}$$\nĐộ dài cung tròn $(C)$ là:\n$$l = R \\cdot \\theta = \\sqrt{7} \\cdot 1{,}714 \\approx 4{,}535\\text{ m}$$\nDiện tích lan can: $S = l \\cdot h = 4{,}535 \\cdot 1 = 4{,}535\\text{ m}^2$.\nChi phí làm lan can:\n$$T = 4{,}535 \\times 2{,}2\\text{ triệu} \\approx 9{,}977\\text{ triệu đồng} = 9977\\text{ nghìn đồng}$$",
      },
    ],
    conclusion: "Vậy số tiền ông An phải trả xấp xỉ 9977 nghìn đồng. Đáp số cần điền là: 9977.",
    correctAnswer: "9977",
    practiceType: "numeric",
  },
  {
    id: "vd-6",
    number: 6,
    title: "Tính độ dài hai đường chéo hình bình hành bằng Định lí Cosin",
    question:
      "Cho hình bình hành $ABCD$ có $AB = 6, AD = 8, \\widehat{BAD} = 60^\\circ$. Hãy chọn khẳng định đúng về độ dài hai đường chéo $AC$ và $BD$.",
    svgPath: "/tikz/cd03/cd03_fig_6.svg",
    altText: "Hình bình hành ABCD và các đường chéo",
    caption: "Hình 6: Hình bình hành $ABCD$ với hai đường chéo $AC$ và $BD$.",
    method:
      "Trong hình bình hành, hai góc kề bù nhau nên $\\widehat{ABC} = 180^\\circ - 60^\\circ = 120^\\circ$. Áp dụng Định lí Cosin cho tam giác $ABC$ tính đường chéo dài $AC$, và cho tam giác $ABD$ tính đường chéo ngắn $BD$.",
    steps: [
      {
        label: "Bước 1: Tính góc kề ABC",
        content:
          "Vì $ABCD$ là hình bình hành nên hai góc kề một cạnh bù nhau:\n$$\\widehat{ABC} = 180^\\circ - \\widehat{BAD} = 180^\\circ - 60^\\circ = 120^\\circ$$",
      },
      {
        label: "Bước 2: Tính đường chéo dài AC",
        content:
          "Áp dụng định lí cosin trong tam giác $ABC$ với $BC = AD = 8$:\n$$AC^2 = AB^2 + BC^2 - 2AB \\cdot BC \\cdot \\cos\\widehat{ABC}$$\n$$AC^2 = 6^2 + 8^2 - 2 \\cdot 6 \\cdot 8 \\cdot \\cos 120^\\circ = 36 + 64 - 96 \\cdot \\left(-\\frac{1}{2}\\right) = 100 + 48 = 148$$\n$$\\Rightarrow AC = \\sqrt{148} = 2\\sqrt{37}$$",
      },
      {
        label: "Bước 3: Tính đường chéo ngắn BD",
        content:
          "Áp dụng định lí cosin trong tam giác $ABD$:\n$$BD^2 = AB^2 + AD^2 - 2AB \\cdot AD \\cdot \\cos\\widehat{BAD}$$\n$$BD^2 = 6^2 + 8^2 - 2 \\cdot 6 \\cdot 8 \\cdot \\cos 60^\\circ = 36 + 64 - 96 \\cdot \\frac{1}{2} = 100 - 48 = 52$$\n$$\\Rightarrow BD = \\sqrt{52} = 2\\sqrt{13}$$",
      },
    ],
    conclusion: "Vậy $AC = 2\\sqrt{37}$ và $BD = 2\\sqrt{13}$. Chọn đáp án A.",
    correctAnswer: "A",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$AC = 2\\sqrt{37}; \\ BD = 2\\sqrt{13}$" },
      { key: "B", text: "$AC = 2\\sqrt{13}; \\ BD = 2\\sqrt{37}$" },
      { key: "C", text: "$AC = 12; \\ BD = 7$" },
      { key: "D", text: "$AC = 10; \\ BD = 2\\sqrt{15}$" },
    ],
  },
  {
    id: "vd-7",
    number: 7,
    title: "Tích vô hướng hai vectơ trên hình bình hành",
    question:
      "Cho hình bình hành $ABCD$ có $AB = 3$, $AD = 4$, $\\hat{A} = 60^\\circ$. Gọi $M$ là trung điểm của $CD$. Tính giá trị của tích vô hướng $\\overrightarrow{AM} \\cdot \\overrightarrow{BD}$.",
    svgPath: "/tikz/cd03/cd03_fig_7.svg",
    altText: "Hình bình hành ABCD với trung điểm M",
    caption: "Hình 7: Vectơ $\\overrightarrow{AM}$ và $\\overrightarrow{BD}$ trên hình bình hành $ABCD$.",
    method:
      "Phân tích các vectơ $\\overrightarrow{AM}$ và $\\overrightarrow{BD}$ theo hai vectơ gốc không cùng phương $\\overrightarrow{AB}$ và $\\overrightarrow{AD}$. Khai triển tích vô hướng và thay độ dài cùng góc $\\hat{A} = 60^\\circ$.",
    steps: [
      {
        label: "Bước 1: Phân tích vectơ qua hai vectơ cơ sở",
        content:
          "Biểu diễn $\\overrightarrow{AM}$ qua $\\overrightarrow{AB}$ và $\\overrightarrow{AD}$:\n$$\\overrightarrow{AM} = \\overrightarrow{AD} + \\overrightarrow{DM} = \\overrightarrow{AD} + \\frac{1}{2}\\overrightarrow{DC} = \\overrightarrow{AD} + \\frac{1}{2}\\overrightarrow{AB}$$\nBiểu diễn $\\overrightarrow{BD}$:\n$$\\overrightarrow{BD} = \\overrightarrow{AD} - \\overrightarrow{AB}$$",
      },
      {
        label: "Bước 2: Khai triển biểu thức tích vô hướng",
        content:
          "Ta có:\n$$\\overrightarrow{AM} \\cdot \\overrightarrow{BD} = \\left(\\overrightarrow{AD} + \\frac{1}{2}\\overrightarrow{AB}\\right) \\cdot (\\overrightarrow{AD} - \\overrightarrow{AB})$$\n$$= \\overrightarrow{AD}^2 - \\overrightarrow{AD} \\cdot \\overrightarrow{AB} + \\frac{1}{2}\\overrightarrow{AB} \\cdot \\overrightarrow{AD} - \\frac{1}{2}\\overrightarrow{AB}^2$$\n$$= \\overrightarrow{AD}^2 - \\frac{1}{2}\\overrightarrow{AB} \\cdot \\overrightarrow{AD} - \\frac{1}{2}\\overrightarrow{AB}^2$$",
      },
      {
        label: "Bước 3: Thay số và rút gọn",
        content:
          "Tính các đại lượng:\n- $\\overrightarrow{AD}^2 = AD^2 = 4^2 = 16$\n- $\\overrightarrow{AB}^2 = AB^2 = 3^2 = 9$\n- $\\overrightarrow{AB} \\cdot \\overrightarrow{AD} = AB \\cdot AD \\cdot \\cos 60^\\circ = 3 \\cdot 4 \\cdot 0{,}5 = 6$\nThay vào tích vô hướng:\n$$\\overrightarrow{AM} \\cdot \\overrightarrow{BD} = 16 - \\frac{1}{2} \\cdot 6 - \\frac{1}{2} \\cdot 9 = 16 - 3 - 4{,}5 = 8{,}5 = \\frac{17}{2}$$",
      },
    ],
    conclusion: "Vậy $\\overrightarrow{AM} \\cdot \\overrightarrow{BD} = \\frac{17}{2} = 8{,}5$. Đáp số cần điền là: 17/2.",
    correctAnswer: "17/2",
    practiceType: "numeric",
  },
  {
    id: "vd-8",
    number: 8,
    title: "Cộng vectơ vận tốc: Ca nô chuyển động qua dòng sông chảy",
    question:
      "Một dòng sông chảy từ phía bắc xuống phía nam với vận tốc $10\\text{ km/h}$. Một chiếc ca nô chuyển động từ phía đông sang phía tây với vận tốc $40\\text{ km/h}$ so với mặt nước. Tìm vận tốc của ca nô so với bờ sông (làm tròn kết quả đến hàng phần mười).",
    svgPath: "/tikz/cd03/cd03_fig_8.svg",
    altText: "Ca nô vượt sông",
    caption: "Hình 8: Sơ đồ vectơ vận tốc tổng hợp $\\vec{v}_2 = \\vec{v}_1 + \\vec{v}_0$ của ca nô khi qua sông.",
    method:
      "Áp dụng quy tắc cộng vectơ vận tốc $\\vec{v}_2 = \\vec{v}_1 + \\vec{v}_0$. Do phương di chuyển Đông - Tây vuông góc với dòng chảy Bắc - Nam nên hai vectơ trực giao, tính độ lớn theo Định lí Pythagore.",
    steps: [
      {
        label: "Bước 1: Thiết lập hệ vectơ vận tốc",
        content:
          "Gọi các vectơ vận tốc:\n- $\\vec{v}_0$: vận tốc của dòng nước đối với bờ sông, $|\vec{v}_0| = 10\\text{ km/h}$ (hướng Bắc $\\to$ Nam).\n- $\\vec{v}_1$: vận tốc của ca nô đối với dòng nước, $|\vec{v}_1| = 40\\text{ km/h}$ (hướng Đông $\\to$ Tây).\n- $\\vec{v}_2$: vận tốc thực tế của ca nô đối với bờ sông.",
      },
      {
        label: "Bước 2: Phân tích quan hệ vuông góc",
        content:
          "Theo công thức cộng vận tốc trong cơ học:\n$$\\vec{v}_2 = \\vec{v}_1 + \\vec{v}_0$$\nVì hai hướng Đông - Tây và Bắc - Nam vuông góc với nhau, nên $\\vec{v}_1 \\perp \\vec{v}_0$.",
      },
      {
        label: "Bước 3: Tính toán độ lớn",
        content:
          "Áp dụng định lí Pythagore trong tam giác vuông vận tốc:\n$$|\\vec{v}_2| = \\sqrt{|\\vec{v}_1|^2 + |\\vec{v}_0|^2} = \\sqrt{40^2 + 10^2} = \\sqrt{1600 + 100} = \\sqrt{1700} = 10\\sqrt{17} \\approx 41{,}2\\text{ (km/h)}$$",
      },
    ],
    conclusion: "Vậy vận tốc của ca nô so với bờ sông là $10\\sqrt{17}\\text{ km/h} \\approx 41{,}2\\text{ km/h}$. Đáp số cần điền là: 41.2.",
    correctAnswer: "41.2",
    practiceType: "numeric",
  },
  {
    id: "vd-9",
    number: 9,
    title: "Ứng dụng góc nhìn từ xa: Đo chiều cao tháp bằng Định lí Sin",
    question:
      "Giả sử $CD = h$ là chiều cao của tháp với $C$ là chân tháp. Chọn hai điểm $A, B$ trên mặt đất sao cho $A, B, C$ thẳng hàng. Đo được $AB = 24\\text{ m}, \\widehat{CAD} = 63^\\circ, \\widehat{CBD} = 48^\\circ$. Tính chiều cao $h$ của cái tháp (làm tròn đến hàng đơn vị mét).",
    svgPath: "/tikz/cd03/cd03_fig_9.svg",
    altText: "Chiều cao tháp CD",
    caption: "Hình 9: Phương pháp tam giác đo chiều cao tháp $CD=h$ từ hai mốc đo $A$ và $B$.",
    method:
      "Tính góc $\\widehat{ADB} = \\widehat{CAD} - \\widehat{CBD} = 63^\\circ - 48^\\circ = 15^\\circ$. Áp dụng Định lí Sin trong tam giác $ABD$ tính cạnh $AD$, sau đó trong tam giác vuông $ACD$ tính $h = AD \\cdot \\sin 63^\\circ$.",
    steps: [
      {
        label: "Bước 1: Tính góc ADB của tam giác ABD",
        content:
          "Góc $\\widehat{CAD}$ là góc ngoài tại đỉnh $A$ của tam giác $ABD$, do đó:\n$$\\widehat{CAD} = \\widehat{CBD} + \\widehat{ADB}$$\n$$\\Rightarrow \\widehat{ADB} = \\widehat{CAD} - \\widehat{CBD} = 63^\\circ - 48^\\circ = 15^\\circ$$",
      },
      {
        label: "Bước 2: Áp dụng định lí sin tính cạnh AD",
        content:
          "Trong tam giác $ABD$, theo định lí sin:\n$$\\frac{AD}{\\sin\\widehat{ABD}} = \\frac{AB}{\\sin\\widehat{ADB}}$$\n$$\\Rightarrow AD = \\frac{AB \\cdot \\sin 48^\\circ}{\\sin 15^\\circ} = \\frac{24 \\cdot \\sin 48^\\circ}{\\sin 15^\\circ} \\approx 68{,}91\\text{ (m)}$$",
      },
      {
        label: "Bước 3: Tính chiều cao h của tháp",
        content:
          "Trong tam giác vuông $ACD$ vuông tại $C$:\n$$h = CD = AD \\cdot \\sin\\widehat{CAD} = 68{,}91 \\cdot \\sin 63^\\circ \\approx 61{,}40\\text{ (m)}$$\nLàm tròn đến hàng đơn vị theo yêu cầu: $h \\approx 61\\text{ m}$.",
      },
    ],
    conclusion: "Vậy chiều cao của tháp khoảng 61 mét. Đáp số cần điền là: 61.",
    correctAnswer: "61",
    practiceType: "numeric",
  },
  {
    id: "vd-10",
    number: 10,
    title: "Tính độ dài đoạn nối trung điểm tứ giác vuông góc",
    question:
      "Cho tứ giác $ABCD$ có $M$ và $N$ lần lượt là trung điểm của $AB$ và $CD$. Biết $AD = 2, BC = 3$ và $AD \\perp BC$. Hãy tính giá trị của $MN^2$.",
    svgPath: "/tikz/cd03/cd03_fig_10.svg",
    altText: "Tứ giác ABCD và trung điểm MN",
    caption: "Hình 10: Tứ giác $ABCD$ với hai cạnh đối $AD \\perp BC$ và đoạn nối hai trung điểm $MN$.",
    method:
      "Biểu diễn vectơ $\\overrightarrow{MN} = \\frac{1}{2}(\\overrightarrow{AD} + \\overrightarrow{BC})$ bằng cách cộng hai đường đi qua các đỉnh. Sau đó bình phương vô hướng và tận dụng điều kiện vuông góc $\\overrightarrow{AD} \\cdot \\overrightarrow{BC} = 0$.",
    steps: [
      {
        label: "Bước 1: Thiết lập đẳng thức vectơ trung điểm",
        content:
          "Theo quy tắc chèn điểm:\n$$\\overrightarrow{MN} = \\overrightarrow{MA} + \\overrightarrow{AD} + \\overrightarrow{DN}$$\n$$\\overrightarrow{MN} = \\overrightarrow{MB} + \\overrightarrow{BC} + \\overrightarrow{CN}$$\nCộng hai vế:\n$$2\\overrightarrow{MN} = (\\overrightarrow{MA} + \\overrightarrow{MB}) + (\\overrightarrow{DN} + \\overrightarrow{CN}) + \\overrightarrow{AD} + \\overrightarrow{BC}$$\nVì $M, N$ là trung điểm nên $\\overrightarrow{MA} + \\overrightarrow{MB} = \\vec{0}$ và $\\overrightarrow{DN} + \\overrightarrow{CN} = \\vec{0}$:\n$$\\Rightarrow \\overrightarrow{MN} = \\frac{1}{2}(\\overrightarrow{AD} + \\overrightarrow{BC})$$",
      },
      {
        label: "Bước 2: Bình phương vô hướng",
        content:
          "Bình phương hai vế:\n$$MN^2 = |\\overrightarrow{MN}|^2 = \\frac{1}{4}(\\overrightarrow{AD} + \\overrightarrow{BC})^2$$\n$$MN^2 = \\frac{1}{4}\\left(\\overrightarrow{AD}^2 + \\overrightarrow{BC}^2 + 2\\overrightarrow{AD} \\cdot \\overrightarrow{BC}\\right)$$\n$$MN^2 = \\frac{1}{4}\\left(AD^2 + BC^2 + 2\\overrightarrow{AD} \\cdot \\overrightarrow{BC}\\right)$$",
      },
      {
        label: "Bước 3: Thay số với điều kiện trực giao",
        content:
          "Do $AD \\perp BC$ nên tích vô hướng $\\overrightarrow{AD} \\cdot \\overrightarrow{BC} = 0$.\nThay $AD = 2$ và $BC = 3$:\n$$MN^2 = \\frac{1}{4}(2^2 + 3^2 + 0) = \\frac{1}{4}(4 + 9) = \\frac{13}{4} = 3{,}25$$",
      },
    ],
    conclusion: "Vậy $MN^2 = \\frac{13}{4} = 3{,}25$. Đáp số cần điền là: 13/4.",
    correctAnswer: "13/4",
    practiceType: "numeric",
  },
  {
    id: "vd-11",
    number: 11,
    title: "Cân bằng tĩnh học: Hợp lực của ba lực tác động tại một điểm",
    question:
      "Cho ba lực $\\vec{F}_1 = \\overrightarrow{OA}$, $\\vec{F}_2 = \\overrightarrow{OB}$ và $\\vec{F}_3 = \\overrightarrow{OC}$ cùng tác động vào một vật tại điểm $O$ và vật đứng yên cân bằng. Biết cường độ của $\\vec{F}_1, \\vec{F}_2$ đều là $120\\text{ N}$ và $\\widehat{AOB} = 120^\\circ$. Hãy xác định cường độ của lực $\\vec{F}_3$ (đơn vị Newton).",
    svgPath: "/tikz/cd03/cd03_fig_11.svg",
    altText: "Ba lực cân bằng OADB",
    caption: "Hình 11: Quy tắc hình bình hành tổng hợp hai lực và cân bằng với lực đối ngẫu $\\vec{F}_3$.",
    method:
      "Điều kiện cân bằng tĩnh học: $\\vec{F}_1 + \\vec{F}_2 + \\vec{F}_3 = \\vec{0} \\Rightarrow \\vec{F}_3 = -(\\vec{F}_1 + \\vec{F}_2)$. Dựng hình thoi $OADB$, hợp lực $\\overrightarrow{OD} = \\overrightarrow{OA} + \\overrightarrow{OB}$. Tính độ dài đường chéo $OD$.",
    steps: [
      {
        label: "Bước 1: Dựng hình bình hành hợp lực",
        content:
          "Dựng hình bình hành $OADB$ với $\\overrightarrow{OD} = \\overrightarrow{OA} + \\overrightarrow{OB}$.\nVì $|\overrightarrow{OA}| = |\\overrightarrow{OB}| = 120\\text{ N}$ nên tứ giác $OADB$ là hình thoi.",
      },
      {
        label: "Bước 2: Tính độ dài đường chéo OD",
        content:
          "Trong hình thoi $OADB$, đường chéo $OD$ là phân giác của góc $\\widehat{AOB} = 120^\\circ$:\n$$\\widehat{AOD} = \\frac{1}{2} \\cdot 120^\\circ = 60^\\circ$$\nTam giác $OAD$ cân tại $A$ ($OA = AD$) lại có một góc bằng $60^\\circ$ nên là tam giác đều.\nDo đó:\n$$OD = OA = 120\\text{ N}$$",
      },
      {
        label: "Bước 3: Xác định lực cân bằng F3",
        content:
          "Vì vật đứng yên cân bằng nên:\n$$\\vec{F}_1 + \\vec{F}_2 + \\vec{F}_3 = \\vec{0} \\iff \\overrightarrow{OD} + \\overrightarrow{OC} = \\vec{0} \\iff \\overrightarrow{OC} = -\\overrightarrow{OD}$$\nNhư vậy lực $\\vec{F}_3$ ngược hướng với hợp lực $\\vec{F}_1 + \\vec{F}_2$, và có cường độ:\n$$|\\vec{F}_3| = OC = OD = 120\\text{ N}$$",
      },
    ],
    conclusion: "Vậy cường độ của lực $\\vec{F}_3$ là 120 N. Đáp số cần điền là: 120.",
    correctAnswer: "120",
    practiceType: "numeric",
  },
  {
    id: "vd-12",
    number: 12,
    title: "Phân tích vectơ theo hai vectơ không cùng phương trên hình bình hành",
    question:
      "Cho hình bình hành $ABCD$. Đặt $\\overrightarrow{AB} = \\vec{a}, \\overrightarrow{AD} = \\vec{b}$. Gọi $O$ là giao điểm của hai đường chéo $AC$ và $BD$, $M$ là trung điểm của $CD$, $G$ là trọng tâm của tam giác $OBC$. Hãy chọn đẳng thức biểu diễn đúng vectơ $\\overrightarrow{AG}$ theo $\\vec{a}$ và $\\vec{b}$.",
    svgPath: "/tikz/cd03/cd03_fig_12.svg",
    altText: "Vectơ hình bình hành ABCD và trọng tâm G",
    caption: "Hình 12: Biểu diễn trọng tâm $G$ và các vectơ trong hình bình hành $ABCD$.",
    method:
      "Biểu diễn các điểm $O, C$ qua $\\vec{a}$ và $\\vec{b}$. Dùng tính chất trọng tâm tam giác: $\\overrightarrow{AG} = \\frac{1}{3}(\\overrightarrow{AO} + \\overrightarrow{AB} + \\overrightarrow{AC})$ rồi thu gọn hệ số.",
    steps: [
      {
        label: "Bước 1: Biểu diễn vectơ AC và AO",
        content:
          "Theo quy tắc hình bình hành:\n$$\\overrightarrow{AC} = \\overrightarrow{AB} + \\overrightarrow{AD} = \\vec{a} + \\vec{b}$$\nVì $O$ là trung điểm đường chéo $AC$:\n$$\\overrightarrow{AO} = \\frac{1}{2}\\overrightarrow{AC} = \\frac{1}{2}\\vec{a} + \\frac{1}{2}\\vec{b}$$",
      },
      {
        label: "Bước 2: Sử dụng tính chất trọng tâm tam giác OBC",
        content:
          "Vì $G$ là trọng tâm của tam giác $OBC$, với đỉnh gốc $A$ bất kì ta luôn có:\n$$\\overrightarrow{AG} = \\frac{1}{3}(\\overrightarrow{AO} + \\overrightarrow{AB} + \\overrightarrow{AC})$$\nThay các biểu thức vectơ vừa tìm được:\n$$\\overrightarrow{AG} = \\frac{1}{3}\\left[\\left(\\frac{1}{2}\\vec{a} + \\frac{1}{2}\\vec{b}\\right) + \\vec{a} + (\\vec{a} + \\vec{b})\\right]$$",
      },
      {
        label: "Bước 3: Thu gọn các hệ số của a và b",
        content:
          "Cộng các hệ số tương ứng:\n- Hệ số của $\\vec{a}$: $\\frac{1}{2} + 1 + 1 = \\frac{5}{2}$\n- Hệ số của $\\vec{b}$: $\\frac{1}{2} + 1 = \\frac{3}{2}$\nNhân với $\\frac{1}{3}$ ở ngoài ngoặc:\n$$\\overrightarrow{AG} = \\frac{1}{3}\\left(\\frac{5}{2}\\vec{a} + \\frac{3}{2}\\vec{b}\\right) = \\frac{5}{6}\\vec{a} + \\frac{1}{2}\\vec{b}$$",
      },
    ],
    conclusion:
      "Vậy $\\overrightarrow{AG} = \\frac{5}{6}\\vec{a} + \\frac{1}{2}\\vec{b}$ (cùng với $\\overrightarrow{AC} = \\vec{a} + \\vec{b}$, $\\overrightarrow{AO} = \\frac{1}{2}\\vec{a} + \\frac{1}{2}\\vec{b}$, $\\overrightarrow{AM} = \\frac{1}{2}\\vec{a} + \\vec{b}$, $\\overrightarrow{CG} = -\\frac{1}{6}\\vec{a} - \\frac{1}{2}\\vec{b}$). Chọn đáp án A.",
    correctAnswer: "A",
    practiceType: "mcq",
    mcqOptions: [
      { key: "A", text: "$\\overrightarrow{AG} = \\frac{5}{6}\\vec{a} + \\frac{1}{2}\\vec{b}$" },
      { key: "B", text: "$\\overrightarrow{AG} = \\frac{1}{2}\\vec{a} + \\frac{5}{6}\\vec{b}$" },
      { key: "C", text: "$\\overrightarrow{AG} = \\frac{2}{3}\\vec{a} + \\frac{1}{3}\\vec{b}$" },
      { key: "D", text: "$\\overrightarrow{AG} = \\vec{a} + \\frac{1}{2}\\vec{b}$" },
    ],
  },
  {
    id: "vd-13",
    number: 13,
    title: "Ứng dụng trắc địa: Tính độ dài cầu dân sinh nối thẳng qua hồ",
    question:
      "Để tránh một cái hồ lớn, đường giao thông hiện tại phải đi vòng qua các điểm $B, C, D, E$ như hình vẽ. Biết $BC = 11\\text{ km}, CD = 10\\text{ km}, DE = 8\\text{ km}, \\widehat{BCD} = 101^\\circ, \\widehat{CDE} = 140^\\circ$. Nếu bắc một chiếc cầu dân sinh thẳng từ $B$ đến $E$ thì độ dài chiếc cầu bằng bao nhiêu kilomet? (làm tròn kết quả đến hàng đơn vị).",
    svgPath: "/tikz/cd03/cd03_fig_13.svg",
    altText: "Bắc cầu qua hồ nước",
    caption: "Hình 13: Mô hình trắc địa tính độ dài cây cầu thẳng $BE$ nối hai bờ hồ.",
    method:
      "Nối đường chéo phụ $BD$. Áp dụng Định lí Cosin trong tam giác $BCD$ tính độ dài $BD$. Áp dụng Định lí Sin tính góc $\\widehat{BDC}$, từ đó suy ra góc $\\widehat{BDE} = 140^\\circ - \\widehat{BDC}$. Cuối cùng áp dụng Định lí Cosin trong tam giác $BDE$ để tính độ dài cầu $BE$.",
    steps: [
      {
        label: "Bước 1: Tính độ dài đoạn thẳng phụ BD",
        content:
          "Trong tam giác $BCD$, áp dụng định lí cosin:\n$$BD^2 = BC^2 + CD^2 - 2BC \\cdot CD \\cdot \\cos\\widehat{BCD}$$\n$$BD^2 = 11^2 + 10^2 - 2 \\cdot 11 \\cdot 10 \\cdot \\cos 101^\\circ$$\n$$BD^2 = 121 + 100 - 220 \\cdot (-0{,}1908) \\approx 221 + 41{,}98 = 262{,}98$$\n$$\\Rightarrow BD \\approx \\sqrt{262{,}98} \\approx 16{,}22\\text{ (km)}$$",
      },
      {
        label: "Bước 2: Tính góc BDC và góc BDE",
        content:
          "Áp dụng định lí sin trong tam giác $BCD$:\n$$\\frac{BC}{\\sin\\widehat{BDC}} = \\frac{BD}{\\sin\\widehat{BCD}}$$\n$$\\Rightarrow \\sin\\widehat{BDC} = \\frac{BC \\cdot \\sin 101^\\circ}{BD} = \\frac{11 \\cdot \\sin 101^\\circ}{16{,}22} \\approx 0{,}6656$$\n$$\\Rightarrow \\widehat{BDC} \\approx 41{,}73^\\circ \\approx 42^\\circ$$\nDo đó:\n$$\\widehat{BDE} = \\widehat{CDE} - \\widehat{BDC} \\approx 140^\\circ - 42^\\circ = 98^\\circ$$",
      },
      {
        label: "Bước 3: Tính độ dài cây cầu thẳng BE",
        content:
          "Áp dụng định lí cosin trong tam giác $BDE$:\n$$BE^2 = BD^2 + DE^2 - 2BD \\cdot DE \\cdot \\cos\\widehat{BDE}$$\n$$BE^2 \\approx 16{,}22^2 + 8^2 - 2 \\cdot 16{,}22 \\cdot 8 \\cdot \\cos 98^\\circ$$\n$$BE^2 \\approx 263{,}09 + 64 - 259{,}52 \\cdot (-0{,}1392) \\approx 327{,}09 + 36{,}12 = 363{,}21$$\n$$\\Rightarrow BE \\approx \\sqrt{363{,}21} \\approx 19{,}06 \\approx 19\\text{ (km)}$$",
      },
    ],
    conclusion: "Vậy độ dài chiếc cầu nối thẳng từ $B$ đến $E$ xấp xỉ 19 km. Đáp số cần điền là: 19.",
    correctAnswer: "19",
    practiceType: "numeric",
  },
];

export function ChuyenDe03InteractiveView() {
  const [activeTab, setActiveTab] = useState<"all" | "theory" | "examples">("all");

  React.useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if ((hash.startsWith("#vd-") || hash === "#practice-section") && activeTab === "theory") {
        setActiveTab("all");
      } else if (hash.startsWith("#sec-") && activeTab === "examples") {
        setActiveTab("all");
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [activeTab]);

  return (
    <div className="space-y-10">
      {/* Editorial Header */}
      <div className="border-b border-slate-200/90 pb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider">
            CHUYÊN ĐỀ 03 / 20
          </span>
          <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> TƯ DUY ĐỊNH LƯỢNG
          </span>
          <span className="text-xs text-slate-500 font-mono font-medium">
            MÃ: LEMP_CD03 • HSA 2026
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight mb-3">
          Hệ Thức Lượng Trong Tam Giác & Vectơ
        </h1>
        <div className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-4xl">
          <MathText text="Toàn bộ nền tảng hệ thức lượng trong tam giác và công cụ giải tích vectơ: Định lí Cosin, Định lí Sin, 5 công thức tính diện tích & bán kính, công thức độ dài đường trung tuyến, các quy tắc trung điểm - trọng tâm và tích vô hướng ứng dụng giải quyết bài toán thực tế trong đề thi ĐGNL HSA." />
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
            Lý thuyết trọng tâm (9 mục)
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

      {/* PHẦN 1: TÓM TẮT LÝ THUYẾT TRỌNG TÂM */}
      {(activeTab === "all" || activeTab === "theory") && (
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
              <BookOpen className="w-6 h-6 text-blue-600" />
              I. Lý Thuyết Trọng Tâm & Hệ Thức Cốt Lõi
            </h2>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Trang 41 – 44 SGK EMP
            </span>
          </div>

          {/* Section 1: Một số đẳng thức lượng giác */}
          <div
            id="sec-1"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                1
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Một số đẳng thức lượng giác cơ bản
              </h3>
            </div>
            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div>
                <MathText text="Cho góc $\alpha$ thỏa mãn $0^\circ \le \alpha \le 180^\circ$. Khi đó các giá trị lượng giác thỏa mãn:" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
                <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center shadow-2xs">
                  <MathText text="$$\\tan \alpha = \frac{\sin \alpha}{\cos \alpha} \quad (\alpha \neq 90^\circ)$$" />
                  <MathText text="$$\\cot \alpha = \frac{\cos \alpha}{\sin \alpha} \quad (\alpha \neq 0^\circ, \alpha \neq 180^\circ)$$" />
                </div>
                <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center shadow-2xs">
                  <MathText text="$$\\sin^2 \alpha + \cos^2 \alpha = 1$$" />
                  <MathText text="$$\\tan \alpha \cdot \cot \alpha = 1 \quad (\alpha \notin \{0^\circ, 90^\circ, 180^\circ\})$$" />
                </div>
              </div>
              <p className="text-xs text-slate-500 italic">
                <MathText text="* Lưu ý: Với hai góc bù nhau ($\alpha$ và $180^\circ - \alpha$): $\sin(180^\circ - \alpha) = \sin\alpha$, $\cos(180^\circ - \alpha) = -\cos\alpha$." />
              </p>
            </div>
          </div>

          {/* Section 2: Định lý Cosin */}
          <div
            id="sec-2"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                2
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Định lý Cosin & Hệ quả tính góc
              </h3>
            </div>
            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div>
                <MathText text="Cho tam giác $ABC$ có các cạnh đối diện lần lượt là $BC = a, CA = b, AB = c$." />
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center my-2 shadow-2xs">
                <MathText text="$$a^2 = b^2 + c^2 - 2bc \cos A$$" />
                <MathText text="$$b^2 = c^2 + a^2 - 2ca \cos B$$" />
                <MathText text="$$c^2 = a^2 + b^2 - 2ab \cos C$$" />
              </div>
              <div className="p-4 bg-blue-50/80 rounded-2xl border border-blue-200 text-center">
                <span className="text-xs font-bold text-blue-900 uppercase block mb-1">
                  Hệ quả tính góc trong tam giác:
                </span>
                <MathText text="$$\cos A = \frac{b^2 + c^2 - a^2}{2bc}, \quad \cos B = \frac{c^2 + a^2 - b^2}{2ca}, \quad \cos C = \frac{a^2 + b^2 - c^2}{2ab}$$" />
              </div>
            </div>
          </div>

          {/* Section 3: Định lý Sin */}
          <div
            id="sec-3"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                3
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Định lý Sin trong tam giác
              </h3>
            </div>
            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div>
                <MathText text="Cho tam giác $ABC$ nội tiếp đường tròn bán kính $R$. Khi đó tỉ số giữa mỗi cạnh và sin của góc đối diện luôn bằng đường kính đường tròn ngoại tiếp:" />
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center my-2 shadow-2xs">
                <MathText text="$$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$$" />
              </div>
              <div className="text-xs text-slate-600 pl-3 border-l-2 border-blue-400">
                <MathText text="Từ định lí Sin, ta dễ dàng suy ra: $a = 2R\sin A, \ b = 2R\sin B, \ c = 2R\sin C$, và $R = \frac{a}{2\sin A} = \frac{b}{2\sin B} = \frac{c}{2\sin C}$." />
              </div>
            </div>
          </div>

          {/* Section 4: Tính diện tích tam giác & Bán kính R, r */}
          <div
            id="sec-4"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                4
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                5 Công thức tính diện tích & Bán kính nội/ngoại tiếp
              </h3>
            </div>
            <div className="space-y-4 text-slate-700 leading-relaxed text-[15px]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-blue-700 uppercase block">
                    1. Theo cạnh và góc xen giữa:
                  </span>
                  <MathText text="$$S = \\frac{1}{2}bc \\sin A = \\frac{1}{2}ca \\sin B = \\frac{1}{2}ab \\sin C$$" />
                </div>
                <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-emerald-700 uppercase block">
                    2. Công thức Heron (3 cạnh):
                  </span>
                  <MathText text="$$S = \\sqrt{p(p-a)(p-b)(p-c)}$$" />
                  <span className="text-xs text-slate-500 block text-center">
                    <MathText text="Với nửa chu vi $p = \\frac{a+b+c}{2}$" />
                  </span>
                </div>
                <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-purple-700 uppercase block">
                    3. Bán kính ngoại tiếp R:
                  </span>
                  <MathText text="$$R = \\frac{abc}{4S} \\iff S = \\frac{abc}{4R}$$" />
                </div>
                <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold text-amber-700 uppercase block">
                    4. Bán kính nội tiếp r:
                  </span>
                  <MathText text="$$S = p \\cdot r \\iff r = \\frac{S}{p}$$" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Độ dài đường trung tuyến */}
          <div
            id="sec-5"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                5
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Công thức độ dài đường trung tuyến
              </h3>
            </div>
            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px] sm:text-[16px]">
              <div>
                <MathText text="Gọi $m_a, m_b, m_c$ lần lượt là độ dài các đường trung tuyến xuất phát từ các đỉnh $A, B, C$ của tam giác $ABC$:" />
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center my-2 shadow-2xs">
                <MathText text="$$m_a^2 = \\frac{b^2 + c^2}{2} - \\frac{a^2}{4}, \\quad m_b^2 = \\frac{a^2 + c^2}{2} - \\frac{b^2}{4}, \\quad m_c^2 = \\frac{a^2 + b^2}{2} - \\frac{c^2}{4}$$" />
              </div>
            </div>
          </div>

          {/* Section 6, 7: Trung điểm & Trọng tâm */}
          <div
            id="sec-6"
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div className="p-6 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                  6
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Quy tắc Trung điểm đoạn thẳng
                </h3>
              </div>
              <p className="text-sm text-slate-700">
                <MathText text="Nếu $I$ là trung điểm của đoạn thẳng $AB$, với mọi điểm $M$ bất kì ta luôn có:" />
              </p>
              <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-center">
                <MathText text="$$\\overrightarrow{MA} + \\overrightarrow{MB} = 2\\overrightarrow{MI}$$" />
              </div>
            </div>

            <div
              id="sec-7"
              className="p-6 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-3"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                  7
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Quy tắc Trọng tâm tam giác
                </h3>
              </div>
              <p className="text-sm text-slate-700">
                <MathText text="Nếu $G$ là trọng tâm của tam giác $ABC$, với mọi điểm $M$ bất kì ta luôn có:" />
              </p>
              <div className="p-3 bg-white rounded-xl border border-slate-200 text-center space-y-1">
                <MathText text="$$\\overrightarrow{MA} + \\overrightarrow{MB} + \\overrightarrow{MC} = 3\\overrightarrow{MG}$$" />
                <MathText text="$$MA^2 + MB^2 + MC^2 = 3MG^2 + GA^2 + GB^2 + GC^2$$" />
              </div>
            </div>
          </div>

          {/* Section 8: Hai vectơ cùng phương & Thẳng hàng */}
          <div
            id="sec-8"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                8
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Điều kiện cùng phương và Ba điểm thẳng hàng
              </h3>
            </div>
            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px]">
              <ul className="space-y-2 list-disc pl-5">
                <li>
                  <MathText text="Điều kiện cần và đủ để hai vectơ $\\vec{a}$ và $\\vec{b}$ (với $\\vec{b} \\neq \\vec{0}$) cùng phương là có số thực $k$ sao cho $\\vec{a} = k\\vec{b}$." />
                </li>
                <li>
                  <MathText text="Điều kiện cần và đủ để ba điểm phân biệt $A, B, C$ thẳng hàng là tồn tại số thực $k$ sao cho $\\overrightarrow{AB} = k\\overrightarrow{AC}$." />
                </li>
              </ul>
            </div>
          </div>

          {/* Section 9: Tích vô hướng */}
          <div
            id="sec-9"
            className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/90 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                9
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Tích vô hướng của hai vectơ & Tính chất
              </h3>
            </div>
            <div className="space-y-3 text-slate-700 leading-relaxed text-[15px]">
              <div>
                <MathText text="Tích vô hướng của hai vectơ $\\vec{a}$ và $\\vec{b}$ là một số thực, kí hiệu là $\\vec{a} \\cdot \\vec{b}$, xác định bởi:" />
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center my-2 shadow-2xs">
                <MathText text="$$\\vec{a} \\cdot \\vec{b} = |\\vec{a}| \\cdot |\\vec{b}| \\cdot \\cos(\\vec{a}, \\vec{b})$$" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-white rounded-xl border border-slate-200 text-center text-xs">
                  <span className="font-bold text-blue-700 block mb-1">Cùng hướng:</span>
                  <MathText text="$$\\vec{a} \\cdot \\vec{b} = |\\vec{a}| \\cdot |\\vec{b}|$$" />
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200 text-center text-xs">
                  <span className="font-bold text-rose-700 block mb-1">Ngược hướng:</span>
                  <MathText text="$$\\vec{a} \\cdot \\vec{b} = -|\\vec{a}| \\cdot |\\vec{b}|$$" />
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200 text-center text-xs">
                  <span className="font-bold text-emerald-700 block mb-1">Trực giao (vuông góc):</span>
                  <MathText text="$$\\vec{a} \\perp \\vec{b} \\iff \\vec{a} \\cdot \\vec{b} = 0$$" />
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
              II. Hệ Thống 13 Ví Dụ Mẫu Chuẩn Mực (Đầy Đủ 100%)
            </h2>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Có kiểm tra đáp án & Lời giải 3 bước
            </span>
          </div>

          <div className="space-y-8">
            {EXAMPLES_DATA_CD03.map((example) => (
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
  svgPath,
  altText,
  caption,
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

  const parseNumericValue = (val: string): number => {
    if (!val) return NaN;
    let s = val.trim().toLowerCase().replace(/\s+/g, "").replace(",", ".");
    s = s.replace(/(?:km\/h|triệu|nghìn|newton|niutơn|mét|cm|km|m|n|đáp\s*số:?)/gi, "");

    // Fraction format: "17/2"
    if (s.includes("/")) {
      const parts = s.split("/");
      if (parts.length === 2) {
        const num = parseFloat(parts[0]);
        const den = parseFloat(parts[1]);
        if (!isNaN(num) && !isNaN(den) && den !== 0) {
          return num / den;
        }
      }
    }

    // Radical/Square root format: "10sqrt(17)", "10\sqrt{17}", "2\sqrt{13}"
    const sqrtMatch = s.match(/^(\d+(?:\.\d+)?)?\*?(?:\\)?sqrt(?:\{|\()(\d+(?:\.\d+)?)(?:\}|\))$/);
    if (sqrtMatch) {
      const coef = sqrtMatch[1] ? parseFloat(sqrtMatch[1]) : 1;
      const rad = parseFloat(sqrtMatch[2]);
      if (!isNaN(coef) && !isNaN(rad) && rad >= 0) {
        return coef * Math.sqrt(rad);
      }
    }

    return parseFloat(s);
  };

  const checkAnswerMatch = (user: string, correct: string) => {
    const uClean = user.trim().toLowerCase().replace(/\s+/g, "").replace(",", ".");
    const cClean = correct.trim().toLowerCase().replace(/\s+/g, "").replace(",", ".");
    if (!uClean) return false;
    if (uClean === cClean) return true;

    const valU = parseNumericValue(user);
    const valC = parseNumericValue(correct);

    if (!isNaN(valU) && !isNaN(valC)) {
      if (Math.abs(valU - valC) < 0.15) {
        return true;
      }
      if (Number.isInteger(valC) && Math.round(valU) === valC && Math.abs(valU - valC) < 0.51) {
        return true;
      }
    }

    return false;
  };

  const handleCheckAnswer = () => {
    if (practiceType === "numeric") {
      if (checkAnswerMatch(userAnswer, correctAnswer)) {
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
      </div>
    </article>
  );
}
