import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getCurrentSession } from "@/lib/auth";

const LESSONS_DIR = path.join(process.cwd(), "src", "data", "lessons");
const BACKUP_DIR = path.join(process.cwd(), "src", "data", "lessons", ".backups");

// GET — Read lesson content
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const { id } = await params;
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
      return NextResponse.json({ error: "Invalid lesson ID format" }, { status: 400 });
    }

    const filePath = path.join(LESSONS_DIR, `${id}.lesson.md`);

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const content = fs.readFileSync(filePath, "utf-8");
    const stat = fs.statSync(filePath);

    return NextResponse.json({
      id,
      content,
      lastModified: stat.mtime.toISOString(),
      sizeBytes: stat.size,
    });
  } catch (error) {
    console.error("Error reading lesson:", error);
    return NextResponse.json({ error: "Failed to read lesson" }, { status: 500 });
  }
}

// PUT — Save lesson content (with automatic backup)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const { id } = await params;
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
      return NextResponse.json({ error: "Invalid lesson ID format" }, { status: 400 });
    }

    const filePath = path.join(LESSONS_DIR, `${id}.lesson.md`);
    const body = await request.json();
    const { content } = body;

    if (typeof content !== "string") {
      return NextResponse.json({ error: "Content must be a string" }, { status: 400 });
    }

    // Create backup before overwriting
    if (fs.existsSync(filePath)) {
      if (!fs.existsSync(BACKUP_DIR)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
      }
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const backupPath = path.join(BACKUP_DIR, `${id}_${timestamp}.lesson.md`);
      fs.copyFileSync(filePath, backupPath);

      // Keep only the latest 20 backups per lesson
      const allBackups = fs.readdirSync(BACKUP_DIR)
        .filter((f) => f.startsWith(`${id}_`) && f.endsWith(".lesson.md"))
        .sort()
        .reverse();

      if (allBackups.length > 20) {
        for (const old of allBackups.slice(20)) {
          fs.unlinkSync(path.join(BACKUP_DIR, old));
        }
      }
    }

    // Write the new content
    fs.writeFileSync(filePath, content, "utf-8");
    const stat = fs.statSync(filePath);

    return NextResponse.json({
      success: true,
      id,
      lastModified: stat.mtime.toISOString(),
      sizeBytes: stat.size,
    });
  } catch (error) {
    console.error("Error saving lesson:", error);
    return NextResponse.json({ error: "Failed to save lesson" }, { status: 500 });
  }
}

// POST — Create a new lesson
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const { id } = await params;
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
      return NextResponse.json({ error: "Invalid lesson ID format" }, { status: 400 });
    }

    const filePath = path.join(LESSONS_DIR, `${id}.lesson.md`);

    if (fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Lesson already exists" }, { status: 409 });
    }

    const body = await request.json();
    const title = body.title || "Bài học mới";

    const template = `---
lesson_id: ${id}
version: 1.0.0
status: draft
provenance: INTERNAL
copyright_review_required: false
estimated_minutes: 10
owner: admin
---

# ${title}

[mentor_note: Bắt đầu soạn nội dung bài học tại đây.]

[skill: skill_id_here | Tên kỹ năng]

## MỤC ĐẦU TIÊN

Nội dung bài học...

## KIỂM TRA NGAY

[checkpoint: chk_${id}_01 | instant_feedback]

## BƯỚC TIẾP THEO

[next_lesson: lesson_id_here | Mô tả bài kế tiếp.]
`;

    fs.writeFileSync(filePath, template, "utf-8");
    const stat = fs.statSync(filePath);

    return NextResponse.json({
      success: true,
      id,
      lastModified: stat.mtime.toISOString(),
      sizeBytes: stat.size,
    }, { status: 201 });
  } catch (error) {
    console.error("Error creating lesson:", error);
    return NextResponse.json({ error: "Failed to create lesson" }, { status: 500 });
  }
}
