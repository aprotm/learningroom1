import crypto from "crypto";
import type { ReportIssueType } from "@/types/questionBank";

const TELEGRAM_API_BASE = "https://api.telegram.org";
const DEFAULT_TIMEOUT_MS = 5000;

const ISSUE_TYPE_LABELS: Record<ReportIssueType, string> = {
  WRONG_QUESTION: "Sai đề bài / thiếu dữ kiện",
  WRONG_ANSWER: "Sai đáp án / thiếu key",
  LATEX_OR_IMAGE_ERROR: "Lỗi công thức KaTeX / mờ ảnh",
  AMBIGUOUS: "Đề gây hiểu lầm / trùng phương án",
  OTHER: "Vấn đề khác",
};

export interface TelegramSendResult {
  ok: boolean;
  skipped?: boolean;
  error?: string;
}

export interface QuestionReportNotification {
  id: string;
  questionId: string;
  examId: string;
  examTitle?: string;
  studentName?: string;
  issueType: ReportIssueType | string;
  description: string;
  questionSnippet?: string;
}

export interface PaymentNotification {
  orderId: string;
  amountVnd: number;
  status: "PAID" | "PENDING" | "FAILED" | "REFUNDED" | string;
  planName?: string;
  customerName?: string;
  customerEmail?: string;
  provider?: string;
  paidAt?: string;
}

export function escapeTelegramHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Constant-time verification for Telegram `X-Telegram-Bot-Api-Secret-Token`.
 * Fails closed when either the configured secret or incoming header is missing.
 */
export function verifyTelegramWebhookSecret(
  headerSecret: string | null | undefined,
  configuredSecret: string | null | undefined = process.env.TELEGRAM_WEBHOOK_SECRET
): boolean {
  const expected = (configuredSecret || "").trim();
  const received = (headerSecret || "").trim();
  if (!expected || !received) return false;

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(received, "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Strict Admin-only whitelist check for Telegram `chat.id`.
 */
export function isAuthorizedTelegramAdmin(
  chatId: string | number | null | undefined,
  configuredAdminChatId: string | null | undefined = process.env.TELEGRAM_ADMIN_CHAT_ID
): boolean {
  const expected = (configuredAdminChatId || "").trim();
  const received = chatId === null || chatId === undefined ? "" : String(chatId).trim();
  if (!expected || !received) return false;
  return expected === received;
}

function getAdminBaseUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "").trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, "");
  }
  return "https://hsaroom.vercel.app";
}

export function formatQuestionReportAlert(report: QuestionReportNotification): string {
  const issueLabel =
    ISSUE_TYPE_LABELS[report.issueType as ReportIssueType] || String(report.issueType || "Khác");
  const adminUrl = `${getAdminBaseUrl()}/admin/reports`;
  const lines = [
    "<b>[HSARoom] Báo lỗi câu hỏi mới</b>",
    `Mã báo lỗi: <code>${escapeTelegramHtml(report.id)}</code>`,
    `Mã câu: <code>${escapeTelegramHtml(report.questionId)}</code>`,
    `Đề thi: ${escapeTelegramHtml(report.examTitle || report.examId)}`,
    `Loại lỗi: ${escapeTelegramHtml(issueLabel)}`,
    `Người gửi: ${escapeTelegramHtml(report.studentName || "Thí sinh ẩn danh")}`,
    `Mô tả: ${escapeTelegramHtml(report.description.slice(0, 400))}`,
  ];
  if (report.questionSnippet) {
    lines.push(`Trích đề: <i>${escapeTelegramHtml(report.questionSnippet.slice(0, 200))}</i>`);
  }
  lines.push(`Quản trị: ${escapeTelegramHtml(adminUrl)}`);
  return lines.join("\n");
}

export function formatPaymentAlert(payment: PaymentNotification): string {
  const formattedAmount = Number.isFinite(payment.amountVnd)
    ? `${Math.round(payment.amountVnd).toLocaleString("vi-VN")} đ`
    : "0 đ";
  const statusMap: Record<string, string> = {
    PAID: "Đã thanh toán",
    PENDING: "Chờ thanh toán",
    FAILED: "Thất bại",
    REFUNDED: "Đã hoàn tiền",
  };
  const statusLabel = statusMap[payment.status] || String(payment.status || "Không rõ");
  const timeText = payment.paidAt || new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const lines = [
    "<b>[HSARoom] Thông báo thanh toán</b>",
    `Mã đơn: <code>${escapeTelegramHtml(payment.orderId)}</code>`,
    `Trạng thái: <b>${escapeTelegramHtml(statusLabel)}</b>`,
    `Số tiền: <b>${escapeTelegramHtml(formattedAmount)}</b>`,
    `Gói dịch vụ: ${escapeTelegramHtml(payment.planName || "Nâng cấp HSARoom")}`,
    `Khách hàng: ${escapeTelegramHtml(payment.customerName || "Chưa rõ")}${
      payment.customerEmail ? ` (${escapeTelegramHtml(payment.customerEmail)})` : ""
    }`,
    `Cổng: ${escapeTelegramHtml(payment.provider || "Chuyển khoản / QR")}`,
    `Thời gian: ${escapeTelegramHtml(timeText)}`,
  ];
  return lines.join("\n");
}

export async function sendTelegramMessage(
  htmlText: string,
  options?: {
    chatId?: string | number;
    disableWebPagePreview?: boolean;
    timeoutMs?: number;
  }
): Promise<TelegramSendResult> {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = String(options?.chatId ?? process.env.TELEGRAM_ADMIN_CHAT_ID ?? "").trim();

  if (!token || !chatId) {
    return { ok: false, skipped: true, error: "TELEGRAM_NOT_CONFIGURED" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options?.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const res = await fetch(`${TELEGRAM_API_BASE}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: "HTML",
        disable_web_page_preview: options?.disableWebPagePreview ?? true,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      return { ok: false, error: `TELEGRAM_HTTP_${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "TELEGRAM_NETWORK_ERROR",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function notifyAdminQuestionReport(
  report: QuestionReportNotification
): Promise<TelegramSendResult> {
  return sendTelegramMessage(formatQuestionReportAlert(report));
}

export async function notifyAdminPayment(
  payment: PaymentNotification
): Promise<TelegramSendResult> {
  return sendTelegramMessage(formatPaymentAlert(payment));
}
