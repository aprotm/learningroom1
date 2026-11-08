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

    // Chuẩn hóa khoảng trắng bên trong thẻ HTML định dạng văn bản (e.g. <u >, </u >, < / u >)
    const normalizedRawText = String(rawText)
      .replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, "<$1$2>")
      .replace(/<\s*br\s*\/?\s*>/gi, "<br/>");

    // 1. Tự động chuyển đổi các ký tự toán học thô sang LaTeX & bọc công thức trần
    const preparedText = preprocessLatex(autoConvertRawMathToLatex(autoEncloseNakedLatex(normalizedRawText)));

    // 2. Tách chuỗi theo các khối toán học: $$...$$ (display) và $...$ (inline)
    const segments = preparedText.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);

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

      // Prose segment (hỗ trợ phân tách ảnh Markdown ![alt](url), xuống dòng \n, thẻ HTML <u>, <strong>, <em>, <b>, <i>, <mark>, <br> và Markdown ***...***, **...**, *...*)
      const textParts = seg.split(/(!\[[^\]]*\]\([^)]+\)|<u>[\s\S]*?<\/u>|<strong>[\s\S]*?<\/strong>|<em>[\s\S]*?<\/em>|<b>[\s\S]*?<\/b>|<i>[\s\S]*?<\/i>|<mark>[\s\S]*?<\/mark>|<br\s*\/?>|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|(?<!\*)\*[^*\n]+\*(?!\*)|\n)/gi);
      return (
        <span key={idx} suppressHydrationWarning>
          {textParts.map((sub, sIdx) => {
            if (!sub) return null;
            if (sub === "\n" || /^<br\s*\/?>$/i.test(sub)) return <br key={sIdx} />;

            // Inline Markdown image: ![alt](url)
            const imgMatch = sub.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
            if (imgMatch) {
              const altText = imgMatch[1] || "Hình minh họa";
              const rawUrl = imgMatch[2].trim();
              const normalizedSrc = rawUrl.startsWith("/")
                ? rawUrl
                : rawUrl.startsWith("Images/")
                ? `/${rawUrl}`
                : rawUrl.startsWith("http")
                ? rawUrl
                : `/Images/${rawUrl}`;
              return (
                <span key={sIdx} className="my-2 block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={normalizedSrc}
                    alt={altText}
                    className="max-h-56 w-auto object-contain rounded-lg border border-slate-200/80 bg-white p-1.5"
                  />
                </span>
              );
            }

            // Underline: <u>...</u> (phổ biến trong đề tiếng Anh và xác định lỗi sai tiếng Việt)
            if (sub.toLowerCase().startsWith("<u>") && sub.toLowerCase().endsWith("</u>")) {
              let inner = sub.slice(3, -4).trim();
              let isBold = false;
              let isItalic = false;

              if (inner.toLowerCase().startsWith("<strong>") && inner.toLowerCase().endsWith("</strong>")) {
                isBold = true;
                inner = inner.slice(8, -9).trim();
              } else if (inner.toLowerCase().startsWith("<b>") && inner.toLowerCase().endsWith("</b>")) {
                isBold = true;
                inner = inner.slice(3, -4).trim();
              }

              if (inner.toLowerCase().startsWith("<em>") && inner.toLowerCase().endsWith("</em>")) {
                isItalic = true;
                inner = inner.slice(4, -5).trim();
              } else if (inner.toLowerCase().startsWith("<i>") && inner.toLowerCase().endsWith("</i>")) {
                isItalic = true;
                inner = inner.slice(3, -4).trim();
              }

              return (
                <u
                  key={sIdx}
                  className={`underline underline-offset-4 decoration-2 decoration-slate-900 ${
                    isBold ? "font-bold text-slate-950" : "font-semibold text-slate-900"
                  } ${isItalic ? "italic" : ""} inline`}
                >
                  {inner}
                </u>
              );
            }

            // Highlight: <mark>...</mark>
            if (sub.toLowerCase().startsWith("<mark>") && sub.toLowerCase().endsWith("</mark>")) {
              return (
                <mark key={sIdx} className="bg-amber-100 text-amber-900 px-1 rounded font-medium">
                  {sub.slice(6, -7)}
                </mark>
              );
            }

            if (sub.startsWith("<strong>") && sub.endsWith("</strong>")) {
              let inner = sub.slice(8, -9);
              if (inner.toLowerCase().startsWith("<u>") && inner.toLowerCase().endsWith("</u>")) {
                return (
                  <strong key={sIdx} className="font-bold text-slate-900">
                    <u className="underline underline-offset-4 decoration-2 decoration-slate-900 inline">
                      {inner.slice(3, -4).trim()}
                    </u>
                  </strong>
                );
              }
              if (inner.startsWith("<em>") && inner.endsWith("</em>")) {
                return (
                  <strong key={sIdx} className="font-bold text-slate-900">
                    <em className="italic">{inner.slice(4, -5)}</em>
                  </strong>
                );
              }
              if (inner.startsWith("<i>") && inner.endsWith("</i>")) {
                return (
                  <strong key={sIdx} className="font-bold text-slate-900">
                    <em className="italic">{inner.slice(3, -4)}</em>
                  </strong>
                );
              }
              return (
                <strong key={sIdx} className="font-bold text-slate-900">
                  {inner}
                </strong>
              );
            }
            if (sub.startsWith("<b>") && sub.endsWith("</b>")) {
              let inner = sub.slice(3, -4);
              if (inner.toLowerCase().startsWith("<u>") && inner.toLowerCase().endsWith("</u>")) {
                return (
                  <strong key={sIdx} className="font-bold text-slate-900">
                    <u className="underline underline-offset-4 decoration-2 decoration-slate-900 inline">
                      {inner.slice(3, -4).trim()}
                    </u>
                  </strong>
                );
              }
              if (inner.startsWith("<i>") && inner.endsWith("</i>")) {
                return (
                  <strong key={sIdx} className="font-bold text-slate-900">
                    <em className="italic">{inner.slice(3, -4)}</em>
                  </strong>
                );
              }
              return (
                <strong key={sIdx} className="font-bold text-slate-900">
                  {inner}
                </strong>
              );
            }
            if (sub.startsWith("<em>") && sub.endsWith("</em>")) {
              const inner = sub.slice(4, -5);
              if (inner.startsWith("<strong>") && inner.endsWith("</strong>")) {
                return (
                  <em key={sIdx} className="italic text-slate-900">
                    <strong className="font-bold">{inner.slice(8, -9)}</strong>
                  </em>
                );
              }
              return (
                <em key={sIdx} className="italic text-slate-900">
                  {inner}
                </em>
              );
            }
            if (sub.startsWith("<i>") && sub.endsWith("</i>")) {
              const inner = sub.slice(3, -4);
              if (inner.startsWith("<b>") && inner.endsWith("</b>")) {
                return (
                  <em key={sIdx} className="italic text-slate-900">
                    <strong className="font-bold">{inner.slice(3, -4)}</strong>
                  </em>
                );
              }
              return (
                <em key={sIdx} className="italic text-slate-900">
                  {inner}
                </em>
              );
            }
            if (sub.startsWith("***") && sub.endsWith("***")) {
              return (
                <strong key={sIdx} className="font-bold text-slate-900">
                  <em className="italic">{sub.slice(3, -3)}</em>
                </strong>
              );
            }
            if (sub.startsWith("**") && sub.endsWith("**")) {
              return (
                <strong key={sIdx} className="font-bold text-slate-900">
                  {sub.slice(2, -2)}
                </strong>
              );
            }
            if (sub.startsWith("*") && sub.endsWith("*")) {
              return (
                <em key={sIdx} className="italic text-slate-900">
                  {sub.slice(1, -1)}
                </em>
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
