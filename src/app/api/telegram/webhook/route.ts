import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  escapeTelegramHtml,
  isAuthorizedTelegramAdmin,
  sendTelegramMessage,
  verifyTelegramWebhookSecret,
} from "@/lib/telegram";

interface TelegramUpdate {
  message?: {
    text?: string;
    chat?: { id?: number | string };
  };
}

export async function POST(req: NextRequest) {
  const secretHeader = req.headers.get("x-telegram-bot-api-secret-token");
  if (!verifyTelegramWebhookSecret(secretHeader)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let update: TelegramUpdate;
  try {
    update = (await req.json()) as TelegramUpdate;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const chatId = update.message?.chat?.id;
  if (!isAuthorizedTelegramAdmin(chatId)) {
    // Ignore non-admin chats cleanly without exposing internal data.
    return NextResponse.json({ ok: true, ignored: true });
  }

  const rawText = (update.message?.text || "").trim();
  const command = rawText.split(/\s+/)[0]?.split("@")[0]?.toLowerCase() || "";

  try {
    if (command === "/start" || command === "/help") {
      await sendTelegramMessage(
        [
          "<b>HSARoom Admin Bot</b>",
          "Bot chỉ phục vụ tài khoản quản trị viên.",
          "",
          "/stats — Thống kê nhanh hệ thống",
          "/reports — Báo lỗi câu hỏi đang chờ xử lý",
          "/payments — Trạng thái tích hợp thanh toán",
          "/help — Danh sách lệnh",
        ].join("\n"),
        { chatId }
      );
      return NextResponse.json({ ok: true });
    }

    if (command === "/stats") {
      const [users, attempts, reports] = await Promise.all([
        db.users.getAll().catch(() => []),
        db.attempts.getAll().catch(() => []),
        db.questionReports.getAll().catch(() => []),
      ]);
      const pendingReports = reports.filter((r) => r.status === "PENDING").length;
      const todayIso = new Date().toISOString().slice(0, 10);
      const todayAttempts = attempts.filter((a) =>
        String(a.createdAt || "").startsWith(todayIso)
      ).length;

      await sendTelegramMessage(
        [
          "<b>Thống kê nhanh HSARoom</b>",
          `Tổng người dùng: <b>${users.length}</b>`,
          `Lượt nộp bài (500 gần nhất): <b>${attempts.length}</b>`,
          `Lượt thi hôm nay: <b>${todayAttempts}</b>`,
          `Báo lỗi đang chờ: <b>${pendingReports}</b>`,
        ].join("\n"),
        { chatId }
      );
      return NextResponse.json({ ok: true });
    }

    if (command === "/reports") {
      const reports = await db.questionReports.getAll().catch(() => []);
      const pending = reports.filter((r) => r.status === "PENDING").slice(0, 8);
      if (pending.length === 0) {
        await sendTelegramMessage("Hiện không có báo lỗi câu hỏi nào đang chờ xử lý.", {
          chatId,
        });
        return NextResponse.json({ ok: true });
      }
      const lines = ["<b>Báo lỗi đang chờ xử lý</b>"];
      for (const r of pending) {
        lines.push(
          `• <code>${escapeTelegramHtml(r.questionId)}</code> (${escapeTelegramHtml(
            r.examId
          )}): ${escapeTelegramHtml(String(r.description || "").slice(0, 100))}`
        );
      }
      await sendTelegramMessage(lines.join("\n"), { chatId });
      return NextResponse.json({ ok: true });
    }

    if (command === "/payments") {
      await sendTelegramMessage(
        [
          "<b>Thông báo thanh toán</b>",
          "Hàm <code>notifyAdminPayment()</code> đã sẵn sàng.",
          "Khi tích hợp cổng thanh toán (VietQR / PayOS / SePay), gọi hàm này trong webhook xác nhận giao dịch để bắn thông báo tự động về Telegram Admin.",
        ].join("\n"),
        { chatId }
      );
      return NextResponse.json({ ok: true });
    }

    await sendTelegramMessage("Lệnh không hợp lệ. Gửi /help để xem danh sách lệnh.", { chatId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Telegram webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
