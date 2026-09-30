import Link from "next/link";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  FileText, 
  HelpCircle, 
  LogOut, 
  Brain, 
  Upload, 
  Shuffle, 
  ExternalLink,
  ShieldCheck,
  BookOpen
} from "lucide-react";

export function AdminSidebar() {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-slate-100">
        <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center text-white mr-2.5 shadow-xs">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <span className="font-black text-sm text-slate-900 block leading-tight">Admin Portal</span>
          <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider block">HSA Management</span>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        <Link 
          href="/admin/courses" 
          className="flex items-center px-3.5 py-2.5 text-xs font-bold rounded-xl text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
        >
          <BookOpen className="w-4 h-4 mr-3 text-blue-600" />
          Quản lý Bài học (Course)
        </Link>

        <Link 
          href="/admin/exams" 
          className="flex items-center px-3.5 py-2.5 text-xs font-bold rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <FileText className="w-4 h-4 mr-3 text-blue-600" />
          Kho đề thi đã xuất bản
        </Link>

        <Link 
          href="/admin/questions" 
          className="flex items-center px-3.5 py-2.5 text-xs font-bold rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
        >
          <HelpCircle className="w-4 h-4 mr-3 text-purple-600" />
          Ngân hàng câu hỏi tổng
        </Link>

        <Link 
          href="/admin/exams/generate" 
          className="flex items-center px-3.5 py-2.5 text-xs font-bold rounded-xl text-slate-700 hover:bg-amber-50 hover:text-amber-700 transition-colors"
        >
          <Shuffle className="w-4 h-4 mr-3 text-amber-600" />
          Sinh đề ngẫu nhiên từ kho
        </Link>

        <Link 
          href="/admin/import" 
          className="flex items-center px-3.5 py-2.5 text-xs font-bold rounded-xl text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
        >
          <Upload className="w-4 h-4 mr-3 text-emerald-600" />
          Nhập liệu OCR & Kiểm duyệt
        </Link>

        <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
          <div className="px-3.5 pb-1 text-[10px] font-black uppercase text-slate-400 tracking-wider">
            Giao diện học sinh
          </div>

          <Link 
            href="/dashboard" 
            className="flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-xl text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
          >
            <span className="flex items-center">
              <LayoutDashboard className="w-4 h-4 mr-3 text-blue-600" />
              Dashboard Học Sinh
            </span>
          </Link>

          <Link 
            href="/exams" 
            className="flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-xl text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center">
              <Brain className="w-4 h-4 mr-3 text-emerald-600" />
              Kho Đề Luyện Thi
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200">
        <form action={logout}>
          <Button variant="ghost" className="w-full justify-start text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl cursor-pointer">
            <LogOut className="w-4 h-4 mr-3" />
            Đăng xuất Quản trị
          </Button>
        </form>
      </div>
    </aside>
  );
}
