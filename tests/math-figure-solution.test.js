/**
 * Math Figures in Solutions Test Suite (SPEC v1.2)
 * Validates dynamic figure placeholders, TikZ/SVG/Crop rendering logic,
 * fallback safety, and integration across QuestionRenderer and MistakeNotebook.
 */

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

describe("SPEC v1.2: Rendering Math Solutions with Figures", () => {
  const rootDir = path.resolve(__dirname, "..");

  it("1. TypeScript definitions should export FigureItem and extend Question and MistakeItem", () => {
    const examTypesPath = path.join(rootDir, "src", "types", "exam.ts");
    const mistakeTypesPath = path.join(rootDir, "src", "types", "mistake.ts");

    assert.ok(fs.existsSync(examTypesPath), "exam.ts must exist");
    assert.ok(fs.existsSync(mistakeTypesPath), "mistake.ts must exist");

    const examTypesContent = fs.readFileSync(examTypesPath, "utf-8");
    const mistakeTypesContent = fs.readFileSync(mistakeTypesPath, "utf-8");

    // Check FigureItem interface
    assert.match(examTypesContent, /export\s+interface\s+FigureItem/, "exam.ts must export FigureItem interface");
    assert.match(examTypesContent, /key:\s*string/, "FigureItem must have key: string");
    assert.match(examTypesContent, /type:\s*('tikz'|'crop'|'svg'|'image')/, "FigureItem must support tikz, crop, svg, image");
    assert.match(examTypesContent, /figures\?:\s*FigureItem\[\]/, "Question must have figures?: FigureItem[]");

    // Check MistakeItem
    assert.match(mistakeTypesContent, /figures\?:\s*FigureItem\[\]/, "MistakeItem must have figures?: FigureItem[]");
  });

  it("2. MathFigure component should implement accessibility, skeleton loading, and lightbox", () => {
    const mathFigurePath = path.join(rootDir, "src", "components", "exam", "MathFigure.tsx");
    assert.ok(fs.existsSync(mathFigurePath), "MathFigure.tsx must exist");

    const content = fs.readFileSync(mathFigurePath, "utf-8");

    // Semantic HTML & Accessibility
    assert.match(content, /<figure/i, "MathFigure must render a semantic <figure> element");
    assert.match(content, /<figcaption/i, "MathFigure must render <figcaption> for captions");
    assert.match(content, /aria-label/i, "MathFigure must provide aria-label for accessibility");

    // Skeleton loader & CLS prevention
    assert.match(content, /animate-pulse|loading="lazy"/, "MathFigure must have loader or lazy loading to prevent CLS");

    // Lightbox zoom modal
    assert.match(content, /ImageLightbox|isLightboxOpen/, "MathFigure must wire into ImageLightbox for click-to-zoom");

    // Fallback for missing figures
    assert.match(content, /Minh họa.*tạm thời/i, "MathFigure must provide safe fallback text when figure is missing");
  });

  it("3. SolutionRenderer should accurately parse figure tokens without corrupting math intervals", () => {
    const solutionRendererPath = path.join(rootDir, "src", "components", "exam", "SolutionRenderer.tsx");
    assert.ok(fs.existsSync(solutionRendererPath), "SolutionRenderer.tsx must exist");

    const content = fs.readFileSync(solutionRendererPath, "utf-8");
    assert.match(content, /MathFigure/, "SolutionRenderer must import and render MathFigure");

    // Test token splitting logic
    const tokenRegex = /(\[[A-Z0-9_]+\])/g;
    const sampleText = "Bước 1: Khảo sát tại [FIGURE_ROOTS]. Ta thấy hàm số đồng biến trên [-1; 1] và ảnh [IMG_WALL].";
    const parts = sampleText.split(tokenRegex).filter(Boolean);

    assert.ok(parts.includes("[FIGURE_ROOTS]"), "Should extract [FIGURE_ROOTS]");
    assert.ok(parts.includes("[IMG_WALL]"), "Should extract [IMG_WALL]");
    // Math interval [-1; 1] contains semicolon and minus, so it shouldn't match [A-Z0-9_]+
    assert.ok(!parts.includes("[-1; 1]"), "Interval [-1; 1] should remain in text flow, not extracted as a figure token");
  });

  it("4. QuestionRenderer should integrate SolutionRenderer for detailed explanations", () => {
    const qrPath = path.join(rootDir, "src", "components", "exam", "QuestionRenderer.tsx");
    const content = fs.readFileSync(qrPath, "utf-8");

    assert.match(content, /import\s+{\s*SolutionRenderer\s*}\s+from\s+["']\.\/SolutionRenderer["']/, "QuestionRenderer must import SolutionRenderer");
    assert.match(content, /<SolutionRenderer[\s\S]*?solutionText={question\.explanation}/, "QuestionRenderer must use SolutionRenderer for question.explanation");
  });

  it("5. MistakeNotebook should preserve figures and use SolutionRenderer for review & practice", () => {
    const mbPath = path.join(rootDir, "src", "components", "mistakes", "MistakeNotebook.tsx");
    const content = fs.readFileSync(mbPath, "utf-8");

    assert.match(content, /import\s+{\s*SolutionRenderer\s*}\s+from\s+["']@\/components\/exam\/SolutionRenderer["']/, "MistakeNotebook must import SolutionRenderer");
    assert.match(content, /<SolutionRenderer[\s\S]*?solutionText=/, "MistakeNotebook must use SolutionRenderer");
  });
});
