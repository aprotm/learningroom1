import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

test("telegram helpers escape HTML, enforce fail-closed secret verification, and whitelist admin chat", async () => {
  const tg = await import("../src/lib/telegram.ts");

  assert.equal(tg.escapeTelegramHtml("<b>a & c</b>"), "&lt;b&gt;a &amp; c&lt;/b&gt;");

  // Fail-closed secret check
  assert.equal(tg.verifyTelegramWebhookSecret(undefined, "secret123"), false);
  assert.equal(tg.verifyTelegramWebhookSecret("secret123", ""), false);
  assert.equal(tg.verifyTelegramWebhookSecret("wrong", "secret123"), false);
  assert.equal(tg.verifyTelegramWebhookSecret("secret123", "secret123"), true);

  // Admin-only chat whitelist
  assert.equal(tg.isAuthorizedTelegramAdmin(undefined, "99999"), false);
  assert.equal(tg.isAuthorizedTelegramAdmin("11111", "99999"), false);
  assert.equal(tg.isAuthorizedTelegramAdmin(99999, "99999"), true);

  // Formatting for question report & payment alerts
  const reportMsg = tg.formatQuestionReportAlert({
    id: "rep_1",
    questionId: "sci_297619",
    examId: "hsa-sci-1211",
    examTitle: "Khoa học <test>",
    studentName: "Nguyễn A",
    issueType: "LATEX_OR_IMAGE_ERROR",
    description: "Hình bị cắt sát mép",
  });
  assert.match(reportMsg, /sci_297619/);
  assert.match(reportMsg, /Khoa học &lt;test&gt;/);
  assert.match(reportMsg, /Lỗi công thức KaTeX/);

  const paymentMsg = tg.formatPaymentAlert({
    orderId: "ORD_2027_001",
    amountVnd: 199000,
    status: "PAID",
    planName: "Gói Luyện Đề VIP",
    customerName: "Trần B",
    customerEmail: "b@example.com",
    provider: "VietQR",
    paidAt: "02/01/2027 14:10",
  });
  assert.match(paymentMsg, /ORD_2027_001/);
  assert.match(paymentMsg, /199\.000 đ/);
  assert.match(paymentMsg, /Đã thanh toán/);
  assert.match(paymentMsg, /VietQR/);
});

test("report-question route notifies admin on Telegram and webhook enforces secret + whitelist", () => {
  const reportRoute = fs.readFileSync(
    path.join(ROOT, "src/app/api/exam/report-question/route.ts"),
    "utf8"
  );
  assert.match(reportRoute, /\bnotifyAdminQuestionReport\b/);

  const webhookRoute = fs.readFileSync(
    path.join(ROOT, "src/app/api/telegram/webhook/route.ts"),
    "utf8"
  );
  assert.match(webhookRoute, /\bverifyTelegramWebhookSecret\b/);
  assert.match(webhookRoute, /\bisAuthorizedTelegramAdmin\b/);
  assert.match(webhookRoute, /status:\s*401/);
  assert.match(webhookRoute, /\/payments/);
});

test("ExamEngine supports font-only Ctrl+wheel zoom and preserves fixed 1-column sidebar", () => {
  const examEngine = fs.readFileSync(
    path.join(ROOT, "src/components/exam/ExamEngine.tsx"),
    "utf8"
  );
  assert.match(examEngine, /--exam-font-scale/);
  assert.match(examEngine, /e\.ctrlKey/);
  assert.match(examEngine, /passive:\s*false/);
  assert.match(examEngine, /hsaroom_exam_font_scale/);
  assert.match(examEngine, /fixed right-0 top-\[88px\] bottom-0/);
});
