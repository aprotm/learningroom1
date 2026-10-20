"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Calendar as CalendarIcon,
  Clock,
  Award,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Search,
  Bell,
  MessageSquare,
  User,
  Settings,
  TrendingUp,
  TrendingDown,
  Filter,
  BarChart3,
  Target,
  Sparkles,
  ArrowUpRight,
  BookmarkCheck,
  RotateCcw,
  Zap,
} from "lucide-react";

export default function SchoolHubPreviewPage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "exams" | "mistakes" | "analytics">("dashboard");
  const [selectedDay, setSelectedDay] = useState<number>(19); // 19 Oct
  const [chartFilter, setChartFilter] = useState<"all" | "math" | "verbal">("all");

  const calendarDays = [
    { dayName: "CN", date: 18, hasExam: false },
    { dayName: "T2", date: 19, hasExam: true, isToday: true },
    { dayName: "T3", date: 20, hasExam: false },
    { dayName: "T4", date: 21, hasExam: true },
    { dayName: "T5", date: 22, hasExam: false },
    { dayName: "T6", date: 23, hasExam: false },
    { dayName: "T7", date: 24, hasExam: true },
  ];

  const weeklyActivity = [
    { day: "T2", questions: 45, accuracy: 82, height: 65 },
    { day: "T3", questions: 60, accuracy: 78, height: 80 },
    { day: "T4", questions: 35, accuracy: 91, height: 50 },
    { day: "T5", questions: 70, accuracy: 84, height: 92, isHighlight: true },
    { day: "T6", questions: 50, accuracy: 80, height: 70 },
    { day: "T7", questions: 150, accuracy: 86, height: 100 },
    { day: "CN", questions: 40, accuracy: 88, height: 55 },
  ];

  const agendaItems = [
    {
      time: "08:30",
      type: "Đề Thi Chuẩn",
      title: "Thi Thử Đề HSA ĐHQGHN #04",
      desc: "150 câu · 195 phút · Bấm giờ 3 phần thi độc lập",
      colorClass: "bg-purple-50 border-purple-200 text-purple-900",
      tagColor: "bg-purple-100 text-purple-700",
      link: "/exam/dinh-luong-04",
    },
    {
      time: "14:15",
      type: "Sprint 15p",
      title: "Củng Cố Kỹ Năng: Sơ Đồ V Cực Trị Hàm Hợp",
      desc: "10 câu vận dụng cao · Khắc phục 3 lỗi sai gần nhất",
      colorClass: "bg-amber-50 border-amber-200 text-amber-900",
      tagColor: "bg-amber-100 text-amber-800",
      link: "/exams",
    },
    {
      time: "20:00",
      type: "Sổ Lỗi Sai",
      title: "Ôn Tập Spaced Repetition (Khoa Học)",
      desc: "7 câu Vật lí & Hóa học chưa thành thạo",
      colorClass: "bg-sky-50 border-sky-200 text-sky-900",
      tagColor: "bg-sky-100 text-sky-800",
      link: "/mistakes",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-800 flex font-sans antialiased selection:bg-cyan-500 selection:text-white">
      {/* 1. LEFT SIDEBAR NAVIGATION (SchoolHub Style) */}
      <aside 
        className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 fixed inset-y-0 left-0 z-30 shadow-sm transition-all"
        aria-label="Thanh điều hướng chính"
      >
        <div className="p-6">
          {/* Brand Header */}
          <Link href="/" className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-cyan-500 rounded-lg">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-600/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-bold text-lg leading-tight tracking-tight text-slate-900 flex items-center gap-1.5">
                HSARoom
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                  v2.6
                </span>
              </div>
              <div className="text-xs text-slate-500 font-medium">Khảo Thí ĐHQGHN</div>
            </div>
          </Link>

          {/* Section: MENU */}
          <div className="mt-8">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 px-3 mb-2.5">
              Menu Luyện Thi
            </div>
            <nav className="space-y-1" aria-label="Phân hệ luyện thi">
              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                  activeTab === "dashboard"
                    ? "bg-[#EBF8FA] text-[#007A87] shadow-sm font-bold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <LayoutDashboard className={`w-4 h-4 ${activeTab === "dashboard" ? "text-[#007A87]" : "text-slate-600"}`} aria-hidden="true" />
                <span>Bảng Tổng Quan</span>
              </button>

              <Link
                href="/exams"
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>Phòng Thi Chuẩn</span>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  150c
                </span>
              </Link>

              <Link
                href="/mistakes"
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
              >
                <div className="flex items-center gap-3">
                  <RotateCcw className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>Sổ Lỗi Sai</span>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  7 câu
                </span>
              </Link>

              <Link
                href="/dashboard"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
              >
                <BarChart3 className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Năng Lực & Radar</span>
              </Link>

              <Link
                href="/courses"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
              >
                <Zap className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Chuyên Đề & Sơ Đồ V</span>
              </Link>
            </nav>
          </div>

          {/* Section: OTHER */}
          <div className="mt-8">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 px-3 mb-2.5">
              Tài Khoản & Cài Đặt
            </div>
            <nav className="space-y-1">
              <Link
                href="/dashboard"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
              >
                <User className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Hồ Sơ Thí Sinh</span>
              </Link>
              <Link
                href="/admin/exams"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
              >
                <Settings className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Cổng Quản Trị Đề</span>
              </Link>
            </nav>
          </div>
        </div>

        {/* User Card Bottom Sidebar */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70 m-3 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 text-white font-bold flex items-center justify-center text-sm shrink-0 shadow-sm">
              VA
            </div>
            <div className="truncate">
              <div className="text-xs font-bold text-slate-900 truncate">Việt Anh</div>
              <div className="text-[11px] text-slate-500 font-medium">Thí sinh HSA 2026</div>
            </div>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" title="Đang trực tuyến" />
        </div>
      </aside>

      {/* 2. MAIN CENTER CANVAS + RIGHT SIDEBAR */}
      <div className="pl-64 flex-1 flex flex-col min-w-0">
        {/* TOP BAR (SchoolHub Search & Quick Actions) */}
        <header className="h-18 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-20">
          {/* Search Box */}
          <div className="relative w-96 max-w-full">
            <Search className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              placeholder="Tìm kiếm chuyên đề, mã câu, công thức (Hàm số, Oxyz, Đọc hiểu)..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-full text-xs font-medium text-slate-900 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
            />
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4">
            {/* Countdown Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold">
              <Clock className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              <span>Đợt thi đợt 1 HSA: <strong>Còn 42 ngày</strong></span>
            </div>

            {/* Quick Actions */}
            <button
              type="button"
              className="w-9 h-9 rounded-full bg-slate-100/80 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
              aria-label="Tin nhắn và cố vấn"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="w-9 h-9 rounded-full bg-slate-100/80 hover:bg-slate-200 flex items-center justify-center text-slate-600 relative transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
              aria-label="Thông báo"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2 ring-2 ring-white" />
            </button>

            {/* Profile Pill */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-slate-900">Nguyễn Việt Anh</div>
                <div className="text-[11px] text-slate-500 font-medium">Mục tiêu: 110 / 150</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                VA
              </div>
            </div>
          </div>
        </header>

        {/* DASHBOARD CONTENT BODY (Two Columns: Main Center + Right Rail) */}
        <div className="p-8 flex gap-8">
          {/* CENTER COLUMN (Cards, Charts, Tables) */}
          <main className="flex-1 min-w-0 space-y-8" role="main">
            {/* ROW 1: 4 PASTEL STAT METRIC CARDS (SchoolHub Style) */}
            <section aria-labelledby="metrics-title">
              <h2 id="metrics-title" className="sr-only">Chỉ số năng lực mục tiêu HSA</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {/* Card 1: Target Score (Periwinkle / Soft Blue) */}
                <div className="bg-[#EBF1FE] rounded-2xl p-5 border border-indigo-100 shadow-sm relative overflow-hidden transition-transform hover:-translate-y-0.5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-indigo-700 text-xs font-bold shadow-xs">
                      <TrendingUp className="w-3 h-3 text-indigo-600" aria-hidden="true" />
                      +16 đ vs sàn
                    </span>
                    <span className="text-indigo-400 text-xs font-semibold">Thang 150</span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    110<span className="text-slate-600 text-xl font-normal"> / 150</span>
                  </div>
                  <div className="text-xs text-slate-600 font-semibold mt-1">Mục Tiêu Đạt Chuẩn</div>
                  <div className="mt-3 w-full bg-white/70 rounded-full h-2 overflow-hidden">
                    <div className="bg-indigo-600 h-2 rounded-full" style={{ width: "74%" }} />
                  </div>
                </div>

                {/* Card 2: Quantitative (Buttercup Yellow) */}
                <div className="bg-[#FEF8E7] rounded-2xl p-5 border border-amber-100 shadow-sm relative overflow-hidden transition-transform hover:-translate-y-0.5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-amber-800 text-xs font-bold shadow-xs">
                      <CheckCircle2 className="w-3 h-3 text-amber-600" aria-hidden="true" />
                      85% Đúng
                    </span>
                    <span className="text-amber-500 text-xs font-semibold">Phần 1 (75p)</span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    42.5<span className="text-slate-600 text-xl font-normal"> / 50</span>
                  </div>
                  <div className="text-xs text-slate-600 font-semibold mt-1">Tư Duy Định Lượng (Toán)</div>
                  <div className="mt-3 w-full bg-white/70 rounded-full h-2 overflow-hidden">
                    <div className="bg-amber-500 h-2 rounded-full" style={{ width: "85%" }} />
                  </div>
                </div>

                {/* Card 3: Qualitative (Soft Lilac) */}
                <div className="bg-[#F6EEFD] rounded-2xl p-5 border border-purple-100 shadow-sm relative overflow-hidden transition-transform hover:-translate-y-0.5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-purple-700 text-xs font-bold shadow-xs">
                      <CheckCircle2 className="w-3 h-3 text-purple-600" aria-hidden="true" />
                      78% Đúng
                    </span>
                    <span className="text-purple-400 text-xs font-semibold">Phần 2 (60p)</span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    39.0<span className="text-slate-600 text-xl font-normal"> / 50</span>
                  </div>
                  <div className="text-xs text-slate-600 font-semibold mt-1">Tư Duy Định Tính (Văn)</div>
                  <div className="mt-3 w-full bg-white/70 rounded-full h-2 overflow-hidden">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: "78%" }} />
                  </div>
                </div>

                {/* Card 4: Science (Canary Pastel) */}
                <div className="bg-[#FEFCE8] rounded-2xl p-5 border border-yellow-200/80 shadow-sm relative overflow-hidden transition-transform hover:-translate-y-0.5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-yellow-800 text-xs font-bold shadow-xs">
                      <Target className="w-3 h-3 text-yellow-600" aria-hidden="true" />
                      73% Đúng
                    </span>
                    <span className="text-yellow-600 text-xs font-semibold">Phần 3 (60p)</span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    36.5<span className="text-slate-600 text-xl font-normal"> / 50</span>
                  </div>
                  <div className="text-xs text-slate-600 font-semibold mt-1">Khoa Học Tự Nhiên (B1)</div>
                  <div className="mt-3 w-full bg-white/70 rounded-full h-2 overflow-hidden">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: "73%" }} />
                  </div>
                </div>
              </div>
            </section>

            {/* ROW 2: BENTO ANALYTICS (Radial Donut + Dual Bar Chart) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Radial Donut Gauge (4 cols) */}
              <section 
                className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between"
                aria-labelledby="donut-title"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 id="donut-title" className="font-bold text-slate-900 text-base">
                      Cơ Cấu Điểm Thực Tế
                    </h3>
                    <button type="button" className="text-slate-600 hover:text-slate-600" aria-label="Tùy chọn">
                      ···
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tổng hợp 150 câu theo 3 phần thi ĐHQGHN
                  </p>
                </div>

                {/* SVG Concentric Ring Chart */}
                <div className="relative flex items-center justify-center my-6">
                  <svg className="w-48 h-48 -rotate-90 transform" viewBox="0 0 100 100" aria-hidden="true">
                    {/* Background track rings */}
                    <circle cx="50" cy="50" r="40" stroke="#F1F5F9" strokeWidth="7" fill="none" />
                    <circle cx="50" cy="50" r="30" stroke="#F1F5F9" strokeWidth="7" fill="none" />
                    <circle cx="50" cy="50" r="20" stroke="#F1F5F9" strokeWidth="7" fill="none" />

                    {/* Ring 1: Math (Cyan) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#06B6D4"
                      strokeWidth="7"
                      strokeDasharray="251.2"
                      strokeDashoffset="37.6" // 85%
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Ring 2: Verbal (Amber) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="30"
                      stroke="#F59E0B"
                      strokeWidth="7"
                      strokeDasharray="188.4"
                      strokeDashoffset="41.4" // 78%
                      strokeLinecap="round"
                      fill="none"
                    />
                    {/* Ring 3: Science (Purple) */}
                    <circle
                      cx="50"
                      cy="50"
                      r="20"
                      stroke="#8B5CF6"
                      strokeWidth="7"
                      strokeDasharray="125.6"
                      strokeDashoffset="33.9" // 73%
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>

                  {/* Center Text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-slate-900">118.0</span>
                    <span className="text-[10px] uppercase font-bold text-slate-600">Dự Phóng</span>
                  </div>
                </div>

                {/* Legend Breakdown */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
                  <div>
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500 mb-0.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> Toán
                    </div>
                    <div className="text-sm font-bold text-slate-900">42.5 đ</div>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500 mb-0.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Văn
                    </div>
                    <div className="text-sm font-bold text-slate-900">39.0 đ</div>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500 mb-0.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> KHTN
                    </div>
                    <div className="text-sm font-bold text-slate-900">36.5 đ</div>
                  </div>
                </div>
              </section>

              {/* Dual Bar Activity Chart (7 cols) */}
              <section 
                className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between"
                aria-labelledby="barchart-title"
              >
                <div>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 id="barchart-title" className="font-bold text-slate-900 text-base">
                        Khối Lượng Luyện Đề & Độ Chính Xác
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Biểu đồ 7 ngày gần nhất (Tuần 42, 2026)
                      </p>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-2">
                      <select
                        value={chartFilter}
                        onChange={(e) => setChartFilter(e.target.value as "all" | "math" | "verbal")}
                        className="text-xs font-semibold px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                        aria-label="Lọc phân môn biểu đồ"
                      >
                        <option value="all">Tất cả phân môn</option>
                        <option value="math">Định lượng (Toán)</option>
                        <option value="verbal">Định tính (Văn)</option>
                      </select>
                    </div>
                  </div>

                  {/* Dual Bar Legend */}
                  <div className="flex items-center gap-4 mt-3 text-xs font-semibold text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-amber-400" /> Số câu rèn luyện
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-cyan-200" /> Độ chính xác (%)
                    </span>
                  </div>
                </div>

                {/* Custom Dual Bar Histogram */}
                <div className="mt-6 flex items-end justify-between gap-3 h-44 pt-6 border-b border-slate-100">
                  {weeklyActivity.map((item, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                      {/* Tooltip on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded shadow-sm pointer-events-none mb-1">
                        {item.questions} câu ({item.accuracy}%)
                      </div>

                      {/* Bar Pair */}
                      <div className="w-full flex items-end justify-center gap-1.5 h-full">
                        {/* Primary bar: Questions */}
                        <div
                          className={`w-3.5 sm:w-4 rounded-t-md transition-all ${
                            item.isHighlight ? "bg-amber-400" : "bg-amber-300 group-hover:bg-amber-400"
                          }`}
                          style={{ height: `${item.height}%` }}
                        />
                        {/* Secondary bar: Accuracy */}
                        <div
                          className="w-3.5 sm:w-4 bg-cyan-200 group-hover:bg-cyan-300 rounded-t-md transition-all"
                          style={{ height: `${item.accuracy}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-500 mt-2">{item.day}</span>
                    </div>
                  ))}
                </div>

                {/* Footer Insight */}
                <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
                  <span>Trung bình: <strong>64 câu / ngày</strong></span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    +12% so với tuần trước
                  </span>
                </div>
              </section>
            </div>

            {/* ROW 3: RECENT EXAMS & WEAKNESS RADAR TABLE */}
            <section 
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm"
              aria-labelledby="recent-exams-title"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 id="recent-exams-title" className="font-bold text-slate-900 text-base">
                    Các Lần Thi Thử Gần Nhất
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hệ thống tự động chấm điểm, phân tích ma trận kiến thức và lưu câu sai
                  </p>
                </div>
                <Link
                  href="/exams"
                  className="text-xs font-bold text-cyan-700 hover:text-cyan-800 flex items-center gap-1 focus:outline-none focus:underline"
                >
                  Xem toàn bộ 23 đề thi <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-600 font-bold uppercase tracking-wider">
                      <th className="py-3 px-3">Tên Đề Thi</th>
                      <th className="py-3 px-3">Phân Môn / Cấu Trúc</th>
                      <th className="py-3 px-3">Thời Gian</th>
                      <th className="py-3 px-3 text-center">Kết Quả</th>
                      <th className="py-3 px-3 text-center">Trạng Thái</th>
                      <th className="py-3 px-3 text-right">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
                          04
                        </span>
                        Đề Khảo Thí ĐHQG Hà Nội #04
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 font-medium">Toàn phần (150 câu · 3 phần)</td>
                      <td className="py-3.5 px-3 text-slate-500">195 phút</td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-extrabold text-slate-900 text-sm">118</span>
                        <span className="text-slate-600">/150</span>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[11px]">
                          Đạt Mục Tiêu
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <Link
                          href="/exam/dinh-luong-04"
                          className="px-3 py-1.5 rounded-lg bg-cyan-50 text-cyan-700 hover:bg-cyan-100 font-bold transition-colors inline-block"
                        >
                          Xem bài làm
                        </Link>
                      </td>
                    </tr>

                    <tr className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center font-bold text-xs">
                          01
                        </span>
                        Đề Tư Duy Định Lượng #01
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 font-medium">Toán học (35 MCQ + 15 Điền)</td>
                      <td className="py-3.5 px-3 text-slate-500">75 phút</td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-extrabold text-slate-900 text-sm">43</span>
                        <span className="text-slate-600">/50</span>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[11px]">
                          Xuất Sắc
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <Link
                          href="/exam/dinh-luong-01"
                          className="px-3 py-1.5 rounded-lg bg-cyan-50 text-cyan-700 hover:bg-cyan-100 font-bold transition-colors inline-block"
                        >
                          Thi lại
                        </Link>
                      </td>
                    </tr>

                    <tr className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-xs">
                          15p
                        </span>
                        Sprint 15 Phút: Hàm Số & Oxyz
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 font-medium">Luyện phản xạ nhanh</td>
                      <td className="py-3.5 px-3 text-slate-500">15 phút</td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-extrabold text-slate-900 text-sm">13</span>
                        <span className="text-slate-600">/15</span>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-800 font-bold text-[11px]">
                          Hoàn Thành
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <Link
                          href="/mistakes"
                          className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold transition-colors inline-block"
                        >
                          Ôn 2 câu sai
                        </Link>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </main>

          {/* 3. RIGHT SIDEBAR / AUXILIARY PANEL (Calendar, Agenda, Advisor) */}
          <aside 
            className="w-80 shrink-0 space-y-6 hidden xl:block"
            aria-label="Lịch trình và kế hoạch học tập"
          >
            {/* MINI CALENDAR (SchoolHub Style) */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 focus:outline-none"
                  aria-label="Tháng trước"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <div className="font-bold text-slate-900 text-sm">Tháng 10, 2026</div>
                <button
                  type="button"
                  className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 focus:outline-none"
                  aria-label="Tháng sau"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Day Strips */}
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {calendarDays.map((item, index) => {
                  const isSelected = item.date === selectedDay;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedDay(item.date)}
                      className={`flex flex-col items-center py-2 px-1 rounded-xl transition-all focus:outline-none ${
                        isSelected
                          ? "bg-cyan-50 text-cyan-800 font-bold ring-2 ring-cyan-500"
                          : "hover:bg-slate-50 text-slate-600 font-medium"
                      }`}
                    >
                      <span className="text-[11px] uppercase text-slate-600 mb-1">{item.dayName}</span>
                      <span className="text-xs font-bold">{item.date}</span>
                      {item.hasExam && (
                        <span className={`w-1 h-1 rounded-full mt-1.5 ${isSelected ? "bg-cyan-600" : "bg-amber-400"}`} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AGENDA: KẾ HOẠCH HÔM NAY (SchoolHub Style) */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Kế Hoạch Hôm Nay</h3>
                  <div className="text-[11px] text-slate-500 font-medium">3 hoạt động trọng tâm</div>
                </div>
                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
              </div>

              <div className="space-y-3">
                {agendaItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.link}
                    className={`block p-3.5 rounded-xl border transition-all hover:scale-[1.01] hover:shadow-xs ${item.colorClass}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-extrabold tracking-tight">{item.time}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.tagColor}`}>
                        {item.type}
                      </span>
                    </div>
                    <div className="font-bold text-xs leading-snug">{item.title}</div>
                    <div className="text-[11px] text-slate-600 font-medium mt-1 leading-normal">
                      {item.desc}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* ADVISOR MESSAGE (SchoolHub Message Strip) */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="font-bold text-slate-900 text-xs">Cố Vấn AI Học Tập</div>
                <span className="text-[10px] font-bold text-cyan-600">Trực Tuyến</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-xs shrink-0">
                  <Sparkles className="w-4 h-4 text-cyan-600" aria-hidden="true" />
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-bold text-slate-900">Chiến lược hôm nay:</span> Bạn đã đạt 85% phần Định lượng. Hãy dành 30 phút buổi tối ôn tập lại <strong>Sơ đồ V</strong> để giữ chắc điểm cực trị!
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
