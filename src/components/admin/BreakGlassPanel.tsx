"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  Power, 
  Lock, 
  Unlock,
  RefreshCcw, 
  CheckCircle2, 
  AlertTriangle,
  History,
  Info,
  Radio
} from "lucide-react";
import { SystemEmergencyState } from "@/core/services/systemStateService";

interface BreakGlassPanelProps {
  isEmbedded?: boolean;
}

export function BreakGlassPanel({ isEmbedded = false }: BreakGlassPanelProps) {
  const [state, setState] = useState<SystemEmergencyState>({
    maintenanceMode: false,
    pauseSubmissions: false,
    lastUpdated: new Date().toISOString(),
    updatedBy: "usr-admin-master",
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [customReason, setCustomReason] = useState("");
  const [confirmPrompt, setConfirmPrompt] = useState<string>("");

  const fetchState = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/break-glass");
      if (res.ok) {
        const data = await res.json();
        if (data.state) {
          setState(data.state);
        }
      }
    } catch (e: any) {
      console.error("Error fetching break-glass state:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const handleToggle = async (action: "TOGGLE_MAINTENANCE" | "TOGGLE_PAUSE_SUBMISSIONS", targetEnabled: boolean) => {
    if (targetEnabled && confirmPrompt !== "CONFIRM_BREAK_GLASS") {
      alert("Để kích hoạt chế độ khẩn cấp / nguy hiểm, vui lòng nhập chính xác chuỗi 'CONFIRM_BREAK_GLASS' vào ô xác nhận.");
      return;
    }

    setActionLoading(action);
    setStatusMessage(null);

    // Optimistic UI update
    setState((prev) => ({
      ...prev,
      maintenanceMode: action === "TOGGLE_MAINTENANCE" ? targetEnabled : prev.maintenanceMode,
      pauseSubmissions: action === "TOGGLE_PAUSE_SUBMISSIONS" ? targetEnabled : prev.pauseSubmissions,
    }));

    try {
      const res = await fetch("/api/admin/break-glass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          enabled: targetEnabled,
          reason: customReason.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (data.success && data.state) {
        setState(data.state);
        setStatusMessage({
          type: "success",
          text: data.message || "Thao tác thành công. Đã ghi nhận vào Nhật ký kiểm toán.",
        });
        setConfirmPrompt("");
      } else {
        // Rollback on failure
        await fetchState();
        setStatusMessage({
          type: "error",
          text: data.error || "Thao tác thất bại",
        });
      }
    } catch (err: any) {
      await fetchState();
      setStatusMessage({
        type: "error",
        text: `Lỗi kết nối: ${err.message}`,
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRevokeSessions = async () => {
    if (confirmPrompt !== "CONFIRM_BREAK_GLASS") {
      alert("Để thu hồi toàn bộ phiên làm việc, vui lòng nhập chính xác chuỗi 'CONFIRM_BREAK_GLASS' vào ô xác nhận.");
      return;
    }

    setActionLoading("REVOKE_ALL_SESSIONS");
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/break-glass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REVOKE_ALL_SESSIONS",
          reason: customReason.trim() || "Admin thu hồi tất cả phiên làm việc",
        }),
      });

      const data = await res.json();
      if (data.success) {
        if (data.state) setState(data.state);
        setStatusMessage({
          type: "success",
          text: "Đã thu hồi tất cả phiên đăng nhập thành công.",
        });
        setConfirmPrompt("");
      } else {
        setStatusMessage({ type: "error", text: data.error });
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const isEmergencyActive = state.maintenanceMode || state.pauseSubmissions;

  return (
    <div className="space-y-6 font-sans">
      
      {/* Header Banner */}
      <div className={`p-6 sm:p-7 rounded-3xl border transition-all ${
        isEmergencyActive 
          ? "bg-rose-950 text-white border-rose-600 shadow-xl" 
          : "bg-gradient-to-r from-slate-900 to-indigo-950 text-white border-slate-800 shadow-md"
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${
              isEmergencyActive 
                ? "bg-rose-600/30 border border-rose-500 text-rose-300" 
                : "bg-white/10 border border-white/20 text-indigo-300"
            }`}>
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  isEmergencyActive ? "bg-rose-600 text-white animate-pulse" : "bg-white/20 text-slate-200"
                }`}>
                  {isEmergencyActive ? "🚨 Trạng Thái Khẩn Cấp Đang Bật" : "Danger Zone & Emergency Invariants"}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black mt-1 tracking-tight">
                Vùng Nguy Hiểm & Can Thiệp Khẩn Cấp (Break-Glass)
              </h1>
            </div>
          </div>

          {/* Quick Reset Button if active */}
          {isEmergencyActive && (
            <button
              onClick={() => {
                if (state.maintenanceMode) handleToggle("TOGGLE_MAINTENANCE", false);
                if (state.pauseSubmissions) handleToggle("TOGGLE_PAUSE_SUBMISSIONS", false);
              }}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-rose-700 font-extrabold text-xs transition-all shadow-md shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <Power className="w-3.5 h-3.5" />
              <span>Tắt Tất Cả Khẩn Cấp</span>
            </button>
          )}
        </div>

        <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed font-medium mt-3">
          Công tắc can thiệp tức thì cho các tình huống sự cố hệ thống. Bạn có thể <strong>Bật</strong> để cô lập sự cố và <strong>Tắt</strong> bất kỳ lúc nào để khôi phục hoạt động bình thường. Mọi thao tác đều được tự động lưu vết vào nhật ký kiểm toán.
        </p>
      </div>

      {/* Confirmation Input Bar to prevent accidental clicks */}
      <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Xác nhận an toàn (Nhập &quot;CONFIRM_BREAK_GLASS&quot; để mở khóa công tắc):
          </label>
          <span className="text-[10px] font-mono text-amber-700 font-bold">2-Layer Safe Invariant</span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={confirmPrompt}
            onChange={(e) => setConfirmPrompt(e.target.value)}
            placeholder="Nhập CONFIRM_BREAK_GLASS..."
            className="flex-1 px-3.5 py-1.5 text-xs font-mono rounded-xl border border-amber-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
          <button
            type="button"
            onClick={() => setConfirmPrompt("CONFIRM_BREAK_GLASS")}
            className="px-2.5 py-1 text-[11px] font-bold text-amber-800 bg-amber-200/70 hover:bg-amber-200 rounded-lg cursor-pointer"
          >
            Điền mẫu
          </button>
        </div>
      </div>

      {/* Status Feedback Toast */}
      {statusMessage && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-between gap-3 shadow-sm animate-in fade-in duration-150 ${
          statusMessage.type === "success" 
            ? "bg-emerald-50 text-emerald-900 border border-emerald-200" 
            : "bg-rose-50 text-rose-900 border border-rose-200"
        }`}>
          <div className="flex items-center gap-2">
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button 
            onClick={() => setStatusMessage(null)}
            className="text-[11px] underline opacity-70 hover:opacity-100 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Optional Reason Input Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-700">
            Ghi chú / Lý do can thiệp (Tùy chọn - lưu vào Audit Trail):
          </label>
          <span className="text-[11px] text-slate-400">Tự động điền nếu để trống</span>
        </div>
        <input
          type="text"
          value={customReason}
          onChange={(e) => setCustomReason(e.target.value)}
          placeholder="Ví dụ: Tạm dừng nộp bài để rollback câu hỏi Q1042..."
          className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
        />
      </div>

      {/* Emergency Switch Tiles (Clean Toggles) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* SWITCH 1: MAINTENANCE MODE */}
        <div className={`p-6 rounded-3xl border transition-all flex flex-col justify-between ${
          state.maintenanceMode
            ? "bg-rose-50/70 border-2 border-rose-500 shadow-md"
            : "bg-white border border-slate-200 hover:border-slate-300 shadow-2xs"
        }`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                  state.maintenanceMode ? "bg-rose-600 text-white" : "bg-slate-100 text-slate-600"
                }`}>
                  <Power className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Chế Độ Bảo Trì</h3>
                  <span className="text-[11px] text-slate-500 font-medium">Toàn hệ thống phòng thi</span>
                </div>
              </div>

              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                state.maintenanceMode ? "bg-rose-600 text-white animate-pulse" : "bg-slate-100 text-slate-600"
              }`}>
                {state.maintenanceMode ? "ĐANG BẬT" : "BÌNH THƯỜNG"}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Khóa toàn bộ truy cập của học sinh vào giao diện thi thử và làm bài. Chỉ tài khoản Quản trị viên (Admin) mới có quyền truy cập để kiểm thử và bảo trì.
            </p>
          </div>

          <div className="pt-6">
            <button
              onClick={() => handleToggle("TOGGLE_MAINTENANCE", !state.maintenanceMode)}
              disabled={actionLoading !== null}
              className={`w-full py-2.5 rounded-xl font-extrabold text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                state.maintenanceMode
                  ? "bg-slate-900 hover:bg-slate-800 text-white"
                  : "bg-rose-600 hover:bg-rose-700 text-white"
              } disabled:opacity-50`}
            >
              {actionLoading === "TOGGLE_MAINTENANCE" ? (
                <RefreshCcw className="w-4 h-4 animate-spin" />
              ) : state.maintenanceMode ? (
                <>
                  <Power className="w-4 h-4 text-emerald-400" />
                  <span>Tắt Chế Độ Bảo Trì (Khôi Phục)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4" />
                  <span>Kích Hoạt Bảo Trì Khẩn Cấp</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* SWITCH 2: PAUSE SUBMISSIONS */}
        <div className={`p-6 rounded-3xl border transition-all flex flex-col justify-between ${
          state.pauseSubmissions
            ? "bg-amber-50/70 border-2 border-amber-500 shadow-md"
            : "bg-white border border-slate-200 hover:border-slate-300 shadow-2xs"
        }`}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                  state.pauseSubmissions ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-600"
                }`}>
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Tạm Dừng Nộp Bài</h3>
                  <span className="text-[11px] text-slate-500 font-medium">Hãm tải & đóng băng chấm điểm</span>
                </div>
              </div>

              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                state.pauseSubmissions ? "bg-amber-600 text-white animate-pulse" : "bg-slate-100 text-slate-600"
              }`}>
                {state.pauseSubmissions ? "ĐANG ĐÓNG BĂNG" : "BÌNH THƯỜNG"}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Học sinh vẫn có thể đọc đề và chọn đáp án nhưng hệ thống từ chối ghi nhận nộp bài (trả về mã 503 Retry-After). Dùng khi phát hiện gian lận diện rộng hoặc database bị nghẽn tải.
            </p>
          </div>

          <div className="pt-6">
            <button
              onClick={() => handleToggle("TOGGLE_PAUSE_SUBMISSIONS", !state.pauseSubmissions)}
              disabled={actionLoading !== null}
              className={`w-full py-2.5 rounded-xl font-extrabold text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                state.pauseSubmissions
                  ? "bg-slate-900 hover:bg-slate-800 text-white"
                  : "bg-amber-600 hover:bg-amber-700 text-white"
              } disabled:opacity-50`}
            >
              {actionLoading === "TOGGLE_PAUSE_SUBMISSIONS" ? (
                <RefreshCcw className="w-4 h-4 animate-spin" />
              ) : state.pauseSubmissions ? (
                <>
                  <Unlock className="w-4 h-4 text-emerald-400" />
                  <span>Mở Lại Cổng Nộp Bài</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Đóng Băng Cổng Nộp Bài</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>

      {/* DANGEROUS SECONDARY ACTION: REVOKE ALL SESSIONS */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-extrabold text-slate-900 flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-600" />
            <span>Thu Hồi Toàn Bộ Phiên Làm Việc (Revoke All JWT Sessions)</span>
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Đăng xuất tức thì tất cả học sinh đang trực tuyến. Sử dụng khi nghi ngờ rò rỉ khóa bí mật JWT.
          </p>
        </div>

        <button
          onClick={handleRevokeSessions}
          disabled={actionLoading !== null}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 text-xs font-bold transition-all shrink-0 cursor-pointer disabled:opacity-50"
        >
          {actionLoading === "REVOKE_ALL_SESSIONS" ? "Đang xử lý..." : "Thu hồi tất cả phiên"}
        </button>
      </div>

    </div>
  );
}
