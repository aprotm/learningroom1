"use client";

import React, { useState, useEffect } from "react";
import { X, ZoomIn, ZoomOut, RotateCcw, Maximize2, ImageOff } from "lucide-react";
import { AccessibleDialog } from "@/components/ui/AccessibleDialog";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";

interface ImageLightboxProps {
  src: string;
  alt?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ImageLightbox({ src, alt, isOpen, onClose }: ImageLightboxProps) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  const normalizedSrc = isRenderableImageSrc(src) ? normalizeImageSrc(src) : "";
  const loadError = errorSrc === normalizedSrc;

  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setRotation(0);
    }
  }, [isOpen, normalizedSrc]);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.3, 3.5));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.3, 0.5));
  const handleReset = () => {
    setScale(1);
    setRotation(0);
  };
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  return (
    <AccessibleDialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      variant="fullscreen"
      srOnlyTitle={alt || "Hình ảnh minh họa / Đồ thị bài toán"}
    >
      {/* Top Controls Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between gap-4 text-white z-10 py-2">
        <div className="text-xs sm:text-sm font-bold text-slate-200 truncate">
          {alt || "Hình ảnh minh họa / Đồ thị bài toán"} ({Math.round(scale * 100)}%)
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700 shadow-xl">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Phóng to"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl hover:bg-slate-800 text-slate-200 hover:text-white transition-colors cursor-pointer"
            title="Phóng to (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Thu nhỏ"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl hover:bg-slate-800 text-slate-200 hover:text-white transition-colors cursor-pointer"
            title="Thu nhỏ (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRotate}
            aria-label="Xoay ảnh 90 độ"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl hover:bg-slate-800 text-slate-200 hover:text-white transition-colors cursor-pointer"
            title="Xoay ảnh 90°"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Đặt lại kích thước gốc"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl hover:bg-slate-800 text-slate-200 hover:text-white transition-colors cursor-pointer"
            title="Đặt lại kích thước gốc"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-slate-700 mx-1" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ảnh"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#DC2626] hover:bg-red-700 text-white transition-colors cursor-pointer"
            title="Đóng (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Image Viewport */}
      <div 
        className="flex-1 w-full flex items-center justify-center overflow-auto p-4 select-none cursor-grab active:cursor-grabbing"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      >
        {!normalizedSrc || loadError ? (
          <div className="px-6 py-8 rounded-2xl bg-slate-900/90 border border-slate-700 text-slate-200 flex flex-col items-center gap-2 text-sm font-medium">
            <ImageOff className="w-8 h-8 text-slate-400" aria-hidden="true" />
            <span>Không thể tải hình ảnh</span>
          </div>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={normalizedSrc}
            alt={alt || "Phóng to hình ảnh"}
            onError={() => setErrorSrc(normalizedSrc)}
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg)`,
              transition: "transform 0.15s ease-out",
            }}
            className="w-auto max-h-[82vh] max-w-[92vw] object-contain rounded-2xl shadow-2xl border border-slate-800 bg-white"
          />
        )}
      </div>

      {/* Bottom Hint */}
      <div className="text-xs text-slate-300 pb-2">
        Nhấn <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">ESC</kbd> hoặc nhấp ra ngoài để đóng
      </div>
    </AccessibleDialog>
  );
}
