"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var latexHelper_exports = {};
__export(latexHelper_exports, {
  alignBeginEndEnvironments: () => alignBeginEndEnvironments,
  autoConvertRawMathToLatex: () => autoConvertRawMathToLatex,
  autoEncloseNakedLatex: () => autoEncloseNakedLatex,
  autoWrapBareLatex: () => autoWrapBareLatex,
  balanceBracesStrict: () => balanceBracesStrict,
  cleanMalformedFractions: () => cleanMalformedFractions,
  cleanMathAndProseSpacing: () => cleanMathAndProseSpacing,
  compileMathInText: () => import_mathCompiler.compileMathInText,
  compileRawMathToLatex: () => import_mathCompiler.compileRawMathToLatex,
  convertTabularToMarkdown: () => convertTabularToMarkdown,
  decodeHtmlEntities: () => decodeHtmlEntities,
  detectBareLatex: () => detectBareLatex,
  enhanceKatexHtml: () => enhanceKatexHtml,
  healSingleMathBlock: () => healSingleMathBlock,
  healUnclosedDelimiters: () => healUnclosedDelimiters,
  isImageEmbeddedInText: () => isImageEmbeddedInText,
  matchNestedBraces: () => matchNestedBraces,
  normalizeFractions: () => normalizeFractions,
  normalizeMarkdownQuotes: () => normalizeMarkdownQuotes,
  preprocessLatex: () => preprocessLatex
});
module.exports = __toCommonJS(latexHelper_exports);
var import_mathCompiler = require("./mathCompiler");
function healUnclosedDelimiters(content) {
  if (!content || typeof content !== "string") return content;
  const lines = content.split("\n");
  const healedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return line;
    const matches = line.match(/(?<!\\)\$/g);
    const count = matches ? matches.length : 0;
    if (count % 2 === 0) return line;
    if (/(?:\s|^)\$\s*$/.test(line)) {
      return line.replace(/(?:\s|^)\$\s*$/, "");
    }
    if (trimmed.startsWith("$") && count === 1) {
      if (trimmed.endsWith(".")) {
        return line.replace(/\.\s*$/, ".$");
      }
      return line + "$";
    }
    if (trimmed.endsWith("$") && count === 1) {
      if (/^(?:\\|[=<>+\-*/])/.test(trimmed)) {
        return "$" + line;
      }
    }
    const lastDollarIdx = line.lastIndexOf("$");
    if (lastDollarIdx !== -1) {
      const after = line.slice(lastDollarIdx + 1);
      if (/\\[a-zA-Z]+|[=<>^_{}]|[0-9]/.test(after)) {
        const matchPunct = after.match(/^([\s\S]*?)([.,;!?]?\s*)$/);
        if (matchPunct) {
          return line.slice(0, lastDollarIdx + 1) + matchPunct[1] + "$" + matchPunct[2];
        }
        return line + "$";
      }
    }
    return line;
  });
  let result = healedLines.join("\n");
  const totalMatches = result.match(/(?<!\\)\$/g);
  if (totalMatches && totalMatches.length % 2 !== 0) {
    if (/(?:\s|^)\$\s*$/.test(result)) {
      result = result.replace(/(?:\s|^)\$\s*$/, "");
    } else {
      const lastDollarIdx = result.lastIndexOf("$");
      if (lastDollarIdx !== -1) {
        const after = result.slice(lastDollarIdx + 1);
        if (/\\[a-zA-Z]+|[=<>^_{}]|[0-9]/.test(after)) {
          const matchPunct = after.match(/^([\s\S]*?)([.,;!?]?\s*)$/);
          if (matchPunct) {
            result = result.slice(0, lastDollarIdx + 1) + matchPunct[1] + "$" + matchPunct[2];
          } else {
            result = result + "$";
          }
        }
      }
    }
  }
  return result;
}
function isImageEmbeddedInText(text, imageUrl) {
  if (!text) return false;
  if (/!\[.*?\]\([^)]+\)/.test(text)) {
    return true;
  }
  if (!imageUrl) return false;
  const cleanUrl = imageUrl.replace(/^\/+/, "").trim().toLowerCase();
  const filename = cleanUrl.split("/").pop()?.split("?")[0];
  const cleanText = text.toLowerCase();
  if (cleanText.includes(cleanUrl)) return true;
  if (filename && cleanText.includes(filename)) return true;
  return false;
}
function autoWrapBareLatex(str) {
  if (!str || typeof str !== "string") return str;
  str = healUnclosedDelimiters(str);
  const parts = str.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);
  for (let i = 0; i < parts.length; i += 2) {
    let segment = parts[i];
    if (!segment) continue;
    const leftRightBlocks = [];
    segment = segment.replace(
      /((?:\\(?:vec|overrightarrow|overline|hat|tilde)\{[^{}]+\}|\\(?:cos|sin|tan|cot|log|ln)|[A-Za-z0-9_]+)?\\left\s*(?:[\(\[\{|.]|\\\{)[\s\S]*?\\right\s*(?:[\)\]\}|.]|\\\}))/g,
      (match) => {
        const idx = leftRightBlocks.length;
        leftRightBlocks.push(`$${match}$`);
        return `\uE010${idx}\uE011`;
      }
    );
    segment = segment.replace(
      /([-+]?\\([a-zA-Z]+)(?:\{(?:[^{}]*|\{(?:[^{}]*|\{[^{}]*\})*\})*\}|\[[^\]]*\])*(?:_\{(?:[^{}]*|\{[^{}]*\})*\}|_\w+)?(?:\^\{(?:[^{}]*|\{[^{}]*\})*\}|\^\w+)?)/g,
      (match, expr, cmd) => {
        if ([
          "begin",
          "end",
          "left",
          "right",
          "newline",
          "indent",
          "vspace",
          "hspace",
          "Images",
          "href",
          "text"
        ].includes(cmd)) {
          return match;
        }
        return `$${expr}$`;
      }
    );
    segment = segment.replace(/\uE010(\d+)\uE011/g, (_m, idx) => leftRightBlocks[Number(idx)]);
    parts[i] = segment;
  }
  return parts.join("");
}
function decodeHtmlEntities(content) {
  if (!content || typeof content !== "string") return content;
  return content.replace(/&(?:le|leq);/g, "\\le ").replace(/&(?:ge|geq);/g, "\\ge ").replace(/&ne;/g, "\\ne ").replace(/&(?:pm|plusmn);/g, "\\pm ").replace(/&times;/g, "\\times ").replace(/&divide;/g, "\\div ").replace(/&infin;/g, "\\infty ").replace(/&radic;/g, "\\sqrt ").replace(/&prop;/g, "\\propto ").replace(/&sim;/g, "\\sim ").replace(/&cong;/g, "\\cong ").replace(/&equiv;/g, "\\equiv ").replace(/&approx;/g, "\\approx ").replace(/&alpha;/g, "\\alpha ").replace(/&beta;/g, "\\beta ").replace(/&gamma;/g, "\\gamma ").replace(/&delta;/g, "\\delta ").replace(/&theta;/g, "\\theta ").replace(/&lambda;/g, "\\lambda ").replace(/&mu;/g, "\\mu ").replace(/&pi;/g, "\\pi ").replace(/&sigma;/g, "\\sigma ").replace(/&omega;/g, "\\omega ").replace(/&Delta;/g, "\\Delta ").replace(/&Omega;/g, "\\Omega ").replace(/&Sigma;/g, "\\Sigma ").replace(/&lt;=/g, "\\le ").replace(/&gt;=/g, "\\ge ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&Backslash;/g, "\\").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&(?:quot|ldquo|rdquo);/g, '"').replace(/&(?:apos|#39|#x27|lsquo|rsquo);/g, "'");
}
function enhanceKatexHtml(html) {
  if (!html || typeof html !== "string") return html;
  return html.replace(/<span class="mord">−<\/span>/g, '<span class="mord math-minus">\u2212</span>');
}
function autoConvertRawMathToLatex(content) {
  if (!content || typeof content !== "string") return content;
  content = healUnclosedDelimiters(content);
  const precompiled = (0, import_mathCompiler.compileMathInText)(content);
  const htmlTagPlaceholders = [];
  const protectedContent = precompiled.replace(/<\/?[a-zA-Z][^>]*>/g, (tag) => {
    const idx = htmlTagPlaceholders.length;
    htmlTagPlaceholders.push(tag);
    return `\uE004${idx}\uE005`;
  });
  const parts = protectedContent.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);
  for (let i = 0; i < parts.length; i += 2) {
    let segment = parts[i];
    if (!segment) continue;
    segment = segment.replace(
      /([-+]?\\([a-zA-Z]+)(?:\{(?:[^{}]*|\{(?:[^{}]*|\{[^{}]*\})*\})*\}|\[[^\]]*\])*(?:_\{(?:[^{}]*|\{[^{}]*\})*\}|_\w+)?(?:\^\{(?:[^{}]*|\{[^{}]*\})*\}|\^\w+)?)/g,
      (match, expr, cmd) => {
        if (["begin", "end", "newline", "indent", "vspace", "hspace", "Images", "href"].includes(
          cmd
        )) {
          return match;
        }
        return `\uE000${expr}\uE001`;
      }
    );
    segment = segment.replace(
      /(?<![a-zA-Z0-9$])\|([fghuvw]\'*)\s*\(([^)]+)\)\|(?![\$])/g,
      (_m, fn, inner) => `\uE000|${fn}(${inner})|\uE001`
    );
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001\\|])([fghuvw]\'*)\s*\(([^)\n]+)\)\s*(=|!=|<>|<=|>=|<|>)\s*([a-zA-Z0-9_\{\}\^\+\-\*\/\s\|]+?)(?=[,;\.\s\?]|$)/g,
      (_m, fn, arg, op, res) => {
        let latexOp = op;
        if (op === ">=") latexOp = "\\ge";
        else if (op === "<=") latexOp = "\\le";
        else if (op === "!=" || op === "<>") latexOp = "\\ne";
        return `\uE000${fn}(${arg}) ${latexOp} ${res.trim()}\uE001`;
      }
    );
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001\\|])([fghuvw]\'*)\s*\(([^\)\n]+)\)(?![a-zA-Z0-9$\uE000\uE001\\|])/g,
      (match, fn, inner) => {
        if (/[à-ỹÀ-Ỹ]/.test(inner)) return match;
        return `\uE000${fn}(${inner})\uE001`;
      }
    );
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000-\uE00F\\|<>/])([xyzutkmn]\'*)\s*(=|!=|<>|<=|>=|<|>)\s*(-?\d+(?:[.,]\d+)?(?:\/\d+)?|[a-zA-Z](?:_[a-zA-Z0-9]+)?|\\pi|\\infty|e\b)(?![a-zA-Z0-9$\uE000-\uE00F\\|<>/])/g,
      (_m, v, op, val) => {
        let latexOp = op;
        if (op === ">=") latexOp = "\\ge";
        else if (op === "<=") latexOp = "\\le";
        else if (op === "!=" || op === "<>") latexOp = "\\ne";
        return `\uE000${v} ${latexOp} ${val}\uE001`;
      }
    );
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001])([A-Z])\s*=\s*([A-Z])\s*([\+\-\*\/])\s*([A-Z])(?![a-zA-Z0-9$\uE000\uE001])/g,
      (_m, a, b, op, c) => `\uE000${a} = ${b} ${op} ${c}\uE001`
    );
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001])([utxy])_([a-zA-Z0-9]+)(?![a-zA-Z0-9$\uE000\uE001])/g,
      (_m, v, sub) => {
        if (sub === "min") return `\uE000${v}_{\\min}\uE001`;
        if (sub === "max") return `\uE000${v}_{\\max}\uE001`;
        return `\uE000${v}_{${sub}}\uE001`;
      }
    );
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001])(\d+)\^(\{?[\+\-]?[a-zA-Z0-9]+\}?)(?![a-zA-Z0-9$\uE000\uE001])/g,
      (_m, b, p) => {
        const cleanP = p.startsWith("{") && p.endsWith("}") ? p.slice(1, -1) : p;
        return `\uE000${b}^{${cleanP}}\uE001`;
      }
    );
    segment = segment.replace(/\uE000/g, "$").replace(/\uE001/g, "$");
    parts[i] = segment;
  }
  return parts.join("").replace(/\uE004(\d+)\uE005/g, (_m, idx) => htmlTagPlaceholders[Number(idx)]);
}
function normalizeFractions(text) {
  let result = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "^" || text[i] === "_") {
      result += text[i];
      i++;
      while (i < text.length && /\s/.test(text[i])) {
        result += text[i];
        i++;
      }
      if (i < text.length && text[i] === "{") {
        result += text[i];
        i++;
        let depth = 1;
        while (i < text.length && depth > 0) {
          if (text[i] === "{") {
            depth++;
            result += text[i];
            i++;
          } else if (text[i] === "}") {
            depth--;
            result += text[i];
            i++;
          } else if (text.slice(i).startsWith("\\dfrac")) {
            result += "\\frac";
            i += 6;
          } else {
            result += text[i];
            i++;
          }
        }
      }
      continue;
    }
    if (text.slice(i).startsWith("\\frac") && (i === 0 || !/[a-zA-Z0-9]/.test(text[i - 1]))) {
      const nextChar = text[i + 5];
      if (nextChar === "{" || /\s/.test(nextChar) || nextChar === void 0) {
        result += "\\dfrac";
        i += 5;
        continue;
      }
    }
    result += text[i];
    i++;
  }
  return result;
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
        text: `\\${type}{aligned}`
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
            text: `\\end{${top.env}}`
          });
        }
      } else {
        replacements.push({
          start: m.index,
          end: m.index + m[0].length,
          text: ""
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
function healSingleMathBlock(inner, isDisplay = false) {
  let s = inner.trim();
  if (!s) return s;
  s = s.normalize("NFC");
  s = s.replace(/\\+\$/g, "");
  s = s.replace(/(?<!\\)\$/g, "");
  s = s.replace(/(?<!\\)%/g, "\\%");
  s = s.replace(/\\\\begin\{/g, "\\\\ \\begin{");
  s = s.replace(/\\\\\\n(?![a-zA-Z])/g, "\\\\\n");
  s = s.replace(
    /\\n(?!(?:eq|e\b|u\b|abla|otin|ot\b|atural|eg\b|i\b|oindent|ewline|ewpage|mid|parallel|vdash|vDash|cong|sim|prec|succ|subset|supset|leq|geq|less|gtr|leftarrow|rightarrow|leftrightarrow|Leftarrow|Rightarrow|Leftrightarrow))/g,
    "\n"
  );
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
  s = s.replace(/\\dấu/g, "\\text{d\u1EA5u}");
  s = s.replace(/\\\\left(?![a-zA-Z])/g, "\\\\ \\left");
  s = s.replace(/\\\\right(?![a-zA-Z])/g, "\\right");
  s = s.replace(/\\begin\{\}\s*(?=\\begin\{)/g, "");
  s = s.replace(/\\begin\{\}/g, "\\begin{cases}");
  s = s.replace(/\\end\{\}/g, "\\end{cases}");
  s = s.replace(/^_(?:\\[,;!:>\s]+|\s*)+(?=\\begin\{|$)/g, "");
  s = s.replace(/\\,\\!\s*(?=\\begin\{)/g, "");
  s = s.replace(/\\left\s*(?=\\begin\{)/g, "\\left\\{");
  s = s.replace(/\\right\s*(?=\\(?:Rightarrow|Leftarrow|Leftrightarrow|iff|to|rightarrow)\b)/g, "\\right. ");
  s = s.replace(/\\left\(\\begin\{cases\}/g, "\\left.\\begin{cases}");
  s = s.replace(/d\\left\(A,\s*BD'\\\)/g, "d\\left(A, BD'\\right)");
  s = s.replace(/\\(?=-|\b[a-zA-Z]\s*=)/g, "\\\\ ");
  s = s.replace(/\\text\{\s*([A-Za-z0-9]+(?:\s+[A-Za-z0-9]+)?)(?=\s*(?:\.|\\\\|\\(?:\n|$)|$))/g, "\\text{$1}");
  s = s.replace(/(?<!\\)\\\s*\n/g, "\\\\\n");
  s = s.replace(/(?<!\\\\)\s*\\hline/g, " \\\\ \\hline");
  s = s.replace(/(?<!\\)\\\s*$/g, "");
  s = s.replace(/[_^]\s*\{\s*(?=\\end\{)/g, "{");
  s = s.replace(/[_^]\s*(?=\\end\{|$)/g, "");
  s = alignBeginEndEnvironments(s);
  s = s.replace(/\\left\s*$/g, "");
  s = s.replace(/\\right\s*$/g, "\\right.");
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
  s = s.replace(
    /(\\begin\{[a-zA-Z*]+\}(?:\{[^}]*\})?)([\s\S]*?)(\\end\{[a-zA-Z*]+\})/g,
    (_m, open, body, close) => `${open}${balanceBracesStrict(body)}${close}`
  );
  s = balanceBracesStrict(s);
  s = cleanMalformedFractions(s);
  s = s.replace(/\\sqrt\{\s*\}/g, "");
  if (/^[_^\\\s]*$/.test(s)) return "";
  return s;
}
function cleanMathAndProseSpacing(content) {
  if (!content || typeof content !== "string") return content;
  const parts = content.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      const seg = parts[i];
      if (seg.startsWith("$$") && seg.endsWith("$$")) {
        const inner = seg.slice(2, -2).trim();
        parts[i] = "\n$$\n" + healSingleMathBlock(inner, true) + "\n$$\n";
      } else if (seg.startsWith("$") && seg.endsWith("$")) {
        const inner = seg.slice(1, -1).trim();
        parts[i] = "$" + healSingleMathBlock(inner, false) + "$";
      }
    } else {
      let text = parts[i];
      if (!text) continue;
      if (i > 0 && !/^\s/.test(text)) {
        if (/^[a-zA-Z0-9\u00C0-\u1EF9]/.test(text) || /^\([a-zA-Z0-9\u00C0-\u1EF9]/.test(text)) {
          text = " " + text;
        }
      }
      if (i < parts.length - 1 && !/\s$/.test(text)) {
        if (/[a-zA-Z0-9\u00C0-\u1EF9)]$/.test(text)) {
          text = text + " ";
        }
      }
      parts[i] = text;
    }
  }
  return parts.join("");
}
function normalizeMarkdownQuotes(content) {
  if (!content || typeof content !== "string") return content;
  const parts = content.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);
  for (let i = 0; i < parts.length; i += 2) {
    let seg = parts[i];
    if (!seg) continue;
    seg = seg.replace(
      /\*\*\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*\*\*/g,
      "<strong><em>$1</em></strong>"
    );
    seg = seg.replace(
      /\*\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*\*/g,
      "<strong>$1</strong>"
    );
    seg = seg.replace(
      /(?<!\*)\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*(?!\*)/g,
      "<em>$1</em>"
    );
    parts[i] = seg;
  }
  return parts.join("");
}
function convertTabularToMarkdown(content) {
  if (!content || !content.includes("\\begin{tabular}")) return content;
  return content.replace(
    /\\begin\{tabular\}\{[^}]*\}\s*([\s\S]*?)\\end\{tabular\}/g,
    (match, inner) => {
      const rows = inner.split(/\\\\/).map((r) => r.replace(/\\hline/g, "").trim()).filter((r) => r.length > 0);
      if (rows.length === 0) return match;
      const parsedRows = rows.map(
        (r) => r.split("&").map((c) => {
          let cell = c.trim();
          cell = cell.replace(/\\textbf\{([^}]+)\}/g, "**$1**");
          return cell;
        })
      );
      const colCount = Math.max(...parsedRows.map((r) => r.length));
      if (colCount === 0) return match;
      let md = "\n\n";
      const header = parsedRows[0];
      while (header.length < colCount) header.push("");
      md += "| " + header.join(" | ") + " |\n";
      md += "| " + Array(colCount).fill(":---:").join(" | ") + " |\n";
      for (let i = 1; i < parsedRows.length; i++) {
        const row = parsedRows[i];
        while (row.length < colCount) row.push("");
        md += "| " + row.join(" | ") + " |\n";
      }
      md += "\n";
      return md;
    }
  );
}
function preprocessLatex(content) {
  if (!content) return "";
  if (!content) return "";
  let text = healUnclosedDelimiters(content);
  text = text.replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, "<$1$2>");
  text = text.replace(/<\s*br\s*\/?\s*>/gi, "<br/>");
  text = text.replace(/\r(?=ight\b)/g, "\\r");
  text = text.replace(/\r(?=rightarrow\b)/g, "\\r");
  text = text.replace(/\r(?=ightleftharpoons\b)/g, "\\r");
  text = text.replace(/\f(?=rac\{)/g, "\\f");
  text = text.replace(/\\nightarrow\b/g, "\\rightarrow");
  text = text.replace(/\\nightleftharpoons\b/g, "\\rightleftharpoons");
  text = text.replace(/\\night([\)\|\.|\]\}])/g, "\\right$1");
  text = text.replace(/\\night\b/g, "\\right");
  text = text.replace(/\\neft\b/g, "\\left");
  text = text.replace(/[\x0c]rac\{/g, "\\frac{");
  text = text.replace(/(?<![a-zA-Z\\])rac\{/g, "\\frac{");
  text = text.replace(/\\left\\\\\{/g, "\\left\\{");
  text = text.replace(/\\right\\\\\}/g, "\\right\\}");
  text = alignBeginEndEnvironments(text);
  text = text.replace(/(\\left\[[\s\S]*?\\end\{matrix\})(?!\s*\\right)/g, "$1\\right.");
  text = text.replace(/\\lim_\{([^}$\n]*)\$\s*\n\s*\$\s*(\\to[^}$\n]*)\}/g, "\\lim_{$1 $2}");
  text = text.replace(/\\left\\\{([^{}$]*?)(?<!\\right)\\\}/g, "\\left\\{$1\\right\\}");
  text = text.replace(/\\Leftrightarrow\s*\\left\$/g, "\\Leftrightarrow$");
  text = text.replace(/\\left\$(?=\s*(?:[.,;]|$))/g, "$");
  text = text.replace(/d\\left\(A,\s*BD'\\\)/g, "d\\left(A, BD'\\right)");
  text = text.replace(/g\\left\(\\log_6\s*\\left\(\\dfrac\{3\}\{\\ln 6\}\\right\)(?!\\right)/g, "g\\left(\\log_6 \\left(\\dfrac{3}{\\ln 6}\\right)\\right)");
  text = text.replace(/(?<![\\a-zA-Z])ightarrow\$/g, "\\rightarrow$");
  text = text.replace(/\\dfrac\{r\}\{R\}\$\s*\$\le\$\s*\$\dfrac\{1\}\{2\}/g, "\\dfrac{r}{R} \\le \\dfrac{1}{2}");
  text = decodeHtmlEntities(text);
  text = normalizeMarkdownQuotes(text);
  text = text.replace(/^(\s*\d+(?:[.,]\d+)?)\.\s*$/gm, "$1");
  text = text.replace(
    /\\n(?!(?:eq|e\b|u\b|abla|otin|ot\b|atural|eg\b|i\b|oindent|ewline|ewpage|mid|parallel|vdash|vDash|cong|sim|prec|succ|subset|supset|leq|geq|less|gtr|leftarrow|rightarrow|leftrightarrow|Leftarrow|Rightarrow|Leftrightarrow))/g,
    "\n"
  );
  text = text.replace(/\\begin\{\s*\}/g, "\\begin{cases}").replace(/\\end\{\s*\}/g, "\\end{cases}");
  text = text.replace(/[\x0c]rac\{/g, "\\frac{");
  text = text.replace(/(?<![a-zA-Z\\])rac\{/g, "\\frac{");
  text = text.replace(/\\nightarrow\b/g, "\\rightarrow");
  text = text.replace(/\\nightleftharpoons\b/g, "\\rightleftharpoons");
  text = text.replace(/\\night\b/g, "\\right");
  text = text.replace(/\\neft\b/g, "\\left");
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner) => `
$$
${inner.trim()}
$$
`);
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner) => `$${inner.trim()}$`);
  text = cleanMathAndProseSpacing(text);
  text = text.replace(
    /\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g,
    (_m, colSpec, body) => {
      const cleanCols = colSpec.replace(/[lr]/g, "c");
      let cleanBody = body.replace(/\$/g, "").trim();
      cleanBody = cleanBody.replace(/\\textbf\{/g, "\\text{");
      cleanBody = cleanBody.replace(/\\\\(?:\s*\\hline|\\hline)(?!\s*$)/g, "\\\\[4pt] \\hline \\rule{0pt}{14pt}");
      cleanBody = cleanBody.replace(/\\\\(?:\s*\\hline|\\hline)\s*$/g, "\\\\[4pt] \\hline");
      return `
$$
\\begin{array}{${cleanCols}}
${cleanBody}
\\end{array}
$$
`;
    }
  );
  text = text.replace(
    /\\\\(?:\s*\\hline|\\hline)(?!\s*\\end\{(?:array|tabular)\})\s*/g,
    "\\\\[4pt] \\hline \\rule{0pt}{14pt} "
  );
  text = text.replace(
    /\\\\(?:\s*\\hline|\\hline)\s*(?=\\end\{(?:array|tabular)\})/g,
    "\\\\[4pt] \\hline "
  );
  text = text.replace(/\\rule\{0pt\}\{14pt\}\s*(?=\\end\{(?:array|tabular)\})/g, "");
  text = text.replace(/\r\n/g, "\n");
  {
    const textParts = text.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);
    for (let i = 0; i < textParts.length; i += 2) {
      if (!textParts[i]) continue;
      textParts[i] = textParts[i].replace(
        /([.:;])\s+(?=(?:Theo (?:giả thiết|đề bài|bài ra)|Từ (?:giả thiết|đề bài|đó)|Gọi\s+[\$a-zA-Z0-9]|Ta có\b|Do đó\b|Suy ra\b|Khi đó\b|Mặt khác\b|Bài toán trở thành\b|Ta đi tìm\b|Vẽ (?:miền nghiệm|các đường thẳng|đồ thị)|Miền nghiệm là\b|Tập phương án\b|Xét tại các đỉnh\b|Thay (?:lần lượt|tọa độ)\b|Vậy\b|Kết luận\b|Bước \d+:|Lời giải chi tiết:))/g,
        "$1\n\n"
      );
    }
    text = textParts.join("");
  }
  {
    const mathSplit = text.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);
    for (let i = 0; i < mathSplit.length; i++) {
      if (i % 2 === 1) {
        mathSplit[i] = mathSplit[i].replace(
          /(\\begin\{(?:cases|bmatrix|aligned|matrix)\})([\s\S]*?)(\\end\{(?:cases|bmatrix|aligned|matrix)\})/g,
          (_m, openTag, innerBody, closeTag) => `${openTag}${innerBody.replace(/\$/g, "")}${closeTag}`
        );
      } else if (mathSplit[i]) {
        mathSplit[i] = mathSplit[i].replace(
          /((?:[a-zA-Z0-9_]+\s*=\s*)?\\begin\{(?:cases|bmatrix|aligned|matrix)\}[\s\S]*?\\end\{(?:cases|bmatrix|aligned|matrix)\}(?:\s*(?:\\Leftrightarrow|\\Rightarrow|\\Leftarrow|\\iff|<=>|=>)\s*\\begin\{(?:cases|bmatrix|aligned|matrix)\}[\s\S]*?\\end\{(?:cases|bmatrix|aligned|matrix)\})*(?:\s*\(\*\))?)/g,
          (match) => {
            const cleaned = match.replace(/\$/g, "").trim();
            return `
$$
${cleaned}
$$
`;
          }
        );
      }
    }
    text = mathSplit.join("");
  }
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (match, inner) => {
    const trimmed2 = inner.trim();
    if (trimmed2.includes("&") && !trimmed2.includes("\\begin{aligned}") && !trimmed2.includes("\\begin{cases}") && !trimmed2.includes("\\begin{matrix}") && !trimmed2.includes("\\begin{bmatrix}") && !trimmed2.includes("\\begin{array}")) {
      return `
$$
\\begin{aligned}
${trimmed2}
\\end{aligned}
$$
`;
    }
    return match;
  });
  text = autoWrapBareLatex(text);
  text = text.replace(/\$\$\s*\$\$/g, () => "\n\n");
  text = text.replace(
    /\b([cC])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g,
    (_m, _c, n, k) => {
      const cleanN = n.startsWith("{") && n.endsWith("}") ? n.slice(1, -1) : n;
      const cleanK = k.startsWith("{") && k.endsWith("}") ? k.slice(1, -1) : k;
      return `\\mathrm{C}_{${cleanN}}^{${cleanK}}`;
    }
  );
  text = text.replace(
    /\b([aA])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g,
    (_m, _a, n, k) => {
      const cleanN = n.startsWith("{") && n.endsWith("}") ? n.slice(1, -1) : n;
      const cleanK = k.startsWith("{") && k.endsWith("}") ? k.slice(1, -1) : k;
      return `\\mathrm{A}_{${cleanN}}^{${cleanK}}`;
    }
  );
  const chemElemPattern = "(?:U|He|Pu|Th|Ra|Po|Pb|Na|H|C|N|O|Fe|Cu|Al|Co|Kr|Xe|Rn|I|Cs|Sr|Y|Tc|Au|Ag|Li|Be|B|F|Ne|Mg|Si|P|S|Cl|Ar|K|Ca|Sc|Ti|V|Cr|Mn|Ni|Zn|Ga|Ge|As|Se|Br|Rb|Zr|Nb|Mo|Ru|Rh|Pd|Cd|In|Sn|Sb|Te|Ba|La|Ce|Pr|Nd|Pm|Sm|Eu|Gd|Tb|Dy|Ho|Er|Tm|Yb|Lu|Hf|Ta|W|Re|Os|Ir|Pt|Hg|Tl|Bi|At|Fr|Ac|Pa|Np|Am|Cm|Bk|Cf|Es|Fm|Md|No|Lr|Rf|Db|Sg|Bh|Hs|Mt|Ds|Rg|Cn|Nh|Fl|Mc|Lv|Ts|Og|\\\\text\\{[A-Z][a-z]?\\}|\\\\mathrm\\{[A-Z][a-z]?\\})";
  const isoRegex1 = new RegExp(
    `(?:\\{\\})?\\^\\{?(\\d+)\\}?_\\{?(\\d+)\\}?(${chemElemPattern})\\b`,
    "g"
  );
  const isoRegex2 = new RegExp(
    `(?:\\{\\})?_\\{?(\\d+)}?\\^\\{?(\\d+)}?(${chemElemPattern})\\b`,
    "g"
  );
  text = text.replace(isoRegex1, (_m, a, z, elem) => {
    const cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{") ? elem : `\\mathrm{${elem}}`;
    return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
  });
  text = text.replace(isoRegex2, (_m, z, a, elem) => {
    const cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{") ? elem : `\\mathrm{${elem}}`;
    return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
  });
  text = text.replace(/\\(log|ln|sin|cos|tan|cot|lim|max|min)\s+_/g, "\\$1_");
  text = text.replace(/\\sqrt\s+\[/g, "\\sqrt[");
  text = text.replace(/\\frac\s+\{/g, "\\frac{");
  text = normalizeFractions(text);
  text = text.replace(/√\s*(\d+|\{[^}]+\})/g, "\\sqrt{$1}");
  text = text.replace(/√/g, "\\sqrt");
  text = text.replace(/(\s+|\(|\$)\/=(\s+|\)|\$)/g, "$1\\neq $2");
  text = text.replace(/(\s+|\(|\$)!=(\s+|\)|\$)/g, "$1\\neq $2");
  text = cleanMathAndProseSpacing(text);
  const trimmed = text.trim();
  if (!trimmed.includes("$") && !/[à-ỹÀ-Ỹ]/.test(trimmed) && /(\\dfrac|\\frac|\\sqrt|\\int|\\sum|\\prod|\\log|\\ln|\\sin|\\cos|\\tan|\\cot|\\lim|\\alpha|\\beta|\\gamma|\\delta|\\theta|\\pi|\\lambda|\\mu|\\omega|\\Delta|\\Omega|\\infty|\\partial|\\le|\\ge|\\ne|\\approx|\\pm|\\mp|\\times|\\cdot|\\in|\\notin|\\subset|\\cup|\\cap|\\vec|\\rightarrow|\\leftarrow|\\Rightarrow|\\Leftarrow|\\Leftrightarrow|\^|\_\{)/.test(
    trimmed
  )) {
    text = `$${trimmed}$`;
  }
  text = text.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, "![$1](/Images/$2)");
  return text;
}
function detectBareLatex(str) {
  if (!str) return false;
  let stripped = str.replace(/\$\$[\s\S]*?\$\$/g, "");
  stripped = stripped.replace(/\$[^\$]+?\$/g, "");
  const bareLatexRegex = /\\(frac|dfrac|sqrt|ln|log|left|right|cdot|alpha|beta|gamma|theta|int|sum|lim|times|pm|approx|leq|geq|neq|rightarrow|Leftarrow|Leftrightarrow)\b/;
  return bareLatexRegex.test(stripped);
}
const VN_DIACRITICS_REGEX = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệđìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
const VN_COMMON_STOPWORDS = /* @__PURE__ */ new Set([
  "va",
  "hoac",
  "hay",
  "voi",
  "trong",
  "cho",
  "tam",
  "giac",
  "co",
  "cac",
  "dinh",
  "diem",
  "goi",
  "la",
  "trong",
  "tam",
  "cua",
  "xac",
  "dinh",
  "de",
  "vuong",
  "tai",
  "phuong",
  "trinh",
  "duong",
  "tron",
  "tiep",
  "xuc",
  "hai",
  "truc",
  "neu",
  "thi",
  "vo",
  "nghiem",
  "vay",
  "dap",
  "so",
  "can",
  "dien",
  "ta",
  "ma",
  "tieu",
  "elip",
  "parabol",
  "hypebol"
]);
function isVietnameseWord(word) {
  if (!word) return false;
  const clean = word.replace(/^[^\w\u00C0-\u1EF9]+|[^\w\u00C0-\u1EF9]+$/g, "").toLowerCase();
  if (!clean) return false;
  if (VN_DIACRITICS_REGEX.test(clean)) return true;
  if (VN_COMMON_STOPWORDS.has(clean)) return true;
  return false;
}
function isNakedMathChunk(text) {
  if (!text) return false;
  if (/\\[a-zA-Z]+/.test(text)) return true;
  if (/[\^_]/.test(text) && !/[a-zA-Z]{3,}_/.test(text)) return true;
  if (/[=<>]\s*\d+/.test(text) && !VN_DIACRITICS_REGEX.test(text)) return true;
  return false;
}
function autoEncloseLine(line) {
  let bullet = "";
  const mBullet = line.match(/^(\s*[-*•]\s+)(.*)$/);
  let content = line;
  if (mBullet) {
    bullet = mBullet[1];
    content = mBullet[2];
  }
  const parts = content.split(/(\s+)/);
  const tokenTypes = [];
  for (const p of parts) {
    if (!p) continue;
    if (/^\s+$/.test(p)) {
      tokenTypes.push({ type: "space", val: p });
    } else if (isVietnameseWord(p)) {
      tokenTypes.push({ type: "vn", val: p });
    } else {
      tokenTypes.push({ type: "non_vn", val: p });
    }
  }
  const result = [];
  let i = 0;
  while (i < tokenTypes.length) {
    const t = tokenTypes[i];
    if (t.type === "vn" || t.type === "space") {
      result.push(t.val);
      i++;
    } else {
      const chunkTokens = [];
      while (i < tokenTypes.length && (tokenTypes[i].type === "non_vn" || tokenTypes[i].type === "space" && i + 1 < tokenTypes.length && tokenTypes[i + 1].type === "non_vn")) {
        chunkTokens.push(tokenTypes[i].val);
        i++;
      }
      let chunkStr = chunkTokens.join("");
      let trail = "";
      const mTrail = chunkStr.match(/([.,;:!?]+)$/);
      if (mTrail) {
        trail = mTrail[1];
        chunkStr = chunkStr.slice(0, -trail.length);
      }
      if (isNakedMathChunk(chunkStr.trim())) {
        result.push(`$${chunkStr.trim()}$${trail}`);
      } else {
        result.push(`${chunkStr}${trail}`);
      }
    }
  }
  return bullet + result.join("");
}
function autoEncloseNakedLatex(rawText) {
  if (!rawText) return "";
  let str = String(rawText);
  const preservedHtmlTags = [];
  const hPrefix = "___EXISTING_HTML_TAG_";
  str = str.replace(/<\/?[a-zA-Z][^>]*>/g, (m) => {
    const id = preservedHtmlTags.length;
    preservedHtmlTags.push(m);
    return `${hPrefix}${id}___`;
  });
  const preservedTokens = [];
  const pPrefix = "___EXISTING_MATH_";
  str = str.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\])/g, (m) => {
    const id = preservedTokens.length;
    preservedTokens.push(m);
    return `${pPrefix}${id}___`;
  });
  str = str.replace(/(\$[^$\n]+\$|\\\([\s\S]*?\\\))/g, (m) => {
    const id = preservedTokens.length;
    preservedTokens.push(m);
    return `${pPrefix}${id}___`;
  });
  str = str.replace(/(\\begin\{(cases|matrix|pmatrix|bmatrix|aligned|array|gathered)\}[\s\S]*?\\end\{\2\})/g, (m) => {
    const id = preservedTokens.length;
    preservedTokens.push(`$$
${m}
$$`);
    return `${pPrefix}${id}___`;
  });
  const lines = str.split("\n");
  const newLines = lines.map((line) => {
    if (line.includes(pPrefix) || line.trim().startsWith("**")) {
      return line;
    }
    return autoEncloseLine(line);
  });
  str = newLines.join("\n");
  preservedTokens.forEach((tok, idx) => {
    str = str.replace(`${pPrefix}${idx}___`, () => tok);
  });
  preservedHtmlTags.forEach((tok, idx) => {
    str = str.replace(`${hPrefix}${idx}___`, () => tok);
  });
  return str;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  alignBeginEndEnvironments,
  autoConvertRawMathToLatex,
  autoEncloseNakedLatex,
  autoWrapBareLatex,
  balanceBracesStrict,
  cleanMalformedFractions,
  cleanMathAndProseSpacing,
  compileMathInText,
  compileRawMathToLatex,
  convertTabularToMarkdown,
  decodeHtmlEntities,
  detectBareLatex,
  enhanceKatexHtml,
  healSingleMathBlock,
  healUnclosedDelimiters,
  isImageEmbeddedInText,
  matchNestedBraces,
  normalizeFractions,
  normalizeMarkdownQuotes,
  preprocessLatex
});
