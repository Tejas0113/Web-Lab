import React from 'react';
import { Copy, Check, ListOrdered, AlertCircle, Sparkles } from 'lucide-react';
import { AngleMode, NumberFormatMode } from '../../types';

interface CalculatorDisplayProps {
  expression: string;
  result: number | null;
  formattedResult: string;
  errorMessage: string | null;
  livePreview: string;
  angleMode: AngleMode;
  onToggleAngleMode: () => void;
  numberFormatMode: NumberFormatMode;
  onSelectNumberFormat: (mode: NumberFormatMode) => void;
  hasMemory: boolean;
  memoryValue: number;
  copied: boolean;
  onCopyResult: () => void;
  hasSteps: boolean;
  isStepsOpen: boolean;
  onToggleSteps: () => void;
}

export const CalculatorDisplay: React.FC<CalculatorDisplayProps> = ({
  expression,
  result,
  formattedResult,
  errorMessage,
  livePreview,
  angleMode,
  onToggleAngleMode,
  numberFormatMode,
  onSelectNumberFormat,
  hasMemory,
  memoryValue,
  copied,
  onCopyResult,
  hasSteps,
  isStepsOpen,
  onToggleSteps,
}) => {
  // Dynamically calculate font size based on result text length
  const displayLength = (errorMessage || formattedResult || expression || '0').length;
  const resultFontSizeClass =
    displayLength > 24
      ? 'text-2xl sm:text-3xl'
      : displayLength > 16
      ? 'text-3xl sm:text-4xl'
      : displayLength > 10
      ? 'text-4xl sm:text-5xl'
      : 'text-4xl sm:text-6xl';

  return (
    <div className="relative rounded-2xl bg-neutral-900/90 dark:bg-black/80 border border-neutral-800 dark:border-neutral-800/90 p-4 sm:p-6 shadow-inner flex flex-col justify-between min-h-[175px] sm:min-h-[200px] overflow-hidden transition-all">
      {/* Top Status and Mode Indicators */}
      <div className="flex items-center justify-between gap-2 border-b border-neutral-800/80 pb-2.5 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Angle Mode Toggle Badge */}
          <button
            type="button"
            onClick={onToggleAngleMode}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold font-mono bg-neutral-800 hover:bg-neutral-700 text-cyan-400 border border-neutral-700 active:scale-95 transition-all"
            title="Click to toggle Degree / Radian mode"
          >
            <span>{angleMode}</span>
            <span className="text-[9px] text-neutral-400">⇄</span>
          </button>

          {/* Number Format Selector */}
          <div className="flex items-center bg-neutral-800/90 p-0.5 rounded-md border border-neutral-700/60 text-[11px] font-mono">
            <button
              onClick={() => onSelectNumberFormat('auto')}
              className={`px-1.5 py-0.5 rounded ${
                numberFormatMode === 'auto'
                  ? 'bg-neutral-700 text-white font-medium shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              title="Auto Format"
            >
              Auto
            </button>
            <button
              onClick={() => onSelectNumberFormat('standard')}
              className={`px-1.5 py-0.5 rounded ${
                numberFormatMode === 'standard'
                  ? 'bg-neutral-700 text-white font-medium shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              title="Standard Format"
            >
              Std
            </button>
            <button
              onClick={() => onSelectNumberFormat('scientific')}
              className={`px-1.5 py-0.5 rounded ${
                numberFormatMode === 'scientific'
                  ? 'bg-neutral-700 text-white font-medium shadow-xs'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              title="Scientific Notation (e.g. 3.2 × 10⁸)"
            >
              Sci
            </button>
          </div>

          {/* Memory Active Indicator */}
          {hasMemory && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-mono font-medium">
              <span>M:</span>
              <span className="max-w-[80px] truncate">{memoryValue}</span>
            </div>
          )}
        </div>

        {/* Action Controls: Show Steps & Copy Result */}
        <div className="flex items-center gap-1.5">
          {hasSteps && (
            <button
              onClick={onToggleSteps}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                isStepsOpen
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-neutral-800 text-neutral-300 hover:text-white border-neutral-700 hover:bg-neutral-700'
              }`}
              title="Toggle Step-by-Step Breakdown"
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Steps</span>
            </button>
          )}

          <button
            onClick={onCopyResult}
            disabled={!formattedResult && !expression && result === null}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none border border-neutral-700 active:scale-95 transition-all"
            title="Copy current result to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-semibold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-neutral-400" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Middle Line: Expression & Cursor */}
      <div className="w-full text-right overflow-x-auto scrollbar-none py-1 min-h-[30px] flex items-center justify-end">
        <div className="text-neutral-400 font-mono text-base sm:text-lg tracking-wide whitespace-nowrap select-all">
          {expression ? (
            <span>{expression}</span>
          ) : (
            <span className="text-neutral-600 italic select-none">Enter expression...</span>
          )}
        </div>
      </div>

      {/* Bottom Main Line: Error or Big Result */}
      <div className="w-full text-right py-1 flex items-end justify-end min-h-[64px] overflow-hidden">
        {errorMessage ? (
          <div className="flex items-center gap-2 text-rose-400 text-lg sm:text-xl font-medium animate-shake">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="font-mono">{errorMessage}</span>
          </div>
        ) : (
          <div className="flex flex-col items-end">
            {/* Main Result Display */}
            <div
              className={`font-mono font-bold tracking-tight text-white select-all break-all ${resultFontSizeClass}`}
            >
              {formattedResult ? (
                formattedResult
              ) : (
                <span className="text-neutral-600">0</span>
              )}
            </div>

            {/* Live Preview / Waiting Status (when expression is active and result not computed yet) */}
            {livePreview && result === null && (
              <div className="flex items-center gap-1.5 text-xs text-neutral-400 font-mono mt-0.5">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span className="text-cyan-400/90 font-medium">≈ {livePreview}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
