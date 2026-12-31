import path from "path";
import { z } from "zod";

export const MAX_AI_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_AI_IMPORT_ITEMS = 250;
export const QUESTION_ID_REGEX = /^[A-Za-z0-9_.-]{2,80}$/;

const IMAGE_EXT_REGEX = /\.(svg|png|jpe?g|webp|gif)$/i;
const SAFE_RELATIVE_IMAGE_REGEX =
  /^\/images\/[a-zA-Z0-9_./-]+\.(svg|png|jpe?g|webp|gif)$/i;

function isPrivateOrLocalHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local")
  ) {
    return true;
  }
  if (
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    host.startsWith("169.254.")
  ) {
    return true;
  }
  const m172 = host.match(/^172\.(\d{1,3})\./);
  if (m172) {
    const second = Number(m172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

export function isSafeStudioImageUrl(url: string): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/[\s\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (trimmed.includes("..") || trimmed.includes("\\")) return false;

  if (trimmed.startsWith("/")) {
    return SAFE_RELATIVE_IMAGE_REGEX.test(trimmed);
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:") return false;
  if (isPrivateOrLocalHost(parsed.hostname)) return false;
  return IMAGE_EXT_REGEX.test(parsed.pathname);
}

export function assertSafeChildPath(baseDir: string, filename: string): string {
  if (typeof filename !== "string" || !filename.trim()) {
    throw new Error("Tên tệp không hợp lệ.");
  }
  if (
    filename.includes("\0") ||
    filename.includes("/") ||
    filename.includes("\\") ||
    filename.includes("..") ||
    path.basename(filename) !== filename
  ) {
    throw new Error("Đường dẫn tệp vượt ngoài thư mục cho phép.");
  }

  const resolvedBase = path.resolve(baseDir);
  const target = path.resolve(resolvedBase, filename);
  if (!target.startsWith(resolvedBase + path.sep)) {
    throw new Error("Đường dẫn tệp không hợp lệ.");
  }
  return target;
}

export const StudioQuestionsQuerySchema = z.object({
  book: z.string().trim().min(1).max(80).optional(),
  subject: z.string().trim().min(1).max(80).optional(),
  status: z.string().trim().min(1).max(80).optional(),
  category: z.string().trim().min(1).max(120).optional(),
  subcategory: z.string().trim().min(1).max(120).optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(40),
});

export const StudioQuestionPatchSchema = z
  .object({
    id: z.string().regex(QUESTION_ID_REGEX, "Mã câu hỏi không hợp lệ."),
    question: z.string().max(20000).optional(),
    options: z.array(z.string().max(4000)).max(10).optional(),
    answer: z.string().max(500).optional(),
    solution: z.string().max(40000).optional(),
    passage: z.string().max(30000).nullable().optional(),
    group_id: z.string().max(120).optional(),
    group_range: z.string().max(60).optional(),
    is_flagged: z.boolean().optional(),
  })
  .strict();

export const StudioImportAiSchema = z.object({
  raw_json: z
    .string()
    .min(2, "Dữ liệu JSON trống.")
    .refine(
      (s) => Buffer.byteLength(s, "utf8") <= MAX_AI_IMPORT_BYTES,
      "Dữ liệu vượt quá giới hạn 2MB."
    ),
});

export const StudioChapterQuerySchema = z.coerce.number().int().min(1).max(100);

export const StudioSubjectParamSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{1,60}$/, "Tham số phân môn không hợp lệ.")
  .default("all");

export const StudioQuarantinePostSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("unquarantine"),
    questionId: z.string().regex(QUESTION_ID_REGEX, "Mã câu hỏi không hợp lệ."),
    imageUrl: z
      .string()
      .refine(isSafeStudioImageUrl, "URL hình ảnh không hợp lệ hoặc không an toàn.")
      .optional(),
    text: z.string().max(20000).optional(),
    explanation: z.string().max(40000).optional(),
  }),
  z.object({
    action: z.literal("quarantine"),
    questionId: z.string().regex(QUESTION_ID_REGEX, "Mã câu hỏi không hợp lệ."),
    reason: z.enum(["missing_figure", "katex_error", "pending_review"]).optional(),
  }),
]);

export function sanitizeStudioError(
  context: string,
  err: unknown,
  fallbackMessage: string
): string {
  console.error(context, err);
  return fallbackMessage;
}
