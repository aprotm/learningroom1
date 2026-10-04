import { NextRequest, NextResponse } from "next/server";
import { uploadToStorage, deleteFromStorage, listStorageObjects } from "@/lib/r2Storage";
import { getCurrentSession, verifyToken } from "@/lib/auth";

// Maximum file size: 10MB (suitable for heavy exam graphics, V-diagrams, and PDFs)
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Allowed MIME types for Cloudflare R2 media storage
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
]);

/**
 * Sanitize filename to prevent directory traversal and invalid S3 keys
 */
function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, ".")
    .toLowerCase();
}

/**
 * Check authentication: either a valid user session or API token
 */
async function checkAuth(req: NextRequest) {
  // 1. Session cookie
  const session = await getCurrentSession();
  if (session) return session;

  // 2. Authorization header (Bearer token)
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const verified = await verifyToken(token);
    if (verified) return verified;
  }

  // 3. Internal API Secret
  const apiKey = req.headers.get("x-api-key");
  const serverKey = process.env.ADMIN_API_KEY || process.env.INTERNAL_API_SECRET;
  if (apiKey && serverKey && apiKey === serverKey) {
    return { userId: "api_system", email: "admin@system.local", role: "admin" as const, name: "System" };
  }

  return null;
}

/**
 * POST /api/upload
 * Upload media/documents directly to Cloudflare R2 (with local fallback)
 */
export async function POST(req: NextRequest) {
  try {
    const user = await checkAuth(req);
    // Allow upload if user is logged in, or in development mode
    if (!user && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để tải lên tệp tin" },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "media";

    if (!file) {
      return NextResponse.json(
        { error: "Không tìm thấy tệp tin cần tải lên" },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `Tệp tin vượt quá dung lượng tối đa cho phép (10MB). Kích thước: ${(file.size / 1024 / 1024).toFixed(2)}MB` },
        { status: 413 }
      );
    }

    // Validate MIME type
    const contentType = file.type || "application/octet-stream";
    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      return NextResponse.json(
        { error: `Định dạng tệp không được hỗ trợ (${contentType}). Chỉ chấp nhận PNG, JPG, WebP, GIF, SVG, PDF.` },
        { status: 415 }
      );
    }

    // Generate unique storage key
    const sanitizedName = sanitizeFileName(file.name || "unnamed_file");
    const cleanFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const key = `${cleanFolder}/${timestamp}_${randomSuffix}_${sanitizedName}`;

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Cloudflare R2 / Local Fallback
    const result = await uploadToStorage({
      buffer,
      key,
      contentType,
    });

    return NextResponse.json({
      success: true,
      url: result.url,
      key: result.key,
      size: result.size,
      contentType,
      provider: result.provider,
    });
  } catch (error: any) {
    console.error("❌ [API /api/upload] Error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi máy chủ khi tải lên tệp tin" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/upload?key=...
 * Delete an object from Cloudflare R2
 */
export async function DELETE(req: NextRequest) {
  try {
    const user = await checkAuth(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key");

    if (!key) {
      return NextResponse.json({ error: "Thiếu tham số 'key'" }, { status: 400 });
    }

    const deleted = await deleteFromStorage(key);
    return NextResponse.json({ success: deleted, key });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Lỗi máy chủ khi xóa tệp tin" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/upload?prefix=...
 * List objects from Cloudflare R2
 */
export async function GET(req: NextRequest) {
  try {
    const user = await checkAuth(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const prefix = searchParams.get("prefix") || undefined;

    const objects = await listStorageObjects(prefix);
    return NextResponse.json({ success: true, count: objects.length, objects });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Lỗi máy chủ khi truy xuất danh sách tệp" },
      { status: 500 }
    );
  }
}
