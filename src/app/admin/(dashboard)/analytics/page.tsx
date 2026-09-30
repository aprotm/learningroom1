"use client";

import { useState, useEffect } from "react";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Target, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  BookOpen, 
  Sparkles, 
  ArrowUpRight,
  Brain,
  RefreshCw,
  Layers,
  Flame
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ScoreBin {
  range: string;
  min: number;
  max: number;
  count: number;
  percentage: number;
}

interface SectionMetric {
  sectionId: string;
  sectionName: string;
  avgScore: number;
  maxScore: number;
  accuracy: number;
  avgTimeSeconds: number;
}

interface SystemBlindSpot {
  skillId: string;
  skillName: string;
  subject: string;
  studentsStrugglingRate: number;
  averageAccuracy: number;
  avgTimeSeconds: number;
  recommendation: string;
}

interface LiveAttemptItem {
  id: string;
  studentName: string;
  studentEmail: string;
  examTitle: string;
  score: number;
  maxScore: number;
  percentage: number;
  durationMinutes: number;
  submittedAt: string;
}

interface AcademicAnalyticsReport {
  timestamp: string;
  totalStudents: number;
  activeToday: number;
  totalAttempts: number;
  platformAvgScore: number;
  targetReadiness110Plus: number;
  scoreDistribution: ScoreBin[];
  sectionMetrics: SectionMetric[];
  systemBlindSpots: SystemBlindSpot[];
  liveAttempts: LiveAttemptItem[];
}

export default function AdminAnalyticsPage() {
  const [report, setReport] = useState<AcademicAnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    try {
      const res = await fetch("/api/admin/analytics");
      const data = await res.json();
      if (data.success) {
        setReport(data.report);
      }
    } catch (e) {
      console.error("Error fetching analytics:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
    const interval = setInterval(fetchReport, 10000); // Polling every 10s
    return () => clearInterval(interval);
  }, []);

  const maxBinCount = report
    ? Math.max(...report.scoreDistribution.map((b) => b.count), 1)
    : 1;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">Academic & Cohort Analytics</h1>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full border border-indigo-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Live Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Phân tích phổ điểm chuẩn HSA 150, đánh giá mức độ sẵn sàng mục tiêu 110+ và phát hiện lỗ hổng kiến thức toàn hệ thống
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={fetchReport}
            variant="outline"
            size="sm"
            className="text-xs font-bold rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Cập nhật tức thì
          </Button>
        </div>
      </div>

      {/* Top Level KPIs */}
      {report && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Tổng Thí Sinh Luyện Thi
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">{report.totalStudents.toLocaleString()}</span>
              <span className="text-xs font-bold text-emerald-600">+{report.activeToday} hôm nay</span>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Điểm TB Toàn Hệ Thống
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-blue-600">{report.platformAvgScore}</span>
              <span className="text-xs font-bold text-slate-400">/ 150 điểm</span>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Tỷ Lệ Đạt Mục Tiêu 110+
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-600">{report.targetReadiness110Plus}%</span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Sẵn sàng ĐHQGHN
              </span>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Tổng Lượt Làm Bài Thi
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-purple-600">{report.totalAttempts.toLocaleString()}</span>
              <span className="text-xs font-bold text-slate-400">lượt thi</span>
            </div>
          </div>
        </div>
      )}

      {/* Score Distribution Histogram Chart */}
      {report && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                Phổ Điểm Chuẩn HSA ĐHQGHN (Score Distribution Curve)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Phân bố điểm số của toàn bộ thí sinh trên thang điểm 150. Đường mốc 110đ là ngưỡng cạnh tranh top trường ĐHQGHN.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-blue-500"></span>
                Dưới ngưỡng 110
              </span>
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="w-3 h-3 rounded-sm bg-emerald-500"></span>
                Mục tiêu 110+ (Đỗ TOP)
              </span>
            </div>
          </div>

          {/* Histogram Bars */}
          <div className="pt-6 pb-2">
            <div className="h-56 flex items-end gap-3 sm:gap-6 border-b border-slate-200 px-4">
              {report.scoreDistribution.map((bin, idx) => {
                const heightPercent = Math.max(12, Math.round((bin.count / maxBinCount) * 100));
                const isTopTier = bin.min >= 110;

                return (
                  <div key={bin.range} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative">
                    {/* Tooltip on Hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 bg-slate-900 text-white text-[11px] py-1 px-2.5 rounded-lg whitespace-nowrap pointer-events-none shadow-lg z-10 font-bold">
                      {bin.count} bài ({bin.percentage}%)
                    </div>

                    {/* Bar Label (Percentage) */}
                    <span className="text-[11px] font-black text-slate-500">
                      {bin.percentage}%
                    </span>

                    {/* Bar Column */}
                    <div
                      className={`w-full rounded-t-xl transition-all duration-500 ${
                        isTopTier
                          ? "bg-gradient-to-t from-emerald-600 to-teal-400 group-hover:from-emerald-500 group-hover:to-teal-300"
                          : "bg-gradient-to-t from-blue-600 to-indigo-400 group-hover:from-blue-500 group-hover:to-indigo-300"
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                );
              })}
            </div>

            {/* X-Axis Labels */}
            <div className="flex gap-3 sm:gap-6 px-4 pt-3 text-[11px] font-bold text-slate-600 text-center">
              {report.scoreDistribution.map((bin) => (
                <div key={bin.range} className="flex-1">
                  <span>{bin.range}đ</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3 Section Performance Breakdown */}
      {report && (
        <div className="space-y-4">
          <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600" />
            Hiệu Suất Theo 3 Trụ Cột Đề Thi HSA
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {report.sectionMetrics.map((sec) => (
              <div key={sec.sectionId} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="text-xs font-bold text-slate-900">{sec.sectionName}</h3>
                  <span className="text-xs font-black text-blue-600">{sec.avgScore}/{sec.maxScore}đ</span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                    <span>Độ chính xác trung bình:</span>
                    <span className="text-slate-900 font-bold">{sec.accuracy}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${sec.accuracy}%` }}
                    />
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Thời gian TB: {sec.avgTimeSeconds}s / câu</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* System-Wide Blind Spots */}
      {report && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden space-y-4 p-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-rose-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                Lỗ Hổng Học Thuật Toàn Hệ Thống (System-Wide Blind Spots)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Các chuyên đề có tỷ lệ thí sinh sai nhiều nhất cần can thiệp bài giảng và bổ sung câu hỏi rèn luyện
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 bg-rose-50 text-rose-700 rounded-full border border-rose-200">
              {report.systemBlindSpots.length} Điểm mù cần khắc phục
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Kỹ Năng / Chuyên Đề</th>
                  <th className="px-4 py-3">Môn Học</th>
                  <th className="px-4 py-3 text-center">Học Sinh Gặp Khó</th>
                  <th className="px-4 py-3 text-center">Độ Chính Xác</th>
                  <th className="px-4 py-3 text-center">Thời Gian TB</th>
                  <th className="px-4 py-3">Đề Xuất Can Thiệp Sư Phạm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {report.systemBlindSpots.map((spot) => (
                  <tr key={spot.skillId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-bold text-slate-900">{spot.skillName}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {spot.subject}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs font-black text-rose-600">{spot.studentsStrugglingRate}%</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs font-bold text-amber-600">{spot.averageAccuracy}%</span>
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-[11px] text-slate-500">
                      {spot.avgTimeSeconds}s
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-[11px] leading-relaxed max-w-md">
                      {spot.recommendation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Live Attempts Stream */}
      {report && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Luồng Nộp Bài Thời Gian Thực (Live Attempt Stream)
            </h2>
            <span className="text-xs text-slate-400 font-medium">Cập nhật mỗi 10 giây</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Thí Sinh</th>
                  <th className="px-6 py-3">Đề Thi</th>
                  <th className="px-6 py-3 text-center">Thời Gian Làm</th>
                  <th className="px-6 py-3 text-center">Điểm Số Đạt Được</th>
                  <th className="px-6 py-3 text-right">Thời Điểm Nộp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {report.liveAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3">
                      <span className="font-bold text-slate-900 block">{att.studentName}</span>
                      <span className="text-[11px] text-slate-400 block">{att.studentEmail}</span>
                    </td>
                    <td className="px-6 py-3 font-semibold text-slate-800">{att.examTitle}</td>
                    <td className="px-6 py-3 text-center text-slate-500">{att.durationMinutes} phút</td>
                    <td className="px-6 py-3 text-center">
                      <span className="text-xs font-black text-blue-600">{att.score}</span>
                      <span className="text-slate-400">/{att.maxScore} ({att.percentage}%)</span>
                    </td>
                    <td className="px-6 py-3 text-right font-medium text-slate-400">{att.submittedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
