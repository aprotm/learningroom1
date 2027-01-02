import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as utils from "../src/lib/utils.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function collectFilesRecursive(dir, ext) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(fullPath, ext));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(ext)) {
      results.push(fullPath);
    }
  }
  return results;
}

function readSrc(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function parseSvgRootAttributes(svgContent) {
  const openTagMatch = svgContent.match(/<svg\b([^>]*)>/i);
  if (!openTagMatch) return null;
  const attrsText = openTagMatch[1];

  const getAttr = (name) => {
    const m = attrsText.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
    return m ? (m[1] ?? m[2] ?? "").trim() : null;
  };

  return {
    openTag: openTagMatch[0],
    viewBox: getAttr("viewBox"),
    width: getAttr("width"),
    height: getAttr("height"),
  };
}

// ---------------------------------------------------------------------------
// 1. SVG Asset Integrity Check (all 583+ SVGs under public/Images/svg/)
// ---------------------------------------------------------------------------
test("All SVG assets under public/Images/svg/ declare explicit numeric width & height matching viewBox", () => {
  const svgRoot = path.join(ROOT, "public", "Images", "svg");
  const svgFiles = collectFilesRecursive(svgRoot, ".svg");
  assert.ok(svgFiles.length >= 583, `Expected at least 583 SVG files, found ${svgFiles.length}`);

  const violations = [];
  for (const filePath of svgFiles) {
    const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
    const content = fs.readFileSync(filePath, "utf8");
    const attrs = parseSvgRootAttributes(content);

    if (!attrs) {
      violations.push(`${rel}: missing <svg> root tag`);
      continue;
    }
    if (!attrs.viewBox) {
      violations.push(`${rel}: missing viewBox`);
      continue;
    }

    const parts = attrs.viewBox.split(/[\s,]+/);
    if (parts.length !== 4) {
      violations.push(`${rel}: invalid viewBox="${attrs.viewBox}"`);
      continue;
    }
    const vbWidth = Number(parts[2]);
    const vbHeight = Number(parts[3]);
    if (!Number.isFinite(vbWidth) || vbWidth <= 0 || !Number.isFinite(vbHeight) || vbHeight <= 0) {
      violations.push(`${rel}: non-positive viewBox dimensions "${attrs.viewBox}"`);
      continue;
    }

    if (!attrs.width || !attrs.height) {
      violations.push(`${rel}: missing explicit width (${attrs.width}) or height (${attrs.height})`);
      continue;
    }
    if (attrs.width.includes("%") || attrs.height.includes("%")) {
      violations.push(`${rel}: percentage root dimensions width="${attrs.width}" height="${attrs.height}"`);
      continue;
    }
    if (!/^\d+(?:\.\d+)?$/.test(attrs.width) || !/^\d+(?:\.\d+)?$/.test(attrs.height)) {
      violations.push(`${rel}: non-numeric width="${attrs.width}" or height="${attrs.height}"`);
      continue;
    }

    const numW = Number(attrs.width);
    const numH = Number(attrs.height);
    if (numW <= 0 || numH <= 0) {
      violations.push(`${rel}: zero dimension width=${numW} height=${numH}`);
      continue;
    }
    if (numW !== vbWidth || numH !== vbHeight) {
      violations.push(
        `${rel}: width/height (${numW}x${numH}) do not match viewBox (${vbWidth}x${vbHeight})`
      );
    }
  }

  assert.equal(
    violations.length,
    0,
    `Found ${violations.length} invalid SVGs (first 10):\n${violations.slice(0, 10).join("\n")}`
  );
});

test("BEMPK0015_fig1.svg and non-zero-origin float viewBox SVGs have exact numeric dimensions", () => {
  const bempkPath = path.join(ROOT, "public", "Images", "svg", "bempk", "BEMPK0015_fig1.svg");
  const bempkAttrs = parseSvgRootAttributes(fs.readFileSync(bempkPath, "utf8"));
  assert.ok(bempkAttrs, "BEMPK0015_fig1.svg must have <svg> tag");
  assert.equal(bempkAttrs.width, "420");
  assert.equal(bempkAttrs.height, "300");

  const floatOriginPath = path.join(ROOT, "public", "Images", "svg", "hsa_rec", "hsa-rec-math-2640_fig1.svg");
  const floatAttrs = parseSvgRootAttributes(fs.readFileSync(floatOriginPath, "utf8"));
  assert.ok(floatAttrs, "hsa-rec-math-2640_fig1.svg must have <svg> tag");
  assert.equal(Number(floatAttrs.width), 644);
  assert.equal(Number(floatAttrs.height), 424);
});

// ---------------------------------------------------------------------------
// 2. Image URL Normalization & Placeholder Guard (src/lib/utils.ts)
// ---------------------------------------------------------------------------
test("normalizeImageSrc handles case-sensitive /Images/ subdirectories, backslashes, and absolute URLs", () => {
  const { normalizeImageSrc } = utils;
  assert.equal(typeof normalizeImageSrc, "function");

  assert.equal(
    normalizeImageSrc("/images/vip/page_0001_BVIPK0002_fig_1.png"),
    "/Images/vip/page_0001_BVIPK0002_fig_1.png"
  );
  assert.equal(
    normalizeImageSrc("images/emp_dl/foo.png"),
    "/Images/emp_dl/foo.png"
  );
  assert.equal(
    normalizeImageSrc("images/svg/hsa_rec/fig1.svg"),
    "/Images/svg/hsa_rec/fig1.svg"
  );
  assert.equal(
    normalizeImageSrc("/images/lessons/chart.png"),
    "/Images/lessons/chart.png"
  );
  assert.equal(
    normalizeImageSrc("images/editorial/diagram.svg"),
    "/Images/editorial/diagram.svg"
  );
  assert.equal(
    normalizeImageSrc("Images\\svg\\bempk\\BEMPK0015_fig1.svg"),
    "/Images/svg/bempk/BEMPK0015_fig1.svg"
  );
  assert.equal(
    normalizeImageSrc("Images/svg/bempk/BEMPK0015_fig1.svg"),
    "/Images/svg/bempk/BEMPK0015_fig1.svg"
  );
  assert.equal(
    normalizeImageSrc("/images/SVG/bempk/BEMPK0015_fig1.svg"),
    "/Images/svg/bempk/BEMPK0015_fig1.svg"
  );
  assert.equal(
    normalizeImageSrc("Images/svg/bempk/BEMPK0015_fig1.svg?v=2"),
    "/Images/svg/bempk/BEMPK0015_fig1.svg?v=2"
  );
  assert.equal(normalizeImageSrc("https://cdn.example.com/a.png"), "https://cdn.example.com/a.png");
  assert.equal(normalizeImageSrc("data:image/png;base64,abc"), "data:image/png;base64,abc");
  assert.equal(normalizeImageSrc(""), "");
  assert.equal(normalizeImageSrc(null), "");
});

test("isRenderableImageSrc rejects unresolved placeholder tokens like figure_1 and accepts valid paths", () => {
  const isRenderableImageSrc = utils.isRenderableImageSrc;
  assert.equal(
    typeof isRenderableImageSrc,
    "function",
    "src/lib/utils.ts must export isRenderableImageSrc"
  );

  assert.equal(isRenderableImageSrc("figure_1"), false);
  assert.equal(isRenderableImageSrc("placeholder"), false);
  assert.equal(isRenderableImageSrc(""), false);
  assert.equal(isRenderableImageSrc("   "), false);
  assert.equal(isRenderableImageSrc(null), false);
  assert.equal(isRenderableImageSrc(undefined), false);

  assert.equal(isRenderableImageSrc("//evil.com/x.png"), false);
  assert.equal(isRenderableImageSrc("\\\\evil.com\\x.png"), false);
  assert.equal(isRenderableImageSrc("javascript:alert(1)//x"), false);
  assert.equal(isRenderableImageSrc("JAVASCRIPT:alert(1)/x.png"), false);
  assert.equal(isRenderableImageSrc("vbscript:a/b"), false);
  assert.equal(isRenderableImageSrc("file:///etc/passwd"), false);
  assert.equal(isRenderableImageSrc("ftp://evil.com/x.png"), false);
  assert.equal(isRenderableImageSrc("https://"), false);
  assert.equal(isRenderableImageSrc("http://"), false);
  assert.equal(isRenderableImageSrc("/images/svg/"), false);
  assert.equal(isRenderableImageSrc("data:text/html,<script>alert(1)</script>"), false);

  assert.equal(isRenderableImageSrc("/Images/vip/page_0034_BVIPK0293_fig_1.png"), true);
  assert.equal(isRenderableImageSrc("Images/svg/bempk/BEMPK0015_fig1.svg"), true);
  assert.equal(isRenderableImageSrc("https://example.com/img.png"), true);
  assert.equal(isRenderableImageSrc("data:image/png;base64,iVBORw0KGgo="), true);
  assert.equal(isRenderableImageSrc("blob:https://hsaroom.vercel.app/123"), true);
});

// ---------------------------------------------------------------------------
// 3. Frontend Component Image Contract Checks
// ---------------------------------------------------------------------------
const ALL_IMAGE_VIEW_FILES = [
  "src/app/admin/(dashboard)/questions/page.tsx",
  "src/components/admin/studio/StudioVipBankTab.tsx",
  "src/components/exam/QuestionRenderer.tsx",
  "src/components/exam/ExamPreviewModal.tsx",
  "src/components/mistakes/MistakeNotebook.tsx",
  "src/components/ui/ImageLightbox.tsx",
  "src/components/exam/MobilePassageDrawer.tsx",
  "src/components/admin/QuestionEditModal.tsx",
  "src/components/exam/ExamEngine.tsx",
];

const MARKDOWN_VIEW_FILES = [
  "src/app/admin/(dashboard)/questions/page.tsx",
  "src/components/admin/studio/StudioVipBankTab.tsx",
  "src/components/exam/QuestionRenderer.tsx",
  "src/components/exam/ExamPreviewModal.tsx",
  "src/components/mistakes/MistakeNotebook.tsx",
  "src/components/admin/QuestionEditModal.tsx",
];

const WRAPPER_GUARD_FILES = [
  "src/app/admin/(dashboard)/questions/page.tsx",
  "src/components/exam/QuestionRenderer.tsx",
  "src/components/admin/studio/StudioVipBankTab.tsx",
  "src/components/exam/ExamPreviewModal.tsx",
  "src/components/mistakes/MistakeNotebook.tsx",
  "src/components/admin/QuestionEditModal.tsx",
];

test("All image-rendering components use normalizeImageSrc and avoid ad-hoc .startsWith('Images/')", () => {
  for (const rel of ALL_IMAGE_VIEW_FILES) {
    const src = readSrc(rel);
    assert.match(src, /\bnormalizeImageSrc\b/, `${rel} must use normalizeImageSrc`);
  }

  for (const rel of [
    "src/components/exam/QuestionRenderer.tsx",
    "src/components/exam/MobilePassageDrawer.tsx",
    "src/components/exam/ExamEngine.tsx",
  ]) {
    const src = readSrc(rel);
    assert.equal(
      src.includes('.startsWith("Images/")') || src.includes(".startsWith('Images/')"),
      false,
      `${rel} must not use ad-hoc .startsWith("Images/") normalization`
    );
  }
});

test("All ReactMarkdown views configure custom img renderers with isRenderableImageSrc and normalizeImageSrc", () => {
  for (const rel of MARKDOWN_VIEW_FILES) {
    const src = readSrc(rel);
    assert.match(
      src,
      /\bisRenderableImageSrc\b/,
      `${rel} must import/use isRenderableImageSrc to guard broken image placeholders`
    );

    // Every <ReactMarkdown ...> block in these files must pass a components= prop
    // so both Markdown ![alt](src) and rehypeRaw <img src="..."> go through the custom img renderer.
    const markdownTags = src.match(/<ReactMarkdown\b[\s\S]*?>/g) || [];
    assert.ok(markdownTags.length > 0, `${rel} should render <ReactMarkdown>`);
    for (const tag of markdownTags) {
      assert.match(
        tag,
        /\bcomponents\s*=/,
        `${rel} has a <ReactMarkdown> without components=... custom img renderer:\n${tag}`
      );
    }
  }
});

test("MistakeNotebook and ExamPreviewModal use shouldShowStandaloneImage instead of isImageEmbeddedInText", () => {
  for (const rel of [
    "src/components/mistakes/MistakeNotebook.tsx",
    "src/components/exam/ExamPreviewModal.tsx",
  ]) {
    const src = readSrc(rel);
    assert.match(src, /\bshouldShowStandaloneImage\b/, `${rel} must use shouldShowStandaloneImage`);
    assert.equal(
      /\bisImageEmbeddedInText\b/.test(src),
      false,
      `${rel} must replace isImageEmbeddedInText with shouldShowStandaloneImage`
    );
  }
});

test("ImageLightbox normalizes src via normalizeImageSrc and includes onError fallback", () => {
  const src = readSrc("src/components/ui/ImageLightbox.tsx");
  assert.match(src, /\bnormalizeImageSrc\b/, "ImageLightbox.tsx must normalize src");
  assert.match(src, /\bonError\b/, "ImageLightbox.tsx must handle broken image onError fallback");
});

test("Image wrappers do not use shrink-to-fit inline-block/w-fit or forced w-[400/420px]/min-w-[260px] distortion", () => {
  const shrinkWrapImgRegex =
    /<(?:div|span)\b[^>]*\b(?:inline-block|w-fit)\b[^>]*>(?:(?!<\/(?:div|span)>)[\s\S])*?<img\b/i;

  for (const rel of WRAPPER_GUARD_FILES) {
    const src = readSrc(rel);
    assert.equal(
      shrinkWrapImgRegex.test(src),
      false,
      `${rel} still wraps an <img> in a shrink-to-fit inline-block or w-fit container`
    );
    assert.equal(
      /\bw-\[4(?:00|20)px\]/.test(src),
      false,
      `${rel} still forces fixed w-[400px]/w-[420px] width on <img>`
    );
    assert.equal(
      /\bmin-w-\[260px\]/.test(src),
      false,
      `${rel} still forces min-w-[260px] on <img>`
    );
  }
});

test("StudioVipBankTab renders options (including opt.imageUrl) and keyImageUrl", () => {
  const src = readSrc("src/components/admin/studio/StudioVipBankTab.tsx");
  assert.match(src, /\bq\.options\b/, "StudioVipBankTab.tsx must render q.options");
  assert.match(src, /\bopt\.imageUrl\b/, "StudioVipBankTab.tsx must render opt.imageUrl");
  assert.match(src, /\bq\.keyImageUrl\b/, "StudioVipBankTab.tsx must render q.keyImageUrl");
});

test("SolutionRenderer in ExamPreviewModal and MistakeNotebook receives customMarkdownComponents", () => {
  for (const rel of [
    "src/components/exam/ExamPreviewModal.tsx",
    "src/components/mistakes/MistakeNotebook.tsx",
  ]) {
    const src = readSrc(rel);
    const solutionTags = src.match(/<SolutionRenderer\b[\s\S]*?\/>/g) || [];
    assert.ok(solutionTags.length > 0, `${rel} should render <SolutionRenderer>`);
    for (const tag of solutionTags) {
      assert.match(
        tag,
        /\bcustomMarkdownComponents\s*=/,
        `${rel} has a <SolutionRenderer> missing customMarkdownComponents=...:\n${tag}`
      );
    }
  }
});

test("QuestionRenderer figureColumnContent gates on showQuestionImage rather than raw hasStandaloneImage and avoids overflow-x-hidden", () => {
  const src = readSrc("src/components/exam/QuestionRenderer.tsx");
  assert.match(
    src,
    /\bconst\s+figureColumnContent\s*=\s*\(\s*showQuestionImage\s*\|\|\s*hasStandaloneFigures\s*\)/,
    "QuestionRenderer.tsx figureColumnContent must gate on showQuestionImage instead of raw hasStandaloneImage"
  );
  assert.doesNotMatch(
    src,
    /\boverflow-x-hidden\b/,
    "QuestionRenderer.tsx must use overflow-x-clip instead of overflow-x-hidden so CSS does not force overflow-y: auto"
  );
});

test("shouldShowStandaloneImage suppresses duplicate legacy table PNG when digitized KaTeX array table exists", async () => {
  const { shouldShowStandaloneImage } = await import("../src/lib/questionLayoutHelper.ts");
  assert.equal(
    shouldShowStandaloneImage(
      "Cho mẫu số liệu ở bảng sau:\n\n$$\\begin{array}{|c|c|} \\hline 8 & 4 \\\\ \\hline \\end{array}$$\n\nPhương sai là:",
      "/Images/fig_cau_0008_stem_0_a719e2.png"
    ),
    false
  );
  // Keep standalone image when prompt references a separate graph/figure
  assert.equal(
    shouldShowStandaloneImage(
      "Cho bảng giá trị và đồ thị hàm số như hình bên:\n\n$$\\begin{array}{|c|c|} \\hline x & 1 \\\\ \\hline \\end{array}$$",
      "/Images/fig_graph.png"
    ),
    true
  );
});
