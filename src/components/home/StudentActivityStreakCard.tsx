"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { 
  Flame, 
  CheckCircle2, 
  Calendar, 
  ArrowRight, 
  Check, 
  Sparkles,
  Clock,
  Award
} from "lucide-react";

export const STREAK_STORAGE_KEY = "hsa_student_streak_activity_v1";

export interface StudentStreakData {
  checkInDates: string[]; // Danh sách các ngày đã điểm danh dạng YYYY-MM-DD
  streakDays: number;
  lastCheckInDate: string | null;
  totalMinutesToday: number;
  totalQuestionsToday: number;
  totalCorrectToday: number;
  lastActiveDate: string;
}

function formatDateToISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Thuật toán tính Streak chuẩn:
 * - Chuỗi ngày liên tiếp tính từ hôm nay (hoặc hôm qua nếu hôm nay chưa điểm danh).
 * - Nếu hôm qua không điểm danh -> chuỗi về 0.
 */
function calculateCurrentStreak(checkInDates: string[], todayStr: string): number {
  if (!checkInDates || checkInDates.length === 0) return 0;
  
  const sorted = Array.from(new Set(checkInDates)).sort().reverse();
  const today = new Date(todayStr + "T00:00:00");
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDateToISO(yesterday);
  
  const checkedToday = sorted.includes(todayStr);
  const checkedYesterday = sorted.includes(yesterdayStr);
  
  if (!checkedToday && !checkedYesterday) {
    return 0;
  }
  
  let streak = 0;
  let cur = checkedToday ? new Date(today) : new Date(yesterday);
  
  while (true) {
    const curStr = formatDateToISO(cur);
    if (sorted.includes(curStr)) {
      streak++;
      cur.setDate(cur.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
}

/**
 * Tìm ngày Thứ Hai đầu tuần của ngày hiện tại
 */
function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Nếu là Chủ Nhật (0) thì trừ 6, Thứ Hai (1) thì trừ 0
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function StudentActivityStreakCard() {
  const [mounted, setMounted] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  
  const todayStr = useMemo(() => formatDateToISO(new Date()), []);

  const [streakData, setStreakData] = useState<StudentStreakData>(() => ({
    checkInDates: [],
    streakDays: 0,
    lastCheckInDate: null,
    totalMinutesToday: 0,
    totalQuestionsToday: 0,
    totalCorrectToday: 0,
    lastActiveDate: todayStr,
  }));

  // Load và đồng bộ từ LocalStorage
  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(STREAK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudentStreakData;
        const isNewDay = parsed.lastActiveDate !== todayStr;
        
        const activeStreak = calculateCurrentStreak(parsed.checkInDates || [], todayStr);
        
        const synchronized: StudentStreakData = {
          checkInDates: parsed.checkInDates || [],
          streakDays: activeStreak,
          lastCheckInDate: parsed.lastCheckInDate || null,
          totalMinutesToday: isNewDay ? 0 : (parsed.totalMinutesToday || 0),
          totalQuestionsToday: isNewDay ? 0 : (parsed.totalQuestionsToday || 0),
          totalCorrectToday: isNewDay ? 0 : (parsed.totalCorrectToday || 0),
          lastActiveDate: todayStr,
        };

        setStreakData(synchronized);
        localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(synchronized));
      }
    } catch (e) {
      console.error("Failed to load streak activity:", e);
    }

    // Lắng nghe cập nhật từ các phiên học khác
    const handleStorageUpdate = () => {
      try {
        const raw = localStorage.getItem(STREAK_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setStreakData(parsed);
        }
      } catch {}
    };

    window.addEventListener("hsa_streak_updated", handleStorageUpdate);
    window.addEventListener("storage", handleStorageUpdate);
    return () => {
      window.removeEventListener("hsa_streak_updated", handleStorageUpdate);
      window.removeEventListener("storage", handleStorageUpdate);
    };
  }, [todayStr]);

  const isCheckedInToday = Boolean(streakData.checkInDates && streakData.checkInDates.includes(todayStr));

  // 7 ngày trong tuần thực tế (Thứ Hai -> Chủ Nhật)
  const weekDays = useMemo(() => {
    const now = new Date();
    const monday = getMonday(now);
    const dayLabels = [
      { day: "T2", label: "Thứ Hai" },
      { day: "T3", label: "Thứ Ba" },
      { day: "T4", label: "Thứ Tư" },
      { day: "T5", label: "Thứ Năm" },
      { day: "T6", label: "Thứ Sáu" },
      { day: "T7", label: "Thứ Bảy" },
      { day: "CN", label: "Chủ Nhật" },
    ];

    return dayLabels.map((item, idx) => {
      const dayDate = new Date(monday);
      dayDate.setDate(monday.getDate() + idx);
      const dayStr = formatDateToISO(dayDate);
      const isToday = dayStr === todayStr;
      const isCompleted = streakData.checkInDates.includes(dayStr);
      const isPast = dayStr < todayStr;
      const isFuture = dayStr > todayStr;

      return {
        day: item.day,
        label: isToday ? "Hôm nay" : item.label,
        dateStr: dayStr,
        isToday,
        isCompleted,
        isPast,
        isFuture,
      };
    });
  }, [streakData.checkInDates, todayStr]);

  const weeklyCheckInsCount = useMemo(() => {
    return weekDays.filter((d) => d.isCompleted).length;
  }, [weekDays]);

  // Hành động điểm danh: Lưu vĩnh viễn cho ngày hôm nay, KHÔNG thể hoàn tác
  const handleCheckIn = () => {
    if (isCheckedInToday) return; // Đã điểm danh rồi thì không hoàn tác

    const updatedDates = Array.from(new Set([...streakData.checkInDates, todayStr]));
    const newStreak = calculateCurrentStreak(updatedDates, todayStr);
    const updatedMinutes = Math.max(streakData.totalMinutesToday, 5); // Khởi động 5 phút ôn luyện

    const newData: StudentStreakData = {
      ...streakData,
      checkInDates: updatedDates,
      streakDays: newStreak,
      lastCheckInDate: todayStr,
      totalMinutesToday: updatedMinutes,
      lastActiveDate: todayStr,
    };

    setStreakData(newData);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);

    try {
      localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(newData));
      window.dispatchEvent(new Event("hsa_streak_updated"));
    } catch (e) {
      console.error("Failed to save check-in:", e);
    }
  };

  const targetMinutes = 20;
  const minutesToday = streakData.totalMinutesToday;
  const percentTime = Math.min(100, Math.round((minutesToday / targetMinutes) * 100));
  
  const accuracyText = streakData.totalQuestionsToday > 0 
    ? `${Math.round((streakData.totalCorrectToday / streakData.totalQuestionsToday) * 100)}%` 
    : "0%";

  return (
    <div className="relative mx-auto max-w-md w-full rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xl shadow-slate-200/50 space-y-4 font-sans text-slate-800 transition-all hover:shadow-2xl hover:shadow-slate-200/60">
      
      {/* Celebration Popup Toast */}
      {showCelebration && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-1.5 rounded-full shadow-lg text-xs font-black flex items-center gap-1.5 animate-bounce">
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span>+15 XP Điểm Danh Hôm Nay Thành Công!</span>
        </div>
      )}

      {/* Top Bar: User Identity & Streak Pill */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shadow-xs">
            HSA
          </div>
          <div>
            <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span>Học Viên Luyện Thi</span>
              <span className="text-[11px] font-normal text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                2026
              </span>
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 flex items-center gap-1">
              <span>Mục tiêu HSA:</span>
              <span className="font-bold text-blue-600">110 / 150</span>
            </div>
          </div>
        </div>

        {/* Streak Badge (Chuỗi ngày liên tiếp thực tế) */}
        <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200/80 px-2.5 sm:px-3 py-1 rounded-full text-amber-700 font-bold text-xs shadow-xs">
          <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>{mounted ? streakData.streakDays : 0} ngày liên tiếp</span>
        </div>
      </div>

      {/* 7-Day Attendance Matrix (Theo thứ ngày thực tế) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            Nhật ký ôn luyện tuần
          </span>
          <span className="text-emerald-700 font-medium">
            Đã tích lũy {mounted ? weeklyCheckInsCount : 0}/7 ngày
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {weekDays.map((item) => {
            const isChecked = item.isCompleted;

            return (
              <div
                key={item.day}
                title={`${item.label} (${item.dateStr})`}
                className={`p-2 rounded-xl flex flex-col items-center gap-1 transition-all ${
                  item.isToday
                    ? isChecked
                      ? "bg-emerald-50/90 border-2 border-emerald-500 shadow-xs"
                      : "bg-blue-50/80 border-2 border-blue-600 shadow-xs"
                    : isChecked
                    ? "bg-emerald-50/80 border border-emerald-200/80"
                    : "bg-slate-50/70 border border-slate-200/60 opacity-60"
                }`}
              >
                <span
                  className={`text-[11px] font-semibold ${
                    item.isToday 
                      ? isChecked ? "text-emerald-800 font-bold" : "text-blue-700 font-bold" 
                      : "text-slate-500"
                  }`}
                >
                  {item.day}
                </span>
                {isChecked ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                ) : item.isToday ? (
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse my-1" />
                ) : (
                  <span className="text-xs text-slate-400 font-mono">-</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's Learning Progress (Live Time thực tế từ 0) */}
      <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-600 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Thời gian hôm nay
          </span>
          <span className="font-bold text-slate-900">
            {mounted ? minutesToday : 0} / {targetMinutes} phút ({mounted ? percentTime : 0}%)
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              percentTime >= 100 
                ? "bg-emerald-600" 
                : percentTime > 0 
                ? "bg-blue-600" 
                : "bg-slate-300"
            }`}
            style={{ width: `${mounted ? percentTime : 0}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
          <span>
            Đã giải: <b className="text-slate-800 font-semibold">{mounted ? streakData.totalQuestionsToday : 0} câu</b>
          </span>
          <span>
            Độ chính xác: <b className="text-emerald-700 font-semibold">{mounted ? accuracyText : "0%"}</b>
          </span>
        </div>
      </div>

      {/* Quick Action Button & Live Community Pulse */}
      <div className="pt-1 space-y-3 relative">
        {/* Điểm danh tự động qua Quiz Ngày (Đã bỏ điểm danh thủ công) */}
        <div className="flex flex-col sm:flex-row gap-2">
          {isCheckedInToday ? (
            <div className="flex-1 py-2.5 px-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 bg-emerald-600 text-white shadow-xs select-none">
              <CheckCircle2 className="w-4 h-4 text-emerald-100" />
              <span>Đã Điểm Danh Hôm Nay (+20 XP)</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("hero-section");
                if (el) {
                  el.scrollIntoView({ behavior: "smooth" });
                } else {
                  window.location.href = "/#hero-section";
                }
              }}
              className="flex-1 py-2.5 px-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shadow-xs bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white active:scale-[0.98] cursor-pointer hover:shadow-md"
              title="Giải đúng 1 câu Quiz ngày ở đầu trang để tự động điểm danh"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Giải Quiz Ngày Để Tự Động Điểm Danh</span>
            </button>
          )}

          <Link
            href="/exams"
            className="py-2.5 px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1 transition-all shrink-0 cursor-pointer"
          >
            <span>Vào luyện</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Live Community Pulse */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>156 sĩ tử đang online luyện đề</span>
          </div>
          <span className="font-semibold text-blue-600">HSA 2026</span>
        </div>
      </div>
    </div>
  );
}
