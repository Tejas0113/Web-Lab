import { NumberFormatMode } from '../types';

/**
 * Intelligent number formatting utility for scientific calculation
 */
export function formatNumber(
  val: number,
  mode: NumberFormatMode = 'auto',
  precision: number = 10
): string {
  if (isNaN(val)) return 'NaN';
  if (!isFinite(val)) return val > 0 ? 'Infinity' : '-Infinity';

  // Fix floating point precision artifacts near zero or round numbers
  const cleanedVal = cleanPrecision(val);

  if (mode === 'scientific') {
    return formatToScientificString(cleanedVal, 6);
  }

  if (mode === 'standard') {
    // Avoid exponential notation if possible, up to reasonable limits
    if (Math.abs(cleanedVal) < 1e16 && Math.abs(cleanedVal) > 1e-7) {
      return formatFixedClean(cleanedVal, precision);
    }
  }

  // Auto mode: intelligently decide between standard and scientific
  const abs = Math.abs(cleanedVal);
  if (abs === 0) return '0';

  if (abs >= 1e12 || abs < 1e-6) {
    return formatToScientificString(cleanedVal, 6);
  }

  return formatFixedClean(cleanedVal, precision);
}

/**
 * Removes JS IEEE 754 precision artifacts like 0.30000000000000004 -> 0.3,
 * or 1.2246467991473532e-16 -> 0
 */
export function cleanPrecision(num: number): number {
  if (Math.abs(num) < 1e-15) return 0;
  // If it's very close to an integer (e.g. 0.9999999999999999 or 1.0000000000000002)
  const nearestInt = Math.round(num);
  if (Math.abs(num - nearestInt) < 1e-12) {
    return nearestInt;
  }
  // Standard precision trim
  const precisionTrim = parseFloat(num.toPrecision(14));
  return precisionTrim;
}

function formatFixedClean(num: number, maxDecimals: number = 10): string {
  // Format with standard thousands separator for integer part, and clean decimals
  const parts = num.toString().split('.');
  const integerPart = parts[0];
  const decimalPart = parts[1];

  if (!decimalPart) {
    // Add comma grouping if integer is long
    return formatWithGrouping(integerPart);
  }

  // Limit decimal part and strip trailing zeroes
  let trimmedDecimal = decimalPart.slice(0, maxDecimals);
  // Strip trailing zeros
  trimmedDecimal = trimmedDecimal.replace(/0+$/, '');

  if (trimmedDecimal.length === 0) {
    return formatWithGrouping(integerPart);
  }

  return `${formatWithGrouping(integerPart)}.${trimmedDecimal}`;
}

function formatWithGrouping(intStr: string): string {
  const isNegative = intStr.startsWith('-');
  const raw = isNegative ? intStr.slice(1) : intStr;
  const grouped = raw.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return isNegative ? `-${grouped}` : grouped;
}

/**
 * Formats a number to scientific notation with unicode exponent: 3.2 × 10⁸
 */
export function formatToScientificString(num: number, sigFigs: number = 6): string {
  if (num === 0) return '0';
  const expStr = num.toExponential(sigFigs - 1);
  const [mantissa, exponent] = expStr.split('e');
  const cleanedMantissa = parseFloat(mantissa).toString();
  const expNum = parseInt(exponent, 10);

  if (expNum === 0) return cleanedMantissa;

  const superscriptMap: { [key: string]: string } = {
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
    '-': '⁻',
    '+': '',
  };

  const expUnicode = exponent
    .replace('+', '')
    .split('')
    .map((char) => superscriptMap[char] || char)
    .join('');

  return `${cleanedMantissa} × 10${expUnicode}`;
}
