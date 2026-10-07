import React from "react";

interface MathContainerProps {
  htmlContent: string;
  isInline?: boolean;
  className?: string;
}

export function MathContainer({ htmlContent, isInline = false, className = "" }: MathContainerProps) {
  if (isInline) {
    return (
      <span
        className={`katex-inline-wrapper text-[1.05em] align-middle ${className}`}
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    );
  }

  return (
    <div className={`my-4 sm:my-6 ${className}`}>
      <div
        className="katex-block-wrapper overflow-x-auto overflow-y-hidden bg-white border border-[#EAEDF4] rounded-[16px] px-5 py-4 sm:px-6 sm:py-5 shadow-xs transition-colors hover:border-[#DBE7F8]"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    </div>
  );
}
