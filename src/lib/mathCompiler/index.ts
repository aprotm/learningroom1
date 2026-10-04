/**
 * Mathematical Code Compiler Engine (Raw Math to Standard LaTeX)
 * Pure TypeScript, zero external heavy dependencies, sub-millisecond execution.
 */

import { MathLexer } from "./lexer";
import { MathParser } from "./parser";
import { LatexEmitter, EmitterOptions } from "./emitter";
export * from "./tokens";
export * from "./ast";
export * from "./lexer";
export * from "./parser";
export * from "./emitter";

export interface CompileOptions extends EmitterOptions {
  wrapDollar?: boolean; // wrap output in $...$
}

function findBalanced(str: string, openIdx: number, openChar: string = "(", closeChar: string = ")"): number {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === openChar) depth++;
    else if (str[i] === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Compile a single raw math expression into standard LaTeX
 * Example: compileRawMathToLatex("(sqrt(x+4)-2)/(x^2-x)") => "\\dfrac{\\sqrt{x+4}-2}{x^2-x}"
 */
export function compileRawMathToLatex(rawExpr: string, options: CompileOptions = {}): string {
  if (!rawExpr || typeof rawExpr !== "string") return "";

  const trimmed = rawExpr.trim();
  if (!trimmed) return "";

  // If already enclosed in $...$ or $$...$$, strip temporarily for compilation
  let cleanInput = trimmed;
  let wasDisplay = false;
  let wasInline = false;

  if (cleanInput.startsWith("$$") && cleanInput.endsWith("$$")) {
    cleanInput = cleanInput.slice(2, -2).trim();
    wasDisplay = true;
  } else if (cleanInput.startsWith("$") && cleanInput.endsWith("$")) {
    cleanInput = cleanInput.slice(1, -1).trim();
    wasInline = true;
  }

  // If it's already an advanced LaTeX block containing explicit \frac, \begin, \int, return safe
  if (
    cleanInput.includes("\\dfrac") ||
    cleanInput.includes("\\frac") ||
    cleanInput.includes("\\begin{") ||
    cleanInput.includes("\\substack")
  ) {
    if (wasDisplay) return `$$${cleanInput}$$`;
    if (wasInline || options.wrapDollar) return `$${cleanInput}$`;
    return cleanInput;
  }

  try {
    const lexer = new MathLexer(cleanInput);
    const tokens = lexer.tokenize();
    const parser = new MathParser(tokens);
    const ast = parser.parse();
    const emitter = new LatexEmitter(options);
    const latex = emitter.emit(ast);

    if (wasDisplay) return `$$${latex}$$`;
    if (wasInline || options.wrapDollar) return `$${latex}$`;
    return latex;
  } catch (_e) {
    // Graceful fallback to original text if parsing fails
    if (wasDisplay) return `$$${cleanInput}$$`;
    if (wasInline) return `$${cleanInput}$`;
    return cleanInput;
  }
}

/**
 * Scan a text string (question prompt, explanation, option) and automatically compile
 * raw mathematical expressions into standard LaTeX wrapped in $...$.
 * Existing $...$ and $$...$$ blocks are preserved 100% untouched.
 */
export function compileMathInText(content: string): string {
  if (!content || typeof content !== "string") return content;

  // Split by existing LaTeX blocks ($$...$$ and $...$) and HTML tags (<...>) to protect them
  const parts = content.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$|<[^>]+>)/g);

  for (let i = 0; i < parts.length; i += 2) {
    let segment = parts[i];
    if (!segment) continue;

    // If segment already looks like a broken/unclosed LaTeX environment (contains LaTeX macros), skip it to avoid corruption
    if (
      segment.includes("\\begin{") ||
      segment.includes("\\end{") ||
      segment.includes("\\text{") ||
      segment.includes("\\frac{") ||
      segment.includes("\\dfrac{") ||
      segment.includes("\\iff") ||
      segment.includes("\\Leftarrow") ||
      segment.includes("\\Rightarrow") ||
      segment.includes("\\Leftrightarrow")
    ) {
      continue;
    }

    // 1. Balanced function calls: lim(...), int(...), sum(...), root(...), cbrt(...), log(...), vec(...)
    const funcRegex = /\b(lim|int|sum|root|cbrt|log|vec)\s*\(/g;
    let match: RegExpExecArray | null;
    while ((match = funcRegex.exec(segment)) !== null) {
      const startIdx = match.index;
      const openParenIdx = startIdx + match[0].length - 1;
      const closeParenIdx = findBalanced(segment, openParenIdx, "(", ")");
      if (closeParenIdx !== -1) {
        const fullExpr = segment.slice(startIdx, closeParenIdx + 1);
        const compiled = compileRawMathToLatex(fullExpr);
        const replacement = `$${compiled}$`;
        segment = segment.slice(0, startIdx) + replacement + segment.slice(closeParenIdx + 1);
        funcRegex.lastIndex = startIdx + replacement.length;
      }
    }

    // 2. Fractions with balanced parens: (numer) / (denom)
    let fracIdx = 0;
    while ((fracIdx = segment.indexOf("/", fracIdx)) !== -1) {
      const beforeSlash = segment.slice(0, fracIdx).trimEnd();
      if (beforeSlash.endsWith(")")) {
        let depth = 0;
        let numStart = -1;
        for (let j = beforeSlash.length - 1; j >= 0; j--) {
          if (beforeSlash[j] === ")") depth++;
          else if (beforeSlash[j] === "(") {
            depth--;
            if (depth === 0) {
              numStart = j;
              break;
            }
          }
        }
        if (numStart !== -1) {
          const numContent = beforeSlash.slice(numStart + 1, beforeSlash.length - 1).trim();
          const afterSlash = segment.slice(fracIdx + 1).trimStart();
          let denomEnd = -1;
          let denomContent = "";
          if (afterSlash.startsWith("(")) {
            const closeP = findBalanced(afterSlash, 0, "(", ")");
            if (closeP !== -1) {
              denomEnd = fracIdx + 1 + (segment.slice(fracIdx + 1).length - afterSlash.length) + closeP + 1;
              denomContent = afterSlash.slice(1, closeP).trim();
            }
          } else {
            const wordMatch = afterSlash.match(/^[a-zA-Z0-9_\^]+/);
            if (wordMatch) {
              denomEnd = fracIdx + 1 + (segment.slice(fracIdx + 1).length - afterSlash.length) + wordMatch[0].length;
              denomContent = wordMatch[0];
            }
          }

          if (denomEnd !== -1) {
            const prefix = segment.slice(0, numStart).trimEnd();
            const eqMatch = prefix.match(/(?:^|[\s,;])([a-zA-Z]\'*(?:\([^\)\n]+\))?)\s*=\s*$/);
            
            // Validate: Must either be an equation OR contain math operators / digits in num or denom
            const hasMathOp = (s: string) => /[\+\-\*\^\_\\]|\b(sqrt|root|log|cbrt)\b|\d/.test(s);
            const isValidMathFrac = eqMatch || hasMathOp(numContent) || hasMathOp(denomContent);

            if (isValidMathFrac) {
              let fullStart = numStart;
              let fullExpr = segment.slice(numStart, denomEnd);
              if (eqMatch) {
                fullStart = segment.lastIndexOf(eqMatch[1], numStart);
                fullExpr = segment.slice(fullStart, denomEnd);
              }

              const compiled = compileRawMathToLatex(fullExpr);
              const replacement = `$${compiled}$`;
              segment = segment.slice(0, fullStart) + replacement + segment.slice(denomEnd);
              fracIdx = fullStart + replacement.length;
              continue;
            }
          }
        }
      }
      fracIdx++;
    }

    // If this segment is sandwiched between single dollars, it is already inside inline math!
    const prevEndsWithSingleDollar = i > 0 && parts[i - 1].endsWith("$") && !parts[i - 1].endsWith("$$");
    const nextStartsWithSingleDollar = i < parts.length - 1 && parts[i + 1].startsWith("$") && !parts[i + 1].startsWith("$$");
    if (prevEndsWithSingleDollar && nextStartsWithSingleDollar) {
      continue;
    }

    // 3. Function equations: u(x) = x^2 - 2x, f(x) = 0, y = 2
    segment = segment.replace(
      /(^|[\s,;(\[])([fghuvw]'*)\s*\(([^)\n]+)\)\s*(=|!=|<=|>=|<|>)\s*([a-zA-Z0-9_{}^+\-*\/s()|]+?)(?=[,;.\)\]?\n]|$)/g,
      (match, prefix, fn, args, op, rhs, offset) => {
        if (/^[a-zA-Z]{3,}$/.test(rhs.trim())) return match; // English word
        const beforeChar = offset > 0 ? segment[offset - 1] : "";
        const afterChar = offset + match.length < segment.length ? segment[offset + match.length] : "";
        if (beforeChar === "$" || afterChar === "$" || prefix.includes("$")) return match;

        const expr = `${fn}(${args}) ${op} ${rhs}`;
        return `${prefix}$${compileRawMathToLatex(expr)}$`;
      }
    );

    // 4. Variable equations: x = 1, y = 2, u_min = -1, x = 0.8
    segment = segment.replace(
      /(^|[\s,;(\[])([xyzutkmn]'*(?:_[a-zA-Z0-9\\]+)?)\s*(=|!=|<=|>=|<|>)\s*(-?\d+(?:[.,]\d+)?(?:\/\d+)?|[a-zA-Z0-9_{}^]+)(?=(?:[.,](?!\d)|[;:\)\]?\n]|\s|$))/g,
      (match, prefix, lhs, op, rhs, offset) => {
        const trimmedRhs = rhs.trim();
        // If RHS is purely alphabetic, it must be single variable or known symbol
        if (/^[a-zA-Z]+$/.test(trimmedRhs)) {
          if (trimmedRhs.length > 2 && !["pi", "oo", "inf"].includes(trimmedRhs.toLowerCase())) {
            return match; // English word like plants, cancel, complete
          }
        }
        const beforeChar = offset > 0 ? segment[offset - 1] : "";
        const afterChar = offset + match.length < segment.length ? segment[offset + match.length] : "";
        if (beforeChar === "$" || afterChar === "$" || prefix.includes("$")) return match;

        const expr = `${lhs} ${op} ${rhs}`;
        return `${prefix}$${compileRawMathToLatex(expr)}$`;
      }
    );

    parts[i] = segment;
  }

  return parts.join("");
}
