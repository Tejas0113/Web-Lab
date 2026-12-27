import { useCallback, useEffect, useMemo, useState } from 'react';
import { AngleMode, CalculationItem, CalculationStep, CalculatorMode, NumberFormatMode } from '../types';
import { calculateExpression } from '../utils/expressionParser';
import { formatNumber } from '../utils/numberFormatter';
import { generateSteps } from '../utils/stepSolver';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { useHistory } from './useHistory';
import { useMemory } from './useMemory';

export function useCalculator() {
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<number | null>(null);
  const [lastCalculatedExpr, setLastCalculatedExpr] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [isShiftActive, setIsShiftActive] = useState<boolean>(false);
  const [steps, setSteps] = useState<CalculationStep[]>([]);
  const [isStepsOpen, setIsStepsOpen] = useState<boolean>(false);

  // Persistence for preferences
  const [angleMode, setAngleModeState] = useState<AngleMode>(() => {
    return getStorageItem<AngleMode>('nexus_angle_mode', 'DEG');
  });

  const [numberFormatMode, setNumberFormatModeState] = useState<NumberFormatMode>(() => {
    return getStorageItem<NumberFormatMode>('nexus_format_mode', 'auto');
  });

  const [calculatorMode, setCalculatorMode] = useState<CalculatorMode>('scientific');

  const historyManager = useHistory();
  const memoryManager = useMemory();

  const setAngleMode = useCallback((mode: AngleMode) => {
    setAngleModeState(mode);
    setStorageItem('nexus_angle_mode', mode);
  }, []);

  const toggleAngleMode = useCallback(() => {
    setAngleModeState((prev) => {
      const next = prev === 'DEG' ? 'RAD' : 'DEG';
      setStorageItem('nexus_angle_mode', next);
      return next;
    });
  }, []);

  const setNumberFormatMode = useCallback((mode: NumberFormatMode) => {
    setNumberFormatModeState(mode);
    setStorageItem('nexus_format_mode', mode);
  }, []);

  // Formatted Result
  const formattedResult = useMemo(() => {
    if (result === null) return '';
    return formatNumber(result, numberFormatMode);
  }, [result, numberFormatMode]);

  // Live Preview Calculation
  const livePreview = useMemo(() => {
    if (!expression || expression.trim() === '') return '';
    if (errorMessage) return '';

    // If expression ends with an open operator or paren, return waiting indicator
    if (/[+\-*/^%×÷−(,]$/.test(expression.trim())) {
      return 'Waiting for expression...';
    }

    const evalRes = calculateExpression(expression, angleMode);
    if (evalRes.success && typeof evalRes.result === 'number') {
      return formatNumber(evalRes.result, numberFormatMode);
    }
    return '';
  }, [expression, angleMode, numberFormatMode, errorMessage]);

  // Insert token or function
  const insertToken = useCallback((val: string) => {
    setErrorMessage(null);
    setExpression((prev) => {
      // If we just evaluated and user types a number or open paren, start fresh
      if (result !== null && /^[0-9πφeτ.]/.test(val) && prev === lastCalculatedExpr) {
        setResult(null);
        return val;
      }

      // If user types an operator directly after result, chain it with previous result
      if (result !== null && /^[+−×÷/*^%mod]/.test(val) && prev === lastCalculatedExpr) {
        setResult(null);
        return `${formatNumber(result, 'standard')}${val}`;
      }

      return prev + val;
    });
  }, [result, lastCalculatedExpr]);

  // Backspace / Delete
  const backspace = useCallback(() => {
    setErrorMessage(null);
    setExpression((prev) => {
      if (prev.length === 0) return '';
      // Check if ending with known multi-char functions like "sin(", "asin(", "log(", " mod ", " nCr "
      const multiPatterns = [
        /sin⁻¹\($/, /cos⁻¹\($/, /tan⁻¹\($/,
        /sinh\($/, /cosh\($/, /tanh\($/,
        /asin\($/, /acos\($/, /atan\($/,
        /log2\($/, /log10\($/, /sqrt\($/, /cbrt\($/, /root\($/,
        /sin\($/, /cos\($/, /tan\($/, /cot\($/, /sec\($/, /csc\($/,
        /log\($/, /ln\($/, /exp\($/, /abs\($/,
        / nCr $/, / nPr $/, / mod $/,
      ];

      for (const pat of multiPatterns) {
        if (pat.test(prev)) {
          return prev.replace(pat, '');
        }
      }

      return prev.slice(0, -1);
    });
  }, []);

  // Clear All
  const clearAll = useCallback(() => {
    setExpression('');
    setResult(null);
    setErrorMessage(null);
    setSteps([]);
    setIsStepsOpen(false);
  }, []);

  // Clear Entry (clears current number/token or whole expression if simple)
  const clearEntry = useCallback(() => {
    setErrorMessage(null);
    setExpression((prev) => {
      // Clear trailing number or word
      const match = prev.match(/(\d+\.?\d*|[a-zA-Z_]+\(?)$/);
      if (match) {
        return prev.slice(0, -match[0].length);
      }
      return '';
    });
  }, []);

  // Negate ±
  const toggleNegate = useCallback(() => {
    setErrorMessage(null);
    setExpression((prev) => {
      if (!prev) return '-';
      // If trailing number, toggle its sign
      const numMatch = prev.match(/(-?\d+\.?\d*)$/);
      if (numMatch) {
        const fullNum = numMatch[0];
        const toggled = fullNum.startsWith('-') ? fullNum.slice(1) : `-${fullNum}`;
        return prev.slice(0, -fullNum.length) + toggled;
      }
      return `${prev}-`;
    });
  }, []);

  // Execute Calculation
  const calculate = useCallback(() => {
    if (!expression || expression.trim() === '') return;

    setErrorMessage(null);
    const evalRes = calculateExpression(expression, angleMode);

    if (evalRes.success && typeof evalRes.result === 'number') {
      const resVal = evalRes.result;
      const formatted = formatNumber(resVal, numberFormatMode);
      setResult(resVal);
      setLastCalculatedExpr(expression);

      // Generate explanation steps
      const generatedSteps = generateSteps(expression, angleMode);
      setSteps(generatedSteps);

      // Add to history
      historyManager.addCalculation({
        expression: expression,
        result: resVal,
        formattedResult: formatted,
        angleMode: angleMode,
        steps: generatedSteps,
      });
    } else {
      setErrorMessage(evalRes.error || 'Invalid expression');
      setSteps([]);
    }
  }, [expression, angleMode, numberFormatMode, historyManager]);

  // Copy result to clipboard
  const copyResult = useCallback(async () => {
    const textToCopy = formattedResult || (result !== null ? result.toString() : expression);
    if (!textToCopy) return;

    try {
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        // Fallback
        const el = document.createElement('textarea');
        el.value = textToCopy;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.warn('Failed to copy text: ', e);
    }
  }, [formattedResult, result, expression]);

  // Load a calculation from history or function explorer
  const loadCalculation = useCallback((calcExpr: string, autoCalculate = false) => {
    setExpression(calcExpr);
    setErrorMessage(null);
    setResult(null);
    if (autoCalculate) {
      setTimeout(() => {
        const evalRes = calculateExpression(calcExpr, angleMode);
        if (evalRes.success && typeof evalRes.result === 'number') {
          setResult(evalRes.result);
          setLastCalculatedExpr(calcExpr);
          setSteps(generateSteps(calcExpr, angleMode));
        }
      }, 50);
    }
  }, [angleMode]);

  // Memory Actions Bridge
  const handleMemoryAction = useCallback((actionType: string) => {
    const currentVal = result !== null ? result : (parseFloat(expression) || 0);

    switch (actionType) {
      case 'MC':
        memoryManager.memoryClear();
        break;
      case 'MR':
        insertToken(formatNumber(memoryManager.memoryValue, 'standard'));
        break;
      case 'M+':
        memoryManager.memoryAdd(currentVal);
        break;
      case 'M−':
      case 'M-':
        memoryManager.memorySubtract(currentVal);
        break;
      case 'MS':
        memoryManager.memoryStore(currentVal);
        break;
    }
  }, [result, expression, memoryManager, insertToken]);

  // Physical Keyboard Support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture when typing in text inputs (like history search)
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      const key = e.key;

      if (key >= '0' && key <= '9') {
        e.preventDefault();
        insertToken(key);
      } else if (key === '.') {
        e.preventDefault();
        insertToken('.');
      } else if (key === '+') {
        e.preventDefault();
        insertToken('+');
      } else if (key === '-') {
        e.preventDefault();
        insertToken('−');
      } else if (key === '*' || key === 'x' || key === 'X') {
        e.preventDefault();
        insertToken('×');
      } else if (key === '/') {
        e.preventDefault();
        insertToken('÷');
      } else if (key === '^') {
        e.preventDefault();
        insertToken('^');
      } else if (key === '%') {
        e.preventDefault();
        insertToken('%');
      } else if (key === '(' || key === ')') {
        e.preventDefault();
        insertToken(key);
      } else if (key === '!' || (e.shiftKey && key === '1')) {
        e.preventDefault();
        insertToken('!');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculate();
      } else if (key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (key === 'Escape') {
        e.preventDefault();
        clearAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [insertToken, calculate, backspace, clearAll]);

  return {
    expression,
    setExpression,
    result,
    formattedResult,
    lastCalculatedExpr,
    errorMessage,
    copied,
    isShiftActive,
    setIsShiftActive,
    toggleShift: () => setIsShiftActive((p) => !p),
    steps,
    isStepsOpen,
    setIsStepsOpen,
    toggleSteps: () => setIsStepsOpen((p) => !p),
    angleMode,
    setAngleMode,
    toggleAngleMode,
    numberFormatMode,
    setNumberFormatMode,
    calculatorMode,
    setCalculatorMode,
    livePreview,
    insertToken,
    backspace,
    clearAll,
    clearEntry,
    toggleNegate,
    calculate,
    copyResult,
    loadCalculation,
    handleMemoryAction,
    historyManager,
    memoryManager,
  };
}
