import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getCurrentSession } from "@/lib/auth";

const LESSONS_DIR = path.join(process.cwd(), "src", "data", "lessons", "emp_chuyen_de");
const TOC_FILE = path.join(LESSONS_DIR, "toc_cache.json");

export async function GET(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const chapter = searchParams.get("chapter");

    if (chapter) {
      const chNum = parseInt(chapter, 10);
      const prefix = `Chuyen_De_${String(chNum).padStart(2, "0")}_`;
      const files = fs.readdirSync(LESSONS_DIR);
      const targetMd = files.find((f) => f.startsWith(prefix) && f.endsWith(".md"));

      if (!targetMd) {
        return NextResponse.json(
          { success: false, error: `Chapter ${chapter} not found` },
          { status: 404 }
        );
      }

      const content = fs.readFileSync(path.join(LESSONS_DIR, targetMd), "utf8");
      return NextResponse.json({
        success: true,
        chapter: chNum,
        filename: targetMd,
        content,
      });
    }

    // Return Table of Contents
    if (fs.existsSync(TOC_FILE)) {
      const toc = JSON.parse(fs.readFileSync(TOC_FILE, "utf8"));
      return NextResponse.json({ success: true, ...toc });
    }

    // Fallback: scan markdown files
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
  } catch (error: any) {
    console.error("Materials API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load materials" },
      { status: 500 }
    );
  }
}
