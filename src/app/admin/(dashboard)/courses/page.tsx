import fs from "fs";
import path from "path";
import Link from "next/link";
import {
  BookOpen,
  Edit3,
  Plus,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const LESSONS_DIR = path.join(process.cwd(), "src", "data", "lessons");

interface LessonMeta {
  id: string;
  title: string;
  version: string;
  status: string;
  sizeKB: string;
  lastModified: string;
}

function getLessons(): LessonMeta[] {
  if (!fs.existsSync(LESSONS_DIR)) return [];

  const files = fs.readdirSync(LESSONS_DIR).filter((f) => f.endsWith(".lesson.md"));

  return files.map((filename) => {
    const filePath = path.join(LESSONS_DIR, filename);
    const stat = fs.statSync(filePath);
    const content = fs.readFileSync(filePath, "utf-8");
    const id = filename.replace(".lesson.md", "");

    const titleMatch = content.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1].trim() : id;

    const versionMatch = content.match(/^version:\s*(.+)$/m);
    const version = versionMatch ? versionMatch[1].trim() : "—";

    const statusMatch = content.match(/^status:\s*(.+)$/m);
    const status = statusMatch ? statusMatch[1].trim() : "draft";

    return {
      id,
      title,
      version,
      status,
      sizeKB: (stat.size / 1024).toFixed(1),
      lastModified: stat.mtime.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  });
}

const STATUS_BADGE: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
  staging: {
    bg: "bg-amber-100 text-amber-800",
    text: "Staging",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  published: {
    bg: "bg-emerald-100 text-emerald-800",
    text: "Published",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  draft: {
    bg: "bg-slate-100 text-slate-600",
    text: "Draft",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
};

export default function AdminCoursesPage() {
  const lessons = getLessons();

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-blue-600" />
            Quản lý Bài học (Course)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Chỉnh sửa nội dung bài học trực tiếp trên trình duyệt. Mỗi lần lưu sẽ tự động backup bản cũ.
          </p>
        </div>
        <Link
          href="/admin/courses/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Tạo bài học mới
        </Link>
      </div>

      {/* Lessons Table */}
      {lessons.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-semibold">Chưa có bài học nào</p>
          <p className="text-slate-400 text-sm mt-1">Bấm "Tạo bài học mới" để bắt đầu.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="text-left px-6 py-4 font-black text-xs uppercase tracking-wider text-slate-500">
                  Bài học
                </th>
                <th className="text-left px-4 py-4 font-black text-xs uppercase tracking-wider text-slate-500">
                  Version
                </th>
                <th className="text-left px-4 py-4 font-black text-xs uppercase tracking-wider text-slate-500">
                  Trạng thái
                </th>
                <th className="text-left px-4 py-4 font-black text-xs uppercase tracking-wider text-slate-500">
                  Kích thước
                </th>
                <th className="text-left px-4 py-4 font-black text-xs uppercase tracking-wider text-slate-500">
                  Sửa lần cuối
                </th>
                <th className="text-right px-6 py-4 font-black text-xs uppercase tracking-wider text-slate-500">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => {
                const badge = STATUS_BADGE[lesson.status] || STATUS_BADGE.draft;
                return (
                  <tr
                    key={lesson.id}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-blue-50/40 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{lesson.title}</div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">
                        {lesson.id}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        v{lesson.version}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${badge.bg}`}
                      >
                        {badge.icon}
                        {badge.text}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500 font-medium">
                      {lesson.sizeKB} KB
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500 font-medium">
                      {lesson.lastModified}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/courses/${lesson.id}/edit`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors shadow-xs"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Chỉnh sửa
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
