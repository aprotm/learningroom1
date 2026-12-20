import { NextRequest, NextResponse } from "next/server";
import { getExamById, saveExam, deleteExam, sanitizeExamForClient } from "@/lib/examService";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  SHIELD_COOKIE_NAME,
  SHIELD_HEADER_KID,
  SHIELD_HEADER_VERSION,
  SHIELD_VERSION,
  encryptApiPayload,
  resolveShieldKey,
  watermarkExamForClient,
} from "@/lib/apiCipher";
import { Exam } from "@/types/exam";

const CACHE_CONTROL_DYNAMIC = "private, no-cache, no-store, must-revalidate, no-transform";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getCurrentSession();
    const isAdmin = session?.role === "admin";

    if (!isAdmin) {
      // 1. Require ephemeral ECDH session handshake bound to HttpOnly cookie
      const shieldVer = request.headers.get(SHIELD_HEADER_VERSION);
      const shieldKid = request.headers.get(SHIELD_HEADER_KID);
      const shieldCookie = request.cookies.get(SHIELD_COOKIE_NAME)?.value;

      if (shieldVer !== SHIELD_VERSION || !shieldKid || !shieldCookie) {
        return NextResponse.json(
          { error: "Protected endpoint: secure session required.", code: "SHIELD_REQUIRED" },
          { status: 403, headers: { "Cache-Control": CACHE_CONTROL_DYNAMIC } }
        );
      }

      const resolved = resolveShieldKey(shieldKid, shieldCookie);
      if (!resolved) {
        return NextResponse.json(
          { error: "Secure session expired or invalid.", code: "SHIELD_EXPIRED" },
          { status: 403, headers: { "Cache-Control": CACHE_CONTROL_DYNAMIC } }
        );
      }

      // 2. Generous anti-scrape quota (real students rarely preview >20 exams in 5 min)
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip") ||
        "127.0.0.1";
      const actorId = session?.userId || (session as any)?.id || `sid_${resolved.sid.slice(0, 12)}`;
      const rateKey = `exam_read:${actorId}:${ip}`;
      const rate = db.rateLimit.consume(rateKey, 20, 5 * 60 * 1000);
      if (!rate.allowed) {
        return NextResponse.json(
          { error: `Bạn mở đề quá nhanh! Vui lòng thử lại sau ${rate.retryAfterSeconds} giây.` },
          {
            status: 429,
            headers: {
              "Cache-Control": CACHE_CONTROL_DYNAMIC,
              "Retry-After": String(rate.retryAfterSeconds),
            },
          }
        );
      }

      const exam = await getExamById(id);
      if (!exam) {
        return NextResponse.json(
          { error: "Không tìm thấy đề thi." },
          { status: 404, headers: { "Cache-Control": CACHE_CONTROL_DYNAMIC } }
        );
      }

      // 3. Strip answer keys + embed invisible forensic watermark + encrypt with AES-256-GCM
      const safeExam = sanitizeExamForClient(exam);
      const { exam: watermarkedExam, watermarkTag } = watermarkExamForClient(safeExam, actorId);
      const aadContext = `GET:/api/exams/${id}`;
      const envelope = encryptApiPayload(
        watermarkedExam,
        resolved.key,
        shieldKid,
        aadContext,
        resolved.exp,
        watermarkTag
      );

      return NextResponse.json(envelope, {
        headers: {
          "Cache-Control": CACHE_CONTROL_DYNAMIC,
          "X-Content-Type-Options": "nosniff",
          "X-HSA-Shield": SHIELD_VERSION,
        },
      });
    }

    const exam = await getExamById(id);
    if (!exam) {
      return NextResponse.json(
        { error: "Không tìm thấy đề thi." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(exam, {
      headers: {
        "Cache-Control": CACHE_CONTROL_DYNAMIC,
      },
    });
  } catch (error) {
    console.error("Error in GET /api/exams/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { id } = await params;
    const body: Exam = await request.json();
    body.id = id;

    const success = await saveExam(body);
    if (!success) {
      return NextResponse.json(
        { error: "Không thể cập nhật đề thi." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { success: true, exam: body },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error in PUT /api/exams/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { id } = await params;
    const success = await deleteExam(id);
    if (!success) {
      return NextResponse.json(
        { error: "Không tìm thấy hoặc không thể xóa đề thi." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { success: true, message: "Đã xóa đề thi thành công." },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error in DELETE /api/exams/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

