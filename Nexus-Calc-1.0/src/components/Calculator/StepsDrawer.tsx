import React from 'react';
import { ListOrdered, X, Check, Copy, ArrowRight } from 'lucide-react';
import { CalculationStep } from '../../types';

interface StepsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  expression: string;
  steps: CalculationStep[];
}

export const StepsDrawer: React.FC<StepsDrawerProps> = ({
  isOpen,
  onClose,
  expression,
  steps,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const handleCopySteps = async () => {
    const text = steps
      .map((s, i) => `Step ${i + 1}: ${s.description}\n${s.expression}${s.result ? ' = ' + s.result : ''}`)
      .join('\n\n');
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-neutral-900/95 dark:bg-black/90 border border-cyan-500/30 shadow-xl animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <ListOrdered className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Step-by-Step Mathematical Process</h3>
            <p className="text-[11px] text-neutral-400 font-mono">Expression: {expression}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopySteps}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-neutral-400" />
                <span>Copy Steps</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Step Cards */}
      <div className="mt-4 space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
        {steps.length === 0 ? (
          <div className="py-6 text-center text-xs text-neutral-500">
            Step explanation unavailable for this expression.
          </div>
        ) : (
          steps.map((step, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/60 flex items-start gap-3"
            >
              <div className="w-6 h-6 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </div>

              <div className="flex-1">
                <div className="text-xs font-medium text-neutral-300 mb-1">
                  {step.description}
                </div>
                <div className="font-mono text-sm font-semibold text-white bg-black/40 px-2.5 py-1.5 rounded-lg border border-neutral-800">
                  {step.expression}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
