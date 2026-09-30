"use client";

import React, { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { parseLessonMarkdown, replaceInlineTags, LessonBlock } from "@/lib/lessonParser";
import { preprocessLatex } from "@/lib/latexHelper";
import { SkillBadge } from "./SkillBadge";
import { PrerequisiteBanner } from "./PrerequisiteBanner";
import { CalloutBlock } from "./CalloutBlock";
import { MistakeCard } from "./MistakeCard";
import { DataTable } from "./DataTable";
import { FigureBlock } from "./FigureBlock";
import { CheckpointWidget } from "./CheckpointWidget";
import { CasioWidget } from "./CasioWidget";
import { NextLessonCTA } from "./NextLessonCTA";
import { RevealBlock } from "./RevealBlock";
import { PracticeWidget } from "./PracticeWidget";
import { ImgPairBlock } from "./ImgPairBlock";

interface LessonRendererProps {
  content: string;
}

export const LessonRenderer: React.FC<LessonRendererProps> = ({ content }) => {
  const [highlightRetryHint, setHighlightRetryHint] = useState(false);

  // Parse markdown content into AST blocks
  const blocks = useMemo(() => {
    return parseLessonMarkdown(content);
  }, [content]);

  return (
    <article className="prose prose-slate max-w-none dark:prose-invert">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const headingId =
              "sec-" +
              block.text
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/đ/g, "d")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
            const headingContent = (
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                components={{
                  p: ({ children }) => <>{children}</>,
                }}
              >
                {preprocessLatex(replaceInlineTags(block.text))}
              </ReactMarkdown>
            );

            if (block.level === 1) {
              return (
                <h1
                  key={index}
                  id={headingId}
                  className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4 mt-2"
                >
                  {headingContent}
                </h1>
              );
            }
            if (block.level === 2) {
              const isTacticsHeading =
                block.text.toLowerCase().includes("chiến thuật") ||
                block.text.toLowerCase().includes("chien thuat");

              return (
                <h2
                  key={index}
                  id={headingId}
                  className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-12 mb-5 pb-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3"
                >
                  {isTacticsHeading ? (
                    <span className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 text-lg shadow-2xs">
                      ⏱️
                    </span>
                  ) : (
                    <span className="w-3 h-7 rounded-full bg-blue-600 shrink-0" />
                  )}
                  {headingContent}
                </h2>
              );
            }
            return (
              <h3
                key={index}
                id={headingId}
                className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-8 mb-4"
              >
                {headingContent}
              </h3>
            );
          }

          case "paragraph": {
            const prevBlock = index > 0 ? blocks[index - 1] : null;
            const isTactics =
              prevBlock?.type === "heading" &&
              (prevBlock.text.toLowerCase().includes("chiến thuật") ||
                prevBlock.text.toLowerCase().includes("chien thuat"));

            if (isTactics) {
              return (
                <div
                  key={index}
                  className="my-6 p-5 sm:p-6 rounded-2xl border-l-4 border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 text-slate-800 dark:text-slate-200 shadow-2xs space-y-3"
                >
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                    components={{
                      ul: ({ children }) => <ul className="space-y-3 my-1 pl-1 list-none">{children}</ul>,
                      li: ({ children }) => (
                        <li className="flex items-start gap-2.5 text-base sm:text-[16.5px] leading-relaxed">
                          <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-2.5" />
                          <div>{children}</div>
                        </li>
                      ),
                    }}
                  >
                    {preprocessLatex(replaceInlineTags(block.text))}
                  </ReactMarkdown>
                </div>
              );
            }

            return (
              <div
                key={index}
                className="text-base sm:text-[17.5px] lg:text-[18px] text-slate-900 dark:text-slate-100 leading-[1.85] my-5 font-normal"
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                >
                  {preprocessLatex(replaceInlineTags(block.text))}
                </ReactMarkdown>
              </div>
            );
          }

          case "skill": {
            return (
              <div key={index} className="my-3">
                <SkillBadge skillId={block.skillId} displayName={block.displayName} />
              </div>
            );
          }

          case "prerequisite": {
            return (
              <PrerequisiteBanner
                key={index}
                lessonId={block.lessonId}
                displayName={block.displayName}
                policy={block.policy}
              />
            );
          }

          case "warning": {
            return <CalloutBlock key={index} variant="warning" content={block.content} />;
          }

          case "tip": {
            return <CalloutBlock key={index} variant="tip" content={block.content} />;
          }

          case "mentor_note": {
            return <CalloutBlock key={index} variant="mentor_note" content={block.content} />;
          }

          case "retry_hint": {
            return (
              <div
                key={index}
                className={`transition-all duration-300 ${
                  highlightRetryHint ? "ring-4 ring-purple-300 rounded-2xl scale-[1.01]" : ""
                }`}
              >
                <CalloutBlock variant="retry_hint" content={block.content} />
              </div>
            );
          }

          case "common_mistake": {
            return <MistakeCard key={index} error={block.error} fix={block.fix} />;
          }

          case "add_table": {
            return (
              <DataTable
                key={index}
                title={block.title}
                headers={block.headers}
                rows={block.rows}
              />
            );
          }

          case "add_img": {
            return (
              <FigureBlock
                key={index}
                purpose={block.purpose}
                subject={block.subject}
                elements={block.elements}
                labels={block.labels}
                style={block.style}
                constraints={block.constraints}
              />
            );
          }

          case "checkpoint": {
            return (
              <CheckpointWidget
                key={index}
                questionId={block.questionId}
                feedbackMode={block.feedbackMode}
                onShowRetryHint={() => setHighlightRetryHint(true)}
              />
            );
          }

          case "practice": {
            return (
              <PracticeWidget
                key={index}
                questionIds={block.questionIds}
                mode={block.mode}
              />
            );
          }

          case "casio_steps": {
            // Only render when VERIFIED — per Brief v3.1 rule #23
            if (block.status.toUpperCase().trim() !== "VERIFIED") return null;
            return (
              <CasioWidget
                key={index}
                status={block.status}
                purpose={block.purpose}
                steps={block.steps}
              />
            );
          }

          case "add_img_pair": {
            return (
              <ImgPairBlock
                key={index}
                status={block.status}
                purpose={block.purpose}
                expr={block.expr}
                xStart={block.xStart}
                xEnd={block.xEnd}
                xStep={block.xStep}
                highlightY={block.highlightY}
                colHeader={block.colHeader}
              />
            );
          }

          case "next_lesson": {
            return (
              <NextLessonCTA
                key={index}
                lessonId={block.lessonId}
                reason={block.reason}
              />
            );
          }

          case "highlight": {
            return (
              <div
                key={index}
                className="my-5 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border-l-4 border-amber-500 text-amber-950 dark:text-amber-200 text-sm sm:text-base font-medium shadow-2xs"
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                >
                  {preprocessLatex(replaceInlineTags(block.content))}
                </ReactMarkdown>
              </div>
            );
          }

          case "reveal": {
            return (
              <RevealBlock
                key={index}
                label={block.label}
                content={block.content}
              />
            );
          }

          case "add_tikz": {
            return (
              <FigureBlock
                key={index}
                purpose={block.purpose}
                subject={block.subject}
              />
            );
          }

          case "do_thi":
          case "minh_hoa": {
            return (
              <FigureBlock
                key={index}
                purpose={block.description}
                subject={block.title}
              />
            );
          }

          case "bbt": {
            return (
              <FigureBlock
                key={index}
                purpose={block.spec}
                subject={block.title}
              />
            );
          }

          case "hero_image": {
            return (
              <FigureBlock
                key={index}
                purpose={block.purpose}
                subject={block.subject}
                elements={block.elements}
                labels={block.labels}
                style={block.style}
                constraints={block.constraints}
              />
            );
          }

          case "cta_block": {
            const parts = block.content.split("|").map(s => s.trim());
            const mainText = parts[0] || "";
            return (
              <div
                key={index}
                className="my-8 p-6 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-5 not-prose"
              >
                <div className="space-y-1 text-center md:text-left">
                  <h4 className="text-lg font-black tracking-tight text-white flex items-center justify-center md:justify-start gap-2">
                    🎯 Luyện Tập Chuyên Sâu Cùng Practice Bank
                  </h4>
                  <p className="text-xs sm:text-sm text-blue-100 max-w-xl leading-relaxed">
                    {mainText}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
                  <a
                    href="/exams"
                    className="w-full sm:w-auto text-center px-5 py-3 rounded-2xl bg-white text-blue-700 font-black text-xs uppercase tracking-wider hover:bg-blue-50 transition-all shadow-md"
                  >
                    Luyện Tag Này Ngay
                  </a>
                  <a
                    href="/dashboard"
                    className="w-full sm:w-auto text-center px-4 py-3 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs backdrop-blur-xs transition-all"
                  >
                    Lộ Trình 3 Ngày
                  </a>
                </div>
              </div>
            );
          }

          case "tra_cuu": {
            return null; // Metadata block for indexing/collapsible search
          }

          case "editor_note": {
            // Internal editorial comment: do not render to students per brief
            return null;
          }

          default:
            return null;
        }
      })}
    </article>
  );
};
