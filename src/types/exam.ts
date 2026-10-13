export interface Option {
  id: string;
  text: string;
  imageUrl?: string;
}

export interface FigureItem {
  key: string;
  type: 'tikz' | 'crop' | 'svg' | 'image';
  caption?: string;
  latex_code?: string;
  src_url?: string;
  svg_code?: string;
  alt_text?: string;
}

export interface Question {
  id: string;
  questionNumber: number;
  text: string;
  options?: Option[]; 
  type?: 'multiple-choice' | 'fill-in-the-blank';
  correctAnswerId?: string; // For fill-in-the-blank, this stores the expected string answer
  explanation?: string;
  contextId?: string; 
  subject?: string;
  topic?: string;
  imageUrl?: string;
  keyImageUrl?: string;
  figures?: FigureItem[];
}



export interface Context {
  id: string;
  text: string;
  imageUrl?: string;
}

export interface Section {
  id: string;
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

