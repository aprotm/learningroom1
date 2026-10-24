import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseIdToken, isFirebaseConfigured } from "@/lib/firebase";
import { db } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { UserRole } from "@/types/user";

const TokenExchangeSchema = z.object({
  idToken: z.string().min(10, "ID Token không hợp lệ"),
  rememberMe: z.boolean().optional(),
});

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";
}

// Danh sách email mặc định được gán quyền Admin
const ADMIN_EMAILS = new Set([
  "admin@hsa.edu.vn",
  "admin@hsa-master.edu.vn",
  "superadmin@hsa.edu.vn",
]);

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  try {
    const body = await request.json();
    const parsed = TokenExchangeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu xác thực không hợp lệ." },
        { status: 400 }
      );
    }

    const { idToken, rememberMe } = parsed.data;

    // 1. Kiểm tra cấu hình Firebase Admin
    if (!isFirebaseConfigured) {
      // Nếu máy chủ chưa cấu hình Firebase Service Account, thông báo rõ ràng cho developer
      return NextResponse.json(
        {
          success: false,
          error: "Hệ thống máy chủ chưa hoàn tất kết nối Firebase Admin (thiếu FIREBASE_SERVICE_ACCOUNT_KEY). Bạn vẫn có thể sử dụng đăng nhập tài khoản mật khẩu bình thường.",
          code: "FIREBASE_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    // 2. Cryptographic token verification qua Firebase Admin SDK
    const decodedToken = await verifyFirebaseIdToken(idToken);
    if (!decodedToken) {
      await db.audit.log({
        action: "FIREBASE_LOGIN_FAIL",
        ipAddress: ip,
        details: "Chữ ký Firebase ID Token không hợp lệ hoặc đã hết hạn",
        status: "SECURITY_BLOCKED",
      });

      return NextResponse.json(
        { success: false, error: "Mã xác thực Firebase không hợp lệ hoặc đã hết hạn. Vui lòng thử lại." },
        { status: 401 }
      );
    }

    const email = decodedToken.email;
    if (!email) {
      return NextResponse.json(
        { success: false, error: "Tài khoản Firebase của bạn không có địa chỉ email hợp lệ." },
        { status: 400 }
      );
    }

    if (decodedToken.email_verified !== true) {
      return NextResponse.json(
        { success: false, error: "Email của bạn chưa được xác thực (email_verified: false). Vui lòng xác thực email trước khi đăng nhập." },
        { status: 403 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const name = decodedToken.name || email.split("@")[0] || "Thí sinh";
    const picture = decodedToken.picture;
    const isCustomAdmin = decodedToken.admin === true || decodedToken.role === "admin";
    const targetRole: UserRole = isCustomAdmin || ADMIN_EMAILS.has(normalizedEmail) ? "admin" : "student";

    // 3. Tra cứu hoặc khởi tạo tài khoản trong cơ sở dữ liệu
    let user = await db.users.findByEmail(normalizedEmail);

    if (!user) {
      // Tự sinh username duy nhất từ email prefix
      const baseUsername = normalizedEmail.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20) || "user";
      let candidateUsername = baseUsername;
      let counter = 1;

      while (await db.users.findByUsername(candidateUsername)) {
        candidateUsername = `${baseUsername}${counter++}`;
      }

      const created = await db.users.create({
        username: candidateUsername,
        email: normalizedEmail,
        fullName: name,
        role: targetRole,
        avatarUrl: picture,
      });

      user = await db.users.findById(created.id);
    } else {
      // Cập nhật avatar nếu có từ Google và tài khoản chưa có avatar
      if (picture && !user.avatarUrl) {
        await db.users.updateAvatar(user.id, picture);
      }
    }

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, error: "Tài khoản của bạn đã bị khóa hoặc vô hiệu hóa." },
        { status: 403 }
      );
    }

    // 4. Cấp HTTP-Only Session Cookie an toàn (hsa_auth_session)
    await setSessionCookie(
      {
        userId: user.id,
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      Boolean(rememberMe)
    );

    // 5. Ghi nhận audit trail & login success
    await db.users.recordLoginSuccess(user.id);
    await db.audit.log({
      userId: user.id,
      username: user.username,
      action: "FIREBASE_OAUTH_LOGIN",
      ipAddress: ip,
      details: `Đăng nhập thành công qua Firebase (${decodedToken.firebase?.sign_in_provider || "oauth"})`,
      status: "SUCCESS",
    });

    const redirectTo = user.role === "admin" ? "/admin/exams" : "/dashboard";

    return NextResponse.json({
      success: true,
      redirectTo,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Firebase auth endpoint error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi xử lý xác thực trên máy chủ." },
      { status: 500 }
    );
  }
}
