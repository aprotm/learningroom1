/**
 * HSA Exam Autopsy™ Diagnostic Service
 * Engine giải phẫu hành vi làm bài (Cognitive Behavioral Autopsy)
 * Nhận diện 4 nhóm tử huyệt thất bại: Bẫy Đề Thi, Nghẽn Nhịp Độ, Dao Động Đổi Đáp Án, Hổng Kiến Thức Nền.
 */

import { Question } from "@/types/exam";
import {
  QuestionTelemetry,
  AutopsyFinding,
  ExamAutopsyReport,
  FailureArchetype,
  MicroAntidoteQuestion,
} from "@/types/autopsy";
import {
  getSkillById,
  getPrerequisiteTree,
  inferSkillForQuestion,
  HSA_ALL_SKILLS,
} from "./skillTaxonomy";

// Chuẩn thời gian trung bình khuyến nghị theo phân môn (seconds)
export const BENCHMARK_TIME_PER_SUBJECT: Record<string, number> = {
  "toán học": 90,
  "toán": 90,
  "định lượng": 90,
  "văn học": 72,
  "van-hoc": 72,
  "ngữ văn": 72,
  "tiếng việt": 72,
  "định tính": 72,
  "vật lý": 72,
  "hóa học": 72,
  "sinh học": 72,
  "lịch sử": 60,
  "địa lý": 60,
  "tiếng anh": 60,
  default: 75,
};

export function getBenchmarkTime(subject?: string): number {
  if (!subject) return BENCHMARK_TIME_PER_SUBJECT.default;
  const s = subject.toLowerCase().trim();
  for (const key of Object.keys(BENCHMARK_TIME_PER_SUBJECT)) {
    if (s.includes(key)) return BENCHMARK_TIME_PER_SUBJECT[key];
  }
  return BENCHMARK_TIME_PER_SUBJECT.default;
}

export interface AnalyzeAutopsyParams {
  examId: string;
  attemptId?: string;
  allQuestions: Question[];
  answers: Record<string, string>;
  reviewKeys?: Record<string, { correctAnswerId: string; explanation?: string }>;
  telemetry?: Record<string, QuestionTelemetry>;
  totalTimeSeconds?: number;
}

export const autopsyService = {
  /**
   * Sinh báo cáo giải phẫu bài thi toàn diện (Exam Autopsy Report)
   */
  generateReport(params: AnalyzeAutopsyParams): ExamAutopsyReport {
    const {
      examId,
      attemptId = "current-attempt",
      allQuestions,
      answers,
      reviewKeys = {},
      telemetry = {},
      totalTimeSeconds = 0,
    } = params;

    const findings: AutopsyFinding[] = [];
    const trapDistribution: Record<string, number> = {};

    let totalSwitches = 0;
    let switchedCorrectToWrongCount = 0;
    let timeSinkCount = 0;
    let rushCount = 0;
    let timeWastedSeconds = 0;

    let totalLoggedTime = 0;
    let loggedQuestionCount = 0;

    allQuestions.forEach((q, idx) => {
      const qNum = idx + 1;
      const userAns = answers[q.id];
      const correctAns = reviewKeys[q.id]?.correctAnswerId || q.correctAnswerId || "";
      const explanation = reviewKeys[q.id]?.explanation || q.explanation || "";
      const qTelemetry = telemetry[q.id] || {
        questionId: q.id,
        timeSpentSeconds: 0,
        answerChanges: userAns ? [userAns] : [],
        revisitCount: 1,
      };

      const timeSpent = qTelemetry.timeSpentSeconds || 0;
      if (timeSpent > 0) {
        totalLoggedTime += timeSpent;
        loggedQuestionCount++;
      }

      // Check answer switches
      const changes = qTelemetry.answerChanges || [];
      if (changes.length > 1) {
        totalSwitches += changes.length - 1;
      }

      const isAnswered = Boolean(userAns && userAns.trim() !== "");
      const isCorrect = isAnswered && userAns === correctAns;

      // Phân tích chỉ số dao động (Hesitation): Đổi từ ĐÚNG sang SAI
      let isHesitationVictim = false;
      if (!isCorrect && changes.length >= 2) {
        if (changes[0] === correctAns && userAns !== correctAns) {
          switchedCorrectToWrongCount++;
          isHesitationVictim = true;
        }
      }

      const benchmark = getBenchmarkTime(q.subject);

      // Nếu câu này làm sai hoặc bỏ trống, tiến hành giải phẫu
      if (!isCorrect) {
        let archetype: FailureArchetype = "FOUNDATIONAL_GAP";
        let severity: "critical" | "warning" | "advisory" = "warning";
        let title = "Hổng kiến thức nền tảng";
        let diagnosis = "Chưa nắm vững phương pháp hoặc công thức cốt lõi của dạng bài này.";
        let trapExplanation = "";

        // 1. Kiểm tra BẪY ĐỀ THI (Trap Distractor)
        const trapKeywords = [
          "bẫy",
          "dễ nhầm",
          "quên điều kiện",
          "chú ý",
          "lưu ý",
          "ngoại lai",
          "không thuộc",
          "ngược dấu",
          "đơn vị",
        ];
        const hasTrapKeyword = trapKeywords.some((k) =>
          explanation.toLowerCase().includes(k)
        );
        const hasNegativePrompt = /không|ngoại trừ|sai/i.test(q.text);

        if (hasTrapKeyword || hasNegativePrompt) {
          archetype = "TRAP_DISTRACTOR";
          severity = "critical";
          if (hasNegativePrompt) {
            title = "Sập bẫy phủ định (Từ khóa 'KHÔNG' / 'NGOẠI TRỪ')";
            diagnosis =
              "Bạn đã vội vàng chọn đáp án đúng theo thói quen trong khi câu hỏi yêu cầu tìm phát biểu SAI hoặc KHÔNG ĐÚNG.";
          } else {
            title = "Sập bẫy phương án nhiễu ĐHQGHN";
            diagnosis =
              "Phương án bạn chọn là bẫy gài kinh điển (quên điều kiện xác định, đảo dấu hoặc sai lệch đơn vị quy đổi).";
          }
          trapExplanation =
            explanation.length > 160
              ? explanation.slice(0, 160) + "..."
              : explanation;
          trapDistribution["Bẫy đề thi"] =
            (trapDistribution["Bẫy đề thi"] || 0) + 1;
        }
        // 2. Kiểm tra DAO ĐỘNG TÂM LÝ (Doubt / Hesitation)
        else if (isHesitationVictim) {
          archetype = "DOUBT_HESITATION";
          severity = "critical";
          title = "Tự hủy trực giác đúng (Đổi Đúng → Sai)";
          diagnosis = `Ban đầu bạn đã chọn đáp án đúng (${correctAns}), nhưng sau đó dao động thiếu tự tin và tự sửa thành (${userAns}).`;
          trapDistribution["Dao động tâm lý"] =
            (trapDistribution["Dao động tâm lý"] || 0) + 1;
        }
        // 3. Kiểm tra NGHẼN NHỊP ĐỘ THỜI GIAN (Time Asymmetry)
        else if (timeSpent > benchmark * 2) {
          archetype = "TIME_ASYMMETRY";
          severity = "warning";
          timeSinkCount++;
          timeWastedSeconds += timeSpent - benchmark;
          title = `Nghẽn nhịp nghiêm trọng (${Math.round(timeSpent)}s / chuẩn ${benchmark}s)`;
          diagnosis = `Bạn đã sa lầy quá lâu (${Math.round(timeSpent)}s) vào câu hỏi này mà vẫn không ra kết quả, gây cạn kiệt quỹ thời gian cho các câu sau.`;
          trapDistribution["Nghẽn thời gian"] =
            (trapDistribution["Nghẽn thời gian"] || 0) + 1;
        } else if (timeSpent > 0 && timeSpent < 15 && idx >= allQuestions.length - 8) {
          archetype = "TIME_ASYMMETRY";
          severity = "advisory";
          rushCount++;
          title = "Đánh bừa do hết giờ (Panic Rush)";
          diagnosis = `Làm câu hỏi chỉ trong ${timeSpent}s ở cuối bài thi chứng tỏ bạn bị thiếu thời gian và buộc phải chọn đáp án may rủi.`;
          trapDistribution["Đánh bừa cuối giờ"] =
            (trapDistribution["Đánh bừa cuối giờ"] || 0) + 1;
        } else {
          // 4. HỔNG KIẾN THỨC NỀN THEO DAG
          const inferredSkill = inferSkillForQuestion({
            text: q.text,
            subject: q.subject,
          });
          const skillObj = inferredSkill ? getSkillById(inferredSkill) : null;
          if (skillObj && skillObj.prerequisites.length > 0) {
            const prereqTree = getPrerequisiteTree(skillObj.id);
            if (prereqTree.length > 0) {
              const rootPrereq = prereqTree[0];
              title = `Hổng kiến thức tiền đề: ${rootPrereq.topic}`;
              diagnosis = `Để làm chủ dạng "${skillObj.name}", bạn cần củng cố lại bài học gốc: "${rootPrereq.name}".`;
            }
          }
          trapDistribution["Kiến thức nền"] =
            (trapDistribution["Kiến thức nền"] || 0) + 1;
        }

        const skillId =
          inferSkillForQuestion({ text: q.text, subject: q.subject }) ||
          "QUANT_FUNC_MONOTONICITY";

        findings.push({
          questionId: q.id,
          questionNumber: qNum,
          subject: q.subject || "Toán học",
          text: q.text,
          archetype,
          severity,
          title,
          diagnosis,
          evidence: {
            timeSpent,
            benchmarkTime: benchmark,
            selectedAnswer: userAns || "Chưa chọn",
            correctAnswer: correctAns,
            trapExplanation,
            answerTrail: changes,
          },
          antidoteSkillId: skillId,
          antidoteAvailable: true,
        });
      }
    });

    const averageTimePerQuestion =
      loggedQuestionCount > 0
        ? Math.round(totalLoggedTime / loggedQuestionCount)
        : totalTimeSeconds > 0 && allQuestions.length > 0
        ? Math.round(totalTimeSeconds / allQuestions.length)
        : 0;

    return {
      examId,
      attemptId,
      totalQuestions: allQuestions.length,
      totalTimeSeconds,
      pacingSummary: {
        averageTimePerQuestion,
        timeSinkCount,
        rushCount,
        timeWastedSeconds,
      },
      hesitationSummary: {
        switchedCorrectToWrongCount,
        totalSwitches,
      },
      findings,
      trapDistribution,
    };
  },

  /**
   * Sinh bài luyện vắc-xin 3 câu tức thời (Micro-Antidote Drill) cho một tử huyệt cụ thể
   */
  generateAntidoteDrill(
    skillId: string,
    excludeQuestionId?: string
  ): MicroAntidoteQuestion[] {
    const skill = getSkillById(skillId);
    const skillName = skill?.name || "Kỹ năng chuyên đề";
    const commonTrap = skill?.commonTraps?.[0] || "Cẩn thận bẫy điều kiện xác định và dấu của kết quả.";

    // Fallback ngân hàng 3 câu vắc-xin sắc bén cho phản xạ chống bẫy
    const fallbackDrill: MicroAntidoteQuestion[] = [
      {
        id: `antidote-${skillId}-1`,
        text: `Cho hàm số $y = \\log_3(x^2 - 4x + 3)$. Tập xác định $D$ của hàm số là:`,
        options: [
          { id: "a", text: "$D = (-\\infty; 1) \\cup (3; +\\infty)$" },
          { id: "b", text: "$D = [1; 3]$" },
          { id: "c", text: "$D = (1; 3)$" },
          { id: "d", text: "$D = (-\\infty; 1] \\cup [3; +\\infty)$" },
        ],
        correctAnswerId: "a",
        explanation:
          "Điều kiện xác định của $\\log_a(u)$ là $u > 0$ (lớn hơn hẳn 0, không có dấu bằng). Vậy $x^2 - 4x + 3 > 0 \\Leftrightarrow x < 1$ hoặc $x > 3$.",
        trapWarning: "Bẫy kinh điển: Lấy cả dấu bằng tại 1 và 3 (chọn d thay vì a).",
        skillId,
      },
      {
        id: `antidote-${skillId}-2`,
        text: `Hàm số $y = \\dfrac{2x + 1}{x - 1}$ đồng biến trên khoảng nào dưới đây?`,
        options: [
          { id: "a", text: "$(-\\infty; 1)$ và $(1; +\\infty)$" },
          { id: "b", text: "$\\mathbb{R} \\setminus \\{1\\}$" },
          { id: "c", text: "$(-\\infty; 1) \\cup (1; +\\infty)$" },
          { id: "d", text: "Nghịch biến trên các khoảng xác định" },
        ],
        correctAnswerId: "d",
        explanation:
          "Ta có $y' = \\dfrac{2(-1) - 1(1)}{(x-1)^2} = \\dfrac{-3}{(x-1)^2} < 0, \\forall x \\neq 1$. Do đó hàm số luôn nghịch biến trên từng khoảng xác định, không hề đồng biến!",
        trapWarning: "Bẫy đọc sót đề: Đề hỏi đồng biến nhưng đạo hàm mang dấu âm! Hoặc bẫy dùng dấu hợp (\\cup).",
        skillId,
      },
      {
        id: `antidote-${skillId}-3`,
        text: `Phương trình $\\sqrt{x - 2} = x - 4$ có bao nhiêu nghiệm thực?`,
        options: [
          { id: "a", text: "1 nghiệm duy nhất" },
          { id: "b", text: "2 nghiệm phân biệt" },
          { id: "c", text: "Vô nghiệm" },
          { id: "d", text: "3 nghiệm" },
        ],
        correctAnswerId: "a",
        explanation:
          "Điều kiện: $x - 4 \\ge 0 \\Leftrightarrow x \\ge 4$. Bình phương hai vế: $x - 2 = (x-4)^2 = x^2 - 8x + 16 \\Leftrightarrow x^2 - 9x + 18 = 0 \\Rightarrow x = 6$ (nhận) hoặc $x = 3$ (loại do $3 < 4$). Vậy chỉ có 1 nghiệm duy nhất $x = 6$.",
        trapWarning: "Bẫy nghiệm ngoại lai: Quên điều kiện vế phải $x - 4 \\ge 0$ dẫn đến lấy cả 2 nghiệm $x = 3$ và $x = 6$.",
        skillId,
      },
    ];

    return fallbackDrill;
  },
};
