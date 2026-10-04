import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 font-sans py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-xs">
          <HsaLogoIcon size={32} />
        </div>
        <span className="text-base font-black text-slate-900 tracking-tight">
          HSA Master
        </span>
      </div>
    </footer>
  );
}


