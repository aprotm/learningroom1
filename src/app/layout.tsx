import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Lora } from "next/font/google";
import Script from "next/script";
import "katex/dist/katex.min.css";
import "./globals.css";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { ViewAsStudentBanner } from "@/components/layout/ViewAsStudentBanner";
import { MotionProvider } from "@/components/providers/MotionProvider";


const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-sans",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-serif",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "HSARoom — Luyện Thi Đánh Giá Năng Lực ĐHQGHN Chuẩn Phòng Máy",
  description: "Nền tảng luyện thi Đánh giá năng lực ĐHQGHN (HSA) với 150 câu / 195 phút chuẩn cấu trúc, sổ lỗi sai tự động và sổ tay công thức.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      translate="no"
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable} ${lora.variable} h-full antialiased notranslate`}
      suppressHydrationWarning
    >
      <head>
        <meta name="google" content="notranslate" />

        <Script
          id="bis-skin-cleaner"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                // Intercept and silence noisy third-party Chrome/browser extension errors (e.g. Urban VPN, ChatGPT stealer extensions)
                if (typeof window !== 'undefined') {
                  window.addEventListener('error', function(event) {
                    var filename = event.filename || '';
                    var stack = (event.error && event.error.stack) || '';
                    var msg = event.message || '';
                    if (
                      filename.indexOf('chrome-extension://') !== -1 ||
                      filename.indexOf('moz-extension://') !== -1 ||
                      stack.indexOf('chrome-extension://') !== -1 ||
                      stack.indexOf('moz-extension://') !== -1 ||
                      msg.indexOf('M_ID') !== -1
                    ) {
                      event.stopImmediatePropagation();
                      event.preventDefault();
                      return true;
                    }
                  }, true);

                  window.addEventListener('unhandledrejection', function(event) {
                    var reason = event.reason || '';
                    var stack = (reason && reason.stack) || '';
                    var str = String(reason);
                    if (
                      stack.indexOf('chrome-extension://') !== -1 ||
                      stack.indexOf('moz-extension://') !== -1 ||
                      str.indexOf('M_ID') !== -1
                    ) {
                      event.stopImmediatePropagation();
                      event.preventDefault();
                    }
                  }, true);
                }

                function clean(root) {
                  var target = root || document;
                  if (!target.querySelectorAll) return;
                  var elements = target.querySelectorAll('[bis_skin_checked], [bis-skin-checked]');
                  for (var i = 0; i < elements.length; i++) {
                    elements[i].removeAttribute('bis_skin_checked');
                    elements[i].removeAttribute('bis-skin-checked');
                  }
                  if (target.hasAttribute) {
                    target.removeAttribute('bis_skin_checked');
                    target.removeAttribute('bis-skin-checked');
                  }
                }
                clean(document);
                var observer = new MutationObserver(function(mutations) {
                  for (var i = 0; i < mutations.length; i++) {
                    var m = mutations[i];
                    if (m.type === 'attributes') {
                      if (m.target && m.target.removeAttribute) {
                        m.target.removeAttribute('bis_skin_checked');
                        m.target.removeAttribute('bis-skin-checked');
                      }
                    } else if (m.type === 'childList') {
                      m.addedNodes.forEach(function(node) {
                        if (node.nodeType === 1) clean(node);
                      });
                    }
                  }
                });
                observer.observe(document.documentElement, {
                  attributes: true,
                  attributeFilter: ['bis_skin_checked', 'bis-skin-checked'],
                  childList: true,
                  subtree: true
                });
              })();
            `,
          }}
        />
      </head>

      <body className="font-sans min-h-full flex flex-col bg-[#FAF9F5] text-[#141413] antialiased pb-16 lg:pb-0 selection:bg-[#059669]/15 selection:text-[#141413]" suppressHydrationWarning>
        <MotionProvider>
          <ViewAsStudentBanner />
          {children}
          <MobileBottomNav />
        </MotionProvider>
      </body>
    </html>
  );
}
