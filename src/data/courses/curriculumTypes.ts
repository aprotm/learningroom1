export type SubjectKey = "quant" | "qual" | "elective";

export type SimulatorKey =
  | "linear-programming"
  | "sequence-convergence"
  | "v-diagram"
  | "barycenter"
  | "integral-area"
  | "bayes-tree"
  | "vietnamese-word-tester"
  | "rhetoric-identifier"
  | "literary-genre-matrix"
  | "reading-trap-analyzer"
  | "english-transform"
  | "science-selector";

export interface SourceCollection {
  id: string;
  label: string;
  detail: string;
  countLabel: string;
  subject: SubjectKey | "all";
}

export interface LessonStep {
  number: string;
  title: string;
  detail: string;
  formula?: string;
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface LessonExample {
  id: string;
  label: string;
  sourceNote: string;
  prompt: string;
  methodTag: string;
  steps: { title: string; content: string }[];
  answer: string;
  keyTakeaway?: string;
}

export interface TrapCallout {
  title: string;
  warning: string;
  fix: string;
}

export type QuickCheckLevelTag =
  | "Nhận biết"
  | "Thông hiểu"
  | "Vận dụng"
  | "Vận dụng cao";

export interface QuickCheckQuestion {
  id: string;
  levelTag: QuickCheckLevelTag;
  prompt: string;
  imageUrl?: string;
  hint: string;
  type: "mcq" | "numeric";
  options?: { key: string; text: string }[];
  correctAnswer: string;
  explanation: string;
}

export interface CourseLesson {
  slug: string;
  code: string;
  subject: SubjectKey;
  subjectLabel: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  readTime: string;
  level: string;
  sourceBadges: string[];
  sourcesUsed: string[];
  pdfPath: string;
  summaryBullets: string[];
  coreNotes?: string;
  coreFormula: string;
  variationTableLatex?: string;
  variationTableTitle?: string;
  simulatorKey: SimulatorKey;
  simulatorTitle: string;
  simulatorCaption: string;
  workflowTitle: string;
  workflowSteps: LessonStep[];
  comparisonTable?: ComparisonTable;
  examples: LessonExample[];
  traps: TrapCallout[];
  quickChecks: QuickCheckQuestion[];
}
