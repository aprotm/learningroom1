import React from "react";
import katex from "katex";

interface MathSpanProps {
  math: string;
  className?: string;
}

export function MathSpan({ math, className = "" }: MathSpanProps) {
  try {
    const html = katex.renderToString(math, { throwOnError: false });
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
