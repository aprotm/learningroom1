"use client";

import React, { useState, useMemo } from "react";
import { Sliders, Sparkles, CheckCircle2, TrendingUp, AlertCircle } from "lucide-react";

interface ScoreTuningConsoleProps {
  dynamicScore: number;
}

export function ScoreTuningConsole({ dynamicScore }: ScoreTuningConsoleProps) {
  const [sliderMath, setSliderMath] = useState(3);
  const [sliderLit, setSliderLit] = useState(2);
  const [sliderSci, setSliderSci] = useState(1);

  // Base NV1 probability based on user current score
  const baseNV1Prob = useMemo(() => {
    // If student has ~96.5, base prob is ~78.5%
    return Math.max(40, Math.min(95, 78.5 + (dynamicScore - 96.5) * 1.2));
  }, [dynamicScore]);

  // Simulation calculation
  const { simulatedProb, simulatedDelta } = useMemo(() => {
    const totalGain = (sliderMath * 1.8) + (sliderLit * 1.4) + (sliderSci * 1.1);
    const prob = Math.min(98.8, baseNV1Prob + totalGain);
    const delta = prob - baseNV1Prob;
    return {
      simulatedProb: prob,
      simulatedDelta: delta,
    };
  }, [sliderMath, sliderLit, sliderSci, baseNV1Prob]);

  const hustGapVal = dynamicScore - 104.5;
  const uetGapVal = dynamicScore - 94.0;
  const neuGapVal = dynamicScore - 92.5;

  const formatDelta = (val: number) => {
    const formatted = val.toFixed(1);
    return val > 0 ? `+${formatted}` : formatted;
  };

  return (
    <section className="w-full flex flex-col gap-5">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
            Dự Phóng Xét Tuyển
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Mục Tiêu &amp; Xác Suất Đỗ Nguyện Vọng
          </h2>
        </div>
        <span className="text-xs text-slate-500 font-medium">
          Mô phỏng 10,000 lượt dựa trên phổ điểm chuẩn HSA 2024
        </span>
      </div>

      {/* 3 University Aspiration Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: HUST IT1 */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-blue-600 font-bold uppercase tracking-wider">
                Nguyện Vọng 1
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold ${
                hustGapVal >= 0 
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60" 
                  : "bg-amber-50 text-amber-800 border border-amber-200/60"
              }`}>
                {hustGapVal >= 0 ? "Vùng an toàn" : "Cần bù điểm"}
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mt-2 leading-snug">
              ĐH Bách Khoa Hà Nội (HUST)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Khoa học Máy tính (IT1)</p>

            <div className="mt-4 bg-slate-50 rounded-2xl p-3.5 flex flex-col gap-2 border border-slate-200/60 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Điểm chuẩn 2024:</span>
                <span className="font-mono text-slate-900 font-bold">104.5 đ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Điểm dự phóng:</span>
                <span className="font-mono text-slate-900 font-bold">{dynamicScore.toFixed(1)} đ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Biên độ chênh lệch:</span>
                <span className={`font-mono font-bold ${hustGapVal >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {formatDelta(hustGapVal)} đ
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-slate-500 font-medium">Xác suất trúng tuyển:</span>
              <span className="text-base font-black text-slate-900">{baseNV1Prob.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                style={{ width: `${baseNV1Prob}%` }} 
              />
            </div>
            <p className="text-slate-500 mt-2 text-[11px] leading-relaxed">
              Trọng tâm: <strong className="text-slate-800 font-semibold">Tích phân &amp; Hình không gian</strong> (+4.5đ)
            </p>
          </div>
        </div>

        {/* Card 2: UET Automation */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-emerald-600 font-bold uppercase tracking-wider">
                Nguyện Vọng 2
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold ${
                uetGapVal >= 0 
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60" 
                  : "bg-amber-50 text-amber-800 border border-amber-200/60"
              }`}>
                {uetGapVal >= 0 ? `Vùng an toàn (${formatDelta(uetGapVal)}đ)` : "Cần bù điểm"}
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mt-2 leading-snug">
              ĐH Công Nghệ (UET - ĐHQGHN)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Kỹ thuật ĐK &amp; Tự động hóa</p>

            <div className="mt-4 bg-slate-50 rounded-2xl p-3.5 flex flex-col gap-2 border border-slate-200/60 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Điểm chuẩn 2024:</span>
                <span className="font-mono text-slate-900 font-bold">94.0 đ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Điểm dự phóng:</span>
                <span className="font-mono text-slate-900 font-bold">{dynamicScore.toFixed(1)} đ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Biên độ chênh lệch:</span>
                <span className={`font-mono font-bold ${uetGapVal >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {formatDelta(uetGapVal)} đ
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-slate-500 font-medium">Xác suất trúng tuyển:</span>
              <span className="text-base font-black text-slate-900">91.2%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: "91.2%" }} />
            </div>
            <p className="text-slate-500 mt-2 text-[11px] leading-relaxed">
              Vị thế vững chắc, duy trì giải đề đều đặn để giữ nhịp phản xạ.
            </p>
          </div>
        </div>

        {/* Card 3: NEU Data Science */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-purple-600 font-bold uppercase tracking-wider">
                Nguyện Vọng 3
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold ${
                neuGapVal >= 0 
                  ? "bg-purple-50 text-purple-800 border border-purple-200/60" 
                  : "bg-amber-50 text-amber-800 border border-amber-200/60"
              }`}>
                {neuGapVal >= 0 ? `Dự phòng an toàn (${formatDelta(neuGapVal)}đ)` : "Cần bù điểm"}
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mt-2 leading-snug">
              ĐH Kinh Tế Quốc Dân (NEU)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Khoa học Dữ liệu &amp; Phân tích KD</p>

            <div className="mt-4 bg-slate-50 rounded-2xl p-3.5 flex flex-col gap-2 border border-slate-200/60 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Điểm chuẩn 2024:</span>
                <span className="font-mono text-slate-900 font-bold">92.5 đ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Điểm dự phóng:</span>
                <span className="font-mono text-slate-900 font-bold">{dynamicScore.toFixed(1)} đ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Biên độ chênh lệch:</span>
                <span className={`font-mono font-bold ${neuGapVal >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {formatDelta(neuGapVal)} đ
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-slate-500 font-medium">Xác suất trúng tuyển:</span>
              <span className="text-base font-black text-slate-900">94.8%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full rounded-full" style={{ width: "94.8%" }} />
            </div>
            <p className="text-slate-500 mt-2 text-[11px] leading-relaxed">
              Ngưỡng an toàn bảo đảm, không cần gia tăng áp lực ở nhóm này.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Score Tuning Console */}
      <div className="w-full bg-white rounded-3xl p-5 sm:p-6 lg:p-7 border border-slate-200/90 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Sliders className="w-4 h-4" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                Bảng Điều Khiển Giả Lập Bù Điểm
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Kéo thanh trượt để ước tính mức tác động lên xác suất đỗ NV1 (Bách Khoa IT1)
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 px-4 py-2 rounded-2xl shrink-0">
            <span className="text-xs text-slate-500 font-medium">Xác suất mới:</span>
            <span className="text-lg font-black text-slate-900">
              {simulatedProb.toFixed(1)}%
            </span>
            <span className="font-mono text-xs text-emerald-600 font-bold">
              +{simulatedDelta.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* 3 Range Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          {/* Slider 1: Math */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-800 font-bold">Tư duy Định lượng (Toán)</span>
              <span className="font-mono text-blue-600 font-black">+{sliderMath} đ</span>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              value={sliderMath}
              onChange={(e) => setSliderMath(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Hiện tại 36.5</span>
              <span>Trần 44.5</span>
            </div>
          </div>

          {/* Slider 2: Literature */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-800 font-bold">Tư duy Định tính (Văn học)</span>
              <span className="font-mono text-blue-600 font-black">+{sliderLit} đ</span>
            </div>
            <input
              type="range"
              min={0}
              max={6}
              value={sliderLit}
              onChange={(e) => setSliderLit(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Hiện tại 39.0</span>
              <span>Trần 45.0</span>
            </div>
          </div>

          {/* Slider 3: Science / English */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-800 font-bold">Khoa học / Tiếng Anh</span>
              <span className="font-mono text-blue-600 font-black">+{sliderSci} đ</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              value={sliderSci}
              onChange={(e) => setSliderSci(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Hiện tại 21.0</span>
              <span>Trần 31.0</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
