export type AngleMode = 'DEG' | 'RAD';
export type CalculatorMode = 'basic' | 'scientific' | 'advanced';
export type NumberFormatMode = 'auto' | 'standard' | 'scientific';
export type ThemeMode = 'dark' | 'light';

export type ButtonCategory =
  | 'number'
  | 'operator'
  | 'function'
  | 'constant'
  | 'action'
  | 'memory'
  | 'utility';

export type ButtonVariant =
  | 'default'
  | 'primary'
  | 'accent'
  | 'action'
  | 'operator'
  | 'function'
  | 'muted';

export interface CalculatorButtonDef {
  id: string;
  label: string;
  subLabel?: string;
  value: string;
  action:
    | 'insert'
    | 'function'
    | 'constant'
    | 'calculate'
    | 'clear'
    | 'backspace'
    | 'clear-entry'
    | 'memory'
    | 'negate'
    | 'percent'
    | 'custom';
  category: ButtonCategory;
  variant?: ButtonVariant;
  tooltip?: string;
  shortcut?: string;
  gridSpan?: number;
  shiftValue?: string;
  shiftLabel?: string;
}

export interface CalculationStep {
  stepNumber: number;
  description: string;
  expression: string;
  result?: string;
}

export interface CalculationItem {
  id: string;
  expression: string;
  result: number;
  formattedResult: string;
  angleMode: AngleMode;
  timestamp: number;
  steps?: CalculationStep[];
  explanation?: string;
}

export interface MemoryState {
  value: number;
  formattedValue: string;
  hasValue: boolean;
  history: { value: number; timestamp: number; action: string }[];
}

export interface FunctionDoc {
  id: string;
  name: string;
  symbol: string;
  category: 'trigonometry' | 'algebra' | 'logarithms' | 'constants' | 'combinatorics' | 'utilities';
  shortDesc: string;
  longDesc: string;
  formula: string;
  exampleInput: string;
  exampleOutput: string;
  domainNote?: string;
}

export interface EvaluationResult {
  success: boolean;
  result?: number;
  error?: string;
  steps?: CalculationStep[];
  formattedResult?: string;
}
