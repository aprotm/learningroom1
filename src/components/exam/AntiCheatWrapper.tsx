"use client";

import React, { useEffect, useState, useRef } from "react";
import { ShieldAlert } from "lucide-react";

interface AntiCheatWrapperProps {
  children: React.ReactNode;
  enabled?: boolean;
  isAdmin?: boolean;
}

export function AntiCheatWrapper({ children, enabled = true, isAdmin = false }: AntiCheatWrapperProps) {
  const [warningCount, setWarningCount] = useState(0);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");
  const [isClientAdmin, setIsClientAdmin] = useState(isAdmin);
  const containerRef = useRef<HTMLDivElement>(null);

  // Client-side verification for Admin Session (to grant full permissions to admin)
  useEffect(() => {
    if (isAdmin) {
      setIsClientAdmin(true);
      return;
    }

    // Check cookie or call /api/auth/me
    if (typeof document !== "undefined" && document.cookie.includes("admin_session")) {
      setIsClientAdmin(true);
      return;
    }

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.isAdmin) {
          setIsClientAdmin(true);
        }
      })
      .catch(() => {});
  }, [isAdmin]);

  const isProtectionActive = enabled && !isClientAdmin;

  useEffect(() => {
    // If user is Admin or anti-cheat is disabled, DO NOT intercept anything!
    if (!isProtectionActive) return;

    // 1. HARD NATIVE EVENT KILL (Capture Phase for Candidates)
    const blockEvent = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      if ("stopImmediatePropagation" in e) {
        (e as any).stopImmediatePropagation();
      }
      return false;
    };

    const captureEvents = [
      "contextmenu",
      "copy",
      "cut",
      "paste",
      "selectstart",
      "dragstart",
    ];

    captureEvents.forEach((evt) => {
      window.addEventListener(evt, blockEvent, { capture: true, passive: false });
      document.addEventListener(evt, blockEvent, { capture: true, passive: false });
    });

    // 2. SHORTCUTS & DEVTOOLS HARD INTERCEPTION
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key ? e.key.toUpperCase() : "";
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;

      // Block F12
      if (e.key === "F12" || e.keyCode === 123) {
        blockEvent(e);
        return;
      }

      // Block DevTools: Ctrl+Shift+I/J/C, Cmd+Option+I/J/C
      if (isCtrlOrCmd && e.shiftKey && (key === "I" || key === "J" || key === "C")) {
        blockEvent(e);
        return;
      }
      if (e.metaKey && e.altKey && (key === "I" || key === "J" || key === "C")) {
        blockEvent(e);
        return;
      }

      // Block Copy / Cut / Paste / Select All / View Source / Save / Print:
      if (isCtrlOrCmd && (key === "C" || key === "V" || key === "X" || key === "A" || key === "U" || key === "S" || key === "P")) {
        if ((key === "A" || key === "V") && (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA")) {
          // Allow inside text input
        } else {
          blockEvent(e);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true, passive: false });

    // 3. CLIPBOARD API NULLIFICATION
    try {
      if (navigator.clipboard) {
        const noop = async () => {};
        (navigator.clipboard as any).writeText = noop;
        (navigator.clipboard as any).write = noop;
      }
    } catch {
      // Ignore
    }

    // 4. MUTATION OBSERVER ANTI-TAMPERING (Remove injected extension nodes)
    let observer: MutationObserver | null = null;
    if (containerRef.current) {
      observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node instanceof HTMLElement) {
              const tag = node.tagName.toLowerCase();
              const className = (node.className || "").toString().toLowerCase();
              const id = (node.id || "").toLowerCase();

              if (
                tag === "iframe" ||
                tag === "g-ext-card" ||
                className.includes("goog-") ||
                className.includes("translate") ||
                className.includes("tooltip") ||
                className.includes("grammarly") ||
                id.includes("google_translate")
              ) {
                try {
                  node.remove();
                } catch {
                  // Ignore
                }
              }
            }
          });
        });
      });

      observer.observe(containerRef.current, {
        childList: true,
        subtree: true,
      });
    }

    // 5. TAB SWITCH & SCREEN BLUR WARNING (Disabled for Admin)
    const triggerBlurWarning = (msg: string) => {
      setWarningCount((prev) => {
        const next = prev + 1;
        setWarningMessage(`${msg} (Lần cảnh báo: ${next})`);
        setShowWarningModal(true);
        return next;
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerBlurWarning("Hệ thống phát hiện bạn vừa chuyển sang tab hoặc cửa sổ khác!");
      }
    };

    const handleWindowBlur = () => {
      triggerBlurWarning("Cảnh báo: Con trỏ chuột hoặc tiêu điểm đã rời khỏi màn hình phòng thi!");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      captureEvents.forEach((evt) => {
        window.removeEventListener(evt, blockEvent, { capture: true } as any);
        document.removeEventListener(evt, blockEvent, { capture: true } as any);
      });
      window.removeEventListener("keydown", handleKeyDown, { capture: true } as any);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      if (observer) observer.disconnect();
    };
  }, [isProtectionActive]);

  // If Admin: Render clean wrapper without any blocking or selection locks
  if (isClientAdmin) {
    return (
      <div id="exam-root" ref={containerRef} className="h-full w-full relative">
        {children}
      </div>
    );
  }

  return (
    <div
      id="exam-root"
      ref={containerRef}
      translate="no"
      className="notranslate select-none h-full w-full relative"
      style={{
        userSelect: "none",
        WebkitUserSelect: "none",
        MozUserSelect: "none",
        msUserSelect: "none",
        WebkitTouchCallout: "none",
      }}
    >
      {/* Global CSS injection for disabling image dragging & math selection for candidates */}
      <style jsx global>{`
        #exam-root img, #exam-root svg, #exam-root .katex {
          pointer-events: none !important;
          -webkit-user-drag: none !important;
          user-select: none !important;
          -webkit-user-select: none !important;
        }
        ::selection {
          background: transparent !important;
          color: inherit !important;
        }
      `}</style>

      {children}

      {/* Tab Switch / Screen Blur Warning Modal */}
      {showWarningModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-2 border-rose-500 animate-in fade-in zoom-in-95 duration-150 text-center space-y-4">
            <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-slate-900">CẢNH BÁO VI PHẠM PHÒNG THI</h3>
              <p className="text-xs text-rose-600 font-bold">{warningMessage}</p>
              <p className="text-xs text-slate-500 leading-relaxed pt-1">
                Kỳ thi ĐGNL HSA yêu cầu duy trì toàn màn hình làm bài liên tục. Mọi hành vi mở tab tra cứu, tiện ích dịch hay chụp màn hình đều được ghi nhận vào nhật ký giám sát.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowWarningModal(false)}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition-all shadow-xs cursor-pointer"
            >
              Tôi Đã Hiểu & Tiếp Tục Làm Bài
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
