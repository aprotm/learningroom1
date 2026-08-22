"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExamSummary } from "@/types/exam";
import { 
  Search, 
  Plus, 
  Trash2, 
  Eye, 
  Upload, 
  FileText, 
  Clock, 
  Layers, 
  BookOpen, 
  AlertCircle,
  CheckCircle2,
  ExternalLink
} from "lucide-react";

export default function AdminExamsPage() {
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/exams");
      if (res.ok) {
        const data = await res.json();
        setExams(data);
      }
    } catch (err) {
      console.error("Error loading exams:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa đề thi: "${title}" không? Hành động này không thể hoàn tác.`)) {
      return;
    }

    try {
      setDeletingId(id);
      const res = await fetch(`/api/exams/${id}`, { method: "DELETE" });
      if (res.ok) {
        setExams(prev => prev.filter(e => e.id !== id));
      } else {
        alert("Có lỗi xảy ra khi xóa đề thi.");
      }
    } catch (err) {
      alert("Lỗi kết nối khi xóa đề thi.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredExams = exams.filter(e => 
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Kho Đề Thi (Question Bank Manager)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý toàn bộ danh mục đề thi HSA, thêm mới, xem trước hoặc đồng bộ từ AI OCR.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/import"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            <Upload className="w-4 h-4" /> Import từ OCR
          </Link>

          <Link
            href="/admin/exams/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs hover:shadow transition-all"
          >
            <Plus className="w-4 h-4" /> Thêm Đề Mới
          </Link>
        </div>
      </div>

      {/* Filter and Search Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm theo tên đề hoặc mã ID..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="text-xs font-semibold text-slate-500">
            Tổng cộng: <strong className="text-slate-900">{filteredExams.length}</strong> đề thi
          </div>
        </div>

        {/* Exams Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-slate-500 uppercase text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Mã Đề (ID)</th>
                <th className="px-6 py-4">Tên Đề Thi</th>
                <th className="px-6 py-4">Phân Loại</th>
                <th className="px-6 py-4">Cấu Trúc</th>
                <th className="px-6 py-4">Thời Lượng</th>
                <th className="px-6 py-4 text-right">Thao Tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">
                    Đang tải danh sách đề thi...
                  </td>
                </tr>
              ) : filteredExams.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    Không tìm thấy đề thi nào.
                  </td>
                </tr>
              ) : (
                filteredExams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-700">
                      {exam.id}
                    </td>

                    <td className="px-6 py-4 font-bold text-slate-900 max-w-xs truncate">
                      {exam.title}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        exam.category === "full"
                          ? "bg-blue-100 text-blue-800"
                          : exam.category === "quantitative"
                          ? "bg-sky-100 text-sky-800"
                          : exam.category === "qualitative"
                          ? "bg-emerald-100 text-emerald-800"
                          : exam.category === "science"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {exam.category === "full" ? "Full 150 câu" : exam.category === "quantitative" ? "Định lượng" : exam.category === "qualitative" ? "Định tính" : exam.category === "science" ? "Khoa học" : "Tiếng Anh"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {exam.sectionsCount} phần • {exam.totalQuestions} câu
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-700">
                      {exam.durationMinutes} phút
                    </td>

                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      <Link
                        href={`/exam/${exam.id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold transition-colors shadow-xs"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500" /> Xem thử
                      </Link>

                      <button
                        type="button"
                        disabled={deletingId === exam.id}
                        onClick={() => handleDelete(exam.id, exam.title)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold transition-colors shadow-xs disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-600" /> Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
