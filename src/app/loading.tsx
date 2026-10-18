export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-center bg-white/40 backdrop-blur-[2px] transition-all duration-300">
      {/* Top Brand Gradient Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-600 animate-pulse" />

      {/* Floating Center Indicator */}
      <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white border border-slate-200/90 shadow-xl shadow-slate-900/5 pointer-events-auto">
        <div className="w-5 h-5 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        <span className="text-xs font-bold text-slate-700">Đang tải HSARoom...</span>
      </div>
    </div>
  );
}
