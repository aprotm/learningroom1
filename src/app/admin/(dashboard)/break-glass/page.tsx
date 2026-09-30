"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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
  ChevronRight,
  ShieldCheck,
  Radio
} from "lucide-react";
import { SystemEmergencyState } from "@/core/services/systemStateService";

export default function BreakGlassPage() {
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
    if (!window.confirm("Xác nhận thu hồi toàn bộ JWT session của người dùng? Tất cả học sinh sẽ phải đăng nhập lại.")) {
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
    <div className="max-w-4xl mx-auto space-y-6 font-sans">
      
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
                  {isEmergencyActive ? "🚨 Trạng Thái Khẩn Cấp Đang Bật" : "Emergency Control Plane"}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black mt-1 tracking-tight">
                Trung Tâm Can Thiệp Khẩn Cấp (Break-Glass)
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
                  <span className="text-[11px] text-slate-500">Khóa truy cập học sinh toàn hệ thống</span>
                </div>
              </div>

              {/* TACTILE SWITCH (Công tắc gạt) */}
              <button
                type="button"
                role="switch"
                aria-checked={state.maintenanceMode}
                disabled={actionLoading !== null}
                onClick={() => handleToggle("TOGGLE_MAINTENANCE", !state.maintenanceMode)}
                className={`w-14 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  state.maintenanceMode 
                    ? "bg-rose-600 focus:ring-rose-500" 
                    : "bg-slate-300 focus:ring-slate-400"
                }`}
                title={state.maintenanceMode ? "Click để Tắt bảo trì" : "Click để Bật bảo trì"}
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out flex items-center justify-center text-[9px] font-black ${
                    state.maintenanceMode 
                      ? "translate-x-6 text-rose-600" 
                      : "translate-x-0 text-slate-400"
                  }`}
                >
                  {state.maintenanceMode ? "ON" : "OFF"}
                </div>
              </button>
            </div>

            {/* Status explanation */}
            <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              state.maintenanceMode
                ? "bg-rose-100 text-rose-900 border border-rose-200"
                : "bg-slate-100 text-slate-700"
            }`}>
              <div className={`w-2 h-2 rounded-full shrink-0 ${
                state.maintenanceMode ? "bg-rose-600 animate-ping" : "bg-emerald-500"
              }`} />
              <span>
                {state.maintenanceMode 
                  ? "🔴 ĐANG BẬT: Học sinh bị chặn truy cập và thấy trang thông báo bảo trì."
                  : "🟢 ĐANG TẮT: Học sinh đăng nhập, làm bài và thi bình thường."}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              {actionLoading === "TOGGLE_MAINTENANCE" ? "Đang cập nhật..." : "Gạt công tắc để Bật / Tắt tức thì"}
            </span>
            <button
              onClick={() => handleToggle("TOGGLE_MAINTENANCE", !state.maintenanceMode)}
              className={`font-bold hover:underline cursor-pointer ${
                state.maintenanceMode ? "text-rose-700" : "text-blue-600"
              }`}
            >
              {state.maintenanceMode ? "Tắt bảo trì ngay" : "Bật bảo trì"}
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
                  {state.pauseSubmissions ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Tạm Dừng Nộp Bài</h3>
                  <span className="text-[11px] text-slate-500">Khóa endpoint nộp bài thi phòng gian lận/lỗi</span>
                </div>
              </div>

              {/* TACTILE SWITCH (Công tắc gạt) */}
              <button
                type="button"
                role="switch"
                aria-checked={state.pauseSubmissions}
                disabled={actionLoading !== null}
                onClick={() => handleToggle("TOGGLE_PAUSE_SUBMISSIONS", !state.pauseSubmissions)}
                className={`w-14 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  state.pauseSubmissions 
                    ? "bg-amber-600 focus:ring-amber-500" 
                    : "bg-slate-300 focus:ring-slate-400"
                }`}
                title={state.pauseSubmissions ? "Click để Mở lại nộp bài" : "Click để Khóa nộp bài"}
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out flex items-center justify-center text-[9px] font-black ${
                    state.pauseSubmissions 
                      ? "translate-x-6 text-amber-600" 
                      : "translate-x-0 text-slate-400"
                  }`}
                >
                  {state.pauseSubmissions ? "ON" : "OFF"}
                </div>
              </button>
            </div>

            {/* Status explanation */}
            <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              state.pauseSubmissions
                ? "bg-amber-100 text-amber-900 border border-amber-200"
                : "bg-slate-100 text-slate-700"
            }`}>
              <div className={`w-2 h-2 rounded-full shrink-0 ${
                state.pauseSubmissions ? "bg-amber-600 animate-ping" : "bg-emerald-500"
              }`} />
              <span>
                {state.pauseSubmissions 
                  ? "🟠 ĐANG BẬT: Thí sinh không thể gửi kết quả bài thi lúc này."
                  : "🟢 ĐANG TẮT: Thí sinh nộp bài và nhận điểm số bình thường."}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 text-[11px]">
              {actionLoading === "TOGGLE_PAUSE_SUBMISSIONS" ? "Đang cập nhật..." : "Gạt công tắc để Bật / Tắt tức thì"}
            </span>
            <button
              onClick={() => handleToggle("TOGGLE_PAUSE_SUBMISSIONS", !state.pauseSubmissions)}
              className={`font-bold hover:underline cursor-pointer ${
                state.pauseSubmissions ? "text-amber-700" : "text-blue-600"
              }`}
            >
              {state.pauseSubmissions ? "Mở lại nộp bài" : "Khóa nộp bài"}
            </button>
          </div>
        </div>

      </div>

      {/* ONE-SHOT ACTION: REVOKE SESSIONS */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <RefreshCcw className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">Thu Hồi Tất Cả Phiên (Revoke All Sessions)</h4>
            <p className="text-xs text-slate-500">
              Hủy toàn bộ JWT token hiện hành, bắt buộc tất cả tài khoản học sinh và giáo viên đăng nhập lại.
            </p>
          </div>
        </div>

        <button
          onClick={handleRevokeSessions}
          disabled={actionLoading !== null}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0 disabled:opacity-50"
        >
          {actionLoading === "REVOKE_ALL_SESSIONS" ? "Đang thu hồi..." : "Thu Hồi Tất Cả Phiên"}
        </button>
      </div>

      {/* Footer Navigation to Audit Trail */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-slate-400" />
          <span>Mọi thay đổi công tắc đều được ghi vĩnh viễn vào nhật ký kiểm toán không thể sửa.</span>
        </div>
        <Link 
          href="/admin/audit" 
          className="font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
        >
          <span>Xem Audit Logs</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

    </div>
  );
}
