"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Eye,
  X,
  Search,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  GraduationCap,
  Clock,
  FileCheck2,
} from "lucide-react";
import { setViewAsStudent } from "@/components/layout/ViewAsStudentBanner";

interface StudentOption {
  id: string;
  username?: string;
  fullName: string;
  email: string;
  status?: string;
  targetScore?: number;
  averageScore?: number;
  totalAttempts?: number;
  lastActiveAt?: string;
}

interface ViewAsStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatRelativeTime(iso?: string): string {
  if (!iso) return "Chưa hoạt động";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "Chưa rõ";
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return "Vừa xong";
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} ngày trước`;
}

export function ViewAsStudentModal({ isOpen, onClose }: ViewAsStudentModalProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    async function fetchStudents() {
      try {
        setLoading(true);
        setLoadError(null);
        const res = await fetch("/api/admin/users?role=student&limit=50");
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.error || "Không thể tải danh sách học sinh");
        }
        if (json.users && Array.isArray(json.users) && isMounted) {
          const activeStudents = json.users
            .filter((u: StudentOption) => u.status !== "banned")
            .sort((a: StudentOption, b: StudentOption) => (b.totalAttempts || 0) - (a.totalAttempts || 0));
          setStudents(activeStudents);
        }
      } catch (err: any) {
        if (isMounted) {
          setLoadError(err?.message || "Lỗi kết nối dữ liệu học sinh");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchStudents();
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleSelectStudent = (student: StudentOption) => {
    setViewAsStudent({
      id: student.id,
      name: student.fullName,
      email: student.email,
    });
    onClose();
    router.push("/dashboard");
    router.refresh();
  };

  const filteredStudents = students.filter((s) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.username && s.username.toLowerCase().includes(q))
    );
  });

  const featuredStudent = !searchTerm.trim() ? filteredStudents[0] || students[0] || null : null;
  const listStudents = featuredStudent
    ? filteredStudents.filter((s) => s.id !== featuredStudent.id)
    : filteredStudents;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] overflow-y-auto bg-[#141413]/55 backdrop-blur-xs p-3 sm:p-6 flex min-h-screen items-center justify-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-as-student-title"
    >
      <div
        className="relative w-full max-w-2xl bg-[#FAF9F5] rounded-2xl border border-[#E6E2D8] shadow-xl overflow-hidden flex flex-col my-auto max-h-[calc(100vh-3rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-5 py-4 sm:px-6 bg-[#141413] text-[#FAF9F5] flex items-center justify-between border-b border-[#292524]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#047857] text-white flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 id="view-as-student-title" className="text-base font-serif font-semibold tracking-tight text-white">
                  Góc Nhìn Học Sinh Thực Tế
                </h3>
                <span className="px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide bg-[#9A4326] text-[#FAF9F5]">
                  Chỉ đọc
                </span>
              </div>
              <p className="text-xs text-[#D6D3CD] mt-0.5">
                Quan sát bảng điểm, lịch sử làm bài và dữ liệu học tập thực của từng thí sinh
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[40px] min-h-[40px] rounded-lg bg-[#292524] hover:bg-[#3F3A36] text-[#FAF9F5] transition-colors cursor-pointer flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
            aria-label="Đóng cửa sổ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Read-only protection notice */}
          <div className="p-3.5 rounded-xl bg-[#F2EFE9] border border-[#E6E2D8] flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-[#141413] space-y-1">
              <p className="font-semibold">Bảo vệ toàn vẹn dữ liệu (Read-Only):</p>
              <p className="text-[#57534E] leading-relaxed">
                Hệ thống tải dữ liệu điểm số và lịch sử thi thật của học sinh được chọn lên giao diện học tập. Mọi thao tác cập nhật hồ sơ hoặc ghi đè kết quả đều được khóa trong chế độ này.
              </p>
            </div>
          </div>

          {/* Highlighted Most Active Student */}
          {featuredStudent && !searchTerm.trim() && (
            <div className="p-4 rounded-xl bg-white border border-[#047857]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center font-bold text-sm shrink-0">
                  {featuredStudent.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-[#047857] uppercase tracking-wide">
                    Hoạt động nhiều nhất
                  </span>
                  <h4 className="text-sm font-semibold text-[#141413] truncate mt-0.5">
                    {featuredStudent.fullName}
                  </h4>
                  <p className="text-xs text-[#57534E] truncate">
                    {featuredStudent.email} · {featuredStudent.totalAttempts ?? 0} bài thi · TB {featuredStudent.averageScore ?? 0}/150
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectStudent(featuredStudent)}
                className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
              >
                <span>Quan sát ngay</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Student Search & List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-[#57534E]">
                Danh sách thí sinh ({filteredStudents.length})
              </h4>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                placeholder="Tìm theo họ tên, email hoặc tên đăng nhập..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-xs rounded-xl border border-[#E6E2D8] bg-white text-[#141413] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857] transition-all"
              />
            </div>

            <div className="bg-white border border-[#E6E2D8] rounded-xl divide-y divide-[#E6E2D8] max-h-60 overflow-y-auto">
              {loading ? (
                <div className="p-6 text-center text-xs text-[#57534E]">
                  Đang tải dữ liệu thí sinh từ hệ thống...
                </div>
              ) : loadError ? (
                <div className="p-6 text-center text-xs text-[#B4342E]">
                  {loadError}
                </div>
              ) : listStudents.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#57534E]">
                  {featuredStudent ? "Không còn thí sinh nào khác." : "Không tìm thấy thí sinh phù hợp."}
                </div>
              ) : (
                listStudents.map((st) => (
                  <div
                    key={st.id}
                    className="p-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF9F5] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#F2EFE9] border border-[#E6E2D8] flex items-center justify-center text-xs font-semibold text-[#141413] shrink-0">
                        {st.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-semibold text-[#141413] truncate">
                            {st.fullName}
                          </p>
                          <span className="px-1.5 py-0.5 rounded text-xs font-mono bg-[#F2EFE9] text-[#57534E] border border-[#E6E2D8]">
                            TB {st.averageScore ?? 0}/150
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-[#57534E] mt-0.5 flex-wrap">
                          <span className="truncate">{st.email}</span>
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <FileCheck2 className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                            {st.totalAttempts ?? 0} đề
                          </span>
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <Clock className="w-3.5 h-3.5 text-[#78716C]" aria-hidden="true" />
                            {formatRelativeTime(st.lastActiveAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectStudent(st)}
                      className="px-3 py-2 min-h-[40px] rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] hover:border-[#047857] hover:bg-[#ECFDF5] hover:text-[#047857] text-xs font-semibold text-[#141413] transition-colors shrink-0 cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                    >
                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Quan sát</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 py-3.5 sm:px-6 bg-[#F2EFE9] border-t border-[#E6E2D8] flex items-center justify-between text-xs text-[#57534E]">
          <span className="flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-[#047857]" aria-hidden="true" />
            <span>HSARoom · Chế độ Quan sát Học sinh</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-[#141413] hover:bg-[#E6E2D8]/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
