"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Eye, 
  X, 
  Search, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  UserCheck, 
  GraduationCap 
} from "lucide-react";
import { 
  setViewAsStudent, 
  DEFAULT_DEMO_STUDENT 
} from "@/components/layout/ViewAsStudentBanner";

interface StudentOption {
  id: string;
  fullName: string;
  email: string;
  targetScore?: number;
  averageScore?: number;
  totalAttempts?: number;
}

const PRESET_STUDENTS: StudentOption[] = [
  {
    id: "usr-student-001",
    fullName: "Nguyễn Việt Anh",
    email: "vietanh.nguyen@gmail.com",
    targetScore: 110,
    averageScore: 94,
    totalAttempts: 14,
  },
  {
    id: "usr-student-002",
    fullName: "Trần Minh Châu",
    email: "minhchau.tran@gmail.com",
    targetScore: 120,
    averageScore: 116,
    totalAttempts: 28,
  },
  {
    id: "usr-student-003",
    fullName: "Lê Hoàng Anh",
    email: "hoanganh.le@gmail.com",
    targetScore: 105,
    averageScore: 82,
    totalAttempts: 9,
  },
  {
    id: "usr-student-004",
    fullName: "Phạm Phương Linh",
    email: "phuonglinh.pham@outlook.com",
    targetScore: 125,
    averageScore: 121,
    totalAttempts: 35,
  },
];

interface ViewAsStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ViewAsStudentModal({ isOpen, onClose }: ViewAsStudentModalProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<StudentOption[]>(PRESET_STUDENTS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // Fetch live students from admin user CRM API if available
    let isMounted = true;
    async function fetchStudents() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/users?role=student");
        if (res.ok) {
          const json = await res.json();
          if (json.users && Array.isArray(json.users) && json.users.length > 0 && isMounted) {
            setStudents(json.users.filter((u: any) => u.status === "active"));
          }
        }
      } catch {
        // Fallback to preset students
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

  if (!isOpen) return null;

  const handleSelectStudent = (student: StudentOption) => {
    setViewAsStudent({
      id: student.id,
      name: student.fullName,
      email: student.email,
    });
    onClose();
    router.push("/dashboard");
  };

  const handleQuickDefault = () => {
    setViewAsStudent(DEFAULT_DEMO_STUDENT);
    onClose();
    router.push("/dashboard");
  };

  const filteredStudents = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 md:p-6 flex min-h-screen items-center justify-center animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3.5rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Fixed & Always Visible */}
        <div className="shrink-0 px-5 py-4 sm:px-6 sm:py-4.5 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner shrink-0">
              <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-extrabold tracking-tight">Chuyển Sang Góc Nhìn Học Sinh</h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                  Read-Only
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-blue-100/90 mt-0.5">
                Quan sát nền tảng và bài học dưới trải nghiệm thực tế của thí sinh
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body - Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5 scrollbar-thin">
          
          {/* Safeguard Notice */}
          <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-[11px] sm:text-xs text-amber-900 space-y-0.5">
              <p className="font-bold">Cơ chế an toàn Chỉ Đọc (Read-Only Protection):</p>
              <p className="text-amber-800 leading-relaxed">
                Khi kích hoạt, thanh cảnh báo màu vàng sẽ cố định ở đầu trang. Mọi tương tác làm đề thi hay thay đổi điểm số sẽ không ghi đè vào kết quả thi thật của học sinh. Bạn có thể nhấn <strong>Thoát về Cổng Quản Trị</strong> bất kỳ lúc nào.
              </p>
            </div>
          </div>

          {/* Recommended Instant Option */}
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-blue-50/70 border-2 border-blue-500/30 hover:border-blue-500 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-xs sm:text-sm shrink-0 shadow-xs shadow-blue-500/20">
                VA
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] sm:text-xs font-black uppercase text-blue-700 tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Khuyên dùng · Xem nhanh
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5">
                  Nguyễn Việt Anh (Mục tiêu 110+ HSA)
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-600">
                  vietanh.nguyen@gmail.com · 14 đề đã luyện · Điểm gần nhất: 94/150
                </p>
              </div>
            </div>

            <button
              onClick={handleQuickDefault}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Vào Xem Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Student Search & List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-slate-500">
                Hoặc Chọn Thí Sinh Cụ Thể Trong Hệ Thống ({students.length})
              </h4>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm học sinh theo tên hoặc email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>

            {/* Students List */}
            <div className="border border-slate-200/80 rounded-2xl divide-y divide-slate-100 max-h-44 sm:max-h-52 overflow-y-auto">
              {loading ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  Đang tải danh sách học sinh...
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  Không tìm thấy thí sinh phù hợp
                </div>
              ) : (
                filteredStudents.map((st) => (
                  <div
                    key={st.id}
                    className="p-3 sm:p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 shrink-0">
                        {st.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {st.fullName}
                          </p>
                          {st.targetScore && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-200/60">
                              Target {st.targetScore}+
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                          {st.email}
                          {st.totalAttempts !== undefined && ` · ${st.totalAttempts} đề`}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSelectStudent(st)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 text-[11px] sm:text-xs font-bold text-slate-700 transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Chọn xem</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Footer - Fixed & Always Visible */}
        <div className="shrink-0 px-5 py-3 sm:px-6 sm:py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-purple-600" />
            <span className="text-[11px] sm:text-xs">HSA Master Student Experience Simulator</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
}
