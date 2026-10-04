import React from "react";
import katex from "katex";
import { enhanceKatexHtml } from "@/lib/latexHelper";

interface MathSpanProps {
  math: string;
  className?: string;
}

export function MathSpan({ math, className = "" }: MathSpanProps) {
  try {
    const rawHtml = katex.renderToString(math, { throwOnError: false });
    const html = enhanceKatexHtml(rawHtml);
    return (
      <span
        className={`inline-math ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  } catch {
    return <span className={className}>{math}</span>;
  }
}
