"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { CheckCircle2, XCircle, ChevronDown, ChevronUp, Sparkles, HelpCircle, Check, BookOpen, AlertTriangle } from "lucide-react";
import { preprocessLatex } from "@/lib/latexHelper";

interface PracticeItem {
  id: string;
  stem: string;
  answer: string;
  solution: string;
  maps_to_objective: number[];
  figureUrl?: string;
  figureCaption?: string;
  diagnosisTags?: Record<string, string>;
}

const DIAGNOSIS_MESSAGES: Record<string, string> = {
  missing_source_C: "Bạn đã bỏ quên Nguồn C (các mốc không của hàm f, tức giao điểm đồ thị với trục hoành).",
  double_count_A_C: "Bẫy đếm trùng! Điểm x = 0 vừa là u'(0) = 0 (Nguồn A) vừa là u(0) = z₁ (Nguồn C). Chỉ đếm ở Nguồn A, gạch bỏ ở Nguồn C.",
  wrong_law_B_on_C: "Nhầm luật! Nguồn C (mốc không) đếm mọi nghiệm kể cả tiếp xúc. Đừng áp dụng luật 'tiếp xúc loại' của Nguồn B sang Nguồn C.",
  counted_B_from_zero_extremum: "Cực trị t = 1 có f(1) = 0 nằm trên trục hoành, thuộc mốc không của Nguồn C, không sinh ra Nguồn B riêng.",
  missing_source_A: "Quên Nguồn A (cực trị riêng của hàm trong u'(x) = 0).",
  counted_tangency_in_B: "Nguồn B chỉ đếm điểm cắt xuyên! Nghiệm tiếp xúc (nghiệm kép của u(x) = tᵢ) phải loại bỏ.",
  missing_source_C_partial: "Đếm sót nghiệm của u(x) = zⱼ ở Nguồn C.",
  quen_gap_dau_vao: "Bạn đã quên bước gấp đồ thị f ra F(t) = f(|t|) nên bị thiếu mốc cực trị!",
  thieu_cuc_tri_tai_0: "Thiếu cực trị tại t = 0 do f'(0) ≠ 0 tạo điểm góc nhọn!",
  gap_thua_du_f_chan: "Hàm f đã chẵn sẵn qua trục tung, phép gấp không sinh thêm mốc cực trị mới!",
  nham_gia_tri_cuc_tri_lam_moc: "Nhầm giá trị cực trị y = -1 thành mốc hoành độ! Mốc hoành độ cực trị ở đây là t = 0.",
  chi_gap_mot_lan: "Dạng kép |f(|u|)| đòi hỏi gấp 2 lần: gấp trục tung trước rồi gấp trục hoành sau!",
  quen_nhom_nghiem_cua_Bai_4: "Dạng kép |f(|u|)| có dấu trị tuyệt đối ngoài cùng nên phải đếm thêm nhóm nghiệm như Bài 4!",
  dem_ca_diem_cham_o_nhom_2: "Điểm tiếp xúc (chạm) ở Nguồn 2 phải bị loại bỏ, chỉ đếm điểm cắt xuyên!",
  dem_trung_nhom_1_va_nhom_3: "Bẫy đếm trùng: Nghiệm x = 0 vừa thuộc Nhóm 1 vừa thuộc Nhóm 3 (tiếp xúc), chỉ đếm một lần ở Nhóm 1!",
};

const PRACTICE_BANK: Record<string, PracticeItem> = {
  q_l1_01: {
    id: "q_l1_01",
    stem: "Cho hàm số $y = f(x)$ xác định và liên tục trên $\\mathbb{R}$, có bảng biến thiên như hình dưới đây. Cho hàm số $g(x) = f(x^2 - 2x)$. Để tìm các điểm cực trị của $g(x)$, ta cần giải tất cả bao nhiêu phương trình?",
    figureUrl: "/tikz/q_l1_01_bbt.svg",
    figureCaption: "Bảng biến thiên hàm số y = f(x)",
    answer: "3",
    solution: "**Bước 1 — Đọc mốc cực trị từ bảng biến thiên:**\nNhìn vào dòng $x$ tại các điểm mà $f'(x) = 0$ đổi dấu, ta có 2 mốc cực trị của hàm ngoài: $t_1 = -1$ và $t_2 = 3$.\n\n**Bước 2 — Tách hai cánh cửa:**\n- **Cửa 1 (Hàm trong tự đổi chiều):** $u'(x) = 2x - 2 = 0$ (1 phương trình).\n- **Cửa 2 (Hàm trong gặp mốc của $f$):** $u(x) = t_i \\iff x^2 - 2x = -1$ và $x^2 - 2x = 3$ (2 phương trình).\n\nTổng cộng cần giải: $1 + 2 = \\mathbf{3}$ phương trình.",
    maps_to_objective: [1, 2],
  },
  q_l1_02: {
    id: "q_l1_02",
    stem: "Cho hàm số bậc ba $y = f(x)$ có đồ thị như hình vẽ bên với điểm cực đại là $(2; 5)$ và điểm cực tiểu là $(4; -1)$. Cho hàm số $g(x) = f(x^2)$. Tổng các mốc cực trị $t_i$ của $f(x)$ cần dùng để lập phương trình Cửa 2 ($u(x) = t_i$) là bao nhiêu?",
    figureUrl: "/tikz/q_l1_02_graph.svg",
    figureCaption: "Đồ thị hàm số bậc ba y = f(x)",
    answer: "6",
    solution: "**Quy tắc đọc đồ thị:**\nMốc cực trị $t_i$ của hàm số ngoài $f$ là **HOÀNH ĐỘ** của các đỉnh và đáy (chiếu vuông góc xuống trục $Ox$):\n- Đỉnh cực đại $(2; 5) \\implies t_1 = 2$\n- Đáy cực tiểu $(4; -1) \\implies t_2 = 4$\n\nTổng các mốc cực trị cần dùng: $t_1 + t_2 = 2 + 4 = \\mathbf{6}$.\n\n*(Cảnh báo bẫy thi thật: Nếu lấy tung độ trên trục $Oy$ là $5 + (-1) = 4$ là rơi vào bẫy giá trị cực trị).* ",
    maps_to_objective: [3],
  },
  q_l1_03: {
    id: "q_l1_03",
    stem: "Một học sinh khi tìm các điểm cực trị của hàm số hợp $g(x) = f(u(x))$ đã viết đạo hàm thành:\n\n$$g'(x) = f'(u(x)) = 0$$\n\nHọc sinh đó đã bỏ quên bao nhiêu họ phương trình nghiệm?",
    answer: "1",
    solution: "Theo công thức đạo hàm hàm hợp: $g'(x) = u'(x) \\cdot f'(u(x))$. Khi cho $g'(x) = 0$, phải xét đủ 2 họ phương trình tương ứng hai cánh cửa:\n- **Cửa 1:** $u'(x) = 0$\n- **Cửa 2:** $f'(u(x)) = 0 \\iff u(x) = t_i$\n\nHọc sinh quên thừa số $u'(x)$ nên đã đóng sập Cửa 1, làm mất trắng họ phương trình $u'(x) = 0$. Vậy học sinh đó đã bỏ quên đúng **1** họ phương trình.",
    maps_to_objective: [1],
  },
  q_l1_04: {
    id: "q_l1_04",
    stem: "Cho hàm số $y = f(x)$ xác định và liên tục trên $\\mathbb{R}$, có bảng biến thiên như hình vẽ bên. Với hàm số $g(x) = f(x^2)$, tổng các mốc cực trị $t_i$ của $f(x)$ cần sử dụng để lập các phương trình $u(x) = t_i$ là bao nhiêu?",
    figureUrl: "/tikz/q_l1_04_bbt.svg",
    figureCaption: "Bảng biến thiên hàm số y = f(x)",
    answer: "-1",
    solution: "**Quy tắc đọc bảng biến thiên:**\nMốc cực trị $t_i$ đọc ở **dòng $x$** tại các cột mà đạo hàm $y'$ đổi dấu qua số $0$:\n- Tại cột $x = -2$: $y'$ đổi dấu từ $+$ sang $-$ $\\implies t_1 = -2$\n- Tại cột $x = 1$: $y'$ đổi dấu từ $-$ sang $+$ $\\implies t_2 = 1$\n\nTổng các mốc cực trị là: $t_1 + t_2 = (-2) + 1 = \\mathbf{-1}$.\n\n*(Cảnh báo bẫy: Tuyệt đối không cộng các số ở dòng $y$ là $7 + (-3) = 4$, vì đó là giá trị cực trị chứ không phải điểm cực trị $t_i$).* ",
    maps_to_objective: [3],
  },
  q_l1_05: {
    id: "q_l1_05",
    stem: "Cho hàm số bậc ba $y = f(x)$ có đồ thị như hình vẽ bên, đạt cực đại tại $x = 0$ và cực tiểu tại $x = 2$. Cho hàm số $g(x) = f(x^3 - 3x)$. Có bao nhiêu phương trình thuộc họ Cửa 2 ($u(x) = t_i$) cần giải để tìm cực trị của $g(x)$?",
    figureUrl: "/tikz/q_l1_05_graph.svg",
    figureCaption: "Đồ thị hàm số bậc ba y = f(x)",
    answer: "2",
    solution: "Từ đồ thị của $f(x)$, ta đọc được các hoành độ cực trị của hàm ngoài: $t_1 = 0$ và $t_2 = 2$.\n\nDo đó, họ phương trình Cửa 2 ($u(x) = t_i$) với $u(x) = x^3 - 3x$ gồm đúng $2$ phương trình hoành độ giao điểm:\n$$\\left[\\begin{aligned} x^3 - 3x &= 0 \\\\ x^3 - 3x &= 2 \\end{aligned}\\right.$$\n\nVậy có **2** phương trình thuộc họ $u(x) = t_i$.",
    maps_to_objective: [2],
  },
  q_l2_01: {
    id: "q_l2_01",
    stem: "Cho hàm số $y = f(x)$ xác định và liên tục trên $\\mathbb{R}$, có bảng biến thiên như hình vẽ bên. Hỏi hàm số $g(x) = f(x^2)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l2_01_bbt.svg",
    figureCaption: "Bảng biến thiên của hàm số y = f(x)",
    answer: "5",
    solution: "**Bước 1 — Đọc mốc cực trị:**\nTừ bảng biến thiên của $f(x)$, ta có 2 mốc cực trị: $t_1 = 2$ và $t_2 = 5$.\n\n**Bước 2 & 3 — Lập đường ngang và đếm giao điểm với $u(x) = x^2$:**\n- Đường $y = 2$: Cắt parabol $u(x) = x^2$ tại 2 điểm phân biệt $x = \\pm\\sqrt{2}$ (2 điểm cắt xuyên).\n- Đường $y = 5$: Cắt parabol $u(x) = x^2$ tại 2 điểm phân biệt $x = \\pm\\sqrt{5}$ (2 điểm cắt xuyên).\nTổng số điểm cắt xuyên ở Bước 3 là: $2 + 2 = 4$ điểm.\n\n**Bước 4 — Cộng cực trị riêng của $u(x)$:**\n$u'(x) = 2x = 0 \\iff x = 0$ (cộng 1 điểm).\n\n**Tổng số điểm cực trị:** $4 + 1 = \\mathbf{5}$ điểm.",
    maps_to_objective: [1, 2],
  },
  q_l2_02: {
    id: "q_l2_02",
    stem: "Cho hàm số $y = f(x)$ có bảng biến thiên như hình vẽ bên, đạt cực tiểu tại $x = -1$. Hỏi hàm số $g(x) = f(x^2)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l2_02_bbt.svg",
    figureCaption: "Bảng biến thiên của hàm số y = f(x)",
    answer: "1",
    solution: "**Bước 1 — Đọc mốc cực trị:**\nTừ bảng biến thiên, hàm số $f(x)$ có đúng 1 mốc cực trị là $t = -1$.\n\n**Bước 2 & 3 — Lập đường ngang:**\nĐường ngang $y = -1$ nằm hoàn toàn phía dưới đỉnh parabol $u(x) = x^2 \\ge 0$, do đó không cắt đồ thị $u(x)$ (đóng góp 0 điểm).\n\n**Bước 4 — Cộng cực trị riêng của $u(x)$:**\n$u'(x) = 2x = 0 \\iff x = 0$ (cộng 1 điểm).\n\n**Tổng số điểm cực trị:** $0 + 1 = \\mathbf{1}$ điểm.",
    maps_to_objective: [1, 2],
  },
  q_l2_03: {
    id: "q_l2_03",
    stem: "Cho hàm số bậc ba $y = f(x)$ có đồ thị như hình vẽ bên, đạt cực đại tại $x = -4$ và cực tiểu tại $x = 0$. Hỏi hàm số $g(x) = f(x^2 - 4)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l2_03_graph.svg",
    figureCaption: "Đồ thị hàm số bậc ba y = f(x)",
    answer: "3",
    solution: "**Bước 1 — Đọc mốc cực trị:**\nTừ đồ thị của $f(x)$, ta đọc các hoành độ cực trị: $t_1 = -4$ và $t_2 = 0$.\n\n**Bước 2 & 3 — Lập đường ngang với $u(x) = x^2 - 4$:**\n- Đường $y = -4$: Chạm đúng đỉnh parabol $(0; -4)$ (điểm tiếp xúc $\\implies$ **gạch bỏ ở Bước 3**, không đếm).\n- Đường $y = 0$: Cắt parabol $u(x) = x^2 - 4$ tại 2 điểm phân biệt $x = \\pm 2$ (2 điểm cắt xuyên).\n\n**Bước 4 — Cộng cực trị riêng của $u(x)$:**\n$u'(x) = 2x = 0 \\iff x = 0$ (cộng 1 điểm tại đỉnh).\n\n**Tổng số điểm cực trị:** $2 + 1 = \\mathbf{3}$ điểm.",
    maps_to_objective: [2, 3],
  },
  q_l2_04: {
    id: "q_l2_04",
    stem: "Cho hàm số $y = f(x)$ có bảng biến thiên như hình vẽ bên, đạt cực đại tại $x = 3$. Hỏi hàm số $g(x) = f(-x^2 + 3)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l2_04_bbt.svg",
    figureCaption: "Bảng biến thiên của hàm số y = f(x)",
    answer: "1",
    solution: "**Bước 1 — Đọc mốc cực trị:**\nTừ bảng biến thiên, hàm số $f(x)$ có đúng 1 mốc cực trị $t = 3$.\n\n**Bước 2 & 3 — Lập đường ngang với $u(x) = -x^2 + 3$:**\nParabol lật úp $u(x) = -x^2 + 3$ có đỉnh tại $(0; 3)$.\nĐường ngang $y = 3$ tiếp xúc đúng đỉnh parabol tại $x = 0$ (tiếp xúc $\\implies$ **gạch bỏ ở Bước 3**, không đếm).\n\n**Bước 4 — Cộng cực trị riêng của $u(x)$:**\n$u'(x) = -2x = 0 \\iff x = 0$ (cộng 1 điểm).\n\n**Tổng số điểm cực trị:** $0 + 1 = \\mathbf{1}$ điểm.",
    maps_to_objective: [3],
  },
  q_l3_01: {
    id: "q_l3_01",
    stem: "Cho hàm số $y = f(3x - 1)$ có bảng biến thiên như hình vẽ bên với hai điểm cực trị là $x = 1$ và $x = 3$. Hỏi hàm số $g(x) = f(x^3 - 3x)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l3_01_bbt.svg",
    figureCaption: "Bảng biến thiên của hàm số y = f(3x - 1)",
    answer: "4",
    solution: "**Bước 1 — Khôi phục mốc cực trị của $f(t)$:**\nĐề cho $f(3x - 1)$, ta thực hiện phép thế mốc $t = 3x - 1$:\n- $x_1 = 1 \\implies t_1 = 3(1) - 1 = 2$\n- $x_2 = 3 \\implies t_2 = 3(3) - 1 = 8$\n\n**Bước 2 & 3 — Lập đường ngang với $u(x) = x^3 - 3x$:**\nHàm bậc ba $u(x)$ có cực đại tại $(-1; 2)$ và cực tiểu tại $(1; -2)$:\n- Đường $y = 2$: Tiếp xúc cực đại tại $x = -1$ (gạch) và cắt nhánh phải tại $x = 2$ (1 điểm cắt xuyên).\n- Đường $y = 8$: Nằm phía trên cực đại ($8 > 2$), cắt đồ thị tại 1 điểm duy nhất.\nSố giao điểm hợp lệ ở Bước 3 là: $1 + 1 = 2$ điểm.\n\n**Bước 4 — Cộng cực trị riêng của $u(x)$:**\n$u'(x) = 3x^2 - 3 = 0 \\iff x = \\pm 1$ (2 điểm).\n\n**Tổng số điểm cực trị:** $2 + 2 = \\mathbf{4}$ điểm.",
    maps_to_objective: [1, 3],
  },
  q_l3_02: {
    id: "q_l3_02",
    stem: "Cho hàm số $y = f(x + 2)$ có bảng biến thiên như hình vẽ bên với các điểm cực trị tại $x = -2$ và $x = 0$. Hỏi hàm số $g(x) = f(x^2)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l3_02_bbt.svg",
    figureCaption: "Bảng biến thiên của hàm số y = f(x + 2)",
    answer: "3",
    solution: "**Bước 1 — Khôi phục mốc cực trị của $f(t)$:**\nThực hiện phép thế mốc $t = x + 2$:\n- $x_1 = -2 \\implies t_1 = -2 + 2 = 0$\n- $x_2 = 0 \\implies t_2 = 0 + 2 = 2$\n\n**Bước 2 & 3 — Lập đường ngang với $u(x) = x^2$:**\n- Đường $y = 0$: Tiếp xúc đỉnh parabol tại $x = 0$ (gạch ở Bước 3).\n- Đường $y = 2$: Cắt parabol $u(x) = x^2$ tại 2 điểm $x = \\pm\\sqrt{2}$ (2 điểm cắt xuyên).\n\n**Bước 4 — Cộng cực trị riêng của $u(x)$:**\n$u'(x) = 2x = 0 \\iff x = 0$ (cộng 1 điểm).\n\n**Tổng số điểm cực trị:** $2 + 1 = \\mathbf{3}$ điểm.",
    maps_to_objective: [1],
  },
  q_l3_03: {
    id: "q_l3_03",
    stem: "Cho hàm số $y = f(|x|)$ có đồ thị như hình vẽ bên (đối xứng qua $Oy$, có hai đáy cực tiểu tại $x = \\pm 2$ và một điểm gấp góc nhọn tại $x = 0$). Hỏi hàm số $g(x) = f(x^2 - 2)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l3_03_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(|x|)",
    answer: "3",
    solution: "**Bước 1 — Khôi phục mốc cực trị của $f(t)$:**\nĐồ thị $f(|x|)$ lấy đối xứng từ phần $x > 0$ sang trái:\n- Điểm nhọn tại $x = 0$ không phải cực trị của $f(t)$.\n- Cặp cực trị đối xứng $x = \\pm 2$ chỉ sinh ra từ đúng một mốc cực trị thật phía dương của hàm gốc: $t = 2$.\n\n**Bước 2 & 3 — Lập đường ngang với $u(x) = x^2 - 2$:**\n- Đường $y = 2$: $x^2 - 2 = 2 \\iff x^2 = 4 \\iff x = \\pm 2$ (2 điểm cắt xuyên).\n\n**Bước 4 — Cộng cực trị riêng của $u(x)$:**\n$u'(x) = 2x = 0 \\iff x = 0$ (cộng 1 điểm).\n\n**Tổng số điểm cực trị:** $2 + 1 = \\mathbf{3}$ điểm.",
    maps_to_objective: [2],
  },
  q_l3_04: {
    id: "q_l3_04",
    stem: "Cho hàm số $y = f(x - 1)$ có bảng biến thiên như hình vẽ bên với hai điểm cực trị tại $x = 0$ và $x = 3$. Hỏi hàm số $g(x) = f(x^3 - 3x)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l3_04_bbt.svg",
    figureCaption: "Bảng biến thiên của hàm số y = f(x - 1)",
    answer: "6",
    solution: "**Bước 1 — Khôi phục mốc cực trị của $f(t)$:**\nThực hiện phép thế mốc $t = x - 1$:\n- $x_1 = 0 \\implies t_1 = 0 - 1 = -1$\n- $x_2 = 3 \\implies t_2 = 3 - 1 = 2$\n\n**Bước 2 & 3 — Lập đường ngang với $u(x) = x^3 - 3x$:**\nĐồ thị $u(x)$ có cực đại là $2$ (tại $x = -1$) và cực tiểu là $-2$ (tại $x = 1$):\n- Đường $y = -1$: Nằm giữa cực tiểu $-2$ và cực đại $2$ nên cắt xuyên qua 3 nhánh (3 điểm cắt xuyên).\n- Đường $y = 2$: Tiếp xúc cực đại tại $x = -1$ (gạch) và cắt thêm tại $x = 2$ (1 điểm cắt xuyên).\nSố giao điểm ở Bước 3 là: $3 + 1 = 4$ điểm.\n\n**Bước 4 — Cộng cực trị riêng của $u(x)$:**\n$u'(x) = 3x^2 - 3 = 0 \\iff x = \\pm 1$ (2 điểm).\n\n**Tổng số điểm cực trị:** $4 + 2 = \\mathbf{6}$ điểm.",
    maps_to_objective: [1, 3],
  },
  q_l3_05: {
    id: "q_l3_05",
    stem: "Cho hàm số $y = |f(x)|$ có đồ thị như hình vẽ bên với các điểm cực trị tại $(-1; 4)$, $(2; 0)$, $(3; 5)$ (trong đó $(2; 0)$ là điểm gãy khúc tiếp xúc trục hoành do phần đồ thị phía dưới bị lật lên). Tổng các mốc cực trị $t_i$ của hàm số ban đầu $f(x)$ là bao nhiêu?",
    figureUrl: "/tikz/q_l3_05_graph.svg",
    figureCaption: "Đồ thị hàm số y = |f(x)|",
    answer: "2",
    solution: "**Quy tắc bóc tách đồ thị $|f(x)|$:**\nĐiểm $(2; 0)$ là giao điểm của $f(x) = 0$ bị lật trị tuyệt đối lên tạo thành điểm gãy nhọn trên trục hoành, không phải điểm cực trị của hàm số ban đầu $f(x)$.\n\nCác mốc cực trị thật của $f(x)$ là hoành độ của các đỉnh trơn:\n$$t_1 = -1, \\quad t_2 = 3$$\n\nTổng các mốc cực trị cần tìm là:\n$$t_1 + t_2 = (-1) + 3 = \\mathbf{2}$$",
    maps_to_objective: [2],
  },
  q_l4_01: {
    id: "q_l4_01",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên. Hỏi hàm số $g(x) = |f(x^2)|$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l4_01_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "5",
    solution: "**Bước 1 — Đọc mốc từ đồ thị:**\n- Mốc cực trị khác 0: $t_1 = 1$ ($f(1) = -1 \\neq 0$).\n- Mốc không (giao trục hoành): $z_1 = 0, z_2 = 2$.\n\n**Bước 2 — Đếm theo 3 nguồn:**\n- **Nguồn A ($u'(x) = 0$):** $2x = 0 \\implies x = 0$ (1 điểm).\n- **Nguồn B ($u(x) = 1$):** $x^2 = 1 \\implies x = \\pm 1$ (2 điểm cắt xuyên).\n- **Nguồn C ($u(x) = 0$ và $u(x) = 2$):**\n  + $x^2 = 0 \\implies x = 0$ (trùng nguồn A vì $u'(0) = 0 \\implies$ **loại ở C**).\n  + $x^2 = 2 \\implies x = \\pm\\sqrt{2}$ (2 điểm cắt xuyên).\n\n**Tổng số điểm cực trị:** $1 + 2 + 2 = \\mathbf{5}$ điểm.",
    maps_to_objective: [1, 2],
    diagnosisTags: { "4": "missing_source_C", "6": "double_count_A_C", "3": "wrong_law_B_on_C" }
  },
  q_l4_02: {
    id: "q_l4_02",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên. Hỏi hàm số $g(x) = |f(x^2 - 2)|$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l4_02_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "5",
    solution: "**Bước 1 — Đọc mốc từ đồ thị:**\n- Mốc cực trị khác 0: $t_1 = 0$ ($f(0) = 4 \\neq 0$).\n- Mốc không: $z_1 = -2, z_2 = 2$.\n\n**Bước 2 — Đếm theo 3 nguồn:**\n- **Nguồn A ($u'(x) = 0$):** $2x = 0 \\implies x = 0$ (1 điểm).\n- **Nguồn B ($u(x) = 0$):** $x^2 - 2 = 0 \\implies x = \\pm\\sqrt{2}$ (2 điểm cắt xuyên).\n- **Nguồn C ($u(x) = 2$ và $u(x) = -2$):**\n  + $x^2 - 2 = 2 \\iff x^2 = 4 \\implies x = \\pm 2$ (2 điểm cắt xuyên).\n  + $x^2 - 2 = -2 \\iff x = 0$ (trùng nguồn A vì $u'(0) = 0 \\implies$ **loại ở C**).\n\n**Tổng số điểm cực trị:** $1 + 2 + 2 = \\mathbf{5}$ điểm.",
    maps_to_objective: [1, 2],
    diagnosisTags: { "4": "missing_source_C", "6": "double_count_A_C" }
  },
  q_l4_03: {
    id: "q_l4_03",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên. Hỏi hàm số $g(x) = |f(x^2 - 1)|$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l4_03_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "3",
    solution: "**Bước 1 — Đọc mốc từ đồ thị:**\n- Cực trị duy nhất của $f$ nằm ngay trên trục hoành: $t_1 = 1$ có $f(1) = 0$. Vì $f(t_1) = 0$ nên **không có nguồn B riêng** (chuyển sang Nguồn C để tránh đếm trùng).\n- Mốc không: $z_1 = 1$.\n\n**Bước 2 — Đếm theo 3 nguồn:**\n- **Nguồn A ($u'(x) = 0$):** $2x = 0 \\implies x = 0$ (1 điểm).\n- **Nguồn B:** Không có (0 điểm).\n- **Nguồn C ($u(x) = 1$):** $x^2 - 1 = 1 \\iff x^2 = 2 \\implies x = \\pm\\sqrt{2}$ (2 điểm cắt xuyên).\n\n**Tổng số điểm cực trị:** $1 + 0 + 2 = \\mathbf{3}$ điểm.",
    maps_to_objective: [1, 2, 3],
    diagnosisTags: { "4": "counted_B_from_zero_extremum", "2": "missing_source_A" }
  },
  q_l4_04: {
    id: "q_l4_04",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên. Hỏi hàm số $g(x) = |f(x^3 - 3x)|$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l4_04_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "7",
    solution: "**Bước 1 — Đọc mốc từ đồ thị:**\n- Mốc cực trị khác 0: $t_1 = 2$ ($f(2) = -1 \\neq 0$).\n- Mốc không: $z_1 = 1, z_2 = 3$.\n\n**Bước 2 — Đếm theo 3 nguồn:**\n- **Nguồn A ($u'(x) = 0$):** $3x^2 - 3 = 0 \\implies x = \\pm 1$ (2 điểm).\n- **Nguồn B ($u(x) = 2$):** $x^3 - 3x = 2 \\iff (x+1)^2(x-2) = 0$. Điểm $x = -1$ là nghiệm kép (tiếp xúc cực đại) $\\implies$ **loại**; điểm $x = 2$ là nghiệm đơn cắt xuyên $\\to$ đếm 1 điểm.\n- **Nguồn C ($u(x) = 1$ và $u(x) = 3$):**\n  + $u(x) = 1$: đường ngang $y = 1$ nằm giữa cực tiểu $-2$ và cực đại $2$ nên cắt qua 3 nhánh $\\to$ 3 điểm cắt xuyên.\n  + $u(x) = 3$: đường ngang $y = 3$ nằm trên cực đại $2$ nên chỉ cắt 1 nhánh $\\to$ 1 điểm cắt xuyên.\n  + Không có nghiệm nào trùng $\\pm 1 \\implies 3 + 1 = 4$ điểm.\n\n**Tổng số điểm cực trị:** $2 + 1 + 4 = \\mathbf{7}$ điểm.",
    maps_to_objective: [1, 2, 3],
    diagnosisTags: { "8": "counted_tangency_in_B", "6": "missing_source_C_partial" }
  },
  q_l5_01: {
    id: "q_l5_01",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên. Hỏi hàm số $g(x) = f(|x|)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l5_01_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "3",
    solution: "**Bước 1 — Gấp đầu vào:** Hàm $F(t) = f(|t|)$ có dáng chữ W với 3 điểm cực trị tại $t = -1, 0, 1$.\n\n**Bước 2 — Sơ đồ V với $u(x) = x$:**\n- **Nhóm 1 ($u'(x) = 0$):** $u'(x) = 1 \\neq 0 \\implies$ 0 điểm.\n- **Nhóm 2 (kẻ 3 đường ngang $y = -1, 0, 1$):** Cắt đường thẳng $u = x$ tại đúng 3 điểm cắt xuyên.\n\n**Tổng số điểm cực trị:** $0 + 3 = \\mathbf{3}$ điểm.",
    maps_to_objective: [1, 2],
    diagnosisTags: { "1": "quen_gap_dau_vao", "2": "thieu_cuc_tri_tai_0" }
  },
  q_l5_02: {
    id: "q_l5_02",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên, biết $f$ là hàm chẵn. Hỏi hàm số $g(x) = f(|x^2 - 1|)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l5_02_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "3",
    solution: "**Bước 1 — Xét tính chẵn lẻ:** Vì $f$ là hàm chẵn sẵn nên $F(t) = f(|t|) = f(t)$, phép gấp không sinh thêm mốc cực trị mới. Mốc cực trị của $F$ duy nhất là hoành độ đỉnh $t = 0$.\n\n**Bước 2 — Sơ đồ V với $u(x) = x^2 - 1$:**\n- **Nhóm 1 ($u'(x) = 0$):** $2x = 0 \\implies x = 0$ (1 điểm).\n- **Nhóm 2 (đường ngang $y = 0$):** $x^2 - 1 = 0 \\implies x = \\pm 1$ (2 điểm cắt xuyên).\n\n*(Lưu ý: $y = -1$ là tung độ đỉnh, không phải hoành độ mốc cực trị nên không kẻ đường $y = -1$).*\n\n**Tổng số điểm cực trị:** $1 + 2 = \\mathbf{3}$ điểm.",
    maps_to_objective: [1, 2],
    diagnosisTags: { "1": "gap_thua_du_f_chan", "5": "nham_gia_tri_cuc_tri_lam_moc" }
  },
  q_l5_03: {
    id: "q_l5_03",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên. Hỏi hàm số $g(x) = |f(|x|)|$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l5_03_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "5",
    solution: "**Bước 1 — Gấp lần 1 (trục tung):** $F(t) = f(|t|)$ dáng chữ W có 3 cực trị tại $-1, 0, 1$ và 2 nghiệm tại $\\pm 2$ cùng nghiệm kép tại $0$.\n\n**Bước 2 — Gấp lần 2 (trục hoành):** $G(t) = |F(t)|$ lật phần dưới trục hoành lên, tạo thành các cực trị tại $-2, -1, 0, 1, 2$.\n\n**Bước 3 — Sơ đồ V với $u(x) = x$:**\n- Nhóm 1: $u'(x) = 1 \\neq 0 \\implies 0$ điểm.\n- Nhóm 2 (mốc khác 0 là $y = \\pm 1$): Cắt $u = x$ tại 2 điểm.\n- Nhóm 3 (nghiệm $y = -2, 0, 2$): Cắt $u = x$ tại 3 điểm.\n\n**Tổng số điểm cực trị:** $2 + 3 = \\mathbf{5}$ điểm.",
    maps_to_objective: [1, 3],
    diagnosisTags: { "3": "chi_gap_mot_lan", "4": "quen_nhom_nghiem_cua_Bai_4" }
  },
  q_l5_04: {
    id: "q_l5_04",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên. Hỏi hàm số $g(x) = f(|x^3 - 3x|)$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l5_04_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "7",
    solution: "**Bước 1 — Gấp đầu vào:** $f(t) = (t-2)^2$. Gấp qua trục tung được $F(t) = (|t|-2)^2$, có 2 cực tiểu tại $t = \\pm 2$ (giá trị 0) và 1 cực đại tại $t = 0$ (giá trị 4). Mốc cực trị của $F$: $t = -2, 0, 2$.\n\n**Bước 2 — Sơ đồ V với $u(x) = x^3 - 3x$:**\n- **Nhóm 1 ($u'(x) = 0$):** $3x^2 - 3 = 0 \\implies x = \\pm 1$ (2 điểm).\n- **Nhóm 2:**\n  + $y = -2$: $x^3 - 3x = -2 \\iff (x-1)^2(x+2) = 0 \\implies$ chạm tại $x = 1$ (loại), cắt xuyên tại $x = -2$ (1 điểm).\n  + $y = 0$: $x^3 - 3x = 0 \\implies x = 0, \\pm\\sqrt{3}$ (3 điểm cắt xuyên).\n  + $y = 2$: $x^3 - 3x = 2 \\iff (x+1)^2(x-2) = 0 \\implies$ chạm tại $x = -1$ (loại), cắt xuyên tại $x = 2$ (1 điểm).\n  + Nhóm 2 tổng: $1 + 3 + 1 = 5$ điểm.\n\n**Tổng số điểm cực trị:** $2 + 5 = \\mathbf{7}$ điểm.",
    maps_to_objective: [2],
    diagnosisTags: { "5": "quen_gap_dau_vao", "9": "dem_ca_diem_cham_o_nhom_2" }
  },
  q_l5_05: {
    id: "q_l5_05",
    stem: "Cho đồ thị hàm số $y = f(t)$ như hình vẽ bên. Hỏi hàm số $g(x) = |f(|x^2 - 2|)|$ có bao nhiêu điểm cực trị?",
    figureUrl: "/tikz/q_l5_05_graph.svg",
    figureCaption: "Đồ thị hàm số y = f(t)",
    answer: "9",
    solution: "**Bước 1 — Dáng hàm sau hai lần gấp:**\n- Gấp lần 1 (trục tung): $F(t) = f(|t|)$ có cực trị tại $t = -1, 0, 1$.\n- Gấp lần 2 (trục hoành): $G(t) = |F(t)|$ có mốc cực trị khác 0 tại $\\pm 1$, và mốc nghiệm tại $-2, 0, 2$.\n\n**Bước 2 — Sơ đồ V với $u(x) = x^2 - 2$:**\n- **Nhóm 1:** $u'(x) = 2x = 0 \\implies x = 0$ (1 điểm).\n- **Nhóm 2 (mốc cực trị khác 0 là $y = \\pm 1$):**\n  + $y = -1$: $x^2 - 2 = -1 \\implies x = \\pm 1$ (2 điểm).\n  + $y = 1$: $x^2 - 2 = 1 \\implies x = \\pm\\sqrt{3}$ (2 điểm).\n  + Nhóm 2 có $2 + 2 = 4$ điểm.\n- **Nhóm 3 (mốc nghiệm $y = -2, 0, 2$):**\n  + $y = -2$: $x^2 - 2 = -2 \\implies x = 0$ (trùng Nhóm 1 vì $u'(0) = 0 \\implies$ **loại**).\n  + $y = 0$: $x^2 - 2 = 0 \\implies x = \\pm\\sqrt{2}$ (2 điểm).\n  + $y = 2$: $x^2 - 2 = 2 \\implies x = \\pm 2$ (2 điểm).\n  + Nhóm 3 có $2 + 2 = 4$ điểm.\n\n**Tổng số điểm cực trị:** $1 + 4 + 4 = \\mathbf{9}$ điểm.",
    maps_to_objective: [2, 3],
    diagnosisTags: { "8": "chi_gap_mot_lan", "10": "dem_trung_nhom_1_va_nhom_3" }
  },
};

interface PracticeWidgetProps {
  questionIds: string[];
  mode?: string;
}

export const PracticeWidget: React.FC<PracticeWidgetProps> = ({ questionIds, mode = "targeted" }) => {
  const [userInputs, setUserInputs] = useState<Record<string, string>>({});
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  const handleInputChange = (id: string, val: string) => {
    setUserInputs((prev) => ({ ...prev, [id]: val }));
  };

  const handleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: true }));
    setRevealedSolutions((prev) => ({ ...prev, [id]: true }));
  };

  const toggleSolution = (id: string) => {
    setRevealedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      id="practice-section"
      className="my-8 scroll-mt-24 rounded-3xl border-2 border-indigo-200/90 dark:border-indigo-900/60 bg-white dark:bg-slate-900 shadow-md overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-black">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-wide flex items-center gap-2">
              LUYỆN NGAY — {questionIds.length} CÂU MỤC TIÊU
            </h3>
            <p className="text-xs text-indigo-100 font-medium">
              Kiểm tra trực tiếp các mục tiêu của bài học với đồ thị và bảng biến thiên chuẩn đề thi
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-mono font-bold">
          {mode.toUpperCase()}
        </span>
      </div>

      {/* Questions list */}
      <div className="p-6 space-y-6">
        {questionIds.map((qid, index) => {
          const item = PRACTICE_BANK[qid] || {
            id: qid,
            stem: `Câu hỏi ${qid}`,
            answer: "—",
            solution: "Đang cập nhật lời giải",
            maps_to_objective: [],
          };

          const isChecked = checkedItems[qid];
          const userAns = (userInputs[qid] || "").trim();
          const isCorrect = isChecked && userAns === item.answer;
          const showSol = revealedSolutions[qid];

          return (
            <div
              key={qid}
              id={`practice-item-${qid}`}
              className={`p-5 rounded-2xl border transition-all ${
                isChecked
                  ? isCorrect
                    ? "border-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/20 dark:border-emerald-800"
                    : "border-rose-300 bg-rose-50/40 dark:border-rose-800"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30"
              }`}
            >
              {/* Question number, stem and figure */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <div className="flex-1 space-y-3">
                    <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                      >
                        {preprocessLatex(item.stem)}
                      </ReactMarkdown>
                    </div>

                    {/* Illustrated figure / BBT if present */}
                    {item.figureUrl && (
                      <div className="my-3 flex flex-col items-center sm:items-start">
                        <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs max-w-full">
                          <img
                            src={item.figureUrl}
                            alt={item.figureCaption || `Hình câu ${index + 1}`}
                            className="max-h-56 sm:max-h-64 w-auto object-contain mx-auto select-none"
                            loading="lazy"
                          />
                          {item.figureCaption && (
                            <p className="mt-2 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
                              {item.figureCaption}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Objectives badge */}
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 shrink-0 font-mono">
                  Mục tiêu {item.maps_to_objective.join(", ")}
                </span>
              </div>

              {/* Input and check button */}
              <div className="flex items-center gap-3 ml-10 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                    Đáp số:
                  </span>
                  <input
                    type="text"
                    value={userInputs[qid] || ""}
                    onChange={(e) => handleInputChange(qid, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCheck(qid);
                    }}
                    placeholder="Nhập số..."
                    className="w-24 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleCheck(qid)}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
                >
                  Kiểm tra
                </button>

                {isChecked && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg ${
                      isCorrect
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300"
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Chính xác: {item.answer}
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> Chưa đúng (Đáp án: {item.answer})
                      </>
                    )}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => toggleSolution(qid)}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold ml-auto cursor-pointer"
                >
                  {showSol ? "Ẩn lời giải" : "Xem lời giải"}
                </button>
              </div>

              {/* Diagnosis box for typical missteps */}
              {isChecked && !isCorrect && item.diagnosisTags && item.diagnosisTags[userAns] && (
                <div className="mt-3 ml-10 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold text-amber-800 dark:text-amber-300">Bắt bệnh theo đáp số:</strong>{" "}
                    {DIAGNOSIS_MESSAGES[item.diagnosisTags[userAns]] || item.diagnosisTags[userAns]}
                  </div>
                </div>
              )}

              {/* Solution breakdown */}
              {showSol && (
                <div className="mt-4 ml-10 p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-1">
                    Hướng dẫn giải:
                  </span>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                  >
                    {preprocessLatex(item.solution)}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
