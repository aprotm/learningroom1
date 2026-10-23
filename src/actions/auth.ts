"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { setSessionCookie, clearSessionCookie, getCurrentSession } from "@/lib/auth";
import { UserSession, SectionScoreSummary } from "@/types/user";

// Zod Schemas for Input Validation
const LoginSchema = z.object({
  identifier: z.string().min(2, "Vui lòng nhập tên đăng nhập hoặc email").max(100),
  password: z.string().min(1, "Vui lòng nhập mật khẩu").max(100),
  rememberMe: z.boolean().optional(),
});

const RegisterSchema = z.object({
  fullName: z.string().min(2, "Họ và tên tối thiểu 2 ký tự").max(50, "Họ tên quá dài"),
  username: z
    .string()
    .min(3, "Tên đăng nhập tối thiểu 3 ký tự")
    .max(30, "Tên đăng nhập tối đa 30 ký tự")
    .regex(/^[a-zA-Z0-9_]+$/, "Tên đăng nhập chỉ chứa chữ cái, số và dấu gạch dưới"),
  email: z.string().email("Email không đúng định dạng").max(100),
  password: z
    .string()
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự")
    .max(100, "Mật khẩu quá dài"),
});

async function getClientIp(): Promise<string> {
  const headerList = await headers();
  return (
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "127.0.0.1"
  );
}

/**
 * Server Action: Đăng nhập (Admin hoặc Thí sinh) với Brute-force protection & Bcrypt check
 */
export async function login(formData: FormData) {
  const ip = await getClientIp();
  const rawIdentifier = formData.get("username")?.toString().trim() || "";
  const rawPassword = formData.get("password")?.toString() || "";
  const rememberMe = formData.get("rememberMe") === "true" || formData.get("rememberMe") === "on";

  // 1. Input Validation
  const validation = LoginSchema.safeParse({
    identifier: rawIdentifier,
    password: rawPassword,
    rememberMe,
  });

  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Thông tin đăng nhập không hợp lệ.",
    };
  }

  const { identifier, password } = validation.data;
  const rateLimitKey = `login:${ip}:${identifier.toLowerCase()}`;

  // 2. Anti Brute-Force Rate Limiting Check
  const rateCheck = db.rateLimit.check(rateLimitKey, 5, 15 * 60 * 1000);
  if (!rateCheck.allowed) {
    await db.audit.log({
      action: "LOGIN_BLOCKED_RATE_LIMIT",
      ipAddress: ip,
      details: `Đăng nhập bị khóa do thử sai quá 5 lần. Còn ${rateCheck.retryAfterSeconds}s`,
      status: "SECURITY_BLOCKED",
    });

    return {
      success: false,
      error: `Bạn đã nhập sai quá nhiều lần. Để bảo vệ tài khoản, vui lòng thử lại sau ${Math.ceil(
        rateCheck.retryAfterSeconds / 60
      )} phút.`,
    };
  }

  // 3. User Lookup (supports username or email)
  const user =
    (await db.users.findByUsername(identifier)) ||
    (await db.users.findByEmail(identifier));

  if (!user || !user.isActive) {
    db.rateLimit.recordFailure(rateLimitKey);
    await db.audit.log({
      action: "LOGIN_FAILED_USER_NOT_FOUND",
      ipAddress: ip,
      details: `Thử đăng nhập tài khoản không tồn tại: ${identifier}`,
      status: "FAILED",
    });

    return {
      success: false,
      error: "Tên đăng nhập hoặc mật khẩu không chính xác.",
    };
  }

  // 4. Check if account is temporarily locked
  if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
    const remainingMin = Math.ceil(
      (new Date(user.lockedUntil).getTime() - Date.now()) / (60 * 1000)
    );
    return {
      success: false,
      error: `Tài khoản tạm thời bị khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${remainingMin} phút.`,
    };
  }

  // 5. Secure Bcrypt Password Comparison
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    db.rateLimit.recordFailure(rateLimitKey);
    const failedAttempts = await db.users.recordLoginFailure(user.id);
    const remainingAttempts = Math.max(0, 5 - failedAttempts);

    await db.audit.log({
      userId: user.id,
      username: user.username,
      action: "LOGIN_FAILED_WRONG_PASSWORD",
      ipAddress: ip,
      details: `Sai mật khẩu lần ${failedAttempts}/5`,
      status: "FAILED",
    });

    if (remainingAttempts === 0) {
      return {
        success: false,
        error: "Bạn đã nhập sai mật khẩu 5 lần. Tài khoản bị khóa trong 15 phút.",
      };
    }

    return {
      success: false,
      error: `Sai tên đăng nhập hoặc mật khẩu. Còn ${remainingAttempts} lần thử trước khi bị khóa tạm thời.`,
    };
  }

  // 6. Login Success: Reset Rate limits & Record audit
  db.rateLimit.reset(rateLimitKey);
  await db.users.recordLoginSuccess(user.id);

  const sessionPayload: UserSession = {
    userId: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    avatarUrl: user.avatarUrl,
  };

  await setSessionCookie(sessionPayload, rememberMe);

  await db.audit.log({
    userId: user.id,
    username: user.username,
    action: "LOGIN_SUCCESS",
    ipAddress: ip,
    details: `Đăng nhập thành công với vai trò ${user.role.toUpperCase()}`,
    status: "SUCCESS",
  });

  return {
    success: true,
    role: user.role,
    redirectTo: user.role === "admin" ? "/admin/exams" : "/dashboard",
  };
}

/**
 * Server Action: Đăng ký tài khoản Thí sinh (Student)
 */
export async function register(formData: FormData) {
  const ip = await getClientIp();
  const rawFullName = formData.get("fullName")?.toString().trim() || "";
  const rawUsername = formData.get("username")?.toString().trim() || "";
  const rawEmail = formData.get("email")?.toString().trim() || "";
  const rawPassword = formData.get("password")?.toString() || "";

  // 1. Zod Validation
  const validation = RegisterSchema.safeParse({
    fullName: rawFullName,
    username: rawUsername,
    email: rawEmail,
    password: rawPassword,
  });

  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Thông tin đăng ký không hợp lệ.",
    };
  }

  const { fullName, username, email, password } = validation.data;

  // 2. Check if username or email is already taken
  const existingUsername = await db.users.findByUsername(username);
  if (existingUsername) {
    return {
      success: false,
      error: "Tên đăng nhập này đã được sử dụng. Vui lòng chọn tên khác.",
    };
  }

  const existingEmail = await db.users.findByEmail(email);
  if (existingEmail) {
    return {
      success: false,
      error: "Email này đã được đăng ký tài khoản. Vui lòng đăng nhập hoặc dùng email khác.",
    };
  }

  // 3. Create Student User with Bcrypt Hash (Salt 12)
  try {
    const newUser = await db.users.create({
      fullName,
      username,
      email,
      password,
      role: "student",
    });

    // 4. Auto Login & Create Session
    const sessionPayload: UserSession = {
      userId: newUser.id,
      username: newUser.username,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
    };

    await setSessionCookie(sessionPayload, false);

    await db.audit.log({
      userId: newUser.id,
      username: newUser.username,
      action: "REGISTER_STUDENT_SUCCESS",
      ipAddress: ip,
      details: `Đăng ký tài khoản thí sinh mới thành công`,
      status: "SUCCESS",
    });

    return {
      success: true,
      redirectTo: "/dashboard",
    };
  } catch (err: any) {
    console.error("Registration error:", err);
    return {
      success: false,
      error: "Không thể tạo tài khoản lúc này. Vui lòng thử lại sau.",
    };
  }
}

/**
 * Server Action: Đăng xuất an toàn
 */
export async function logout() {
  const session = await getCurrentSession();
  const ip = await getClientIp();

  if (session) {
    await db.audit.log({
      userId: session.userId,
      username: session.username,
      action: "LOGOUT",
      details: "Người dùng đăng xuất khỏi hệ thống",
      ipAddress: ip,
      status: "SUCCESS",
    });
  }

  await clearSessionCookie();
  redirect("/");
}

/**
 * Server Action: Lưu kết quả làm bài thi của thí sinh (Được bảo vệ bằng Server-Side Scoring Engine)
 * Tự động tính toán lại điểm số từ server để ngăn chặn học sinh/hacker gửi điểm số giả mạo.
 */
export async function saveExamAttemptAction(data: {
  examId: string;
  examTitle?: string;
  score?: number;
  maxScore?: number;
  percentage?: number;
  sectionScores?: SectionScoreSummary[];
  answers: Record<string, string>;
  durationSeconds: number;
}) {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: "Vui lòng đăng nhập để lưu kết quả thi vào hồ sơ cá nhân." };
  }

  try {
    const { submitExamAction } = await import("./exam");
    const result = await submitExamAction({
      examId: data.examId,
      answers: data.answers,
      durationSeconds: data.durationSeconds,
    });

    return { 
      success: result.success, 
      attemptId: result.attemptId,
      error: result.error 
    };
  } catch (err: any) {
    console.error("Save attempt error:", err);
    return { success: false, error: "Lỗi lưu kết quả thi" };
  }
}

/**
 * Server Action: Cập nhật ảnh đại diện (Avatar) cho tài khoản
 */
export async function updateAvatarAction(avatarUrl: string) {
  const session = await getCurrentSession();
  if (!session) {
    return { success: false, error: "Vui lòng đăng nhập để thay đổi ảnh đại diện." };
  }

  // Prevent large base64 data URLs (>2KB) from bloating the 4KB hsa_auth_session cookie
  if (avatarUrl.startsWith("data:") && avatarUrl.length > 2048) {
    return { success: false, error: "Dung lượng ảnh đại diện vượt quá giới hạn cho phép (tối đa 2KB)." };
  }

  try {
    await db.users.updateAvatar(session.userId, avatarUrl);

    // Dynamic cookie payload update
    const updatedSession: UserSession = {
      ...session,
      avatarUrl,
    };
    await setSessionCookie(updatedSession);

    return { success: true, avatarUrl };
  } catch (err: any) {
    console.error("Update avatar error:", err);
    return { success: false, error: "Không thể cập nhật ảnh đại diện lúc này." };
  }
}

