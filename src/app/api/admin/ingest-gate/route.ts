import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { IngestionGateService, PackageInput } from "@/core/services/ingestionGateService";
import { AnswerLeakScanner } from "@/core/services/answerLeakScanner";
import { executeAdminAction } from "@/core/services/adminActionLayer";
import path from "path";
import fs from "fs";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Truy cập bị từ chối: Yêu cầu quyền Quản trị viên" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { action = "VALIDATE_PACKAGE" } = body;

    const actor = {
      id: session.userId || "admin_user",
      email: session.email,
      role: session.role === "admin" ? "super_admin" : (session.role as any),
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    };

    // 1. Quét đơn lẻ một ảnh kiểm tra rò rỉ đáp án
    if (action === "SCAN_IMAGE") {
      const { imagePath, imageBase64, filename } = body;
      if (imageBase64) {
        const buffer = Buffer.from(imageBase64, "base64");
        const result = AnswerLeakScanner.scanImageBuffer(buffer, filename || "upload.png");
        return NextResponse.json({ success: true, result });
      }

      if (imagePath) {
        const result = AnswerLeakScanner.scanFile(imagePath);
        return NextResponse.json({ success: true, result });
      }

      return NextResponse.json(
        { error: "Thiếu dữ liệu ảnh (imagePath hoặc imageBase64)" },
        { status: 400 }
      );
    }

    // 2. Kiểm định toàn diện gói dữ liệu nhập liệu (5 Gates + Leak Scanner)
    if (action === "VALIDATE_PACKAGE" || action === "COMMIT_INGESTION") {
      const { manifest, examBank, imagesDir, imageBuffersBase64, packagePath } = body;

      if (!manifest || !examBank) {
        return NextResponse.json(
          { error: "Gói nhập liệu thiếu manifest hoặc examBank" },
          { status: 400 }
        );
      }

      // Chuẩn bị buffer ảnh nếu gửi dạng base64
      let processedBuffers: Record<string, Buffer> | undefined;
      if (imageBuffersBase64 && typeof imageBuffersBase64 === "object") {
        processedBuffers = {};
        for (const [key, base64Str] of Object.entries(imageBuffersBase64)) {
          processedBuffers[key] = Buffer.from(base64Str as string, "base64");
        }
      }

      // Xác định thư mục ảnh nếu có packagePath
      let resolvedImagesDir = imagesDir;
      if (!resolvedImagesDir && packagePath && fs.existsSync(packagePath)) {
        const candidateDir = path.join(packagePath, "Images");
        if (fs.existsSync(candidateDir)) {
          resolvedImagesDir = candidateDir;
        }
      }

      const pkgInput: PackageInput = {
        manifest,
        examBank,
        imagesDir: resolvedImagesDir,
        imageBuffers: processedBuffers,
      };

      const report = IngestionGateService.validatePackage(pkgInput);

      // Nếu chỉ yêu cầu thẩm định (Dry-run validation)
      if (action === "VALIDATE_PACKAGE") {
        return NextResponse.json({
          success: true,
          report,
        });
      }

      // Nếu yêu cầu nạp chính thức vào ngân hàng đề (COMMIT_INGESTION)
      if (action === "COMMIT_INGESTION") {
        if (!report.passed) {
          return NextResponse.json(
            {
              error: "Gói dữ liệu không vượt qua Cổng Nhập Liệu. Bị cách ly và từ chối nạp.",
              report,
            },
            { status: 422 }
          );
        }

        const adminResult = await executeAdminAction({
          actor,
          requiredPermission: "questions.create",
          actionName: "INGESTION_COMMIT_PACKAGE",
          targetType: "exam",
          targetId: manifest.packageId,
          reason: `Nạp gói đề chuẩn hóa ${manifest.packageId} (${report.actualCount} câu)`,
          input: {
            packageId: manifest.packageId,
            questionCount: report.actualCount,
            subject: manifest.subject,
          },
          handler: async (input) => {
            return {
              result: {
                committed: true,
                packageId: input.packageId,
                totalQuestions: input.questionCount,
              },
              afterState: {
                packageId: input.packageId,
                status: "INGESTED",
                reportId: report.packageId,
              },
              metadata: {
                targetExamType: manifest.targetExamType,
                shaIntegrity: report.checks.sha256ManifestIntegrity.passed,
              },
            };
          },
        });

        if (!adminResult.success) {
          return NextResponse.json({ error: adminResult.error }, { status: 403 });
        }

        return NextResponse.json({
          success: true,
          committed: true,
          report,
          auditEventId: adminResult.auditEventId,
        });
      }
    }

    return NextResponse.json({ error: `Hành động không hợp lệ: ${action}` }, { status: 400 });
  } catch (error: any) {
    console.error("[IngestionGate API Error]:", error);
    return NextResponse.json(
      { error: error?.message || "Lỗi máy chủ nội bộ trong Cổng Nhập Liệu" },
      { status: 500 }
    );
  }
}
