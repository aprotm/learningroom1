"use client";

import React, { useState } from "react";
import { FigureItem } from "@/types/exam";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { ZoomIn, Code2, Sparkles, Image as ImageIcon } from "lucide-react";

interface MathFigureProps {
  figure?: FigureItem;
  figureKey?: string;
  className?: string;
}

export function MathFigure({ figure, figureKey, className = "" }: MathFigureProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [showLatexSource, setShowLatexSource] = useState(false);

  // Fallback if figure is missing
  if (!figure) {
    return (
      <span className="inline-block text-xs italic text-slate-400 bg-slate-100/70 px-2 py-0.5 rounded my-1 font-mono">
        (Minh họa {figureKey || "tạm thời"})
      </span>
    );
  }

  const { type, caption, alt_text, src_url, svg_code, latex_code } = figure;
  const effectiveAlt = alt_text || caption || `Hình minh họa ${figure.key}`;

  // Normalize image URL
  const normalizedSrc = src_url
    ? src_url.startsWith("Images/")
      ? `/${src_url}`
      : src_url
    : null;

  // Prepare data URI for SVG if needed for lightbox
  const svgDataUri = svg_code
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg_code)}`
    : null;

  const lightboxSrc = normalizedSrc || svgDataUri || "";

  return (
    <>
      <figure
        className={`my-4 mx-auto w-full max-w-[600px] overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs transition-all ${className}`}
        aria-label={effectiveAlt}
      >
        {/* Figure Content Area */}
        <div className="relative group bg-slate-50/60 overflow-x-auto flex items-center justify-center p-3 sm:p-4 min-h-[160px]">
          {/* Skeleton Loader to prevent CLS */}
          {!isLoaded && !hasError && (type === "crop" || type === "image" || Boolean(normalizedSrc)) && (
            <div className="absolute inset-0 bg-slate-100 flex flex-col items-center justify-center text-slate-600 gap-2 z-0">
              <ImageIcon className="w-6 h-6 stroke-[1.5] text-slate-500" />
              <span className="text-[11px] font-medium text-slate-600">Đang tải hình minh họa...</span>
            </div>
          )}

          {/* Mode 1: Pre-rendered SVG Vector Code */}
          {svg_code ? (
            <button
              type="button"
              data-figure-zoom="true"
              className="relative w-full flex items-center justify-center cursor-zoom-in group/svg bg-transparent border-0 p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md"
              onClick={() => setIsLightboxOpen(true)}
              aria-label={`Phóng to hình minh họa: ${effectiveAlt}`}
              title="Nhấp để phóng to"
            >
              <span
                className="w-full max-h-[360px] flex items-center justify-center [&>svg]:max-w-full [&>svg]:h-auto"
                dangerouslySetInnerHTML={{ __html: svg_code }}
              />
              <span className="absolute bottom-2 right-2 opacity-0 group-hover/svg:opacity-100 group-focus-visible/svg:opacity-100 transition-opacity bg-slate-900/80 text-white px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 shadow-sm backdrop-blur-xs">
                <ZoomIn className="w-3 h-3" /> Phóng to
              </span>
            </button>
          ) : normalizedSrc ? (
            /* Mode 2: Raster or Image Crop */
            <button
              type="button"
              data-figure-zoom="true"
              className="relative cursor-zoom-in group/img flex items-center justify-center w-full bg-transparent border-0 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md"
              onClick={() => setIsLightboxOpen(true)}
              aria-label={`Phóng to hình minh họa: ${effectiveAlt}`}
              title="Nhấp để phóng to"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={normalizedSrc}
                alt={effectiveAlt}
                loading="lazy"
                onLoad={() => setIsLoaded(true)}
                onError={() => {
                  setHasError(true);
                  setIsLoaded(true);
                }}
                className={`max-h-[380px] w-auto max-w-full object-contain rounded-md transition-opacity duration-300 ${
                  isLoaded ? "opacity-100" : "opacity-0"
                }`}
              />

              {hasError && (
                <span className="py-6 px-4 text-center text-xs text-slate-600 flex flex-col items-center gap-1.5">
                  <span className="font-semibold text-[#DC2626]">Không thể tải hình ảnh</span>
                  <span className="text-[11px] text-slate-600 font-mono">{normalizedSrc}</span>
                </span>
              )}

              {/* Hover Zoom Pill */}
              {isLoaded && !hasError && (
                <span className="absolute bottom-2 right-2 opacity-0 group-hover/img:opacity-100 group-focus-visible/img:opacity-100 transition-opacity bg-slate-900/80 text-white px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 shadow-sm backdrop-blur-xs">
                  <ZoomIn className="w-3 h-3" /> Phóng to
                </span>
              )}
            </button>
          ) : type === "tikz" && latex_code ? (
            /* Mode 3: TikZ code provided without compiled SVG/Image */
            <div className="w-full p-4 bg-slate-900 text-slate-200 rounded-lg text-xs">
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800">
                <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Sơ đồ hình học / Đồ thị TikZ</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLatexSource((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded bg-slate-800 transition-colors cursor-pointer"
                >
                  <Code2 className="w-3 h-3" />
                  <span>{showLatexSource ? "Thu gọn TeX" : "Xem mã TikZ"}</span>
                </button>
              </div>

              <div className="text-slate-300 text-[11px] mb-2 leading-relaxed">
                {caption || "Mô hình đồ thị toán học tương ứng với bước suy luận trong lời giải."}
              </div>

              {showLatexSource && (
                <pre className="font-mono text-[10.5px] p-2.5 bg-slate-950 rounded border border-slate-800 text-emerald-300 overflow-x-auto whitespace-pre">
                  {latex_code}
                </pre>
              )}
            </div>
          ) : (
            /* Fallback */
            <div className="py-4 text-xs text-slate-600 italic">
              (Hình minh họa đang cập nhật)
            </div>
          )}
        </div>

        {/* Accessible Caption (<figcaption>) */}
        {caption && (
          <figcaption className="px-3.5 py-2 bg-slate-50 border-t border-slate-100 text-[12px] sm:text-[12.5px] font-medium text-slate-600 text-center flex items-center justify-center gap-1.5">
            <span className="font-bold text-[#2563EB]">Hình:</span>
            <span>{caption}</span>
          </figcaption>
        )}
      </figure>

      {/* Fullscreen Lightbox Zoom Modal */}
      {lightboxSrc && (
        <ImageLightbox
          src={lightboxSrc}
          alt={effectiveAlt}
          isOpen={isLightboxOpen}
          onClose={() => setIsLightboxOpen(false)}
        />
      )}
    </>
  );
}
