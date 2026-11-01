import fs from "fs";
import path from "path";
import katex from "katex";
import { preprocessLatex } from "../src/lib/latexHelper";

const EXAMS_DIR = path.join(process.cwd(), "src", "data", "exams");
const QB_PATH = path.join(process.cwd(), "src", "data", "db", "question_bank.json");
const QUARANTINE_FILE = path.join(process.cwd(), "src", "data", "quarantined_questions.json");

interface QuarantinedItem {
  id: string;
  examFiles: string[];
  questionNumber?: number;
  subject: string;
  topic?: string;
  reason: "missing_figure" | "katex_error" | "pending_review";
  reasonText: string;
  textSnippet: string;
  optionsCount: number;
  hasImageUrl: boolean;
  quarantinedAt: string;
  status: "QUARANTINED" | "RESOLVED";
}

function healLatexString(str: string): string {
  if (!str || typeof str !== "string") return str;
  let s = str;

  // 1. Double backslash before brace in \left\\{ -> \left\{
  s = s.replace(/\\left\\\\\{/g, "\\left\\{");
  s = s.replace(/\\right\\\\\}/g, "\\right\\}");

  // 2. Mismatch: \begin{bmatrix} matched by \end{cases}
  s = s.replace(/\\begin\{bmatrix\}([\s\S]*?)\\end\{cases\}/g, "\\begin{cases}$1\\end{cases}");

  // 3. \left[ without \right before \end{matrix}
  s = s.replace(/(\\left\[[\s\S]*?\\end\{matrix\})(?!\s*\\right)/g, "$1\\right.");

  // 4. d\left(A, BD'\) -> d\left(A, BD'\right)
  s = s.replace(/d\\left\(A,\s*BD'\\\)/g, "d\\left(A, BD'\\right)");

  // 5. g\left(\log_6 \left(\dfrac{3}{\ln 6}\right) without final \right)
  s = s.replace(
    /g\\left\(\\log_6\s*\\left\(\\dfrac\{3\}\{\\ln 6\}\\right\)(?!\\right)/g,
    "g\\left(\\log_6 \\left(\\dfrac{3}{\\ln 6}\\right)\\right)"
  );

  // 6. Solitary \right\} without preceding \left
  s = s.replace(/(?<!\\left[\s\S]{1,50})\\right\\\}/g, "\\}");

  // 7. Missing 'r' in ightarrow$
  s = s.replace(/(?<![\\a-zA-Z])ightarrow\$/g, "\\rightarrow$");

  // 8. OCR dollar interruptions in trig solutions
  s = s.replace(
    /\\dfrac\{(\\pi)\}\{(\d+)\}\$\+\s*k2?\$\\pi\s*\$,\s*k\$\\in/g,
    "\\dfrac{$1}{$2} + k2\\pi, k\\in"
  );
  s = s.replace(
    /\\dfrac\{(\\pi)\}\{(\d+)\}\$\+\s*k\$\\pi\s*\$,\s*k\$\\in/g,
    "\\dfrac{$1}{$2} + k\\pi, k\\in"
  );

  // 9. Inline dollar splits: \dfrac{r}{R}$ $\le$ $\dfrac{1}{2}
  s = s.replace(
    /\\dfrac\{r\}\{R\}\$\s*\$\\le\$\s*\$\\dfrac\{1\}\{2\}/g,
    "\\dfrac{r}{R} \\le \\dfrac{1}{2}"
  );

  // 10. Split formulas with embedded text
  s = s.replace(
    /,\s*\$h'\(x\)\s*=\s*\$\\dfrac\{x\^2-1\}\{x\^2\},\s*h'\(x\)\s*=\s*0\s*\$\\Leftrightarrow\$\s*x\s*=\s*\$\\pm\$\s*1\$/g,
    ", $h'(x) = \\dfrac{x^2-1}{x^2}, h'(x) = 0 \\Leftrightarrow x = \\pm 1$"
  );
  s = s.replace(
    /\\log_a\$\s*b\s*>\s*0\$\.\s*Suy\s*ra\s*\$y\s*>\s*\$\\dfrac\{1\}\{3\}/g,
    "\\log_a b > 0$. Suy ra $y > \\dfrac{1}{3}$"
  );
  s = s.replace(
    /Xét\s*hàm\s*số\s*\$f\(y\)\s*=\s*\$\\dfrac\{12y\^2\+8y-3\}\{3y-1\}/g,
    "Xét hàm số $f(y) = \\dfrac{12y^2+8y-3}{3y-1}$"
  );

  // 11. Nested $$ with $p_1 V_1
  s = s.replace(
    /(\\begin\{cases\}[\s\S]*?\\end\{cases\})\s*\$\s*\n+\s*\$([pP]_1)/g,
    "$1\n\n$2"
  );

  // 12. Unexpected macro end in dinh-luong-09-q39
  s = s.replace(
    /\\cos\\varphi = \|\\cos\(\\vec\{n\},\\vec\{m\}\)\| = \\dfrac\{\|6\|\}\{\\sqrt\{\(2\\sqrt\{3\}\)\^2\\cdot \\sqrt\{\(\\sqrt\{3\}\)\^2 \+/g,
    "\\cos\\varphi = |\\cos(\\vec{n}, \\vec{m})| = \\dfrac{|6|}{\\sqrt{(2\\sqrt{3})^2 + (\\sqrt{3})^2}"
  );

  return s;
}

function healQuestion(q: any): boolean {
  let changed = false;
  if (q.text) {
    const fixed = healLatexString(q.text);
    if (fixed !== q.text) {
      q.text = fixed;
      changed = true;
    }
  }
  if (q.explanation) {
    const fixed = healLatexString(q.explanation);
    if (fixed !== q.explanation) {
      q.explanation = fixed;
      changed = true;
    }
  }
  if (Array.isArray(q.options)) {
    for (const opt of q.options) {
      if (opt.text) {
        const fixed = healLatexString(opt.text);
        if (fixed !== opt.text) {
          opt.text = fixed;
          changed = true;
        }
      }
    }
  }
  return changed;
}

// Check if question mentions figure but has no image/diagram
function isMissingFigure(q: any): boolean {
  if (q.imageUrl || q.diagram || (q.figures && q.figures.length > 0)) {
    return false;
  }
  const t = (q.text || "").toLowerCase();
  const figureTriggers = [
    "hình vẽ",
    "đồ thị bên",
    "hình bên",
    "hình dưới",
    "cho đồ thị",
    "đường cong trong hình",
    "như hình",
    "trên hình vẽ",
  ];
  return figureTriggers.some((kw) => t.includes(kw));
}

async function run() {
  console.log("=== BẮT ĐẦU QUÁ TRÌNH TỰ SỬA LỖI KATEX & CÁCH LY CÂU HỎI HỎNG ===");

  // 1. Load Question Bank
  let qb: any[] = [];
  if (fs.existsSync(QB_PATH)) {
    qb = JSON.parse(fs.readFileSync(QB_PATH, "utf8"));
  }

  // 2. Scan and heal all exam files
  const examFiles = fs.readdirSync(EXAMS_DIR).filter((f) => f.endsWith(".json"));
  console.log(`Đang xử lý ${examFiles.length} file đề thi...`);

  const quarantinedMap = new Map<string, QuarantinedItem>();
  let totalHealedExams = 0;
  let totalHealedQuestions = 0;

  for (const file of examFiles) {
    const fullPath = path.join(EXAMS_DIR, file);
    const content = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    let examChanged = false;

    const sections = content.sections || (content.questions ? [{ questions: content.questions }] : []);

    for (const sec of sections) {
      if (!Array.isArray(sec.questions)) continue;
      for (const q of sec.questions) {
        // Heal LaTeX
        if (healQuestion(q)) {
          examChanged = true;
          totalHealedQuestions++;
        }

        // Check if question needs to be quarantined
        const missingFig = isMissingFigure(q);
        if (missingFig) {
          q.is_quarantined = true;
          q.quarantine_reason = "missing_figure";
          q.quarantine_notes = "Câu hỏi có lời dẫn nhắc đến hình vẽ nhưng chưa liên kết file ảnh/đồ thị";
          examChanged = true;

          const existing = quarantinedMap.get(q.id);
          if (existing) {
            if (!existing.examFiles.includes(file)) existing.examFiles.push(file);
          } else {
            quarantinedMap.set(q.id, {
              id: q.id,
              examFiles: [file],
              questionNumber: q.questionNumber,
              subject: q.subject || content.category || "Toán học",
              topic: q.topic || "",
              reason: "missing_figure",
              reasonText: "Thiếu hình vẽ / đồ thị minh họa",
              textSnippet: (q.text || "").replace(/\s+/g, " ").slice(0, 150),
              optionsCount: Array.isArray(q.options) ? q.options.length : 0,
              hasImageUrl: Boolean(q.imageUrl),
              quarantinedAt: new Date().toISOString(),
              status: "QUARANTINED",
            });
          }
        }
      }
    }

    if (examChanged) {
      fs.writeFileSync(fullPath, JSON.stringify(content, null, 2), "utf8");
      totalHealedExams++;
    }
  }

  // 3. Update Question Bank with healed LaTeX and quarantine flags
  let qbChanged = false;
  for (const q of qb) {
    if (healQuestion(q)) {
      qbChanged = true;
    }
    if (quarantinedMap.has(q.id)) {
      q.is_quarantined = true;
      q.quarantine_reason = "missing_figure";
      q.quarantine_notes = "Câu hỏi có lời dẫn nhắc đến hình vẽ nhưng chưa liên kết file ảnh/đồ thị";
      qbChanged = true;
    }
  }

  if (qbChanged) {
    fs.writeFileSync(QB_PATH, JSON.stringify(qb, null, 2), "utf8");
    console.log("Đã cập nhật question_bank.json.");
  }

  // 4. Save Quarantined Manifest
  const quarantinedList = Array.from(quarantinedMap.values());
  fs.writeFileSync(QUARANTINE_FILE, JSON.stringify(quarantinedList, null, 2), "utf8");

  console.log(`\n===== KẾT QUẢ XỬ LÝ =====`);
  console.log(`Số câu đã được tự động sửa lỗi KaTeX: ${totalHealedQuestions}`);
  console.log(`Số file đề thi đã được cập nhật: ${totalHealedExams}`);
  console.log(`Số câu hỏi đã được đưa vào danh sách CÁCH LY: ${quarantinedList.length}`);
  console.log(`Đã ghi danh mục cách ly vào: ${QUARANTINE_FILE}`);
}

run().catch((err) => {
  console.error("Lỗi thực thi:", err);
  process.exit(1);
});
