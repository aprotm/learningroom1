"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ShieldAlert,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Radio,
  RefreshCw,
  ScanSearch,
  Globe,
  Ban,
  AlertTriangle,
  FileX,
  X,
} from "lucide-react";
import { BreakGlassPanel } from "@/components/admin/BreakGlassPanel";
import { IncidentDetailDrawer } from "@/components/admin/IncidentDetailDrawer";
import { setViewAsStudent } from "@/components/layout/ViewAsStudentBanner";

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
  warningCount?: number;
  status: "UNRESOLVED" | "RESOLVED_BANNED" | "RESOLVED_WARNED" | "RESOLVED_INVALIDATED" | "DISMISSED";
  detectedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNote?: string;
}

interface SecurityTelemetry {
  unresolvedCount: number;
  criticalCount: number;
  bannedToday: number;
  eventsLast24h: number;
  totalAttemptsScanned: number;
  integrityScorePercent: number;
  lastScannedAt: string;
}

const ANOMALY_LABELS: Record<string, string> = {
  SPEED_ANOMALY: "Nộp bài tốc độ dị thường",
  TAB_BLUR_ABUSE: "Rời màn hình / chuyển tab",
  DEVTOOLS_TAMPER: "Can thiệp DevTools / DOM",
  BRUTE_FORCE_POLLING: "Truy cập / đăng nhập bất thường",
  CONCURRENT_IP_HOPPING: "Đăng nhập nhiều địa chỉ IP",
  SUSPICIOUS_SCORE_LEAP: "Điểm số tăng đột biến",
};

const SEVERITY_STYLES: Record<string, { badge: string; label: string }> = {
  CRITICAL: {
    badge: "bg-[#FEF2F2] text-[#B4342E] border-[#FECACA]",
    label: "Nghiêm trọng",
  },
  HIGH: {
    badge: "bg-[#FBF2EE] text-[#9A4326] border-[#F0D5C8]",
    label: "Mức cao",
  },
  MEDIUM: {
    badge: "bg-[#F2EFE9] text-[#57534E] border-[#E6E2D8]",
    label: "Trung bình",
  },
  LOW: {
    badge: "bg-[#FAF9F5] text-[#57534E] border-[#E6E2D8]",
    label: "Mức thấp",
  },
};

const STATUS_LABELS: Record<string, { label: string; style: string }> = {
  UNRESOLVED: {
    label: "Chờ xử lý",
    style: "bg-[#FEF2F2] text-[#B4342E] border-[#FECACA]",
  },
  RESOLVED_BANNED: {
    label: "Đã khóa tài khoản",
    style: "bg-[#141413] text-[#FAF9F5] border-[#141413]",
  },
  RESOLVED_WARNED: {
    label: "Đã gửi cảnh cáo",
    style: "bg-[#FBF2EE] text-[#9A4326] border-[#F0D5C8]",
  },
  RESOLVED_INVALIDATED: {
    label: "Đã hủy kết quả thi",
    style: "bg-[#F2EFE9] text-[#141413] border-[#E6E2D8]",
  },
  DISMISSED: {
    label: "Đã bỏ qua",
    style: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
  },
};

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function SecurityDashboardInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"incidents" | "danger">(
    searchParams.get("tab") === "danger" ? "danger" : "incidents"
  );

  useEffect(() => {
    setActiveTab(searchParams.get("tab") === "danger" ? "danger" : "incidents");
  }, [searchParams]);

  const [telemetry, setTelemetry] = useState<SecurityTelemetry | null>(null);
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedIncident, setSelectedIncident] = useState<SecurityIncident | null>(null);
  const [resolutionAction, setResolutionAction] = useState<
    "BAN_USER" | "WARN_USER" | "INVALIDATE_EXAM" | "DISMISS" | null
  >(null);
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
        setIncidents(data.incidents || []);
      }
    } catch (e) {
      console.error("Error loading security data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
    const interval = setInterval(fetchSecurityData, 15000);
    return () => clearInterval(interval);
  }, [severityFilter, statusFilter]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedIncident) {
        setSelectedIncident(null);
        setResolutionAction(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIncident]);

  const handleManualScan = async () => {
    setScanning(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SCAN_ANOMALIES" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Quét dữ liệu thất bại" });
      } else {
        setTelemetry(data.telemetry);
        await fetchSecurityData();
        const found = data.scanResult?.newIncidentsCount || 0;
        const scanned = data.scanResult?.attemptsScanned || 0;
        setStatusMsg({
          type: "success",
          text:
            found > 0
              ? `Đã quét ${scanned} bài thi và phát hiện thêm ${found} cảnh báo bất thường.`
              : `Đã quét ${scanned} bài thi thực tế và nhật ký hệ thống: không phát hiện thêm cảnh báo mới.`,
        });
      }
    } catch {
      setStatusMsg({ type: "error", text: "Lỗi kết nối khi quét dữ liệu" });
    } finally {
      setScanning(false);
    }
  };

  const handleResolveAction = async () => {
    if (!selectedIncident || !resolutionAction) return;
    if (resolutionReason.trim().length < 5) {
      setStatusMsg({
        type: "error",
        text: "Vui lòng nhập ghi chú xử lý tối thiểu 5 ký tự.",
      });
      return;
    }

    setActionLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESOLVE_INCIDENT",
          incidentId: selectedIncident.id,
          resolution: resolutionAction,
          reason: resolutionReason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Xử lý sự cố thất bại" });
      } else {
        setStatusMsg({
          type: "success",
          text: `Đã cập nhật trạng thái xử lý cho thí sinh ${selectedIncident.userName}.`,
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

  const handleInspectStudent = (incident: SecurityIncident) => {
    setViewAsStudent({
      id: incident.userId,
      name: incident.userName,
      email: incident.userEmail,
    });
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="p-5 sm:p-8 max-w-7xl mx-auto space-y-6 font-sans text-[#141413]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E6E2D8]">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#9A4326] text-[#FAF9F5] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-serif font-semibold tracking-tight text-[#141413]">
                Trung Tâm Giám Sát Anti-Cheat
              </h1>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                Dữ liệu thời gian thực
              </span>
            </div>
            <p className="text-xs text-[#57534E] mt-1 max-w-2xl">
              Theo dõi tín hiệu rời màn hình từ phòng thi, phát hiện tốc độ nộp bài bất thường và kiểm tra nhật ký truy cập thực tế.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleManualScan}
            disabled={scanning}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#047857] hover:bg-[#065F46] disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
          >
            <ScanSearch className="w-4 h-4" aria-hidden="true" />
            <span>{scanning ? "Đang quét..." : "Quét dữ liệu thi"}</span>
          </button>

          <button
            type="button"
            onClick={fetchSecurityData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <RefreshCw className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E6E2D8]">
        <button
          type="button"
          onClick={() => setActiveTab("incidents")}
          className={`pb-3 px-3 min-h-[44px] text-xs font-semibold transition-colors border-b-2 flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
            activeTab === "incidents"
              ? "border-[#047857] text-[#141413]"
              : "border-transparent text-[#57534E] hover:text-[#141413]"
          }`}
        >
          <Radio className="w-4 h-4 text-[#047857]" aria-hidden="true" />
          <span>Cảnh Báo Anti-Cheat</span>
          {telemetry && telemetry.unresolvedCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#FEF2F2] text-[#B4342E] border border-[#FECACA]">
              {telemetry.unresolvedCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("danger")}
          className={`pb-3 px-3 min-h-[44px] text-xs font-semibold transition-colors border-b-2 flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
            activeTab === "danger"
              ? "border-[#9A4326] text-[#141413]"
              : "border-transparent text-[#57534E] hover:text-[#141413]"
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-[#9A4326]" aria-hidden="true" />
          <span>Vùng Nguy Hiểm &amp; Break-Glass</span>
        </button>
      </div>

      {activeTab === "danger" ? (
        <BreakGlassPanel isEmbedded />
      ) : (
        <div className="space-y-5">
          {statusMsg && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
                statusMsg.type === "success"
                  ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                  : "bg-[#FEF2F2] text-[#B4342E] border-[#FECACA]"
              }`}
            >
              {statusMsg.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* KPI Grid */}
          {telemetry && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 sm:p-5 bg-white border border-[#E6E2D8] rounded-xl space-y-1.5">
                <span className="text-xs font-medium text-[#57534E] block">
                  Cảnh báo chờ xử lý
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-mono font-bold tabular-nums text-[#B4342E]">
                    {telemetry.unresolvedCount}
                  </span>
                  <span className="text-xs text-[#57534E]">sự cố</span>
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-white border border-[#E6E2D8] rounded-xl space-y-1.5">
                <span className="text-xs font-medium text-[#57534E] block">
                  Mức độ nghiêm trọng
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-mono font-bold tabular-nums text-[#9A4326]">
                    {telemetry.criticalCount}
                  </span>
                  <span className="text-xs text-[#57534E]">cần ưu tiên</span>
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-white border border-[#E6E2D8] rounded-xl space-y-1.5">
                <span className="text-xs font-medium text-[#57534E] block">
                  Sự cố trong 24 giờ
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-mono font-bold tabular-nums text-[#141413]">
                    {telemetry.eventsLast24h}
                  </span>
                  <span className="text-xs text-[#57534E]">tín hiệu</span>
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-white border border-[#E6E2D8] rounded-xl space-y-1.5">
                <span className="text-xs font-medium text-[#57534E] block">
                  Độ toàn vẹn phòng thi
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-mono font-bold tabular-nums text-[#047857]">
                    {telemetry.integrityScorePercent}%
                  </span>
                  <span className="text-xs text-[#57534E]">
                    ({telemetry.totalAttemptsScanned} bài đã quét)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Filter Toolbar */}
          <div className="bg-white border border-[#E6E2D8] rounded-xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#57534E] mr-1">Mức độ:</span>
              {[
                { key: "ALL", label: "Tất cả" },
                { key: "CRITICAL", label: "Nghiêm trọng" },
                { key: "HIGH", label: "Cao" },
                { key: "MEDIUM", label: "Trung bình" },
              ].map((lvl) => (
                <button
                  key={lvl.key}
                  type="button"
                  onClick={() => setSeverityFilter(lvl.key)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                    severityFilter === lvl.key
                      ? "bg-[#141413] text-[#FAF9F5] border-[#141413]"
                      : "bg-[#FAF9F5] text-[#57534E] border-[#E6E2D8] hover:text-[#141413]"
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#57534E] mr-1">Trạng thái:</span>
              {[
                { key: "ALL", label: "Tất cả" },
                { key: "UNRESOLVED", label: "Chờ xử lý" },
                { key: "RESOLVED_BANNED", label: "Đã khóa" },
                { key: "DISMISSED", label: "Đã bỏ qua" },
              ].map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setStatusFilter(st.key)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                    statusFilter === st.key
                      ? "bg-[#047857] text-white border-[#047857]"
                      : "bg-[#FAF9F5] text-[#57534E] border-[#E6E2D8] hover:text-[#141413]"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Incidents List */}
          <div className="space-y-3">
            {loading ? (
              <div className="p-10 bg-white border border-[#E6E2D8] rounded-xl text-center text-xs text-[#57534E]">
                Đang tải dữ liệu giám sát an ninh...
              </div>
            ) : incidents.length === 0 ? (
              <div className="p-10 bg-white border border-[#E6E2D8] rounded-xl text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-[#047857] mx-auto" aria-hidden="true" />
                <p className="text-sm font-serif font-semibold text-[#141413]">
                  Không có cảnh báo bất thường trong bộ lọc hiện tại
                </p>
                <p className="text-xs text-[#57534E] max-w-md mx-auto">
                  Các tín hiệu rời tab phòng thi, can thiệp DevTools hoặc bài thi tốc độ bất thường sẽ tự động hiển thị tại đây.
                </p>
              </div>
            ) : (
              incidents.map((inc) => {
                const sev = SEVERITY_STYLES[inc.severity] || SEVERITY_STYLES.LOW;
                const st = STATUS_LABELS[inc.status] || STATUS_LABELS.UNRESOLVED;

                return (
                  <div
                    key={inc.id}
                    onClick={() => {
                      setSelectedIncident(inc);
                      setResolutionAction(inc.status === "UNRESOLVED" ? "WARN_USER" : null);
                      setResolutionReason("");
                    }}
                    className={`p-4 sm:p-5 bg-white border rounded-xl space-y-3.5 transition-colors cursor-pointer ${
                      selectedIncident?.id === inc.id
                        ? "border-[#047857] ring-1 ring-[#047857]/20"
                        : "border-[#E6E2D8] hover:border-[#C8C2B4]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${sev.badge}`}>
                            {sev.label}
                          </span>
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#F2EFE9] text-[#141413] border border-[#E6E2D8]">
                            {ANOMALY_LABELS[inc.anomalyType] || inc.anomalyType}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium border ${st.style}`}>
                            {st.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <h3 className="text-sm font-semibold text-[#141413]">
                            {inc.userName}
                          </h3>
                          <span className="text-xs text-[#57534E]">({inc.userEmail})</span>
                        </div>

                        {inc.examTitle && (
                          <p className="text-xs text-[#57534E]">
                            Bài thi: <span className="font-medium text-[#141413]">{inc.examTitle}</span>
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInspectStudent(inc);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#047857] hover:text-[#047857] text-xs font-semibold text-[#141413] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Quan sát học sinh</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#FAF9F5] border border-[#E6E2D8] text-xs text-[#141413] leading-relaxed">
                      {inc.evidence}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#57534E]">
                      <div className="flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                          {inc.ipAddress}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {formatTimestamp(inc.detectedAt)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedIncident(inc);
                          setResolutionAction(inc.status === "UNRESOLVED" ? "WARN_USER" : null);
                          setResolutionReason("");
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#047857] hover:text-[#047857] text-xs font-semibold text-[#141413] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                      >
                        <span>{inc.status === "UNRESOLVED" ? "Chi tiết & xử lý" : "Xem chi tiết"}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Detail Side Panel (#273) */}
      <IncidentDetailDrawer
        incident={selectedIncident}
        anomalyLabel={
          selectedIncident
            ? ANOMALY_LABELS[selectedIncident.anomalyType] || selectedIncident.anomalyType
            : ""
        }
        severityLabel={
          selectedIncident
            ? (SEVERITY_STYLES[selectedIncident.severity] || SEVERITY_STYLES.LOW).label
            : ""
        }
        severityBadgeClass={
          selectedIncident
            ? (SEVERITY_STYLES[selectedIncident.severity] || SEVERITY_STYLES.LOW).badge
            : ""
        }
        statusLabel={
          selectedIncident
            ? (STATUS_LABELS[selectedIncident.status] || STATUS_LABELS.UNRESOLVED).label
            : ""
        }
        statusBadgeClass={
          selectedIncident
            ? (STATUS_LABELS[selectedIncident.status] || STATUS_LABELS.UNRESOLVED).style
            : ""
        }
        action={resolutionAction}
        onActionChange={setResolutionAction}
        reason={resolutionReason}
        onReasonChange={setResolutionReason}
        actionLoading={actionLoading}
        onSubmit={handleResolveAction}
        onInspectStudent={handleInspectStudent}
        onClose={() => {
          setSelectedIncident(null);
          setResolutionAction(null);
        }}
        formatTimestamp={formatTimestamp}
      />
    </div>
  );
}

export default function SecurityPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-[#57534E]">
          Đang tải Trung tâm Giám sát Anti-Cheat...
        </div>
      }
    >
      <SecurityDashboardInner />
    </Suspense>
  );
}
