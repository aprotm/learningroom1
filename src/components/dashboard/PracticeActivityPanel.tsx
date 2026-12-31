"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, Target } from "lucide-react";
import type { ExamAttempt } from "@/types/user";

interface PracticeActivityPanelProps {
  attempts: ExamAttempt[];
  bestScore: number;
  avgScored: number;
  targetScore: number;
  onTargetChange: (nextTarget: number) => void;
  isReadOnlyPreview?: boolean;
}

const TARGET_PRESETS = [90, 100, 110, 120];
const MAX_SCORE = 150;
const WEEKS_TO_SHOW = 12;
const TOTAL_DAYS = WEEKS_TO_SHOW * 7;

interface DayCell {
  key: string;
  dateLabel: string;
  count: number;
  topScore: number;
  isToday: boolean;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getIntensityClass(count: number): string {
  if (count >= 3) return "bg-[#047857] border-[#065F46]";
  if (count === 2) return "bg-[#34D399] border-[#10B981]/60";
  if (count === 1) return "bg-[#A7F3D0] border-[#6EE7B7]";
  return "bg-[#F2EFE9] border-[#E6E2D8]";
}

export function PracticeActivityPanel({
  attempts,
  bestScore,
  avgScored,
  targetScore,
  onTargetChange,
  isReadOnlyPreview = false,
}: PracticeActivityPanelProps) {
  const [hoveredDay, setHoveredDay] = useState<DayCell | null>(null);

  const { columns, activeDays, totalInWindow, currentStreak } = useMemo(() => {
    const byDate = new Map<string, { count: number; topScore: number }>();

    for (const att of attempts || []) {
      const parsed = new Date(att.createdAt);
      if (Number.isNaN(parsed.getTime())) continue;
      const key = toLocalDateKey(parsed);
      const prev = byDate.get(key) || { count: 0, topScore: 0 };
      prev.count += 1;
      prev.topScore = Math.max(prev.topScore, att.score || 0);
      byDate.set(key, prev);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = toLocalDateKey(today);

    const cells: DayCell[] = [];
    for (let offset = TOTAL_DAYS - 1; offset >= 0; offset--) {
      const dt = new Date(today);
      dt.setDate(today.getDate() - offset);
      const key = toLocalDateKey(dt);
      const entry = byDate.get(key);
      const dayNames = ["CN", "Th 2", "Th 3", "Th 4", "Th 5", "Th 6", "Th 7"];
      const dd = String(dt.getDate()).padStart(2, "0");
      const mm = String(dt.getMonth() + 1).padStart(2, "0");
      cells.push({
        key,
        dateLabel: `${dayNames[dt.getDay()]}, ${dd}/${mm}`,
        count: entry?.count || 0,
        topScore: entry?.topScore || 0,
        isToday: key === todayKey,
      });
    }

    const cols: DayCell[][] = [];
    for (let w = 0; w < WEEKS_TO_SHOW; w++) {
      cols.push(cells.slice(w * 7, w * 7 + 7));
    }

    let active = 0;
    let total = 0;
    for (const c of cells) {
      if (c.count > 0) active += 1;
      total += c.count;
    }

    let streak = 0;
    for (let i = cells.length - 1; i >= 0; i--) {
      if (cells[i].count > 0) {
        streak += 1;
      } else if (i === cells.length - 1) {
        // Allow today to still be empty without breaking yesterday's streak
        continue;
      } else {
        break;
      }
    }

    return {
      columns: cols,
      activeDays: active,
      totalInWindow: total,
      currentStreak: streak,
    };
  }, [attempts]);

  const bestRatio = Math.max(0, Math.min(1, bestScore / MAX_SCORE));
  const targetRatio = Math.max(0, Math.min(1, targetScore / MAX_SCORE));
  const avgRatio = Math.max(0, Math.min(1, avgScored / MAX_SCORE));
  const gapToTarget = Math.max(0, targetScore - bestScore);

  return (
    <section
      aria-label="Tiến độ mục tiêu và tần suất luyện đề"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4"
    >
      {/* Bullet Chart Target (#163) */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E6E2D8] p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-sm font-serif font-semibold text-[#141413] flex items-center gap-2">
              <Target className="w-4 h-4 text-[#047857]" aria-hidden="true" />
              <span>Đối chiếu mục tiêu điểm HSA</span>
            </h2>
            <p className="text-xs text-[#57534E]">
              {bestScore === 0
                ? "Hoàn thành bài thi đầu tiên để bắt đầu đối chiếu thang điểm 150."
                : gapToTarget === 0
                  ? `Điểm cao nhất đã vượt mốc mục tiêu ${targetScore}/150.`
                  : `Cần thêm ${gapToTarget} điểm để đạt mốc mục tiêu ${targetScore}/150.`}
            </p>
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Chọn điểm mục tiêu">
            {TARGET_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isReadOnlyPreview}
                onClick={() => onTargetChange(preset)}
                className={`px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-mono font-semibold border transition-[background-color,color,border-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${
                  targetScore === preset
                    ? "bg-[#141413] text-[#FAF9F5] border-[#141413]"
                    : "bg-[#FAF9F5] text-[#57534E] border-[#E6E2D8] hover:text-[#141413]"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Bullet Bar (composite-only scaleX & translateX) */}
        <div className="space-y-2.5">
          <div className="relative h-8 rounded-lg overflow-hidden border border-[#E6E2D8] flex">
            <div className="h-full bg-[#F2EFE9]" style={{ width: "50%" }} title="Nền tảng: 0–75đ" />
            <div className="h-full bg-[#E6E2D8]" style={{ width: "20%" }} title="Cạnh tranh: 75–105đ" />
            <div className="h-full bg-[#D9ECE4]" style={{ width: "30%" }} title="Nhóm top: 105–150đ" />

            {/* Actual Best Score Bar */}
            <div
              className="absolute inset-y-1.5 left-0 w-full bg-[#047857] rounded-r-sm origin-left transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${bestRatio})` }}
              aria-hidden="true"
            />

            {/* Average Score Marker (composite-only translateX) */}
            {avgScored > 0 && (
              <div
                className="absolute inset-y-1 inset-x-0 pointer-events-none transition-transform duration-300 ease-out"
                style={{ transform: `translateX(${avgRatio * 100}%)` }}
                aria-hidden="true"
              >
                <div
                  className="w-[3px] h-full -ml-[1.5px] bg-[#9A4326] rounded-full"
                  title={`Điểm trung bình: ${avgScored}/150`}
                />
              </div>
            )}

            {/* Target Tick Marker (composite-only translateX) */}
            <div
              className="absolute inset-y-0 inset-x-0 pointer-events-none transition-transform duration-200 ease-out"
              style={{ transform: `translateX(${targetRatio * 100}%)` }}
              aria-hidden="true"
            >
              <div
                className="w-[3px] h-full -ml-[1.5px] bg-[#141413]"
                title={`Mục tiêu: ${targetScore}/150`}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-[#57534E] tabular-nums">
            <span>0</span>
            <span>75</span>
            <span>105</span>
            <span>150</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 border-t border-[#E6E2D8] text-xs text-[#57534E]">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#047857] inline-block" aria-hidden="true" />
            Cao nhất: <strong className="font-mono text-[#141413]">{bestScore || "—"}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#9A4326] inline-block" aria-hidden="true" />
            Trung bình: <strong className="font-mono text-[#141413]">{avgScored || "—"}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <span className="w-1 h-3 bg-[#141413] inline-block" aria-hidden="true" />
            Mục tiêu: <strong className="font-mono text-[#141413]">{targetScore}</strong>
          </span>
        </div>
      </div>

      {/* Weekly Contribution Grid (#151) */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E6E2D8] p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-sm font-serif font-semibold text-[#141413] flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#047857]" aria-hidden="true" />
              <span>Tần suất luyện đề 12 tuần qua</span>
            </h2>
            <p className="text-xs text-[#57534E] tabular-nums">
              {totalInWindow} lượt làm bài · {activeDays} ngày có luyện tập
              {currentStreak > 0 ? ` · Chuỗi ${currentStreak} ngày` : ""}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#57534E]" aria-hidden="true">
            <span>Ít</span>
            <span className="w-3 h-3 rounded-xs bg-[#F2EFE9] border border-[#E6E2D8]" />
            <span className="w-3 h-3 rounded-xs bg-[#A7F3D0] border border-[#6EE7B7]" />
            <span className="w-3 h-3 rounded-xs bg-[#34D399] border border-[#10B981]/60" />
            <span className="w-3 h-3 rounded-xs bg-[#047857] border border-[#065F46]" />
            <span>Nhiều</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div
            className="inline-grid grid-flow-col gap-1.5 min-w-max"
            role="grid"
            aria-label="Lịch tần suất luyện đề 12 tuần"
          >
            {columns.map((week, wi) => (
              <div key={wi} className="grid grid-rows-7 gap-1.5" role="row">
                {week.map((day) => (
                  <button
                    key={day.key}
                    type="button"
                    onMouseEnter={() => setHoveredDay(day)}
                    onFocus={() => setHoveredDay(day)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onBlur={() => setHoveredDay(null)}
                    aria-label={`${day.dateLabel}: ${day.count} lượt làm bài${day.topScore > 0 ? `, cao nhất ${day.topScore} điểm` : ""}`}
                    className={`w-4 h-4 rounded-[3px] border transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] cursor-pointer ${getIntensityClass(day.count)} ${
                      day.isToday ? "ring-1 ring-[#141413] ring-offset-1" : ""
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-[#E6E2D8] text-xs text-[#57534E] min-h-[20px] tabular-nums">
          {hoveredDay ? (
            <span>
              <strong className="text-[#141413]">{hoveredDay.dateLabel}:</strong>{" "}
              {hoveredDay.count === 0
                ? "Chưa có lượt làm bài."
                : `${hoveredDay.count} lượt làm bài${hoveredDay.topScore > 0 ? ` · Cao nhất ${hoveredDay.topScore}/150` : ""}.`}
            </span>
          ) : (
            <span>Di chuột hoặc chọn ô ngày để xem chi tiết số lượt luyện.</span>
          )}
        </div>
      </div>
    </section>
  );
}
