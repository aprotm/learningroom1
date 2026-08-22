import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

/**
 * POST /api/admin/copy-images
 * Body: { sourceDir: string, examId: string }
 * 
 * Copies all images from a local OCR source directory into
 * the Next.js public/exams/{examId}/Images/ folder so they
 * are accessible at /exams/{examId}/Images/{filename}.
 */
export async function POST(req: NextRequest) {
  try {
    const { sourceDir, examId } = await req.json();

    if (!sourceDir || !examId) {
      return NextResponse.json({ error: "sourceDir and examId are required" }, { status: 400 });
    }

    // Sanitize examId to prevent path traversal
    const safeExamId = examId.replace(/[^a-zA-Z0-9_\-]/g, "-");
    const imagesSourcePath = path.join(sourceDir, "Images");
    const publicDestPath = path.join(process.cwd(), "public", "exams", safeExamId, "Images");

    // Verify the source directory exists
    if (!fs.existsSync(imagesSourcePath)) {
      return NextResponse.json({ 
        success: true, 
        copied: 0, 
        message: `No Images folder found at ${imagesSourcePath}` 
      });
    }

    // Create destination directory
    fs.mkdirSync(publicDestPath, { recursive: true });

    // Copy all image files
    const files = fs.readdirSync(imagesSourcePath);
    const imageExts = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"];
    const copiedFiles: string[] = [];

    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (imageExts.includes(ext)) {
        const srcFile = path.join(imagesSourcePath, file);
        const destFile = path.join(publicDestPath, file);
        fs.copyFileSync(srcFile, destFile);
        copiedFiles.push(file);
      }
    }

    return NextResponse.json({
      success: true,
      copied: copiedFiles.length,
      files: copiedFiles,
      publicPath: `/exams/${safeExamId}/Images/`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
