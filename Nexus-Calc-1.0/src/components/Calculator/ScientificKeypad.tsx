import React from 'react';
import { SCIENTIFIC_GRID_BUTTONS } from '../../data/calculatorButtons';
import { CalculatorButtonDef } from '../../types';
import { CalculatorButton } from './CalculatorButton';

interface ScientificKeypadProps {
  isShiftActive: boolean;
  onToggleShift: () => void;
  onButtonClick: (btn: CalculatorButtonDef) => void;
}

export const ScientificKeypad: React.FC<ScientificKeypadProps> = ({
  isShiftActive,
  onToggleShift,
  onButtonClick,
}) => {
  return (
    <div className="flex flex-col gap-2 p-1">
      {/* Top Secondary Utility Bar: 2nd / Shift & Quick Shortcut Functions */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        <button
          type="button"
          onClick={onToggleShift}
          className={`flex items-center justify-center min-h-[42px] px-2.5 py-1 rounded-xl border font-mono font-bold text-xs transition-all active:scale-95 cursor-pointer ${
            isShiftActive
              ? 'bg-cyan-500 text-black border-cyan-400 shadow-md shadow-cyan-500/30'
              : 'bg-neutral-100 dark:bg-neutral-850 hover:bg-neutral-200 dark:hover:bg-neutral-750 text-cyan-700 dark:text-cyan-400 border-neutral-300 dark:border-neutral-750'
          }`}
          title="Toggle 2nd Functions (sin⁻¹, cos⁻¹, tan⁻¹, sinh, cosh, tanh, eˣ, 10ˣ, ∛x, ʸ√x)"
        >
          <span>2nd / Shift {isShiftActive ? '●' : ''}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onButtonClick({
              id: 'abs_quick',
              label: '|x|',
              value: 'abs(',
              action: 'function',
              category: 'function',
            })
          }
          className="flex items-center justify-center min-h-[42px] px-2 py-1 rounded-xl border bg-neutral-100 dark:bg-neutral-850 hover:bg-neutral-200 dark:hover:bg-neutral-750 text-neutral-800 dark:text-cyan-300 border-neutral-300 dark:border-neutral-750 font-mono text-xs font-semibold transition-all active:scale-95 cursor-pointer"
          title="Absolute Value: |x|"
        >
          <span>| x |</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onButtonClick({
              id: 'inv_quick',
              label: '1/x',
              value: '1/(',
              action: 'function',
              category: 'function',
            })
          }
          className="flex items-center justify-center min-h-[42px] px-2 py-1 rounded-xl border bg-neutral-100 dark:bg-neutral-850 hover:bg-neutral-200 dark:hover:bg-neutral-750 text-neutral-800 dark:text-cyan-300 border-neutral-300 dark:border-neutral-750 font-mono text-xs font-semibold transition-all active:scale-95 cursor-pointer"
          title="Reciprocal: 1/x"
        >
          <span>1 / x</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onButtonClick({
              id: 'tau',
              label: 'τ',
              value: 'τ',
              action: 'constant',
              category: 'constant',
            })
          }
          className="flex items-center justify-center min-h-[42px] px-2 py-1 rounded-xl border bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50 font-serif text-sm font-medium transition-all active:scale-95 cursor-pointer"
          title="Tau: 2π ≈ 6.28318..."
        >
          <span>τ (2π)</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onButtonClick({
              id: 'phi',
              label: 'φ',
              value: 'φ',
              action: 'constant',
              category: 'constant',
            })
          }
          className="hidden sm:flex items-center justify-center min-h-[42px] px-2 py-1 rounded-xl border bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50 font-serif text-sm font-medium transition-all active:scale-95 cursor-pointer"
          title="Golden Ratio: φ ≈ 1.61803..."
        >
          <span>φ (Golden)</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onButtonClick({
              id: 'cbrt_quick',
              label: '∛x',
              value: '∛(',
              action: 'function',
              category: 'function',
            })
          }
          className="hidden sm:flex items-center justify-center min-h-[42px] px-2 py-1 rounded-xl border bg-neutral-100 dark:bg-neutral-850 hover:bg-neutral-200 dark:hover:bg-neutral-750 text-neutral-800 dark:text-cyan-300 border-neutral-300 dark:border-neutral-750 font-mono text-xs font-semibold transition-all active:scale-95 cursor-pointer"
          title="Cube Root: ∛x"
        >
          <span>∛x</span>
        </button>
      </div>

      {/* Main 7-Column Scientific Keypad Grid */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {SCIENTIFIC_GRID_BUTTONS.map((btn) => (
          <CalculatorButton
            key={btn.id}
            button={btn}
            isShiftActive={isShiftActive}
            onClick={(b) => {
              if (isShiftActive && b.shiftValue) {
                onButtonClick({
                  ...b,
                  value: b.shiftValue,
                  label: b.shiftLabel || b.label,
                });
              } else {
                onButtonClick(b);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
};
