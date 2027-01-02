export interface LayoutOptionLike {
  text?: string | null;
  imageUrl?: string | null;
}

export type OptionGridMode = "single" | "two-col";

export interface QuestionDisplayMeta {
  hasVariationTable: boolean;
  hasEquationSystem: boolean;
  hasDisplayMath: boolean;
}

/**
 * Normalizes an image path/URL to its lowercase basename without query/hash.
 */
function extractImageBasename(rawUrl: string): string {
  const cleaned = rawUrl.trim().split("?")[0].split("#")[0].replace(/\\/g, "/");
  try {
    const decoded = decodeURIComponent(cleaned);
    return (decoded.split("/").pop() || decoded).toLowerCase();
  } catch {
    return (cleaned.split("/").pop() || cleaned).toLowerCase();
  }
}

/**
 * Extracts all embedded image URLs from Markdown `![alt](url)` and HTML `<img src="url">`.
 */
function extractEmbeddedImageUrls(text: string): string[] {
  const urls: string[] = [];
  const mdRegex = /!\[[^\]]*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g;
  const htmlRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;

  let match: RegExpExecArray | null;
  while ((match = mdRegex.exec(text)) !== null) {
    if (match[1]) urls.push(match[1]);
  }
  while ((match = htmlRegex.exec(text)) !== null) {
    if (match[1]) urls.push(match[1]);
  }
  return urls;
}

/**
 * Returns true only when `imageUrl` should be rendered as a standalone <img> block.
 * Prevents duplicate image rendering when the same image (or any markdown/HTML image
 * with matching basename) is already embedded inside `text`.
 */
export function shouldShowStandaloneImage(
  text?: string | null,
  imageUrl?: string | null
): boolean {
  const rawImage = (imageUrl || "").trim();
  if (!rawImage) return false;

  const rawText = text || "";
  if (!rawText) return true;

  // Suppress legacy raster table screenshot when text already contains a digitized
  // KaTeX/LaTeX table and refers only to a table (not a separate graph/diagram/chart).
  const hasDigitizedTable = /\\begin\{(?:array|tabular)\}/.test(rawText);
  const isLegacyRaster = !/\.svg(?:[?#]|$)/i.test(rawImage);
  if (
    hasDigitizedTable &&
    isLegacyRaster &&
    /\bbảng\b/i.test(rawText) &&
    !/(?:đồ thị|biểu đồ|hình vẽ|hình bên|hình sau|hình dưới|sơ đồ|mạch điện)/i.test(rawText)
  ) {
    return false;
  }

  const embedded = extractEmbeddedImageUrls(rawText);
  if (embedded.length === 0) return true;

  const targetFull = rawImage.replace(/^\/+/, "").split("?")[0].split("#")[0].toLowerCase();
  const targetBase = extractImageBasename(rawImage);

  for (const src of embedded) {
    const srcFull = src.replace(/^\/+/, "").split("?")[0].split("#")[0].toLowerCase();
    const srcBase = extractImageBasename(src);
    if (srcFull === targetFull) return false;
    if (targetBase && srcBase && targetBase === srcBase) return false;
  }

  return true;
}

/**
 * Decides whether MCQ options should render in 2 columns (`two-col`) or stacked 1 column (`single`)
 * so long text, images, `\begin{cases}`, `\begin{array}`, or display math never clip horizontally.
 */
export function resolveOptionGridMode(options?: LayoutOptionLike[] | null): OptionGridMode {
  if (!Array.isArray(options) || options.length === 0) return "two-col";

  const blockLatexPattern =
    /\\begin\{(?:cases|array|matrix|bmatrix|pmatrix|gathered|aligned)\}|\$\$|\\dfrac/;

  for (const opt of options) {
    if (opt?.imageUrl && opt.imageUrl.trim()) return "single";
    const text = (opt?.text || "").trim();
    if (!text) continue;
    if (/!\[[^\]]*\]\([^)]+\)|<img\s/i.test(text)) return "single";
    if (blockLatexPattern.test(text)) return "single";

    // Rough visible length check after stripping light math wrappers
    const approxVisible = text
      .replace(/\$+/g, "")
      .replace(/\\[a-zA-Z]+/g, "X")
      .replace(/[{}]/g, "")
      .trim();

    if (approxVisible.length > 48) return "single";
  }

  return "two-col";
}

/**
 * Classifies structured KaTeX blocks in a prompt/solution so renderers can apply
 * targeted horizontal scroll containment and vertical breathing room.
 */
export function classifyQuestionDisplay(text?: string | null): QuestionDisplayMeta {
  const raw = text || "";
  return {
    hasVariationTable: /\\begin\{array\}/.test(raw),
    hasEquationSystem: /\\begin\{cases\}/.test(raw),
    hasDisplayMath: /\$\$[\s\S]+?\$\$/.test(raw),
  };
}
