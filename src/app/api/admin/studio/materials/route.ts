import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getCurrentSession } from "@/lib/auth";
import {
  StudioChapterQuerySchema,
  assertSafeChildPath,
  sanitizeStudioError,
} from "@/lib/studioSecurity";

const LESSONS_DIR = path.join(process.cwd(), "src", "data", "lessons", "emp_chuyen_de");
const TOC_FILE = path.join(LESSONS_DIR, "toc_cache.json");

export async function GET(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Chưa xác thực phiên làm việc." },
        { status: 401 }
      );
    }
    if (session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Không đủ quyền quản trị." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const chapter = searchParams.get("chapter");

    if (chapter) {
      const parsedChapter = StudioChapterQuerySchema.safeParse(chapter);
      if (!parsedChapter.success) {
        return NextResponse.json(
          { success: false, error: "Số chuyên đề không hợp lệ." },
          { status: 400 }
        );
      }

      const chNum = parsedChapter.data;
      const prefix = `Chuyen_De_${String(chNum).padStart(2, "0")}_`;
      const files = fs.readdirSync(LESSONS_DIR);
      const targetMd = files.find((f) => f.startsWith(prefix) && f.endsWith(".md"));

      if (!targetMd) {
        return NextResponse.json(
          { success: false, error: `Không tìm thấy chuyên đề ${chNum}.` },
          { status: 404 }
        );
      }

      const safePath = assertSafeChildPath(LESSONS_DIR, targetMd);
      const content = fs.readFileSync(safePath, "utf8");
      return NextResponse.json({
        success: true,
        chapter: chNum,
        filename: targetMd,
        content,
      });
    }

    if (fs.existsSync(TOC_FILE)) {
      const toc = JSON.parse(fs.readFileSync(TOC_FILE, "utf8"));
      return NextResponse.json({ success: true, ...toc });
    }

    const mdFiles = fs.readdirSync(LESSONS_DIR).filter((f) => f.endsWith(".md"));
    const chapters = mdFiles.map((f, idx) => ({
      chapter_number: idx + 1,
      chapter_title: f.replace(/^Chuyen_De_\d+_/, "").replace(/\.md$/, "").replace(/_/g, " "),
      filename: f,
    }));

    return NextResponse.json({
      success: true,
      total_chapters: chapters.length,
      entries: chapters,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: sanitizeStudioError(
          "Materials API Error:",
          error,
          "Không thể tải tài liệu chuyên đề."
        ),
      },
      { status: 500 }
    );
  }
}
