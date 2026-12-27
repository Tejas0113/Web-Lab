import React, { useState } from 'react';
import { History as HistoryIcon, Search, Trash2, Copy, RotateCcw, Check, Clock, X } from 'lucide-react';
import { CalculationItem } from '../../types';

interface HistoryPanelProps {
  history: CalculationItem[];
  totalCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onReuseCalculation: (expression: string) => void;
  onRemoveCalculation: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  totalCount,
  searchQuery,
  onSearchChange,
  onReuseCalculation,
  onRemoveCalculation,
  onClearHistory,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState<boolean>(false);

  const handleCopy = async (item: CalculationItem) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(item.formattedResult || item.result.toString());
      }
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch (e) {
      console.warn(e);
    }
  };

  const formatTimestamp = (ts: number): string => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950/70 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 min-h-[350px] shadow-sm">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <HistoryIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <h3 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
            Calculation History
          </h3>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
            {totalCount}
          </span>
        </div>

        {totalCount > 0 && (
          <div>
            {showConfirmClear ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setShowConfirmClear(false);
                  }}
                  className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-600 hover:bg-rose-500 text-white"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmClear(false)}
                  className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmClear(true)}
                className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 transition-colors"
                title="Clear All History"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="text-[11px] font-medium">Clear</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative my-3">
        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search calculations..."
          className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-250 dark:border-neutral-700/80 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 font-sans focus:outline-hidden focus:border-cyan-500 transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* List of Calculation Items */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[380px]">
        {history.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center text-neutral-400 text-xs">
            <Clock className="w-6 h-6 mb-2 text-neutral-300 dark:text-neutral-600 stroke-[1.5]" />
            <p className="font-medium text-neutral-600 dark:text-neutral-400">
              {searchQuery ? 'No matching calculations found' : 'No calculations yet'}
            </p>
            <p className="text-[11px] text-neutral-400 dark:text-neutral-600 mt-1 max-w-[200px]">
              Perform calculations to automatically store them here
            </p>
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="group p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/90 hover:bg-neutral-100 dark:hover:bg-neutral-850 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700/80 transition-all flex flex-col justify-between gap-1.5"
            >
              {/* Expression and Time */}
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-mono text-neutral-600 dark:text-neutral-400 break-all select-all font-medium">
                  {item.expression}
                </span>
                <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-600 shrink-0">
                  {formatTimestamp(item.timestamp)}
                </span>
              </div>

              {/* Result and Action buttons */}
              <div className="flex items-center justify-between pt-1 border-t border-neutral-200/80 dark:border-neutral-800/60 mt-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-neutral-400 font-mono">=</span>
                  <span className="text-base font-bold font-mono text-neutral-900 dark:text-white select-all">
                    {item.formattedResult}
                  </span>
                  <span className="text-[9px] font-mono px-1 rounded bg-neutral-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                    {item.angleMode}
                  </span>
                </div>

                {/* Micro Actions */}
                <div className="flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => onReuseCalculation(item.expression)}
                    className="p-1.5 rounded-lg bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 text-cyan-600 dark:text-cyan-400 border border-neutral-200 dark:border-neutral-700"
                    title="Reuse Expression in Calculator"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="p-1.5 rounded-lg bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700"
                    title="Copy Result"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveCalculation(item.id)}
                    className="p-1.5 rounded-lg bg-white dark:bg-neutral-800 hover:bg-rose-50 dark:hover:bg-rose-900/60 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-300 border border-neutral-200 dark:border-neutral-700"
                    title="Delete Entry"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
