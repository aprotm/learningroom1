"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Home, ChevronDown, ChevronUp } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    console.error("Global Application Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-5">
        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Đã có sự cố xảy ra
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            Hệ thống đang phục hồi dữ liệu hoặc kết nối dịch vụ bị gián đoạn tạm thời.
          </p>
        </div>

        {error?.message && (
          <div className="text-left space-y-1.5">
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 mx-auto"
            >
              <span>{showDetails ? "Ẩn chi tiết kỹ thuật" : "Xem chi tiết lỗi"}</span>
              {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showDetails && (
              <div className="p-3 bg-slate-900 text-rose-400 font-mono text-[11px] rounded-xl overflow-x-auto max-h-36 leading-normal select-all">
                <div><strong>Lỗi:</strong> {error.message}</div>
                {error.digest && <div className="text-slate-500 mt-1">Digest: {error.digest}</div>}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Thử lại</span>
          </button>

          <Link
            href="/"
            className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
