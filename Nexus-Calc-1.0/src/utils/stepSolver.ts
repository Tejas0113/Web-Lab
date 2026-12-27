import { AngleMode, CalculationStep } from '../types';
import { SafeMathEvaluator, calculateExpression } from './expressionParser';
import { formatNumber } from './numberFormatter';

/**
 * Generates mathematical breakdown steps for an expression
 */
export function generateSteps(expression: string, angleMode: AngleMode): CalculationStep[] {
  const steps: CalculationStep[] = [];
  let currentExpr = expression.trim();

  // Basic validation first
  const overallResult = calculateExpression(currentExpr, angleMode);
  if (!overallResult.success || overallResult.result === undefined) {
    return [
      {
        stepNumber: 1,
        description: 'Expression analysis',
        expression: expression,
        result: overallResult.error || 'Invalid expression',
      },
    ];
  }

  const finalFormatted = overallResult.formattedResult || formatNumber(overallResult.result, 'auto');

  // Step 1: Initial Expression
  steps.push({
    stepNumber: 1,
    description: 'Initial mathematical expression',
    expression: currentExpr,
  });

  const evaluator = new SafeMathEvaluator(angleMode);

  // Helper to evaluate sub-expression safely
  const evalSub = (sub: string): string | null => {
    try {
      const r = evaluator.evaluate(sub);
      return formatNumber(r, 'auto');
    } catch {
      return null;
    }
  };

  // Check 1: Constants replacement (if standalone or simple)
  if (/π|phi|tau/i.test(currentExpr)) {
    const withConsts = currentExpr
      .replace(/π/g, '3.14159265')
      .replace(/phi/gi, '1.61803399')
      .replace(/tau/gi, '6.28318531');
    if (withConsts !== currentExpr) {
      steps.push({
        stepNumber: steps.length + 1,
        description: 'Substitute mathematical constant values',
        expression: withConsts,
      });
    }
  }

  // Check 2: Evaluate functions like sqrt(x), sin(x), log(x), abs(x), factorial
  // Regex for function patterns like: (sqrt|cbrt|sin|cos|tan|log|ln|abs)\(([^()]+)\) or √(\d+)
  const funcRegex = /(sqrt|cbrt|sin|cos|tan|cot|sec|csc|asin|acos|atan|sinh|cosh|tanh|log|ln|log2|abs)\(([^()]+)\)|√([0-9.]+)/i;
  let match = currentExpr.match(funcRegex);
  let iterationLimit = 0;

  while (match && iterationLimit < 5) {
    iterationLimit++;
    const fullMatch = match[0];
    const subResult = evalSub(fullMatch);
    if (subResult !== null) {
      const nextExpr = currentExpr.replace(fullMatch, subResult);
      if (nextExpr !== currentExpr) {
        steps.push({
          stepNumber: steps.length + 1,
          description: `Evaluate function ${fullMatch} = ${subResult}`,
          expression: nextExpr,
        });
        currentExpr = nextExpr;
      }
    } else {
      break;
    }
    match = currentExpr.match(funcRegex);
  }

  // Check 3: Evaluate Factorials n! (e.g. 5!)
  const factRegex = /([0-9.]+)!/;
  let factMatch = currentExpr.match(factRegex);
  while (factMatch && iterationLimit < 10) {
    iterationLimit++;
    const fullMatch = factMatch[0];
    const subResult = evalSub(fullMatch);
    if (subResult !== null) {
      const nextExpr = currentExpr.replace(fullMatch, subResult);
      if (nextExpr !== currentExpr) {
        steps.push({
          stepNumber: steps.length + 1,
          description: `Compute factorial ${fullMatch} = ${subResult}`,
          expression: nextExpr,
        });
        currentExpr = nextExpr;
      }
    } else {
      break;
    }
    factMatch = currentExpr.match(factRegex);
  }

  // Check 4: Evaluate Combinatorics nCr / nPr (e.g. 5 nCr 2)
  const combRegex = /([0-9.]+)\s*(nCr|nPr)\s*([0-9.]+)/i;
  const combMatch = currentExpr.match(combRegex);
  if (combMatch) {
    const fullMatch = combMatch[0];
    const subResult = evalSub(fullMatch);
    if (subResult !== null) {
      const nextExpr = currentExpr.replace(fullMatch, subResult);
      if (nextExpr !== currentExpr) {
        steps.push({
          stepNumber: steps.length + 1,
          description: `Calculate combinatorics ${fullMatch} = ${subResult}`,
          expression: nextExpr,
        });
        currentExpr = nextExpr;
      }
    }
  }

  // Check 5: Evaluate inner parentheses (e.g. (10 + 5))
  const parenRegex = /\(([^()]+)\)/;
  let parenMatch = currentExpr.match(parenRegex);
  while (parenMatch && iterationLimit < 15) {
    iterationLimit++;
    const fullMatch = parenMatch[0];
    const inner = parenMatch[1];
    // Only if inner has operators
    if (/[+\-*/^%×÷−]/.test(inner)) {
      const innerResult = evalSub(inner);
      if (innerResult !== null) {
        const nextExpr = currentExpr.replace(fullMatch, innerResult);
        if (nextExpr !== currentExpr) {
          steps.push({
            stepNumber: steps.length + 1,
            description: `Simplify parenthetical expression (${inner}) = ${innerResult}`,
            expression: nextExpr,
          });
          currentExpr = nextExpr;
        }
      } else {
        break;
      }
    } else {
      // Just strip redundant parentheses like (15) -> 15
      currentExpr = currentExpr.replace(fullMatch, inner);
    }
    parenMatch = currentExpr.match(parenRegex);
  }

  // Check 6: Evaluate powers (e.g. 5^2, 2^3)
  const powRegex = /([0-9.]+)\s*\^\s*([0-9.]+)/;
  let powMatch = currentExpr.match(powRegex);
  while (powMatch && iterationLimit < 20) {
    iterationLimit++;
    const fullMatch = powMatch[0];
    const subResult = evalSub(fullMatch);
    if (subResult !== null) {
      const nextExpr = currentExpr.replace(fullMatch, subResult);
      if (nextExpr !== currentExpr) {
        steps.push({
          stepNumber: steps.length + 1,
          description: `Evaluate exponentiation ${fullMatch} = ${subResult}`,
          expression: nextExpr,
        });
        currentExpr = nextExpr;
      }
    } else {
      break;
    }
    powMatch = currentExpr.match(powRegex);
  }

  // Check 7: Multiplications and divisions (e.g. 12 * 3 or 10 / 2)
  const mulDivRegex = /([0-9.]+)\s*([*×/÷])\s*([0-9.]+)/;
  let mulDivMatch = currentExpr.match(mulDivRegex);
  while (mulDivMatch && iterationLimit < 25) {
    iterationLimit++;
    const fullMatch = mulDivMatch[0];
    const op = mulDivMatch[2];
    const subResult = evalSub(fullMatch);
    if (subResult !== null) {
      const nextExpr = currentExpr.replace(fullMatch, subResult);
      if (nextExpr !== currentExpr) {
        steps.push({
          stepNumber: steps.length + 1,
          description: `Perform ${op === '*' || op === '×' ? 'multiplication' : 'division'} ${fullMatch} = ${subResult}`,
          expression: nextExpr,
        });
        currentExpr = nextExpr;
      }
    } else {
      break;
    }
    mulDivMatch = currentExpr.match(mulDivRegex);
  }

  // Check 8: Additions and subtractions
  const addSubRegex = /([0-9.]+)\s*([+−-])\s*([0-9.]+)/;
  let addSubMatch = currentExpr.match(addSubRegex);
  while (addSubMatch && iterationLimit < 30) {
    iterationLimit++;
    const fullMatch = addSubMatch[0];
    const op = addSubMatch[2];
    const subResult = evalSub(fullMatch);
    if (subResult !== null) {
      const nextExpr = currentExpr.replace(fullMatch, subResult);
      if (nextExpr !== currentExpr) {
        steps.push({
          stepNumber: steps.length + 1,
          description: `Perform ${op === '+' ? 'addition' : 'subtraction'} ${fullMatch} = ${subResult}`,
          expression: nextExpr,
        });
        currentExpr = nextExpr;
      }
    } else {
      break;
    }
    addSubMatch = currentExpr.match(addSubRegex);
  }

  // Final Step: Solution
  const lastStep = steps[steps.length - 1];
  if (!lastStep || lastStep.result !== finalFormatted) {
    steps.push({
      stepNumber: steps.length + 1,
      description: 'Final calculated value',
      expression: `${expression} = ${finalFormatted}`,
      result: finalFormatted,
    });
  }

  return steps;
}
