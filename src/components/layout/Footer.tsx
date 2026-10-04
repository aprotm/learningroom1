import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 font-sans py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center p-1 shadow-xs">
          <HsaLogoIcon size={26} />
        </div>
        <span className="text-base font-black text-slate-900 tracking-tight">
          HSA Master
        </span>
      </div>
    </footer>
  );
}


