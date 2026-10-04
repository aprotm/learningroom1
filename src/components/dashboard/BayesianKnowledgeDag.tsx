"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Network, AlertTriangle, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";

interface BayesianKnowledgeDagProps {
  dynamicScore: number;
}

export function BayesianKnowledgeDag({ dynamicScore }: BayesianKnowledgeDagProps) {
  const [activeRemedy, setActiveRemedy] = useState<number | null>(null);

  const bottlenecks = [
    {
      id: 1,
      subject: "TOÁN",
      penalty: "-4.5 đ",
      title: "Đạo hàm bậc hai f''(x) & Điểm uốn đồ thị",
      impact: "Ảnh hưởng lan tỏa: Tương giao đồ thị có tham số m & Tối ưu hóa cực trị.",
      count: "4 câu trong đề thi",
      drillSkill: "QUANT_CALCULUS_EXTREMA",
    },
    {
      id: 2,
      subject: "NGOẠI NGỮ",
      penalty: "-3.0 đ",
      title: "Đảo ngữ phủ định & Trợ động từ giả định",
      impact: "Ảnh hưởng: Đọc điền từ đoạn văn và Tìm lỗi sai ngữ pháp nâng cao.",
      count: "3 câu trong đề thi",
      drillSkill: "ENG_INVERSION_GRAMMAR",
    },
    {
      id: 3,
      subject: "ĐỌC DỮ LIỆU",
      penalty: "-2.0 đ",
      title: "Biểu đồ tần số ghép nhóm & Giá trị đại diện",
      impact: "Thời gian làm bài 112s/câu (vượt chuẩn 40s), dễ nhầm mốc nửa khoảng.",
      count: "2 câu trong đề thi",
      drillSkill: "QUANT_STATS_HISTOGRAM",
    },
  ];

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 lg:p-7 border border-slate-200/90 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
              Mô Hình Mạng Bayes
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5">
              3 Nút Nghẽn Chuỗi Trọng Điểm
            </h3>
          </div>
          <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Network className="w-4 h-4" />
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Sai nút gốc kéo theo mất điểm chuỗi câu liên đới
        </p>

        {/* 3 Bottlenecks List */}
        <div className="mt-4 flex flex-col gap-3">
          {bottlenecks.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col gap-1.5 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-slate-600 font-extrabold uppercase tracking-wider">
                  NÚT NGHẼN #{item.id} · {item.subject}
                </span>
                <span className="font-mono text-xs text-rose-600 font-bold">
                  {item.penalty}
                </span>
              </div>
              <h4 className="text-xs font-bold text-slate-900 leading-snug">
                {item.title}
              </h4>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                {item.impact}
              </p>
              <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/60 mt-0.5">
                <span className="text-[11px] text-slate-400 font-medium">
                  {item.count}
                </span>
                <Link
                  href="/mistakes"
                  className="text-blue-600 hover:text-blue-700 font-mono text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span>Khắc phục</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 pt-2">
        <Link
          href="/exams"
          className="w-full py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs text-center transition-all shadow-xs block active:scale-98"
        >
          Xem lộ trình khắc phục 3 ngày
        </Link>
      </div>
    </div>
  );
}
