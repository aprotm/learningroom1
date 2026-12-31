export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-center bg-[#FAF9F5]/65 backdrop-blur-[2px]">
      {/* Top Brand Green Progress Hairline */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-[#047857]" />

      {/* Minimal Editorial Indicator */}
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white border border-[#E6E2D8] shadow-[0_8px_24px_-12px_rgba(20,20,19,0.12)] pointer-events-auto">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#047857] text-white font-mono text-xs font-bold shrink-0">
          H
        </span>
        <span className="w-2 h-2 rounded-full bg-[#047857] shrink-0" aria-hidden="true" />
        <span className="text-xs font-semibold text-[#141413]">Đang tải HSARoom...</span>
      </div>
    </div>
  );
}
