"use client";

import React from "react";
import { BookOpen } from "lucide-react";
import { MathText } from "@/components/ui/MathText";

interface MaterialEntry {
  chapter_number: number;
  chapter_title: string;
  page_number?: number;
}

interface StudioMaterialsTabProps {
  materialsList: MaterialEntry[];
  selectedChapter: number;
  chapterContent: string;
  loadingMaterials: boolean;
  onSelectChapter: (chapterNum: number) => void;
}

export function StudioMaterialsTab({
  materialsList,
  selectedChapter,
  chapterContent,
  loadingMaterials,
  onSelectChapter,
}: StudioMaterialsTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
      <div className="bg-white border border-[#E6E2D8] rounded-xl p-4 space-y-3 lg:sticky lg:top-20">
        <div className="flex items-center gap-2 pb-2.5 border-b border-[#E6E2D8] text-xs font-semibold text-[#141413]">
          <BookOpen className="w-4 h-4 text-[#047857]" aria-hidden="true" />
          <span>25 chuyên đề Toán học HSA</span>
        </div>

        <div className="space-y-1 max-h-[68vh] overflow-y-auto">
          {materialsList.map((ch) => {
            const isActive = selectedChapter === ch.chapter_number;
            return (
              <button
                key={ch.chapter_number}
                type="button"
                onClick={() => onSelectChapter(ch.chapter_number)}
                className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex items-start gap-2.5 cursor-pointer border ${
                  isActive
                    ? "bg-[#ECFDF5] text-[#047857] font-semibold border-[#A7F3D0]"
                    : "text-[#57534E] hover:bg-[#FAF9F5] hover:text-[#141413] border-transparent"
                }`}
              >
                <span className="font-mono text-xs tabular-nums shrink-0">
                  {String(ch.chapter_number).padStart(2, "0")}
                </span>
                <span className="leading-snug">{ch.chapter_title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-3 bg-white border border-[#E6E2D8] rounded-xl p-6 sm:p-8">
        {loadingMaterials ? (
          <div className="p-16 text-center text-xs text-[#57534E]">
            Đang tải nội dung chuyên đề...
          </div>
        ) : chapterContent ? (
          <div className="space-y-4 max-w-[74ch]">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E6E2D8]">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#F2EFE9] text-[#141413] border border-[#E6E2D8]">
                Chuyên đề {selectedChapter}
              </span>
              <span className="text-xs text-[#57534E]">
                Tài liệu lý thuyết và ví dụ chuẩn HSA
              </span>
            </div>
            <div className="text-sm text-[#141413] leading-relaxed">
              <MathText text={chapterContent} />
            </div>
          </div>
        ) : (
          <div className="p-16 text-center text-xs text-[#57534E]">
            Chọn một chuyên đề bên trái để đọc tài liệu.
          </div>
        )}
      </div>
    </div>
  );
}
