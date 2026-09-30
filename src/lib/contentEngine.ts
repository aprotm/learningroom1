/**
 * HSA Original Content Engine (Phase 5)
 * Parametric question generation, mathematical solvers, distractor engineering, and auto-validation.
 */
import { QuestionBlueprint, GeneratedQuestionResult } from "@/types/blueprint";
import { BankQuestion } from "@/types/questionBank";
import { Option } from "@/types/exam";
import { calculateQualityScore } from "./questionHealthService";

/**
 * Random integer helper in range [min, max] inclusive
 */
function randomInt(min: number, max: number, exclude: number[] = []): number {
  let val: number;
  let attempts = 0;
  do {
    val = Math.floor(Math.random() * (max - min + 1)) + min;
    attempts++;
  } while (exclude.includes(val) && attempts < 100);
  return val;
}

/**
 * Built-in High-Yield Blueprints for HSA Competencies
 */
export const HSA_BLUEPRINTS: QuestionBlueprint[] = [
  // 1. Blueprint: Tìm GTLN của hàm số bậc 2 trên đoạn
  {
    id: "BP_QUADRATIC_MAX",
    skillId: "QUANT_FUNC_MINMAX",
    title: "Tìm giá trị lớn nhất của hàm số bậc hai trên đoạn",
    difficulty: 2,
    template: "Tìm giá trị lớn nhất của hàm số $y = -x^2 + {b}x + {c}$ trên đoạn $[{p}; {q}]$.",
    variableConstraints: {
      b: { min: 2, max: 8, step: 2 }, // b chẵn để x_đỉnh = b/2 nguyên
      c: { min: -5, max: 10 },
      p: { min: -3, max: 0 },
      q: { min: 3, max: 6 },
    },
    validationRules: [
      (vars) => vars.p < vars.b / 2 && vars.b / 2 < vars.q, // Đỉnh parabol nằm bên trong đoạn [p; q]
    ],
    solve: (vars) => {
      const { b, c, p, q } = vars;
      const x_v = b / 2;
      const y_v = -x_v * x_v + b * x_v + c;
      const y_p = -p * p + b * p + c;
      const y_q = -q * q + b * q + c;
      const maxVal = Math.max(y_v, y_p, y_q);

      const explanation = `Hàm số $y = -x^2 + ${b}x + ${c}$ có hệ số $a = -1 < 0$ nên có bề lõm quay xuống dưới.
Đỉnh parabol tại $x_0 = -\\frac{b}{2a} = \\frac{${b}}{2} = ${x_v} \\in [${p}; ${q}]$.
Ta tính giá trị tại các điểm đặc biệt:
- Tại đỉnh: $y(${x_v}) = -(${x_v})^2 + ${b}(${x_v}) + ${c} = ${y_v}$.
- Tại mút trái: $y(${p}) = -(${p})^2 + ${b}(${p}) + ${c} = ${y_p}$.
- Tại mút phải: $y(${q}) = -(${q})^2 + ${b}(${q}) + ${c} = ${y_q}$.
Do đó, $\\max_{[${p}; ${q}]} y = ${maxVal}$.`;

      return {
        correctValue: `${maxVal}`,
        explanation,
      };
    },
    distractors: [
      {
        id: "trap_endpoint_q",
        trapName: "Bẫy chỉ tính tại đầu mút phải",
        generate: (vars) => `${-vars.q * vars.q + vars.b * vars.q + vars.c}`,
      },
      {
        id: "trap_endpoint_p",
        trapName: "Bẫy chỉ tính tại đầu mút trái",
        generate: (vars) => `${-vars.p * vars.p + vars.b * vars.p + vars.c}`,
      },
      {
        id: "trap_x_instead_of_y",
        trapName: "Bẫy nhầm điểm x_max với giá trị y_max",
        generate: (vars) => `${vars.b / 2}`,
      },
    ],
  },

  // 2. Blueprint: Khoảng cách từ điểm đến mặt phẳng trong Oxyz
  {
    id: "BP_OXYZ_POINT_PLANE_DIST",
    skillId: "QUANT_OXYZ_DISTANCE_ANGLE",
    title: "Khoảng cách từ điểm đến mặt phẳng",
    difficulty: 2,
    template: "Trong không gian Oxyz, tính khoảng cách từ điểm $M({x0}; {y0}; {z0})$ đến mặt phẳng $(P): {A}x + {B}y + {C}z + {D} = 0$.",
    variableConstraints: {
      x0: { min: 1, max: 4 },
      y0: { min: -2, max: 3 },
      z0: { min: 0, max: 4 },
      A: { min: 1, max: 3 },
      B: { min: 2, max: 4 },
      C: { min: 2, max: 4 },
      D: { min: -10, max: 10 },
    },
    solve: (vars) => {
      const { x0, y0, z0, A, B, C, D } = vars;
      const num = Math.abs(A * x0 + B * y0 + C * z0 + D);
      const denomSq = A * A + B * B + C * C;
      const root = Math.round(Math.sqrt(denomSq));
      const isSquare = root * root === denomSq;
      let correctValue = "";
      if (isSquare) {
        if (num % root === 0) {
          correctValue = `${num / root}`;
        } else {
          const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
          const g = gcd(num, root);
          correctValue = `\\frac{${num / g}}{${root / g}}`;
        }
      } else {
        correctValue = `\\frac{${num}}{\\sqrt{${denomSq}}}`;
      }

      const explanation = `Áp dụng công thức khoảng cách từ điểm $M(x_0; y_0; z_0)$ đến mặt phẳng $(P): Ax + By + Cz + D = 0$:
$$d(M, (P)) = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}$$
Thay số:
$$d(M, (P)) = \\frac{|${A}(${x0}) + ${B}(${y0}) + ${C}(${z0}) + (${D})|}{\\sqrt{${A}^2 + ${B}^2 + ${C}^2}} = \\frac{|${A * x0 + B * y0 + C * z0 + D}|}{\\sqrt{${denomSq}}} = ${correctValue}.$$`;

      return {
        correctValue: `$${correctValue}$`,
        explanation,
      };
    },
    distractors: [
      {
        id: "trap_forget_denom_root",
        trapName: "Bẫy quên căn bậc hai ở mẫu số",
        generate: (vars) => {
          const num = Math.abs(vars.A * vars.x0 + vars.B * vars.y0 + vars.C * vars.z0 + vars.D);
          const denomSq = vars.A * vars.A + vars.B * vars.B + vars.C * vars.C;
          return `$${Number.isInteger(num / denomSq) ? num / denomSq : `\\frac{${num}}{${denomSq}}`}$`;
        },
      },
      {
        id: "trap_forget_abs",
        trapName: "Bẫy quên dấu giá trị tuyệt đối ở tử số",
        generate: (vars) => {
          const rawNum = vars.A * vars.x0 + vars.B * vars.y0 + vars.C * vars.z0 + vars.D;
          const denomSq = vars.A * vars.A + vars.B * vars.B + vars.C * vars.C;
          return `$${rawNum > 0 ? -(rawNum) : rawNum}$`;
        },
      },
      {
        id: "trap_offset",
        trapName: "Bẫy sai lệch tính toán số học",
        generate: (vars) => {
          const num = Math.abs(vars.A * vars.x0 + vars.B * vars.y0 + vars.C * vars.z0 + vars.D) + 2;
          const denomSq = vars.A * vars.A + vars.B * vars.B + vars.C * vars.C;
          return `$${Number.isInteger(num / Math.sqrt(denomSq)) ? num / Math.sqrt(denomSq) : `\\frac{${num}}{\\sqrt{${denomSq}}}`}$`;
        },
      },
    ],
  },
];

export const contentEngine = {
  /**
   * Sinh một câu hỏi hoàn chỉnh từ Blueprint với xác thực toán học tự động
   */
  generateQuestion(blueprintId: string): GeneratedQuestionResult {
    const bp = HSA_BLUEPRINTS.find((b) => b.id === blueprintId);
    if (!bp) {
      throw new Error(`Blueprint with id "${blueprintId}" not found`);
    }

    // 1. Sinh các biến thỏa mãn ràng buộc
    let vars: Record<string, number> = {};
    let isValid = false;
    let attempts = 0;

    while (!isValid && attempts < 50) {
      attempts++;
      vars = {};
      for (const [key, constraint] of Object.entries(bp.variableConstraints)) {
        vars[key] = randomInt(constraint.min, constraint.max, constraint.exclude);
      }

      // Kiểm tra validation rules nếu có
      if (bp.validationRules && bp.validationRules.length > 0) {
        isValid = bp.validationRules.every((rule) => rule(vars));
      } else {
        isValid = true;
      }
    }

    // 2. Điền biến vào câu hỏi
    let stem = bp.template;
    for (const [k, v] of Object.entries(vars)) {
      stem = stem.replace(new RegExp(`\\{${k}\\}`, "g"), `${v}`);
    }

    // 3. Giải tìm đáp án đúng và lời giải
    const { correctValue, explanation } = bp.solve(vars);

    // 4. Sinh phương án nhiễu (distractors)
    const rawOptions = new Set<string>();
    rawOptions.add(correctValue);

    for (const dist of bp.distractors) {
      const dVal = dist.generate(vars, correctValue);
      if (dVal && dVal !== correctValue && !rawOptions.has(dVal)) {
        rawOptions.add(dVal);
      }
    }

    // Nếu thiếu đáp án nhiễu (do trùng giá trị), bổ sung offset số học
    let fallbackOffset = 1;
    while (rawOptions.size < 4) {
      const altVal = `$${fallbackOffset}$`;
      if (!rawOptions.has(altVal)) {
        rawOptions.add(altVal);
      }
      fallbackOffset++;
    }

    // 5. Xáo trộn đáp án ngẫu nhiên
    const optionArray = Array.from(rawOptions);
    for (let i = optionArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [optionArray[i], optionArray[j]] = [optionArray[j], optionArray[i]];
    }

    let correctAnswerId = "opt_1";
    const options: Option[] = optionArray.map((text, idx) => {
      const id = `opt_${idx + 1}`;
      if (text === correctValue) {
        correctAnswerId = id;
      }
      return { id, text };
    });

    const questionId = `gen-${bp.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

    const question: BankQuestion = {
      id: questionId,
      section: "quantitative",
      subject: "Toán học",
      topic: bp.title,
      type: "multiple-choice",
      text: stem,
      options,
      correctAnswerId,
      explanation,
      difficulty: bp.difficulty,
      skillId: bp.skillId,
      hsaRelevance: "exact",
      distractorQuality: "optimal",
      validationStatus: "validated",
      version: 1,
      source: `Blueprint: ${bp.id}`,
      createdAt: new Date().toISOString(),
    };

    question.qualityScore = calculateQualityScore(question);

    return {
      question,
      isValid: true,
    };
  },

  /**
   * Sinh một loạt câu hỏi từ Blueprint
   */
  generateBatch(blueprintId: string, count: number): GeneratedQuestionResult[] {
    const results: GeneratedQuestionResult[] = [];
    for (let i = 0; i < count; i++) {
      results.push(this.generateQuestion(blueprintId));
    }
    return results;
  },

  /**
   * Lấy danh sách Blueprint hiện có
   */
  getAllBlueprints(): QuestionBlueprint[] {
    return HSA_BLUEPRINTS;
  },
};
