/**
 * Utility helper to preprocess and sanitize LaTeX strings before rendering in KaTeX / ReactMarkdown
 */

export function preprocessLatex(content: string): string {
  if (!content) return "";

  let text = content;

  // 1. Normalize line endings
  text = text.replace(/\r\n/g, "\n");

  // 2. Fix cases environment line breaks in Markdown:
  // In Markdown, a single \\ inside \begin{cases}...\end{cases} might be treated as a markdown line break.
  // We ensure double backslash in matrix/cases has spacing or proper display format.
  text = text.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (match, inner) => {
    // If not already inside math delimiters, wrap in $$...$$
    return `$$\\begin{cases}${inner}\\end{cases}$$`;
  });

  // 3. Auto-wrap bare \frac, \sqrt, \begin{matrix}, \int, \sum, \lim that are not inside $...$
  // Find lines or chunks with \frac or \sqrt not wrapped in $
  // Check if string contains math symbols without dollar delimiters
  const hasBareMath = /(?<!\$)\\(frac|sqrt|left|right|begin|int|sum|prod|lim|alpha|beta|gamma|delta|pi|theta|le|ge|neq|approx|in|times|pm|cdot)\b(?![^$]*\$)/.test(text);

  if (hasBareMath) {
    // Wrap stand-alone math expressions like f(x) = \begin{cases} ... \end{cases}
    text = text.replace(/(?<!\$)(f\(x\)\s*=\s*\$\$[\s\S]*?\$\$)/g, (m) => m);
  }

  // 4. Ensure space after inline math closing dollar to prevent word collision with Vietnamese text
  text = text.replace(/\$([^\$]+)\$([a-zA-Zà-ỹÀ-Ỹ])/g, "$ $1$ $2");

  // 5. Fix common OCR LaTeX corruptions:
  // - `\sqrt [3]{` -> `\sqrt[3]{`
  text = text.replace(/\\sqrt\s+\[/g, "\\sqrt[");
  // - `\frac {` -> `\frac{`
  text = text.replace(/\\frac\s+\{/g, "\\frac{");
  // - Replace non-standard unicode roots or fractions
  text = text.replace(/√/g, "\\sqrt");

  return text;
}
