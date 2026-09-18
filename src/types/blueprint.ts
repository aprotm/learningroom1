/**
 * HSA Original Content Engine & Blueprint Schema (Phase 5)
 */
import { BankQuestion, QuestionDifficulty } from "./questionBank";
import { HsaSkill } from "./skills";

export interface VariableConstraint {
  min: number;
  max: number;
  step?: number;
  exclude?: number[];
  integerOnly?: boolean;
}

export interface DistractorStrategy {
  id: string;
  trapName: string;
  generate: (vars: Record<string, number>, correctVal: number | string) => string;
}

export interface QuestionBlueprint {
  id: string;
  skillId: string;
  title: string;
  difficulty: QuestionDifficulty;
  template: string; // e.g. "Tìm giá trị lớn nhất của hàm số $y = {a}x^2 + {b}x + {c}$ trên đoạn $[{p}; {q}]$."
  variableConstraints: Record<string, VariableConstraint>;
  solve: (vars: Record<string, number>) => {
    correctValue: string;
    explanation: string;
  };
  distractors: DistractorStrategy[];
  validationRules?: Array<(vars: Record<string, number>) => boolean>; // e.g. a != 0, b^2 - 4ac > 0
}

export interface GeneratedQuestionResult {
  question: BankQuestion;
  isValid: boolean;
  errors?: string[];
}
