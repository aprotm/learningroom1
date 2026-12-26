import {
  HsiAdaptQuestionOptions,
  HsiAnswerKeyMatch,
  HsiCriticalError,
  HsiDailyQuizFields,
  HsiDiagnosis,
  HsiDimensionName,
  HsiDimensionStatus,
  HsiDistractorItem,
  HsiFinalAnswer,
  HsiLearningNotes,
  HsiMarkdownSerializeOptions,
  HsiPedagogicalMode,
  HsiQuestionContext,
  HsiQuestionType,
  HsiSchemaValidationResult,
  HsiSolution,
  HsiSolutionStep,
  HsiSubject,
  HsiValidationDimensionResult,
  HsiValidationDimensions,
  HsiVerificationStatus,
} from "@/types/hsiSolution";
import { ValidationStatus } from "@/types/questionBank";

export const SCHEMA_VERSION = "1.0.0";

export const SUBJECT_ENUM: readonly HsiSubject[] = Object.freeze([
  "toan",
  "vat_ly",
  "hoa_hoc",
  "sinh_hoc",
  "lich_su",
  "dia_li",
  "ngu_van",
  "tieng_anh",
  "khoa_hoc",
]);

export const QUESTION_TYPE_ENUM: readonly HsiQuestionType[] = Object.freeze([
  "mcq",
  "short_answer",
]);

export const PEDAGOGICAL_MODE_ENUM: readonly HsiPedagogicalMode[] = Object.freeze([
  "concise",
  "step_by_step",
  "diagnostic_refusal",
]);

export const VERIFICATION_STATUS_ENUM: readonly HsiVerificationStatus[] = Object.freeze([
  "VERIFIED",
  "NEEDS_REVIEW",
  "FAILED",
  "UNVERIFIED",
]);

export const DIMENSION_STATUS_ENUM: readonly HsiDimensionStatus[] = Object.freeze([
  "PASSED",
  "FAILED",
  "NEEDS_REVIEW",
  "NOT_CHECKED",
]);

export const DIMENSION_NAMES: readonly HsiDimensionName[] = Object.freeze([
  "structural",
  "domain",
  "pedagogical",
  "exam_alignment",
]);

export const ANSWER_KEY_MATCH_ENUM: readonly HsiAnswerKeyMatch[] = Object.freeze([
  "MATCH",
  "MISMATCH",
  "NOT_CHECKED",
  "NO_VALID_OPTION",
]);

export const CRITICAL_ERROR_CODES: readonly string[] = Object.freeze([
  "WRONG_ANSWER",
  "INVALID_CORE_TRANSFORMATION",
  "DROPPED_DOMAIN_CONDITION",
  "HALLUCINATED_GIVENS",
  "CONCLUSION_CONTRADICTS_PROMPT",
  "FORCED_INVALID_MCQ_CHOICE",
]);

const TOP_LEVEL_REQUIRED = [
  "schema_version",
  "question_id",
  "subject",
  "question_type",
  "difficulty",
  "pedagogical_mode",
  "verification_status",
  "diagnosis",
  "method_summary",
  "solution_steps",
  "final_answer",
  "validation_dimensions",
  "critical_errors",
  "rendered_markdown",
] as const;

const TOP_LEVEL_ALLOWED = new Set<string>([
  ...TOP_LEVEL_REQUIRED,
  "learning_notes",
  "provenance",
]);

const EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const SECRET_VALUE_PATTERNS = [
  /\bAIza[0-9A-Za-z\-_]{10,}\b/,
  /\bsk-[0-9A-Za-z\-_]{10,}\b/,
  /\bBearer\s+[A-Za-z0-9\-_.=]{16,}\b/i,
];
const SECRET_KEY_NAME_REGEX =
  /^(?:api[_-]?key|secret(?:_?key)?|private[_-]?key|access[_-]?token|auth[_-]?token|refresh[_-]?token|password)$/i;

function isPlainObject(val: unknown): val is Record<string, any> {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

export function normalizeOptionLetter(rawId: unknown): string | null {
  if (rawId === null || rawId === undefined) return null;
  const s = String(rawId).trim();
  if (!s) return null;

  const direct = s.match(/^([A-D])$/i);
  if (direct) return direct[1].toUpperCase();

  const prefixed = s.match(/^opt[-_][a-z0-9]+[-_]([A-D])$/i) || s.match(/^opt[-_]\d+[-_]([A-D])$/i);
  if (prefixed) return prefixed[1].toUpperCase();

  const punctuated = s.match(/^([A-D])[.):]?$/i);
  if (punctuated) return punctuated[1].toUpperCase();

  const labeled = s.match(/^(?:option|pa|phuong[-_ ]?an)[-_ ]?([A-D])$/i);
  if (labeled) return labeled[1].toUpperCase();

  return null;
}

export function normalizeSubjectCode(question?: HsiQuestionContext | string | null): HsiSubject {
  if (!question) return "toan";
  const q: HsiQuestionContext =
    typeof question === "string" ? { subject: question } : question;
  if (typeof q !== "object" || q === null) return "toan";

  const rawSubject = String(q.subject || "").trim().toLowerCase();
  if ((SUBJECT_ENUM as readonly string[]).includes(rawSubject)) {
    return rawSubject as HsiSubject;
  }

  const meta = [q.subject, q.sectionId, q.category, q.section, q.topic, q.subcategory]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const qId = String(q.id || q.question_id || "").toLowerCase();
  const body = String(q.text || q.question || "").toLowerCase();

  if (
    /(?<![\p{L}\p{N}])(?:ti[eế]ng[\s_-]*anh|english|tieng[_-]?anh)(?![\p{L}\p{N}])/iu.test(meta) ||
    /(?:tieng[-_]?anh|\benglish\b)/i.test(qId) ||
    /mark\s+the\s+letter\s+a\s*,\s*b\s*,\s*c|read\s+the\s+following\s+passage|dialo(?:gu|ug)e\s+arrangement|indicate\s+the\s+sentence/i.test(body)
  ) {
    return "tieng_anh";
  }

  if (
    /(?<![\p{L}\p{N}])(?:ng[uữ][\s_-]*v[aă]n|v[aă]n[\s_-]*h[oọ]c|van[-_]?hoc|dinh[-_]?tinh|định\s*t[ií]nh|qualitative|tu[_-]?duy[_-]?dinh[_-]?tinh|tư\s*duy\s*định\s*tính|đọc\s*hiểu|tiếng\s*việt|biện\s*pháp\s*tu\s*từ|ngu_van)(?![\p{L}\p{N}])/iu.test(meta) ||
    /^(?:dinh[-_]?tinh|bdtk)/i.test(qId)
  ) {
    return "ngu_van";
  }

  if (
    /(?<![\p{L}\p{N}])(?:v[aậ]t[\s_-]*l[iíý]|vat[_-]?ly|physics)(?![\p{L}\p{N}])/iu.test(meta) ||
    /^vat[-_]?ly/i.test(qId)
  ) {
    return "vat_ly";
  }
  if (
    /(?<![\p{L}\p{N}])(?:h[oó]a[\s_-]*h[oọ]c|hoa[_-]?hoc|chemistry)(?![\p{L}\p{N}])/iu.test(meta) ||
    /^hoa[-_]?hoc/i.test(qId)
  ) {
    return "hoa_hoc";
  }
  if (
    /(?<![\p{L}\p{N}])(?:sinh[\s_-]*h[oọ]c|sinh[_-]?hoc|biology)(?![\p{L}\p{N}])/iu.test(meta) ||
    /^sinh[-_]?hoc/i.test(qId)
  ) {
    return "sinh_hoc";
  }
  if (
    /(?<![\p{L}\p{N}])(?:l[iị]ch[\s_-]*s[uử]|lich[_-]?su|history)(?![\p{L}\p{N}])/iu.test(meta) ||
    /^lich[-_]?su/i.test(qId)
  ) {
    return "lich_su";
  }
  if (
    /(?<![\p{L}\p{N}])(?:đ[iị]a[\s_-]*l[iíý]|dia[_-]?li|geography)(?![\p{L}\p{N}])/iu.test(meta) ||
    /^dia[-_]?li/i.test(qId)
  ) {
    return "dia_li";
  }
  if (
    /(?<![\p{L}\p{N}])(?:khoa[\s_-]*h[oọ]c|khoa[_-]?hoc|science)(?![\p{L}\p{N}])/iu.test(meta) ||
    /^(?:khoa[-_]?hoc|sci[-_])/i.test(qId)
  ) {
    return "khoa_hoc";
  }
  if (
    /(?<![\p{L}\p{N}])(?:to[aá]n|to[aá]n[\s_-]*h[oọ]c|toan|dinh[-_]?luong|định\s*lượng|quantitative|math)(?![\p{L}\p{N}])/iu.test(meta) ||
    /^(?:toan|dinh[-_]?luong|dl[-_]|bempk)/i.test(qId)
  ) {
    return "toan";
  }

  return "toan";
}

export function normalizeQuestionType(
  question?: HsiQuestionContext | string | null
): HsiQuestionType {
  if (!question) return "mcq";
  const rawType =
    typeof question === "string"
      ? question
      : question.question_type || question.type || "";
  const t = String(rawType).trim().toLowerCase();

  if (
    t === "short_answer" ||
    t === "fill-in" ||
    t === "fill-in-the-blank" ||
    t === "fill_in" ||
    t === "numeric" ||
    t === "điền số" ||
    t === "điền đáp án" ||
    t === "tự luận" ||
    t === "tu_luan"
  ) {
    return "short_answer";
  }

  if (
    t === "mcq" ||
    t === "multiple-choice" ||
    t === "multiple_choice" ||
    t === "trắc nghiệm" ||
    t === "trac_nghiem"
  ) {
    return "mcq";
  }

  if (typeof question === "object" && Array.isArray(question.options)) {
    return question.options.length > 0 ? "mcq" : "short_answer";
  }

  return "mcq";
}

export function createDefaultValidationDimensions(
  status: HsiDimensionStatus = "NOT_CHECKED"
): HsiValidationDimensions {
  const safeStatus: HsiDimensionStatus = (
    DIMENSION_STATUS_ENUM as readonly string[]
  ).includes(status)
    ? status
    : "NOT_CHECKED";
  const makeDim = (): HsiValidationDimensionResult => ({
    status: safeStatus,
    blocking_errors: [],
    warnings: [],
    checks_run: [],
  });
  return {
    structural: makeDim(),
    domain: makeDim(),
    pedagogical: makeDim(),
    exam_alignment: makeDim(),
  };
}

function countUnescapedDollars(text: unknown): number {
  if (typeof text !== "string") return 0;
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "$" && (i === 0 || text[i - 1] !== "\\")) {
      count++;
    }
  }
  return count;
}

function scanProvenanceForSecrets(
  obj: unknown,
  pathPrefix: string,
  errors: string[]
): void {
  if (obj === null || obj === undefined) return;
  if (typeof obj === "string") {
    for (const pat of SECRET_VALUE_PATTERNS) {
      if (pat.test(obj)) {
        errors.push(`provenance${pathPrefix} contains potential API key or secret token`);
        break;
      }
    }
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) =>
      scanProvenanceForSecrets(item, `${pathPrefix}[${idx}]`, errors)
    );
    return;
  }
  if (isPlainObject(obj)) {
    for (const [k, v] of Object.entries(obj)) {
      if (
        SECRET_KEY_NAME_REGEX.test(k) &&
        typeof v === "string" &&
        v.trim().length > 0
      ) {
        errors.push(`provenance.${k} must not contain raw secret/API key field`);
      }
      scanProvenanceForSecrets(v, `${pathPrefix}.${k}`, errors);
    }
  }
}

export function validateHsiSolutionSchema(obj: unknown): HsiSchemaValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isPlainObject(obj)) {
    return {
      valid: false,
      errors: ["Root payload must be a non-null JSON object"],
      warnings,
    };
  }

  for (const key of TOP_LEVEL_REQUIRED) {
    if (!Object.prototype.hasOwnProperty.call(obj, key) || obj[key] === undefined) {
      errors.push(`Missing required top-level field: ${key}`);
    }
  }
  for (const key of Object.keys(obj)) {
    if (!TOP_LEVEL_ALLOWED.has(key)) {
      errors.push(`Unexpected top-level field: ${key}`);
    }
  }

  if (obj.schema_version !== SCHEMA_VERSION) {
    errors.push(`schema_version must equal "${SCHEMA_VERSION}"`);
  }
  if (!isNonEmptyString(obj.question_id)) {
    errors.push("question_id must be a non-empty string");
  }
  if (!(SUBJECT_ENUM as readonly string[]).includes(obj.subject)) {
    errors.push(`subject must be one of [${SUBJECT_ENUM.join(", ")}]`);
  }
  if (!(QUESTION_TYPE_ENUM as readonly string[]).includes(obj.question_type)) {
    errors.push(`question_type must be one of [${QUESTION_TYPE_ENUM.join(", ")}]`);
  }
  if (!Number.isInteger(obj.difficulty) || obj.difficulty < 1 || obj.difficulty > 5) {
    errors.push("difficulty must be an integer between 1 and 5");
  }
  if (!(PEDAGOGICAL_MODE_ENUM as readonly string[]).includes(obj.pedagogical_mode)) {
    errors.push(`pedagogical_mode must be one of [${PEDAGOGICAL_MODE_ENUM.join(", ")}]`);
  }
  if (!(VERIFICATION_STATUS_ENUM as readonly string[]).includes(obj.verification_status)) {
    errors.push(`verification_status must be one of [${VERIFICATION_STATUS_ENUM.join(", ")}]`);
  }
  if (obj.method_summary !== null && typeof obj.method_summary !== "string") {
    errors.push("method_summary must be a string or null");
  }
  if (!isNonEmptyString(obj.rendered_markdown)) {
    errors.push("rendered_markdown must be a non-empty string");
  }

  const diagAllowed = new Set([
    "is_solvable",
    "prompt_defect_detected",
    "defect_type",
    "summary",
    "answer_key_match",
    "original_key",
    "inferred_key",
  ]);
  if (!isPlainObject(obj.diagnosis)) {
    errors.push("diagnosis must be an object");
  } else {
    for (const k of Object.keys(obj.diagnosis)) {
      if (!diagAllowed.has(k)) errors.push(`Unexpected diagnosis field: ${k}`);
    }
    if (typeof obj.diagnosis.is_solvable !== "boolean") {
      errors.push("diagnosis.is_solvable must be a boolean");
    }
    if (typeof obj.diagnosis.prompt_defect_detected !== "boolean") {
      errors.push("diagnosis.prompt_defect_detected must be a boolean");
    }
    if (!isNonEmptyString(obj.diagnosis.summary)) {
      errors.push("diagnosis.summary must be a non-empty string");
    }
    if (
      obj.diagnosis.defect_type !== undefined &&
      obj.diagnosis.defect_type !== null &&
      typeof obj.diagnosis.defect_type !== "string"
    ) {
      errors.push("diagnosis.defect_type must be a string or null");
    }
    if (
      obj.diagnosis.answer_key_match !== undefined &&
      !(ANSWER_KEY_MATCH_ENUM as readonly string[]).includes(obj.diagnosis.answer_key_match)
    ) {
      errors.push(
        `diagnosis.answer_key_match must be one of [${ANSWER_KEY_MATCH_ENUM.join(", ")}]`
      );
    }
    for (const keyField of ["original_key", "inferred_key"] as const) {
      if (
        obj.diagnosis[keyField] !== undefined &&
        obj.diagnosis[keyField] !== null &&
        typeof obj.diagnosis[keyField] !== "string"
      ) {
        errors.push(`diagnosis.${keyField} must be a string or null`);
      }
    }
  }

  const stepAllowed = new Set([
    "step_number",
    "title",
    "explanation",
    "formula_latex",
    "evidence_quote",
  ]);
  if (!Array.isArray(obj.solution_steps)) {
    errors.push("solution_steps must be an array");
  } else {
    if (
      (obj.pedagogical_mode === "concise" || obj.pedagogical_mode === "step_by_step") &&
      obj.solution_steps.length < 1
    ) {
      errors.push(
        `solution_steps must contain at least 1 step in ${obj.pedagogical_mode} mode`
      );
    }
    obj.solution_steps.forEach((step: unknown, idx: number) => {
      if (!isPlainObject(step)) {
        errors.push(`solution_steps[${idx}] must be an object`);
        return;
      }
      for (const k of Object.keys(step)) {
        if (!stepAllowed.has(k))
          errors.push(`Unexpected field in solution_steps[${idx}]: ${k}`);
      }
      if (!Number.isInteger(step.step_number) || step.step_number < 1) {
        errors.push(`solution_steps[${idx}].step_number must be an integer >= 1`);
      } else if (step.step_number !== idx + 1) {
        errors.push(
          `solution_steps[${idx}].step_number must be sequential (expected ${idx + 1}, got ${step.step_number})`
        );
      }
      if (!isNonEmptyString(step.explanation)) {
        errors.push(`solution_steps[${idx}].explanation must be a non-empty string`);
      }
      for (const optStr of ["title", "formula_latex", "evidence_quote"] as const) {
        if (
          step[optStr] !== undefined &&
          step[optStr] !== null &&
          typeof step[optStr] !== "string"
        ) {
          errors.push(`solution_steps[${idx}].${optStr} must be a string or null`);
        }
      }
    });
  }

  const faAllowed = new Set([
    "value",
    "display_text",
    "is_deterministic",
    "refused_forced_choice",
  ]);
  if (!isPlainObject(obj.final_answer)) {
    errors.push("final_answer must be an object");
  } else {
    for (const k of Object.keys(obj.final_answer)) {
      if (!faAllowed.has(k)) errors.push(`Unexpected final_answer field: ${k}`);
    }
    if (obj.final_answer.value !== null && typeof obj.final_answer.value !== "string") {
      errors.push("final_answer.value must be a string or null");
    }
    if (!isNonEmptyString(obj.final_answer.display_text)) {
      errors.push("final_answer.display_text must be a non-empty string");
    }
    if (typeof obj.final_answer.is_deterministic !== "boolean") {
      errors.push("final_answer.is_deterministic must be a boolean");
    }
    if (typeof obj.final_answer.refused_forced_choice !== "boolean") {
      errors.push("final_answer.refused_forced_choice must be a boolean");
    }
  }

  if (obj.learning_notes !== undefined && obj.learning_notes !== null) {
    const lnAllowed = new Set([
      "trap_warnings",
      "quick_tips",
      "casio_note",
      "distractor_analysis",
    ]);
    if (!isPlainObject(obj.learning_notes)) {
      errors.push("learning_notes must be an object or null");
    } else {
      for (const k of Object.keys(obj.learning_notes)) {
        if (!lnAllowed.has(k)) errors.push(`Unexpected learning_notes field: ${k}`);
      }
      for (const arrField of ["trap_warnings", "quick_tips"] as const) {
        if (obj.learning_notes[arrField] !== undefined) {
          if (
            !Array.isArray(obj.learning_notes[arrField]) ||
            obj.learning_notes[arrField].some((s: unknown) => !isNonEmptyString(s))
          ) {
            errors.push(`learning_notes.${arrField} must be an array of non-empty strings`);
          }
        }
      }
      if (
        obj.learning_notes.casio_note !== undefined &&
        obj.learning_notes.casio_note !== null &&
        typeof obj.learning_notes.casio_note !== "string"
      ) {
        errors.push("learning_notes.casio_note must be a string or null");
      }
      if (obj.learning_notes.distractor_analysis !== undefined) {
        if (!Array.isArray(obj.learning_notes.distractor_analysis)) {
          errors.push("learning_notes.distractor_analysis must be an array");
        } else {
          obj.learning_notes.distractor_analysis.forEach((d: unknown, idx: number) => {
            if (!isPlainObject(d)) {
              errors.push(`learning_notes.distractor_analysis[${idx}] must be an object`);
              return;
            }
            for (const dk of Object.keys(d)) {
              if (dk !== "option_id" && dk !== "reason_wrong") {
                errors.push(
                  `Unexpected field in learning_notes.distractor_analysis[${idx}]: ${dk}`
                );
              }
            }
            if (!isNonEmptyString(d.option_id) || !isNonEmptyString(d.reason_wrong)) {
              errors.push(
                `learning_notes.distractor_analysis[${idx}] requires non-empty option_id and reason_wrong`
              );
            }
          });
        }
      }
    }
  }

  const dimFields = new Set(["status", "blocking_errors", "warnings", "checks_run"]);
  let hasNotCheckedDim = false;
  let hasFailedDim = false;
  if (!isPlainObject(obj.validation_dimensions)) {
    errors.push("validation_dimensions must be an object");
  } else {
    for (const k of Object.keys(obj.validation_dimensions)) {
      if (!(DIMENSION_NAMES as readonly string[]).includes(k)) {
        errors.push(`Unexpected validation_dimensions key: ${k}`);
      }
    }
    for (const dimName of DIMENSION_NAMES) {
      const dim = obj.validation_dimensions[dimName];
      if (!isPlainObject(dim)) {
        errors.push(`validation_dimensions.${dimName} must be an object`);
        continue;
      }
      for (const dk of Object.keys(dim)) {
        if (!dimFields.has(dk))
          errors.push(`Unexpected field in validation_dimensions.${dimName}: ${dk}`);
      }
      if (!(DIMENSION_STATUS_ENUM as readonly string[]).includes(dim.status)) {
        errors.push(
          `validation_dimensions.${dimName}.status must be one of [${DIMENSION_STATUS_ENUM.join(", ")}]`
        );
      } else {
        if (dim.status === "NOT_CHECKED") hasNotCheckedDim = true;
        if (dim.status === "FAILED") hasFailedDim = true;
      }
      for (const arrK of ["blocking_errors", "warnings", "checks_run"] as const) {
        if (
          !Array.isArray(dim[arrK]) ||
          dim[arrK].some((x: unknown) => typeof x !== "string")
        ) {
          errors.push(`validation_dimensions.${dimName}.${arrK} must be an array of strings`);
        }
      }
    }
  }

  if (!Array.isArray(obj.critical_errors)) {
    errors.push("critical_errors must be an array");
  } else {
    obj.critical_errors.forEach((ce: unknown, idx: number) => {
      if (!isPlainObject(ce)) {
        errors.push(`critical_errors[${idx}] must be an object`);
        return;
      }
      for (const k of Object.keys(ce)) {
        if (k !== "code" && k !== "dimension" && k !== "message") {
          errors.push(`Unexpected field in critical_errors[${idx}]: ${k}`);
        }
      }
      if (typeof ce.code !== "string" || !/^[A-Z][A-Z0-9_]+$/.test(ce.code)) {
        errors.push(`critical_errors[${idx}].code must match ^[A-Z][A-Z0-9_]+$`);
      }
      if (!(DIMENSION_NAMES as readonly string[]).includes(ce.dimension)) {
        errors.push(
          `critical_errors[${idx}].dimension must be one of [${DIMENSION_NAMES.join(", ")}]`
        );
      }
      if (!isNonEmptyString(ce.message)) {
        errors.push(`critical_errors[${idx}].message must be a non-empty string`);
      }
    });
  }

  if (obj.provenance !== undefined && obj.provenance !== null) {
    if (!isPlainObject(obj.provenance)) {
      errors.push("provenance must be an object or null");
    } else {
      scanProvenanceForSecrets(obj.provenance, "", errors);
    }
  }

  const hasCriticalErrors =
    Array.isArray(obj.critical_errors) && obj.critical_errors.length > 0;
  if (
    hasCriticalErrors &&
    (obj.verification_status === "VERIFIED" || obj.verification_status === "UNVERIFIED")
  ) {
    errors.push(
      `critical_errors non-empty blocks verification_status="${obj.verification_status}" (must be FAILED or NEEDS_REVIEW)`
    );
  }

  if (hasNotCheckedDim && obj.verification_status === "VERIFIED") {
    errors.push(
      "verification_status cannot be VERIFIED while any validation_dimension is NOT_CHECKED"
    );
  }

  if (
    hasFailedDim &&
    (obj.verification_status === "VERIFIED" || obj.verification_status === "UNVERIFIED")
  ) {
    errors.push(
      `FAILED validation_dimension blocks verification_status="${obj.verification_status}" (must be FAILED or NEEDS_REVIEW)`
    );
  }

  if (isPlainObject(obj.final_answer)) {
    const fa = obj.final_answer;
    if (fa.refused_forced_choice === true) {
      if (obj.pedagogical_mode !== "diagnostic_refusal") {
        errors.push('refused_forced_choice=true requires pedagogical_mode="diagnostic_refusal"');
      }
      if (fa.value !== null) {
        errors.push("refused_forced_choice=true requires final_answer.value=null");
      }
      if (fa.is_deterministic !== false) {
        errors.push("refused_forced_choice=true requires final_answer.is_deterministic=false");
      }
      if (obj.verification_status === "VERIFIED") {
        errors.push('refused_forced_choice=true cannot have verification_status="VERIFIED"');
      }
      if (
        isPlainObject(obj.diagnosis) &&
        obj.diagnosis.is_solvable !== false &&
        obj.diagnosis.prompt_defect_detected !== true
      ) {
        errors.push(
          "refused_forced_choice=true requires diagnosis.is_solvable=false or diagnosis.prompt_defect_detected=true"
        );
      }
    }

    if (obj.pedagogical_mode === "diagnostic_refusal") {
      if (fa.refused_forced_choice !== true) {
        errors.push(
          'pedagogical_mode="diagnostic_refusal" requires final_answer.refused_forced_choice=true'
        );
      }
      if (fa.value !== null) {
        errors.push('pedagogical_mode="diagnostic_refusal" requires final_answer.value=null');
      }
      if (fa.is_deterministic !== false) {
        errors.push(
          'pedagogical_mode="diagnostic_refusal" requires final_answer.is_deterministic=false'
        );
      }
      if (obj.verification_status === "VERIFIED") {
        errors.push('pedagogical_mode="diagnostic_refusal" cannot have verification_status="VERIFIED"');
      }
    }

    if (fa.is_deterministic === true) {
      if (fa.refused_forced_choice !== false) {
        errors.push("is_deterministic=true requires refused_forced_choice=false");
      }
      if (!isNonEmptyString(fa.value)) {
        errors.push("is_deterministic=true requires non-empty string final_answer.value");
      } else if (obj.question_type === "mcq" && !normalizeOptionLetter(fa.value)) {
        errors.push(
          `mcq deterministic final_answer.value must resolve to A-D (got "${fa.value}")`
        );
      }
    }
  }

  if (
    isPlainObject(obj.diagnosis) &&
    (obj.diagnosis.answer_key_match === "MISMATCH" || obj.diagnosis.answer_key_match === false) &&
    obj.verification_status === "VERIFIED"
  ) {
    errors.push('diagnosis.answer_key_match="MISMATCH" cannot have verification_status="VERIFIED"');
  }

  if (typeof obj.rendered_markdown === "string") {
    if (EMOJI_REGEX.test(obj.rendered_markdown)) {
      warnings.push("rendered_markdown contains prohibited emoji/decorative icons");
    }
    if (countUnescapedDollars(obj.rendered_markdown) % 2 !== 0) {
      warnings.push("rendered_markdown has unbalanced unescaped $ delimiters");
    }
    if (/(?:\\r\\right|\r\\?right|(?<!\\r)(?<!r)ight(?=[)\]}|.]))/i.test(obj.rendered_markdown)) {
      warnings.push("rendered_markdown contains malformed TeX escape (ight) or \\r\\right)");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function upgradeDisplayLatex(rawLatex?: string | null): string {
  if (!rawLatex || typeof rawLatex !== "string") return "";
  let latex = rawLatex.trim();
  latex = latex.replace(/^\$\$\s*/, "").replace(/\s*\$\$$/, "").trim();
  latex = latex.replace(/(?<!\\)\$/g, "");
  latex = latex.replace(/(?:\\r|\r)\\?right/g, "\\right");
  latex = latex.replace(/(?<!r)ight([)\]}|.])/g, "\\right$1");
  latex = latex.replace(/\\frac(?=[{\s])/g, "\\dfrac");
  latex = latex.replace(/\\vec\{([A-Za-z][A-Za-z0-9']*)\}/g, "\\overrightarrow{$1}");
  latex = latex.replace(/\\hat\{([A-Za-z]{2,})\}/g, "\\widehat{$1}");
  latex = latex.replace(/(\d+),(\d+)/g, "$1{,}$2");
  if (latex.includes("\\\\") && !latex.includes("\\begin{")) {
    latex = `\\begin{aligned}\n${latex}\n\\end{aligned}`;
  }
  return latex;
}

export function normalizeInlineLatexText(text?: string | null): string {
  if (!text || typeof text !== "string") return "";
  let out = text;
  out = out.replace(/(?:\\r|\r)\\?right/g, "\\right");
  out = out.replace(/(?<!r)ight([)\]}|.])/g, "\\right$1");
  out = out.replace(/\\vec\{([A-Za-z][A-Za-z0-9']*)\}/g, "\\overrightarrow{$1}");
  out = out.replace(/\\hat\{([A-Za-z]{2,})\}/g, "\\widehat{$1}");
  out = out.replace(/(\$\$[\s\S]*?\$\$|\$(?:\\\$|[^$\n])+?\$)/g, (m) => {
    return m.replace(/(\d+),(\d+)/g, "$1{,}$2");
  });
  return out;
}

export function normalizeDistractorAnalysis(
  rawDistractors: unknown
): HsiDistractorItem[] {
  if (!rawDistractors) return [];
  if (Array.isArray(rawDistractors)) {
    return rawDistractors
      .filter(
        (d): d is HsiDistractorItem =>
          isPlainObject(d) &&
          isNonEmptyString(d.option_id) &&
          isNonEmptyString(d.reason_wrong)
      )
      .map((d) => ({
        option_id: d.option_id.trim(),
        reason_wrong: d.reason_wrong.trim(),
      }));
  }
  if (isPlainObject(rawDistractors)) {
    const items: HsiDistractorItem[] = [];
    for (const [k, v] of Object.entries(rawDistractors)) {
      if (isNonEmptyString(k) && isNonEmptyString(v)) {
        items.push({
          option_id: k.trim(),
          reason_wrong: v.trim(),
        });
      }
    }
    return items;
  }
  return [];
}

function renderLearningNotesLines(
  notes: HsiLearningNotes | null | undefined,
  subject: HsiSubject | string
): string[] {
  if (!isPlainObject(notes)) return [];
  const lines: string[] = [];
  if (Array.isArray(notes.trap_warnings)) {
    const traps = notes.trap_warnings
      .map((s) => normalizeInlineLatexText(String(s).trim()))
      .filter(Boolean);
    if (traps.length > 0) {
      lines.push(`Lưu ý bẫy: ${traps.join(" ")}`);
    }
  }
  if (Array.isArray(notes.quick_tips)) {
    const tips = notes.quick_tips
      .map((s) => normalizeInlineLatexText(String(s).trim()))
      .filter(Boolean);
    if (tips.length > 0) {
      lines.push(`Ghi chú nhanh: ${tips.join(" ")}`);
    }
  }
  const allowsCasio = ["toan", "vat_ly", "hoa_hoc", "sinh_hoc", "khoa_hoc"].includes(
    subject
  );
  if (allowsCasio && isNonEmptyString(notes.casio_note)) {
    lines.push(`Casio: ${normalizeInlineLatexText(notes.casio_note.trim())}`);
  }
  const distractorList = normalizeDistractorAnalysis(notes.distractor_analysis);
  if (distractorList.length > 0) {
    const distractors = distractorList.map(
      (d) =>
        `- Phương án ${d.option_id}: ${normalizeInlineLatexText(d.reason_wrong)}`
    );
    lines.push(`Loại trừ phương án nhiễu:\n${distractors.join("\n")}`);
  }
  return lines;
}

export function formatStepFormulaBlock(formulaLatex?: string | null): string {
  const upgraded = upgradeDisplayLatex(formulaLatex);
  if (!upgraded) return "";
  if (upgraded.includes("\n")) {
    return `$$\n${upgraded}\n$$`;
  }
  return `$$${upgraded}$$`;
}

export function hsiSolutionToMarkdown(
  sol: HsiSolution,
  options: HsiMarkdownSerializeOptions = {}
): string {
  if (!isPlainObject(sol)) {
    throw new TypeError("hsiSolutionToMarkdown expects an HsiSolution object");
  }
  const opts: Required<HsiMarkdownSerializeOptions> = {
    includeOptionalNotes: true,
    dailyQuizCompatible: false,
    includeStepTitles: true,
    ...options,
  };

  const blocks: string[] = [];
  const isRefusal =
    sol.pedagogical_mode === "diagnostic_refusal" ||
    (isPlainObject(sol.final_answer) && sol.final_answer.refused_forced_choice === true);
  const steps = Array.isArray(sol.solution_steps) ? sol.solution_steps : [];

  if (isRefusal) {
    if (isPlainObject(sol.diagnosis) && isNonEmptyString(sol.diagnosis.summary)) {
      blocks.push(
        `**Chẩn đoán đề bài:** ${normalizeInlineLatexText(sol.diagnosis.summary.trim())}`
      );
    }
    if (isNonEmptyString(sol.method_summary)) {
      blocks.push(
        `**Hướng kiểm tra:** ${normalizeInlineLatexText(sol.method_summary.trim())}`
      );
    }
    for (const step of steps) {
      if (!isPlainObject(step) || !isNonEmptyString(step.explanation)) continue;
      const titlePart =
        opts.includeStepTitles && isNonEmptyString(step.title)
          ? `: ${step.title.trim()}`
          : "";
      const stepHeader = `- Bước ${step.step_number || 1}${titlePart}: ${normalizeInlineLatexText(
        step.explanation.trim()
      )}`;
      blocks.push(stepHeader);
      if (isNonEmptyString(step.evidence_quote)) {
        blocks.push(`Trích dẫn: "${step.evidence_quote.trim()}"`);
      }
      if (isNonEmptyString(step.formula_latex)) {
        blocks.push(formatStepFormulaBlock(step.formula_latex));
      }
    }
    if (opts.includeOptionalNotes && sol.learning_notes) {
      blocks.push(...renderLearningNotesLines(sol.learning_notes, sol.subject));
    }
    const refusalMsg =
      isPlainObject(sol.final_answer) && isNonEmptyString(sol.final_answer.display_text)
        ? sol.final_answer.display_text.trim()
        : "Không thể chọn đáp án hợp lệ do đề bài hoặc các phương án có mâu thuẫn.";
    blocks.push(`**Chẩn đoán:** ${normalizeInlineLatexText(refusalMsg)}`);
    return blocks.join("\n\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  if (sol.pedagogical_mode === "step_by_step") {
    if (isNonEmptyString(sol.method_summary)) {
      blocks.push(
        `**Phương pháp:**\n${normalizeInlineLatexText(sol.method_summary.trim())}`
      );
    }
    const stepBlocks: string[] = [];
    for (const step of steps) {
      if (!isPlainObject(step) || !isNonEmptyString(step.explanation)) continue;
      const titlePart =
        opts.includeStepTitles && isNonEmptyString(step.title)
          ? `: ${step.title.trim()}`
          : "";
      stepBlocks.push(
        `- Bước ${step.step_number || 1}${titlePart}: ${normalizeInlineLatexText(
          step.explanation.trim()
        )}`
      );
      if (isNonEmptyString(step.evidence_quote)) {
        stepBlocks.push(`Trích dẫn: "${step.evidence_quote.trim()}"`);
      }
      if (isNonEmptyString(step.formula_latex)) {
        stepBlocks.push(formatStepFormulaBlock(step.formula_latex));
      }
    }
    if (stepBlocks.length > 0) {
      blocks.push(`**Lời giải chi tiết:**\n${stepBlocks.join("\n\n")}`);
    }
  } else {
    if (opts.dailyQuizCompatible && isNonEmptyString(sol.method_summary)) {
      blocks.push(
        `**Phương pháp:**\n${normalizeInlineLatexText(sol.method_summary.trim())}`
      );
    } else if (isNonEmptyString(sol.method_summary)) {
      blocks.push(normalizeInlineLatexText(sol.method_summary.trim()));
    }
    for (const step of steps) {
      if (!isPlainObject(step) || !isNonEmptyString(step.explanation)) continue;
      blocks.push(normalizeInlineLatexText(step.explanation.trim()));
      if (isNonEmptyString(step.evidence_quote)) {
        blocks.push(`Trích dẫn: "${step.evidence_quote.trim()}"`);
      }
      if (isNonEmptyString(step.formula_latex)) {
        blocks.push(formatStepFormulaBlock(step.formula_latex));
      }
    }
  }

  if (opts.includeOptionalNotes && sol.learning_notes) {
    blocks.push(...renderLearningNotesLines(sol.learning_notes, sol.subject));
  }

  if (
    isPlainObject(sol.final_answer) &&
    sol.final_answer.is_deterministic &&
    isNonEmptyString(sol.final_answer.value)
  ) {
    blocks.push(`**Đáp án:** ${sol.final_answer.value.trim()}`);
  } else if (
    isPlainObject(sol.final_answer) &&
    isNonEmptyString(sol.final_answer.display_text)
  ) {
    blocks.push(`**Chẩn đoán:** ${normalizeInlineLatexText(sol.final_answer.display_text.trim())}`);
  }

  return blocks.join("\n\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function hsiSolutionToDailyQuizFields(
  sol?: HsiSolution | null
): HsiDailyQuizFields {
  if (!isPlainObject(sol)) {
    return { methodHint: "", reason: "", steps: [], trapWarning: "" };
  }
  const methodHint = isNonEmptyString(sol.method_summary)
    ? normalizeInlineLatexText(sol.method_summary.trim())
    : "";
  const steps: string[] = [];
  if (Array.isArray(sol.solution_steps)) {
    for (const s of sol.solution_steps) {
      if (!isPlainObject(s) || !isNonEmptyString(s.explanation)) continue;
      const prefix = isNonEmptyString(s.title) ? `${s.title.trim()}: ` : "";
      let line = `${prefix}${normalizeInlineLatexText(s.explanation.trim())}`;
      if (isNonEmptyString(s.evidence_quote)) {
        line += `\nTrích dẫn: "${s.evidence_quote.trim()}"`;
      }
      if (isNonEmptyString(s.formula_latex)) {
        line += `\n\n${formatStepFormulaBlock(s.formula_latex)}`;
      }
      steps.push(line.trim());
    }
  }
  const reason =
    steps.length > 0
      ? steps.join("\n\n")
      : isNonEmptyString(sol.rendered_markdown)
      ? sol.rendered_markdown.trim()
      : "";
  const trapWarning =
    isPlainObject(sol.learning_notes) &&
    Array.isArray(sol.learning_notes.trap_warnings) &&
    sol.learning_notes.trap_warnings.length > 0
      ? sol.learning_notes.trap_warnings
          .map((t) => normalizeInlineLatexText(String(t).trim()))
          .filter(Boolean)
          .join(" ")
      : "";

  return { methodHint, reason, steps, trapWarning };
}

export function cleanLegacyExplanation(
  rawText?: string | null,
  subject?: HsiSubject | string
): string {
  if (!rawText || typeof rawText !== "string") return "";
  let text = rawText.trim();

  text = text.replace(
    /(^|[ \t])(?:\\\*\\\*|\*{2,})(?:[ \t]+(?:\\\*\\\*|\*{2,}))+(?=[ \t]*$|[ \t]+)/gm,
    "$1"
  );
  text = text.replace(/^[ \t]*(?:\\\*|\*)+[ \t]*$/gm, "");
  text = text.replace(/^([ \t]*[-*]?[ \t]*\*\*[^*\n]+:\*\*)[ \t]+\*{1,}[ \t]*$/gm, "$1");
  text = text.replace(/^[ \t]*[-*]?[ \t]*\*\*Phương án\s+[A-D]\s*:\*\*[.: \t]*$/gim, "");

  if (subject === "ngu_van" || subject === "tieng_anh") {
    text = text
      .replace(
        /^[ \t]*[-*]?\s*Phân tích dữ kiện đề bài,\s*áp dụng định lí và công thức liên quan\.?[ \t]*$/gim,
        ""
      )
      .replace(
        /^[ \t]*[-*]?\s*Áp dụng các tính chất,\s*công thức trọng tâm và phương pháp giải nhanh\.?[ \t]*$/gim,
        ""
      )
      .replace(/^[ \t]*[-*]?\s*(?:Áp dụng|Theo) công thức bản chất SGK[^\n]*$/gim, "")
      .replace(
        /^[ \t]*(?:[-*][ \t]*)?\*\*(?:\d+\.\s*)?Phương pháp[^*\n]*:\*\*[ \t]*\n+(?=\*\*|[-*]\s*\*\*|###|$)/gim,
        ""
      );
  }

  text = text.replace(/([^\n \t])[ \t]{2,}/g, "$1 ");
  text = text.replace(/\n{3,}/g, "\n\n").trim();
  return text;
}

export function extractLegacyAnswerKey(
  text?: string | null,
  questionType: HsiQuestionType = "mcq"
): string | null {
  if (!text || typeof text !== "string") return null;
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  let ansLine = "";
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i];
    if (/(?:đáp\s*[áa]n|đáp\s*số|chọn\s+đáp\s+án)/i.test(l)) {
      ansLine = l;
      break;
    }
  }
  if (!ansLine) return null;

  const clean = ansLine.replace(/\*/g, "").trim();
  if (questionType === "mcq") {
    const match = clean.match(
      /(?:chọn\s*)?(?:đáp\s*[áa]n|đáp\s*số|chọn)(?:\s+đúng)?(?:\s+là)?\s*[:：]?\s*(?:chọn\s*)?([A-D])\b/i
    );
    if (match) return match[1].toUpperCase();
    const fallback = clean.match(/\b([A-D])\b/i);
    return fallback ? fallback[1].toUpperCase() : null;
  }

  const afterColon = clean
    .replace(/^.*?(?:đáp\s*[áa]n|đáp\s*số|cần\s*điền\s*là)\s*[:：]?\s*/i, "")
    .trim();
  if (/\ba\)\s*[\d−-]/i.test(afterColon) && /\bb\)\s*/i.test(afterColon)) {
    return afterColon;
  }
  const numMatch = afterColon.match(/([−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)/);
  if (numMatch) {
    return numMatch[1].replace("−", "-").replace(".", ",");
  }
  if (afterColon && !/^(?:n\/a|\?|\.\.\.|[a-d])$/i.test(afterColon)) {
    return afterColon.replace(/\.+$/, "").trim();
  }
  return null;
}

function parseStepsFromBody(bodyText?: string | null): HsiSolutionStep[] {
  const trimmed = (bodyText || "").trim();
  if (!trimmed) {
    return [
      {
        step_number: 1,
        title: null,
        explanation: "Chưa có lời giải chi tiết.",
        formula_latex: null,
        evidence_quote: null,
      },
    ];
  }

  const parts: Array<{ kind: "text" | "math"; value: string }> = [];
  const mathRe = /\$\$([\s\S]*?)\$\$/g;
  let lastIdx = 0;
  let m: RegExpExecArray | null;
  while ((m = mathRe.exec(trimmed)) !== null) {
    const before = trimmed.slice(lastIdx, m.index).trim();
    if (before) parts.push({ kind: "text", value: before });
    parts.push({ kind: "math", value: m[1].trim() });
    lastIdx = m.index + m[0].length;
  }
  const tail = trimmed.slice(lastIdx).trim();
  if (tail) parts.push({ kind: "text", value: tail });

  const steps: HsiSolutionStep[] = [];
  const pushTextChunk = (chunk: string) => {
    const stepLines = chunk
      .split(/\n(?=[-•*]?\s*Bước\s+\d+\s*:)/i)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const chunkLine of stepLines) {
      const bm =
        chunkLine.match(/^[-•*]?\s*Bước\s+\d+\s*:\s*([^\n:]+):\s*([\s\S]*)$/i) ||
        chunkLine.match(/^[-•*]?\s*Bước\s+\d+\s*:\s*([\s\S]*)$/i);
      if (bm && bm.length === 3) {
        const expText = bm[2].trim() || bm[1].trim();
        steps.push({
          step_number: steps.length + 1,
          title: bm[2].trim() ? bm[1].trim() : null,
          explanation: expText,
          formula_latex: null,
          evidence_quote: null,
        });
      } else if (bm && bm.length === 2) {
        steps.push({
          step_number: steps.length + 1,
          title: null,
          explanation: bm[1].trim(),
          formula_latex: null,
          evidence_quote: null,
        });
      } else {
        const paragraphs = chunkLine
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);
        for (const p of paragraphs) {
          steps.push({
            step_number: steps.length + 1,
            title: null,
            explanation: p,
            formula_latex: null,
            evidence_quote: null,
          });
        }
      }
    }
  };

  for (const part of parts) {
    if (part.kind === "text") {
      pushTextChunk(part.value);
    } else if (part.kind === "math") {
      if (steps.length > 0 && steps[steps.length - 1].formula_latex === null) {
        steps[steps.length - 1].formula_latex = part.value;
      } else {
        steps.push({
          step_number: steps.length + 1,
          title: null,
          explanation: "Biến đổi biểu thức:",
          formula_latex: part.value,
          evidence_quote: null,
        });
      }
    }
  }

  if (steps.length === 0) {
    return [
      {
        step_number: 1,
        title: null,
        explanation: trimmed,
        formula_latex: null,
        evidence_quote: null,
      },
    ];
  }

  return steps.map((s, idx) => ({
    step_number: idx + 1,
    title: s.title ?? null,
    explanation: s.explanation,
    formula_latex: s.formula_latex ?? null,
    evidence_quote: s.evidence_quote ?? null,
  }));
}

/**
 * Supports both call signatures:
 *  - markdownToHsiSolution(markdown, questionContext?, meta?)
 *  - markdownToHsiSolution(questionObject, markdown?, meta?)
 */
export function markdownToHsiSolution(
  firstArg?: HsiQuestionContext | string | null,
  secondArg?: HsiQuestionContext | string | null,
  thirdArg: Record<string, any> = {}
): HsiSolution {
  let q: HsiQuestionContext = {};
  let rawInput = "";
  let meta: Record<string, any> = isPlainObject(thirdArg) ? thirdArg : {};

  if (typeof firstArg === "string") {
    rawInput = firstArg;
    if (isPlainObject(secondArg)) {
      q = secondArg;
      meta = { ...secondArg, ...meta };
    }
  } else if (isPlainObject(firstArg)) {
    q = firstArg;
    if (typeof secondArg === "string") {
      rawInput = secondArg;
    } else {
      if (isPlainObject(secondArg)) {
        meta = { ...secondArg, ...meta };
      }
      rawInput =
        typeof q.explanation === "string"
          ? q.explanation
          : typeof q.solution === "string"
          ? q.solution
          : "";
    }
  } else if (typeof secondArg === "string") {
    rawInput = secondArg;
  } else if (isPlainObject(secondArg)) {
    q = secondArg;
    rawInput =
      typeof q.explanation === "string"
        ? q.explanation
        : typeof q.solution === "string"
        ? q.solution
        : "";
  }

  const subject: HsiSubject =
    meta && (SUBJECT_ENUM as readonly string[]).includes(meta.subject)
      ? (meta.subject as HsiSubject)
      : normalizeSubjectCode(q);
  const questionType: HsiQuestionType =
    meta && (QUESTION_TYPE_ENUM as readonly string[]).includes(meta.question_type)
      ? (meta.question_type as HsiQuestionType)
      : normalizeQuestionType(q);
  const questionId =
    String(
      (meta && meta.question_id) ||
        q.id ||
        q.question_id ||
        q.originalExamId ||
        "unknown_question"
    ).trim() || "unknown_question";
  const difficulty =
    meta &&
    Number.isInteger(meta.difficulty) &&
    meta.difficulty >= 1 &&
    meta.difficulty <= 5
      ? meta.difficulty
      : Number.isInteger(q.difficulty) && q.difficulty! >= 1 && q.difficulty! <= 5
      ? q.difficulty!
      : 3;

  const cleaned = cleanLegacyExplanation(rawInput, subject);

  const hasRefusalMarker =
    /(?:\*\*Chẩn đoán:\*\*|\*\*Chẩn đoán đề bài:\*\*|từ chối chọn|không có phương án(?: nào)? đúng|đề bài[^\n]*mâu thuẫn|thiếu dữ kiện bắt buộc)/i.test(
      cleaned
    ) && !/\*\*Đáp án:\*\*\s*[A-D]\s*$/im.test(cleaned);

  let methodSummary: string | null = null;
  let workingBody = cleaned;

  const mBlock = workingBody.match(
    /\*\*(?:1\.\s*)?Phương pháp[^*\n]*:\*\*([\s\S]*?)(?=\*\*(?:2\.\s*)?Lời giải|\*\*3\.|\*\*(?:4\.\s*)?Kết luận:|\*\*Đáp án:|$)/i
  );
  if (mBlock) {
    const mClean = mBlock[1]
      .replace(/^[-*]\s*(?:Dạng toán|Mấu chốt tư duy):\s*/gim, "")
      .trim();
    if (mClean) {
      methodSummary = mClean;
    }
    workingBody = workingBody.replace(mBlock[0], "").trim();
  }

  let learningNotes: HsiLearningNotes | null = null;
  const block3Match = workingBody.match(
    /\*\*3\.\s*(?:Thực chiến|Kỹ thuật|Dấu hiệu|Từ khóa)[^*\n]*:\*\*([\s\S]*?)(?=\*\*(?:4\.\s*)?Kết luận:|\*\*Đáp án:|$)/i
  );
  if (block3Match) {
    const b3 = block3Match[1].trim();
    if (b3) {
      const traps = b3
        .split("\n")
        .map((l) => l.replace(/^[-*]\s*/, "").trim())
        .filter(Boolean);
      if (traps.length > 0) {
        learningNotes = { trap_warnings: traps };
      }
    }
    workingBody = workingBody.replace(block3Match[0], "").trim();
  }

  workingBody = workingBody
    .replace(/\*\*(?:2\.\s*)?Lời giải(?: chi tiết)?:\*\*\s*/gi, "")
    .replace(/\*\*(?:4\.\s*)?Kết luận:\*\*[\s\S]*$/i, "")
    .replace(/\n*\*\*Đáp án:\*\*[^\n]*$/i, "")
    .replace(/\n*\*\*Chẩn đoán:\*\*[^\n]*$/i, "")
    .replace(/\n*[-*]\s*Chọn\s+đáp\s+án\s+[A-D][^\n]*$/i, "")
    .trim();

  const inferredKey = hasRefusalMarker
    ? null
    : extractLegacyAnswerKey(cleaned, questionType);
  const steps = parseStepsFromBody(workingBody);

  const rawOrig =
    q.correctAnswerId !== undefined && q.correctAnswerId !== null
      ? q.correctAnswerId
      : q.answer;
  let originalKey: string | null = null;
  if (rawOrig !== undefined && rawOrig !== null && String(rawOrig).trim() !== "") {
    if (questionType === "mcq") {
      originalKey = normalizeOptionLetter(rawOrig);
    } else {
      originalKey = String(rawOrig).trim().replace(".", ",");
    }
  }

  let answerKeyMatch: HsiAnswerKeyMatch = "NOT_CHECKED";
  if (hasRefusalMarker) {
    answerKeyMatch = "NO_VALID_OPTION";
  } else if (originalKey !== null && inferredKey !== null) {
    const normOrig =
      questionType === "mcq"
        ? originalKey.toUpperCase()
        : originalKey.replace(/\s+/g, "").replace(".", ",");
    const normInf =
      questionType === "mcq"
        ? inferredKey.toUpperCase()
        : inferredKey.replace(/\s+/g, "").replace(".", ",");
    answerKeyMatch = normOrig === normInf ? "MATCH" : "MISMATCH";
  }

  const pedagogicalMode: HsiPedagogicalMode = hasRefusalMarker
    ? "diagnostic_refusal"
    : methodSummary !== null || steps.length > 2
    ? "step_by_step"
    : "concise";

  const finalAnswer: HsiFinalAnswer = hasRefusalMarker
    ? {
        value: null,
        display_text:
          "Từ chối chọn đáp án do đề bài hoặc phương án có lỗi/mâu thuẫn.",
        is_deterministic: false,
        refused_forced_choice: true,
      }
    : inferredKey !== null
    ? {
        value: inferredKey,
        display_text: inferredKey,
        is_deterministic: true,
        refused_forced_choice: false,
      }
    : {
        value: null,
        display_text: "Chưa trích xuất được đáp án đơn trị từ lời giải cũ.",
        is_deterministic: false,
        refused_forced_choice: false,
      };

  const diagnosis: HsiDiagnosis = {
    is_solvable: !hasRefusalMarker,
    prompt_defect_detected: hasRefusalMarker || answerKeyMatch === "MISMATCH",
    defect_type: hasRefusalMarker
      ? "UNSOLVABLE_OR_NO_VALID_OPTION"
      : answerKeyMatch === "MISMATCH"
      ? "ANSWER_KEY_MISMATCH"
      : null,
    summary: hasRefusalMarker
      ? "Lời giải cũ ghi nhận đề bài hoặc các phương án có khuyết tật, từ chối ép chọn."
      : answerKeyMatch === "MISMATCH"
      ? `Phát hiện lệch khóa đáp án giữa dữ liệu gốc (${originalKey}) và kết luận lời giải (${inferredKey}).`
      : "Chuyển đổi từ lời giải Markdown cũ; chưa qua kiểm định tự động HSI v1.0.",
    answer_key_match: answerKeyMatch,
    original_key: originalKey,
    inferred_key: inferredKey,
  };

  // Honest status invariant: legacy Markdown import MUST NEVER self-certify as VERIFIED
  const verificationStatus: HsiVerificationStatus = "UNVERIFIED";
  const validationDimensions = createDefaultValidationDimensions("NOT_CHECKED");

  const result: HsiSolution = {
    schema_version: SCHEMA_VERSION,
    question_id: questionId,
    subject,
    question_type: questionType,
    difficulty,
    pedagogical_mode: pedagogicalMode,
    verification_status: verificationStatus,
    diagnosis,
    method_summary: methodSummary,
    solution_steps: steps,
    final_answer: finalAnswer,
    ...(learningNotes ? { learning_notes: learningNotes } : {}),
    validation_dimensions: validationDimensions,
    critical_errors: [],
    provenance: {
      source: (meta && meta.source) || "legacy_markdown_migration",
    },
    rendered_markdown: cleaned || "Chưa có lời giải chi tiết.",
  };

  if (result.rendered_markdown === "Chưa có lời giải chi tiết." && !cleaned) {
    result.rendered_markdown = hsiSolutionToMarkdown(result);
  }

  return result;
}

/**
 * Checks whether an HsiSolution satisfies all deterministic HSI v1.0 invariants
 * required to be displayed to students with a green/emerald VERIFIED badge.
 */
export function isSolutionDisplayableAsVerified(
  hsiSolution?: HsiSolution | null
): boolean {
  if (!isPlainObject(hsiSolution)) return false;
  if (hsiSolution.verification_status !== "VERIFIED") return false;
  if (hsiSolution.pedagogical_mode === "diagnostic_refusal") return false;
  if (!isPlainObject(hsiSolution.final_answer)) return false;
  if (hsiSolution.final_answer.refused_forced_choice === true) return false;
  if (Array.isArray(hsiSolution.critical_errors) && hsiSolution.critical_errors.length > 0) {
    return false;
  }
  if (isPlainObject(hsiSolution.diagnosis)) {
    if (hsiSolution.diagnosis.is_solvable === false) return false;
    if (
      hsiSolution.diagnosis.answer_key_match === "MISMATCH" ||
      hsiSolution.diagnosis.answer_key_match === "NO_VALID_OPTION" ||
      hsiSolution.diagnosis.answer_key_match === false
    ) {
      return false;
    }
  }
  if (!isPlainObject(hsiSolution.validation_dimensions)) return false;
  for (const dimName of DIMENSION_NAMES) {
    const dim = hsiSolution.validation_dimensions[dimName];
    if (!isPlainObject(dim)) return false;
    if (dim.status !== "PASSED") return false;
    if (Array.isArray(dim.blocking_errors) && dim.blocking_errors.length > 0) {
      return false;
    }
  }
  return true;
}

/**
 * Resolves the effective, honest verification status for UI rendering.
 * Guarantees that FAILED, refused, or NOT_CHECKED solutions can never display as VERIFIED.
 */
export function resolveEffectiveVerificationStatus(
  hsiSolution?: HsiSolution | null,
  explicitStatus?: HsiVerificationStatus | string | null
): HsiVerificationStatus {
  const normExplicit =
    typeof explicitStatus === "string" &&
    (VERIFICATION_STATUS_ENUM as readonly string[]).includes(
      explicitStatus.trim().toUpperCase()
    )
      ? (explicitStatus.trim().toUpperCase() as HsiVerificationStatus)
      : null;

  if (isPlainObject(hsiSolution)) {
    const hasCrit =
      Array.isArray(hsiSolution.critical_errors) &&
      hsiSolution.critical_errors.length > 0;
    let hasFailedDim = false;
    let hasNeedsReviewDim = false;
    let hasNotCheckedDim = false;

    if (isPlainObject(hsiSolution.validation_dimensions)) {
      for (const dimName of DIMENSION_NAMES) {
        const dim = hsiSolution.validation_dimensions[dimName];
        if (!isPlainObject(dim)) {
          hasNotCheckedDim = true;
          continue;
        }
        if (
          dim.status === "FAILED" ||
          (Array.isArray(dim.blocking_errors) && dim.blocking_errors.length > 0)
        ) {
          hasFailedDim = true;
        } else if (dim.status === "NEEDS_REVIEW") {
          hasNeedsReviewDim = true;
        } else if (dim.status === "NOT_CHECKED") {
          hasNotCheckedDim = true;
        }
      }
    } else {
      hasNotCheckedDim = true;
    }

    const isRefusal =
      hsiSolution.pedagogical_mode === "diagnostic_refusal" ||
      (isPlainObject(hsiSolution.final_answer) &&
        hsiSolution.final_answer.refused_forced_choice === true);

    if (normExplicit === "FAILED" || hsiSolution.verification_status === "FAILED") {
      return "FAILED";
    }
    if (hasCrit || hasFailedDim) {
      return hsiSolution.verification_status === "NEEDS_REVIEW" && !hasCrit
        ? "NEEDS_REVIEW"
        : "FAILED";
    }
    if (isRefusal) {
      return hsiSolution.verification_status === "NEEDS_REVIEW" ||
        normExplicit === "NEEDS_REVIEW"
        ? "NEEDS_REVIEW"
        : "FAILED";
    }
    if (
      normExplicit === "NEEDS_REVIEW" ||
      hsiSolution.verification_status === "NEEDS_REVIEW" ||
      hasNeedsReviewDim ||
      (isPlainObject(hsiSolution.diagnosis) &&
        (hsiSolution.diagnosis.answer_key_match === "MISMATCH" ||
          hsiSolution.diagnosis.answer_key_match === false))
    ) {
      return "NEEDS_REVIEW";
    }
    if (normExplicit === "UNVERIFIED" || hasNotCheckedDim) {
      return "UNVERIFIED";
    }
    if (isSolutionDisplayableAsVerified(hsiSolution)) {
      return "VERIFIED";
    }
    return "UNVERIFIED";
  }

  if (normExplicit) {
    return normExplicit;
  }

  return "UNVERIFIED";
}

/**
 * Normalizes any input (structured HsiSolution object, JSON string, legacy Markdown string,
 * or question wrapper) into a valid HsiSolution object, or null if input is empty.
 */
export function normalizeToHsiSolution(
  input: unknown,
  questionContext?: HsiQuestionContext | null
): HsiSolution | null {
  const q: HsiQuestionContext = isPlainObject(questionContext) ? questionContext : {};

  if (input === null || input === undefined) {
    const fallbackInner =
      q.hsi_solution ?? q.hsiSolution ?? q.explanation ?? q.solution;
    if (fallbackInner !== null && fallbackInner !== undefined) {
      return normalizeToHsiSolution(fallbackInner, q);
    }
    return null;
  }

  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) {
      const fallbackInner = q.hsi_solution ?? q.hsiSolution;
      if (isPlainObject(fallbackInner)) {
        return normalizeToHsiSolution(fallbackInner, q);
      }
      return null;
    }
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (isPlainObject(parsed)) {
          return normalizeToHsiSolution(parsed, q);
        }
      } catch {
        // Fall back to markdown parsing
      }
    }
    return markdownToHsiSolution(q, trimmed);
  }

  if (!isPlainObject(input)) {
    return null;
  }

  // Check if input is a Question wrapper rather than an HsiSolution object
  const looksLikeSolution =
    Array.isArray(input.solution_steps) ||
    typeof input.pedagogical_mode === "string" ||
    isPlainObject(input.final_answer) ||
    isPlainObject(input.validation_dimensions);

  if (!looksLikeSolution) {
    const inner =
      input.hsi_solution ??
      input.hsiSolution ??
      input.explanation ??
      input.solution;
    if (inner !== undefined && inner !== null) {
      return normalizeToHsiSolution(inner, { ...input, ...q });
    }
    return null;
  }

  const subject: HsiSubject = (SUBJECT_ENUM as readonly string[]).includes(input.subject)
    ? (input.subject as HsiSubject)
    : normalizeSubjectCode(q.subject ? q : (input as HsiQuestionContext));

  const questionType: HsiQuestionType = (
    QUESTION_TYPE_ENUM as readonly string[]
  ).includes(input.question_type)
    ? (input.question_type as HsiQuestionType)
    : normalizeQuestionType(
        q.type || q.question_type ? q : (input as HsiQuestionContext)
      );

  const questionId =
    String(
      input.question_id ||
        q.id ||
        q.question_id ||
        q.originalExamId ||
        "unknown_question"
    ).trim() || "unknown_question";

  const rawDiff = Number(input.difficulty ?? q.difficulty ?? 3);
  const difficulty =
    Number.isInteger(rawDiff) && rawDiff >= 1 && rawDiff <= 5 ? rawDiff : 3;

  const isRefusal =
    input.pedagogical_mode === "diagnostic_refusal" ||
    (isPlainObject(input.final_answer) &&
      input.final_answer.refused_forced_choice === true);

  const pedagogicalMode: HsiPedagogicalMode = isRefusal
    ? "diagnostic_refusal"
    : (PEDAGOGICAL_MODE_ENUM as readonly string[]).includes(input.pedagogical_mode)
    ? (input.pedagogical_mode as HsiPedagogicalMode)
    : "step_by_step";

  const rawSteps = Array.isArray(input.solution_steps) ? input.solution_steps : [];
  const normalizedSteps: HsiSolutionStep[] =
    rawSteps.length > 0
      ? rawSteps.map((s: any, idx: number) => ({
          step_number: idx + 1,
          title: isNonEmptyString(s?.title) ? s.title.trim() : null,
          explanation: isNonEmptyString(s?.explanation)
            ? s.explanation.trim()
            : "Biến đổi và suy luận.",
          formula_latex: isNonEmptyString(s?.formula_latex)
            ? s.formula_latex.trim()
            : null,
          evidence_quote: isNonEmptyString(s?.evidence_quote)
            ? s.evidence_quote.trim()
            : null,
        }))
      : pedagogicalMode === "diagnostic_refusal"
      ? []
      : [
          {
            step_number: 1,
            title: null,
            explanation: isNonEmptyString(input.rendered_markdown)
              ? input.rendered_markdown.trim()
              : "Chưa có lời giải chi tiết.",
            formula_latex: null,
            evidence_quote: null,
          },
        ];

  const rawDiag = isPlainObject(input.diagnosis) ? input.diagnosis : {};
  let normKeyMatch: HsiAnswerKeyMatch = "NOT_CHECKED";
  if (rawDiag.answer_key_match === true || rawDiag.answer_key_match === "MATCH") {
    normKeyMatch = "MATCH";
  } else if (
    rawDiag.answer_key_match === false ||
    rawDiag.answer_key_match === "MISMATCH"
  ) {
    normKeyMatch = isRefusal ? "NO_VALID_OPTION" : "MISMATCH";
  } else if (
    (ANSWER_KEY_MATCH_ENUM as readonly string[]).includes(rawDiag.answer_key_match)
  ) {
    normKeyMatch = rawDiag.answer_key_match as HsiAnswerKeyMatch;
  } else if (isRefusal) {
    normKeyMatch = "NO_VALID_OPTION";
  }

  const diagnosis: HsiDiagnosis = {
    is_solvable:
      typeof rawDiag.is_solvable === "boolean" ? rawDiag.is_solvable : !isRefusal,
    prompt_defect_detected:
      typeof rawDiag.prompt_defect_detected === "boolean"
        ? rawDiag.prompt_defect_detected
        : isRefusal || normKeyMatch === "MISMATCH",
    defect_type: isNonEmptyString(rawDiag.defect_type)
      ? rawDiag.defect_type.trim()
      : null,
    summary: isNonEmptyString(rawDiag.summary)
      ? rawDiag.summary.trim()
      : isRefusal
      ? "Phát hiện lỗi đề bài hoặc phương án mâu thuẫn; từ chối chọn đáp án gượng ép."
      : "Đề bài hợp lệ.",
    answer_key_match: normKeyMatch,
    original_key:
      rawDiag.original_key !== undefined && rawDiag.original_key !== null
        ? String(rawDiag.original_key)
        : null,
    inferred_key:
      rawDiag.inferred_key !== undefined && rawDiag.inferred_key !== null
        ? String(rawDiag.inferred_key)
        : null,
  };

  if (isRefusal && diagnosis.is_solvable !== false && diagnosis.prompt_defect_detected !== true) {
    diagnosis.prompt_defect_detected = true;
  }

  const rawFa = isPlainObject(input.final_answer) ? input.final_answer : {};
  const rawVal =
    !isRefusal && isNonEmptyString(rawFa.value) ? String(rawFa.value).trim() : null;
  const finalAnswer: HsiFinalAnswer = isRefusal
    ? {
        value: null,
        display_text: isNonEmptyString(rawFa.display_text)
          ? rawFa.display_text.trim()
          : "Từ chối chọn đáp án gượng ép do đề bài có lỗi hoặc không có phương án đúng.",
        is_deterministic: false,
        refused_forced_choice: true,
      }
    : {
        value: rawVal,
        display_text: isNonEmptyString(rawFa.display_text)
          ? rawFa.display_text.trim()
          : rawVal || "Chưa xác định đáp án.",
        is_deterministic:
          typeof rawFa.is_deterministic === "boolean"
            ? rawFa.is_deterministic && Boolean(rawVal)
            : Boolean(rawVal),
        refused_forced_choice: false,
      };

  let learningNotes: HsiLearningNotes | undefined = undefined;
  if (isPlainObject(input.learning_notes)) {
    const ln: HsiLearningNotes = {};
    if (Array.isArray(input.learning_notes.trap_warnings)) {
      const traps = input.learning_notes.trap_warnings
        .map((s: unknown) => (isNonEmptyString(s) ? s.trim() : ""))
        .filter(Boolean);
      if (traps.length > 0) ln.trap_warnings = traps;
    }
    if (Array.isArray(input.learning_notes.quick_tips)) {
      const tips = input.learning_notes.quick_tips
        .map((s: unknown) => (isNonEmptyString(s) ? s.trim() : ""))
        .filter(Boolean);
      if (tips.length > 0) ln.quick_tips = tips;
    }
    if (isNonEmptyString(input.learning_notes.casio_note)) {
      ln.casio_note = input.learning_notes.casio_note.trim();
    } else if (input.learning_notes.casio_note === null) {
      ln.casio_note = null;
    }
    const distractors = normalizeDistractorAnalysis(
      input.learning_notes.distractor_analysis
    );
    if (distractors.length > 0) {
      ln.distractor_analysis = distractors;
    }
    if (Object.keys(ln).length > 0) {
      learningNotes = ln;
    }
  }

  const defaultDims = createDefaultValidationDimensions("NOT_CHECKED");
  const rawDims = isPlainObject(input.validation_dimensions)
    ? input.validation_dimensions
    : {};
  const validationDimensions: HsiValidationDimensions = { ...defaultDims };
  for (const dimName of DIMENSION_NAMES) {
    const d = rawDims[dimName];
    if (isPlainObject(d)) {
      validationDimensions[dimName] = {
        status: (DIMENSION_STATUS_ENUM as readonly string[]).includes(d.status)
          ? (d.status as HsiDimensionStatus)
          : "NOT_CHECKED",
        blocking_errors: Array.isArray(d.blocking_errors)
          ? d.blocking_errors.map(String)
          : [],
        warnings: Array.isArray(d.warnings) ? d.warnings.map(String) : [],
        checks_run: Array.isArray(d.checks_run) ? d.checks_run.map(String) : [],
      };
    }
  }

  const criticalErrors: HsiCriticalError[] = Array.isArray(input.critical_errors)
    ? input.critical_errors
        .filter((ce: unknown) => isPlainObject(ce) && isNonEmptyString(ce.message))
        .map((ce: any) => ({
          code:
            typeof ce.code === "string" && /^[A-Z][A-Z0-9_]+$/.test(ce.code)
              ? ce.code
              : "CRITICAL_VALIDATION_ERROR",
          dimension: (DIMENSION_NAMES as readonly string[]).includes(ce.dimension)
            ? (ce.dimension as HsiDimensionName)
            : "domain",
          message: String(ce.message).trim(),
        }))
    : [];

  const candidateSol: HsiSolution = {
    schema_version: SCHEMA_VERSION,
    question_id: questionId,
    subject,
    question_type: questionType,
    difficulty,
    pedagogical_mode: pedagogicalMode,
    verification_status: (VERIFICATION_STATUS_ENUM as readonly string[]).includes(
      input.verification_status
    )
      ? (input.verification_status as HsiVerificationStatus)
      : "UNVERIFIED",
    diagnosis,
    method_summary: isNonEmptyString(input.method_summary)
      ? input.method_summary.trim()
      : null,
    solution_steps: normalizedSteps,
    final_answer: finalAnswer,
    ...(learningNotes ? { learning_notes: learningNotes } : {}),
    validation_dimensions: validationDimensions,
    critical_errors: criticalErrors,
    ...(isPlainObject(input.provenance) ? { provenance: input.provenance } : {}),
    rendered_markdown: isNonEmptyString(input.rendered_markdown)
      ? input.rendered_markdown.trim()
      : "",
  };

  candidateSol.verification_status = resolveEffectiveVerificationStatus(
    candidateSol,
    candidateSol.verification_status
  );

  if (!isNonEmptyString(candidateSol.rendered_markdown)) {
    candidateSol.rendered_markdown = hsiSolutionToMarkdown(candidateSol);
  }

  return candidateSol;
}

export function adaptQuestionWithHsiSolution<T extends Record<string, any>>(
  question: T,
  hsiSolution: HsiSolution,
  options: HsiAdaptQuestionOptions = {}
): T & { hsi_solution: HsiSolution; explanation: string } {
  if (!isPlainObject(question)) {
    throw new TypeError("adaptQuestionWithHsiSolution expects a question object");
  }
  if (!isPlainObject(hsiSolution)) {
    throw new TypeError("adaptQuestionWithHsiSolution expects an HsiSolution object");
  }

  const opts: Required<HsiAdaptQuestionOptions> = {
    preserveIds: true,
    syncLegacySolution: false,
    syncCorrectAnswer: true,
    overwriteExistingKey: false,
    validate: true,
    ...options,
  };

  if (opts.validate !== false) {
    const check = validateHsiSolutionSchema(hsiSolution);
    if (!check.valid) {
      throw new Error(`Invalid HsiSolution payload: ${check.errors.join("; ")}`);
    }
  }

  const clonedQ: any = structuredClone(question);
  const clonedSol: HsiSolution = structuredClone(hsiSolution);

  clonedQ.hsi_solution = clonedSol;
  if (clonedQ.hsiSolution !== undefined) {
    clonedQ.hsiSolution = clonedSol;
  }
  clonedQ.explanation = clonedSol.rendered_markdown || hsiSolutionToMarkdown(clonedSol);
  if (clonedQ.solution !== undefined || opts.syncLegacySolution) {
    clonedQ.solution = clonedQ.explanation;
  }

  const canSyncAnswer =
    opts.syncCorrectAnswer !== false &&
    clonedSol.verification_status !== "FAILED" &&
    clonedSol.final_answer &&
    clonedSol.final_answer.is_deterministic === true &&
    clonedSol.final_answer.refused_forced_choice === false &&
    isNonEmptyString(clonedSol.final_answer.value);

  if (!opts.preserveIds) {
    if (Array.isArray(clonedQ.options)) {
      clonedQ.options = clonedQ.options.map((opt: any) => {
        if (!isPlainObject(opt)) return opt;
        const letter = normalizeOptionLetter(opt.id || opt.label);
        if (letter) opt.id = letter;
        return opt;
      });
    }
    if (clonedQ.correctAnswerId) {
      const normCid = normalizeOptionLetter(clonedQ.correctAnswerId);
      if (normCid) clonedQ.correctAnswerId = normCid;
    }
  }

  if (canSyncAnswer && clonedSol.final_answer.value) {
    const hasExisting = isNonEmptyString(clonedQ.correctAnswerId);
    const hasMismatch =
      isPlainObject(clonedSol.diagnosis) &&
      (clonedSol.diagnosis.answer_key_match === "MISMATCH" ||
        clonedSol.diagnosis.answer_key_match === false);
    if (!hasExisting || (opts.overwriteExistingKey === true && !hasMismatch)) {
      const targetVal = clonedSol.final_answer.value.trim();
      if (
        opts.preserveIds &&
        Array.isArray(clonedQ.options) &&
        clonedQ.options.length > 0 &&
        clonedSol.question_type === "mcq"
      ) {
        const targetLetter = normalizeOptionLetter(targetVal);
        const matchedOpt = clonedQ.options.find(
          (o: any) =>
            isPlainObject(o) && normalizeOptionLetter(o.id || o.label) === targetLetter
        );
        clonedQ.correctAnswerId =
          matchedOpt && matchedOpt.id ? matchedOpt.id : targetLetter || targetVal;
      } else {
        clonedQ.correctAnswerId =
          clonedSol.question_type === "mcq"
            ? normalizeOptionLetter(targetVal) || targetVal
            : targetVal;
      }
    }
  }

  return clonedQ;
}

/**
 * Maps a question's HSI verification status or explicit validationStatus to platform ValidationStatus.
 * Never auto-certifies missing validationStatus as "validated".
 */
export function deriveQuestionValidationStatus(
  question?: Record<string, any> | null,
  fallback: ValidationStatus = "unverified"
): ValidationStatus {
  if (!isPlainObject(question)) return fallback;

  const rawHsi = question.hsi_solution ?? question.hsiSolution;
  if (isPlainObject(rawHsi)) {
    const normalized = normalizeToHsiSolution(rawHsi, question);
    const effective = resolveEffectiveVerificationStatus(
      normalized,
      rawHsi.verification_status
    );
    if (effective === "VERIFIED" && isSolutionDisplayableAsVerified(normalized)) {
      return "validated";
    }
    if (effective === "FAILED") {
      return "flagged";
    }
    if (effective === "NEEDS_REVIEW") {
      return "needs_review";
    }
    return "unverified";
  }

  if (isNonEmptyString(question.validationStatus)) {
    const rawStatus = question.validationStatus.trim().toLowerCase();
    if (
      rawStatus === "validated" ||
      rawStatus === "flagged" ||
      rawStatus === "rejected" ||
      rawStatus === "draft" ||
      rawStatus === "unverified" ||
      rawStatus === "needs_review"
    ) {
      return rawStatus as ValidationStatus;
    }
    if (rawStatus === "verified") return "validated";
    if (rawStatus === "failed") return "flagged";
  }

  return fallback;
}
