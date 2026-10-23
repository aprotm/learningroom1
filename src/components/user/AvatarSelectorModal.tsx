"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, Check, Camera, Upload, Sparkles } from "lucide-react";
import { updateAvatarAction } from "@/actions/auth";

export const DEFAULT_MALE_AVATARS = [
  {
    id: "male-1",
    title: "Nam - Phong cách Năng động",
    url: "/avatars/male-1.jpg",
  },
  {
    id: "male-2",
    title: "Nam - Phong cách Trí thức",
    url: "/avatars/male-2.jpg",
  },
];

interface AvatarSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl?: string;
  userFullName: string;
  onAvatarUpdated?: (newUrl: string) => void;
}

export function AvatarSelectorModal({
  isOpen,
  onClose,
  currentAvatarUrl,
  userFullName,
  onAvatarUpdated,
}: AvatarSelectorModalProps) {
  const router = useRouter();
  const [selectedUrl, setSelectedUrl] = useState<string>(currentAvatarUrl || "");
  const [customInput, setCustomInput] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync selectedUrl when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedUrl(currentAvatarUrl || "");
      setError(null);
      setSuccessMsg(null);
    }
  }, [isOpen, currentAvatarUrl]);

  // Handle ESC key & Body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Dung lượng file gốc tối đa là 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const rawData = event.target?.result as string;
      if (!rawData) return;

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const maxDim = 64;
        const width = img.width;
        const height = img.height;

        const minSide = Math.min(width, height);
        const startX = (width - minSide) / 2;
        const startY = (height - minSide) / 2;

        canvas.width = maxDim;
        canvas.height = maxDim;

        if (ctx) {
          ctx.drawImage(img, startX, startY, minSide, minSide, 0, 0, maxDim, maxDim);
          // 64x64 jpeg with 0.65 quality produces ~1-1.5KB base64
          const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.65);
          setSelectedUrl(compressedDataUrl);
          setError(null);
        }
      };
      img.src = rawData;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const result = await updateAvatarAction(selectedUrl);
      if (result.success) {
        setSuccessMsg("Cập nhật ảnh đại diện thành công!");
        if (onAvatarUpdated) {
          onAvatarUpdated(selectedUrl);
        }
        setTimeout(() => {
          onClose();
          router.refresh();
        }, 500);
      } else {
        setError(result.error || "Không thể cập nhật ảnh đại diện.");
      }
    } catch {
      setError("Đã xảy ra lỗi khi lưu ảnh đại diện.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const initialLetter = userFullName.charAt(0).toUpperCase() || "H";

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs p-3 sm:p-4 md:p-6 flex min-h-screen items-center justify-center animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-lg bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3rem)] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Fixed & Always Visible */}
        <div className="shrink-0 px-5 py-4 sm:px-6 sm:py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">Thay đổi Ảnh Đại Diện</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium">Chọn avatar mặc định hoặc tải ảnh từ thiết bị</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 scrollbar-thin">
          {/* Current / Selected Preview */}
          <div className="flex flex-col items-center justify-center text-center py-1">
            <div className="relative group">
              <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-md shadow-blue-500/20 flex items-center justify-center overflow-hidden">
                {selectedUrl ? (
                  <img
                    src={selectedUrl}
                    alt="Preview avatar"
                    className="w-full h-full object-cover rounded-[14px] sm:rounded-[20px]"
                  />
                ) : (
                  <span className="text-2xl sm:text-3xl font-black text-white">{initialLetter}</span>
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-blue-600 text-white shadow-md">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
            </div>
            <p className="text-xs font-extrabold text-slate-800 mt-2.5">{userFullName}</p>
            <p className="text-[11px] text-slate-400">Xem trước hiển thị ở trang cá nhân & Header</p>
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center">
              {successMsg}
            </div>
          )}

          {/* Avatar Options Grid */}
          <div className="space-y-2.5">
            <label className="text-[11px] sm:text-xs font-black uppercase text-slate-500 tracking-wider block">
              1. Chọn Avatar Mặc Định (Nam Thí Sinh HSA)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {DEFAULT_MALE_AVATARS.map((avatar) => {
                const isSelected = selectedUrl === avatar.url;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => setSelectedUrl(avatar.url)}
                    className={`relative p-2 rounded-2xl border transition-all cursor-pointer flex flex-col items-center gap-1.5 group ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                        : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-slate-200/60 shadow-xs relative shrink-0">
                      <img
                        src={avatar.url}
                        alt={avatar.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center">
                          <Check className="w-5 h-5 text-white drop-shadow-md" />
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] sm:text-[11px] font-bold text-slate-700 text-center leading-tight">
                      {avatar.title}
                    </span>
                  </button>
                );
              })}

              {/* Initial Letter Option */}
              <button
                type="button"
                onClick={() => setSelectedUrl("")}
                className={`relative p-2 rounded-2xl border transition-all cursor-pointer flex flex-col items-center gap-1.5 group ${
                  selectedUrl === ""
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                    : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-xs relative shrink-0">
                  {initialLetter}
                  {selectedUrl === "" && (
                    <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center rounded-xl">
                      <Check className="w-5 h-5 text-white drop-shadow-md" />
                    </div>
                  )}
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-700 text-center leading-tight">
                  Avatar Chữ Cái Mặc Định
                </span>
              </button>
            </div>
          </div>

          {/* Custom Upload / URL */}
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <label className="text-[11px] sm:text-xs font-black uppercase text-slate-500 tracking-wider block">
              2. Hoặc Tải Ảnh Riêng Tùy Chỉnh
            </label>
            <div className="flex items-center gap-3">
              <label className="flex-1 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/50 text-slate-600 hover:text-blue-600 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2">
                <Upload className="w-4 h-4" />
                <span>Tải ảnh từ máy tính (JPG/PNG &lt; 3MB)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Custom URL Option */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Dán đường link ảnh (URL)..."
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (customInput.trim()) {
                    setSelectedUrl(customInput.trim());
                    setError(null);
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                Áp dụng
              </button>
            </div>
          </div>
        </div>

        {/* Footer - Fixed & Always Visible */}
        <div className="shrink-0 px-5 py-3.5 sm:px-6 sm:py-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Đang lưu...</span>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Lưu Ảnh Đại Diện</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
