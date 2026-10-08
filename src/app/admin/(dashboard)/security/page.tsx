"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Lock, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  Eye, 
  Radio, 
  RefreshCw, 
  Activity,
  Zap,
  Globe,
  Ban
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BreakGlassPanel } from "@/components/admin/BreakGlassPanel";

interface SecurityIncident {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  examId?: string;
  examTitle?: string;
  anomalyType: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  evidence: string;
  ipAddress: string;
  status: "UNRESOLVED" | "RESOLVED_BANNED" | "RESOLVED_WARNED" | "RESOLVED_INVALIDATED" | "DISMISSED";
  detectedAt: string;
  resolutionNote?: string;
}

interface SecurityTelemetry {
  unresolvedCount: number;
  criticalCount: number;
  bannedToday: number;
  integrityScorePercent: number;
}

function SecurityDashboardInner() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<"incidents" | "danger">(
    searchParams.get("tab") === "danger" ? "danger" : "incidents"
  );

  useEffect(() => {
    if (searchParams.get("tab") === "danger") {
      setActiveTab("danger");
    } else {
      setActiveTab("incidents");
    }
  }, [searchParams]);

  const [telemetry, setTelemetry] = useState<SecurityTelemetry | null>(null);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [loading, setLoading] = useState(true);

  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedIncident, setSelectedIncident] = useState<SecurityIncident | null>(null);
  const [resolutionAction, setResolutionAction] = useState<"BAN_USER" | "WARN_USER" | "INVALIDATE_EXAM" | "DISMISS" | null>(null);
  const [resolutionReason, setResolutionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchSecurityData = async () => {
    try {
      const params = new URLSearchParams();
      if (severityFilter !== "ALL") params.set("severity", severityFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/security?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setTelemetry(data.telemetry);
        setIncidents(data.incidents);
      }
    } catch (e) {
      console.error("Error loading security data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
    const interval = setInterval(fetchSecurityData, 10000);
    return () => clearInterval(interval);
  }, [severityFilter, statusFilter]);

  const handleResolveAction = async () => {
    if (!selectedIncident || !resolutionAction) return;
    if (resolutionReason.trim().length < 5) {
      setStatusMsg({ type: "error", text: "Vui lòng nhập ghi chú biên bản xử lý (tối thiểu 5 ký tự)." });
      return;
    }

    setActionLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incidentId: selectedIncident.id,
          resolution: resolutionAction,
          reason: resolutionReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Xử lý sự cố thất bại" });
      } else {
        setStatusMsg({
          type: "success",
          text: `Đã áp dụng biện pháp [${resolutionAction}] cho thí sinh ${selectedIncident.userName}.`,
        });
        setSelectedIncident(null);
        setResolutionAction(null);
        setResolutionReason("");
        await fetchSecurityData();
      }
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-600 flex items-center justify-center text-white shadow-xs">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">Security & Anti-Cheat Center</h1>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full border border-rose-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                Active Anomaly Engine
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Phát hiện gian lận thi cử, cảnh báo nộp bài tốc độ dị thường, rời màn hình thi liên tục và đăng nhập IP bất thường
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={fetchSecurityData}
            variant="outline"
            size="sm"
            className="text-xs font-bold rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Làm mới cảnh báo
          </Button>
        </div>
      </div>

      {/* Tab Switch: Incidents vs Danger Zone */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("incidents")}
          className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "incidents"
              ? "border-rose-600 text-rose-700 font-extrabold"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>Cảnh Báo An Ninh & Anti-Cheat</span>
          {telemetry?.unresolvedCount ? (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-100 text-rose-700 font-extrabold">
              {telemetry.unresolvedCount}
            </span>
          ) : null}
        </button>

        <button
          onClick={() => setActiveTab("danger")}
          className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === "danger"
              ? "border-rose-600 text-rose-700 font-extrabold"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Vùng Nguy Hiểm & Break-Glass</span>
          <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-slate-100 text-slate-600 border border-slate-200">
            Protected
          </span>
        </button>
      </div>

      {activeTab === "danger" ? (
        <BreakGlassPanel isEmbedded />
      ) : (
        <>
          {statusMsg && (
            <div
              className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
                statusMsg.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-rose-50 text-rose-800 border-rose-200"
              }`}
            >
              {statusMsg.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* Security Telemetry KPI Grid */}
          {telemetry && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
                <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">
              Cảnh Báo Chưa Xử Lý
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-rose-700">{telemetry.unresolvedCount}</span>
              <span className="text-xs font-bold text-rose-500">sự cố cần duyệt</span>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">
              Mức Độ Nghiêm Trọng (Critical)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-700">{telemetry.criticalCount}</span>
              <span className="text-xs font-bold text-amber-600">nguy cơ gian lận cao</span>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Tài Khoản Đã Khóa (Banned)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">{telemetry.bannedToday}</span>
              <span className="text-xs font-bold text-slate-400">tài khoản</span>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">
              Độ Toàn Vẹn Đề Thi (Integrity)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-700">{telemetry.integrityScorePercent}%</span>
              <span className="text-xs font-bold text-emerald-600">chuẩn mực ĐHQGHN</span>
            </div>
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase mr-1">Lọc mức độ:</span>
          {["ALL", "CRITICAL", "HIGH", "MEDIUM"].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setSeverityFilter(lvl)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                severityFilter === lvl
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {lvl === "ALL" ? "Tất cả mức độ" : lvl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none"
          >
            <option value="ALL">Tất cả trạng thái xử lý</option>
            <option value="UNRESOLVED">Chưa xử lý (Cần duyệt)</option>
            <option value="RESOLVED_BANNED">Đã khóa tài khoản</option>
            <option value="RESOLVED_WARNED">Đã gửi cảnh cáo</option>
            <option value="RESOLVED_INVALIDATED">Đã hủy kết quả thi</option>
            <option value="DISMISSED">Đã bỏ qua (False Positive)</option>
          </select>
        </div>
      </div>

      {/* Incident Feed Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Thí Sinh Vi Phạm</th>
                <th className="px-6 py-3">Hành Vi Nghi Vấn</th>
                <th className="px-6 py-3 text-center">Mức Độ</th>
                <th className="px-6 py-3">Bằng Chứng Giám Sát</th>
                <th className="px-6 py-3 text-center">Trạng Thái</th>
                <th className="px-6 py-3 text-right">Xử Lý An Ninh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Đang quét dữ liệu giám sát...
                  </td>
                </tr>
              ) : incidents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-emerald-600 font-bold">
                    ✓ Không phát hiện sự cố an ninh hoặc gian lận nào trong phạm vi đã lọc!
                  </td>
                </tr>
              ) : (
                incidents.map((incident) => (
                  <tr key={incident.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3">
                      <span className="font-bold text-slate-900 block">{incident.userName}</span>
                      <span className="text-[11px] text-slate-400 block">{incident.userEmail}</span>
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                        <Globe className="w-3 h-3 text-slate-400" />
                        {incident.ipAddress}
                      </span>
                    </td>

                    <td className="px-6 py-3">
                      <span className="font-bold text-slate-800 block">
                        {incident.anomalyType === "SPEED_ANOMALY"
                          ? "⚡ Tốc độ nộp bài dị thường (Bot)"
                          : incident.anomalyType === "TAB_BLUR_ABUSE"
                          ? "📑 Rời màn hình thi liên tục"
                          : incident.anomalyType === "CONCURRENT_IP_HOPPING"
                          ? "🌐 Đăng nhập IP bất thường"
                          : "🔨 Spam requests nộp bài"}
                      </span>
                      {incident.examTitle && (
                        <span className="text-[11px] text-blue-600 block truncate max-w-xs">{incident.examTitle}</span>
                      )}
                    </td>

                    <td className="px-6 py-3 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          incident.severity === "CRITICAL"
                            ? "bg-rose-100 text-rose-700 border border-rose-300 animate-pulse"
                            : incident.severity === "HIGH"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {incident.severity}
                      </span>
                    </td>

                    <td className="px-6 py-3 max-w-xs text-slate-600 text-[11px] leading-relaxed">
                      {incident.evidence}
                    </td>

                    <td className="px-6 py-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          incident.status === "UNRESOLVED"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : incident.status === "RESOLVED_BANNED"
                            ? "bg-slate-900 text-white"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {incident.status === "UNRESOLVED"
                          ? "Cần xử lý"
                          : incident.status === "RESOLVED_BANNED"
                          ? "Đã Ban Acc"
                          : incident.status === "RESOLVED_WARNED"
                          ? "Đã Cảnh Cáo"
                          : incident.status === "RESOLVED_INVALIDATED"
                          ? "Đã Hủy Điểm"
                          : "Đã Bỏ Qua"}
                      </span>
                    </td>

                    <td className="px-6 py-3 text-right">
                      {incident.status === "UNRESOLVED" ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedIncident(incident);
                              setResolutionAction("BAN_USER");
                              setResolutionReason(`Gian lận: ${incident.evidence}`);
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Khóa tài khoản vĩnh viễn (Ban)"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedIncident(incident);
                              setResolutionAction("INVALIDATE_EXAM");
                              setResolutionReason("Hủy bài thi do vi phạm quy chế giám sát thi thử");
                            }}
                            className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                            title="Hủy kết quả thi"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedIncident(incident);
                              setResolutionAction("WARN_USER");
                              setResolutionReason("Cảnh cáo hành vi chuyển tab / đăng nhập đa thiết bị");
                            }}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                            title="Gửi cảnh cáo học sinh"
                          >
                            <AlertTriangle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedIncident(incident);
                              setResolutionAction("DISMISS");
                              setResolutionReason("Đã xác minh: Sự cố do mạng gián đoạn / False positive");
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title="Bỏ qua cảnh báo"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">Đã giải quyết</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incident Resolution Modal */}
      {selectedIncident && resolutionAction && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600 font-bold">
                <ShieldAlert className="w-5 h-5" />
                <span>
                  {resolutionAction === "BAN_USER"
                    ? "Khóa Tài Khoản (Ban Account)"
                    : resolutionAction === "INVALIDATE_EXAM"
                    ? "Hủy Kết Quả Thi Gian Lận"
                    : resolutionAction === "WARN_USER"
                    ? "Gửi Cảnh Cáo Thí Sinh"
                    : "Bỏ Qua Cảnh Báo (Dismiss)"}
                </span>
              </div>
              <button 
                onClick={() => {
                  setSelectedIncident(null);
                  setResolutionAction(null);
                }} 
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Bạn đang áp dụng chế tài xử lý cho <strong>{selectedIncident.userName}</strong>. Hành động này sẽ được ghi vào Nhật ký kiểm toán an ninh.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Biên bản xử lý / Lý do (Tối thiểu 5 ký tự):
              </label>
              <textarea
                value={resolutionReason}
                onChange={(e) => setResolutionReason(e.target.value)}
                placeholder="Nhập chi tiết căn cứ xử lý..."
                className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 h-24"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedIncident(null);
                  setResolutionAction(null);
                }}
                className="text-xs font-bold rounded-xl"
              >
                Hủy
              </Button>
              <Button
                size="sm"
                onClick={handleResolveAction}
                disabled={actionLoading || resolutionReason.trim().length < 5}
                className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl"
              >
                {actionLoading ? "Đang xử lý..." : "Xác Nhận Xử Lý"}
              </Button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}

export default function AdminSecurityPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-500 font-bold">Đang tải trung tâm an ninh...</div>}>
      <SecurityDashboardInner />
    </Suspense>
  );
}

