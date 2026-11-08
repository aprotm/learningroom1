/**
 * Automated Remediation Agent for Math LaTeX, Delimiters, and Image Syntax (v7)
 * Scope:
 *  - 125 Quantitative Exams (src/data/exams/dinh-luong-*.json)
 *  - Studio Math Dataset (src/data/db/studio_questions.json)
 *  - Also patches src/app/admin/(dashboard)/studio/page.tsx if solution_images UI block is missing.
 * Constraints:
 *  - NEVER modifies src/data/db/question_bank.json
 *  - NEVER modifies correctAnswerId or deletes questions in exams
 */

const fs = require("fs");
const path = require("path");
const katex = require("katex");

const ROOT = process.cwd();
const EXAMS_DIR = path.join(ROOT, "src", "data", "exams");
const STUDIO_PATH = path.join(ROOT, "src", "data", "db", "studio_questions.json");
const STUDIO_PAGE_PATH = path.join(ROOT, "src", "app", "admin", "(dashboard)", "studio", "page.tsx");

function patchStudioPageTsx() {
  if (!fs.existsSync(STUDIO_PAGE_PATH)) return false;
  let content = fs.readFileSync(STUDIO_PAGE_PATH, "utf8");
  let changed = false;

  const oldImgSrc = 'const imgSrc = imgName.startsWith("/") ? imgName : `/Images/${imgName}`;';
  const newImgSrc =
    'const imgSrc = imgName.startsWith("/") ? imgName : imgName.startsWith("Images/") ? `/${imgName}` : `/Images/${imgName}`;';
  if (content.includes(oldImgSrc)) {
    content = content.replace(oldImgSrc, newImgSrc);
    changed = true;
  }

  if (!content.includes("q.solution_images")) {
    const marker = "Chưa có lời giải chi tiết. Bấm nút Sửa để nhập hoặc sao chép lô câu hỏi gửi AI giải.";
    const idx = content.indexOf(marker);
    if (idx !== -1) {
      const closeBracketIdx = content.indexOf(")}", idx);
      if (closeBracketIdx !== -1) {
        const insertPos = closeBracketIdx + 2;
        const solutionImagesJsx = `
                        {q.solution_images && q.solution_images.length > 0 && (
                          <div className="pt-3 mt-3 border-t border-slate-200/70 space-y-1.5">
                            <div className="font-semibold text-[11px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
                              <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Hình minh họa lời giải ({q.solution_images.length})</span>
                            </div>
                            <div className="flex flex-wrap gap-3">
                              {q.solution_images.map((solImg, sIdx) => {
                                const solImgSrc = solImg.startsWith("/") ? solImg : solImg.startsWith("Images/") ? \`/\${solImg}\` : \`/Images/\${solImg}\`;
                                return (
                                  <div
                                    key={sIdx}
                                    className="relative group border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs hover:border-indigo-400 cursor-pointer"
                                    onClick={() => setLightboxImg(solImgSrc)}
                                  >
                                    <img
                                      src={solImgSrc}
                                      alt={\`Solution diagram \${sIdx + 1} for \${q.id}\`}
                                      className="h-44 w-auto object-contain p-2"
                                    />
                                    <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                                      <Maximize2 className="w-4 h-4" />
                                      <span>Xem lớn</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}`;
        content = content.slice(0, insertPos) + solutionImagesJsx + content.slice(insertPos);
        changed = true;
      }
    }
  }

  if (changed) {
    fs.writeFileSync(STUDIO_PAGE_PATH, content, "utf8");
    console.log("[UI Patch] Updated studio/page.tsx with solution_images rendering.");
  }
  return changed;
}

function countUnescapedDollars(str) {
  if (!str || typeof str !== "string") return 0;
  const stripped = str.replace(/\$\$/g, "");
  const matches = stripped.match(/(?<!\\)\$/g);
  return matches ? matches.length : 0;
}

function balanceSingleDollarsPerLine(str) {
  if (!str || typeof str !== "string") return str;
  const segments = str.split(/(\$\$[\s\S]*?\$\$)/g);
  for (let idx = 0; idx < segments.length; idx += 2) {
    if (!segments[idx]) continue;
    segments[idx] = segments[idx].replace(/\$\$/g, "$");
    const lines = segments[idx].split("\n");
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (countUnescapedDollars(line) % 2 !== 0) {
        const trimmed = line.trim();
        if (/^\$$/.test(trimmed)) {
          lines[i] = "";
        } else if (/(?:\s|^)\$\s*$/.test(line) && countUnescapedDollars(line) === 1) {
          lines[i] = line.replace(/(?:\s|^)\$\s*$/, "");
        } else if (trimmed.endsWith("$")) {
          lines[i] = "$" + line;
        } else {
          lines[i] = line + "$";
        }
      }
    }
    segments[idx] = lines.join("\n");
  }
  let res = segments.join("");
  if (countUnescapedDollars(res) % 2 !== 0) {
    if (res.endsWith("$") && !res.endsWith("$$")) {
      res = "$" + res;
    } else {
      res = res + "$";
    }
  }
  return res;
}

function alignBeginEndEnvironments(s) {
  const tokenRegex = /\\(begin|end)\{([a-zA-Z*]+)\}/g;
  const stack = [];
  const replacements = [];
  let m;
  while ((m = tokenRegex.exec(s)) !== null) {
    const type = m[1];
    let env = m[2];
    if (env === "align" || env === "align*") {
      replacements.push({
        start: m.index,
        end: m.index + m[0].length,
        text: `\\${type}{aligned}`,
      });
      env = "aligned";
    }
    if (type === "begin") {
      stack.push({ env, index: m.index, length: m[0].length });
    } else {
      if (stack.length > 0) {
        const top = stack.pop();
        if (top.env !== env) {
          replacements.push({
            start: m.index,
            end: m.index + m[0].length,
            text: `\\end{${top.env}}`,
          });
        }
      } else {
        replacements.push({
          start: m.index,
          end: m.index + m[0].length,
          text: "",
        });
      }
    }
  }
  replacements.sort((a, b) => b.start - a.start);
  let out = s;
  for (const r of replacements) {
    out = out.slice(0, r.start) + r.text + out.slice(r.end);
  }
  while (stack.length > 0) {
    const top = stack.pop();
    out = out + ` \\end{${top.env}}`;
  }
  return out;
}

function balanceBracesStrict(str) {
  let out = "";
  let d = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "\\" && (str[i + 1] === "{" || str[i + 1] === "}")) {
      out += str[i] + str[i + 1];
      i++;
      continue;
    }
    if (str[i] === "{") {
      d++;
      out += "{";
    } else if (str[i] === "}") {
      if (d > 0) {
        d--;
        out += "}";
      }
    } else {
      out += str[i];
    }
  }
  if (d > 0) {
    out += "}".repeat(d);
  }
  return out;
}

function matchNestedBraces(str, startIdx) {
  if (str[startIdx] !== "{") return -1;
  let depth = 0;
  for (let i = startIdx; i < str.length; i++) {
    if (str[i] === "\\" && (str[i + 1] === "{" || str[i + 1] === "}")) {
      i++;
      continue;
    }
    if (str[i] === "{") depth++;
    else if (str[i] === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function cleanMalformedFractions(str) {
  let s = str;
  const rx = /\\(d?frac)\b/g;
  let m;
  let out = "";
  let last = 0;
  while ((m = rx.exec(s)) !== null) {
    if (m.index < last) continue;
    out += s.slice(last, m.index);
    const afterCmd = m.index + m[0].length;
    const ws1 = (s.slice(afterCmd).match(/^\s*/) || [""])[0].length;
    const arg1Start = afterCmd + ws1;
    if (s[arg1Start] !== "{") {
      // \frac not followed by { -> drop \frac
      last = afterCmd;
      rx.lastIndex = last;
      continue;
    }
    const arg1End = matchNestedBraces(s, arg1Start);
    if (arg1End === -1) {
      last = afterCmd;
      rx.lastIndex = last;
      continue;
    }
    const arg1Content = s.slice(arg1Start + 1, arg1End);
    const ws2 = (s.slice(arg1End + 1).match(/^\s*/) || [""])[0].length;
    const arg2Start = arg1End + 1 + ws2;
    if (s[arg2Start] !== "{") {
      // Only 1 brace argument -> unwrap to arg1Content!
      out += arg1Content;
      last = arg1End + 1;
      rx.lastIndex = last;
      continue;
    }
    const arg2End = matchNestedBraces(s, arg2Start);
    if (arg2End === -1) {
      out += arg1Content;
      last = arg1End + 1;
      rx.lastIndex = last;
      continue;
    }
    const arg2Content = s.slice(arg2Start + 1, arg2End);
    if (!arg1Content.trim() && !arg2Content.trim()) {
      last = arg2End + 1;
      rx.lastIndex = last;
      continue;
    }
    if (!arg1Content.trim()) {
      out += arg2Content;
      last = arg2End + 1;
      rx.lastIndex = last;
      continue;
    }
    if (!arg2Content.trim()) {
      out += arg1Content;
      last = arg2End + 1;
      rx.lastIndex = last;
      continue;
    }
    out += `\\${m[1]}{${cleanMalformedFractions(arg1Content)}}{${cleanMalformedFractions(arg2Content)}}`;
    last = arg2End + 1;
    rx.lastIndex = last;
  }
  out += s.slice(last);
  return out;
}

function healSingleMathBlock(inner, isDisplay) {
  let s = inner.trim();
  if (!s) return s;

  s = s.normalize("NFC");

  // Strip any accidental inner $ or \$ signs
  s = s.replace(/\\+\$/g, "");
  s = s.replace(/(?<!\\)\$/g, "");

  // 1. Escape unescaped % inside math mode
  s = s.replace(/(?<!\\)%/g, "\\%");

  // 2. Fix \\\n and \\begin inside math mode BEFORE replacing \n
  s = s.replace(/\\\\begin\{/g, "\\\\ \\begin{");
  s = s.replace(/\\\\\\n(?![a-zA-Z])/g, "\\\\\n");

  // 3. Replace literal \n that is NOT a valid TeX command
  s = s.replace(
    /\\n(?!(?:eq|e\b|u\b|abla|otin|ot\b|atural|eg\b|i\b|oindent|ewline|ewpage|mid|parallel|vdash|vDash|cong|sim|prec|succ|subset|supset|leq|geq|less|gtr|leftarrow|rightarrow|leftrightarrow|Leftarrow|Rightarrow|Leftrightarrow))/g,
    "\n"
  );

  // 4. Fix corrupted control characters / OCR typos
  s = s.replace(/\r(?=ight\b)/g, "\\r");
  s = s.replace(/\r(?=rightarrow\b)/g, "\\r");
  s = s.replace(/\f(?=rac\{)/g, "\\f");
  s = s.replace(/\\nightarrow\b/g, "\\rightarrow");
  s = s.replace(/\\night([\)\|\.|\]\}])/g, "\\right$1");
  s = s.replace(/\\night\b/g, "\\right");
  s = s.replace(/\\neft\b/g, "\\left");
  s = s.replace(/(?<![a-zA-Z\\])rac\{/g, "\\frac{");
  s = s.replace(/(?<![\\a-zA-Z])ightarrow/g, "\\rightarrow");
  s = s.replace(/(?<![\\a-zA-Z])ight\)/g, "\\right)");
  s = s.replace(/\\left\\\\\{/g, "\\left\\{");
  s = s.replace(/\\right\\\\\}/g, "\\right\\}");
  s = s.replace(/\/begin\{/g, "\\begin{");
  s = s.replace(/\/end\{/g, "\\end{");
  s = s.replace(/\\dấu/g, "\\text{dấu}");
  s = s.replace(/\\\\left(?![a-zA-Z])/g, "\\\\ \\left");
  s = s.replace(/\\\\right(?![a-zA-Z])/g, "\\right");

  // Fix dinh-luong-41-q31 & dinh-luong-62-q32 variance formula corruption
  s = s.replace(/\\\{s\\_\\\{B\\\}\^2\\\}=/g, "s_B^2 = ");
  s = s.replace(/\\left\(\\\{\\left\(/g, "\\left(");
  s = s.replace(/\\left\(\\left\(/g, "\\left(");
  s = s.replace(/\\right\)\\right\\\}/g, "\\right)");

  // Fix empty environment names: \begin{} and \end{}
  s = s.replace(/\\begin\{\}\s*(?=\\begin\{)/g, "");
  s = s.replace(/\\begin\{\}/g, "\\begin{cases}");
  s = s.replace(/\\end\{\}/g, "\\end{cases}");

  // Fix leading subscript before \begin{cases} or standalone `_\,`
  s = s.replace(/^_(?:\\[,;!:>\s]+|\s*)+(?=\\begin\{|$)/g, "");
  s = s.replace(/\\,\\!\s*(?=\\begin\{)/g, "");

  // Fix \left directly followed by \begin{...} without delimiter
  s = s.replace(/\\left\s*(?=\\begin\{)/g, "\\left\\{");

  // Fix \right directly followed by \Rightarrow / \Leftarrow / \Leftrightarrow without '.'
  s = s.replace(/\\right\s*(?=\\(?:Rightarrow|Leftarrow|Leftrightarrow|iff|to|rightarrow)\b)/g, "\\right. ");

  // Fix \left(\begin{cases}
  s = s.replace(/\\left\(\\begin\{cases\}/g, "\\left.\\begin{cases}");
  s = s.replace(/d\\left\(A,\s*BD'\\\)/g, "d\\left(A, BD'\\right)");

  // Fix undefined control sequences found in audit
  s = s.replace(/\\SC\b/g, "\\overrightarrow{SC}");
  s = s.replace(/\\sc_\\text\{[^{}]*\}/g, "\\overrightarrow{SC}");
  s = s.replace(/\\sc\b/g, "\\overrightarrow{SC}");

  // Fix single backslash used instead of \\ inside cases
  s = s.replace(/\\(?=-|\b[a-zA-Z]\s*=)/g, "\\\\ ");

  // Fix unclosed \text{ inside aligned
  s = s.replace(/\\text\{\s*([A-Za-z0-9]+(?:\s+[A-Za-z0-9]+)?)(?=\s*(?:\.|\\\\|\\(?:\n|$)|$))/g, "\\text{$1}");
  // Fix single trailing `\` before newline inside aligned/cases
  s = s.replace(/(?<!\\)\\\s*\n/g, "\\\\\n");

  // Fix \hline not preceded by \\ inside array
  s = s.replace(/(?<!\\\\)\s*\\hline/g, " \\\\ \\hline");

  // Fix dangling trailing single backslash `\` at end of math expression
  s = s.replace(/(?<!\\)\\\s*$/g, "");
  // Fix dangling `_` or `^` right before \end{...} or end of string
  s = s.replace(/[_^]\s*\{\s*(?=\\end\{)/g, "{");
  s = s.replace(/[_^]\s*(?=\\end\{|$)/g, "");

  // Fix mismatched \left[ inside \begin{cases} closed outside \end{cases}
  s = s.replace(
    /(\\left\[[\s\S]*?\\end\{array\})\s*(\\end\{cases\})\s*\\right\./g,
    (_m, g1, g2) => `${g1} \\right. ${g2}`
  );

  // 5. Align \begin{...} and \end{...} environments using stack
  s = alignBeginEndEnvironments(s);

  // 6. Fix dangling \left or \right at the very end of expression
  s = s.replace(/\\left\s*$/g, "");
  s = s.replace(/\\right\s*$/g, "\\right.");

  // 7. Balance \left and \right counts
  s = s.replace(/\\left\\\{([^{}]*?)(?<!\\right)\\\}/g, (_m, g1) => `\\left\\{${g1}\\right\\}`);

  const leftCount = (s.match(/\\left(?![a-zA-Z])/g) || []).length;
  const rightCount = (s.match(/\\right(?![a-zA-Z])/g) || []).length;
  if (leftCount > rightCount) {
    let diff = leftCount - rightCount;
    while (diff > 0) {
      if (/\\left\([^()]*\)$/.test(s) && !/\\right\)$/.test(s)) {
        s = s.replace(/\)$/, "\\right)");
      } else {
        s = s + " \\right.";
      }
      diff--;
    }
  } else if (rightCount > leftCount) {
    let diff = rightCount - leftCount;
    while (diff > 0) {
      s = "\\left. " + s;
      diff--;
    }
  }

  // 8. Balance curly braces inside each environment body first, then outer
  s = s.replace(
    /(\\begin\{[a-zA-Z*]+\}(?:\{[^}]*\})?)([\s\S]*?)(\\end\{[a-zA-Z*]+\})/g,
    (_m, open, body, close) => `${open}${balanceBracesStrict(body)}${close}`
  );
  s = balanceBracesStrict(s);

  // 9. Clean any 1-argument or empty \frac / \dfrac using nested brace matcher!
  s = cleanMalformedFractions(s);
  s = s.replace(/\\sqrt\{\s*\}/g, "");
  if (/^[_^\\\s]*$/.test(s)) return "";

  // 10. Test compile with KaTeX and apply targeted fallbacks if needed
  const tryCompile = (candidate) => {
    let t = candidate;
    if ((t.includes("\\\\") || t.includes("\\newline")) && !t.includes("\\begin{")) {
      t = `\\begin{aligned} ${t} \\end{aligned}`;
    }
    katex.renderToString(t, { displayMode: isDisplay, throwOnError: true, strict: false });
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      tryCompile(s);
      break;
    } catch (err) {
      if (err.message.includes("Expected 'EOF', got '&'")) {
        s = s.replace(/&/g, "");
      } else if (err.message.includes("\\hline valid only within array")) {
        s = s.replace(/\\hline/g, "");
      } else if (
        err.message.includes("Missing '\\right'") ||
        err.message.includes("Extra '\\left'") ||
        err.message.includes("Expected '\\right'")
      ) {
        s = s
          .replace(/\\left(?![a-zA-Z])\s*(?:\\\{|\\\}|[\(\[\{\|\.])?/g, (m) => m.replace(/^\\left\s*/, ""))
          .replace(/\\right(?![a-zA-Z])\s*(?:\\\{|\\\}|[\)\]\}\|\.])?/g, (m) => {
            const delim = m.replace(/^\\right\s*/, "");
            return delim === "." ? "" : delim;
          });
      } else if (err.message.includes("Unexpected character: '\\'")) {
        s = s.replace(/(?<!\\)\\(?![a-zA-Z\\{},;!:>\s])/g, "");
        s = s.replace(/(?<!\\)\\\s*$/g, "");
        s = s.replace(/(?<!\\)\\\n/g, "\\\\\n");
      } else {
        s = s
          .replace(/\\left(?![a-zA-Z])\s*(?:\\\{|\\\}|[\(\[\{\|\.])?/g, (m) => m.replace(/^\\left\s*/, ""))
          .replace(/\\right(?![a-zA-Z])\s*(?:\\\{|\\\}|[\)\]\}\|\.])?/g, (m) => {
            const delim = m.replace(/^\\right\s*/, "");
            return delim === "." ? "" : delim;
          })
          .replace(/\\\\&/g, " ")
          .replace(/\\\{/g, "(")
          .replace(/\\\}/g, ")")
          .replace(/\\_/g, "_");
        if (!s.includes("\\begin{")) {
          s = s.replace(/\\\\/g, " ");
        }
        s = alignBeginEndEnvironments(s);
        s = s.replace(
          /(\\begin\{[a-zA-Z*]+\}(?:\{[^}]*\})?)([\s\S]*?)(\\end\{[a-zA-Z*]+\})/g,
          (_m, open, body, close) => `${open}${balanceBracesStrict(body)}${close}`
        );
        s = balanceBracesStrict(s);
        s = cleanMalformedFractions(s);
      }
    }
  }

  return s;
}

function wrapBareCommandsInSegment(seg) {
  if (!seg) return seg;
  let s = seg;

  // Strip stray orphan \end{...} or \begin{...} that have no matching pair in prose
  s = s.replace(/\\(?:begin|end)\{[a-zA-Z*]+\}/g, "");
  // Clean stray \left. or \right. in prose
  s = s.replace(/\\(?:left|right)\./g, "");

  // 1. Wrap \left ... \right blocks first
  const lrBlocks = [];
  s = s.replace(
    /((?:\\(?:vec|overrightarrow|overline|hat|tilde)\{[^{}]+\}|\\(?:cos|sin|tan|cot|log|ln)|[A-Za-z0-9_]+)?\\left\s*(?:[\(\[\{|.]|\\\{)[\s\S]*?\\right\s*(?:[\)\]\}|.]|\\\}))/g,
    (m) => {
      const id = lrBlocks.length;
      lrBlocks.push(`$${m}$`);
      return `\uE010${id}\uE011`;
    }
  );

  // Strip any remaining unmatched \left or \right in prose
  s = s.replace(/\\left\s*([\(\[\{|]|\\\{)?/g, (_m, d) => d || "");
  s = s.replace(/\\right\s*([\)\]\}|]|\\\})?/g, (_m, d) => d || "");

  // 2. Wrap bare TeX commands using a parser that supports arbitrary brace nesting AND \left...\right inside braces
  const cmdRegex =
    /[-+]?\\(frac|dfrac|sqrt|int|sum|lim|overrightarrow|widehat|alpha|beta|gamma|delta|pi|infty|le|ge|ne|pm|times|div|cdot|mathbb|mathcal|sin|cos|tan|cot|log|ln)\b/g;

  let result = "";
  let lastIndex = 0;
  let m;
  while ((m = cmdRegex.exec(s)) !== null) {
    if (m.index < lastIndex) continue;
    result += s.slice(lastIndex, m.index);

    let cursor = m.index + m[0].length;
    while (cursor < s.length) {
      const rest = s.slice(cursor);
      const wsMatch = rest.match(/^\s+/);
      const wsLen = wsMatch ? wsMatch[0].length : 0;
      const nextChar = s[cursor + wsLen];

      if (nextChar === "[") {
        const closeBracket = s.indexOf("]", cursor + wsLen);
        if (closeBracket !== -1) {
          cursor = closeBracket + 1;
          continue;
        }
      } else if (nextChar === "{") {
        const closeBrace = matchNestedBraces(s, cursor + wsLen);
        if (closeBrace !== -1) {
          cursor = closeBrace + 1;
          continue;
        }
      } else if (nextChar === "_" || nextChar === "^") {
        const afterSub = cursor + wsLen + 1;
        const subWs = (s.slice(afterSub).match(/^\s+/) || [""])[0].length;
        if (s[afterSub + subWs] === "{") {
          const closeSub = matchNestedBraces(s, afterSub + subWs);
          if (closeSub !== -1) {
            cursor = closeSub + 1;
            continue;
          }
        } else {
          const singleTok = s.slice(afterSub + subWs).match(/^(?:\\[a-zA-Z]+|[a-zA-Z0-9])/);
          if (singleTok) {
            cursor = afterSub + subWs + singleTok[0].length;
            continue;
          }
        }
      }
      break;
    }

    const fullCmd = s.slice(m.index, cursor).replace(/\uE010(\d+)\uE011/g, (_m2, id) => {
      // Unwrap inner $...$ if a \left...\right block was inside a \sqrt{...} or \frac{...}
      return lrBlocks[Number(id)].slice(1, -1);
    });
    result += `$${fullCmd}$`;
    lastIndex = cursor;
    cmdRegex.lastIndex = cursor;
  }
  result += s.slice(lastIndex);
  s = result;

  // 3. Restore any remaining top-level \left...\right blocks
  s = s.replace(/\uE010(\d+)\uE011/g, (_m, id) => lrBlocks[Number(id)]);

  // 4. Merge adjacent $...$ $...$ separated only by whitespace or simple math operators
  s = s.replace(/\$\s+\$(?=[a-zA-Z0-9\\])/g, () => " ");
  s = s.replace(/\$\s*([=<>+\-])\s*\$/g, (_m, op) => ` ${op} `);

  return s;
}

function remediateMathString(str) {
  if (!str || typeof str !== "string") return str;
  let s = str.normalize("NFC");

  // Step 0: Protect Markdown image links ![alt](url)
  const imgPlaceholders = [];
  s = s.replace(/!\[[^\]]*\]\([^)]+\)/g, (m) => {
    const id = imgPlaceholders.length;
    imgPlaceholders.push(m);
    return `___MD_IMG_PLACEHOLDER_${id}___`;
  });

  // Step 1: Unescape literal \$ or \\$ and double-escaped TeX commands
  s = s.replace(/\\+\$/g, "$");
  s = s.replace(
    /\\\\(?=(?:d?frac|sqrt|overline|Omega|cdot|left|right|begin|end|Rightarrow|Leftrightarrow|le|ge|ne|in|subset|cup|cap|pi|alpha|beta|gamma|delta|sin|cos|tan|cot|log|ln)\b)/g,
    "\\"
  );

  // Step 2: Convert \( ... \) -> $ ... $ and \[ ... \] -> $$ ... $$
  s = s.replace(/\\\[([\s\S]*?)\\\]/g, (_m, body) => `\n$$\n${body.replace(/(?<!\\)\$/g, "").trim()}\n$$\n`);
  s = s.replace(/\\\(([\s\S]*?)\\\)/g, (_m, body) => `$${body.replace(/(?<!\\)\$/g, "").trim()}$`);

  // Step 3: Fix \\\\n (2+ backslashes + n in raw text) and \\\n BEFORE replacing \n!
  s = s.replace(/\\\\n(?=[A-Za-z0-9\\$])/g, "\\\\ ");
  s = s.replace(/\\\\\\n(?![a-zA-Z])/g, "\\\\\n");

  // Convert literal \n (backslash + n) outside valid TeX commands into actual newline \n
  s = s.replace(
    /\\n(?!(?:eq|e\b|u\b|abla|otin|ot\b|atural|eg\b|i\b|oindent|ewline|ewpage|mid|parallel|vdash|vDash|cong|sim|prec|succ|subset|supset|leq|geq|less|gtr|leftarrow|rightarrow|leftrightarrow|Leftarrow|Rightarrow|Leftrightarrow))/g,
    "\n"
  );

  // Step 4: Fix control characters \r and \f, HTML <br/> tags, and OCR typos in raw strings
  s = s.replace(/\r\n/g, "\n");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  // Remove standalone lines containing only `$$` that were left by OCR between single-$ lines
  s = s.replace(/(?:^|\n)[ \t]*\$\$[ \t]*(?=\n|$)/g, "\n");
  s = s.replace(/\r(?=ight\b)/g, "\\r");
  s = s.replace(/\r(?=rightarrow\b)/g, "\\r");
  s = s.replace(/\f(?=rac\{)/g, "\\f");
  s = s.replace(/\\night\b/g, "\\right");
  s = s.replace(/\\neft\b/g, "\\left");
  s = s.replace(/(?<![a-zA-Z\\])rac\{/g, "\\frac{");
  s = s.replace(/\$\n\\right\)/g, "\\right)");
  s = s.replace(/\$\night\)/g, "\\right)");
  s = s.replace(/\$\n(?=[a-zA-Z\\]*ight\))/g, "");
  s = s.replace(/(?<![\\a-zA-Z])ight\)/g, "\\right)");
  s = s.replace(/\/begin\{/g, "\\begin{");
  s = s.replace(/\/end\{/g, "\\end{");
  s = s.replace(/\\begin\{\}\s*(?=\\begin\{)/g, "");
  s = s.replace(/\\begin\{\}/g, "\\begin{cases}");
  s = s.replace(/\\end\{\}/g, "\\end{cases}");

  // Step 4.5: Fix stray `$$` used where single `$` was intended (e.g. `$g'(t) = 0$$`, `= \frac{1}{3}$$`, `n^2 + n - 6006 = 0 $$`)
  s = s.replace(/(\$[^$\n]+?)\$\$(?!\s*\n\s*\$\$)/g, (_m, g1) => `${g1}$`);
  s = s.replace(/\$\$(?=\\(?:Leftrightarrow|Leftarrow|Rightarrow|iff)\b[^\n]*\$)/g, "$");

  // Step 5: Rejoin broken multiline limits and expressions split across $...\n$... or $\n= ...
  s = s.replace(/\$\s*\n\s*\$(?=\s*\\(?:to|rightarrow)\b)/g, () => " ");
  s = s.replace(/(\\lim\s*_\{[^{}$]*)\$\s*\n\s*\$([^{}$]*\})/g, (_m, g1, g2) => `${g1} ${g2}`);
  // Rejoin multiline equations where line 1 ends with `$` (or lacks closing `$`) and line 2 starts with `= \`
  s = s.replace(/\$\s*\n\s*(=\s*\\)/g, (_m, g1) => `\n$${g1}`);

  // Step 6: Fix specific broken patterns found in audit (ALWAYS use callback functions!)
  s = s.replace(
    /\$\\left\[\\begin\{array\}\{([a-z]+)\}([\s\S]*?)\\end\{array\}\\right\.\$\.\$+/g,
    (_m, col, body) => {
      const cleanBody = body.replace(/(?<!\\)\$/g, "").replace(/\s*\n\s*/g, " ").trim();
      return `$$\\left[\\begin{array}{${col}}${cleanBody}\\end{array}\\right.$$.`;
    }
  );
  s = s.replace(
    /\\Leftarrow\\left\[\s*\\begin\{align\}\$\s*\n([\s\S]*?)\\end\{align\}\s*\\right\.\$/g,
    (_m, body) => `\\Leftrightarrow \\left[ \\begin{aligned} ${body.replace(/\n/g, " ")} \\end{aligned} \\right.$`
  );
  s = s.replace(
    /\\Leftrightarrow\s*\\begin\{aligned\}\$\s*\n\s*(\\left\[\\begin\{array\}\{[a-z]+\}[\s\S]*?\\end\{array\}\\right\.)\s*\n\s*\\end\{aligned\}\$\.\$/g,
    (_m, arr) => `\\Leftrightarrow ${arr.replace(/\s*\n\s*/g, " ")}$.`
  );
  // Fix `\n- **(2)** = ...$$` where a bullet was injected mid-formula
  s = s.replace(/\$\s*\n-\s*\*\*\((\d+)\)\*\*\s*=\s*([^\n$]+?)\$\$?/g, (_m, num, rhs) => `(${num}) = ${rhs}$`);
  // Fix \begin{cases} ... $\n- **(1)** ... \end{cases}
  s = s.replace(
    /(\\begin\{(?:cases|bmatrix|aligned|align\*?)\}[\s\S]*?)\$\s*\n-?\s*\*\*\((\d+)\)\*\*\s*([\s\S]*?\\end\{(?:cases|bmatrix|aligned|align\*?)\})/g,
    (_m, p1, num, p2) => `${p1} (${num}) ${p2.replace(/(?<!\\)\$/g, "")}$`
  );
  s = s.replace(/\\Leftrightarrow\s*\\left\$/g, () => "\\Leftrightarrow$");
  s = s.replace(/\\in\s*\\left\$/g, () => "\\in$");
  s = s.replace(/\\left\$(?=\s*(?:[.,;\n]|$))/g, () => "$");

  // Step 7: Clean stray $ and newlines inside \begin{cases|bmatrix|aligned|align|align*|matrix|array} ... \end{...}
  s = s.replace(
    /(\\begin\{(cases|bmatrix|pmatrix|aligned|align\*?|matrix|array)\}(?:\{[^}]*\})?)([\s\S]*?)(\\end\{(?:cases|bmatrix|pmatrix|aligned|align\*?|matrix|array)\})/g,
    (_m, open, env, body, close) => {
      const normOpen = env.startsWith("align") ? "\\begin{aligned}" : open;
      const normClose = close.startsWith("\\end{align") ? "\\end{aligned}" : close;
      const cleanBody = body
        .replace(/(?<!\\)\$/g, "")
        .replace(/(?<!\\)\\\s*\n/g, "\\\\\n")
        .replace(/\n-?\s*\*\*\((\d+)\)\*\*/g, " ($1)")
        .replace(/\*\*/g, "")
        .replace(/\s*\n\s*/g, " ");
      return `${normOpen}${cleanBody}${normClose}`;
    }
  );

  // Step 8: Convert \begin{center} ... \end{center} and \begin{tabular} into clean $$ \begin{array} ... \end{array} $$
  s = s.replace(/\\begin\{center\}([\s\S]*?)\\end\{center\}/g, (_m, g1) => g1);
  s = s.replace(
    /\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g,
    (_m, colSpec, body) => {
      const cleanCols = colSpec.replace(/[lr]/g, "c");
      const cleanBody = body.replace(/(?<!\\)\$/g, "").replace(/\\textbf\{/g, "\\text{").trim();
      return `\n$$\n\\begin{array}{${cleanCols}}\n${cleanBody}\n\\end{array}\n$$\n`;
    }
  );

  // Step 9: Normalize any environment block that has uneven $ or $$ around it
  s = s.replace(
    /(?:\$\$|\$)?\s*((?:\\left[\[\(\{\.]\s*)?\\begin\{(cases|bmatrix|pmatrix|aligned|matrix|array)\}[\s\S]*?\\end\{(?:cases|bmatrix|pmatrix|aligned|matrix|array)\}(?:\s*\\right[\]\)\.])?)\s*\$\$/g,
    (_m, g1) => `\n$$\n${g1}\n$$\n`
  );
  {
    const mathParts = s.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);
    for (let i = 0; i < mathParts.length; i += 2) {
      if (!mathParts[i]) continue;
      mathParts[i] = mathParts[i].replace(
        /((?:\\left[\[\(\{\.]\s*)?\\begin\{(cases|bmatrix|pmatrix|aligned|matrix|array)\}[\s\S]*?\\end\{(?:cases|bmatrix|pmatrix|aligned|matrix|array)\}(?:\s*\\right[\]\)\.])?)/g,
        (_m, g1) => `\n$$\n${g1}\n$$\n`
      );
    }
    s = mathParts.join("");
  }

  // Step 10: Balance single $ per line UNCONDITIONALLY outside $$...$$ blocks!
  s = balanceSingleDollarsPerLine(s);

  // Step 11: Auto-wrap bare LaTeX commands outside $...$ and $$...$$
  {
    const parts = s.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);
    for (let i = 0; i < parts.length; i += 2) {
      parts[i] = wrapBareCommandsInSegment(parts[i]);
    }
    s = parts.join("");
  }

  // Merge any `$...$$...$` where two inline math blocks touch directly (in a loop for 3+ chained blocks!)
  while (/(\$[^$\n]+)\$\$([^$\n]+\$)/.test(s)) {
    s = s.replace(/(\$[^$\n]+)\$\$([^$\n]+\$)/g, (_m, left, right) => `${left} ${right}`);
  }

  // Step 12: Heal every individual $...$ and $$...$$ block so KaTeX compiles with 0 errors
  s = s.replace(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g, (blk) => {
    const isDisplay = blk.startsWith("$$") && blk.endsWith("$$");
    const rawInner = isDisplay ? blk.slice(2, -2) : blk.slice(1, -1);
    const healed = healSingleMathBlock(rawInner, isDisplay);
    if (!healed.trim()) return "";
    return isDisplay ? `$$${healed}$$` : `$${healed}$`;
  });

  // Final pass of per-line $ balancing in case an empty block was stripped
  s = balanceSingleDollarsPerLine(s);

  // Step 13: Restore Markdown image links
  s = s.replace(/___MD_IMG_PLACEHOLDER_(\d+)___/g, (_m, id) => imgPlaceholders[Number(id)]);

  return s;
}

function runRemediation() {
  patchStudioPageTsx();

  const examFiles = fs
    .readdirSync(EXAMS_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  let modifiedExams = 0;
  let dedupedImagesCount = 0;
  let remediatedFieldsCount = 0;

  const PRESERVE_EMBEDDED_IDS = new Set(["dinh-luong-07-q42", "dinh-luong-07-q45"]);

  for (const file of examFiles) {
    const fullPath = path.join(EXAMS_DIR, file);
    const rawJson = fs.readFileSync(fullPath, "utf8");
    const data = JSON.parse(rawJson);
    const questions = data.questions || (data.sections ? data.sections.flatMap((s) => s.questions || []) : []);
    let fileChanged = false;

    // Check section contexts if present
    if (data.sections) {
      for (const s of data.sections) {
        if (s.passage && typeof s.passage === "string") {
          const fixedPassage = remediateMathString(s.passage);
          if (fixedPassage !== s.passage) {
            s.passage = fixedPassage;
            fileChanged = true;
          }
        }
      }
    }

    for (const q of questions) {
      // 1. Deduplicate image declaration when q.imageUrl AND markdown image ![...](...) both exist in q.text or q.content
      const targetStem = q.text || q.content;
      if (q.imageUrl && targetStem && /!\[.*?\]\((.*?)\)/.test(targetStem) && !PRESERVE_EMBEDDED_IDS.has(q.id)) {
        const newStem = targetStem
          .replace(/!\[[^\]]*\]\(([^)]+)\)/g, "")
          .replace(/\n{3,}/g, "\n\n")
          .trim();

        if (newStem !== targetStem) {
          dedupedImagesCount++;
          if (q.text) q.text = newStem;
          if (q.content) q.content = newStem;
          fileChanged = true;
        }
      }

      // 2. Remediate q.text and q.content
      if (q.text) {
        const fixedText = remediateMathString(q.text);
        if (fixedText !== q.text) {
          q.text = fixedText;
          remediatedFieldsCount++;
          fileChanged = true;
        }
      }
      if (q.content) {
        const fixedContent = remediateMathString(q.content);
        if (fixedContent !== q.content) {
          q.content = fixedContent;
          remediatedFieldsCount++;
          fileChanged = true;
        }
      }

      // 3. Remediate q.explanation
      if (q.explanation) {
        const fixedExpl = remediateMathString(q.explanation);
        if (fixedExpl !== q.explanation) {
          q.explanation = fixedExpl;
          remediatedFieldsCount++;
          fileChanged = true;
        }
      }

      // 4. Remediate options
      if (Array.isArray(q.options)) {
        for (let i = 0; i < q.options.length; i++) {
          const opt = q.options[i];
          if (typeof opt === "string") {
            const fixedOpt = remediateMathString(opt);
            if (fixedOpt !== opt) {
              q.options[i] = fixedOpt;
              remediatedFieldsCount++;
              fileChanged = true;
            }
          } else if (opt && typeof opt.text === "string" && opt.text) {
            const fixedOpt = remediateMathString(opt.text);
            if (fixedOpt !== opt.text) {
              opt.text = fixedOpt;
              remediatedFieldsCount++;
              fileChanged = true;
            }
          }
        }
      }
    }

    if (fileChanged) {
      fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + "\n", "utf8");
      modifiedExams++;
    }
  }

  // Remediate Studio Math Questions (studio_questions.json)
  let studioModifiedCount = 0;
  if (fs.existsSync(STUDIO_PATH)) {
    const studioData = JSON.parse(fs.readFileSync(STUDIO_PATH, "utf8"));
    let studioChanged = false;

    for (const sq of studioData) {
      const isMath = sq.subject === "Tu_Duy_Dinh_Luong" || (sq.id && String(sq.id).startsWith("BEMPK"));
      if (!isMath) continue;

      let itemChanged = false;
      if (sq.question) {
        const fq = remediateMathString(sq.question);
        if (fq !== sq.question) {
          sq.question = fq;
          itemChanged = true;
        }
      }
      if (sq.solution) {
        const fsSol = remediateMathString(sq.solution);
        if (fsSol !== sq.solution) {
          sq.solution = fsSol;
          itemChanged = true;
        }
      }

      const isStringOpts = typeof sq.options === "string";
      let opts = [];
      try {
        opts = isStringOpts ? JSON.parse(sq.options) : sq.options || [];
      } catch {}

      if (Array.isArray(opts) && opts.length > 0) {
        let optsChanged = false;
        const newOpts = opts.map((o) => {
          if (typeof o === "string") {
            const fo = remediateMathString(o);
            if (fo !== o) optsChanged = true;
            return fo;
          } else if (o && typeof o.text === "string") {
            const fo = remediateMathString(o.text);
            if (fo !== o.text) {
              optsChanged = true;
              return { ...o, text: fo };
            }
          }
          return o;
        });

        if (optsChanged) {
          sq.options = isStringOpts ? JSON.stringify(newOpts) : newOpts;
          itemChanged = true;
        }
      }

      if (itemChanged) {
        studioModifiedCount++;
        studioChanged = true;
      }
    }

    if (studioChanged) {
      fs.writeFileSync(STUDIO_PATH, JSON.stringify(studioData, null, 2) + "\n", "utf8");
    }
  }

  console.log(
    JSON.stringify(
      {
        modifiedExams,
        dedupedImagesCount,
        remediatedFieldsCount,
        studioModifiedCount,
      },
      null,
      2
    )
  );
}

runRemediation();
