> [!WARNING]
> **TÀI LIỆU ĐÃ LỖI THỜI (DEPRECATED & ARCHIVED)**
> Hệ thống thiết kế Fervid Emerald (#0B3B24) và quy chuẩn ảnh raster PNG 1024px đã bị bãi bỏ hoàn toàn.
> Vui lòng xem tài liệu thay thế: [SYSTEM_CONVENTIONS_AND_MEMORY.md](../SYSTEM_CONVENTIONS_AND_MEMORY.md) và [SVG_RENDER_RULES.md](../SVG_RENDER_RULES.md).

# QUY CHUáº¨N Ká»¸ THUáº¬T Há»† THá»NG HÃŒNH MINH Há»ŒA CHUáº¨N FERVID (CHá»¦ Äá»€ EMERALD)
**TÃ i liá»‡u dÃ nh cho:** Ká»¹ sÆ° PhÃ¡t triá»ƒn Frontend & Backend (Engineering Team)  
**Ná»n táº£ng Ã¡p dá»¥ng:** HSARoom (`hsa-practice-platform`) - Next.js 16 (Turbopack), TypeScript, Tailwind CSS  
**PhiÃªn báº£n:** 1.0 (Quy chuáº©n hÃ³a dá»±a trÃªn Deep Research Fervid.vn)

---

## 1. Má»¤C TIÃŠU & Bá»I Cáº¢NH KIáº¾N TRÃšC

Ná»n táº£ng thi thá»­ Fervid.vn Ä‘áº¡t tráº£i nghiá»‡m trá»±c quan vÆ°á»£t trá»™i nhá» há»‡ thá»‘ng hÃ¬nh minh há»a tá»‘i giáº£n, sáº¯c nÃ©t, Ä‘á»“ng bá»™ phong cÃ¡ch há»c thuáº­t vÃ  tá»‘i Æ°u tá»‘c Ä‘á»™ táº£i trang. TÃ i liá»‡u nÃ y quy Ä‘á»‹nh kiáº¿n trÃºc ká»¹ thuáº­t toÃ n diá»‡n Ä‘á»ƒ Ä‘á»™i ngÅ© Frontend & Backend cá»§a HSARoom tÃ¡i táº¡o vÃ  nÃ¢ng cáº¥p nÄƒng lá»±c nÃ y vá»›i **bá»™ nháº­n diá»‡n Emerald (`#0B3B24`)** Ä‘á»™c báº£n.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                        KIáº¾N TRÃšC Tá»”NG THá»‚                              â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ 1. Question Bank JSON (Äá»‹nh nghÄ©a dá»¯ liá»‡u & chart_spec)                â”‚
â”‚                            â”‚                                           â”‚
â”‚                            â–¼                                           â”‚
â”‚ 2. Backend Asset Engine (scripts/generate_hsa_chart.py + Python micro) â”‚
â”‚    - Sinh áº£nh PNG 1024px chuáº©n Retina (DPI 100-150)                    â”‚
â”‚    - Báº£ng mÃ u Ä‘Æ¡n sáº¯c HSARoom Emerald Palette                          â”‚
â”‚                            â”‚                                           â”‚
â”‚                            â–¼                                           â”‚
â”‚ 3. Storage & Delivery Layer (Cloudflare R2 / Local public storage)     â”‚
â”‚    - ÄÆ°á»ng dáº«n chuáº©n hÃ³a: /images/exams/[examId]/q[num].png            â”‚
â”‚    - Hash caching & immutable cache-control headers                    â”‚
â”‚                            â”‚                                           â”‚
â”‚                            â–¼                                           â”‚
â”‚ 4. Frontend Rendering Component (<HsaFigureViewer />)                  â”‚
â”‚    - Hiá»ƒn thá»‹ responsive trÃªn Desktop & Mobile                         â”‚
â”‚    - TÃ­ch há»£p Lightbox Modal (Click Ä‘á»ƒ phÃ³ng to, Pinch-to-zoom)        â”‚
â”‚    - Skeleton loading ná»n má»m (#E8F5EE) chá»‘ng giáº­t layout (CLS = 0)   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

---

## 2. FRONTEND ENGINEERING (GIAO DIá»†N & TRáº¢I NGHIá»†M NGÆ¯á»œI DÃ™NG)

### 2.1. Báº£ng Design Tokens - HSARoom Emerald Theme
Thay tháº¿ hoÃ n toÃ n mÃ u Ä‘á» máº­n `#841B2D` cá»§a Fervid báº±ng há»‡ thá»‘ng mÃ u Emerald cá»§a HSARoom:

| Token Name | Hex Code | GiÃ¡ trá»‹ RGB | á»¨ng dá»¥ng trong giao diá»‡n & Ä‘á»“ há»a |
| :--- | :--- | :--- | :--- |
| `--emerald-primary` | `#0B3B24` | `rgb(11, 59, 36)` | Trá»¥c tá»a Ä‘á»™, viá»n cá»™t, Ä‘Æ°á»ng Ä‘á»“ thá»‹, tiÃªu Ä‘á» hÃ¬nh |
| `--emerald-shade-1` | `#155E38` | `rgb(21, 94, 56)` | LÃ¡t bÃ¡nh phÃ¢n cáº¥p 2 (25%) |
| `--emerald-shade-2` | `#2D8A58` | `rgb(45, 138, 88)` | LÃ¡t bÃ¡nh phÃ¢n cáº¥p 3 (18%) |
| `--emerald-shade-3` | `#52B788` | `rgb(82, 183, 136)` | LÃ¡t bÃ¡nh phÃ¢n cáº¥p 4 (12%) |
| `--emerald-tint-light` | `#E8F5EE` | `rgb(232, 245, 238)` | Ruá»™t cá»™t biá»ƒu Ä‘á»“, lÃ¡t cáº¯t nhá» (10%), ná»n skeleton loader |
| `--emerald-grid` | `#E2EFE9` | `rgb(226, 239, 233)` | ÄÆ°á»ng lÆ°á»›i giÃ³ng chÃ¬m phÃ­a sau dá»¯ liá»‡u |
| `--neutral-charcoal` | `#0F172A` | `rgb(15, 23, 42)` | NhÃ£n sá»‘ liá»‡u, text trá»¥c tá»a Ä‘á»™, ghi chÃº ká»¹ thuáº­t |

### 2.2. XÃ¢y dá»±ng Component ChuyÃªn Dá»¥ng `<HsaFigureViewer />`
Táº¡o má»›i component táº¡i `src/components/exam/HsaFigureViewer.tsx` nháº±m Ä‘Ã³ng gÃ³i toÃ n bá»™ logic hiá»ƒn thá»‹, loading state vÃ  phÃ³ng to:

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

  // Chuáº©n hÃ³a Ä‘Æ°á»ng dáº«n tÆ°Æ¡ng Ä‘á»‘i
  const resolvedSrc = src.startsWith("Images/") ? `/${src}` : src;

  return (
    <>
      {/* VÃ¹ng hiá»ƒn thá»‹ trÃªn Question Card */}
      <div className={`my-3.5 max-w-lg w-full mx-auto ${className}`}>
        <div 
          onClick={() => setIsOpen(true)}
          className="group relative cursor-zoom-in rounded-xl border border-slate-200/90 bg-white p-2 transition-all hover:border-[#0B3B24]/40 hover:shadow-md overflow-hidden"
          role="button"
          tabIndex={0}
          aria-label={`Báº¥m Ä‘á»ƒ phÃ³ng to: ${alt}`}
          onKeyDown={(e) => e.key === "Enter" && setIsOpen(true)}
        >
          {/* Skeleton placeholder chá»‘ng giáº­t layout (Cumulative Layout Shift) */}
          {!isLoaded && (
            <div className="absolute inset-2 animate-pulse rounded-lg bg-[#E8F5EE]/60 flex items-center justify-center">
              <span className="text-xs font-semibold text-[#0B3B24]/50">Äang táº£i biá»ƒu Ä‘á»“...</span>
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
            <span>PhÃ³ng to</span>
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
                aria-label="ÄÃ³ng cá»­a sá»• xem áº£nh"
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
                <span>(Nháº¥n Esc hoáº·c báº¥m ra ngoÃ i Ä‘á»ƒ Ä‘Ã³ng)</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
```

### 2.3. TÃ­ch há»£p vÃ o `QuestionRenderer.tsx`
Thay tháº¿ Ä‘oáº¡n render tháº» `<img>` thÃ´ á»Ÿ dÃ²ng 258 báº±ng `<HsaFigureViewer />`:
```tsx
{question.imageUrl && !isImageEmbeddedInText(effectiveText, question.imageUrl) && (
  <HsaFigureViewer
    src={question.imageUrl}
    alt={`HÃ¬nh minh há»a cÃ¢u ${question.questionNumber}`}
    caption={question.figures?.[0]?.caption}
  />
)}
```

---

## 3. BACKEND & ASSET PIPELINE (QUáº¢N LÃ & SINH HÃŒNH áº¢NH)

### 3.1. NguyÃªn táº¯c Pipeline 2 Táº§ng (Pre-rendered First)
- **Táº§ng 1 (Production Build - Æ¯u tiÃªn sá»‘ 1):** Táº¥t cáº£ cÃ¡c cÃ¢u há»i trong ngÃ¢n hÃ ng Ä‘á» thi chÃ­nh thá»©c Ä‘á»u Ä‘Æ°á»£c pre-render thÃ nh file PNG 1024px chuáº©n vÃ o thÆ° má»¥c tÄ©nh `public/images/exams/[exam_id]/`. Next.js Ä‘Ã³ng vai trÃ² CDN phá»¥c vá»¥ file tÄ©nh vá»›i header `Cache-Control: public, max-age=31536000, immutable`.
- **Táº§ng 2 (On-demand Automation CLI):** Khi nháº­p cÃ¢u há»i má»›i trong Admin Panel hoáº·c cháº¡y ká»‹ch báº£n import Ä‘á», há»‡ thá»‘ng cháº¡y `scripts/generate_hsa_chart.py` Ä‘á»ƒ sinh áº£nh tá»± Ä‘á»™ng tá»« trÆ°á»ng `chart_spec`.

### 3.2. Cáº¥u trÃºc lÆ°u trá»¯ tá»‡p tin trÃªn mÃ¡y chá»§
```
public/
  â””â”€â”€ images/
      â””â”€â”€ exams/
          â”œâ”€â”€ dinh-luong-01/
          â”‚   â”œâ”€â”€ q12_coffee_export.png     (1024x692, ~120KB)
          â”‚   â”œâ”€â”€ q18_household_expense.png (1024x749, ~140KB)
          â”‚   â””â”€â”€ q35_math_integral.png     (1024x682, ~110KB)
          â””â”€â”€ hsa-full-01/
              â””â”€â”€ ...
```

### 3.3. TÃ­ch há»£p API Endpoint cho Admin Panel (`/api/admin/generate-figure`)
Táº¡o route Next.js API Ä‘á»ƒ Admin Panel cÃ³ thá»ƒ xem trÆ°á»›c biá»ƒu Ä‘á»“ thá»i gian thá»±c khi biÃªn táº­p cÃ¢u há»i:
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

## 4. CHIáº¾N LÆ¯á»¢C KIá»‚M THá»¬ & CHáº¤T LÆ¯á»¢NG (QA & VERIFICATION)

1. **Kiá»ƒm tra Asset Tá»“n Táº¡i (Asset Integrity Check):**
   - Viáº¿t test script `tests/check_exam_images.test.js`: QuÃ©t toÃ n bá»™ file `src/data/exams/*.json`. Vá»›i má»i cÃ¢u há»i cÃ³ `imageUrl`, kiá»ƒm tra file tÆ°Æ¡ng á»©ng trong `public/` cÃ³ tá»“n táº¡i vÃ  cÃ³ kÃ­ch thÆ°á»›c lá»›n hÆ¡n 5KB.
2. **Kiá»ƒm tra Äá»™ phÃ¢n giáº£i 2x Retina:**
   - Chiá»u rá»™ng áº£nh báº¯t buá»™c pháº£i Ä‘áº¡t tá»‘i thiá»ƒu `1024px` Ä‘á»ƒ khi thu nhá» xuá»‘ng container 450px-550px cá»§a Ä‘iá»‡n thoáº¡i/mÃ¡y tÃ­nh báº£ng, chá»¯ sá»‘ khÃ´ng bá»‹ má» vá»¡ Ä‘iá»ƒm áº£nh.
3. **TuÃ¢n thá»§ WCAG AAA:**
   - Tá»‰ lá»‡ tÆ°Æ¡ng pháº£n chá»¯ trÃªn ná»n tá»‘i thiá»ƒu Ä‘áº¡t `4.5:1` cho chá»¯ thÆ°á»ng vÃ  `3:1` cho sá»‘ Ä‘o lá»›n.

