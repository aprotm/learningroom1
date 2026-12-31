"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Eye,
  Globe,
  Clock,
  AlertTriangle,
  FileX,
  Ban,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

export interface DrawerSecurityIncident {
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

export type IncidentResolutionAction = "BAN_USER" | "WARN_USER" | "INVALIDATE_EXAM" | "DISMISS";

interface IncidentDetailDrawerProps {
  incident: DrawerSecurityIncident | null;
  anomalyLabel: string;
  severityLabel: string;
  severityBadgeClass: string;
  statusLabel: string;
  statusBadgeClass: string;
  action: IncidentResolutionAction | null;
  onActionChange: (action: IncidentResolutionAction) => void;
  reason: string;
  onReasonChange: (value: string) => void;
  actionLoading: boolean;
  onSubmit: () => void;
  onInspectStudent: (incident: DrawerSecurityIncident) => void;
  onClose: () => void;
  formatTimestamp: (iso: string) => string;
}

const ACTION_OPTIONS: Array<{
  key: IncidentResolutionAction;
  label: string;
  defaultNote: string;
  icon: React.ComponentType<{ className?: string }>;
  activeClass: string;
}> = [
  {
    key: "WARN_USER",
    label: "Cảnh cáo",
    defaultNote: "Đã gửi cảnh cáo vi phạm quy chế phòng thi.",
    icon: AlertTriangle,
    activeClass: "bg-[#FBF2EE] text-[#9A4326] border-[#9A4326]",
  },
  {
    key: "INVALIDATE_EXAM",
    label: "Hủy bài thi",
    defaultNote: "Hủy kết quả bài thi do dấu hiệu gian lận rõ ràng.",
    icon: FileX,
    activeClass: "bg-[#F2EFE9] text-[#141413] border-[#141413]",
  },
  {
    key: "BAN_USER",
    label: "Khóa tài khoản",
    defaultNote: "Khóa tài khoản vi phạm nghiêm trọng quy chế thi.",
    icon: Ban,
    activeClass: "bg-[#B4342E] text-white border-[#B4342E]",
  },
  {
    key: "DISMISS",
    label: "Bỏ qua",
    defaultNote: "Xác minh hợp lệ, bỏ qua cảnh báo.",
    icon: CheckCircle2,
    activeClass: "bg-[#ECFDF5] text-[#047857] border-[#047857]",
  },
];

export function IncidentDetailDrawer({
  incident,
  anomalyLabel,
  severityLabel,
  severityBadgeClass,
  statusLabel,
  statusBadgeClass,
  action,
  onActionChange,
  reason,
  onReasonChange,
  actionLoading,
  onSubmit,
  onInspectStudent,
  onClose,
  formatTimestamp,
}: IncidentDetailDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!incident) {
      setEntered(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [incident]);

  if (!mounted || !incident) return null;

  const content = (
    <div
      className={`fixed inset-0 z-[9999] flex justify-end transition-opacity duration-200 ${
        entered ? "opacity-100" : "opacity-0"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="incident-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#141413]/45"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Side Panel (composite-only translateX) */}
      <aside
        className={`relative z-10 w-full max-w-md h-full bg-[#FAF9F5] border-l border-[#E6E2D8] shadow-2xl flex flex-col transition-transform duration-200 ease-out motion-reduce:transition-none ${
          entered ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="shrink-0 px-5 py-4 bg-[#141413] text-[#FAF9F5] flex items-start justify-between gap-3 border-b border-[#292524]">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <ShieldAlert className="w-4 h-4 text-[#FAF9F5] shrink-0" aria-hidden="true" />
              <h2 id="incident-drawer-title" className="text-sm font-serif font-semibold text-white">
                Chi tiết sự cố Anti-Cheat
              </h2>
            </div>
            <p className="text-xs font-mono text-[#D6D3CD] truncate">{incident.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[36px] min-h-[36px] rounded-lg bg-[#292524] hover:bg-[#3F3A36] text-[#FAF9F5] transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
            aria-label="Đóng bảng chi tiết"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Status & Severity */}
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${severityBadgeClass}`}>
              {severityLabel}
            </span>
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#F2EFE9] text-[#141413] border border-[#E6E2D8]">
              {anomalyLabel}
            </span>
            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${statusBadgeClass}`}>
              {statusLabel}
            </span>
          </div>

          {/* Student Summary */}
          <div className="p-4 bg-white border border-[#E6E2D8] rounded-xl space-y-3">
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-[#141413]">{incident.userName}</div>
              <div className="text-xs text-[#57534E]">{incident.userEmail}</div>
            </div>

            {incident.examTitle && (
              <div className="text-xs text-[#57534E] pt-2 border-t border-[#E6E2D8]">
                Bài thi: <strong className="text-[#141413]">{incident.examTitle}</strong>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#57534E]">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                {incident.ipAddress}
              </span>
              {typeof incident.warningCount === "number" && incident.warningCount > 0 && (
                <span className="font-mono font-semibold text-[#9A4326]">
                  {incident.warningCount} lần cảnh báo
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onInspectStudent(incident)}
              className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#FAF9F5] hover:bg-[#ECFDF5] border border-[#E6E2D8] hover:border-[#047857] text-xs font-semibold text-[#141413] hover:text-[#047857] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Quan sát dữ liệu thực của học sinh</span>
            </button>
          </div>

          {/* Evidence */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#57534E]">
              Bằng chứng ghi nhận
            </h3>
            <div className="p-3.5 rounded-xl bg-white border border-[#E6E2D8] text-xs text-[#141413] leading-relaxed">
              {incident.evidence}
            </div>
          </div>

          {/* Compact Timeline */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#57534E]">
              Dòng thời gian sự cố
            </h3>
            <ol className="space-y-2.5 text-xs border-l border-[#E6E2D8] pl-4 ml-1.5">
              <li className="relative space-y-0.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#9A4326] absolute -left-[21px] top-1" aria-hidden="true" />
                <div className="font-semibold text-[#141413]">Hệ thống phát hiện bất thường</div>
                <div className="text-[#57534E] font-mono inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  {formatTimestamp(incident.detectedAt)}
                </div>
              </li>
              {incident.resolvedAt ? (
                <li className="relative space-y-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#047857] absolute -left-[21px] top-1" aria-hidden="true" />
                  <div className="font-semibold text-[#141413]">Đã xử lý: {statusLabel}</div>
                  <div className="text-[#57534E] font-mono">{formatTimestamp(incident.resolvedAt)}</div>
                  {incident.resolutionNote && (
                    <div className="text-[#57534E] pt-0.5">{incident.resolutionNote}</div>
                  )}
                </li>
              ) : (
                <li className="relative space-y-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E6E2D8] border border-[#57534E] absolute -left-[21px] top-1" aria-hidden="true" />
                  <div className="font-medium text-[#57534E]">Đang chờ quản trị viên duyệt</div>
                </li>
              )}
            </ol>
          </div>

          {/* Inline Resolution Controls */}
          {incident.status === "UNRESOLVED" && (
            <div className="space-y-3 pt-3 border-t border-[#E6E2D8]">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#57534E]">
                Biện pháp xử lý
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {ACTION_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isActive = action === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        onActionChange(opt.key);
                        if (!reason.trim()) {
                          onReasonChange(opt.defaultNote);
                        }
                      }}
                      className={`px-3 py-2.5 min-h-[40px] rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                        isActive
                          ? opt.activeClass
                          : "bg-white text-[#141413] border-[#E6E2D8] hover:bg-[#F2EFE9]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="drawer-resolution-reason" className="text-xs font-semibold text-[#141413] block">
                  Biên bản / Ghi chú xử lý (tối thiểu 5 ký tự)
                </label>
                <textarea
                  id="drawer-resolution-reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => onReasonChange(e.target.value)}
                  placeholder="Nhập lý do xử lý để lưu vào nhật ký kiểm toán..."
                  className="w-full p-3 rounded-xl border border-[#E6E2D8] bg-white text-xs text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="shrink-0 px-5 py-3.5 bg-[#F2EFE9] border-t border-[#E6E2D8] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[40px] rounded-xl border border-[#E6E2D8] bg-white text-xs font-semibold text-[#141413] hover:bg-[#FAF9F5] cursor-pointer"
          >
            Đóng
          </button>
          {incident.status === "UNRESOLVED" && (
            <button
              type="button"
              onClick={onSubmit}
              disabled={actionLoading || !action}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-[#047857] hover:bg-[#065F46] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {actionLoading ? "Đang xử lý..." : "Xác nhận áp dụng"}
            </button>
          )}
        </div>
      </aside>
    </div>
  );

  return createPortal(content, document.body);
}
