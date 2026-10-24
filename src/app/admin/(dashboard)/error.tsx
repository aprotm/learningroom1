"use client";

import React, { useEffect } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin Dashboard Error:", error);
  }, [error]);

  return (
    <div className="bg-white rounded-2xl border border-rose-200 p-8 max-w-2xl mx-auto shadow-sm text-center space-y-4 my-8">
      <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center mx-auto">
        <AlertCircle className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <h2 className="text-base font-bold text-slate-900">
          Sự cố khi tải dữ liệu trang Quản trị
        </h2>
        <p className="text-xs text-slate-500">
          Hệ thống gặp lỗi trong quá trình kết xuất dữ liệu hoặc mạng bị gián đoạn.
        </p>
      </div>

      {error?.message && (
        <div className="p-3 bg-slate-900 text-rose-400 font-mono text-xs rounded-xl overflow-x-auto text-left leading-normal select-all">
          <div><strong>Chi tiết:</strong> {error.message}</div>
          {error.digest && <div className="text-slate-500 mt-1">Digest: {error.digest}</div>}
        </div>
      )}

      <div className="pt-2">
        <Button
          onClick={() => reset()}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded-lg cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          <span>Thử tải lại dữ liệu</span>
        </Button>
      </div>
    </div>
  );
}
