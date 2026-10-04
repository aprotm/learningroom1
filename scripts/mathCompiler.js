"use strict";

/**
 * Mathematical Code Compiler Engine (CommonJS Build)
 * Converts raw math syntax (AsciiMath, natural expressions) to standard LaTeX.
 * Zero external dependencies.
 */

const TokenType = {
  NUMBER: "NUMBER",
  IDENTIFIER: "IDENTIFIER",
  FUNCTION: "FUNCTION",
  OPERATOR: "OPERATOR",
  RELATION: "RELATION",
  ARROW: "ARROW",
  SPECIAL_SYMBOL: "SPECIAL_SYMBOL",
  LPAREN: "LPAREN",
  RPAREN: "RPAREN",
  LBRACKET: "LBRACKET",
  RBRACKET: "RBRACKET",
  LBRACE: "LBRACE",
  RBRACE: "RBRACE",
  PIPE: "PIPE",
  COMMA: "COMMA",
  SEMICOLON: "SEMICOLON",
  UNDERSCORE: "UNDERSCORE",
  CARET: "CARET",
  SLASH: "SLASH",
  EOF: "EOF",
};

const KNOWN_FUNCTIONS = {
  sqrt: "\\sqrt",
  cbrt: "\\sqrt[3]",
  root: "\\sqrt",
  sin: "\\sin",
  cos: "\\cos",
  tan: "\\tan",
  tg: "\\tan",
  cot: "\\cot",
  cotg: "\\cot",
  arcsin: "\\arcsin",
  arccos: "\\arccos",
  arctan: "\\arctan",
  arctg: "\\arctan",
  ln: "\\ln",
  log: "\\log",
  lg: "\\lg",
  exp: "\\exp",
  lim: "\\lim",
  int: "\\int",
  integral: "\\int",
  sum: "\\sum",
  prod: "\\prod",
  abs: "\\left|...\\right|",
  vec: "\\vec",
  vector: "\\vec",
  max: "\\max",
  min: "\\min",
};

const GREEK_AND_SYMBOLS = {
  alpha: "\\alpha",
  beta: "\\beta",
  gamma: "\\gamma",
  delta: "\\delta",
  Delta: "\\Delta",
  epsilon: "\\epsilon",
  eps: "\\varepsilon",
  theta: "\\theta",
  pi: "\\pi",
  Pi: "\\Pi",
  sigma: "\\sigma",
  Sigma: "\\Sigma",
  omega: "\\omega",
  Omega: "\\Omega",
  lambda: "\\lambda",
  Lambda: "\\Lambda",
  mu: "\\mu",
  phi: "\\phi",
  Phi: "\\Phi",
  rho: "\\rho",
  oo: "\\infty",
  inf: "\\infty",
  infty: "\\infty",
  pm: "\\pm",
  "+-": "\\pm",
  mp: "\\mp",
  "-+": "\\mp",
  in: "\\in",
  notin: "\\notin",
  subset: "\\subset",
  cap: "\\cap",
  cup: "\\cup",
  forall: "\\forall",
  exists: "\\exists",
  nabla: "\\nabla",
  partial: "\\partial",
  empty: "\\emptyset",
};

class MathLexer {
  constructor(input) {
    this.input = input;
    this.pos = 0;
    this.len = input.length;
  }

  tokenize() {
    const tokens = [];

    while (this.pos < this.len) {
      this.skipWhitespace();
      if (this.pos >= this.len) break;

      const ch = this.input[this.pos];
      const startPos = this.pos;

      // 1. Numbers
      if (this.isDigit(ch) || (ch === "." && this.isDigit(this.peek(1)))) {
        const numStr = this.readNumber();
        tokens.push({ type: TokenType.NUMBER, value: numStr, pos: startPos });
        continue;
      }

      // 2. Multi-character arrows & relations
      if (this.pos + 2 < this.len) {
        const three = this.input.slice(this.pos, this.pos + 3);
        if (three === "<=>") {
          this.pos += 3;
          tokens.push({ type: TokenType.ARROW, value: "<=>", pos: startPos });
          continue;
        }
      }

      if (this.pos + 1 < this.len) {
        const two = this.input.slice(this.pos, this.pos + 2);
        if (two === "=>") {
          this.pos += 2;
          tokens.push({ type: TokenType.ARROW, value: "=>", pos: startPos });
          continue;
        }
        if (two === "->") {
          this.pos += 2;
          tokens.push({ type: TokenType.ARROW, value: "->", pos: startPos });
          continue;
        }
        if (two === "<=") {
          this.pos += 2;
          tokens.push({ type: TokenType.RELATION, value: "<=", pos: startPos });
          continue;
        }
        if (two === ">=") {
          this.pos += 2;
          tokens.push({ type: TokenType.RELATION, value: ">=", pos: startPos });
          continue;
        }
        if (two === "!=" || two === "<>") {
          this.pos += 2;
          tokens.push({ type: TokenType.RELATION, value: "!=", pos: startPos });
          continue;
        }
        if (two === "==") {
          this.pos += 2;
          tokens.push({ type: TokenType.RELATION, value: "=", pos: startPos });
          continue;
        }
        if (two === "+-") {
          this.pos += 2;
          tokens.push({ type: TokenType.SPECIAL_SYMBOL, value: "+-", pos: startPos });
          continue;
        }
        if (two === "-+") {
          this.pos += 2;
          tokens.push({ type: TokenType.SPECIAL_SYMBOL, value: "-+", pos: startPos });
          continue;
        }
        if (two === "**") {
          this.pos += 2;
          tokens.push({ type: TokenType.CARET, value: "^", pos: startPos });
          continue;
        }
      }

      // 3. Single-character relations
      if (ch === "=" || ch === "<" || ch === ">") {
        this.pos++;
        tokens.push({ type: TokenType.RELATION, value: ch, pos: startPos });
        continue;
      }

      // 4. Identifiers & Functions
      if (this.isAlpha(ch)) {
        let name = this.readIdentifier();
        while (this.pos < this.len && this.input[this.pos] === "'") {
          name += "'";
          this.pos++;
        }

        const lower = name.toLowerCase();
        if (KNOWN_FUNCTIONS[lower]) {
          tokens.push({ type: TokenType.FUNCTION, value: lower, pos: startPos });
        } else if (GREEK_AND_SYMBOLS[name] || GREEK_AND_SYMBOLS[lower]) {
          tokens.push({ type: TokenType.SPECIAL_SYMBOL, value: name, pos: startPos });
        } else {
          tokens.push({ type: TokenType.IDENTIFIER, value: name, pos: startPos });
        }
        continue;
      }

      // 5. Operators & Delimiters
      if (ch === "+") {
        this.pos++;
        tokens.push({ type: TokenType.OPERATOR, value: "+", pos: startPos });
        continue;
      }
      if (ch === "-") {
        this.pos++;
        tokens.push({ type: TokenType.OPERATOR, value: "-", pos: startPos });
        continue;
      }
      if (ch === "*") {
        this.pos++;
        tokens.push({ type: TokenType.OPERATOR, value: "*", pos: startPos });
        continue;
      }
      if (ch === "/") {
        this.pos++;
        tokens.push({ type: TokenType.SLASH, value: "/", pos: startPos });
        continue;
      }
      if (ch === "^") {
        this.pos++;
        tokens.push({ type: TokenType.CARET, value: "^", pos: startPos });
        continue;
      }
      if (ch === "_") {
        this.pos++;
        tokens.push({ type: TokenType.UNDERSCORE, value: "_", pos: startPos });
        continue;
      }
      if (ch === "(") {
        this.pos++;
        tokens.push({ type: TokenType.LPAREN, value: "(", pos: startPos });
        continue;
      }
      if (ch === ")") {
        this.pos++;
        tokens.push({ type: TokenType.RPAREN, value: ")", pos: startPos });
        continue;
      }
      if (ch === "[") {
        this.pos++;
        tokens.push({ type: TokenType.LBRACKET, value: "[", pos: startPos });
        continue;
      }
      if (ch === "]") {
        this.pos++;
        tokens.push({ type: TokenType.RBRACKET, value: "]", pos: startPos });
        continue;
      }
      if (ch === "{") {
        this.pos++;
        tokens.push({ type: TokenType.LBRACE, value: "{", pos: startPos });
        continue;
      }
      if (ch === "}") {
        this.pos++;
        tokens.push({ type: TokenType.RBRACE, value: "}", pos: startPos });
        continue;
      }
      if (ch === "|") {
        this.pos++;
        tokens.push({ type: TokenType.PIPE, value: "|", pos: startPos });
        continue;
      }
      if (ch === ",") {
        this.pos++;
        tokens.push({ type: TokenType.COMMA, value: ",", pos: startPos });
        continue;
      }
      if (ch === ";") {
        this.pos++;
        tokens.push({ type: TokenType.SEMICOLON, value: ";", pos: startPos });
        continue;
      }

      this.pos++;
      tokens.push({ type: TokenType.IDENTIFIER, value: ch, pos: startPos });
    }

    tokens.push({ type: TokenType.EOF, value: "", pos: this.pos });
    return tokens;
  }

  skipWhitespace() {
    while (this.pos < this.len && /\s/.test(this.input[this.pos])) {
      this.pos++;
    }
  }

  isDigit(ch) {
    return ch >= "0" && ch <= "9";
  }

  isAlpha(ch) {
    return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z");
  }

  peek(offset = 0) {
    const target = this.pos + offset;
    return target < this.len ? this.input[target] : "";
  }

  readNumber() {
    let result = "";
    while (this.pos < this.len && (this.isDigit(this.input[this.pos]) || this.input[this.pos] === ".")) {
      result += this.input[this.pos];
      this.pos++;
    }
    return result;
  }

  readIdentifier() {
    let result = "";
    while (this.pos < this.len && (this.isAlpha(this.input[this.pos]) || this.isDigit(this.input[this.pos]))) {
      result += this.input[this.pos];
      this.pos++;
    }
    return result;
  }
}

class MathParser {
  constructor(tokens) {
    this.tokens = tokens;
    this.current = 0;
  }

  parse() {
    if (this.isAtEnd()) return { type: "identifier", name: "" };
    return this.parseArrow();
  }

  parseArrow() {
    let expr = this.parseRelation();
    while (this.match(TokenType.ARROW)) {
      const op = this.previous().value;
      const right = this.parseRelation();
      expr = { type: "arrow", op, left: expr, right };
    }
    return expr;
  }

  parseRelation() {
    let expr = this.parseAddSub();
    while (this.match(TokenType.RELATION)) {
      const op = this.previous().value;
      const right = this.parseAddSub();
      expr = { type: "relation", op, left: expr, right };
    }
    return expr;
  }

  parseAddSub() {
    let expr = this.parseMulDiv();
    while (this.check(TokenType.OPERATOR) && (this.peek().value === "+" || this.peek().value === "-")) {
      this.advance();
      const op = this.previous().value;
      const right = this.parseMulDiv();
      expr = { type: "binary", op, left: expr, right };
    }
    return expr;
  }

  parseMulDiv() {
    let expr = this.parseUnary();

    while (true) {
      if (this.match(TokenType.SLASH)) {
        const right = this.parseUnary();
        const num = expr.type === "group" ? expr.expr : expr;
        const denom = right.type === "group" ? right.expr : right;
        expr = { type: "fraction", numerator: num, denominator: denom };
        continue;
      }

      if (this.check(TokenType.OPERATOR) && this.peek().value === "*") {
        this.advance();
        const right = this.parseUnary();
        expr = { type: "binary", op: "*", left: expr, right };
        continue;
      }

      if (this.canStartImplicitMul()) {
        const right = this.parseUnary();
        expr = { type: "implicit_mul", left: expr, right };
        continue;
      }

      break;
    }

    return expr;
  }

  canStartImplicitMul() {
    if (this.isAtEnd()) return false;
    const t = this.peek().type;
    return (
      t === TokenType.NUMBER ||
      t === TokenType.IDENTIFIER ||
      t === TokenType.FUNCTION ||
      t === TokenType.LPAREN ||
      t === TokenType.LBRACKET ||
      t === TokenType.PIPE ||
      t === TokenType.SPECIAL_SYMBOL
    );
  }

  parseUnary() {
    if (this.check(TokenType.OPERATOR) && (this.peek().value === "+" || this.peek().value === "-")) {
      this.advance();
      const op = this.previous().value;
      const operand = this.parsePostfix();
      return { type: "unary", op, operand };
    }
    return this.parsePostfix();
  }

  parsePostfix() {
    let expr = this.parsePrimary();

    while (true) {
      if (this.match(TokenType.CARET)) {
        const exp = this.parsePrimary();
        const cleanExp = exp.type === "group" ? exp.expr : exp;
        expr = { type: "power", base: expr, exponent: cleanExp };
        continue;
      }

      if (this.match(TokenType.UNDERSCORE)) {
        if (
          this.check(TokenType.IDENTIFIER) ||
          this.check(TokenType.FUNCTION) ||
          this.check(TokenType.NUMBER) ||
          this.check(TokenType.SPECIAL_SYMBOL)
        ) {
          const tok = this.advance();
          let name = tok.value;
          if (name === "min" || name === "max") {
            name = "\\" + name;
          }
          expr = {
            type: "subscript",
            base: expr,
            sub: { type: "identifier", name },
          };
          continue;
        }

        const sub = this.parsePrimary();
        const cleanSub = sub.type === "group" ? sub.expr : sub;
        expr = { type: "subscript", base: expr, sub: cleanSub };
        continue;
      }

      break;
    }

    return expr;
  }

  parsePrimary() {
    if (this.match(TokenType.NUMBER)) {
      return { type: "number", value: this.previous().value };
    }

    if (this.match(TokenType.SPECIAL_SYMBOL)) {
      const raw = this.previous().value;
      const latex = GREEK_AND_SYMBOLS[raw] || GREEK_AND_SYMBOLS[raw.toLowerCase()] || raw;
      return { type: "symbol", latex, raw };
    }

    if (this.match(TokenType.FUNCTION)) {
      const funcName = this.previous().value;
      return this.parseFunctionCall(funcName);
    }

    if (this.match(TokenType.IDENTIFIER)) {
      const name = this.previous().value;
      if (this.check(TokenType.LPAREN)) {
        return this.parseFunctionCall(name);
      }
      return { type: "identifier", name };
    }

    if (this.match(TokenType.LPAREN)) {
      const inner = this.parseArrow();
      this.consume(TokenType.RPAREN);
      return { type: "group", expr: inner, delimiter: "paren" };
    }

    if (this.match(TokenType.LBRACKET)) {
      const inner = this.parseArrow();
      this.consume(TokenType.RBRACKET);
      return { type: "group", expr: inner, delimiter: "bracket" };
    }

    if (this.match(TokenType.LBRACE)) {
      const inner = this.parseArrow();
      this.consume(TokenType.RBRACE);
      return { type: "group", expr: inner, delimiter: "brace" };
    }

    if (this.match(TokenType.PIPE)) {
      const inner = this.parseArrow();
      this.consume(TokenType.PIPE);
      return { type: "abs", expr: inner };
    }

    if (!this.isAtEnd()) {
      const val = this.advance().value;
      return { type: "identifier", name: val };
    }

    return { type: "identifier", name: "" };
  }

  parseFunctionCall(funcName) {
    const args = [];

    if (this.match(TokenType.LPAREN)) {
      if (!this.check(TokenType.RPAREN)) {
        do {
          args.push(this.parseArrow());
        } while (this.match(TokenType.COMMA) || this.match(TokenType.SEMICOLON));
      }
      this.consume(TokenType.RPAREN);
    } else {
      if (funcName === "min" || funcName === "max") {
        return { type: "identifier", name: "\\" + funcName };
      }
      args.push(this.parsePostfix());
    }

    if (funcName === "vec" || funcName === "vector") {
      return { type: "vector", target: args[0] || { type: "identifier", name: "" } };
    }

    if (funcName === "abs") {
      return { type: "abs", expr: args[0] || { type: "identifier", name: "" } };
    }

    return { type: "function", name: funcName, args };
  }

  match(...types) {
    for (const type of types) {
      if (this.check(type)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  check(type) {
    if (this.isAtEnd()) return false;
    return this.peek().type === type;
  }

  advance() {
    if (!this.isAtEnd()) this.current++;
    return this.previous();
  }

  isAtEnd() {
    return this.peek().type === TokenType.EOF;
  }

  peek() {
    return this.tokens[this.current] || { type: TokenType.EOF, value: "", pos: 0 };
  }

  previous() {
    return this.tokens[this.current - 1];
  }

  consume(type) {
    if (this.check(type)) return this.advance();
    return { type, value: "", pos: this.peek().pos };
  }
}

class LatexEmitter {
  constructor(options = {}) {
    this.options = {
      useDfrac: options.useDfrac ?? true,
      autoDx: options.autoDx ?? true,
      inline: options.inline ?? true,
    };
  }

  emit(node) {
    return this.emitNode(node, 0);
  }

  emitNode(node, depth = 0) {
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

  emitFunction(node, depth) {
    const fn = node.name.toLowerCase();
    const args = node.args;

    if (fn === "sqrt") {
      const inner = args[0] ? this.emitNode(args[0], depth + 1) : "";
      return `\\sqrt{${inner}}`;
    }

    if (fn === "root" && args.length >= 2) {
      const deg = this.emitNode(args[0], depth + 1);
      const inner = this.emitNode(args[1], depth + 1);
      return `\\sqrt[${deg}]{${inner}}`;
    }
    if (fn === "cbrt") {
      const inner = args[0] ? this.emitNode(args[0], depth + 1) : "";
      return `\\sqrt[3]{${inner}}`;
    }

    if (fn === "log") {
      if (args.length >= 2) {
        const base = this.emitNode(args[0], depth + 1);
        const val = this.emitNode(args[1], depth + 1);
        return `\\log_{${base}}(${val})`;
      }
      const val = args[0] ? this.emitNode(args[0], depth + 1) : "";
      return `\\log(${val})`;
    }

    if (fn === "ln" || fn === "lg") {
      const val = args[0] ? this.emitNode(args[0], depth + 1) : "";
      return `\\${fn}(${val})`;
    }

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

    if (fn === "sum") {
      if (args.length >= 3) {
        const from = this.emitNode(args[0], depth + 1);
        const to = this.emitNode(args[1], depth + 1);
        const expr = this.emitNode(args[2], depth);
        return `\\sum_{${from}}^{${to}} ${expr}`;
      }
      return "\\sum";
    }

    if (KNOWN_FUNCTIONS[fn]) {
      const latexCmd = KNOWN_FUNCTIONS[fn];
      const argStr = args.map((a) => this.emitNode(a, depth + 1)).join(", ");
      return `${latexCmd}(${argStr})`;
    }

    const argStr = args.map((a) => this.emitNode(a, depth + 1)).join(", ");
    return `${node.name}(${argStr})`;
  }

  formatDifferential(expr) {
    return expr.replace(/(\s*)(d[xytuvwz])\b/g, " \\, $2");
  }

  needsParensForBase(node) {
    return node.type === "binary" || node.type === "relation";
  }

  containsTallElement(node) {
    if (!node) return false;
    if (node.type === "fraction") return true;
    if (node.type === "function" && (node.name === "int" || node.name === "sum" || node.name === "lim")) return true;
    if (node.type === "binary") return this.containsTallElement(node.left) || this.containsTallElement(node.right);
    if (node.type === "group") return this.containsTallElement(node.expr);
    return false;
  }
}

function findBalanced(str, openIdx, openChar = "(", closeChar = ")") {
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

function compileRawMathToLatex(rawExpr, options = {}) {
  if (!rawExpr || typeof rawExpr !== "string") return "";

  const trimmed = rawExpr.trim();
  if (!trimmed) return "";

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
    if (wasDisplay) return `$$${cleanInput}$$`;
    if (wasInline) return `$${cleanInput}$`;
    return cleanInput;
  }
}

function compileMathInText(content) {
  if (!content || typeof content !== "string") return content;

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
    let match;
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
            const hasMathOp = (s) => /[\+\-\*\^\_\\]|\b(sqrt|root|log|cbrt)\b|\d/.test(s);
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

module.exports = {
  TokenType,
  KNOWN_FUNCTIONS,
  GREEK_AND_SYMBOLS,
  MathLexer,
  MathParser,
  LatexEmitter,
  compileRawMathToLatex,
  compileMathInText,
};
