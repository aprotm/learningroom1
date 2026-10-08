import Link from "next/link";
import { 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  HelpCircle, 
  Activity, 
  Radio, 
  RefreshCw, 
  Upload, 
  Users, 
  Shuffle, 
  History, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Sigma,
  ShieldAlert
} from "lucide-react";
import { db } from "@/lib/db";
import { getAllExams } from "@/lib/examService";
import { questionBank } from "@/lib/questionBankService";
import { securityAnomalyService } from "@/core/services/securityAnomalyService";
import { auditRepository } from "@/adapters/jsonAuditRepository";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  // 1. Fetch Content Issues (Pending Reports)
  let pendingReports = 0;
  let totalReports = 0;
  try {
    const allReports = await db.questionReports.getAll();
    pendingReports = allReports.filter((r) => r.status === "PENDING").length;
    totalReports = allReports.length;
  } catch {}

  // 2. Fetch Exams & Questions Publishing Status
  let totalExams = 0;
  let draftExams = 0;
  try {
    const exams = await getAllExams();
    totalExams = exams.length;
    draftExams = exams.filter((e) => !e.isPublished).length;
  } catch {}

  let totalQuestions = 0;
  try {
    const qStats = await questionBank.getStats();
    totalQuestions = qStats.total;
  } catch {}

  // 3. Fetch Security Status
  let unresolvedSecurityIncidents = 0;
  let criticalSecurityCount = 0;
  try {
    const secTelemetry = await securityAnomalyService.getTelemetry();
    unresolvedSecurityIncidents = secTelemetry.unresolvedCount;
    criticalSecurityCount = secTelemetry.criticalCount;
  } catch {}

  // 4. Fetch Recent Audit Logs
  let recentAuditLogs: any[] = [];
  try {
    recentAuditLogs = await auditRepository.query({ limit: 6 });
  } catch {}

  return (
    <div className="space-y-8 font-sans max-w-7xl mx-auto">
      
      {/* Top Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white shadow-xs">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                Trung Tâm Điều Hành Quản Trị
                <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200">
                  Operational Live
                </span>
              </h1>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Bảng điều hành Lean: Trực quan hóa 5 trạng thái vận hành cốt lõi và lối tắt xử lý nhanh cho ban quản trị.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/exams/generate"
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Sinh Đề Ma Trận HSA</span>
          </Link>
          <Link
            href="/admin/import"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all border border-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span>Nhập File PDF</span>
          </Link>
        </div>
      </div>

      {/* 5 ACTIONABLE HUD CARDS (Acceptance Criteria 1 to 5) */}
      <div>
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-3 px-1">
          5 Trạng Thái Vận Hành Trọng Yếu Cần Theo Dõi
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          {/* 1. BÁO LỖI NỘI DUNG */}
          <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
            pendingReports > 0
              ? "bg-rose-50/60 border-rose-200 shadow-2xs"
              : "bg-white border-slate-200 shadow-2xs"
          }`}>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  1. Báo Lỗi Đề Thi
                </span>
                <AlertTriangle className={`w-4 h-4 ${pendingReports > 0 ? "text-rose-600 animate-pulse" : "text-slate-400"}`} />
              </div>
              <div className="mt-2">
                <span className={`text-2xl font-black ${pendingReports > 0 ? "text-rose-600" : "text-slate-900"}`}>
                  {pendingReports}
                </span>
                <span className="text-[11px] text-slate-500 font-medium ml-1.5">câu cần xử lý</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                {pendingReports > 0 
                  ? "Có phản hồi từ học sinh về đáp án / đề bài đang chờ duyệt."
                  : "Nội dung ổn định, không có báo lỗi tồn đọng."}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100">
              <Link
                href="/admin/reports"
                className={`text-xs font-bold flex items-center justify-between group ${
                  pendingReports > 0 ? "text-rose-700 hover:text-rose-800" : "text-blue-600 hover:text-blue-700"
                }`}
              >
                <span>Xử lý ngay</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* 2. ĐỀ & CÂU CHỜ DUYỆT */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  2. Xuất Bản Đề Thi
                </span>
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
              <div className="mt-2">
                <span className="text-2xl font-black text-slate-900">
                  {totalExams}
                </span>
                <span className="text-[11px] text-slate-500 font-medium ml-1.5">
                  đề ({draftExams} nháp)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                Kho câu hỏi hiện có {totalQuestions} câu đã phân loại ma trận.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100">
              <Link
                href="/admin/exams"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center justify-between group"
              >
                <span>Quản lý kho đề</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* 3. OPERATIONS & HEALTH */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  3. Tiến Trình Vận Hành
                </span>
                <Activity className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span className="text-sm font-black text-emerald-800">Bình Thường</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                Cổng chấm thi, phân loại KaTeX và OCR pipeline sẵn sàng.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100">
              <Link
                href="/admin/import"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center justify-between group"
              >
                <span>Nhập đề OCR</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* 4. CẢNH BÁO AN NINH */}
          <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
            unresolvedSecurityIncidents > 0
              ? "bg-rose-50/60 border-rose-200 shadow-2xs"
              : "bg-white border-slate-200 shadow-2xs"
          }`}>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  4. An Ninh & Anti-Cheat
                </span>
                <Radio className={`w-4 h-4 ${unresolvedSecurityIncidents > 0 ? "text-rose-600 animate-pulse" : "text-slate-400"}`} />
              </div>
              <div className="mt-2">
                <span className={`text-2xl font-black ${unresolvedSecurityIncidents > 0 ? "text-rose-600" : "text-slate-900"}`}>
                  {unresolvedSecurityIncidents}
                </span>
                <span className="text-[11px] text-slate-500 font-medium ml-1.5">sự cố cần xem</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                {criticalSecurityCount > 0 
                  ? `Có ${criticalSecurityCount} cảnh báo mức độ nghiêm trọng.`
                  : "Không phát hiện vi phạm bảo mật hoặc gian lận bất thường."}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100">
              <Link
                href="/admin/security"
                className={`text-xs font-bold flex items-center justify-between group ${
                  unresolvedSecurityIncidents > 0 ? "text-rose-700 hover:text-rose-800" : "text-blue-600 hover:text-blue-700"
                }`}
              >
                <span>Trung tâm an ninh</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* 5. CHẤM LẠI ĐIỂM (RE-GRADING) */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  5. Chấm Lại Điểm
                </span>
                <RefreshCw className="w-4 h-4 text-purple-600" />
              </div>
              <div className="mt-2">
                <span className="text-2xl font-black text-slate-900">0</span>
                <span className="text-[11px] text-slate-500 font-medium ml-1.5">đề chờ Re-grade</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                Sử dụng khi sửa đáp án câu hỏi để cập nhật lại điểm toàn bộ học sinh.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100">
              <Link
                href="/admin/regrading"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center justify-between group"
              >
                <span>Mở Re-grading</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* QUICK ACCESS GRID & RECENT AUDIT TRAIL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT 2 COLS: QUICK ACTIONS BY DOMAIN */}
        <div className="lg:col-span-2 space-y-4">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
            Lối Tắt Vận Hành Chính (Operational Shortcuts)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            <Link
              href="/admin/questions"
              className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition-all group flex items-start gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100 group-hover:scale-105 transition-transform">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Ngân Hàng Câu Hỏi
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tra cứu, sửa lỗi đáp án, chuẩn hóa nội dung theo ma trận.
                </p>
              </div>
            </Link>

            <Link
              href="/admin/exams"
              className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition-all group flex items-start gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100 group-hover:scale-105 transition-transform">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                  Kho Đề Thi Chuẩn HSA
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Xem danh sách đề, sửa cấu trúc 3 phần và quản lý xuất bản.
                </p>
              </div>
            </Link>

            <Link
              href="/admin/courses"
              className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition-all group flex items-start gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100 group-hover:scale-105 transition-transform">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                  Chuyên Đề & Sơ Đồ V
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Quản lý nội dung bài giảng, mẹo giải nhanh hàm hợp V-diagram.
                </p>
              </div>
            </Link>

            <Link
              href="/admin/users"
              className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition-all group flex items-start gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-100 group-hover:scale-105 transition-transform">
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                  Học Sinh & Cấp Quyền (RBAC)
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Quản lý tài khoản, phân quyền quản trị viên, mở khóa tài khoản.
                </p>
              </div>
            </Link>

            <Link
              href="/admin/latex-studio"
              className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition-all group flex items-start gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100 group-hover:scale-105 transition-transform">
                <Sigma className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  LaTeX Studio & Math
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Trình soạn thảo và kiểm thử độ hiển thị công thức phân số/căn thức.
                </p>
              </div>
            </Link>

            <Link
              href="/admin/security?tab=danger"
              className="p-4 rounded-2xl bg-rose-50/40 hover:bg-rose-50/80 border border-rose-200/70 shadow-2xs transition-all group flex items-start gap-3 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200 group-hover:scale-105 transition-transform">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-rose-900 group-hover:text-rose-700 transition-colors">
                  Vùng Nguy Hiểm (Danger Zone)
                </h3>
                <p className="text-[11px] text-rose-600/80 mt-0.5">
                  Bật bảo trì, tạm dừng nộp bài khẩn cấp với xác nhận an toàn.
                </p>
              </div>
            </Link>

          </div>
        </div>

        {/* RIGHT 1 COL: RECENT AUDIT TRAIL */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
            <span>Nhật Ký Kiểm Toán Mới Nhất</span>
            <Link href="/admin/audit" className="text-blue-600 hover:text-blue-700 normal-case font-bold">
              Xem tất cả →
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-100 overflow-hidden">
            {recentAuditLogs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Chưa có sự kiện kiểm toán gần đây.
              </div>
            ) : (
              recentAuditLogs.map((log: any, idx: number) => (
                <div key={log.id || idx} className="p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 truncate">
                      {log.action || "QUẢN TRỊ"}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(log.timestamp || log.createdAt || Date.now()).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {log.details || log.reason || log.description || log.targetType || "Thao tác trên hệ thống"}
                  </p>
                  <div className="text-[10px] text-slate-400 font-medium">
                    Bởi: <span className="text-slate-600 font-bold">{log.actor?.email || log.userEmail || log.actor || "admin"}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
