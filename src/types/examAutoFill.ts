export interface IncompleteExamReport {
  id: string;
  title: string;
  category: string;
  durationMinutes: number;
  totalQuestions: number;
  expectedQuestions: number;
  completionPercent: number;
  isFullHsa: boolean;
  missingSections: Array<{
    sectionIndex: number;
    sectionId: string;
    sectionTitle: string;
    currentCount: number;
    targetCount: number;
    missingCount: number;
    sectionType: "quantitative" | "qualitative" | "english" | "science";
  }>;
}

export interface AutoFillResult {
  success: boolean;
  examId: string;
  previousCount: number;
  newCount: number;
  addedQuestionsCount: number;
  error?: string;
}

export interface BatchAutoFillResult {
  success: boolean;
  totalExamsScanned: number;
  fixedExamsCount: number;
  totalQuestionsAdded: number;
  details: AutoFillResult[];
}
