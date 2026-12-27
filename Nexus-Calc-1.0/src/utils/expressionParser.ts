import { AngleMode, EvaluationResult } from '../types';
import { cleanPrecision, formatNumber } from './numberFormatter';

// Math constants
export const CONSTANTS = {
  PI: Math.PI,
  E: Math.E,
  PHI: (1 + Math.sqrt(5)) / 2, // 1.618033988749895
  TAU: Math.PI * 2, // 6.283185307179586
};

// Factorial calculation with safety check
export function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error('Factorial requires a non-negative integer');
  }
  if (n > 170) {
    throw new Error('Overflow: Factorial result too large (n > 170)');
  }
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

// Permutations: nPr = n! / (n - r)!
export function permutations(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('nPr requires non-negative integers where n >= r');
  }
  if (n > 170) {
    // Calculate via cancellation
    let res = 1;
    for (let i = n; i > n - r; i--) {
      res *= i;
    }
    return res;
  }
  return factorial(n) / factorial(n - r);
}

// Combinations: nCr = n! / (r! * (n - r)!)
export function combinations(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('nCr requires non-negative integers where n >= r');
  }
  if (r === 0 || r === n) return 1;
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return Math.round(res);
}

export type TokenType =
  | 'NUMBER'
  | 'IDENTIFIER'
  | 'OPERATOR'
  | 'LPAREN'
  | 'RPAREN'
  | 'COMMA'
  | 'POSTFIX_OP';

export interface Token {
  type: TokenType;
  value: string;
  pos: number;
}

/**
 * Normalize human/display mathematical expressions into standard parseable format
 */
export function normalizeExpression(expr: string): string {
  let res = expr;

  // Replace unicode symbols
  res = res.replace(/×/g, '*');
  res = res.replace(/÷/g, '/');
  res = res.replace(/−/g, '-');
  res = res.replace(/–/g, '-');
  res = res.replace(/π/g, 'pi');
  res = res.replace(/φ/g, 'phi');
  res = res.replace(/τ/g, 'tau');
  res = res.replace(/√/g, 'sqrt');
  res = res.replace(/∛/g, 'cbrt');
  res = res.replace(/sin⁻¹/g, 'asin');
  res = res.replace(/cos⁻¹/g, 'acos');
  res = res.replace(/tan⁻¹/g, 'atan');
  res = res.replace(/²/g, '^2');
  res = res.replace(/³/g, '^3');
  res = res.replace(/mod/gi, '%');
  res = res.replace(/nCr/gi, ' nCr ');
  res = res.replace(/nPr/gi, ' nPr ');

  return res.trim();
}

/**
 * Tokenizes the expression
 */
export function tokenize(expr: string): Token[] {
  const normalized = normalizeExpression(expr);
  const tokens: Token[] = [];
  let i = 0;

  while (i < normalized.length) {
    const char = normalized[i];

    // Skip whitespace
    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // Numbers (including decimals and scientific notation like 1.5e6)
    if (/\d/.test(char) || (char === '.' && i + 1 < normalized.length && /\d/.test(normalized[i + 1]))) {
      let numStr = '';
      const startPos = i;
      while (i < normalized.length && (/\d/.test(normalized[i]) || normalized[i] === '.')) {
        numStr += normalized[i];
        i++;
      }
      // Check for scientific notation exponent like 1e5 or 2.5e-3
      if (
        i < normalized.length &&
        (normalized[i] === 'e' || normalized[i] === 'E') &&
        i + 1 < normalized.length &&
        (/\d/.test(normalized[i + 1]) ||
          ((normalized[i + 1] === '+' || normalized[i + 1] === '-') &&
            i + 2 < normalized.length &&
            /\d/.test(normalized[i + 2])))
      ) {
        numStr += normalized[i]; // 'e'
        i++;
        if (normalized[i] === '+' || normalized[i] === '-') {
          numStr += normalized[i];
          i++;
        }
        while (i < normalized.length && /\d/.test(normalized[i])) {
          numStr += normalized[i];
          i++;
        }
      }

      tokens.push({ type: 'NUMBER', value: numStr, pos: startPos });
      continue;
    }

    // Factorial postfix '!'
    if (char === '!') {
      tokens.push({ type: 'POSTFIX_OP', value: '!', pos: i });
      i++;
      continue;
    }

    // Parentheses & comma
    if (char === '(') {
      tokens.push({ type: 'LPAREN', value: '(', pos: i });
      i++;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: 'RPAREN', value: ')', pos: i });
      i++;
      continue;
    }
    if (char === ',') {
      tokens.push({ type: 'COMMA', value: ',', pos: i });
      i++;
      continue;
    }

    // Standard binary/unary operators: +, -, *, /, ^, %
    if (['+', '-', '*', '/', '^', '%'].includes(char)) {
      tokens.push({ type: 'OPERATOR', value: char, pos: i });
      i++;
      continue;
    }

    // Identifiers (functions, constants, nCr, nPr)
    if (/[a-zA-Z_]/.test(char)) {
      let idStr = '';
      const startPos = i;
      while (i < normalized.length && /[a-zA-Z0-9_]/.test(normalized[i])) {
        idStr += normalized[i];
        i++;
      }

      // Check if it is nCr or nPr operator
      if (idStr.toLowerCase() === 'ncr') {
        tokens.push({ type: 'OPERATOR', value: 'nCr', pos: startPos });
      } else if (idStr.toLowerCase() === 'npr') {
        tokens.push({ type: 'OPERATOR', value: 'nPr', pos: startPos });
      } else {
        tokens.push({ type: 'IDENTIFIER', value: idStr, pos: startPos });
      }
      continue;
    }

    throw new Error(`Unexpected character: '${char}' at position ${i + 1}`);
  }

  // Insert implicit multiplication:
  // e.g. 2(3) -> 2*(3), (2)(3) -> (2)*(3), 2pi -> 2*pi, 5sin(90) -> 5*sin(90), 5! 2 -> 5! * 2
  const enrichedTokens: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    enrichedTokens.push(curr);

    if (idx < tokens.length - 1) {
      const next = tokens[idx + 1];
      const currIsOperand =
        curr.type === 'NUMBER' ||
        curr.type === 'RPAREN' ||
        curr.type === 'POSTFIX_OP' ||
        (curr.type === 'IDENTIFIER' && ['pi', 'e', 'phi', 'tau'].includes(curr.value.toLowerCase()));

      const nextIsOperand =
        next.type === 'NUMBER' ||
        next.type === 'LPAREN' ||
        next.type === 'IDENTIFIER';

      if (currIsOperand && nextIsOperand) {
        enrichedTokens.push({ type: 'OPERATOR', value: '*', pos: curr.pos });
      }
    }
  }

  return enrichedTokens;
}

/**
 * Safe Recursive Descent Parser & Evaluator
 */
export class SafeMathEvaluator {
  private tokens: Token[] = [];
  private current = 0;
  private angleMode: AngleMode = 'DEG';

  constructor(angleMode: AngleMode = 'DEG') {
    this.angleMode = angleMode;
  }

  public setAngleMode(mode: AngleMode) {
    this.angleMode = mode;
  }

  public evaluate(expr: string): number {
    if (!expr || expr.trim() === '') {
      throw new Error('Expression is empty');
    }

    this.tokens = tokenize(expr);
    this.current = 0;

    if (this.tokens.length === 0) {
      throw new Error('Expression is empty');
    }

    const result = this.parseExpression();

    if (this.current < this.tokens.length) {
      throw new Error(
        `Unexpected token '${this.tokens[this.current].value}' at position ${
          this.tokens[this.current].pos + 1
        }`
      );
    }

    if (isNaN(result)) {
      throw new Error('Calculation resulted in NaN');
    }

    return cleanPrecision(result);
  }

  private peek(): Token | undefined {
    return this.tokens[this.current];
  }

  private match(...expectedValues: string[]): boolean {
    const token = this.peek();
    if (!token) return false;
    if (expectedValues.includes(token.value)) {
      this.current++;
      return true;
    }
    return false;
  }

  private consume(type: TokenType, expectedValue?: string): Token {
    const token = this.peek();
    if (!token || token.type !== type || (expectedValue && token.value !== expectedValue)) {
      throw new Error(
        `Expected ${expectedValue || type} but got ${token ? `'${token.value}'` : 'end of expression'}`
      );
    }
    this.current++;
    return token;
  }

  // Precedence levels:
  // 1. parseExpression: + , -
  // 2. parseTerm: * , / , % , mod
  // 3. parseCombinatorics: nCr, nPr
  // 4. parsePower: ^ (right-associative)
  // 5. parseUnary: unary +, unary -
  // 6. parsePostfix: !
  // 7. parsePrimary: numbers, constants, parentheses, functions

  private parseExpression(): number {
    let left = this.parseTerm();

    while (this.peek() && (this.peek()?.value === '+' || this.peek()?.value === '-')) {
      const op = this.peek()!.value;
      this.current++;
      const right = this.parseTerm();
      if (op === '+') {
        left += right;
      } else {
        left -= right;
      }
    }

    return left;
  }

  private parseTerm(): number {
    let left = this.parseCombinatorics();

    while (
      this.peek() &&
      (this.peek()?.value === '*' || this.peek()?.value === '/' || this.peek()?.value === '%')
    ) {
      const op = this.peek()!.value;
      this.current++;
      const right = this.parseCombinatorics();
      if (op === '*') {
        left *= right;
      } else if (op === '/') {
        if (Math.abs(right) < 1e-15) {
          throw new Error('Cannot divide by zero');
        }
        left /= right;
      } else if (op === '%') {
        if (Math.abs(right) < 1e-15) {
          throw new Error('Cannot modulo by zero');
        }
        left = left % right;
      }
    }

    return left;
  }

  private parseCombinatorics(): number {
    let left = this.parsePower();

    while (
      this.peek() &&
      (this.peek()?.value === 'nCr' || this.peek()?.value === 'nPr')
    ) {
      const op = this.peek()!.value;
      this.current++;
      const right = this.parsePower();
      if (op === 'nCr') {
        left = combinations(left, right);
      } else {
        left = permutations(left, right);
      }
    }

    return left;
  }

  private parsePower(): number {
    const base = this.parseUnary();

    if (this.peek() && this.peek()?.value === '^') {
      this.current++;
      // Exponentiation is right-associative
      const exponent = this.parsePower();
      if (base < 0 && !Number.isInteger(exponent)) {
        throw new Error('Invalid: Negative base with fractional exponent');
      }
      return Math.pow(base, exponent);
    }

    return base;
  }

  private parseUnary(): number {
    if (this.peek() && (this.peek()?.value === '+' || this.peek()?.value === '-')) {
      const op = this.peek()!.value;
      this.current++;
      const val = this.parseUnary();
      return op === '-' ? -val : val;
    }

    return this.parsePostfix();
  }

  private parsePostfix(): number {
    let val = this.parsePrimary();

    while (this.peek() && this.peek()?.type === 'POSTFIX_OP' && this.peek()?.value === '!') {
      this.current++;
      val = factorial(val);
    }

    return val;
  }

  private parsePrimary(): number {
    const token = this.peek();

    if (!token) {
      throw new Error('Unexpected end of expression');
    }

    // Number literal
    if (token.type === 'NUMBER') {
      this.current++;
      const parsed = parseFloat(token.value);
      if (isNaN(parsed)) {
        throw new Error(`Invalid number literal: '${token.value}'`);
      }
      return parsed;
    }

    // Parenthesized expression: ( expr )
    if (token.type === 'LPAREN') {
      this.current++;
      const val = this.parseExpression();
      this.consume('RPAREN', ')');
      return val;
    }

    // Identifiers: Constants or Functions
    if (token.type === 'IDENTIFIER') {
      this.current++;
      const name = token.value.toLowerCase();

      // Check constants
      if (name === 'pi') return CONSTANTS.PI;
      if (name === 'e') return CONSTANTS.E;
      if (name === 'phi') return CONSTANTS.PHI;
      if (name === 'tau') return CONSTANTS.TAU;

      // Function call: func(arg1, arg2...)
      // Support function calls both with parentheses func(x) or implicit func x
      if (this.peek() && this.peek()?.type === 'LPAREN') {
        this.current++; // consume '('
        const args: number[] = [];

        if (this.peek() && this.peek()?.type !== 'RPAREN') {
          args.push(this.parseExpression());
          while (this.match(',')) {
            args.push(this.parseExpression());
          }
        }
        this.consume('RPAREN', ')');

        return this.executeFunction(name, args);
      } else {
        // Allow unary function without paren if followed by number or unary: e.g. sin 90 -> sin(90), sqrt 16 -> sqrt(16)
        const nextVal = this.parseUnary();
        return this.executeFunction(name, [nextVal]);
      }
    }

    throw new Error(`Unexpected token: '${token.value}' at position ${token.pos + 1}`);
  }

  private executeFunction(name: string, args: number[]): number {
    const x = args[0];
    const y = args[1];

    const toRadians = (deg: number) => (deg * Math.PI) / 180;
    const toDegrees = (rad: number) => (rad * 180) / Math.PI;

    switch (name) {
      // Trigonometry
      case 'sin': {
        const rad = this.angleMode === 'DEG' ? toRadians(x) : x;
        // Fix sin(180 deg) = 0
        if (this.angleMode === 'DEG' && x % 180 === 0) return 0;
        return Math.sin(rad);
      }
      case 'cos': {
        const rad = this.angleMode === 'DEG' ? toRadians(x) : x;
        // Fix cos(90 deg) = 0, cos(270 deg) = 0
        if (this.angleMode === 'DEG' && (x - 90) % 180 === 0) return 0;
        return Math.cos(rad);
      }
      case 'tan': {
        if (this.angleMode === 'DEG' && (x - 90) % 180 === 0) {
          throw new Error(`tan(${x}°) is undefined (asymptote)`);
        }
        const rad = this.angleMode === 'DEG' ? toRadians(x) : x;
        const res = Math.tan(rad);
        if (Math.abs(res) > 1e14) throw new Error(`tan(${x}) is undefined (asymptote)`);
        return res;
      }
      case 'cot': {
        if (this.angleMode === 'DEG' && x % 180 === 0) {
          throw new Error(`cot(${x}°) is undefined`);
        }
        const rad = this.angleMode === 'DEG' ? toRadians(x) : x;
        const tanVal = Math.tan(rad);
        if (Math.abs(tanVal) < 1e-15) throw new Error(`cot(${x}) is undefined`);
        return 1 / tanVal;
      }
      case 'sec': {
        if (this.angleMode === 'DEG' && (x - 90) % 180 === 0) {
          throw new Error(`sec(${x}°) is undefined`);
        }
        const rad = this.angleMode === 'DEG' ? toRadians(x) : x;
        const cosVal = Math.cos(rad);
        if (Math.abs(cosVal) < 1e-15) throw new Error(`sec(${x}) is undefined`);
        return 1 / cosVal;
      }
      case 'csc': {
        if (this.angleMode === 'DEG' && x % 180 === 0) {
          throw new Error(`csc(${x}°) is undefined`);
        }
        const rad = this.angleMode === 'DEG' ? toRadians(x) : x;
        const sinVal = Math.sin(rad);
        if (Math.abs(sinVal) < 1e-15) throw new Error(`csc(${x}) is undefined`);
        return 1 / sinVal;
      }

      // Inverse Trigonometry
      case 'asin':
      case 'arcsin': {
        if (x < -1 || x > 1) {
          throw new Error('asin argument must be between -1 and 1');
        }
        const rad = Math.asin(x);
        return this.angleMode === 'DEG' ? toDegrees(rad) : rad;
      }
      case 'acos':
      case 'arccos': {
        if (x < -1 || x > 1) {
          throw new Error('acos argument must be between -1 and 1');
        }
        const rad = Math.acos(x);
        return this.angleMode === 'DEG' ? toDegrees(rad) : rad;
      }
      case 'atan':
      case 'arctan': {
        const rad = Math.atan(x);
        return this.angleMode === 'DEG' ? toDegrees(rad) : rad;
      }
      case 'acot': {
        const rad = Math.PI / 2 - Math.atan(x);
        return this.angleMode === 'DEG' ? toDegrees(rad) : rad;
      }
      case 'asec': {
        if (Math.abs(x) < 1) throw new Error('asec requires |x| >= 1');
        const rad = Math.acos(1 / x);
        return this.angleMode === 'DEG' ? toDegrees(rad) : rad;
      }
      case 'acsc': {
        if (Math.abs(x) < 1) throw new Error('acsc requires |x| >= 1');
        const rad = Math.asin(1 / x);
        return this.angleMode === 'DEG' ? toDegrees(rad) : rad;
      }

      // Hyperbolics
      case 'sinh':
        return Math.sinh(x);
      case 'cosh':
        return Math.cosh(x);
      case 'tanh':
        return Math.tanh(x);
      case 'asinh':
        return Math.asinh(x);
      case 'acosh':
        if (x < 1) throw new Error('acosh argument must be >= 1');
        return Math.acosh(x);
      case 'atanh':
        if (x <= -1 || x >= 1) throw new Error('atanh argument must be between -1 and 1');
        return Math.atanh(x);

      // Logarithms
      case 'log':
      case 'log10':
        if (x <= 0) throw new Error('Domain error: log(x) requires x > 0');
        return Math.log10(x);
      case 'ln':
        if (x <= 0) throw new Error('Domain error: ln(x) requires x > 0');
        return Math.log(x);
      case 'log2':
        if (x <= 0) throw new Error('Domain error: log2(x) requires x > 0');
        return Math.log2(x);

      // Powers and Exponentials
      case 'exp':
        return Math.exp(x);
      case 'sqr':
        return x * x;
      case 'cube':
        return x * x * x;

      // Roots
      case 'sqrt':
        if (x < 0) throw new Error('Invalid input: Square root of negative number');
        return Math.sqrt(x);
      case 'cbrt':
        return Math.cbrt(x);
      case 'nthroot':
      case 'root': {
        const n = args.length > 1 ? x : 2;
        const val = args.length > 1 ? y : x;
        if (n === 0) throw new Error('0th root is undefined');
        if (val < 0 && n % 2 === 0) {
          throw new Error('Invalid input: Even root of negative number');
        }
        if (val < 0) return -Math.pow(-val, 1 / n);
        return Math.pow(val, 1 / n);
      }

      // Abs & Utilities
      case 'abs':
        return Math.abs(x);
      case 'inv':
        if (Math.abs(x) < 1e-15) throw new Error('Cannot divide by zero (1/x)');
        return 1 / x;
      case 'round':
        return Math.round(x);
      case 'floor':
        return Math.floor(x);
      case 'ceil':
        return Math.ceil(x);
      case 'fact':
        return factorial(x);

      // Combinatorics functions
      case 'ncr':
      case 'comb':
        if (args.length < 2) throw new Error('nCr requires 2 arguments: nCr(n, r)');
        return combinations(x, y);
      case 'npr':
      case 'perm':
        if (args.length < 2) throw new Error('nPr requires 2 arguments: nPr(n, r)');
        return permutations(x, y);

      default:
        throw new Error(`Unknown function: '${name}'`);
    }
  }
}

/**
 * High level calculation evaluator
 */
export function calculateExpression(
  expression: string,
  angleMode: AngleMode = 'DEG'
): EvaluationResult {
  try {
    const evaluator = new SafeMathEvaluator(angleMode);
    const num = evaluator.evaluate(expression);
    const formatted = formatNumber(num, 'auto');
    return {
      success: true,
      result: num,
      formattedResult: formatted,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Invalid expression',
    };
  }
}
