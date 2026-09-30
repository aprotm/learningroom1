import { Metadata } from "next";
import { auditRepository } from "@/adapters/jsonAuditRepository";
import { 
  History, 
  ShieldCheck, 
  AlertTriangle, 
  User, 
  HelpCircle, 
  FileText, 
  Search,
  Filter,
  CheckCircle2,
  Clock
} from "lucide-react";

export const metadata: Metadata = {
  title: "Nhật Ký Kiểm Toán (Audit Logs) | HSA Master Admin",
  description: "Lịch sử append-only mọi hành động quản trị hệ thống HSA Master",
};

export const dynamic = "force-dynamic";

export default async function AuditLogsPage() {
  const logs = await auditRepository.query({ limit: 100 });

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900"></span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Nhật Ký Kiểm Toán Hệ Thống (Audit Trail)
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Ghi nhận toàn bộ thao tác thêm, sửa, xuất bản, và can thiệp bảo mật (Append-Only Invariant).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{logs.length} Bản Ghi Gần Nhất</span>
          </span>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Thời Gian</th>
                <th className="py-3 px-4">Người Thực Hiện</th>
                <th className="py-3 px-4">Hành Động</th>
                <th className="py-3 px-4">Đối Tượng</th>
                <th className="py-3 px-4">Lý Do / Nội Dung</th>
                <th className="py-3 px-4 text-right">Chi Tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Chưa có sự kiện kiểm toán nào được ghi nhận.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const isDenied = log.action.endsWith("_DENIED") || log.action.endsWith("_BLOCKED");
                  const isSuccess = !isDenied;

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{log.timestamp ? new Date(log.timestamp).toLocaleString("vi-VN") : "Gần đây"}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800">{log.actorEmail || log.actorId || "admin"}</div>
                        <span className="text-[10px] text-purple-700 font-semibold uppercase">{log.actorRole || "super_admin"}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          isDenied 
                            ? "bg-rose-50 text-rose-700 border border-rose-200/80" 
                            : "bg-blue-50 text-blue-700 border border-blue-200/80"
                        }`}>
                          {log.action || "SYSTEM_EVENT"}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-700">{(log.targetType || "SYSTEM").toUpperCase()}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{log.targetId || "-"}</span>
                      </td>

                      <td className="py-3 px-4 max-w-xs truncate text-slate-600">
                        {log.reason || "Thao tác quản trị hệ thống"}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                          {log.id ? log.id.substring(0, 14) : "aud-0000000000"}...
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
