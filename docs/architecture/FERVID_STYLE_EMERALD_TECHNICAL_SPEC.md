# QUY CHUẨN KỸ THUẬT HỆ THỐNG HÌNH MINH HỌA CHUẨN FERVID (CHỦ ĐỀ EMERALD)
**Tài liệu dành cho:** Kỹ sư Phát triển Frontend & Backend (Engineering Team)  
**Nền tảng áp dụng:** HSARoom (`hsa-practice-platform`) - Next.js 16 (Turbopack), TypeScript, Tailwind CSS  
**Phiên bản:** 1.0 (Quy chuẩn hóa dựa trên Deep Research Fervid.vn)

---

## 1. MỤC TIÊU & BỐI CẢNH KIẾN TRÚC

Nền tảng thi thử Fervid.vn đạt trải nghiệm trực quan vượt trội nhờ hệ thống hình minh họa tối giản, sắc nét, đồng bộ phong cách học thuật và tối ưu tốc độ tải trang. Tài liệu này quy định kiến trúc kỹ thuật toàn diện để đội ngũ Frontend & Backend của HSARoom tái tạo và nâng cấp năng lực này với **bộ nhận diện Emerald (`#0B3B24`)** độc bản.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        KIẾN TRÚC TỔNG THỂ                              │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Question Bank JSON (Định nghĩa dữ liệu & chart_spec)                │
│                            │                                           │
│                            ▼                                           │
│ 2. Backend Asset Engine (scripts/generate_hsa_chart.py + Python micro) │
│    - Sinh ảnh PNG 1024px chuẩn Retina (DPI 100-150)                    │
│    - Bảng màu đơn sắc HSARoom Emerald Palette                          │
│                            │                                           │
│                            ▼                                           │
│ 3. Storage & Delivery Layer (Cloudflare R2 / Local public storage)     │
│    - Đường dẫn chuẩn hóa: /images/exams/[examId]/q[num].png            │
│    - Hash caching & immutable cache-control headers                    │
│                            │                                           │
│                            ▼                                           │
│ 4. Frontend Rendering Component (<HsaFigureViewer />)                  │
│    - Hiển thị responsive trên Desktop & Mobile                         │
│    - Tích hợp Lightbox Modal (Click để phóng to, Pinch-to-zoom)        │
│    - Skeleton loading nền mềm (#E8F5EE) chống giật layout (CLS = 0)   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. FRONTEND ENGINEERING (GIAO DIỆN & TRẢI NGHIỆM NGƯỜI DÙNG)

### 2.1. Bảng Design Tokens - HSARoom Emerald Theme
Thay thế hoàn toàn màu đỏ mận `#841B2D` của Fervid bằng hệ thống màu Emerald của HSARoom:

| Token Name | Hex Code | Giá trị RGB | Ứng dụng trong giao diện & đồ họa |
| :--- | :--- | :--- | :--- |
| `--emerald-primary` | `#0B3B24` | `rgb(11, 59, 36)` | Trục tọa độ, viền cột, đường đồ thị, tiêu đề hình |
| `--emerald-shade-1` | `#155E38` | `rgb(21, 94, 56)` | Lát bánh phân cấp 2 (25%) |
| `--emerald-shade-2` | `#2D8A58` | `rgb(45, 138, 88)` | Lát bánh phân cấp 3 (18%) |
| `--emerald-shade-3` | `#52B788` | `rgb(82, 183, 136)` | Lát bánh phân cấp 4 (12%) |
| `--emerald-tint-light` | `#E8F5EE` | `rgb(232, 245, 238)` | Ruột cột biểu đồ, lát cắt nhỏ (10%), nền skeleton loader |
| `--emerald-grid` | `#E2EFE9` | `rgb(226, 239, 233)` | Đường lưới gióng chìm phía sau dữ liệu |
| `--neutral-charcoal` | `#0F172A` | `rgb(15, 23, 42)` | Nhãn số liệu, text trục tọa độ, ghi chú kỹ thuật |

### 2.2. Xây dựng Component Chuyên Dụng `<HsaFigureViewer />`
Tạo mới component tại `src/components/exam/HsaFigureViewer.tsx` nhằm đóng gói toàn bộ logic hiển thị, loading state và phóng to:

```tsx
// src/components/exam/HsaFigureViewer.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Maximize2, X, ZoomIn } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface HsaFigureViewerProps {
  src: string;
  alt: string;
  caption?: string;
  aspectRatio?: "3/2" | "4/3" | "16/9";
  className?: string;
}

export function HsaFigureViewer({
  src,
  alt,
  caption,
  aspectRatio = "3/2",
  className = "",
}: HsaFigureViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Chuẩn hóa đường dẫn tương đối
  const resolvedSrc = src.startsWith("Images/") ? `/${src}` : src;

  return (
    <>
      {/* Vùng hiển thị trên Question Card */}
      <div className={`my-3.5 max-w-lg w-full mx-auto ${className}`}>
        <div 
          onClick={() => setIsOpen(true)}
          className="group relative cursor-zoom-in rounded-xl border border-slate-200/90 bg-white p-2 transition-all hover:border-[#0B3B24]/40 hover:shadow-md overflow-hidden"
          role="button"
          tabIndex={0}
          aria-label={`Bấm để phóng to: ${alt}`}
          onKeyDown={(e) => e.key === "Enter" && setIsOpen(true)}
        >
          {/* Skeleton placeholder chống giật layout (Cumulative Layout Shift) */}
          {!isLoaded && (
            <div className="absolute inset-2 animate-pulse rounded-lg bg-[#E8F5EE]/60 flex items-center justify-center">
              <span className="text-xs font-semibold text-[#0B3B24]/50">Đang tải biểu đồ...</span>
            </div>
          )}

          <div className="relative w-full aspect-[3/2] flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedSrc}
              alt={alt}
              onLoad={() => setIsLoaded(true)}
              className={`max-h-[320px] w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-[1.01] ${
                isLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>

          {/* Hover Overlay Hint */}
          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-slate-900/75 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 backdrop-blur-xs">
            <ZoomIn className="h-3.5 w-3.5 text-emerald-300" />
            <span>Phóng to</span>
          </div>
        </div>

        {caption && (
          <p className="mt-1.5 text-center text-xs text-slate-500 italic">
            {caption}
          </p>
        )}
      </div>

      {/* Lightbox Modal Fullscreen */}
      <AnimatePresence>
        {isOpen && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] max-w-4xl rounded-2xl bg-white p-4 sm:p-6 shadow-2xl border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="absolute top-3 right-3 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 hover:text-slate-950 transition-colors"
                aria-label="Đóng cửa sổ xem ảnh"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center justify-center overflow-auto max-h-[80vh]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolvedSrc}
                  alt={alt}
                  className="max-h-[75vh] w-auto object-contain select-none"
                />
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">{alt}</span>
                <span>(Nhấn Esc hoặc bấm ra ngoài để đóng)</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
```

### 2.3. Tích hợp vào `QuestionRenderer.tsx`
Thay thế đoạn render thẻ `<img>` thô ở dòng 258 bằng `<HsaFigureViewer />`:
```tsx
{question.imageUrl && !isImageEmbeddedInText(effectiveText, question.imageUrl) && (
  <HsaFigureViewer
    src={question.imageUrl}
    alt={`Hình minh họa câu ${question.questionNumber}`}
    caption={question.figures?.[0]?.caption}
  />
)}
```

---

## 3. BACKEND & ASSET PIPELINE (QUẢN LÝ & SINH HÌNH ẢNH)

### 3.1. Nguyên tắc Pipeline 2 Tầng (Pre-rendered First)
- **Tầng 1 (Production Build - Ưu tiên số 1):** Tất cả các câu hỏi trong ngân hàng đề thi chính thức đều được pre-render thành file PNG 1024px chuẩn vào thư mục tĩnh `public/images/exams/[exam_id]/`. Next.js đóng vai trò CDN phục vụ file tĩnh với header `Cache-Control: public, max-age=31536000, immutable`.
- **Tầng 2 (On-demand Automation CLI):** Khi nhập câu hỏi mới trong Admin Panel hoặc chạy kịch bản import đề, hệ thống chạy `scripts/generate_hsa_chart.py` để sinh ảnh tự động từ trường `chart_spec`.

### 3.2. Cấu trúc lưu trữ tệp tin trên máy chủ
```
public/
  └── images/
      └── exams/
          ├── dinh-luong-01/
          │   ├── q12_coffee_export.png     (1024x692, ~120KB)
          │   ├── q18_household_expense.png (1024x749, ~140KB)
          │   └── q35_math_integral.png     (1024x682, ~110KB)
          └── hsa-full-01/
              └── ...
```

### 3.3. Tích hợp API Endpoint cho Admin Panel (`/api/admin/generate-figure`)
Tạo route Next.js API để Admin Panel có thể xem trước biểu đồ thời gian thực khi biên tập câu hỏi:
```typescript
// src/app/api/admin/generate-figure/route.ts
import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";

const execAsync = promisify(exec);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { type, title, labels, values, ylabel, examId, qNum } = body;

    const outFilename = `q${qNum}_${Date.now()}.png`;
    const outRelPath = `images/exams/${examId}/${outFilename}`;
    const outFullPath = path.join(process.cwd(), "public", outRelPath);

    const cmd = `python scripts/generate_hsa_chart.py --type ${type} --title "${title}" --labels "${labels.join(',')}" --values "${values.join(',')}" --ylabel "${ylabel || ''}" --theme emerald --out "${outFullPath}"`;

    await execAsync(cmd);

    return NextResponse.json({ 
      success: true, 
      imageUrl: `/${outRelPath}` 
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

---

## 4. CHIẾN LƯỢC KIỂM THỬ & CHẤT LƯỢNG (QA & VERIFICATION)

1. **Kiểm tra Asset Tồn Tại (Asset Integrity Check):**
   - Viết test script `tests/check_exam_images.test.js`: Quét toàn bộ file `src/data/exams/*.json`. Với mọi câu hỏi có `imageUrl`, kiểm tra file tương ứng trong `public/` có tồn tại và có kích thước lớn hơn 5KB.
2. **Kiểm tra Độ phân giải 2x Retina:**
   - Chiều rộng ảnh bắt buộc phải đạt tối thiểu `1024px` để khi thu nhỏ xuống container 450px-550px của điện thoại/máy tính bảng, chữ số không bị mờ vỡ điểm ảnh.
3. **Tuân thủ WCAG AAA:**
   - Tỉ lệ tương phản chữ trên nền tối thiểu đạt `4.5:1` cho chữ thường và `3:1` cho số đo lớn.
