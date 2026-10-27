"use client";

import React, { useState } from "react";

export function TargetScoreCalculator() {
  const [target, setTarget] = useState<80 | 95 | 110>(95);

  const data = {
    80: {
      quantScore: "28 / 50 câu",
      quantDesc: "Chắc chắn 25 câu trắc nghiệm thông hiểu và ít nhất 3 câu điền số tự luận.",
      qualScore: "27 / 50 câu",
      qualDesc: "Đúng tối thiểu 2 trong 5 bài đọc chùm và xử lý tốt các câu từ vựng ngữ pháp.",
      part3Score: "25 / 50 câu",
      part3Desc: "Mục tiêu đạt khoảng 8-9 câu đúng mỗi môn trong 3 môn tự chọn.",
      evalNote: "Mức điểm đạt chuẩn đầu ra và an toàn cho các ngành thuộc khối khoa học xã hội, kinh tế cơ bản của ĐHQGHN."
    },
    95: {
      quantScore: "33 / 50 câu",
      quantDesc: "Cần ăn chắc 28 câu trắc nghiệm cơ bản và tối thiểu 5 câu điền số tự luận.",
      qualScore: "32 / 50 câu",
      qualDesc: "Xử lý chính xác 3 trong 5 bài đọc chùm và không sai câu hỏi từ vựng đơn.",
      part3Score: "30 / 50 câu",
      part3Desc: "Chia đều mục tiêu khoảng 10 câu đúng mỗi môn trong 3 môn tự chọn.",
      evalNote: "Đây là mức điểm cạnh tranh cao, đủ điều kiện xét tuyển vào nhiều ngành đào tạo trọng điểm của ĐHQGHN, NEU, FTU."
    },
    110: {
      quantScore: "40 / 50 câu",
      quantDesc: "Đòi hỏi làm đúng tối thiểu 10/15 câu điền số và không được sai câu trắc nghiệm cơ bản.",
      qualScore: "36 / 50 câu",
      qualDesc: "Đọc hiểu xuất sắc 4 trong 5 chùm bài đọc và vững chắc kiến thức văn học sử.",
      part3Score: "35 / 50 câu",
      part3Desc: "Mục tiêu đạt từ 12 câu đúng trở lên cho mỗi môn khoa học tự chọn.",
      evalNote: "Thuộc top 1% thí sinh điểm cao nhất toàn khóa, mở rộng cơ hội trúng tuyển vào các ngành Y Dược, Khoa học Máy tính UET."
    }
  }[target];

  return (
    <section id="tinh-diem-muc-tieu" className="scroll-mt-20 bg-white rounded-2xl border-2 border-slate-900 p-6 sm:p-8 space-y-6 shadow-brutal-lg">
      
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-slate-900 pb-4">
        <div>
          <div className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">CÔNG CỤ THỰC CHIẾN</div>
          <h2 className="text-2xl font-serif font-black text-slate-950 tracking-tight mt-0.5">
            Mục Tiêu Điểm Số & Phân Bổ Chỉ Tiêu 3 Phần
          </h2>
          <p className="text-xs text-slate-600 mt-1 font-sans">
            Chọn mốc điểm mục tiêu để xem số câu cần ăn chắc ở từng phần thi.
          </p>
        </div>

        {/* Action Tabs */}
        <div className="flex items-center gap-2 font-mono text-xs font-black">
          {[80, 95, 110].map((score) => (
            <button
              key={score}
              type="button"
              onClick={() => setTarget(score as 80 | 95 | 110)}
              className={`px-3.5 py-2 rounded-xl border-2 border-slate-900 shadow-brutal-sm transition-all ${
                target === score 
                  ? "bg-slate-900 text-white" 
                  : "bg-white hover:bg-slate-100 text-slate-900"
              }`}
            >
              Mốc {score}+
            </button>
          ))}
        </div>
      </div>

      {/* Grid of 3 Sections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        <div className="p-5 rounded-xl border-2 border-slate-900 bg-slate-50 space-y-2 shadow-brutal-sm">
          <div className="text-xs font-mono text-slate-500 uppercase font-bold">Phần 1: Toán học (50 câu)</div>
          <div className="text-3xl font-mono font-black text-blue-700">{data.quantScore}</div>
          <div className="text-xs text-slate-700 leading-relaxed font-sans">
            {data.quantDesc}
          </div>
        </div>

        <div className="p-5 rounded-xl border-2 border-slate-900 bg-slate-50 space-y-2 shadow-brutal-sm">
          <div className="text-xs font-mono text-slate-500 uppercase font-bold">Phần 2: Ngữ văn (50 câu)</div>
          <div className="text-3xl font-mono font-black text-amber-700">{data.qualScore}</div>
          <div className="text-xs text-slate-700 leading-relaxed font-sans">
            {data.qualDesc}
          </div>
        </div>

        <div className="p-5 rounded-xl border-2 border-slate-900 bg-slate-50 space-y-2 shadow-brutal-sm">
          <div className="text-xs font-mono text-slate-500 uppercase font-bold">Phần 3: Tự chọn (50 câu)</div>
          <div className="text-3xl font-mono font-black text-emerald-700">{data.part3Score}</div>
          <div className="text-xs text-slate-700 leading-relaxed font-sans">
            {data.part3Desc}
          </div>
        </div>

      </div>

      {/* Evaluation Box */}
      <div className="p-4 rounded-xl border-2 border-slate-900 bg-blue-50/60 text-xs text-slate-800 leading-relaxed font-sans">
        <strong>Nhận định mốc {target}/150:</strong> {data.evalNote}
      </div>

    </section>
  );
}
