import { CalculatorButtonDef } from '../types';

export const BASIC_BUTTONS: CalculatorButtonDef[] = [
  { id: 'ac', label: 'AC', value: 'AC', action: 'clear', category: 'action', variant: 'action', shortcut: 'Esc' },
  { id: 'ce', label: 'CE', value: 'CE', action: 'clear-entry', category: 'action', variant: 'action' },
  { id: 'del', label: 'DEL', value: 'DEL', action: 'backspace', category: 'action', variant: 'action', shortcut: 'Backspace' },
  { id: 'div', label: '÷', value: '÷', action: 'insert', category: 'operator', variant: 'operator', shortcut: '/' },

  { id: '7', label: '7', value: '7', action: 'insert', category: 'number', variant: 'default', shortcut: '7' },
  { id: '8', label: '8', value: '8', action: 'insert', category: 'number', variant: 'default', shortcut: '8' },
  { id: '9', label: '9', value: '9', action: 'insert', category: 'number', variant: 'default', shortcut: '9' },
  { id: 'mul', label: '×', value: '×', action: 'insert', category: 'operator', variant: 'operator', shortcut: '*' },

  { id: '4', label: '4', value: '4', action: 'insert', category: 'number', variant: 'default', shortcut: '4' },
  { id: '5', label: '5', value: '5', action: 'insert', category: 'number', variant: 'default', shortcut: '5' },
  { id: '6', label: '6', value: '6', action: 'insert', category: 'number', variant: 'default', shortcut: '6' },
  { id: 'sub', label: '−', value: '−', action: 'insert', category: 'operator', variant: 'operator', shortcut: '-' },

  { id: '1', label: '1', value: '1', action: 'insert', category: 'number', variant: 'default', shortcut: '1' },
  { id: '2', label: '2', value: '2', action: 'insert', category: 'number', variant: 'default', shortcut: '2' },
  { id: '3', label: '3', value: '3', action: 'insert', category: 'number', variant: 'default', shortcut: '3' },
  { id: 'add', label: '+', value: '+', action: 'insert', category: 'operator', variant: 'operator', shortcut: '+' },

  { id: 'neg', label: '±', value: '±', action: 'negate', category: 'operator', variant: 'default' },
  { id: '0', label: '0', value: '0', action: 'insert', category: 'number', variant: 'default', shortcut: '0' },
  { id: 'dot', label: '.', value: '.', action: 'insert', category: 'number', variant: 'default', shortcut: '.' },
  { id: 'eq', label: '=', value: '=', action: 'calculate', category: 'action', variant: 'primary', shortcut: 'Enter' },
];

export const MEMORY_BUTTONS: CalculatorButtonDef[] = [
  { id: 'mc', label: 'MC', value: 'MC', action: 'memory', category: 'memory', variant: 'muted', tooltip: 'Memory Clear' },
  { id: 'mr', label: 'MR', value: 'MR', action: 'memory', category: 'memory', variant: 'muted', tooltip: 'Memory Recall' },
  { id: 'm_plus', label: 'M+', value: 'M+', action: 'memory', category: 'memory', variant: 'muted', tooltip: 'Memory Add' },
  { id: 'm_minus', label: 'M−', value: 'M−', action: 'memory', category: 'memory', variant: 'muted', tooltip: 'Memory Subtract' },
  { id: 'ms', label: 'MS', value: 'MS', action: 'memory', category: 'memory', variant: 'muted', tooltip: 'Memory Store' },
];

// 7 columns per row grid for Scientific Mode
export const SCIENTIFIC_GRID_BUTTONS: CalculatorButtonDef[] = [
  // Row 1 (7 items): Parentheses, Abs, %, Mod, DEL, AC
  { id: 'lparen', label: '(', value: '(', action: 'insert', category: 'operator', variant: 'function', shortcut: '(' },
  { id: 'rparen', label: ')', value: ')', action: 'insert', category: 'operator', variant: 'function', shortcut: ')' },
  { id: 'abs', label: '|x|', value: 'abs(', action: 'function', category: 'function', variant: 'function', tooltip: 'Absolute Value' },
  { id: 'percent', label: '%', value: '%', action: 'insert', category: 'operator', variant: 'operator', shortcut: '%' },
  { id: 'mod', label: 'mod', value: ' mod ', action: 'insert', category: 'operator', variant: 'operator', tooltip: 'Modulo Remainder' },
  { id: 'del', label: 'DEL', value: 'DEL', action: 'backspace', category: 'action', variant: 'action', shortcut: 'Backspace' },
  { id: 'ac', label: 'AC', value: 'AC', action: 'clear', category: 'action', variant: 'action', shortcut: 'Esc' },

  // Row 2 (7 items): Trig sin, cos, tan | Numpad 7, 8, 9 | Operator ÷
  { id: 'sin', label: 'sin', shiftLabel: 'sin⁻¹', value: 'sin(', shiftValue: 'asin(', action: 'function', category: 'function', variant: 'function', tooltip: 'Sine / ArcSine' },
  { id: 'cos', label: 'cos', shiftLabel: 'cos⁻¹', value: 'cos(', shiftValue: 'acos(', action: 'function', category: 'function', variant: 'function', tooltip: 'Cosine / ArcCosine' },
  { id: 'tan', label: 'tan', shiftLabel: 'tan⁻¹', value: 'tan(', shiftValue: 'atan(', action: 'function', category: 'function', variant: 'function', tooltip: 'Tangent / ArcTangent' },
  { id: '7', label: '7', value: '7', action: 'insert', category: 'number', variant: 'default', shortcut: '7' },
  { id: '8', label: '8', value: '8', action: 'insert', category: 'number', variant: 'default', shortcut: '8' },
  { id: '9', label: '9', value: '9', action: 'insert', category: 'number', variant: 'default', shortcut: '9' },
  { id: 'div', label: '÷', value: '÷', action: 'insert', category: 'operator', variant: 'operator', shortcut: '/' },

  // Row 3 (7 items): Extended Trig cot, sec, csc | Numpad 4, 5, 6 | Operator ×
  { id: 'cot', label: 'cot', shiftLabel: 'sinh', value: 'cot(', shiftValue: 'sinh(', action: 'function', category: 'function', variant: 'function', tooltip: 'Cotangent / Hyperbolic Sine' },
  { id: 'sec', label: 'sec', shiftLabel: 'cosh', value: 'sec(', shiftValue: 'cosh(', action: 'function', category: 'function', variant: 'function', tooltip: 'Secant / Hyperbolic Cosine' },
  { id: 'csc', label: 'csc', shiftLabel: 'tanh', value: 'csc(', shiftValue: 'tanh(', action: 'function', category: 'function', variant: 'function', tooltip: 'Cosecant / Hyperbolic Tangent' },
  { id: '4', label: '4', value: '4', action: 'insert', category: 'number', variant: 'default', shortcut: '4' },
  { id: '5', label: '5', value: '5', action: 'insert', category: 'number', variant: 'default', shortcut: '5' },
  { id: '6', label: '6', value: '6', action: 'insert', category: 'number', variant: 'default', shortcut: '6' },
  { id: 'mul', label: '×', value: '×', action: 'insert', category: 'operator', variant: 'operator', shortcut: '*' },

  // Row 4 (7 items): Logarithms ln, log, log₂ | Numpad 1, 2, 3 | Operator −
  { id: 'ln', label: 'ln', shiftLabel: 'eˣ', value: 'ln(', shiftValue: 'exp(', action: 'function', category: 'function', variant: 'function', tooltip: 'Natural Logarithm / eˣ' },
  { id: 'log', label: 'log', shiftLabel: '10ˣ', value: 'log(', shiftValue: '10^(', action: 'function', category: 'function', variant: 'function', tooltip: 'Base-10 Logarithm / 10ˣ' },
  { id: 'log2', label: 'log₂', shiftLabel: '2ˣ', value: 'log2(', shiftValue: '2^(', action: 'function', category: 'function', variant: 'function', tooltip: 'Base-2 Logarithm / 2ˣ' },
  { id: '1', label: '1', value: '1', action: 'insert', category: 'number', variant: 'default', shortcut: '1' },
  { id: '2', label: '2', value: '2', action: 'insert', category: 'number', variant: 'default', shortcut: '2' },
  { id: '3', label: '3', value: '3', action: 'insert', category: 'number', variant: 'default', shortcut: '3' },
  { id: 'sub', label: '−', value: '−', action: 'insert', category: 'operator', variant: 'operator', shortcut: '-' },

  // Row 5 (7 items): Powers & Roots √x, x², xʸ | Numpad ±, 0, . | Operator +
  { id: 'sqrt', label: '√x', shiftLabel: '∛x', value: '√(', shiftValue: '∛(', action: 'function', category: 'function', variant: 'function', tooltip: 'Square Root / Cube Root' },
  { id: 'pow2', label: 'x²', shiftLabel: 'x³', value: '²', shiftValue: '³', action: 'insert', category: 'function', variant: 'function', tooltip: 'Square / Cube' },
  { id: 'powY', label: 'xʸ', shiftLabel: 'ʸ√x', value: '^', shiftValue: 'root(', action: 'insert', category: 'function', variant: 'function', tooltip: 'Power (xʸ) / Custom Root' },
  { id: 'neg', label: '±', value: '±', action: 'negate', category: 'operator', variant: 'default', tooltip: 'Negate / Plus-Minus' },
  { id: '0', label: '0', value: '0', action: 'insert', category: 'number', variant: 'default', shortcut: '0' },
  { id: 'dot', label: '.', value: '.', action: 'insert', category: 'number', variant: 'default', shortcut: '.' },
  { id: 'add', label: '+', value: '+', action: 'insert', category: 'operator', variant: 'operator', shortcut: '+' },

  // Row 6 (7 items): Constants π, e, Reciprocal, Combinatorics n!, nCr, nPr | Equals =
  { id: 'pi', label: 'π', value: 'π', action: 'constant', category: 'constant', variant: 'accent', tooltip: 'Pi (3.14159...)' },
  { id: 'e', label: 'e', value: 'e', action: 'constant', category: 'constant', variant: 'accent', tooltip: 'Euler Constant e (2.71828...)' },
  { id: 'inv', label: '1/x', value: '1/(', action: 'function', category: 'function', variant: 'function', tooltip: 'Reciprocal 1/x' },
  { id: 'fact', label: 'n!', value: '!', action: 'insert', category: 'function', variant: 'function', tooltip: 'Factorial' },
  { id: 'ncr', label: 'nCr', value: ' nCr ', action: 'insert', category: 'function', variant: 'function', tooltip: 'Combinations (n choose r)' },
  { id: 'npr', label: 'nPr', value: ' nPr ', action: 'insert', category: 'function', variant: 'function', tooltip: 'Permutations' },
  { id: 'eq', label: '=', value: '=', action: 'calculate', category: 'action', variant: 'primary', shortcut: 'Enter' },
];
