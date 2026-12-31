import type { CourseLesson, SourceCollection } from "./curriculumTypes";
import { QUANT_LESSONS } from "./lessonsQuant";
import { QUAL_LESSONS } from "./lessonsQual";
import { ELECTIVE_LESSONS } from "./lessonsElective";

export type {
  CourseLesson,
  ComparisonTable,
  LessonExample,
  LessonStep,
  QuickCheckQuestion,
  SimulatorKey,
  SourceCollection,
  SubjectKey,
  TrapCallout,
} from "./curriculumTypes";

export const DISCOVERED_SOURCES: SourceCollection[] = [
  {
    id: "emp-quant",
    label: "EMP Tư duy Định lượng",
    detail: "25 chuyên đề đã trích xuất Markdown, JSON và PDF",
    countLabel: "25 chuyên đề",
    subject: "quant",
  },
  {
    id: "tdm-course",
    label: "Kho bài giảng mũi nhọn TDM",
    detail: "Hàm số 1–6, Tâm tỉ cự, Vectơ dịch chuyển Oxyz, Tổ hợp–Xác suất",
    countLabel: "8 PDF chuyên sâu",
    subject: "quant",
  },
  {
    id: "emp-qual",
    label: "EMP Tư duy Định tính",
    detail: "14 chuyên đề mục lục; Chuyên đề 1 (Hệ thống từ) đã trích xuất đầy đủ",
    countLabel: "14 chuyên đề",
    subject: "qual",
  },
  {
    id: "ebooks-handbook",
    label: "Ebook gốc & Sổ tay HSA",
    detail: "Toán thực tế Đỗ Văn Đức, Tiếng Anh Cô Trang Anh, Sổ tay công thức",
    countLabel: "5 đầu sách + sổ tay",
    subject: "all",
  },
];

export const ALL_COURSE_LESSONS: CourseLesson[] = [
  ...QUANT_LESSONS,
  ...QUAL_LESSONS,
  ...ELECTIVE_LESSONS,
];

export function getLessonBySlug(slug: string): CourseLesson | undefined {
  return ALL_COURSE_LESSONS.find((lesson) => lesson.slug === slug);
}

export function getAdjacentLessons(slug: string): {
  prev: CourseLesson | null;
  next: CourseLesson | null;
} {
  const index = ALL_COURSE_LESSONS.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ALL_COURSE_LESSONS[index - 1] : null,
    next: index < ALL_COURSE_LESSONS.length - 1 ? ALL_COURSE_LESSONS[index + 1] : null,
  };
}

export const LEGACY_V_DIAGRAM_SERIES = [
  { href: "/courses/so-do-v-l1", label: "Bài 1: Đạo hàm hàm hợp (Nền tảng hai cửa)" },
  { href: "/courses/so-do-v-l2", label: "Bài 2: Sơ đồ V phần 1 (Đếm cực trị bậc 2)" },
  { href: "/courses/so-do-v-l3", label: "Bài 3: Sơ đồ V phần 2 (Đồ thị đã biến đổi)" },
  { href: "/courses/so-do-v-l4", label: "Bài 4: Sơ đồ V phần 3 (Trị tuyệt đối ngoài)" },
  { href: "/courses/so-do-v-l5", label: "Bài 5: Sơ đồ V phần 4 (Trị tuyệt đối trong)" },
];
