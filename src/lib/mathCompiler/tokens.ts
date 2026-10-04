/**
 * Token definitions and mathematical dictionaries for Math Compiler Engine
 */

export const TokenType = {
  NUMBER: "NUMBER",
  IDENTIFIER: "IDENTIFIER",
  FUNCTION: "FUNCTION",
  OPERATOR: "OPERATOR",
  RELATION: "RELATION",
  ARROW: "ARROW",
  SPECIAL_SYMBOL: "SPECIAL_SYMBOL",
  LPAREN: "LPAREN",       // (
  RPAREN: "RPAREN",       // )
  LBRACKET: "LBRACKET",   // [
  RBRACKET: "RBRACKET",   // ]
  LBRACE: "LBRACE",       // {
  RBRACE: "RBRACE",       // }
  PIPE: "PIPE",           // |
  COMMA: "COMMA",         // ,
  SEMICOLON: "SEMICOLON", // ;
  UNDERSCORE: "UNDERSCORE", // _
  CARET: "CARET",         // ^ or **
  SLASH: "SLASH",         // /
  EOF: "EOF",
} as const;

export type TokenType = (typeof TokenType)[keyof typeof TokenType];

export interface Token {
  type: TokenType;
  value: string;
  pos: number;
}

/**
 * Standard Mathematical Functions recognized by the compiler
 */
export const KNOWN_FUNCTIONS: Record<string, string> = {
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

/**
 * Greek letters and special symbols conversion
 */
export const GREEK_AND_SYMBOLS: Record<string, string> = {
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
