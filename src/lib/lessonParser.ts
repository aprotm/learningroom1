/**
 * HSAROOM MARKUP CONTRACT — SPEC v1.1 Parser
 * Parses semantic lesson markdown files into an Abstract Syntax Tree (AST)
 * for reactive rendering in Next.js.
 */

export type LessonBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "skill"; skillId: string; displayName: string }
  | { type: "prerequisite"; lessonId: string; displayName: string; policy?: string }
  | { type: "warning"; content: string }
  | { type: "tip"; content: string }
  | { type: "mentor_note"; content: string }
  | { type: "retry_hint"; content: string }
  | { type: "common_mistake"; error: string; fix: string }
  | { type: "add_table"; title: string; headers: string[]; rows: string[][] }
  | {
      type: "add_img";
      purpose: string;
      subject: string;
      elements: string[];
      labels: string[];
      style: string;
      constraints?: string;
    }
  | { type: "checkpoint"; questionId: string; feedbackMode: string }
  | { type: "practice"; questionIds: string[]; mode: string }
  | { type: "casio_steps"; status: string; purpose: string; steps: string[] }
  | {
      type: "add_img_pair";
      status: string;
      purpose: string;
      expr: string;
      xStart: number;
      xEnd: number;
      xStep: number;
      highlightY: number | null;
      colHeader: string;
    }
  | { type: "next_lesson"; lessonId: string; reason: string }
  | { type: "reveal"; label: string; content: string }
  | { type: "highlight"; content: string }
  | { type: "hero_image"; purpose: string; subject: string; elements: string[]; labels: string[]; style: string; constraints?: string }
  | { type: "cta_block"; content: string }
  | { type: "tra_cuu"; enabled: boolean }
  | { type: "editor_note"; content: string }
  | { type: "add_tikz"; purpose: string; subject: string; tikzCode: string }
  | { type: "do_thi"; title: string; description: string }
  | { type: "minh_hoa"; title: string; description: string }
  | { type: "bbt"; title: string; spec: string }
  | { type: "raw"; content: string };

/**
 * Splits string by unescaped and unnested pipe '|'
 */
export function splitFields(input: string): string[] {
  const fields: string[] = [];
  let current = "";
  let depth = 0;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (char === "\\" && i + 1 < input.length) {
      if (input[i + 1] === "|") {
        current += "|";
        i++;
        continue;
      }
      current += char + input[i + 1];
      i++;
      continue;
    }

    if (char === "[" || char === "(") {
      depth++;
      current += char;
    } else if (char === "]" || char === ")") {
      if (depth > 0) depth--;
      current += char;
    } else if (char === "|" && depth === 0) {
      fields.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  fields.push(current.trim());
  return fields;
}

/**
 * Converts inline markup tags ([math: ...], [highlight: ...], [kbd: ...]) to KaTeX / HTML
 */
export function replaceInlineTags(text: string): string {
  if (!text) return "";

  let result = "";
  let i = 0;

  while (i < text.length) {
    if (text.startsWith("[math:", i)) {
      let depth = 1;
      let j = i + 6;
      while (j < text.length && depth > 0) {
        if (text[j] === "\\" && j + 1 < text.length) {
          j += 2;
          continue;
        }
        if (text[j] === "[") depth++;
        else if (text[j] === "]") depth--;
        j++;
      }
      const mathContent = text.slice(i + 6, j - 1).trim();
      const isDisplay =
        mathContent.includes("\\begin{") ||
        mathContent.includes("\\left[\\begin") ||
        mathContent.includes("\n");

      if (isDisplay) {
        result += `\n$$\n${mathContent}\n$$\n`;
      } else {
        result += `$${mathContent}$`;
      }
      i = j;
    } else if (text.startsWith("[highlight:", i)) {
      let depth = 1;
      let j = i + 11;
      while (j < text.length && depth > 0) {
        if (text[j] === "\\" && j + 1 < text.length) {
          j += 2;
          continue;
        }
        if (text[j] === "[") depth++;
        else if (text[j] === "]") depth--;
        j++;
      }
      const content = text.slice(i + 11, j - 1).trim();
      result += `<mark class="lesson-highlight">${replaceInlineTags(content)}</mark>`;
      i = j;
    } else if (text.startsWith("[kbd:", i)) {
      let depth = 1;
      let j = i + 5;
      while (j < text.length && depth > 0) {
        if (text[j] === "\\" && j + 1 < text.length) {
          j += 2;
          continue;
        }
        if (text[j] === "[") depth++;
        else if (text[j] === "]") depth--;
        j++;
      }
      const content = text.slice(i + 5, j - 1).trim();
      result += `<kbd class="lesson-kbd">${content}</kbd>`;
      i = j;
    } else {
      result += text[i];
      i++;
    }
  }

  // Replace mini-language format tags:
  // ==highlight==
  result = result.replace(/==([\s\S]+?)==/g, '<mark class="lesson-highlight">$1</mark>');
  // !!warn!!
  result = result.replace(/!!([\s\S]+?)!!/g, '<span class="text-rose-600 dark:text-rose-400 font-bold bg-rose-50 dark:bg-rose-950/30 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800/50">$1</span>');
  // ~~strikethrough~~
  result = result.replace(/~~([\s\S]+?)~~/g, '<del class="line-through text-slate-400 dark:text-slate-500">$1</del>');
  // ??tip / key note??
  result = result.replace(/\?\?([\s\S]+?)\?\?/g, '<span class="text-sky-700 dark:text-sky-300 font-semibold bg-sky-50 dark:bg-sky-950/30 px-1.5 py-0.5 rounded border border-sky-200 dark:border-sky-800/50">$1</span>');
  // //dim / editorial comment//
  result = result.replace(/\/\/([\s\S]+?)\/\//g, '<span class="text-slate-400 dark:text-slate-500 text-xs italic">$1</span>');

  return result;
}

/**
 * Parses a raw lesson markdown file content into LessonBlock[]
 */
export function parseLessonMarkdown(rawContent: string): LessonBlock[] {
  let normalized = rawContent.replace(/\r\n/g, "\n").trim();

  // Strip YAML frontmatter at the beginning of the file (metadata for system, not student)
  if (normalized.startsWith("---")) {
    const endMatch = normalized.indexOf("\n---", 3);
    if (endMatch !== -1) {
      // Find the end of that line
      const afterClosingDash = normalized.indexOf("\n", endMatch + 4);
      if (afterClosingDash !== -1) {
        normalized = normalized.slice(afterClosingDash).trim();
      } else {
        normalized = normalized.slice(endMatch + 4).trim();
      }
    }
  }

  const blocks: LessonBlock[] = [];

  let i = 0;
  while (i < normalized.length) {
    // Skip empty lines
    if (normalized[i] === "\n") {
      i++;
      continue;
    }

    // Check for Block Tag
    if (normalized[i] === "[") {
      const matchTag = normalized.slice(i).match(/^\[([a-z_0-9]+):/);
      if (matchTag) {
        const tagName = matchTag[1];
        // Scan until matching ']' for this block
        let depth = 1;
        let j = i + matchTag[0].length;

        while (j < normalized.length && depth > 0) {
          if (normalized[j] === "\\" && j + 1 < normalized.length) {
            j += 2;
            continue;
          }
          if (normalized[j] === "[") depth++;
          else if (normalized[j] === "]") depth--;
          j++;
        }

        const tagInner = normalized.slice(i + matchTag[0].length, j - 1).trim();
        i = j;

        // Process block tag
        switch (tagName) {
          case "skill": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "skill",
              skillId: fields[0] || "",
              displayName: fields[1] || fields[0] || "",
            });
            break;
          }

          case "prerequisite": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "prerequisite",
              lessonId: fields[0] || "",
              displayName: fields[1] || fields[0] || "",
              policy: fields[2] || "SOFT_WARN",
            });
            break;
          }

          case "warning": {
            blocks.push({
              type: "warning",
              content: tagInner,
            });
            break;
          }

          case "tip": {
            blocks.push({
              type: "tip",
              content: tagInner,
            });
            break;
          }

          case "mentor_note": {
            blocks.push({
              type: "mentor_note",
              content: tagInner,
            });
            break;
          }

          case "retry_hint": {
            blocks.push({
              type: "retry_hint",
              content: tagInner,
            });
            break;
          }

          case "common_mistake": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "common_mistake",
              error: fields[0] || "",
              fix: fields[1] || "",
            });
            break;
          }

          case "checkpoint": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "checkpoint",
              questionId: fields[0] || "",
              feedbackMode: fields[1] || "instant_feedback",
            });
            break;
          }

          case "practice": {
            const fields = splitFields(tagInner);
            const questionIds = (fields[0] || "").split(",").map((s) => s.trim()).filter(Boolean);
            blocks.push({
              type: "practice",
              questionIds,
              mode: fields[1] || "targeted",
            });
            break;
          }

          case "casio_steps": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "casio_steps",
              status: fields[0] || "UNVERIFIED",
              purpose: fields[1] || "",
              steps: fields.slice(2),
            });
            break;
          }

          case "add_img_pair": {
            // [add_img_pair: STATUS | purpose | expr | x_start | x_end | x_step | highlight_y | col_header]
            const fields = splitFields(tagInner);
            const xStart = parseFloat(fields[3] ?? "-3");
            const xEnd = parseFloat(fields[4] ?? "3");
            const xStep = parseFloat(fields[5] ?? "1");
            const rawHY = fields[6]?.trim();
            const highlightY =
              rawHY && rawHY !== "" && rawHY !== "-" ? parseFloat(rawHY) : null;
            blocks.push({
              type: "add_img_pair",
              status: fields[0] || "UNVERIFIED",
              purpose: fields[1] || "",
              expr: fields[2] || "x",
              xStart: isNaN(xStart) ? -3 : xStart,
              xEnd: isNaN(xEnd) ? 3 : xEnd,
              xStep: isNaN(xStep) || xStep <= 0 ? 1 : xStep,
              highlightY: highlightY !== null && isNaN(highlightY) ? null : highlightY,
              colHeader: fields[7]?.trim() || "f(X)",
            });
            break;
          }

          case "next_lesson": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "next_lesson",
              lessonId: fields[0] || "",
              reason: fields[1] || "",
            });
            break;
          }

          case "highlight": {
            blocks.push({
              type: "highlight",
              content: tagInner,
            });
            break;
          }

          case "add_table": {
            // Table format:
            // Line 1: Title | Header 1 | Header 2 | ...
            // Line 2+: Row cells
            const lines = tagInner.split("\n").map((l) => l.trim()).filter(Boolean);
            if (lines.length > 0) {
              const headerParts = splitFields(lines[0]);
              const title = headerParts[0] || "Bảng dữ liệu";
              const headers = headerParts.slice(1);
              const columnCount = headers.length;

              const rows: string[][] = [];
              for (let r = 1; r < lines.length; r++) {
                const rowCells = splitFields(lines[r]);
                // SPEC v1.1: Pad or truncate/merge to match columnCount
                if (rowCells.length < columnCount) {
                  while (rowCells.length < columnCount) rowCells.push("");
                } else if (rowCells.length > columnCount) {
                  const mergedLast = rowCells.slice(columnCount - 1).join(" | ");
                  rowCells.splice(columnCount - 1, rowCells.length - columnCount + 1, mergedLast);
                }
                rows.push(rowCells);
              }

              blocks.push({
                type: "add_table",
                title,
                headers,
                rows,
              });
            }
            break;
          }

          case "add_img": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "add_img",
              purpose: fields[0] || "",
              subject: fields[1] || "",
              elements: (fields[2] || "").split(",").map((s) => s.trim()),
              labels: (fields[3] || "").split(",").map((s) => s.trim()),
              style: fields[4] || "minimalist_math_hsa",
              constraints: fields[5] || "",
            });
            break;
          }

          case "hero_image": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "hero_image",
              purpose: fields[0] || "",
              subject: fields[1] || "",
              elements: (fields[2] || "").split(",").map((s) => s.trim()),
              labels: (fields[3] || "").split(",").map((s) => s.trim()),
              style: fields[4] || "minimalist_math_hsa",
              constraints: fields[5] || "",
            });
            break;
          }

          case "add_tikz": {
            const fields = splitFields(tagInner);
            const subject = fields[0] || "";
            const purpose = fields[1] || "";
            // Look forward for closing [/add_tikz]
            const closeIndex = normalized.indexOf("[/add_tikz]", i);
            let tikzCode = "";
            if (closeIndex !== -1) {
              tikzCode = normalized.slice(i, closeIndex).trim();
              i = closeIndex + "[/add_tikz]".length;
            }
            blocks.push({
              type: "add_tikz",
              subject,
              purpose,
              tikzCode,
            });
            break;
          }

          case "cta_block": {
            blocks.push({
              type: "cta_block",
              content: tagInner,
            });
            break;
          }

          case "tra_cuu": {
            blocks.push({
              type: "tra_cuu",
              enabled: tagInner.toLowerCase().includes("true"),
            });
            break;
          }

          case "editor_note": {
            blocks.push({
              type: "editor_note",
              content: tagInner,
            });
            break;
          }

          case "do_thi": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "do_thi",
              title: fields[0] || "",
              description: fields.slice(1).join(" | "),
            });
            break;
          }

          case "minh_hoa": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "minh_hoa",
              title: fields[0] || "",
              description: fields.slice(1).join(" | "),
            });
            break;
          }

          case "bbt": {
            const fields = splitFields(tagInner);
            blocks.push({
              type: "bbt",
              title: fields[0] || "",
              spec: fields.slice(1).join(" | "),
            });
            break;
          }

          default: {
            // Unknown or unhandled block tag
            blocks.push({
              type: "raw",
              content: `[${tagName}: ${tagInner}]`,
            });
            break;
          }
        }
        continue;
      }
    }

    // Markdown Heading: #, ##, ###
    if (normalized.startsWith("#", i)) {
      const lineEnd = normalized.indexOf("\n", i);
      const line = lineEnd === -1 ? normalized.slice(i) : normalized.slice(i, lineEnd);
      const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        blocks.push({
          type: "heading",
          level: headingMatch[1].length,
          text: headingMatch[2].trim(),
        });
        i = lineEnd === -1 ? normalized.length : lineEnd + 1;
        continue;
      }
    }

    // Regular paragraph or text chunk until next empty line or block tag
    let nextBlockIndex = normalized.length;
    // Check for next empty line or tag '['
    const nextNewlineNewline = normalized.indexOf("\n\n", i);
    if (nextNewlineNewline !== -1) {
      nextBlockIndex = Math.min(nextBlockIndex, nextNewlineNewline);
    }

    let chunk = normalized.slice(i, nextBlockIndex).trim();
    // Strip slot labels like **HOOK** or HOOK: so they never leak onto the student UI
    if (chunk.startsWith("**HOOK**")) {
      chunk = chunk.replace(/^\*\*HOOK\*\*\s*/i, "").trim();
    } else if (chunk.startsWith("HOOK:")) {
      chunk = chunk.replace(/^HOOK:\s*/i, "").trim();
    }

    if (chunk && chunk !== "---" && chunk !== "***" && chunk !== "___") {
      blocks.push({
        type: "paragraph",
        text: chunk,
      });
    }
    i = nextBlockIndex === normalized.length ? normalized.length : nextBlockIndex + 2;
  }

  return blocks;
}
