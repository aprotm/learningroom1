/**
 * Abstract Syntax Tree (AST) node definitions for Mathematical Expressions
 */

export type ASTNode =
  | NumberNode
  | IdentifierNode
  | SymbolNode
  | BinaryOpNode
  | UnaryOpNode
  | FractionNode
  | PowerNode
  | SubscriptNode
  | FunctionCallNode
  | GroupNode
  | AbsoluteNode
  | VectorNode
  | RelationNode
  | ArrowNode
  | ImplicitMulNode
  | ListNode;

export interface NumberNode {
  type: "number";
  value: string;
}

export interface IdentifierNode {
  type: "identifier";
  name: string;
}

export interface SymbolNode {
  type: "symbol";
  latex: string;
  raw: string;
}

export interface BinaryOpNode {
  type: "binary";
  op: "+" | "-" | "*" | "/";
  left: ASTNode;
  right: ASTNode;
}

export interface UnaryOpNode {
  type: "unary";
  op: "+" | "-";
  operand: ASTNode;
}

export interface FractionNode {
  type: "fraction";
  numerator: ASTNode;
  denominator: ASTNode;
}

export interface PowerNode {
  type: "power";
  base: ASTNode;
  exponent: ASTNode;
}

export interface SubscriptNode {
  type: "subscript";
  base: ASTNode;
  sub: ASTNode;
}

export interface FunctionCallNode {
  type: "function";
  name: string;
  args: ASTNode[];
}

export interface GroupNode {
  type: "group";
  expr: ASTNode;
  delimiter: "paren" | "bracket" | "brace";
}

export interface AbsoluteNode {
  type: "abs";
  expr: ASTNode;
}

export interface VectorNode {
  type: "vector";
  target: ASTNode;
}

export interface RelationNode {
  type: "relation";
  op: string; // =, <, >, <=, >=, !=
  left: ASTNode;
  right: ASTNode;
}

export interface ArrowNode {
  type: "arrow";
  op: string; // ->, =>, <=>
  left: ASTNode;
  right: ASTNode;
}

export interface ImplicitMulNode {
  type: "implicit_mul";
  left: ASTNode;
  right: ASTNode;
}

export interface ListNode {
  type: "list";
  elements: ASTNode[];
}
