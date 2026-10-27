import React from "react";
import Link from "next/link";

export function HsaExamStructureSection() {
  return (
    <section id="cau-truc-195p" className="scroll-mt-20 space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-slate-900 pb-4">
        <div>
          <div className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">QUY CHUẨN ĐỀ THI ĐHQGHN</div>
          <h2 className="text-2xl font-serif font-black text-slate-950 tracking-tight mt-0.5">
            Cấu Trúc 3 Phần & Định Mức Thời Gian Từng Câu
          </h2>
        </div>
        <div className="text-xs font-mono font-bold text-slate-700 bg-white px-3 py-1.5 rounded-lg border-2 border-slate-900 shadow-brutal-sm">
          Tổng thời gian: 195 phút · 150 điểm
        </div>
      </div>

      {/* 3 Sections Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Phần 1 */}
        <div className="bg-white rounded-2xl border-2 border-slate-900 p-6 space-y-4 shadow-brutal flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-700 font-bold border border-blue-300">
                Phần 1 (Bắt buộc)
              </span>
              <span className="font-black text-slate-900">75 Phút</span>
            </div>
            
            <h3 className="text-lg font-serif font-black text-slate-950">
              Toán Học & Xử Lí Số Liệu
            </h3>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-300 font-mono text-xs space-y-1.5 text-slate-800">
              <div className="flex justify-between"><span>Số câu:</span><strong>50 câu</strong></div>
              <div className="flex justify-between"><span>Định mức:</span><strong className="text-blue-700">~90 giây / câu</strong></div>
              <div className="flex justify-between"><span>Hình thức:</span><strong>35 trắc nghiệm + 15 điền số</strong></div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              Kiểm tra tư duy logic, hình học không gian Oxyz, giải tích và xử lý số liệu thực tế. Hết 75 phút hệ thống tự động khóa phần 1 và chuyển sang phần 2.
            </p>
          </div>

          <Link href="/exam/dinh-luong-01" className="btn-brutal w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-900 text-xs font-bold font-mono text-center border-2 border-slate-900 shadow-brutal-sm transition-colors">
            Luyện 50 câu Định Lượng →
          </Link>
        </div>

        {/* Phần 2 */}
        <div className="bg-white rounded-2xl border-2 border-slate-900 p-6 space-y-4 shadow-brutal flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold border border-amber-300">
                Phần 2 (Bắt buộc)
              </span>
              <span className="font-black text-slate-900">60 Phút</span>
            </div>
            
            <h3 className="text-lg font-serif font-black text-slate-950">
              Ngôn Ngữ & Văn Học
            </h3>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-300 font-mono text-xs space-y-1.5 text-slate-800">
              <div className="flex justify-between"><span>Số câu:</span><strong>50 câu</strong></div>
              <div className="flex justify-between"><span>Định mức:</span><strong className="text-amber-700">~72 giây / câu</strong></div>
              <div className="flex justify-between"><span>Hình thức:</span><strong>25 câu đơn + 5 bài đọc chùm</strong></div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              25 câu phân tích cấu trúc ngôn ngữ, lỗi câu, phong cách văn bản và 5 bài đọc hiểu ngữ cảnh dài (mỗi bài kèm đúng 5 câu hỏi con khai thác sâu).
            </p>
          </div>

          <Link href="/exam/dinh-tinh-01" className="btn-brutal w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-900 text-xs font-bold font-mono text-center border-2 border-slate-900 shadow-brutal-sm transition-colors">
            Luyện 50 câu Định Tính →
          </Link>
        </div>

        {/* Phần 3 */}
        <div className="bg-white rounded-2xl border-2 border-slate-900 p-6 space-y-4 shadow-brutal flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-bold border border-emerald-300">
                Phần 3 (Tự chọn)
              </span>
              <span className="font-black text-slate-900">60 Phút</span>
            </div>
            
            <h3 className="text-lg font-serif font-black text-slate-950">
              Khoa Học HOẶC Tiếng Anh
            </h3>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-300 font-mono text-xs space-y-1.5 text-slate-800">
              <div className="flex justify-between"><span>Số câu:</span><strong>50 câu</strong></div>
              <div className="flex justify-between"><span>Định mức:</span><strong className="text-emerald-700">~72 giây / câu</strong></div>
              <div className="flex justify-between"><span>Tùy chọn:</span><strong>3 môn KHTN hoặc 50 câu Anh</strong></div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              Thí sinh chọn thi 3 trong 5 môn Khoa học (Lí, Hóa, Sinh, Sử, Địa) hoặc toàn bộ Tiếng Anh (30 câu từ vựng ngữ pháp + 3 chùm đọc hiểu + 5 câu tình huống).
            </p>
          </div>

          <Link href="/exam/tieng-anh-01" className="btn-brutal w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-900 text-xs font-bold font-mono text-center border-2 border-slate-900 shadow-brutal-sm transition-colors">
            Luyện 50 câu Tự Chọn →
          </Link>
        </div>

      </div>

    </section>
  );
}
