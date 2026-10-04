"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Radar, ArrowRight, Info } from "lucide-react";

interface CompetencyRadarMatrixProps {
  dynamicScore: number;
}

export function CompetencyRadarMatrix({ dynamicScore }: CompetencyRadarMatrixProps) {
  const [activeCompetency, setActiveCompetency] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 lg:p-7 border border-slate-200/90 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
              Ma Trận 15 Chiều Năng Lực
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5">
              Biểu Đồ Radar Đánh Giá
            </h3>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              <span>Hiện tại ({dynamicScore.toFixed(1)}đ)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
              <span>Chuẩn IT1 (105đ)</span>
            </span>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Mức độ thuần thục 15 chuẩn năng lực then chốt của bài thi HSA ĐHQGHN
        </p>
      </div>

      {/* SVG Radar Chart */}
      <div className="relative w-full max-w-md mx-auto aspect-square my-4 flex items-center justify-center">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 400 400">
          {/* Concentric Polygons */}
          <polygon
            fill="none"
            points="200,168 213,172 224,180 231,192 231,207 225,219 214,227 200,232 186,227 175,219 169,207 169,192 176,180 187,172 200,168"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
          <polygon
            fill="none"
            points="200,136 226,144 248,160 262,184 262,214 250,238 228,254 200,264 172,254 150,238 138,214 138,184 152,160 174,144 200,136"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
          <polygon
            fill="none"
            points="200,104 239,116 272,140 293,176 293,221 275,257 242,281 200,296 158,281 125,257 107,221 107,176 128,140 161,116 200,104"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
          <polygon
            fill="none"
            points="200,72 252,88 296,120 324,168 324,228 300,276 256,308 200,328 144,308 100,276 76,228 76,168 104,120 148,88 200,72"
            stroke="#CBD5E1"
            strokeDasharray="2 2"
            strokeWidth="1"
          />
          <polygon
            fill="none"
            points="200,40 265,60 320,100 355,160 355,235 325,295 270,335 200,360 130,335 75,295 45,235 45,160 80,100 135,60 200,40"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />

          {/* Radial Axis Lines */}
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="200" y1="200" y2="40" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="265" y1="200" y2="60" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="320" y1="200" y2="100" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="355" y1="200" y2="160" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="355" y1="200" y2="235" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="325" y1="200" y2="295" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="270" y1="200" y2="335" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="200" y1="200" y2="360" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="130" y1="200" y2="335" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="75" y1="200" y2="295" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="45" y1="200" y2="235" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="45" y1="200" y2="160" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="80" y1="200" y2="100" />
          <line stroke="#F1F5F9" strokeWidth="1" x1="200" x2="135" y1="200" y2="60" />

          {/* Benchmark Target Area (Grey polygon) */}
          <polygon
            fill="#64748B"
            fillOpacity="0.06"
            points="200,68 250,85 305,115 330,170 330,225 295,280 250,310 200,330 150,310 95,280 70,225 70,170 95,115 145,85 200,68"
            stroke="#94A3B8"
            strokeDasharray="3 3"
            strokeWidth="1.5"
          />

          {/* Student Current Area (Blue polygon) */}
          <polygon
            fill="#2563EB"
            fillOpacity="0.14"
            points="200,90 235,100 295,130 310,180 280,215 260,260 215,290 200,305 145,295 110,265 90,215 110,185 130,135 160,105 200,90"
            stroke="#2563EB"
            strokeWidth="2"
          />

          {/* Vertex Dots */}
          <circle cx="200" cy="90" fill="#2563EB" r="3.5" />
          <circle cx="235" cy="100" fill="#2563EB" r="3.5" />
          <circle cx="295" cy="130" fill="#2563EB" r="3.5" />
          <circle cx="310" cy="180" fill="#2563EB" r="3.5" />
          <circle cx="280" cy="215" fill="#64748B" r="3.5" />
          <circle cx="260" cy="260" fill="#64748B" r="3.5" />
          <circle cx="215" cy="290" fill="#2563EB" r="3.5" />
          <circle cx="200" cy="305" fill="#2563EB" r="3.5" />
          <circle cx="145" cy="295" fill="#2563EB" r="3.5" />
          <circle cx="110" cy="265" fill="#2563EB" r="3.5" />
          <circle cx="90" cy="215" fill="#2563EB" r="3.5" />
          <circle cx="110" cy="185" fill="#2563EB" r="3.5" />
          <circle cx="130" cy="135" fill="#2563EB" r="3.5" />
          <circle cx="160" cy="105" fill="#2563EB" r="3.5" />

          {/* Labels */}
          <text fill="#475569" fontSize="10" fontWeight="600" textAnchor="middle" x="200" y="30">Tư duy Logic (82%)</text>
          <text fill="#475569" fontSize="10" textAnchor="start" x="275" y="52">Mô hình hóa (75%)</text>
          <text fill="#475569" fontSize="10" textAnchor="start" x="330" y="95">Giải quyết v/đề (84%)</text>
          <text fill="#475569" fontSize="10" textAnchor="start" x="365" y="160">Thấu hiểu ngữ bản</text>
          <text fill="#DC2626" fontSize="10" fontWeight="700" textAnchor="start" x="365" y="240">Đảo ngữ Anh (-4đ)</text>
          <text fill="#0F172A" fontSize="10" fontWeight="600" textAnchor="start" x="330" y="305">Ngữ pháp (42%)</text>
          <text fill="#475569" fontSize="10" textAnchor="middle" x="270" y="352">Bản chất Vật lý</text>
          <text fill="#475569" fontSize="10" textAnchor="middle" x="200" y="380">Không gian hình học</text>
          <text fill="#475569" fontSize="10" textAnchor="middle" x="130" y="352">Xác suất thống kê</text>
          <text fill="#475569" fontSize="10" textAnchor="end" x="40" y="305">Đọc hiểu tốc độ</text>
          <text fill="#475569" fontSize="10" textAnchor="end" x="35" y="240">Nghị luận văn bản</text>
          <text fill="#475569" fontSize="10" textAnchor="end" x="35" y="160">Biểu đồ bảng biểu</text>
          <text fill="#475569" fontSize="10" textAnchor="end" x="75" y="95">Xử lý số liệu</text>
          <text fill="#475569" fontSize="10" textAnchor="end" x="125" y="52">Suy luận ngữ liệu</text>
        </svg>
      </div>

      {/* IRT Insight Footer */}
      <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <Info className="w-4 h-4 text-blue-600 shrink-0" />
          <span>Góc nhìn IRT: <strong className="text-slate-900">11/15</strong> năng lực trong ngưỡng an toàn Top 1 ĐHQGHN.</span>
        </span>
        <Link 
          href="/exams" 
          className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 cursor-pointer"
        >
          <span>Chi tiết 15 chuẩn</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
