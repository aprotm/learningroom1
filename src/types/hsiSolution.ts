/**
 * HSARoom Solution Intelligence (HSI) v1.0 TypeScript Contracts
 * Matches E:\testcapture\schemas\hsi_solution.schema.json (1.0.0)
 */

export type HsiSchemaVersion = "1.0.0";

export type HsiSubject =
  | "toan"
  | "vat_ly"
  | "hoa_hoc"
  | "sinh_hoc"
  | "lich_su"
  | "dia_li"
  | "ngu_van"
  | "tieng_anh"
  | "khoa_hoc";

export type HsiQuestionType = "mcq" | "short_answer";

export type HsiDifficulty = 1 | 2 | 3 | 4 | 5;

export type HsiPedagogicalMode =
  | "concise"
  | "step_by_step"
  | "diagnostic_refusal";

export type HsiVerificationStatus =
  | "VERIFIED"
  | "NEEDS_REVIEW"
  | "FAILED"
  | "UNVERIFIED";

export type HsiDimensionStatus =
  | "PASSED"
  | "FAILED"
  | "NEEDS_REVIEW"
  | "NOT_CHECKED";

export type HsiDimensionName =
  | "structural"
  | "domain"
  | "pedagogical"
  | "exam_alignment";

export type HsiAnswerKeyMatch =
  | "MATCH"
  | "MISMATCH"
  | "NOT_CHECKED"
  | "NO_VALID_OPTION";

export type HsiCriticalErrorCode =
  | "WRONG_ANSWER"
  | "INVALID_CORE_TRANSFORMATION"
  | "DROPPED_DOMAIN_CONDITION"
  | "HALLUCINATED_GIVENS"
  | "CONCLUSION_CONTRADICTS_PROMPT"
  | "FORCED_INVALID_MCQ_CHOICE"
  | (string & {});

export interface HsiDiagnosis {
  is_solvable: boolean;
  prompt_defect_detected: boolean;
  defect_type?: string | null;
  summary: string;
  answer_key_match?: HsiAnswerKeyMatch | boolean;
  original_key?: string | null;
  inferred_key?: string | null;
}

export interface HsiSolutionStep {
  step_number: number;
  title?: string | null;
  explanation: string;
  formula_latex?: string | null;
  evidence_quote?: string | null;
}

export interface HsiFinalAnswer {
  value: string | null;
  display_text: string;
  is_deterministic: boolean;
  refused_forced_choice: boolean;
}

export interface HsiDistractorItem {
  option_id: string;
  reason_wrong: string;
}

export interface HsiLearningNotes {
  trap_warnings?: string[];
  quick_tips?: string[];
  casio_note?: string | null;
  distractor_analysis?: HsiDistractorItem[] | Record<string, string>;
}

export interface HsiValidationDimensionResult {
  status: HsiDimensionStatus;
  blocking_errors: string[];
  warnings: string[];
  checks_run: string[];
}

export interface HsiValidationDimensions {
  structural: HsiValidationDimensionResult;
  domain: HsiValidationDimensionResult;
  pedagogical: HsiValidationDimensionResult;
  exam_alignment: HsiValidationDimensionResult;
}

export interface HsiCriticalError {
  code: HsiCriticalErrorCode;
  dimension: HsiDimensionName;
  message: string;
}

export type HsiCriticalErrorItem = HsiCriticalError;

export interface HsiProvenance {
  model_used?: string | null;
  prompt_version?: string | null;
  validator_version?: string | null;
  latency_ms?: number | null;
  token_usage?: Record<string, unknown> | null;
  retries?: number | null;
  generated_at?: string | null;
  checked_at?: string | null;
  source?: string | null;
  [key: string]: unknown;
}

export interface HsiSolution {
  schema_version: string;
  question_id: string;
  subject: HsiSubject;
  question_type: HsiQuestionType;
  difficulty: HsiDifficulty | number;
  pedagogical_mode: HsiPedagogicalMode;
  verification_status: HsiVerificationStatus;
  diagnosis: HsiDiagnosis;
  method_summary: string | null;
  solution_steps: HsiSolutionStep[];
  final_answer: HsiFinalAnswer;
  learning_notes?: HsiLearningNotes | null;
  validation_dimensions: HsiValidationDimensions;
  critical_errors: HsiCriticalError[];
  provenance?: HsiProvenance | null;
  rendered_markdown: string;
}

export interface HsiQuestionContext {
  id?: string;
  originalExamId?: string;
  question_id?: string;
  subject?: string;
  section?: string;
  sectionId?: string;
  category?: string;
  topic?: string;
  subcategory?: string;
  type?: string;
  question_type?: string;
  difficulty?: number;
  text?: string;
  question?: string;
  options?: Array<{ id?: string; label?: string; key?: string; text?: string }>;
  correctAnswerId?: string | null;
  answer?: string | null;
  explanation?: string | null;
  solution?: string | null;
  hsi_solution?: HsiSolution | null;
  hsiSolution?: HsiSolution | null;
  source?: string;
}

export interface HsiSchemaValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface HsiMarkdownSerializeOptions {
  includeOptionalNotes?: boolean;
  dailyQuizCompatible?: boolean;
  includeStepTitles?: boolean;
}

export interface HsiDailyQuizFields {
  methodHint: string;
  reason: string;
  steps: string[];
  trapWarning: string;
}

export interface HsiAdaptQuestionOptions {
  preserveIds?: boolean;
  syncLegacySolution?: boolean;
  syncCorrectAnswer?: boolean;
  overwriteExistingKey?: boolean;
  validate?: boolean;
}
