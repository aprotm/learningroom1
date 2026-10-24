"use client";

import React, { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { autoConvertRawMathToLatex, preprocessLatex, enhanceKatexHtml, autoEncloseNakedLatex } from "@/lib/latexHelper";

interface MathTextProps {
  text?: string;
  children?: React.ReactNode;
  className?: string;
  as?: "span" | "div" | "p";
  inline?: boolean;
}

/**
 * Universal MathText Component
 * Tự động phát hiện và chuyển đổi các ký tự toán học thô (f(x), u'(x) = 0, u(x) = t_i, f(ax+b), |f(u)|, u >= 0, N = A + B)
 * cũng như các khối LaTeX $...$ và $$...$$ thành công thức toán học KaTeX chuẩn font, nét rõ, tương phản cao.
 */
function MathTextComponent({
  text,
  children,
  className = "",
  as: Component = "span",
  inline = true,
}: MathTextProps) {
  const rawText =
    typeof text === "string"
      ? text
      : typeof children === "string"
      ? children
      : typeof text === "object" && text !== null
      ? ((text as any).text || (text as any).content || (text as any).value || "")
      : "";

  const renderedContent = useMemo(() => {
    if (!rawText) return null;

    // 1. Tự động chuyển đổi các ký tự toán học thô sang LaTeX & bọc công thức trần
    const preparedText = preprocessLatex(autoConvertRawMathToLatex(autoEncloseNakedLatex(rawText)));

    // 2. Tách chuỗi theo các khối toán học: $$...$$ (display) và $...$ (inline)
    const segments = preparedText.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$|<[^>]+>)/g);

    return segments.map((seg, idx) => {
      if (!seg) return null;

      // Display math $$...$$
      if (seg.startsWith("$$") && seg.endsWith("$$")) {
        let mathContent = seg.slice(2, -2).trim();
        // Tự động bọc \begin{aligned}...\end{aligned} nếu chứa xuống dòng (\\ hoặc \newline) mà chưa nằm trong môi trường
        if (
          (mathContent.includes("\\\\") || mathContent.includes("\\newline")) &&
          !mathContent.includes("\\begin{")
        ) {
          mathContent = `\\begin{aligned} ${mathContent} \\end{aligned}`;
        }
        try {
          const rawHtml = katex.renderToString(mathContent, {
            displayMode: true,
            throwOnError: false,
            strict: false,
          });
          const html = enhanceKatexHtml(rawHtml);
          return (
            <span
              key={idx}
              className="katex-display my-2 block text-center overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
              suppressHydrationWarning
            />
          );
        } catch {
          return (
            <span key={idx} className="font-mono text-rose-500" suppressHydrationWarning>
              {seg}
            </span>
          );
        }
      }

      // Inline math $...$
      if (seg.startsWith("$") && seg.endsWith("$")) {
        const mathContent = seg.slice(1, -1).trim();
        try {
          const rawHtml = katex.renderToString(mathContent, {
            displayMode: false,
            throwOnError: false,
            strict: false,
          });
          const html = enhanceKatexHtml(rawHtml);
          return (
            <span
              key={idx}
              className="katex-inline inline-block align-baseline font-normal"
              dangerouslySetInnerHTML={{ __html: html }}
              suppressHydrationWarning
            />
          );
        } catch {
          return (
            <span key={idx} className="font-mono text-rose-500" suppressHydrationWarning>
              {seg}
            </span>
          );
        }
      }

      // Plain text segment (hỗ trợ phân tách xuống dòng \n và chữ in đậm **...**)
      const textParts = seg.split(/(\*\*[^*]+\*\*|\n)/g);
      return (
        <span key={idx} suppressHydrationWarning>
          {textParts.map((sub, sIdx) => {
            if (sub === "\n") return <br key={sIdx} />;
            if (sub.startsWith("**") && sub.endsWith("**")) {
              return (
                <strong key={sIdx} className="font-bold text-slate-900">
                  {sub.slice(2, -2)}
                </strong>
              );
            }
            return sub;
          })}
        </span>
      );
    });
  }, [rawText]);

  if (!rawText) {
    return (
      <Component className={className} suppressHydrationWarning>
        {children}
      </Component>
    );
  }

  return (
    <Component className={className} suppressHydrationWarning>
      {renderedContent}
    </Component>
  );
}

export const MathText = React.memo(MathTextComponent);
export default MathText;
