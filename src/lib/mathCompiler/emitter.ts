/**
 * LaTeX Code Generator (Emitter) for Mathematical AST
 */

import { ASTNode } from "./ast";
import { KNOWN_FUNCTIONS, GREEK_AND_SYMBOLS } from "./tokens";

export interface EmitterOptions {
  useDfrac?: boolean;
  autoDx?: boolean;
  inline?: boolean;
}

export class LatexEmitter {
  private options: EmitterOptions;

  constructor(options: EmitterOptions = {}) {
    this.options = {
      useDfrac: options.useDfrac ?? true,
      autoDx: options.autoDx ?? true,
      inline: options.inline ?? true,
    };
  }

  public emit(node: ASTNode): string {
    return this.emitNode(node, 0);
  }

  private emitNode(node: ASTNode, depth: number = 0): string {
    if (!node) return "";

    switch (node.type) {
      case "number":
        return node.value;

      case "identifier": {
        const lower = node.name.toLowerCase();
        if (GREEK_AND_SYMBOLS[node.name]) return GREEK_AND_SYMBOLS[node.name];
        if (GREEK_AND_SYMBOLS[lower]) return GREEK_AND_SYMBOLS[lower];
        return node.name;
      }

      case "symbol":
        return node.latex;

      case "unary":
        return `${node.op}${this.emitNode(node.operand, depth + 1)}`;

      case "binary": {
        const left = this.emitNode(node.left, depth + 1);
        const right = this.emitNode(node.right, depth + 1);
        if (node.op === "*") {
          return `${left} \\cdot ${right}`;
        }
        return `${left} ${node.op} ${right}`;
      }

      case "implicit_mul": {
        const left = this.emitNode(node.left, depth);
        const right = this.emitNode(node.right, depth);
        // If left is a number and right is an identifier, e.g. 2x
        return `${left}${right}`;
      }

      case "fraction": {
        const fracCmd = this.options.useDfrac && depth === 0 ? "\\dfrac" : "\\frac";
        const num = this.emitNode(node.numerator, depth + 1);
        const denom = this.emitNode(node.denominator, depth + 1);
        return `${fracCmd}{${num}}{${denom}}`;
      }

      case "power": {
        const base = this.emitNode(node.base, depth);
        const exp = this.emitNode(node.exponent, depth + 1);
        // Base may need parens if it's a binary op, e.g. (x+1)^2
        const baseStr = this.needsParensForBase(node.base) ? `(${base})` : base;
        return `${baseStr}^{${exp}}`;
      }

      case "subscript": {
        const base = this.emitNode(node.base, depth);
        let sub = this.emitNode(node.sub, depth + 1);
        if (sub === "min") sub = "\\min";
        else if (sub === "max") sub = "\\max";
        return `${base}_{${sub}}`;
      }

      case "group": {
        const inner = this.emitNode(node.expr, depth);
        const isTall = this.containsTallElement(node.expr);
        if (node.delimiter === "bracket") {
          return isTall ? `\\left[${inner}\\right]` : `[${inner}]`;
        }
        if (node.delimiter === "brace") {
          return `\\{${inner}\\}`;
        }
        return isTall ? `\\left(${inner}\\right)` : `(${inner})`;
      }

      case "abs": {
        const inner = this.emitNode(node.expr, depth);
        const isTall = this.containsTallElement(node.expr);
        return isTall ? `\\left|${inner}\\right|` : `|${inner}|`;
      }

      case "vector": {
        const target = this.emitNode(node.target, depth);
        return `\\vec{${target}}`;
      }

      case "relation": {
        const left = this.emitNode(node.left, depth);
        const right = this.emitNode(node.right, depth);
        let opLatex = node.op;
        if (node.op === "<=") opLatex = "\\le";
        else if (node.op === ">=") opLatex = "\\ge";
        else if (node.op === "!=" || node.op === "<>") opLatex = "\\ne";
        return `${left} ${opLatex} ${right}`;
      }

      case "arrow": {
        const left = this.emitNode(node.left, depth);
        const right = this.emitNode(node.right, depth);
        let arrowLatex = "\\to";
        if (node.op === "=>") arrowLatex = "\\implies";
        else if (node.op === "<=>") arrowLatex = "\\iff";
        return `${left} ${arrowLatex} ${right}`;
      }

      case "function": {
        return this.emitFunction(node, depth);
      }

      default:
        return "";
    }
  }

  private emitFunction(node: { name: string; args: ASTNode[] }, depth: number): string {
    const fn = node.name.toLowerCase();
    const args = node.args;

    // sqrt(x)
    if (fn === "sqrt") {
      const inner = args[0] ? this.emitNode(args[0], depth + 1) : "";
      return `\\sqrt{${inner}}`;
    }

    // root(n, x) or cbrt(x)
    if (fn === "root" && args.length >= 2) {
      const deg = this.emitNode(args[0], depth + 1);
      const inner = this.emitNode(args[1], depth + 1);
      return `\\sqrt[${deg}]{${inner}}`;
    }
    if (fn === "cbrt") {
      const inner = args[0] ? this.emitNode(args[0], depth + 1) : "";
      return `\\sqrt[3]{${inner}}`;
    }

    // log(base, x) or log(x)
    if (fn === "log") {
      if (args.length >= 2) {
        const base = this.emitNode(args[0], depth + 1);
        const val = this.emitNode(args[1], depth + 1);
        return `\\log_{${base}}(${val})`;
      }
      const val = args[0] ? this.emitNode(args[0], depth + 1) : "";
      return `\\log(${val})`;
    }

    // ln(x), lg(x)
    if (fn === "ln" || fn === "lg") {
      const val = args[0] ? this.emitNode(args[0], depth + 1) : "";
      return `\\${fn}(${val})`;
    }

    // lim(x->0, expr)
    if (fn === "lim") {
      if (args.length >= 2) {
        const target = this.emitNode(args[0], depth + 1);
        const expr = this.emitNode(args[1], depth);
        return `\\lim_{${target}} ${expr}`;
      }
      if (args.length === 1) {
        const target = this.emitNode(args[0], depth + 1);
        return `\\lim_{${target}}`;
      }
      return "\\lim";
    }

    // int(a, b, f(x)) or int(f(x)dx)
    if (fn === "int" || fn === "integral") {
      if (args.length >= 3) {
        const a = this.emitNode(args[0], depth + 1);
        const b = this.emitNode(args[1], depth + 1);
        const expr = this.emitNode(args[2], depth);
        const cleanExpr = this.formatDifferential(expr);
        return `\\int_{${a}}^{${b}} ${cleanExpr}`;
      }
      if (args.length === 1) {
        const expr = this.emitNode(args[0], depth);
        const cleanExpr = this.formatDifferential(expr);
        return `\\int ${cleanExpr}`;
      }
      return "\\int";
    }

    // sum(i=1, n, expr)
    if (fn === "sum") {
      if (args.length >= 3) {
        const from = this.emitNode(args[0], depth + 1);
        const to = this.emitNode(args[1], depth + 1);
        const expr = this.emitNode(args[2], depth);
        return `\\sum_{${from}}^{${to}} ${expr}`;
      }
      return "\\sum";
    }

    // Standard known functions: sin, cos, tan, cot, max, min, exp
    if (KNOWN_FUNCTIONS[fn]) {
      const latexCmd = KNOWN_FUNCTIONS[fn];
      const argStr = args.map((a) => this.emitNode(a, depth + 1)).join(", ");
      return `${latexCmd}(${argStr})`;
    }

    // Custom functions like f(x), g(x^2 - 2x), u(x)
    const argStr = args.map((a) => this.emitNode(a, depth + 1)).join(", ");
    return `${node.name}(${argStr})`;
  }

  private formatDifferential(expr: string): string {
    // If expression ends with dx or contains dx, ensure proper \, space before dx, dt, du
    return expr.replace(/(\s*)(d[xytuvwz])\b/g, " \\, $2");
  }

  private needsParensForBase(node: ASTNode): boolean {
    return node.type === "binary" || node.type === "relation";
  }

  private containsTallElement(node: ASTNode): boolean {
    if (!node) return false;
    if (node.type === "fraction") return true;
    if (node.type === "function" && (node.name === "int" || node.name === "sum" || node.name === "lim")) return true;
    if (node.type === "binary") return this.containsTallElement(node.left) || this.containsTallElement(node.right);
    if (node.type === "group") return this.containsTallElement(node.expr);
    return false;
  }
}
