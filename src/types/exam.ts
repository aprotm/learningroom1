import { HsiSolution, HsiVerificationStatus } from "./hsiSolution";

export interface Option {
  id: string;
  text: string;
  imageUrl?: string;
}

export interface FigureItem {
  key: string;
  type?: 'tikz' | 'crop' | 'svg' | 'image';
  caption?: string;
  latex_code?: string;
  src_url?: string;
  svg_code?: string;
  svg?: string;
  alt_text?: string;
}

export type DiagramType = 'variation_table' | 'sign_chart' | 'v_diagram' | 'stats_table' | 'geo_space';
export type DiagramFormat = 'latex_array' | 'table_data' | 'tikz' | 'svg';

export interface StructuredTableData {
  headers: string[];
  rows: (string | number)[][];
}

export interface DiagramPayload {
  type: DiagramType;
  format: DiagramFormat;
  content: string | StructuredTableData;
  caption?: string;
  fallbackText?: string;
}

export interface Question {
  id: string;
  questionNumber: number;
  text: string;
  options?: Option[]; 
  type?: 'multiple-choice' | 'fill-in-the-blank' | 'short_answer';
  correctAnswerId?: string; // For fill-in-the-blank, this stores the expected string answer
  explanation?: string;
  contextId?: string; 
  sectionId?: string;
  subject?: string;
  topic?: string;
  imageUrl?: string;
  keyImageUrl?: string;
  figures?: FigureItem[];
  diagram?: DiagramPayload;
  sharedPassage?: string;
  groupId?: string;
  is_quarantined?: boolean;
  quarantine_reason?: string;
  quarantine_notes?: string;
  hsi_solution?: HsiSolution | null;
  hsiSolution?: HsiSolution | null;
  verificationStatus?: HsiVerificationStatus | string;
}

export interface Context {
  id: string;
  text: string;
  imageUrl?: string;
}

export interface Section {
  id: string;
  sectionId?: string;
  title: string;
  description?: string;
  durationMinutes: number;
  questions: Question[];
  contexts?: Context[];
}

export type ExamCategory = 'full' | 'quantitative' | 'qualitative' | 'science' | 'english';

export interface Exam {
  id: string;
  title: string;
  description?: string;
  category?: ExamCategory;
  durationMinutes: number;
  totalQuestions?: number;
  isPublished?: boolean;
  createdAt?: string;
  sections: Section[];
}

export interface ExamSummary {
  id: string;
  title: string;
  description?: string;
  category: ExamCategory;
  durationMinutes: number;
  totalQuestions: number;
  sectionsCount: number;
  isPublished: boolean;
  createdAt: string;
}
