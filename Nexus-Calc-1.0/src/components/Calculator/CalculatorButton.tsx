import React from 'react';
import { CalculatorButtonDef } from '../../types';

interface CalculatorButtonProps {
  button: CalculatorButtonDef;
  isShiftActive?: boolean;
  onClick: (button: CalculatorButtonDef) => void;
  className?: string;
}

export const CalculatorButton: React.FC<CalculatorButtonProps> = ({
  button,
  isShiftActive = false,
  onClick,
  className = '',
}) => {
  const activeLabel = isShiftActive && button.shiftLabel ? button.shiftLabel : button.label;
  const subLabel = isShiftActive && button.shiftLabel ? button.label : button.shiftLabel;

  // Unified Theme System for All Calculator Buttons
  let variantStyles = '';

  if (button.variant === 'primary') {
    // Primary Action: Equals (=)
    variantStyles =
      'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold border-cyan-400/60 shadow-md shadow-cyan-500/25 dark:shadow-cyan-500/20';
  } else if (button.category === 'number' || button.id === 'dot' || button.id === 'neg') {
    // High-Visibility Numeric Pad (0-9, ., ±)
    variantStyles =
      'bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-750 text-neutral-900 dark:text-white font-bold border-neutral-300 dark:border-neutral-700 shadow-xs hover:border-neutral-400 dark:hover:border-neutral-600';
  } else if (button.variant === 'operator') {
    // Arithmetic Operators (+, −, ×, ÷, %, mod)
    variantStyles =
      'bg-indigo-50/90 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold border-indigo-200/80 dark:border-indigo-800/50 shadow-xs';
  } else if (button.variant === 'action') {
    // Clear & Deletion Actions (AC, CE, DEL)
    if (button.id === 'ac') {
      variantStyles =
        'bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 font-bold border-rose-200 dark:border-rose-800/50 shadow-xs';
    } else {
      variantStyles =
        'bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 font-bold border-amber-200 dark:border-amber-800/50 shadow-xs';
    }
  } else if (button.variant === 'accent') {
    // Constants (π, e, φ, τ)
    variantStyles =
      'bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-medium font-serif border-emerald-200 dark:border-emerald-800/50 shadow-xs';
  } else if (button.variant === 'function') {
    // Scientific & Mathematical Functions (sin, cos, tan, ln, log, sqrt, etc.)
    variantStyles =
      'bg-neutral-100/90 dark:bg-neutral-850 hover:bg-neutral-200/90 dark:hover:bg-neutral-750 text-neutral-800 dark:text-cyan-300 font-semibold border-neutral-250 dark:border-neutral-750 shadow-xs';
  } else if (button.variant === 'muted') {
    // Memory Register Operations (MC, MR, M+, M-, MS)
    variantStyles =
      'bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-medium border-neutral-250 dark:border-neutral-800';
  } else {
    // Default Fallback
    variantStyles =
      'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 border-neutral-300 dark:border-neutral-700';
  }

  // Determine font sizing based on label length & type
  const isNumber = button.category === 'number' || button.id === '0' || button.id === 'dot' || button.id === 'neg';
  const labelFontSize = isNumber
    ? 'text-lg sm:text-xl font-bold font-mono'
    : activeLabel.length > 3
    ? 'text-xs sm:text-sm font-semibold font-mono'
    : 'text-sm sm:text-base font-semibold font-mono';

  return (
    <button
      type="button"
      id={`btn-${button.id}`}
      onClick={() => onClick(button)}
      title={button.tooltip || button.label}
      className={`relative group flex flex-col items-center justify-center min-h-[46px] sm:min-h-[52px] px-1.5 py-1 rounded-xl border transition-all duration-150 active:scale-[0.96] select-none cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-cyan-500/40 ${variantStyles} ${className}`}
    >
      {/* 2nd / Shift Alternate Function Tag */}
      {subLabel && (
        <span className="text-[9px] font-mono text-cyan-600 dark:text-cyan-400 font-semibold -mt-1 leading-tight tracking-tight scale-90">
          {subLabel}
        </span>
      )}

      {/* Main Button Label */}
      <span className={`${labelFontSize} leading-none tracking-normal`}>
        {activeLabel}
      </span>

      {/* Subtle Desktop Keyboard Shortcut Hint */}
      {button.shortcut && (
        <span className="hidden group-hover:block absolute bottom-1 right-1 text-[8px] font-mono text-neutral-400 dark:text-neutral-500 opacity-70 leading-none">
          {button.shortcut}
        </span>
      )}
    </button>
  );
};
