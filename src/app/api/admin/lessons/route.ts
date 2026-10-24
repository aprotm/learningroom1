import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getCurrentSession } from "@/lib/auth";

const LESSONS_DIR = path.join(process.cwd(), "src", "data", "lessons");

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    if (!fs.existsSync(LESSONS_DIR)) {
      return NextResponse.json({ lessons: [] });
    }

    const files = fs.readdirSync(LESSONS_DIR).filter((f) => f.endsWith(".lesson.md"));

    const lessons = files.map((filename) => {
      const filePath = path.join(LESSONS_DIR, filename);
      const stat = fs.statSync(filePath);
      const content = fs.readFileSync(filePath, "utf-8");

      // Extract lesson_id from filename
      const id = filename.replace(".lesson.md", "");

      // Extract title from first # heading
      const titleMatch = content.match(/^#\s+(.+)$/m);
      const title = titleMatch ? titleMatch[1].trim() : id;

      // Extract version from frontmatter
      const versionMatch = content.match(/^version:\s*(.+)$/m);
      const version = versionMatch ? versionMatch[1].trim() : "unknown";

      // Extract status from frontmatter
      const statusMatch = content.match(/^status:\s*(.+)$/m);
      const status = statusMatch ? statusMatch[1].trim() : "draft";

      return {
        id,
        filename,
        title,
        version,
        status,
        sizeBytes: stat.size,
        lastModified: stat.mtime.toISOString(),
      };
    });

    return NextResponse.json({ lessons });
  } catch (error) {
    console.error("Error listing lessons:", error);
    return NextResponse.json({ error: "Failed to list lessons" }, { status: 500 });
  }
}
