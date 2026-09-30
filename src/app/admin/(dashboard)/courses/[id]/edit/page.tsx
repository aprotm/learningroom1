import fs from "fs";
import path from "path";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { LessonEditorClient } from "@/components/admin/LessonEditorClient";

const LESSONS_DIR = path.join(process.cwd(), "src", "data", "lessons");

interface EditLessonPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditLessonPage({ params }: EditLessonPageProps) {
  const { id } = await params;
  const filePath = path.join(LESSONS_DIR, `${id}.lesson.md`);

  let content = "";
  let lastModified = new Date().toISOString();

  if (fs.existsSync(filePath)) {
    content = fs.readFileSync(filePath, "utf-8");
    const stat = fs.statSync(filePath);
    lastModified = stat.mtime.toISOString();
  } else {
    content = `---\nlesson_id: ${id}\nversion: 1.0.0\nstatus: draft\n---\n\n# Bài học mới\n\nNội dung bài học...`;
  }

  // Extract title for breadcrumb
  const titleMatch = content.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : id;

  return (
    <div className="max-w-none -mx-4 sm:-mx-8 -my-8 p-4 sm:p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3 mb-4">
        <Link
          href="/admin/courses"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Danh sách bài học
        </Link>
        <span className="text-slate-300">/</span>
        <h1 className="text-sm font-black text-slate-900 truncate max-w-md">
          {title}
        </h1>
      </div>

      {/* Editor */}
      <LessonEditorClient
        lessonId={id}
        initialContent={content}
        initialLastModified={lastModified}
      />
    </div>
  );
}
