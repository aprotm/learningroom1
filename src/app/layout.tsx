import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "katex/dist/katex.min.css";
import "./globals.css";


const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-sans",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "HSA Practice Platform - Luyện Thi Đánh Giá Năng Lực ĐHQGHN",
  description: "Nền tảng thi thử ĐGNL ĐHQGHN thông minh, mô phỏng 100% phòng thi thực tế.",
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
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable} h-full antialiased notranslate`}
      suppressHydrationWarning
    >
      <head>
        <meta name="google" content="notranslate" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/katex@0.18.1/dist/katex.min.css"
          crossOrigin="anonymous"
        />

        <Script
          id="bis-skin-cleaner"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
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

      <body className="font-sans min-h-full flex flex-col bg-slate-50 text-slate-900 antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
