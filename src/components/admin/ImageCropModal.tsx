"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { normalizeImageSrc } from "@/lib/utils";
import { 
  Scissors, 
  RotateCw, 
  Check, 
  X, 
  Maximize2, 
  RefreshCw, 
  Sliders, 
  Sparkles,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  AlertTriangle
} from "lucide-react";

interface ImageCropModalProps {
  imageSrc: string;
  isOpen: boolean;
  onClose: () => void;
  onCropComplete: (croppedDataUrl: string) => void;
  title?: string;
}

export function ImageCropModal({
  imageSrc,
  isOpen,
  onClose,
  onCropComplete,
  title = "Cắt Cúp & Chỉnh Sửa Ảnh",
}: ImageCropModalProps) {
  // Original Image Dimensions
  const [naturalWidth, setNaturalWidth] = useState(0);
  const [naturalHeight, setNaturalHeight] = useState(0);

  // Rotation in degrees (0, 90, 180, 270)
  const [rotation, setRotation] = useState(0);

  // Crop Box normalized coordinates (0 to 1)
  // [top, left, width, height] as percentage (0 to 100)
  const [cropBox, setCropBox] = useState({
    x: 0,
    y: 0,
    width: 100,
    height: 100,
  });

  // Margin Sliders for fast trimming (in %)
  const [trimTop, setTrimTop] = useState(0);
  const [trimBottom, setTrimBottom] = useState(0);
  const [trimLeft, setTrimLeft] = useState(0);
  const [trimRight, setTrimRight] = useState(0);

  // Active Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const [dragHandle, setDragHandle] = useState<string | null>(null);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
  const [cropStartBox, setCropStartBox] = useState({ x: 0, y: 0, width: 100, height: 100 });

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [loadError, setLoadError] = useState(false);

  const resolvedSrc = useMemo(() => normalizeImageSrc(imageSrc), [imageSrc]);

  // Reset when opening with new image
  useEffect(() => {
    if (isOpen && imageSrc) {
      setLoadError(false);
      setRotation(0);
      setTrimTop(0);
      setTrimBottom(0);
      setTrimLeft(0);
      setTrimRight(0);
      setCropBox({ x: 0, y: 0, width: 100, height: 100 });
    }
  }, [isOpen, imageSrc]);

  // Sync Margin sliders with Crop Box
  useEffect(() => {
    const x = trimLeft;
    const y = trimTop;
    const width = Math.max(5, 100 - trimLeft - trimRight);
    const height = Math.max(5, 100 - trimTop - trimBottom);
    setCropBox({ x, y, width, height });
  }, [trimTop, trimBottom, trimLeft, trimRight]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setNaturalWidth(img.naturalWidth);
    setNaturalHeight(img.naturalHeight);
  };

  // Quick preset crop actions (e.g. Cut 10% top header text, cut 10% bottom footer)
  const handleQuickTrimTop = (percent: number) => {
    setTrimTop((prev) => Math.min(prev + percent, 80));
  };
  const handleQuickTrimBottom = (percent: number) => {
    setTrimBottom((prev) => Math.min(prev + percent, 80));
  };

  const handleReset = () => {
    setRotation(0);
    setTrimTop(0);
    setTrimBottom(0);
    setTrimLeft(0);
    setTrimRight(0);
    setCropBox({ x: 0, y: 0, width: 100, height: 100 });
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  // Mouse / Touch Dragging on Crop Box Handles
  const handleMouseDown = (e: React.MouseEvent, handle: string) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    setDragHandle(handle);
    setDragStartPos({ x: e.clientX, y: e.clientY });
    setCropStartBox({ ...cropBox });
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const deltaXPercent = ((e.clientX - dragStartPos.x) / rect.width) * 100;
      const deltaYPercent = ((e.clientY - dragStartPos.y) / rect.height) * 100;

      let { x, y, width, height } = cropStartBox;

      if (dragHandle === "move") {
        x = Math.max(0, Math.min(100 - width, cropStartBox.x + deltaXPercent));
        y = Math.max(0, Math.min(100 - height, cropStartBox.y + deltaYPercent));
      } else if (dragHandle === "n") {
        const newY = Math.max(0, Math.min(cropStartBox.y + cropStartBox.height - 5, cropStartBox.y + deltaYPercent));
        height = cropStartBox.y + cropStartBox.height - newY;
        y = newY;
      } else if (dragHandle === "s") {
        height = Math.max(5, Math.min(100 - cropStartBox.y, cropStartBox.height + deltaYPercent));
      } else if (dragHandle === "w") {
        const newX = Math.max(0, Math.min(cropStartBox.x + cropStartBox.width - 5, cropStartBox.x + deltaXPercent));
        width = cropStartBox.x + cropStartBox.width - newX;
        x = newX;
      } else if (dragHandle === "e") {
        width = Math.max(5, Math.min(100 - cropStartBox.x, cropStartBox.width + deltaXPercent));
      } else if (dragHandle === "nw") {
        const newX = Math.max(0, Math.min(cropStartBox.x + cropStartBox.width - 5, cropStartBox.x + deltaXPercent));
        const newY = Math.max(0, Math.min(cropStartBox.y + cropStartBox.height - 5, cropStartBox.y + deltaYPercent));
        width = cropStartBox.x + cropStartBox.width - newX;
        height = cropStartBox.y + cropStartBox.height - newY;
        x = newX;
        y = newY;
      } else if (dragHandle === "ne") {
        const newY = Math.max(0, Math.min(cropStartBox.y + cropStartBox.height - 5, cropStartBox.y + deltaYPercent));
        width = Math.max(5, Math.min(100 - cropStartBox.x, cropStartBox.width + deltaXPercent));
        height = cropStartBox.y + cropStartBox.height - newY;
        y = newY;
      } else if (dragHandle === "sw") {
        const newX = Math.max(0, Math.min(cropStartBox.x + cropStartBox.width - 5, cropStartBox.x + deltaXPercent));
        width = cropStartBox.x + cropStartBox.width - newX;
        height = Math.max(5, Math.min(100 - cropStartBox.y, cropStartBox.height + deltaYPercent));
        x = newX;
      } else if (dragHandle === "se") {
        width = Math.max(5, Math.min(100 - cropStartBox.x, cropStartBox.width + deltaXPercent));
        height = Math.max(5, Math.min(100 - cropStartBox.y, cropStartBox.height + deltaYPercent));
      }

      // Update State & Sliders
      setCropBox({ x, y, width, height });
      setTrimTop(Math.round(y));
      setTrimLeft(Math.round(x));
      setTrimRight(Math.round(Math.max(0, 100 - x - width)));
      setTrimBottom(Math.round(Math.max(0, 100 - y - height)));
    },
    [isDragging, dragHandle, dragStartPos, cropStartBox]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragHandle(null);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Execute Canvas Crop and Return Base64 Image
  const handleApplyCrop = () => {
    const img = imageRef.current;
    if (!img) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle rotation on source
    const isRotated = rotation === 90 || rotation === 270;
    const srcW = isRotated ? img.naturalHeight : img.naturalWidth;
    const srcH = isRotated ? img.naturalWidth : img.naturalHeight;

    // Calculate pixel coordinates in rotated source
    const cropPixelX = (cropBox.x / 100) * srcW;
    const cropPixelY = (cropBox.y / 100) * srcH;
    const cropPixelW = (cropBox.width / 100) * srcW;
    const cropPixelH = (cropBox.height / 100) * srcH;

    canvas.width = Math.max(1, Math.round(cropPixelW));
    canvas.height = Math.max(1, Math.round(cropPixelH));

    // Fill white background for transparent images
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    // Translate to canvas origin offset
    ctx.translate(-cropPixelX, -cropPixelY);

    if (rotation === 90) {
      ctx.translate(srcW, 0);
      ctx.rotate((90 * Math.PI) / 180);
    } else if (rotation === 180) {
      ctx.translate(srcW, srcH);
      ctx.rotate((180 * Math.PI) / 180);
    } else if (rotation === 270) {
      ctx.translate(0, srcH);
      ctx.rotate((270 * Math.PI) / 180);
    }

    ctx.drawImage(img, 0, 0);
    ctx.restore();

    // High Quality Export
    const croppedDataUrl = canvas.toDataURL("image/png", 0.95);
    onCropComplete(croppedDataUrl);
    onClose();
  };

  if (!isOpen || !imageSrc) return null;

  return (
    <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 text-white rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-800 flex flex-col overflow-hidden max-h-[96vh] my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* ===== MODAL HEADER ===== */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-sm">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                {title}
              </h3>
              <p className="text-xs text-slate-400">
                Kéo thả khung cắt hoặc dùng thanh trượt bên phải để loại bỏ chữ thừa / viền thừa.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ===== MODAL BODY ===== */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 custom-scrollbar">
          
          {/* Left / Center: Interactive Canvas / Image Cropper (2 Cols) */}
          <div className="lg:col-span-2 flex flex-col items-center justify-center bg-slate-950 rounded-2xl p-4 border border-slate-800 min-h-[340px] relative select-none">
            
            {/* Quick Helper Badges */}
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
              <span className="text-[11px] font-mono bg-slate-800/90 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700">
                Gốc: {naturalWidth} × {naturalHeight}px
              </span>
              <span className="text-[11px] font-mono bg-blue-900/80 text-blue-200 px-2.5 py-1 rounded-lg border border-blue-700">
                Cắt: {Math.round((cropBox.width / 100) * naturalWidth)} × {Math.round((cropBox.height / 100) * naturalHeight)}px
              </span>
            </div>

            <div className="relative inline-block max-h-[50vh] max-w-full overflow-hidden" ref={containerRef}>
              {loadError ? (
                <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-900/90 rounded-xl border border-rose-800/60 max-w-md my-8">
                  <AlertTriangle className="w-8 h-8 text-rose-400 mb-2" />
                  <p className="font-bold text-sm text-rose-200">Không thể tải ảnh minh họa đề bài</p>
                  <p className="text-xs font-mono text-slate-400 mt-1 max-w-xs break-all">{resolvedSrc}</p>
                  <p className="text-[11px] text-slate-500 mt-2">Vui lòng kiểm tra lại đường dẫn ảnh hoặc dán ảnh mới từ clipboard.</p>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  ref={imageRef}
                  src={resolvedSrc}
                  alt="Source to crop"
                  crossOrigin="anonymous"
                  onLoad={handleImageLoad}
                  onError={() => setLoadError(true)}
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    maxHeight: "48vh",
                    maxWidth: "100%",
                    objectFit: "contain",
                    display: "block",
                  }}
                  className="pointer-events-none rounded-lg"
                />
              )}

              {/* Dark Overlay Outside Crop Box */}
              {/* Top mask */}
              <div
                className="absolute top-0 left-0 right-0 bg-black/60 pointer-events-none"
                style={{ height: `${cropBox.y}%` }}
              />
              {/* Bottom mask */}
              <div
                className="absolute left-0 right-0 bottom-0 bg-black/60 pointer-events-none"
                style={{ height: `${Math.max(0, 100 - cropBox.y - cropBox.height)}%` }}
              />
              {/* Left mask */}
              <div
                className="absolute left-0 bg-black/60 pointer-events-none"
                style={{
                  top: `${cropBox.y}%`,
                  height: `${cropBox.height}%`,
                  width: `${cropBox.x}%`,
                }}
              />
              {/* Right mask */}
              <div
                className="absolute right-0 bg-black/60 pointer-events-none"
                style={{
                  top: `${cropBox.y}%`,
                  height: `${cropBox.height}%`,
                  width: `${Math.max(0, 100 - cropBox.x - cropBox.width)}%`,
                }}
              />

              {/* Interactive Crop Box Rectangle */}
              <div
                className="absolute border-2 border-blue-400 bg-blue-500/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] cursor-move transition-shadow"
                style={{
                  top: `${cropBox.y}%`,
                  left: `${cropBox.x}%`,
                  width: `${cropBox.width}%`,
                  height: `${cropBox.height}%`,
                }}
                onMouseDown={(e) => handleMouseDown(e, "move")}
              >
                {/* Rule of Thirds Grid Lines */}
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-40">
                  <div className="border-r border-b border-blue-300 border-dashed" />
                  <div className="border-r border-b border-blue-300 border-dashed" />
                  <div className="border-b border-blue-300 border-dashed" />
                  <div className="border-r border-b border-blue-300 border-dashed" />
                  <div className="border-r border-b border-blue-300 border-dashed" />
                  <div className="border-b border-blue-300 border-dashed" />
                  <div className="border-r border-blue-300 border-dashed" />
                  <div className="border-r border-blue-300 border-dashed" />
                  <div />
                </div>

                {/* 8 Resize Handles */}
                <div
                  className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-xs absolute -top-1.5 -left-1.5 cursor-nwse-resize shadow-md"
                  onMouseDown={(e) => handleMouseDown(e, "nw")}
                />
                <div
                  className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-xs absolute -top-1.5 -right-1.5 cursor-nesw-resize shadow-md"
                  onMouseDown={(e) => handleMouseDown(e, "ne")}
                />
                <div
                  className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-xs absolute -bottom-1.5 -left-1.5 cursor-nesw-resize shadow-md"
                  onMouseDown={(e) => handleMouseDown(e, "sw")}
                />
                <div
                  className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-xs absolute -bottom-1.5 -right-1.5 cursor-nwse-resize shadow-md"
                  onMouseDown={(e) => handleMouseDown(e, "se")}
                />
                
                {/* Edge Handles */}
                <div
                  className="w-5 h-2 bg-white border border-blue-600 rounded-full absolute -top-1 left-1/2 -translate-x-1/2 cursor-ns-resize"
                  onMouseDown={(e) => handleMouseDown(e, "n")}
                />
                <div
                  className="w-5 h-2 bg-white border border-blue-600 rounded-full absolute -bottom-1 left-1/2 -translate-x-1/2 cursor-ns-resize"
                  onMouseDown={(e) => handleMouseDown(e, "s")}
                />
                <div
                  className="w-2 h-5 bg-white border border-blue-600 rounded-full absolute -left-1 top-1/2 -translate-y-1/2 cursor-ew-resize"
                  onMouseDown={(e) => handleMouseDown(e, "w")}
                />
                <div
                  className="w-2 h-5 bg-white border border-blue-600 rounded-full absolute -right-1 top-1/2 -translate-y-1/2 cursor-ew-resize"
                  onMouseDown={(e) => handleMouseDown(e, "e")}
                />
              </div>
            </div>

            {/* Bottom Floating Toolbar */}
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800/80 w-full justify-center">
              <button
                type="button"
                onClick={handleRotate}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Xoay ảnh 90 độ"
              >
                <RotateCw className="w-3.5 h-3.5" /> Xoay 90°
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Khôi phục toàn bộ ảnh gốc"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Đặt lại khung
              </button>
            </div>
          </div>

          {/* Right: Quick Trimming Controls (1 Col) */}
          <div className="space-y-5 bg-slate-950/60 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-extrabold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-blue-400" /> Cắt Viền Nhanh (Trimming)
                </span>
                <span className="text-[10px] text-blue-400 font-bold bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-800">
                  Xóa chữ thừa
                </span>
              </div>

              {/* Quick Cut Top Buttons (Chuyên dụng cho ảnh cắt dính chữ đề) */}
              <div className="p-3 bg-blue-950/40 border border-blue-900/60 rounded-xl space-y-2">
                <label className="text-xs font-bold text-blue-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Cắt nhanh chữ dính mép trên:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickTrimTop(5)}
                    className="px-2 py-1.5 rounded-lg bg-blue-800/60 hover:bg-blue-700 text-[11px] font-bold text-white transition-colors cursor-pointer"
                  >
                    + Cắt 5%
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickTrimTop(10)}
                    className="px-2 py-1.5 rounded-lg bg-blue-800/60 hover:bg-blue-700 text-[11px] font-bold text-white transition-colors cursor-pointer"
                  >
                    + Cắt 10%
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickTrimTop(15)}
                    className="px-2 py-1.5 rounded-lg bg-blue-800/60 hover:bg-blue-700 text-[11px] font-bold text-white transition-colors cursor-pointer"
                  >
                    + Cắt 15%
                  </button>
                </div>
              </div>

              {/* Detailed Margin Sliders */}
              <div className="space-y-3 pt-1">
                {/* Cắt mép trên (Top) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>⬆️ Cắt mép trên (Top):</span>
                    <span className="font-mono font-bold text-blue-400">{trimTop}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    value={trimTop}
                    onChange={(e) => setTrimTop(Number(e.target.value))}
                    className="w-full accent-blue-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Cắt mép dưới (Bottom) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>⬇️ Cắt mép dưới (Bottom):</span>
                    <span className="font-mono font-bold text-blue-400">{trimBottom}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    value={trimBottom}
                    onChange={(e) => setTrimBottom(Number(e.target.value))}
                    className="w-full accent-blue-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Cắt mép trái (Left) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>⬅️ Cắt mép trái (Left):</span>
                    <span className="font-mono font-bold text-blue-400">{trimLeft}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    value={trimLeft}
                    onChange={(e) => setTrimLeft(Number(e.target.value))}
                    className="w-full accent-blue-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Cắt mép phải (Right) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>➡️ Cắt mép phải (Right):</span>
                    <span className="font-mono font-bold text-blue-400">{trimRight}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    value={trimRight}
                    onChange={(e) => setTrimRight(Number(e.target.value))}
                    className="w-full accent-blue-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <button
                type="button"
                onClick={handleApplyCrop}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black text-sm transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <Check className="w-4 h-4" /> Áp Dụng Cắt Ảnh
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs transition-colors cursor-pointer text-center"
              >
                Hủy bỏ
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
