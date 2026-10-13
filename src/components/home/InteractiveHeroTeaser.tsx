"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  ArrowRight, 
  Lightbulb, 
  ShieldAlert, 
  ChevronRight,
  Calculator,
  Layers,
  Sparkles,
  Calendar,
  Flame,
  Award,
  BookOpen,
  Check
} from "lucide-react";
import katex from "katex";
import { MathText } from "@/components/ui/MathText";
import { STREAK_STORAGE_KEY, StudentStreakData } from "./StudentActivityStreakCard";

export interface DailyQuizQuestion {
  id: string;
  subject: "Toán học" | "Ngữ văn" | "Tiếng Anh & Khoa học";
  topic: string;
  category: "Tư duy Định lượng" | "Tư duy Định tính" | "Khoa học & Tiếng Anh";
  difficulty: "Thông hiểu" | "Vận dụng" | "Vận dụng cao";
  prompt: string;
  latexFormula?: string;
  options: {
    id: string;
    label: string;
    text: string;
    isLatex?: boolean;
  }[];
  correctId: string;
  solutionTitle: string;
  solutionSteps: {
    step: string;
    detail: string;
    formula?: string;
  }[];
  trapAnalysis: string;
  methodTip: string;
  casioTip?: string;
}

// Ngân hàng Quiz ngày xoay vòng theo ngày trong tuần (7 ngày x 3 môn chuẩn HSA ĐHQGHN)
export const WEEKLY_QUIZ_SCHEDULE: Record<number, DailyQuizQuestion[]> = {
  // Chủ nhật (Day 0)
  0: [
    {
      id: "d0-toan",
      subject: "Toán học",
      topic: "Tối ưu hóa & Giá trị lớn nhất",
      category: "Tư duy Định lượng",
      difficulty: "Vận dụng cao",
      prompt: "Một xưởng sản xuất cần làm thùng chứa dạng hình hộp chữ nhật không nắp có thể tích $V = 4\\,\\text{m}^3$. Đáy là hình chữ nhật có chiều dài gấp đôi chiều rộng. Hỏi diện tích toàn phần của thùng nhỏ nhất gần giá trị nào nhất?",
      latexFormula: "V = 2x^2 h = 4 \\implies h = \\dfrac{2}{x^2}",
      options: [
        { id: "A", label: "A", text: "11,2 m²" },
        { id: "B", label: "B", text: "13,8 m²" },
        { id: "C", label: "C", text: "12,6 m²" },
        { id: "D", label: "D", text: "15,4 m²" },
      ],
      correctId: "B",
      solutionTitle: "Phương pháp tìm cực trị hàm 1 biến & BĐT Cauchy",
      solutionSteps: [
        {
          step: "Bước 1: Thiết lập biểu thức diện tích S(x)",
          detail: "Gọi chiều rộng đáy là $x > 0$, chiều dài đáy là $2x$. Diện tích toàn phần không nắp: $S(x) = 2x^2 + 2xh + 2(2x)h = 2x^2 + 6xh = 2x^2 + \\frac{12}{x}$.",
          formula: "S(x) = 2x^2 + \\dfrac{6}{x} + \\dfrac{6}{x} \\ge 3\\sqrt[3]{2x^2 \\cdot \\dfrac{6}{x} \\cdot \\dfrac{6}{x}} = 3\\sqrt[3]{72} \\approx 12,47"
        },
        {
          step: "Bước 2: Tìm giá trị chính xác bằng đạo hàm",
          detail: "Đạo hàm: $S'(x) = 4x - \\frac{12}{x^2} = 0 \\implies x^3 = 3 \\implies x = \\sqrt[3]{3} \\approx 1,442$.",
          formula: "S_{\\min} = 2(3)^{2/3} + \\dfrac{12}{\\sqrt[3]{3}} = 6\\sqrt[3]{9} \\approx 13,82\\,\\text{m}^2"
        }
      ],
      trapAnalysis: "Bẫy thùng không nắp: Thùng không nắp chỉ tính 1 mặt đáy ($2x^2$). Học sinh hay nhầm công thức hình hộp có nắp dẫn đến chọn phương án sai.",
      methodTip: "Khi gặp bài toán chi phí/diện tích nhỏ nhất, luôn rút chiều cao $h$ theo $x$ qua thể tích $V$, sau đó đạo hàm hoặc dùng Cauchy 3 số.",
      casioTip: "Dùng TABLE (Mode 8): Nhập f(x) = 2x² + 12/x, Start: 0.5, End: 3, Step: 0.1 để dò giá trị cực tiểu ~13,8."
    },
    {
      id: "d0-van",
      subject: "Ngữ văn",
      topic: "Đọc hiểu văn bản thông tin HSA",
      category: "Tư duy Định tính",
      difficulty: "Thông hiểu",
      prompt: "Đọc đoạn văn sau và xác định phương thức biểu đạt chính:\n\"Trí tuệ nhân tạo (AI) đang tái định hình cách thức con người làm việc và tiếp cận tri thức. Tuy nhiên, AI không thể thay thế được sự thấu cảm, tư duy phê phán và trách nhiệm đạo đức vốn là đặc quyền của con người.\"",
      options: [
        { id: "A", label: "A", text: "Thuyết minh" },
        { id: "B", label: "B", text: "Nghị luận" },
        { id: "C", label: "C", text: "Biểu cảm" },
        { id: "D", label: "D", text: "Tự sự" },
      ],
      correctId: "B",
      solutionTitle: "Nhận diện phương thức biểu đạt qua mục đích văn bản",
      solutionSteps: [
        {
          step: "Bước 1: Phân tích mục đích phát ngôn",
          detail: "Đoạn văn trình bày quan điểm, bàn luận và đánh giá về vai trò cũng như giới hạn của AI đối với con người.",
        },
        {
          step: "Bước 2: Đối chiếu đặc trưng phương thức",
          detail: "Văn bản đưa ra luận điểm (\"AI không thể thay thế...\") và lập luận logic để thuyết phục người đọc $\\to$ Phương thức chính là Nghị luận."
        }
      ],
      trapAnalysis: "Bẫy Thuyết minh: Đề tài công nghệ dễ khiến học sinh nhầm sang thuyết minh tri thức khách quan. Nhưng từ ngữ mang tính tranh luận (\"Tuy nhiên\", \"đặc quyền\") khẳng định đây là nghị luận.",
      methodTip: "Xem xét mục đích: Cung cấp thông tin thuần túy là Thuyết minh; bày tỏ quan điểm, đánh giá đúng/sai là Nghị luận."
    },
    {
      id: "d0-anh",
      subject: "Tiếng Anh & Khoa học",
      topic: "Reading Comprehension & Inference",
      category: "Khoa học & Tiếng Anh",
      difficulty: "Vận dụng",
      prompt: "Read the excerpt: \"Although renewable energy has seen exponential growth, fossil fuels still account for over 70% of global energy consumption due to existing infrastructure inertia.\"\nWhat can be inferred from the sentence?",
      options: [
        { id: "A", label: "A", text: "Renewable energy has completely replaced traditional fuels." },
        { id: "B", label: "B", text: "Transitioning away from fossil fuels faces structural obstacles." },
        { id: "C", label: "C", text: "Infrastructure plays no role in global energy adoption." },
        { id: "D", label: "D", text: "Governments have halted renewable energy investments." },
      ],
      correctId: "B",
      solutionTitle: "Kỹ năng suy luận ý chính (Inference)",
      solutionSteps: [
        {
          step: "Bước 1: Phân tích từ khóa cốt lõi",
          detail: "Cụm \"infrastructure inertia\" nghĩa là sức ì của cơ sở hạ tầng cũ, giải thích lý do nhiên liệu hóa thạch vẫn chiếm hơn 70%.",
          formula: "\\text{Infrastructure inertia} \\implies \\text{Structural obstacles}"
        },
        {
          step: "Bước 2: Loại trừ phương án sai",
          detail: "A mâu thuẫn (\"still account for over 70%\"); C sai thực tế đoạn văn; D không được đề cập."
        }
      ],
      trapAnalysis: "Bẫy từ vựng học thuật: 'Inertia' (quán tính, sức ì) là rào cản mang tính cấu trúc hệ thống (structural obstacles).",
      methodTip: "Trong câu hỏi suy luận HSA Tiếng Anh, đáp án đúng thường diễn đạt lại (paraphrase) nguyên nhân cốt lõi bằng từ vựng tương đương cấp độ cao hơn."
    }
  ],

  // Thứ 2 (Day 1)
  1: [
    {
      id: "d1-toan",
      subject: "Toán học",
      topic: "Cực trị hàm hợp (Khảo sát nhanh)",
      category: "Tư duy Định lượng",
      difficulty: "Vận dụng cao",
      prompt: "Cho hàm số $f(x)$ có bảng biến thiên với 2 điểm cực trị tại $x = -1$ và $x = 2$. Hỏi hàm số sau có bao nhiêu điểm cực trị?",
      latexFormula: "g(x) = f(x^2 - 2x)",
      options: [
        { id: "A", label: "A", text: "3 điểm" },
        { id: "B", label: "B", text: "5 điểm" },
        { id: "C", label: "C", text: "4 điểm" },
        { id: "D", label: "D", text: "2 điểm" },
      ],
      correctId: "A",
      solutionTitle: "Phương pháp Khảo sát Hàm hợp & Điểm tiếp xúc",
      solutionSteps: [
        {
          step: "Bước 1: Khảo sát hàm lõi u(x)",
          detail: "Hàm lõi $u = x^2 - 2x$ có đỉnh cực tiểu tại $x = 1$, giá trị đáy $u_{\\min} = -1$.",
          formula: "u'(x) = 2x - 2 = 0 \\implies x = 1, u(1) = -1"
        },
        {
          step: "Bước 2: Xét tương giao với các mốc cực trị gốc t_i",
          detail: "Mốc $t_1 = -1$: Tiếp xúc đáy nghiệm kép $\\implies$ KHÔNG sinh thêm cực trị. Mốc $t_2 = 2 > -1$: Cắt xuyên qua 2 nhánh $\\implies$ sinh 2 cực trị mới.",
          formula: "t_1 = -1 \\text{ (tiếp xúc)}, \\quad t_2 = 2 \\text{ (cắt 2 nghiệm đơn)}"
        },
        {
          step: "Bước 3: Tổng số điểm cực trị",
          detail: "Tổng số cực trị $N = 1 + 2 = 3$ điểm cực trị.",
          formula: "N = (\\text{Cực trị của } u) + (\\text{Số điểm cắt xuyên}) = 1 + 2 = 3"
        }
      ],
      trapAnalysis: "Bẫy tiếp xúc đáy: Nhiều thí sinh đếm cả nghiệm tiếp xúc $t = -1$ tại đáy dẫn đến chọn nhầm 5 hoặc 4 cực trị. Tại điểm tiếp xúc, đạo hàm không đổi dấu nên không sinh cực trị!",
      methodTip: "Quy tắc cốt lõi: Điểm cực trị của $f(u(x))$ chỉ phát sinh từ điểm cực trị của $u(x)$ và các nghiệm BỘI LẺ (cắt qua) của phương trình $u(x) = t_i$.",
      casioTip: "Vẽ nhanh parabol đáy tại -1: Kẻ đường y = 2 thấy cắt 2 điểm, cộng 1 điểm đáy là 3 điểm."
    },
    {
      id: "d1-van",
      subject: "Ngữ văn",
      topic: "Biện pháp tu từ & Phong cách hành văn",
      category: "Tư duy Định tính",
      difficulty: "Thông hiểu",
      prompt: "Trong câu thơ: \"Heo hút cồn mây súng ngửi trời\" (Quang Dũng, Tây Tiến), tác giả sử dụng biện pháp tu từ nổi bật nào?",
      options: [
        { id: "A", label: "A", text: "Ẩn dụ chuyển đổi cảm giác" },
        { id: "B", label: "B", text: "Nhân hóa" },
        { id: "C", label: "C", text: "So sánh" },
        { id: "D", label: "D", text: "Nói quá (thậm xưng)" },
      ],
      correctId: "B",
      solutionTitle: "Phân tích nghệ thuật miêu tả hình tượng thơ",
      solutionSteps: [
        {
          step: "Bước 1: Xác định từ ngữ mang tính nghệ thuật",
          detail: "Từ \"ngửi\" là hành động của con người/sinh vật được gán cho vật vô tri (\"mũi súng\").",
        },
        {
          step: "Bước 2: Đánh giá hiệu quả nghệ thuật",
          detail: "Phép nhân hóa vừa gợi độ cao chót vót của đỉnh núi Tây Tiến, vừa thể hiện chất lính trẻ trung, hóm hỉnh, lạc quan."
        }
      ],
      trapAnalysis: "Bẫy Ẩn dụ: Dù câu thơ rất giàu liên tưởng cảm giác độ cao, từ \"súng ngửi trời\" trực tiếp là hành động nhân hóa độc đáo.",
      methodTip: "Nhân hóa là gán hành động, cảm xúc, tính cách của con người cho sự vật vô tri nhằm tăng sức biểu cảm."
    },
    {
      id: "d1-anh",
      subject: "Tiếng Anh & Khoa học",
      topic: "Collocation & Lexical Resource",
      category: "Khoa học & Tiếng Anh",
      difficulty: "Thông hiểu",
      prompt: "Choose the correct option to complete the sentence:\n\"Sustainable living is essential for ensuring a healthier planet for children today and for future ________.\"",
      options: [
        { id: "A", label: "A", text: "ancestries" },
        { id: "B", label: "B", text: "lineages" },
        { id: "C", label: "C", text: "offsprings" },
        { id: "D", label: "D", text: "generations" },
      ],
      correctId: "D",
      solutionTitle: "Cụm từ cố định trong chủ đề Môi trường (Collocation)",
      solutionSteps: [
        {
          step: "Bước 1: Nhận diện thành ngữ cố định",
          detail: "Cụm danh từ cố định trong văn cảnh phát triển bền vững là \"future generations\" (các thế hệ tương lai).",
          formula: "\\text{future} + \\text{generations}"
        },
        {
          step: "Bước 2: Phân tích từ đồng nghĩa gây nhiễu",
          detail: "- ancestries: tổ tiên, dòng họ (quá khứ)\n- lineages: dòng dõi\n- offspring: con cái (danh từ số nhiều không thêm 's')."
        }
      ],
      trapAnalysis: "Bẫy ngữ pháp: 'ancestries' hướng về quá khứ mâu thuẫn với 'future'. Từ 'offspring' không có đuôi 's' ở dạng số nhiều.",
      methodTip: "Trong đề thi HSA Tiếng Anh, các câu hỏi từ vựng thường kiểm tra Collocation phổ biến trong chủ đề Môi trường / Xã hội."
    }
  ],

  // Thứ 3 (Day 2)
  2: [
    {
      id: "d2-toan",
      subject: "Toán học",
      topic: "Đường tiệm cận của đồ thị hàm số",
      category: "Tư duy Định lượng",
      difficulty: "Vận dụng",
      prompt: "Tìm số đường tiệm cận đứng của đồ thị hàm số sau:",
      latexFormula: "y = \\dfrac{\\sqrt{x+4}-2}{x^2-x}",
      options: [
        { id: "A", label: "A", text: "0 đường" },
        { id: "B", label: "B", text: "1 đường" },
        { id: "C", label: "C", text: "2 đường" },
        { id: "D", label: "D", text: "3 đường" },
      ],
      correctId: "B",
      solutionTitle: "Khảo sát giới hạn tiệm cận đứng & Khử dạng vô định",
      solutionSteps: [
        {
          step: "Bước 1: Tập xác định & Nghiệm mẫu",
          detail: "ĐKXĐ: $x \\ge -4, x \\ne 0, x \\ne 1$. Mẫu số có 2 nghiệm là $x = 0$ và $x = 1$.",
          formula: "x^2 - x = 0 \\iff x = 0 \\text{ hoặc } x = 1"
        },
        {
          step: "Bước 2: Khử dạng vô định 0/0 tại x = 0",
          detail: "Nhân lượng liên hợp: $\\lim_{x \\to 0} \\frac{x}{x(x-1)(\\sqrt{x+4}+2)} = -\\frac{1}{4} \\ne \\pm\\infty$. Do đó $x = 0$ không là TCĐ. Tại $x = 1$, giới hạn ra $\\pm\\infty \\implies x = 1$ là TCĐ duy nhất.",
          formula: "\\lim_{x \\to 1^+} y = +\\infty \\implies x = 1 \\text{ là TCĐ duy nhất}"
        }
      ],
      trapAnalysis: "Bẫy nghiệm triệt tiêu: Mẫu có 2 nghiệm $x = 0$ và $x = 1$. Thí sinh hay vội kết luận 2 TCĐ mà quên kiểm tra $x = 0$ làm tử số bằng 0.",
      methodTip: "$x = x_0$ chỉ là TCĐ khi ít nhất một giới hạn 1 bên $\\lim_{x \\to x_0^{\\pm}} y = \\pm\\infty$. Nếu ra hằng số hữu hạn thì loại.",
      casioTip: "Dùng phím CALC: CALC x = 1 + 10^-6 -> 10^6 (nhận). CALC x = 0 + 10^-6 -> -0.25 (loại)."
    },
    {
      id: "d2-van",
      subject: "Ngữ văn",
      topic: "Ngữ nghĩa & Lỗi dùng từ trong câu",
      category: "Tư duy Định tính",
      difficulty: "Thông hiểu",
      prompt: "Xác định lỗi sai trong câu sau: \"Qua theo dõi, ban giám khảo đã đánh giá cao sự tiến bộ vượt bậc của các thí sinh tham gia hội thi.\"",
      options: [
        { id: "A", label: "A", text: "Lỗi thiếu chủ ngữ" },
        { id: "B", label: "B", text: "Lỗi dùng từ sai nghĩa" },
        { id: "C", label: "C", text: "Câu hoàn toàn chuẩn ngữ pháp" },
        { id: "D", label: "D", text: "Lỗi thiếu vị ngữ" },
      ],
      correctId: "C",
      solutionTitle: "Phân tích cấu trúc ngữ pháp nòng cốt câu",
      solutionSteps: [
        {
          step: "Bước 1: Tách các thành phần câu",
          detail: "- Trạng ngữ: \"Qua theo dõi\"\n- Chủ ngữ: \"ban giám khảo\"\n- Vị ngữ: \"đã đánh giá cao sự tiến bộ vượt bậc của các thí sinh tham gia hội thi\"."
        },
        {
          step: "Bước 2: Kiểm tra liên kết logic",
          detail: "Câu có đầy đủ nòng cốt C-V, trạng ngữ rõ ràng, từ ngữ diễn đạt chính xác, không mắc lỗi câu què hay lỗi dùng từ."
        }
      ],
      trapAnalysis: "Bẫy 'Qua...': Thí sinh thường nghĩ câu có từ 'Qua' hay 'Bằng' là thiếu chủ ngữ. Tuy nhiên ở đây 'ban giám khảo' đứng ngay sau dấu phẩy làm chủ ngữ hoàn chỉnh.",
      methodTip: "Để phát hiện lỗi câu thiếu chủ ngữ, hãy che thành phần trạng ngữ đi. Nếu phần còn lại vẫn có kết cấu Chủ ngữ - Vị ngữ hoàn chỉnh thì câu đúng."
    },
    {
      id: "d2-anh",
      subject: "Tiếng Anh & Khoa học",
      topic: "Vật lí nhiệt & Khí lí tưởng",
      category: "Khoa học & Tiếng Anh",
      difficulty: "Thông hiểu",
      prompt: "Một khối khí lí tưởng xác định thực hiện quá trình biến đổi trạng thái ở nhiệt độ không đổi (đẳng nhiệt). Khi thể tích khối khí giảm 2 lần thì áp suất của khối khí biến đổi như thế nào?",
      latexFormula: "p_1 V_1 = p_2 V_2 \\quad (T = \\text{const})",
      options: [
        { id: "A", label: "A", text: "Tăng 2 lần" },
        { id: "B", label: "B", text: "Giảm 2 lần" },
        { id: "C", label: "C", text: "Không thay đổi" },
        { id: "D", label: "D", text: "Tăng 4 lần" },
      ],
      correctId: "A",
      solutionTitle: "Định luật Boyle - Mariotte trong quá trình đẳng nhiệt",
      solutionSteps: [
        {
          step: "Bước 1: Áp dụng định luật Boyle",
          detail: "Trong quá trình đẳng nhiệt của một lượng khí xác định, áp suất tỉ lệ nghịch với thể tích.",
          formula: "p \\propto \\dfrac{1}{V} \\implies p_2 = p_1 \\cdot \\dfrac{V_1}{V_2}"
        },
        {
          step: "Bước 2: Tính toán tỉ số",
          detail: "Khi $V_2 = \\frac{1}{2} V_1$ thì $p_2 = 2 p_1$, nghĩa là áp suất tăng gấp 2 lần."
        }
      ],
      trapAnalysis: "Bẫy tỉ lệ nghịch: Nhầm lẫn giữa tỉ lệ thuận và tỉ lệ nghịch trong các đẳng quá trình.",
      methodTip: "Nhớ nhanh: Đẳng nhiệt $\\to$ Boyle ($p, V$ tỉ lệ nghịch); Đẳng tích $\\to$ Charles ($p, T$ tỉ lệ thuận); Đẳng áp $\\to$ Gay-Lussac ($V, T$ tỉ lệ thuận)."
    }
  ],

  // Thứ 4 (Day 3)
  3: [
    {
      id: "d3-toan",
      subject: "Toán học",
      topic: "Hình học không gian Oxyz",
      category: "Tư duy Định lượng",
      difficulty: "Thông hiểu",
      prompt: "Trong không gian $Oxyz$, cho mặt phẳng $(P): 2x - y + 2z - 6 = 0$. Khoảng cách từ gốc tọa độ $O(0;0;0)$ đến mặt phẳng $(P)$ bằng:",
      latexFormula: "d(O, (P)) = \\dfrac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}",
      options: [
        { id: "A", label: "A", text: "1" },
        { id: "B", label: "B", text: "2" },
        { id: "C", label: "C", text: "3" },
        { id: "D", label: "D", text: "6" },
      ],
      correctId: "B",
      solutionTitle: "Công thức khoảng cách từ điểm đến mặt phẳng",
      solutionSteps: [
        {
          step: "Bước 1: Xác định tọa độ và hệ số mặt phẳng",
          detail: "Điểm $O(0;0;0)$, hệ số mặt phẳng: $A = 2, B = -1, C = 2, D = -6$.",
        },
        {
          step: "Bước 2: Thay số vào công thức",
          detail: "$d(O, (P)) = \\frac{|2(0) - (0) + 2(0) - 6|}{\\sqrt{2^2 + (-1)^2 + 2^2}} = \\frac{|-6|}{\\sqrt{4 + 1 + 4}} = \\frac{6}{3} = 2$.",
          formula: "d(O, (P)) = \\dfrac{6}{3} = 2"
        }
      ],
      trapAnalysis: "Bẫy căn bậc 2 ở mẫu: Quên tính độ dài vectơ pháp tuyến mà chia trực tiếp cho tổng hệ số.",
      methodTip: "Độ dài vectơ pháp tuyến $\\vec{n} = (2; -1; 2)$ là $\\sqrt{2^2+(-1)^2+2^2} = 3$. Lấy $|D|$ chia cho 3 là ra ngay."
    },
    {
      id: "d3-van",
      subject: "Ngữ văn",
      topic: "Phong cách ngôn ngữ chức năng",
      category: "Tư duy Định tính",
      difficulty: "Thông hiểu",
      prompt: "Văn bản bản án tòa án, hợp đồng kinh tế và nghị quyết đại hội thuộc phong cách ngôn ngữ chức năng nào?",
      options: [
        { id: "A", label: "A", text: "Phong cách ngôn ngữ Chính luận" },
        { id: "B", label: "B", text: "Phong cách ngôn ngữ Hành chính" },
        { id: "C", label: "C", text: "Phong cách ngôn ngữ Khoa học" },
        { id: "D", label: "D", text: "Phong cách ngôn ngữ Báo chí" },
      ],
      correctId: "B",
      solutionTitle: "Nhận diện 6 phong cách ngôn ngữ chức năng",
      solutionSteps: [
        {
          step: "Bước 1: Phân tích mục đích và khuôn mẫu văn bản",
          detail: "Hợp đồng, nghị quyết, bản án đều mang tính khuôn mẫu, chuẩn mực pháp lý, điều chỉnh quan hệ giữa nhà nước và công dân hoặc giữa các tổ chức.",
        },
        {
          step: "Bước 2: Kết luận phong cách",
          detail: "Tính khuôn mẫu, tính minh xác và tính công vụ là 3 đặc trưng cơ bản của Phong cách ngôn ngữ Hành chính."
        }
      ],
      trapAnalysis: "Bẫy Chính luận: Nghị quyết hay bị nhầm với chính luận, nhưng văn bản mang tính quyết định pháp lý của cơ quan tổ chức là phong cách hành chính.",
      methodTip: "Văn bản có mẫu sẵn, có quốc hiệu/tiêu ngữ hoặc con dấu pháp nhân $\\to$ 100% Phong cách Hành chính."
    },
    {
      id: "d3-anh",
      subject: "Tiếng Anh & Khoa học",
      topic: "Relative Clauses & Reduced Participles",
      category: "Khoa học & Tiếng Anh",
      difficulty: "Vận dụng",
      prompt: "Choose the correct phrase to complete the sentence:\n\"The scientific paper ________ by Dr. Miller yesterday presents groundbreaking discoveries in quantum biology.\"",
      options: [
        { id: "A", label: "A", text: "published" },
        { id: "B", label: "B", text: "was publishing" },
        { id: "C", label: "C", text: "publishing" },
        { id: "D", label: "D", text: "which published" },
      ],
      correctId: "A",
      solutionTitle: "Rút gọn mệnh đề quan hệ dạng bị động (Past Participle)",
      solutionSteps: [
        {
          step: "Bước 1: Xác định cấu trúc nòng cốt của câu",
          detail: "Chủ ngữ: \"The scientific paper\", Vị ngữ chính: \"presents\".",
        },
        {
          step: "Bước 2: Rút gọn mệnh đề quan hệ bị động",
          detail: "Mệnh đề gốc: \"which was published by Dr. Miller\". Rút gọn bị động bằng cách giữ lại quá khứ phân từ $V_{ed/3}$ $\\implies$ \"published\".",
          formula: "\\text{which was published} \\longrightarrow \\text{published}"
        }
      ],
      trapAnalysis: "Bẫy thì của động từ: Thấy 'yesterday' thí sinh hay chọn 'was published' hoặc 'published' làm vị ngữ chính, nhưng câu đã có vị ngữ chính 'presents'.",
      methodTip: "Nếu câu đã có động từ chia thì chính (\"presents\"), khoảng trống ở giữa chủ ngữ và động từ chính chỉ có thể là mệnh đề quan hệ rút gọn."
    }
  ],

  // Thứ 5 (Day 4)
  4: [
    {
      id: "d4-toan",
      subject: "Toán học",
      topic: "Bất phương trình Mũ & Logarit",
      category: "Tư duy Định lượng",
      difficulty: "Vận dụng",
      prompt: "Tập nghiệm của bất phương trình sau là:",
      latexFormula: "3^{2x-1} < 27",
      options: [
        { id: "A", label: "A", text: "(-\\infty; 2)" },
        { id: "B", label: "B", text: "(2; +\\infty)" },
        { id: "C", label: "C", text: "(-\\infty; 1)" },
        { id: "D", label: "D", text: "(1; +\\infty)" },
      ],
      correctId: "A",
      solutionTitle: "Giải bất phương trình mũ cùng cơ số lớn hơn 1",
      solutionSteps: [
        {
          step: "Bước 1: Đưa về cùng cơ số 3",
          detail: "Ta có $27 = 3^3$. Bất phương trình trở thành $3^{2x-1} < 3^3$.",
          formula: "3^{2x-1} < 3^3"
        },
        {
          step: "Bước 2: So sánh số mũ (cơ số 3 > 1 giữ nguyên chiều)",
          detail: "$2x - 1 < 3 \\iff 2x < 4 \\iff x < 2$. Do đó tập nghiệm là $S = (-\\infty; 2)$.",
          formula: "2x - 1 < 3 \\iff x < 2"
        }
      ],
      trapAnalysis: "Bẫy quên cộng 1: Chuyển vế $2x - 1 < 3$ nhầm thành $2x < 2 \\implies x < 1$.",
      methodTip: "Cơ số $a > 1$: Giữ nguyên chiều bất đẳng thức. Cơ số $0 < a < 1$: Đảo ngược chiều bất đẳng thức."
    },
    {
      id: "d4-van",
      subject: "Ngữ văn",
      topic: "Phân tích cấu trúc đoạn văn bản",
      category: "Tư duy Định tính",
      difficulty: "Thông hiểu",
      prompt: "Đoạn văn mở đầu bằng câu chủ đề nêu luận điểm khái quát, các câu sau triển khai dẫn chứng và lí lẽ cụ thể. Đoạn văn đó được viết theo kiểu cấu trúc nào?",
      options: [
        { id: "A", label: "A", text: "Quy nạp" },
        { id: "B", label: "B", text: "Diễn dịch" },
        { id: "C", label: "C", text: "Tổng - Phân - Hợp" },
        { id: "D", label: "D", text: "Móc xích" },
      ],
      correctId: "B",
      solutionTitle: "Phân biệt các kiểu kết cấu đoạn văn phổ biến",
      solutionSteps: [
        {
          step: "Bước 1: Xác định vị trí câu chủ đề",
          detail: "Câu chủ đề nằm ở đầu đoạn văn $\\implies$ đây là đặc trưng của đoạn văn Diễn dịch.",
        },
        {
          step: "Bước 2: So sánh với các kiểu khác",
          detail: "- Quy nạp: Câu chủ đề ở cuối đoạn.\n- Tổng - Phân - Hợp: Câu chủ đề ở cả đầu và cuối đoạn."
        }
      ],
      trapAnalysis: "Bẫy Tổng - Phân - Hợp: Nếu cuối đoạn không có câu kết luận tổng hợp lại thì chỉ là đoạn Diễn dịch thuần túy.",
      methodTip: "Câu chủ đề đứng ĐẦU $\\to$ Diễn dịch; đứng CUỐI $\\to$ Quy nạp; ĐẦU + CUỐI $\\to$ Tổng - Phân - Hợp."
    },
    {
      id: "d4-anh",
      subject: "Tiếng Anh & Khoa học",
      topic: "Hóa học - Phản ứng Este hóa",
      category: "Khoa học & Tiếng Anh",
      difficulty: "Thông hiểu",
      prompt: "Đun nóng hỗn hợp gồm axit axetic ($CH_3COOH$) và ancol etylic ($C_2H_5OH$) có axit sunfuric đặc làm xúc tác thu được este có tên gọi là gì?",
      latexFormula: "CH_3COOH + C_2H_5OH \\xrightleftharpoons{H_2SO_4,\\, t^\\circ} CH_3COOC_2H_5 + H_2O",
      options: [
        { id: "A", label: "A", text: "Metyl axetat" },
        { id: "B", label: "B", text: "Etyl axetat" },
        { id: "C", label: "C", text: "Etyl fomat" },
        { id: "D", label: "D", text: "Metyl propionat" },
      ],
      correctId: "B",
      solutionTitle: "Quy tắc gọi tên este $RCOOR'$",
      solutionSteps: [
        {
          step: "Bước 1: Xác định công thức cấu tạo của este",
          detail: "Sản phẩm este tạo thành là $CH_3COOC_2H_5$.",
        },
        {
          step: "Bước 2: Quy tắc gọi tên",
          detail: "Tên gốc hiđrocacbon $R'$ (etyl: $-C_2H_5$) + tên gốc axit $RCOO^-$ (axetat: $CH_3COO^-$) $\\implies$ Etyl axetat."
        }
      ],
      trapAnalysis: "Bẫy ngược tên: Đọc nhầm gốc axit trước gốc ancol dẫn đến nhầm lẫn.",
      methodTip: "Tên este = [Tên gốc hiđrocacbon R'] + [Tên gốc axit đuôi at]."
    }
  ],

  // Thứ 6 (Day 5)
  5: [
    {
      id: "d5-toan",
      subject: "Toán học",
      topic: "Ứng dụng Tích phân tính diện tích",
      category: "Tư duy Định lượng",
      difficulty: "Vận dụng",
      prompt: "Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y = x^2 - 4x$ và trục hoành $Ox$ bằng:",
      latexFormula: "S = \\int_0^4 |x^2 - 4x|\\,dx",
      options: [
        { id: "A", label: "A", text: "32/3" },
        { id: "B", label: "B", text: "16/3" },
        { id: "C", label: "C", text: "8/3" },
        { id: "D", label: "D", text: "64/3" },
      ],
      correctId: "A",
      solutionTitle: "Tính diện tích hình phẳng bằng tích phân xác định",
      solutionSteps: [
        {
          step: "Bước 1: Tìm hoành độ giao điểm",
          detail: "Cho $x^2 - 4x = 0 \\iff x = 0$ hoặc $x = 4$.",
        },
        {
          step: "Bước 2: Tính tích phân",
          detail: "$S = \\int_0^4 |x^2 - 4x| dx = \\int_0^4 (4x - x^2) dx = [2x^2 - \\frac{x^3}{3}]_0^4 = 32 - \\frac{64}{3} = \\frac{32}{3}$.",
          formula: "S = 32 - \\dfrac{64}{3} = \\dfrac{32}{3}"
        }
      ],
      trapAnalysis: "Bẫy dấu tích phân: Trong đoạn $[0; 4]$, parabol nằm phía dưới trục hoành nên $x^2 - 4x \\le 0$, phải đổi dấu thành $4x - x^2$ để diện tích luôn dương.",
      methodTip: "Diện tích luôn $\\ge 0$. Bấm máy tích phân có dấu giá trị tuyệt đối là chuẩn xác 100%.",
      casioTip: "Bấm trực tiếp: Tích phân từ 0 đến 4 của Abs(X² - 4X) = 32/3."
    },
    {
      id: "d5-van",
      subject: "Ngữ văn",
      topic: "Văn học sử & Thơ mới 1932 - 1945",
      category: "Tư duy Định tính",
      difficulty: "Thông hiểu",
      prompt: "Nhà thơ nào được mệnh danh là \"nhà thơ mới nhất trong các nhà thơ mới\" (Hoài Thanh)?",
      options: [
        { id: "A", label: "A", text: "Huy Cận" },
        { id: "B", label: "B", text: "Xuân Diệu" },
        { id: "C", label: "C", text: "Hàn Mặc Tử" },
        { id: "D", label: "D", text: "Chế Lan Viên" },
      ],
      correctId: "B",
      solutionTitle: "Nhận định văn học sử của Hoài Thanh trong 'Thi nhân Việt Nam'",
      solutionSteps: [
        {
          step: "Bước 1: Nhớ lại nhận định kinh điển",
          detail: "Trong cuốn 'Thi nhân Việt Nam', Hoài Thanh nhận định: Xuân Diệu là \"nhà thơ mới nhất trong các nhà thơ mới\".",
        },
        {
          step: "Bước 2: Cơ sở của nhận định",
          detail: "Thơ Xuân Diệu mang quan niệm thời gian tuyến tính hiện đại, cảm xúc khát khao giao cảm mãnh liệt với cuộc sống trần thế."
        }
      ],
      trapAnalysis: "Bẫy so sánh: Hàn Mặc Tử là 'nhà thơ lạ nhất'; Huy Cận là 'ảo não nhất'; Xuân Diệu là 'mới nhất'.",
      methodTip: "Xuân Diệu = Mới nhất; Hàn Mặc Tử = Kỳ dị, lạ nhất; Huy Cận = Buồn bã, ảo não nhất."
    },
    {
      id: "d5-anh",
      subject: "Tiếng Anh & Khoa học",
      topic: "Phrasal Verbs in Academic Context",
      category: "Khoa học & Tiếng Anh",
      difficulty: "Thông hiểu",
      prompt: "Select the phrasal verb that best completes the sentence:\n\"The university committee decided to ________ the meeting until next Monday due to severe weather.\"",
      options: [
        { id: "A", label: "A", text: "call off" },
        { id: "B", label: "B", text: "put off" },
        { id: "C", label: "C", text: "bring about" },
        { id: "D", label: "D", text: "turn down" },
      ],
      correctId: "B",
      solutionTitle: "Phân biệt Phrasal verbs mang nghĩa trì hoãn vs hủy bỏ",
      solutionSteps: [
        {
          step: "Bước 1: Phân tích ngữ cảnh câu",
          detail: "Có cụm từ \"until next Monday\" (cho đến thứ Hai tuần sau) $\\to$ hành động là hoãn lại thời điểm khác chứ không phải hủy bỏ hoàn toàn.",
        },
        {
          step: "Bước 2: Nghĩa của các cụm động từ",
          detail: "- put off: trì hoãn (postpone)\n- call off: hủy bỏ hoàn toàn (cancel)\n- turn down: từ chối\n- bring about: gây ra."
        }
      ],
      trapAnalysis: "Bẫy 'call off' vs 'put off': Thí sinh thường nhầm hai từ này. 'Until' là tín hiệu rõ ràng của 'put off'.",
      methodTip: "Có 'until [thời gian sau]' $\\to$ chọn 'put off' (trì hoãn). Không có mốc thời gian dời $\\to$ có thể là 'call off' (hủy bỏ)."
    }
  ],

  // Thứ 7 (Day 6)
  6: [
    {
      id: "d6-toan",
      subject: "Toán học",
      topic: "Xác suất & Tổ hợp",
      category: "Tư duy Định lượng",
      difficulty: "Thông hiểu",
      prompt: "Một hộp chứa 5 quả cầu đỏ và 7 quả cầu xanh có kích thước giống nhau. Chọn ngẫu nhiên đồng thời 2 quả cầu. Xác suất để chọn được 2 quả cầu cùng màu là:",
      latexFormula: "P(A) = \\dfrac{C_5^2 + C_7^2}{C_{12}^2}",
      options: [
        { id: "A", label: "A", text: "31/66" },
        { id: "B", label: "B", text: "35/66" },
        { id: "C", label: "C", text: "1/2" },
        { id: "D", label: "D", text: "5/12" },
      ],
      correctId: "A",
      solutionTitle: "Quy tắc cộng và chia xác suất biến cố hợp",
      solutionSteps: [
        {
          step: "Bước 1: Tính số phần tử không gian mẫu",
          detail: "$n(\\Omega) = C_{12}^2 = \\frac{12 \\times 11}{2} = 66$.",
        },
        {
          step: "Bước 2: Tính số phần tử biến cố thuận lợi",
          detail: "2 quả cùng màu đỏ: $C_5^2 = 10$. 2 quả cùng màu xanh: $C_7^2 = 21$. Tổng số: $10 + 21 = 31$.",
          formula: "P = \\dfrac{10 + 21}{66} = \\dfrac{31}{66}"
        }
      ],
      trapAnalysis: "Bẫy 2 quả khác màu: Phương án 35/66 là xác suất chọn 2 quả khác màu ($5 \\times 7 / 66$). Hãy đọc kỹ đề yêu cầu 'CÙNG MÀU'.",
      methodTip: "Cùng màu $\\implies$ (Cả 2 Đỏ) HOẶC (Cả 2 Xanh) $\\implies$ Dùng quy tắc cộng tổ hợp."
    },
    {
      id: "d6-van",
      subject: "Ngữ văn",
      topic: "Phép liên kết câu trong đoạn văn",
      category: "Tư duy Định tính",
      difficulty: "Thông hiểu",
      prompt: "Đọc hai câu văn sau: \"Trời mùa thu trong xanh văn vắt. Màu xanh ấy gợi cho ta nỗi nhớ quê hương da diết.\" Phép liên kết nào được sử dụng giữa hai câu văn?",
      options: [
        { id: "A", label: "A", text: "Phép thế" },
        { id: "B", label: "B", text: "Phép lặp từ ngữ" },
        { id: "C", label: "C", text: "Phép nối" },
        { id: "D", label: "D", text: "Phép đồng nghĩa" },
      ],
      correctId: "A",
      solutionTitle: "Nhận diện phép thế đại từ trong tiếng Việt",
      solutionSteps: [
        {
          step: "Bước 1: Phân tích liên kết từ ngữ",
          detail: "Cụm \"Màu xanh ấy\" ở câu 2 thay thế cho hiện tượng \"trời trong xanh\" ở câu 1.",
        },
        {
          step: "Bước 2: Xác định phép liên kết",
          detail: "Sử dụng đại từ chỉ định \"ấy\" kết hợp với danh từ để thay thế cho vế câu trước là đặc trưng của Phép thế."
        }
      ],
      trapAnalysis: "Bẫy phép lặp: Dù có từ 'xanh', từ mang chức năng liên kết chủ đạo là 'Màu xanh ấy' (thay thế).",
      methodTip: "Các từ chỉ định như 'ấy', 'này', 'đó', 'kia' đi kèm danh từ chỉ sự vật đã nhắc đến ở câu trước là dấu hiệu của Phép thế."
    },
    {
      id: "d6-anh",
      subject: "Tiếng Anh & Khoa học",
      topic: "Sinh học - Di truyền học phân tử",
      category: "Khoa học & Tiếng Anh",
      difficulty: "Thông hiểu",
      prompt: "Trong phân tử ADN, theo nguyên tắc bổ sung, bazơ nitơ Ađênin (A) liên kết với Timin (T) bằng bao nhiêu liên kết hiđrô?",
      latexFormula: "A = T \\, (2\\,\\text{liên kết}), \\quad G \\equiv X \\, (3\\,\\text{liên kết})",
      options: [
        { id: "A", label: "A", text: "1 liên kết" },
        { id: "B", label: "B", text: "2 liên kết" },
        { id: "C", label: "C", text: "3 liên kết" },
        { id: "D", label: "D", text: "4 liên kết" },
      ],
      correctId: "B",
      solutionTitle: "Nguyên tắc bổ sung giữa các bazơ nitơ trong ADN",
      solutionSteps: [
        {
          step: "Bước 1: Nhớ lại mô hình Watson - Crick",
          detail: "Hai mạch pôlinuclêôtit liên kết với nhau bằng các liên kết hiđrô giữa các bazơ nitơ theo nguyên tắc bổ sung.",
        },
        {
          step: "Bước 2: Số lượng liên kết cụ thể",
          detail: "A liên kết với T bằng 2 liên kết hiđrô ($A = T$). G liên kết với X bằng 3 liên kết hiđrô ($G \\equiv X$).",
          formula: "A - T: 2 \\text{ liên kết H}, \\quad G - X: 3 \\text{ liên kết H}"
        }
      ],
      trapAnalysis: "Bẫy nhầm lẫn giữa cặp A-T và G-X: Nhớ sai số liên kết giữa 2 và 3.",
      methodTip: "Khắc cốt ghi tâm: A - T có 2 liên kết, G - X có 3 liên kết."
    }
  ]
};

function SafeKatex({ math, block = false }: { math: string; block?: boolean }) {
  try {
    const rawHtml = katex.renderToString(math, {
      displayMode: block,
      throwOnError: false,
    });
    return <span dangerouslySetInnerHTML={{ __html: rawHtml }} suppressHydrationWarning />;
  } catch {
    return <span suppressHydrationWarning>{math}</span>;
  }
}

export function InteractiveHeroTeaser() {
  const [mounted, setMounted] = useState(false);
  const [currentSubIndex, setCurrentSubIndex] = useState(0); // 0: Toán học, 1: Ngữ văn, 2: Tiếng Anh & Khoa học
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<"solution" | "trap" | "casio">("solution");
  const [autoCheckedIn, setAutoCheckedIn] = useState(false);
  const [celebrationStreak, setCelebrationStreak] = useState<number | null>(null);

  // Xác định ngày hôm nay và lấy danh sách câu hỏi tương ứng theo lịch ngày
  const today = useMemo(() => new Date(), []);
  const dayOfWeek = useMemo(() => today.getDay(), [today]); // 0 (CN) -> 6 (T7)
  const todayFormatted = useMemo(() => {
    const d = String(today.getDate()).padStart(2, "0");
    const m = String(today.getMonth() + 1).padStart(2, "0");
    const y = today.getFullYear();
    return `${d}/${m}/${y}`;
  }, [today]);

  const todayIso = useMemo(() => {
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, "0");
    const d = String(today.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }, [today]);

  const dayQuestions = useMemo(() => {
    return WEEKLY_QUIZ_SCHEDULE[dayOfWeek] || WEEKLY_QUIZ_SCHEDULE[1];
  }, [dayOfWeek]);

  const currentQ = dayQuestions[currentSubIndex] || dayQuestions[0];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQ.correctId;

  // Kiểm tra xem hôm nay đã điểm danh chưa
  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(STREAK_STORAGE_KEY);
      if (raw) {
        const parsed: StudentStreakData = JSON.parse(raw);
        if (parsed.checkInDates && parsed.checkInDates.includes(todayIso)) {
          setAutoCheckedIn(true);
        }
      }
    } catch {}
  }, [todayIso]);

  // Tự động điểm danh khi chọn ĐÚNG đáp án
  const handleSelectOption = (optId: string) => {
    setSelectedOption(optId);

    if (optId === currentQ.correctId) {
      try {
        const raw = localStorage.getItem(STREAK_STORAGE_KEY);
        let currentDates: string[] = [];
        let parsed: Partial<StudentStreakData> = {};

        if (raw) {
          try {
            parsed = JSON.parse(raw);
            currentDates = parsed.checkInDates || [];
          } catch {}
        }

        const isAlreadyCheckedIn = currentDates.includes(todayIso);
        const updatedDates = Array.from(new Set([...currentDates, todayIso]));
        
        // Tính streak mới
        const sorted = Array.from(new Set(updatedDates)).sort().reverse();
        let streak = 0;
        let expected = new Date();
        expected.setHours(0, 0, 0, 0);

        for (const dateStr of sorted) {
          const parts = dateStr.split("-").map(Number);
          const d = new Date(parts[0], parts[1] - 1, parts[2]);
          d.setHours(0, 0, 0, 0);

          const diffDays = Math.round((expected.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDays === 0) {
            streak++;
            expected.setDate(expected.getDate() - 1);
          } else if (diffDays === 1 && streak === 0) {
            streak++;
            expected = new Date(d);
            expected.setDate(expected.getDate() - 1);
          } else {
            break;
          }
        }

        const updatedData: StudentStreakData = {
          checkInDates: updatedDates,
          streakDays: Math.max(streak, 1),
          lastCheckInDate: todayIso,
          totalMinutesToday: Math.max((parsed.totalMinutesToday || 0) + 5, 5),
          totalQuestionsToday: (parsed.totalQuestionsToday || 0) + 1,
          totalCorrectToday: (parsed.totalCorrectToday || 0) + 1,
          lastActiveDate: todayIso,
        };

        localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updatedData));
        window.dispatchEvent(new Event("hsa_streak_updated"));

        setAutoCheckedIn(true);
        if (!isAlreadyCheckedIn) {
          setCelebrationStreak(Math.max(streak, 1));
          setTimeout(() => setCelebrationStreak(null), 4500);
        }
      } catch (err) {
        console.error("Auto check-in error:", err);
      }
    }
  };

  const handleReset = () => {
    setSelectedOption(null);
  };

  const handleSwitchSubject = (idx: number) => {
    setCurrentSubIndex(idx);
    setSelectedOption(null);
    setActiveAnalysisTab("solution");
  };

  return (
    <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-md shadow-slate-100 hover:border-slate-300 transition-all overflow-hidden flex flex-col font-sans">
      {/* Celebration Banner khi Tự Động Điểm Danh Thành Công */}
      {celebrationStreak !== null && (
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200 shadow-inner">
          <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
          <span>🎉 Xuất sắc! Trả lời đúng & Tự động điểm danh hôm nay · Duy trì Streak {celebrationStreak} ngày (+20 XP)!</span>
        </div>
      )}

      {/* Top Header: Tên môn học chuẩn HSA & Ngày tháng */}
      <div className="px-3.5 sm:px-5 py-3 bg-slate-50/90 border-b border-slate-200/90 flex flex-wrap items-center justify-between gap-2.5">
        
        {/* Tên Môn Học Chuẩn HSA (Toán học | Ngữ văn | Tiếng Anh & Khoa học) */}
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full">
          {dayQuestions.map((q, idx) => {
            const isTabActive = currentSubIndex === idx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSwitchSubject(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isTabActive
                    ? "bg-white text-slate-900 border border-slate-300/80 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
              >
                <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-black ${
                  isTabActive ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-600"
                }`}>
                  {idx + 1}
                </span>
                <span>{q.subject}</span>
              </button>
            );
          })}
        </div>

        {/* Trạng thái Điểm danh & Badge ngày */}
        <div className="flex items-center gap-2 text-xs shrink-0">
          {/* Badge Ngày */}
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium text-[11px] border border-slate-200/80">
            <Calendar className="w-3 h-3 text-slate-500" />
            <span>Quiz {todayFormatted}</span>
          </span>

          {/* Huy hiệu tự động điểm danh */}
          {autoCheckedIn && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
              <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>Đã điểm danh</span>
            </span>
          )}

          {isAnswered && (
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
              title="Làm lại câu này"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Question Body */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col space-y-4">
        {/* Topic Title & Difficulty Tags */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 rounded-lg">
              {currentQ.category}
            </span>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
              <span className="text-slate-400">Độ phân hóa:</span>
              <span className="font-bold text-slate-700">{currentQ.difficulty}</span>
            </div>
          </div>

          <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            {currentQ.topic}
          </div>

          <div className="text-slate-900 font-semibold text-sm sm:text-base leading-relaxed">
            <MathText text={currentQ.prompt} />
          </div>

          {/* Công thức toán học / khoa học nổi bật (nếu có) */}
          {currentQ.latexFormula && (
            <div className="my-2 p-3 sm:p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-slate-900 text-sm sm:text-base overflow-x-auto custom-scrollbar">
              <SafeKatex math={currentQ.latexFormula} block={true} />
            </div>
          )}
        </div>

        {/* 4 Interactive Option Buttons (Tối ưu cảm ứng Mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {currentQ.options.map((opt) => {
            const isSelected = selectedOption === opt.id;
            const isOptCorrect = opt.id === currentQ.correctId;

            let btnStyles = "bg-white border-slate-200 text-slate-800 hover:border-blue-500 hover:bg-blue-50/20 active:scale-[0.98]";

            if (isAnswered) {
              if (isSelected && isCorrect) {
                btnStyles = "bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500 font-bold";
              } else if (isSelected && !isCorrect) {
                btnStyles = "bg-rose-50 border-rose-500 text-rose-950 ring-1 ring-rose-500 font-bold";
              } else if (isOptCorrect) {
                btnStyles = "bg-emerald-50/80 border-emerald-400 text-emerald-950 font-bold";
              } else {
                btnStyles = "opacity-40 bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed";
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => !isAnswered && handleSelectOption(opt.id)}
                disabled={isAnswered}
                className={`p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border text-left font-medium text-xs sm:text-sm transition-all flex items-center justify-between gap-2.5 cursor-pointer select-none ${btnStyles}`}
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                    isSelected && isCorrect
                      ? "bg-emerald-600 text-white"
                      : isSelected && !isCorrect
                      ? "bg-rose-600 text-white"
                      : isAnswered && isOptCorrect
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}>
                    {opt.label}
                  </span>
                  <span className="truncate sm:whitespace-normal">
                    <MathText text={opt.text} />
                  </span>
                </div>

                {isAnswered && isSelected && isCorrect && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Hướng dẫn khi chưa chọn đáp án */}
        {!isAnswered && (
          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200/70 text-xs text-blue-900 flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Nhấp chọn một phương án để kiểm tra kết quả & <strong>tự động điểm danh</strong> hôm nay</span>
            </span>
            <span className="text-[11px] font-mono text-blue-600 font-bold">+20 XP</span>
          </div>
        )}

        {/* Khung giải phẫu & Lời giải khi đã trả lời */}
        {isAnswered && (
          <div className="mt-2 pt-3 border-t border-slate-200 space-y-3 animate-in fade-in duration-200">
            {/* Status bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Chính xác! Đáp án đúng là [{currentQ.correctId}]</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 text-rose-800 text-xs font-bold border border-rose-300">
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Chưa đúng. Đáp án chuẩn là [{currentQ.correctId}]</span>
                  </span>
                )}
              </div>

              {/* Analysis Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveAnalysisTab("solution")}
                  className={`px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                    activeAnalysisTab === "solution"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Lời giải chi tiết
                </button>
                <button
                  type="button"
                  onClick={() => setActiveAnalysisTab("trap")}
                  className={`px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                    activeAnalysisTab === "trap"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Bẫy đề thi
                </button>
                {currentQ.casioTip && (
                  <button
                    type="button"
                    onClick={() => setActiveAnalysisTab("casio")}
                    className={`px-3 py-1 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                      activeAnalysisTab === "casio"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Bấm máy Casio
                  </button>
                )}
              </div>
            </div>

            {/* Analysis Content Tab 1: Lời giải chi tiết */}
            {activeAnalysisTab === "solution" && (
              <div className="p-3.5 sm:p-4 bg-slate-50/90 rounded-2xl border border-slate-200 space-y-2.5">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{currentQ.solutionTitle}</span>
                </div>
                <div className="space-y-2 text-xs">
                  {currentQ.solutionSteps.map((st, i) => (
                    <div key={i} className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                      <div className="font-bold text-slate-800">{st.step}</div>
                      <div className="text-slate-600 leading-relaxed font-sans">
                        <MathText text={st.detail} />
                      </div>
                      {st.formula && (
                        <div className="pt-1 text-slate-900 font-mono text-[11px] overflow-x-auto">
                          <SafeKatex math={st.formula} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Analysis Content Tab 2: Phân tích bẫy đề */}
            {activeAnalysisTab === "trap" && (
              <div className="p-3.5 sm:p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-2">
                <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Cảnh báo điểm bẫy thường gặp</span>
                </div>
                <div className="text-xs text-amber-950/90 leading-relaxed font-sans">
                  <MathText text={currentQ.trapAnalysis} />
                </div>
                <div className="pt-1.5 text-[11px] text-slate-600 border-t border-amber-200/60 font-medium">
                  <strong className="text-slate-800 font-bold">Nguyên tắc ghi nhớ: </strong>
                  <MathText text={currentQ.methodTip} />
                </div>
              </div>
            )}

            {/* Analysis Content Tab 3: Bấm máy Casio */}
            {activeAnalysisTab === "casio" && currentQ.casioTip && (
              <div className="p-3.5 sm:p-4 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-2">
                <div className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Kỹ thuật máy tính cầm tay (Fx-580VNX / 880BTG)</span>
                </div>
                <div className="text-xs text-blue-950 leading-relaxed font-mono">
                  <MathText text={currentQ.casioTip} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5 truncate pr-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate">Tự động đổi Quiz mỗi ngày theo chuẩn 3 phần thi HSA</span>
        </span>
        <button
          type="button"
          onClick={() => handleSwitchSubject((currentSubIndex + 1) % dayQuestions.length)}
          className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>Môn tiếp theo</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
