import Link from "next/link";
import {
  ArrowRight,
  Shuffle,
  Upload,
  Layers,
  Clock,
} from "lucide-react";
import { db } from "@/lib/db";
import { getAllExams } from "@/lib/examService";
import { questionBank } from "@/lib/questionBankService";
import { securityAnomalyService } from "@/core/services/securityAnomalyService";
import { auditRepository } from "@/adapters/jsonAuditRepository";
import { AdminTelemetryLatticeWidget } from "@/components/admin/studio/AdminTelemetryLatticeWidget";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  let pendingReports = 0;
  try {
    const allReports = await db.questionReports.getAll();
    pendingReports = allReports.filter((r) => r.status === "PENDING").length;
  } catch {}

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

  let unresolvedSecurityIncidents = 0;
  try {
    const secTelemetry = await securityAnomalyService.getTelemetry();
    unresolvedSecurityIncidents = secTelemetry.unresolvedCount;
  } catch {}

  let recentAuditLogs: any[] = [];
  try {
    recentAuditLogs = await auditRepository.query({ limit: 6 });
  } catch {}

  const publishedExams = Math.max(0, totalExams - draftExams);
  const statusSentence =
    pendingReports > 0 || unresolvedSecurityIncidents > 0
      ? `Hiện có ${pendingReports} báo lỗi đề thi và ${unresolvedSecurityIncidents} cảnh báo an ninh cần rà soát.`
      : "Toàn bộ hệ thống khảo thí và ngân hàng câu hỏi đang hoạt động bình thường.";

  const telemetryNodes = [
    {
      key: "questions",
      label: "Câu hỏi trong kho",
      value: totalQuestions,
      color: "#047857",
      description: "Đã phân loại ma trận",
    },
    {
      key: "published",
      label: "Đề đã xuất bản",
      value: publishedExams,
      color: "#334155",
      description: "Đang mở cho thí sinh",
    },
    {
      key: "draft",
      label: "Đề bản nháp",
      value: draftExams,
      color: "#C96442",
      description: "Chờ hoàn thiện & duyệt",
    },
    {
      key: "reports",
      label: "Báo lỗi chờ duyệt",
      value: pendingReports,
      color: "#9A4326",
      description: "Phản hồi từ thí sinh",
    },
    {
      key: "security",
      label: "Sự cố an ninh",
      value: unresolvedSecurityIncidents,
      color: "#B4342E",
      description: "Cần xác minh phòng thi",
    },
  ];

  const shortcuts = [
    {
      href: "/admin/studio",
      title: "HSARoom Admin Studio",
      desc: "Duyệt câu hỏi, nạp lô AI, xử lý trạm cách ly và xem 25 chuyên đề.",
    },
    {
      href: "/admin/questions",
      title: "Ngân hàng câu hỏi",
      desc: "Tra cứu, chỉnh sửa đáp án và kiểm định nội dung theo ma trận.",
    },
    {
      href: "/admin/exams",
      title: "Kho đề thi HSA",
      desc: "Quản lý cấu trúc 3 phần thi và trạng thái xuất bản.",
    },
    {
      href: "/admin/courses",
      title: "Chuyên đề bài giảng",
      desc: "Cập nhật nội dung bài học, công thức KaTeX và mô hình 3D.",
    },
    {
      href: "/admin/users",
      title: "Học sinh và phân quyền",
      desc: "Quản lý tài khoản học viên và quyền truy cập nội bộ.",
    },
    {
      href: "/admin/latex-studio",
      title: "LaTeX Studio",
      desc: "Kiểm thử hiển thị công thức phân số, căn thức và đồ thị.",
    },
    {
      href: "/admin/notifications",
      title: "Thông báo hệ thống",
      desc: "Gửi thông báo tới học viên hoặc ban biên tập.",
    },
    {
      href: "/admin/security?tab=danger",
      title: "Vùng nguy hiểm",
      desc: "Kích hoạt bảo trì hoặc tạm dừng nộp bài khẩn cấp.",
      danger: true,
    },
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E6E2D8]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] tracking-[-0.02em]">
            Trung tâm điều hành quản trị
          </h1>
          <p className="text-sm text-[#57534E] mt-1">{statusSentence}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/admin/studio"
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#047857] hover:bg-[#065F46] text-white font-semibold text-xs active:scale-[0.98] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mở Admin Studio</span>
          </Link>
          <Link
            href="/admin/exams/generate"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] font-semibold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
            <span>Sinh đề ma trận</span>
          </Link>
          <Link
            href="/admin/import"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] font-semibold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <Upload className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
            <span>Nhập file PDF</span>
          </Link>
        </div>
      </div>

      {/* 5-Column Hairline Status Strip */}
      <div className="bg-white border border-[#E6E2D8] rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E2D8] overflow-hidden">
        <Link
          href="/admin/reports"
          className="p-4 hover:bg-[#FAF9F5] transition-colors flex flex-col justify-between gap-2"
        >
          <span className="text-xs font-medium text-[#57534E]">Báo lỗi đề thi</span>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`font-mono text-2xl font-semibold tabular-nums ${
                pendingReports > 0 ? "text-[#B4342E]" : "text-[#141413]"
              }`}
            >
              {pendingReports}
            </span>
            <span className="text-xs text-[#57534E]">câu chờ duyệt</span>
          </div>
        </Link>

        <Link
          href="/admin/exams"
          className="p-4 hover:bg-[#FAF9F5] transition-colors flex flex-col justify-between gap-2"
        >
          <span className="text-xs font-medium text-[#57534E]">Kho đề thi</span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold text-[#141413] tabular-nums">
              {totalExams}
            </span>
            <span className="text-xs text-[#57534E]">({draftExams} nháp)</span>
          </div>
        </Link>

        <Link
          href="/admin/questions"
          className="p-4 hover:bg-[#FAF9F5] transition-colors flex flex-col justify-between gap-2"
        >
          <span className="text-xs font-medium text-[#57534E]">Ngân hàng câu hỏi</span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold text-[#047857] tabular-nums">
              {totalQuestions.toLocaleString("vi-VN")}
            </span>
            <span className="text-xs text-[#57534E]">câu hỏi</span>
          </div>
        </Link>

        <Link
          href="/admin/security"
          className="p-4 hover:bg-[#FAF9F5] transition-colors flex flex-col justify-between gap-2"
        >
          <span className="text-xs font-medium text-[#57534E]">An ninh Anti-Cheat</span>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`font-mono text-2xl font-semibold tabular-nums ${
                unresolvedSecurityIncidents > 0 ? "text-[#B4342E]" : "text-[#141413]"
              }`}
            >
              {unresolvedSecurityIncidents}
            </span>
            <span className="text-xs text-[#57534E]">sự cố mở</span>
          </div>
        </Link>

        <Link
          href="/admin/regrading"
          className="p-4 hover:bg-[#FAF9F5] transition-colors flex flex-col justify-between gap-2"
        >
          <span className="text-xs font-medium text-[#57534E]">Chấm lại điểm</span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold text-[#141413] tabular-nums">
              0
            </span>
            <span className="text-xs text-[#57534E]">lô đang chờ</span>
          </div>
        </Link>
      </div>

      {/* Live 3D Knowledge Telemetry */}
      <AdminTelemetryLatticeWidget
        title="Phân bố vận hành theo dữ liệu thực"
        subtitle="Mô hình 3D xoay bằng chuột hoặc chuyển nhanh sang biểu đồ 2D."
        nodes={telemetryNodes}
      />

      {/* Lower Grid: Operational Directory + Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 bg-white border border-[#E6E2D8] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E6E2D8] bg-[#FAF9F5]">
            <h2 className="text-sm font-semibold text-[#141413]">
              Lối tắt vận hành chính
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y divide-[#E6E2D8]">
            {shortcuts.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`p-4 hover:bg-[#FAF9F5] transition-colors flex items-start justify-between gap-3 group sm:odd:border-r sm:odd:border-[#E6E2D8] ${
                  item.danger ? "bg-[#FEF2F2]/40 hover:bg-[#FEF2F2]" : ""
                }`}
              >
                <div className="min-w-0">
                  <h3
                    className={`text-xs sm:text-sm font-semibold ${
                      item.danger ? "text-[#B4342E]" : "text-[#141413] group-hover:text-[#047857]"
                    } transition-colors`}
                  >
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#57534E] mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <ArrowRight
                  className={`w-4 h-4 shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 ${
                    item.danger ? "text-[#B4342E]" : "text-[#78716C] group-hover:text-[#047857]"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E6E2D8] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E6E2D8] bg-[#FAF9F5] flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#141413]">
              Nhật ký kiểm toán mới nhất
            </h2>
            <Link
              href="/admin/audit"
              className="text-xs font-semibold text-[#047857] hover:underline whitespace-nowrap"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="divide-y divide-[#E6E2D8]">
            {recentAuditLogs.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#57534E]">
                Chưa có sự kiện kiểm toán gần đây.
              </div>
            ) : (
              recentAuditLogs.map((log: any, idx: number) => (
                <div key={log.id || idx} className="px-4 py-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#141413] truncate">
                      {log.action || "QUAN_TRI"}
                    </span>
                    <span className="font-mono text-xs text-[#57534E] shrink-0 flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {new Date(log.timestamp || log.createdAt || Date.now()).toLocaleTimeString(
                        "vi-VN",
                        { hour: "2-digit", minute: "2-digit" }
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-[#57534E] truncate">
                    {log.reason || log.details || log.targetType || "Thao tác trên hệ thống"}
                  </p>
                  <p className="text-xs text-[#78716C] truncate">
                    {log.actorEmail || log.actor?.email || log.actor || "admin"}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
