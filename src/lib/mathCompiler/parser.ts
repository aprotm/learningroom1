/**
 * Recursive Descent Precedence Parser for Mathematical Expressions
 */

import { Token, TokenType, GREEK_AND_SYMBOLS } from "./tokens";
import {
  ASTNode,
  NumberNode,
  IdentifierNode,
  SymbolNode,
  BinaryOpNode,
  UnaryOpNode,
  FractionNode,
  PowerNode,
  SubscriptNode,
  FunctionCallNode,
  GroupNode,
  AbsoluteNode,
  VectorNode,
  RelationNode,
  ArrowNode,
  ImplicitMulNode,
} from "./ast";

export class MathParser {
  private tokens: Token[];
  private current: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  public parse(): ASTNode {
    if (this.isAtEnd()) {
      return { type: "identifier", name: "" };
    }
    const node = this.parseArrow();
    return node;
  }

  // Level 1: Arrows (->, =>, <=>)
  private parseArrow(): ASTNode {
    let expr = this.parseRelation();

    while (this.match(TokenType.ARROW)) {
      const op = this.previous().value;
      const right = this.parseRelation();
      expr = {
        type: "arrow",
        op,
        left: expr,
        right,
      } as ArrowNode;
    }

    return expr;
  }

  // Level 2: Relations (=, <, >, <=, >=, !=)
  private parseRelation(): ASTNode {
    let expr = this.parseAddSub();

    while (this.match(TokenType.RELATION)) {
      const op = this.previous().value;
      const right = this.parseAddSub();
      expr = {
        type: "relation",
        op,
        left: expr,
        right,
      } as RelationNode;
    }

    return expr;
  }

  // Level 3: Addition & Subtraction (+, -)
  private parseAddSub(): ASTNode {
    let expr = this.parseMulDiv();

    while (this.check(TokenType.OPERATOR) && (this.peek().value === "+" || this.peek().value === "-")) {
      this.advance();
      const op = this.previous().value as "+" | "-";
      const right = this.parseMulDiv();
      expr = {
        type: "binary",
        op,
        left: expr,
        right,
      } as BinaryOpNode;
    }

    return expr;
  }

  // Level 4: Multiplication, Division (/ -> Fraction), and Implicit Multiplication
  private parseMulDiv(): ASTNode {
    let expr = this.parseUnary();

    while (true) {
      // Explicit division / -> creates FractionNode
      if (this.match(TokenType.SLASH)) {
        const right = this.parseUnary();
        // If expr is a group (e.g. (x+1)/(x-1)), unwrap group for fraction cleanly
        const num = expr.type === "group" ? expr.expr : expr;
        const denom = right.type === "group" ? right.expr : right;
        expr = {
          type: "fraction",
          numerator: num,
          denominator: denom,
        } as FractionNode;
        continue;
      }

      // Explicit multiplication *
      if (this.check(TokenType.OPERATOR) && this.peek().value === "*") {
        this.advance();
        const right = this.parseUnary();
        expr = {
          type: "binary",
          op: "*",
          left: expr,
          right,
        } as BinaryOpNode;
        continue;
      }

      // Implicit multiplication: 2x, 3(x+1), x y, (a)(b)
      if (this.canStartImplicitMul()) {
        const right = this.parseUnary();
        expr = {
          type: "implicit_mul",
          left: expr,
          right,
        } as ImplicitMulNode;
        continue;
      }

      break;
    }

    return expr;
  }

  private canStartImplicitMul(): boolean {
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

  // Level 5: Unary (+, -)
  private parseUnary(): ASTNode {
    if (this.check(TokenType.OPERATOR) && (this.peek().value === "+" || this.peek().value === "-")) {
      this.advance();
      const op = this.previous().value as "+" | "-";
      const operand = this.parsePostfix();
      return {
        type: "unary",
        op,
        operand,
      } as UnaryOpNode;
    }

    return this.parsePostfix();
  }

  // Level 6: Postfix (Power ^ and Subscript _)
  private parsePostfix(): ASTNode {
    let expr = this.parsePrimary();

    while (true) {
      if (this.match(TokenType.CARET)) {
        const exponent = this.parsePrimary();
        const cleanExp = exponent.type === "group" ? exponent.expr : exponent;
        expr = {
          type: "power",
          base: expr,
          exponent: cleanExp,
        } as PowerNode;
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
          } as SubscriptNode;
          continue;
        }

        const sub = this.parsePrimary();
        const cleanSub = sub.type === "group" ? sub.expr : sub;
        expr = {
          type: "subscript",
          base: expr,
          sub: cleanSub,
        } as SubscriptNode;
        continue;
      }

      break;
    }

    return expr;
  }

  // Level 7: Primaries (Numbers, Identifiers, Functions, Groups, Absolute |...|)
  private parsePrimary(): ASTNode {
    // Number
    if (this.match(TokenType.NUMBER)) {
      return { type: "number", value: this.previous().value } as NumberNode;
    }

    // Special Greek & Math symbols
    if (this.match(TokenType.SPECIAL_SYMBOL)) {
      const raw = this.previous().value;
      const latex = GREEK_AND_SYMBOLS[raw] || GREEK_AND_SYMBOLS[raw.toLowerCase()] || raw;
      return { type: "symbol", latex, raw } as SymbolNode;
    }

    // Function calls
    if (this.match(TokenType.FUNCTION)) {
      const funcName = this.previous().value;
      return this.parseFunctionCall(funcName);
    }

    // Identifier / Variable
    if (this.match(TokenType.IDENTIFIER)) {
      const name = this.previous().value;

      // Special check: if identifier is immediately followed by '(', e.g. f(x), u(x), g(x^2)
      if (this.check(TokenType.LPAREN)) {
        return this.parseFunctionCall(name);
      }

      return { type: "identifier", name } as IdentifierNode;
    }

    // Parentheses ( ... )
    if (this.match(TokenType.LPAREN)) {
      const inner = this.parseArrow();
      this.consume(TokenType.RPAREN, "Expected ')' after expression");
      return { type: "group", expr: inner, delimiter: "paren" } as GroupNode;
    }

    // Brackets [ ... ]
    if (this.match(TokenType.LBRACKET)) {
      const inner = this.parseArrow();
      this.consume(TokenType.RBRACKET, "Expected ']' after expression");
      return { type: "group", expr: inner, delimiter: "bracket" } as GroupNode;
    }

    // Braces { ... }
    if (this.match(TokenType.LBRACE)) {
      const inner = this.parseArrow();
      this.consume(TokenType.RBRACE, "Expected '}' after expression");
      return { type: "group", expr: inner, delimiter: "brace" } as GroupNode;
    }

    // Absolute value | ... |
    if (this.match(TokenType.PIPE)) {
      const inner = this.parseArrow();
      this.consume(TokenType.PIPE, "Expected closing '|' for absolute value");
      return { type: "abs", expr: inner } as AbsoluteNode;
    }

    // Fallback: advance and return empty identifier to prevent infinite loops
    if (!this.isAtEnd()) {
      const val = this.advance().value;
      return { type: "identifier", name: val };
    }

    return { type: "identifier", name: "" };
  }

  private parseFunctionCall(funcName: string): ASTNode {
    const args: ASTNode[] = [];

    // Check if arguments are in parentheses: func(arg1, arg2, ...)
    if (this.match(TokenType.LPAREN)) {
      if (!this.check(TokenType.RPAREN)) {
        do {
          args.push(this.parseArrow());
        } while (this.match(TokenType.COMMA) || this.match(TokenType.SEMICOLON));
      }
      this.consume(TokenType.RPAREN, `Expected ')' after function arguments for '${funcName}'`);
    } else {
      // If func is min/max without parens, do not greedily consume operators
      if (funcName === "min" || funcName === "max") {
        return { type: "identifier", name: "\\" + funcName } as IdentifierNode;
      }
      // No parentheses, e.g. sqrt x or sin x
      args.push(this.parsePostfix());
    }

    // Vector shorthand: vec(AB)
    if (funcName === "vec" || funcName === "vector") {
      return {
        type: "vector",
        target: args[0] || { type: "identifier", name: "" },
      } as VectorNode;
    }

    // Abs shorthand: abs(x)
    if (funcName === "abs") {
      return {
        type: "abs",
        expr: args[0] || { type: "identifier", name: "" },
      } as AbsoluteNode;
    }

    return {
      type: "function",
      name: funcName,
      args,
    } as FunctionCallNode;
  }

  private match(...types: TokenType[]): boolean {
    for (const type of types) {
      if (this.check(type)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  private check(type: TokenType): boolean {
    if (this.isAtEnd()) return false;
    return this.peek().type === type;
  }

  private advance(): Token {
    if (!this.isAtEnd()) this.current++;
    return this.previous();
  }

  private isAtEnd(): boolean {
    return this.peek().type === TokenType.EOF;
  }

  private peek(): Token {
    return this.tokens[this.current] || { type: TokenType.EOF, value: "", pos: 0 };
  }

  private previous(): Token {
    return this.tokens[this.current - 1];
  }

  private consume(type: TokenType, errorMessage: string): Token {
    if (this.check(type)) return this.advance();
    // Soft error handling: don't throw, just recover to avoid breaking student pages
    return { type, value: "", pos: this.peek().pos };
  }
}
