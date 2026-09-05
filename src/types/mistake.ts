import { Option } from "./exam";

export interface MistakeItem {
  questionId: string;
  examId: string;
  examTitle: string;
  subject: string;
  section: string;
  text: string;
  options?: Option[];
  type?: "multiple-choice" | "fill-in-the-blank";
  correctAnswerId: string;
  userAnswerId: string;
  explanation?: string;
  imageUrl?: string;
  keyImageUrl?: string;
  failedCount: number;
  isMastered: boolean;
  createdAt: string;
  lastReviewedAt?: string;
}
