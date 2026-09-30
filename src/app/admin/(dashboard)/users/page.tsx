"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  Lock, 
  Unlock, 
  Eye, 
  Key, 
  Filter, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  UserCheck, 
  Sparkles, 
  X,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { setViewAsStudent } from "@/components/layout/ViewAsStudentBanner";

interface ManagedUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  status: "active" | "banned" | "warning";
  banReason?: string;
  targetScore?: number;
  averageScore?: number;
  totalAttempts: number;
  createdAt: string;
  lastActiveAt?: string;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modals
  const [banModalUser, setBanModalUser] = useState<ManagedUser | null>(null);
  const [banReason, setBanReason] = useState("");
  const [roleModalUser, setRoleModalUser] = useState<ManagedUser | null>(null);
  const [selectedRole, setSelectedRole] = useState("student");
  const [actionLoading, setActionLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (roleFilter !== "ALL") params.set("role", roleFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
        setTotal(data.total);
      }
    } catch (e) {
      console.error("Error fetching users:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleBanConfirm = async () => {
    if (!banModalUser) return;
    if (banReason.trim().length < 10) {
      setStatusMsg({ type: "error", text: "Lý do khóa tài khoản bắt buộc tối thiểu 10 ký tự." });
      return;
    }

    setActionLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "BAN_USER",
          targetUserId: banModalUser.id,
          reason: banReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Khóa tài khoản thất bại" });
      } else {
        setStatusMsg({ type: "success", text: `Đã khóa tài khoản ${banModalUser.fullName} thành công.` });
        setBanModalUser(null);
        setBanReason("");
        await fetchUsers();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnban = async (user: ManagedUser) => {
    setActionLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UNBAN_USER",
          targetUserId: user.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Mở khóa thất bại" });
      } else {
        setStatusMsg({ type: "success", text: `Đã mở khóa tài khoản ${user.fullName}.` });
        await fetchUsers();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleRoleChangeConfirm = async () => {
    if (!roleModalUser) return;
    setActionLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHANGE_ROLE",
          targetUserId: roleModalUser.id,
          newRole: selectedRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "error", text: data.error || "Cập nhật quyền thất bại" });
      } else {
        setStatusMsg({ type: "success", text: `Đã cấp quyền ${selectedRole} cho ${roleModalUser.fullName}.` });
        setRoleModalUser(null);
        await fetchUsers();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewAsStudent = (user: ManagedUser) => {
    setViewAsStudent({
      id: user.id,
      name: user.fullName,
      email: user.email,
    });
    router.push("/dashboard");
  };

  const activeCount = users.filter((u) => u.status === "active").length;
  const bannedCount = users.filter((u) => u.status === "banned").length;
  const studentCount = users.filter((u) => u.role === "student").length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900">User CRM & Academic Center</h1>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full border border-blue-200">
                RBAC & Account Control
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Quản trị toàn bộ danh sách học sinh, phân quyền vai trò (RBAC), kiểm soát trạng thái khóa/mở và duyệt góc nhìn thí sinh
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => fetchUsers()}
            variant="outline"
            size="sm"
            className="text-xs font-bold rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            Làm mới danh sách
          </Button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            statusMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Tổng Học Sinh</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{studentCount}</span>
        </div>
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-emerald-600 block">Đang Hoạt Động</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{activeCount}</span>
        </div>
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-rose-600 block">Bị Khóa (Banned)</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{bannedCount}</span>
        </div>
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
          <span className="text-[10px] font-bold uppercase text-purple-600 block">Quản Trị & Giáo Viên</span>
          <span className="text-2xl font-black text-purple-700 mt-1 block">{users.length - studentCount}</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[280px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, email, username..."
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </form>

        <div className="flex items-center gap-2">
          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none"
          >
            <option value="ALL">Tất cả vai trò</option>
            <option value="student">Học sinh (Student)</option>
            <option value="content_editor">Biên tập viên (Editor)</option>
            <option value="academic_reviewer">Chuyên môn (Reviewer)</option>
            <option value="operations_manager">Vận hành (Ops)</option>
            <option value="super_admin">Quản trị tối cao (Super Admin)</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="banned">Đã bị khóa</option>
          </select>
        </div>
      </div>

      {/* Users Data Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Học Sinh / Tài Khoản</th>
                <th className="px-6 py-3">Vai Trò (RBAC)</th>
                <th className="px-6 py-3 text-center">Mục Tiêu / Điểm TB</th>
                <th className="px-6 py-3 text-center">Lượt Làm Bài</th>
                <th className="px-6 py-3 text-center">Trạng Thái</th>
                <th className="px-6 py-3 text-right">Thao Tác Quản Trị</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Đang tải danh sách người dùng...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Không tìm thấy tài khoản nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-black text-slate-700 shrink-0">
                          {user.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{user.fullName}</span>
                          <span className="text-[11px] text-slate-400 block">{user.email} · @{user.username}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        user.role === "super_admin" || user.role === "admin"
                          ? "bg-purple-100 text-purple-700 border border-purple-200"
                          : user.role === "content_editor"
                          ? "bg-blue-100 text-blue-700"
                          : user.role === "student"
                          ? "bg-slate-100 text-slate-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {user.role}
                      </span>
                    </td>

                    <td className="px-6 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5 font-bold">
                        <span className="text-blue-600">{user.targetScore || 110}đ</span>
                        <span className="text-slate-300">/</span>
                        <span className="text-slate-800">{user.averageScore || "-"}đ</span>
                      </div>
                    </td>

                    <td className="px-6 py-3 text-center font-bold text-slate-800">
                      {user.totalAttempts} đề
                    </td>

                    <td className="px-6 py-3 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        user.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}>
                        {user.status === "active" ? "Hoạt động" : "Đã khóa (Banned)"}
                      </span>
                    </td>

                    <td className="px-6 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View As Student */}
                        {user.role === "student" && user.status === "active" && (
                          <button
                            onClick={() => handleViewAsStudent(user)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                            title="Xem Góc Nhìn Học Sinh (Read-Only)"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}

                        {/* Change Role Button */}
                        <button
                          onClick={() => {
                            setRoleModalUser(user);
                            setSelectedRole(user.role);
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-purple-50 transition-colors cursor-pointer"
                          title="Cấp quyền / Đổi vai trò (RBAC)"
                        >
                          <Key className="w-4 h-4" />
                        </button>

                        {/* Ban / Unban Button */}
                        {user.status === "active" ? (
                          <button
                            onClick={() => {
                              setBanModalUser(user);
                              setBanReason("");
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Khóa tài khoản (Ban)"
                          >
                            <Lock className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUnban(user)}
                            className="p-1.5 rounded-lg text-rose-600 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title="Mở khóa tài khoản (Unban)"
                          >
                            <Unlock className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ban Confirmation Modal */}
      {banModalUser && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600 font-bold">
                <ShieldAlert className="w-5 h-5" />
                <span>Khóa Tài Khoản (Ban Account)</span>
              </div>
              <button onClick={() => setBanModalUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Bạn đang chuẩn bị khóa tài khoản của <strong>{banModalUser.fullName}</strong> (@{banModalUser.username}). Người dùng sẽ bị thu hồi phiên đăng nhập ngay lập tức.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Lý do khóa tài khoản (Bắt buộc tối thiểu 10 ký tự):
              </label>
              <textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="VD: Vi phạm gian lận làm bài thi hoặc chia sẻ tài khoản cho nhiều người..."
                className="w-full text-xs font-medium p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 h-24"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBanModalUser(null)}
                className="text-xs font-bold rounded-xl"
              >
                Hủy
              </Button>
              <Button
                size="sm"
                onClick={handleBanConfirm}
                disabled={actionLoading || banReason.trim().length < 10}
                className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl"
              >
                {actionLoading ? "Đang xử lý..." : "Xác Nhận Khóa"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Role Change Modal */}
      {roleModalUser && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-purple-600 font-bold">
                <Key className="w-5 h-5" />
                <span>Cấp Quyền & Phân Vai Trò (RBAC)</span>
              </div>
              <button onClick={() => setRoleModalUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Thiết lập vai trò truy cập hệ thống cho <strong>{roleModalUser.fullName}</strong>:
            </p>

            <div className="space-y-2">
              {[
                { id: "student", label: "Học sinh (Student)", desc: "Luyện thi, xem sổ sai, phân tích năng lực cá nhân" },
                { id: "content_editor", label: "Biên tập viên (Content Editor)", desc: "Soạn thảo câu hỏi, dùng LaTeX Studio, phân loại kỹ năng" },
                { id: "academic_reviewer", label: "Hội đồng Chuyên môn (Reviewer)", desc: "Duyệt xuất bản câu hỏi và bộ đề thi HSA" },
                { id: "operations_manager", label: "Quản lý Vận hành (Operations)", desc: "Giám sát AI Ops, queue, telemetry và xử lý sự cố" },
                { id: "super_admin", label: "Quản trị Tối cao (Super Admin)", desc: "Toàn quyền hệ thống, Break-Glass, phúc khảo và cấp quyền" },
              ].map((r) => (
                <label
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    selectedRole === r.id ? "bg-purple-50 border-purple-300 text-purple-900" : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <input
                    type="radio"
                    name="roleOption"
                    checked={selectedRole === r.id}
                    onChange={() => setSelectedRole(r.id)}
                    className="mt-0.5"
                  />
                  <div>
                    <span className="font-bold block">{r.label}</span>
                    <span className="text-[11px] text-slate-500 block">{r.desc}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRoleModalUser(null)}
                className="text-xs font-bold rounded-xl"
              >
                Hủy
              </Button>
              <Button
                size="sm"
                onClick={handleRoleChangeConfirm}
                disabled={actionLoading}
                className="text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl"
              >
                {actionLoading ? "Đang lưu..." : "Lưu Phân Quyền"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
