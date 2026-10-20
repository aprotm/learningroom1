"use client";

import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import rehypeKatex from "rehype-katex";
import { FigureItem, DiagramPayload } from "@/types/exam";
import { MathFigure } from "./MathFigure";
import { DiagramRenderer } from "./DiagramRenderer";
import { preprocessLatex } from "@/lib/latexHelper";

interface SolutionRendererProps {
  solutionText?: string;
  figures?: FigureItem[];
  diagram?: DiagramPayload;
  customMarkdownComponents?: any;
  className?: string;
}

export function SolutionRenderer({
  solutionText,
  figures,
  diagram,
  customMarkdownComponents,
  className = "",
}: SolutionRendererProps) {
  const figureMap = useMemo(() => {
    const map = new Map<string, FigureItem>();
    if (figures && Array.isArray(figures)) {
      figures.forEach((fig) => {
        if (fig && fig.key) {
          map.set(fig.key.toUpperCase(), fig);
        }
      });
    }
    return map;
  }, [figures]);

  // Split text by figure placeholder tokens like [FIGURE_ROOTS], [IMG_WALL]
  const segments = useMemo(() => {
    if (!solutionText) return [];
    const parts = solutionText.split(/(\[[A-Z0-9_]+\])/g);
    return parts.filter(Boolean);
  }, [solutionText]);

  if (!solutionText && !diagram) return null;

  return (
    <div className={`solution-content space-y-1.5 ${className}`}>
      {diagram && <DiagramRenderer diagram={diagram} />}
      {segments.map((segment, index) => {
        const match = segment.match(/^\[([A-Z0-9_]+)\]$/);
        if (match) {
          const key = match[1].toUpperCase();

          // 1. Direct match with figures array
          if (figureMap.has(key)) {
            return (
              <MathFigure
                key={`fig-${key}-${index}`}
                figure={figureMap.get(key)}
                figureKey={key}
              />
            );
          }

          // 2. Placeholder with standard prefix (FIGURE_*, FIG_*, IMG_*, VIZ_*) missing from figures
          if (/^(FIGURE|FIG|IMG|VIZ)(_[A-Z0-9_]+)?$/.test(key)) {
            return (
              <MathFigure
                key={`fig-missing-${key}-${index}`}
                figure={undefined}
                figureKey={key}
              />
            );
          }
        }

        // Standard text, Markdown & KaTeX formulas
        return (
          <ReactMarkdown
            key={`md-${index}`}
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
            components={customMarkdownComponents}
          >
            {preprocessLatex(segment)}
          </ReactMarkdown>
        );
      })}
    </div>
  );
}
