/**
 * Lexer (Tokenizer) for Mathematical Expressions
 */

import { Token, TokenType, KNOWN_FUNCTIONS, GREEK_AND_SYMBOLS } from "./tokens";

export class MathLexer {
  private input: string;
  private pos: number = 0;
  private len: number = 0;

  constructor(input: string) {
    this.input = input;
    this.len = input.length;
  }

  public tokenize(): Token[] {
    const tokens: Token[] = [];

    while (this.pos < this.len) {
      this.skipWhitespace();
      if (this.pos >= this.len) break;

      const ch = this.input[this.pos];
      const startPos = this.pos;

      // 1. Numbers: integer or decimal (e.g. 123, 3.14)
      if (this.isDigit(ch) || (ch === "." && this.isDigit(this.peek(1)))) {
        const numStr = this.readNumber();
        tokens.push({ type: TokenType.NUMBER, value: numStr, pos: startPos });
        continue;
      }

      // 2. Multi-character arrows & relations:
      // <=>, =>, ->, !=, <=, >=, ==, +-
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

      // 3. Single-character relations & symbols: =, <, >
      if (ch === "=" || ch === "<" || ch === ">") {
        this.pos++;
        tokens.push({ type: TokenType.RELATION, value: ch, pos: startPos });
        continue;
      }

      // 4. Identifiers & Words (variables, functions, greek symbols):
      if (this.isAlpha(ch)) {
        let name = this.readIdentifier();

        // Check for primes (e.g. f'(x), u''(x))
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

      // Fallback: unrecognized character as identifier or skip
      this.pos++;
      tokens.push({ type: TokenType.IDENTIFIER, value: ch, pos: startPos });
    }

    tokens.push({ type: TokenType.EOF, value: "", pos: this.pos });
    return tokens;
  }

  private skipWhitespace(): void {
    while (this.pos < this.len && /\s/.test(this.input[this.pos])) {
      this.pos++;
    }
  }

  private isDigit(ch: string): boolean {
    return ch >= "0" && ch <= "9";
  }

  private isAlpha(ch: string): boolean {
    return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z");
  }

  private peek(offset: number = 0): string {
    const target = this.pos + offset;
    return target < this.len ? this.input[target] : "";
  }

  private readNumber(): string {
    let result = "";
    while (this.pos < this.len && (this.isDigit(this.input[this.pos]) || this.input[this.pos] === ".")) {
      result += this.input[this.pos];
      this.pos++;
    }
    return result;
  }

  private readIdentifier(): string {
    let result = "";
    while (
      this.pos < this.len &&
      (this.isAlpha(this.input[this.pos]) || this.isDigit(this.input[this.pos]))
    ) {
      result += this.input[this.pos];
      this.pos++;
    }
    return result;
  }
}
