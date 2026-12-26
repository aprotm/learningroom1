import React from "react";
import Link from "next/link";
import { Lock, History, BookOpen, AlertCircle, CheckCircle2 } from "lucide-react";
import { ExamSessionRecord } from "@/lib/examSessionService";

interface ExamSessionLockedNoticeProps {
  session: ExamSessionRecord;
}

export function ExamSessionLockedNotice({ session }: ExamSessionLockedNoticeProps) {
  const formattedDate = session.submittedAt
    ? new Date(session.submittedAt).toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "Vừa xong";

  const reviewUrl = session.attemptId
    ? `/exam/${session.examId}/review?attemptId=${session.attemptId}`
    : `/exam/${session.examId}/review`;

  return (
    <div className="min-h-screen bg-[#FBF7F2] dark:bg-[#140B09] flex flex-col justify-center items-center px-4 py-12 font-sans select-none text-[#1F1411] dark:text-[#F3ECE4] transition-colors">
      {/* Container with academic border */}
      <div className="w-full max-w-[640px] rounded-3xl border border-[#E5DACF] dark:border-[#2D1C17] bg-white dark:bg-[#1A100D] p-6 sm:p-10 shadow-xl space-y-7">
        
        {/* Top Header Badge */}
        <div className="flex items-center justify-between border-b border-[#ECE2D8] dark:border-[#2D1C17] pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] dark:bg-[#38230D] text-[#B45309] dark:text-[#F59E0B] flex items-center justify-center shrink-0 border border-[#FDE68A] dark:border-[#523315]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#B45309] dark:text-[#F59E0B]">
                Trung Tâm Khảo Thí ĐHQGHN
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#1F1411] dark:text-white">
                Khóa Truy Cập Phiên Thi Trực Tiếp
              </h1>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FEF2F2] dark:bg-[#3A1412] text-[#DC2626] dark:text-[#F87171] border border-[#FECACA] dark:border-[#591C1A]">
            <span className="w-2 h-2 rounded-full bg-[#DC2626] animate-pulse"></span>
            Đã Nộp Bài
          </span>
        </div>

        {/* Informative Lead */}
        <div className="space-y-2">
          <p className="text-sm sm:text-base leading-relaxed text-[#5C4D44] dark:text-[#C5B7AD]">
            Đường dẫn phiên thi này gắn liền với mã định danh bảo mật 1 lần. Hệ thống ghi nhận bạn đã hoàn thành và nộp bài lúc{" "}
            <strong className="text-[#1F1411] dark:text-white font-bold">{formattedDate}</strong>.
          </p>
          <div className="p-3.5 rounded-xl bg-[#FFFBEB] dark:bg-[#251B12] border border-[#FDE68A] dark:border-[#4E341B] flex items-start gap-2.5 text-xs text-[#92400E] dark:text-[#FBBF24]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Theo quy chế khảo thí chống gian lận trực tuyến, phiên thi sau khi nộp sẽ tự động vô hiệu hóa quyền làm lại trực tiếp qua đường link cũ. Để tra cứu kết quả và xem giải thích chuẩn sư phạm, vui lòng truy cập <strong>Lịch sử làm bài</strong>.
            </span>
          </div>
        </div>

        {/* Candidate & Session Details Card */}
        <div className="rounded-2xl border border-[#ECE2D8] dark:border-[#2D1C17] bg-[#FBF7F2] dark:bg-[#140B09] p-4 sm:p-5 space-y-3 text-xs sm:text-sm">
          <div className="flex items-center justify-between pb-2 border-b border-[#ECE2D8] dark:border-[#2D1C17]">
            <span className="text-[#7A6B63] dark:text-[#9A8B81] font-medium">Mã đề thi:</span>
            <span className="font-extrabold text-[#1F1411] dark:text-white">{session.examTitle}</span>
          </div>
          <div className="flex items-center justify-between pb-2 border-b border-[#ECE2D8] dark:border-[#2D1C17]">
            <span className="text-[#7A6B63] dark:text-[#9A8B81] font-medium">Số Báo Danh (SBD):</span>
            <span className="font-mono font-bold text-[#B45309] dark:text-[#F59E0B]">{session.candidateCode}</span>
          </div>
          <div className="flex items-center justify-between pb-2 border-b border-[#ECE2D8] dark:border-[#2D1C17]">
            <span className="text-[#7A6B63] dark:text-[#9A8B81] font-medium">Mã phiên làm bài:</span>
            <span className="font-mono text-xs text-[#5C4D44] dark:text-[#C5B7AD]">{session.token}</span>
          </div>
          {session.score !== undefined && (
            <div className="flex items-center justify-between pt-1">
              <span className="text-[#7A6B63] dark:text-[#9A8B81] font-medium">Điểm số ghi nhận:</span>
              <span className="font-extrabold text-base text-emerald-700 dark:text-emerald-400">
                {session.score} / {session.maxScore || 150} điểm
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2">
          <Link
            href="/exams"
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border border-[#D9CFC6] dark:border-[#3D2924] bg-white dark:bg-[#1E1310] hover:bg-[#F4EDE4] dark:hover:bg-[#281814] text-[#1F1411] dark:text-[#F3ECE4] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#7A6B63]" />
            <span>Về Kho đề thi</span>
          </Link>

          <Link
            href={reviewUrl}
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-[#B45309] hover:bg-[#9A4407] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
          >
            <History className="w-4 h-4" />
            <span>Xem lại bài làm trong Lịch sử &rarr;</span>
          </Link>
        </div>

        {/* Security Footer Notice */}
        <div className="text-center pt-2">
          <p className="text-[11px] text-[#8C7D75] dark:text-[#887870] uppercase tracking-wider font-semibold">
            Bảo mật khảo thí · VNU Hanoi CBT Engine · Khóa phiên tự động
          </p>
        </div>

      </div>
    </div>
  );
}
