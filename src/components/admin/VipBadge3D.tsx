"use client";

import React, { useRef, useCallback } from "react";
import { ShieldCheck, Lock, Globe2, Loader2 } from "lucide-react";
import type { VipBankSettings } from "@/lib/vipBankPolicy";

interface VipBadge3DProps {
  size?: "xs" | "sm" | "md";
  label?: string;
  title?: string;
  className?: string;
}

/**
 * 3D embossed metallic gold VIP badge with faceted diamond prism mark.
 * Uses composite-only transform/opacity effects and WCAG AA ink contrast.
 */
export function VipBadge3D({
  size = "sm",
  label = "VIP",
  title = "Câu hỏi thuộc Kho Đề VIP do Admin quản lý",
  className = "",
}: VipBadge3DProps) {
  const sizeClasses =
    size === "xs"
      ? "px-2 py-0.5 text-xs leading-none"
      : size === "md"
      ? "px-3 py-1 text-xs leading-tight"
      : "px-2.5 py-0.5 text-xs leading-tight";

  const iconSize = size === "xs" ? 11 : size === "md" ? 14 : 12;

  return (
    <span className={`hsa-vip-3d-badge ${sizeClasses} ${className}`} title={title}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]"
      >
        <polygon points="12,2 21,9 12,22 3,9" fill="#1C1917" />
        <polygon points="12,2 21,9 12,11" fill="#44403C" />
        <polygon points="12,2 3,9 12,11" fill="#292524" />
        <polygon points="12,11 21,9 12,22" fill="#0C0A09" />
        <polygon points="12,4.5 16.8,9 12,18.2 7.2,9" fill="#FDE047" fillOpacity="0.88" />
        <polygon points="12,4.5 16.8,9 12,10.5" fill="#FFFBEB" fillOpacity="0.92" />
      </svg>
      <span>{label}</span>
    </span>
  );
}

interface VipVaultMedallion3DProps {
  vipCount: number;
  allowInNormalExams: boolean;
}

/**
 * Interactive 3D perspective obsidian-and-gold vault crest for the Admin VIP Bank header.
 */
export function VipVaultMedallion3D({
  vipCount,
  allowInNormalExams,
}: VipVaultMedallion3DProps) {
  const plaqueRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = plaqueRef.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * 16).toFixed(2);
    const ry = (px * 18).toFixed(2);
    el.style.setProperty("--vip-rx", `${rx}deg`);
    el.style.setProperty("--vip-ry", `${ry}deg`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = plaqueRef.current;
    if (!el) return;
    el.style.setProperty("--vip-rx", "4deg");
    el.style.setProperty("--vip-ry", "-6deg");
  }, []);

  return (
    <div
      className="hsa-vip-3d-stage shrink-0"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        ref={plaqueRef}
        className="hsa-vip-3d-plaque w-[88px] h-[88px] rounded-2xl flex flex-col items-center justify-center gap-1 select-none"
        aria-hidden="true"
      >
        <div className="hsa-vip-3d-layer flex flex-col items-center justify-center gap-1">
          <svg
            width="30"
            height="30"
            viewBox="0 0 32 32"
            fill="none"
            className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]"
          >
            <polygon points="16,2 29,12 16,30 3,12" fill="#D4AF37" />
            <polygon points="16,2 29,12 16,14" fill="#FEF08A" />
            <polygon points="16,2 3,12 16,14" fill="#EAB308" />
            <polygon points="16,14 29,12 16,30" fill="#926606" />
            <polygon points="16,14 3,12 16,30" fill="#B4860B" />
            <polygon points="16,7 22,12 16,23 10,12" fill="#FFFBEB" fillOpacity="0.32" />
          </svg>
          <span className="text-xs font-black tracking-[0.12em] text-[#FEF3C7]">
            VIP VAULT
          </span>
          <span className="px-1.5 py-0.5 rounded bg-black/45 border border-[#D4AF37]/40 text-xs font-mono font-bold text-[#FDE047] tabular-nums">
            {vipCount}
          </span>
        </div>
        <span
          className={`absolute top-2 right-2 w-2 h-2 rounded-full ring-2 ring-black/60 ${
            allowInNormalExams ? "bg-emerald-400" : "bg-amber-400"
          }`}
        />
      </div>
    </div>
  );
}

interface VipBankControlBannerProps {
  vipCount: number;
  standardCount: number;
  settings: VipBankSettings;
  saving: boolean;
  onToggleAllowInNormalExams: (nextValue: boolean) => void;
}

/**
 * Shared Admin VIP Vault control panel showing separation between Kho Đề Tổng & Kho Đề VIP
 * and exposing the persistent Admin toggle switch for normal exam distribution.
 */
export function VipBankControlBanner({
  vipCount,
  standardCount,
  settings,
  saving,
  onToggleAllowInNormalExams,
}: VipBankControlBannerProps) {
  const isEnabled = Boolean(settings.allowVipInNormalExams);
  const formattedTime =
    settings.updatedAt && settings.updatedAt !== "1970-01-01T00:00:00.000Z"
      ? new Date(settings.updatedAt).toLocaleString("vi-VN")
      : null;

  return (
    <section
      aria-label="Quản trị Kho Đề VIP"
      className="relative rounded-2xl border-2 border-[#D4AF37]/60 bg-gradient-to-br from-[#FFFDF5] via-[#FFFFFF] to-[#FEF9E7] p-5 shadow-[0_12px_30px_-16px_rgba(120,83,7,0.3)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: 3D Medallion + Info */}
        <div className="flex items-start sm:items-center gap-4">
          <VipVaultMedallion3D
            vipCount={vipCount}
            allowInNormalExams={isEnabled}
          />
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-[#141413] tracking-tight">
                Kho Đề VIP — Khu Vực Quản Trị Độc Quyền
              </h2>
              <VipBadge3D size="sm" label="VIP 3D" />
            </div>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed max-w-2xl">
              Tách biệt hoàn toàn với <strong className="text-[#141413]">Kho Đề Tổng ({standardCount.toLocaleString("vi-VN")} câu)</strong>.
              Mọi câu hỏi trong <strong className="text-[#854D0E]">Kho Đề VIP ({vipCount.toLocaleString("vi-VN")} câu)</strong> chịu quyền quản lý trực tiếp của Admin — bạn có thể gắn hoặc gỡ nhãn VIP từng câu và bật/tắt quyền trộn vào đề thi bình thường ngay tại đây.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold border ${
                  isEnabled
                    ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                    : "bg-[#1C1917] text-[#FEF3C7] border-[#D4AF37]/60"
                }`}
              >
                {isEnabled ? (
                  <>
                    <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Đang cho phép xuất hiện khi thi bình thường</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-[#FDE047]" aria-hidden="true" />
                    <span>Đang khóa khỏi đề thi thường — Chỉ Admin quản lý</span>
                  </>
                )}
              </span>
              {formattedTime && (
                <span className="text-[#78716C] text-xs font-medium">
                  Cập nhật: {formattedTime}
                  {settings.updatedBy ? ` (${settings.updatedBy})` : ""}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Admin Toggle Switch Card */}
        <div className="lg:w-[340px] shrink-0 rounded-xl bg-white border border-[#E6E2D8] p-4 shadow-2xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#141413]">
                <ShieldCheck className="w-4 h-4 text-[#047857] shrink-0" aria-hidden="true" />
                <span>Phân phối vào đề thi bình thường</span>
              </div>
              <p className="text-xs text-[#57534E] leading-snug">
                {isEnabled
                  ? "Học sinh thi thử ngẫu nhiên và luyện tập có thể gặp câu hỏi thuộc Kho Đề VIP."
                  : "Hệ thống sinh đề thi thử & luyện tập sẽ loại bỏ toàn bộ câu thuộc Kho Đề VIP."}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isEnabled}
              aria-label="Cho phép câu hỏi trong Kho Đề VIP xuất hiện khi thi bình thường"
              disabled={saving}
              onClick={() => onToggleAllowInNormalExams(!isEnabled)}
              className={`relative inline-flex h-8 w-14 min-w-[56px] shrink-0 items-center rounded-full border-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                isEnabled
                  ? "bg-[#047857] border-[#047857]"
                  : "bg-[#D6D3CD] border-[#C7C2B8]"
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  isEnabled ? "translate-x-6" : "translate-x-0.5"
                }`}
              >
                {saving && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#047857]" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-xs font-semibold">
            <span className="text-[#57534E]">Trạng thái công tắc:</span>
            <span className={isEnabled ? "text-[#047857] font-bold" : "text-[#9A4326] font-bold"}>
              {saving ? "Đang lưu lên Turso..." : isEnabled ? "BẬT (Hiện khi thi thường)" : "TẮT (Ẩn khi thi thường)"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
