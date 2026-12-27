import React from 'react';
import { Bookmark, ArrowUpRight } from 'lucide-react';
import { MemoryState } from '../../types';

interface MemoryPanelProps {
  memory: MemoryState;
  onMemoryAction: (action: string) => void;
  onInsertValue: (val: string) => void;
}

export const MemoryPanel: React.FC<MemoryPanelProps> = ({
  memory,
  onMemoryAction,
  onInsertValue,
}) => {
  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950/70 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 shadow-sm min-h-[350px]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-amber-500" />
          <h3 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider">Memory Register</h3>
        </div>
        {memory.hasValue && (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-semibold">
            ACTIVE
          </span>
        )}
      </div>

      {/* Memory Main Value Display */}
      <div className="my-4 p-3.5 rounded-xl bg-neutral-50 dark:bg-black/50 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-semibold text-neutral-500 dark:text-neutral-400 block tracking-wider">
            Stored Value (M)
          </span>
          <span className="font-mono text-xl font-bold text-neutral-900 dark:text-white tracking-tight">
            {memory.formattedValue}
          </span>
        </div>

        {memory.hasValue && (
          <button
            type="button"
            onClick={() => onInsertValue(memory.value.toString())}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 text-cyan-600 dark:text-cyan-400 border border-neutral-200 dark:border-neutral-700 active:scale-95 transition-all"
            title="Insert stored memory into current expression"
          >
            <span>Recall</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Quick Memory Operations Grid */}
      <div className="grid grid-cols-5 gap-1.5 mb-4">
        <button
          type="button"
          onClick={() => onMemoryAction('MC')}
          disabled={!memory.hasValue}
          className="py-2 rounded-lg text-xs font-mono font-bold bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all"
          title="Memory Clear (MC)"
        >
          MC
        </button>
        <button
          type="button"
          onClick={() => onMemoryAction('MR')}
          disabled={!memory.hasValue}
          className="py-2 rounded-lg text-xs font-mono font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-250 dark:border-neutral-700 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all"
          title="Memory Recall (MR)"
        >
          MR
        </button>
        <button
          type="button"
          onClick={() => onMemoryAction('M+')}
          className="py-2 rounded-lg text-xs font-mono font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-250 dark:border-neutral-700 active:scale-95 transition-all"
          title="Memory Add (M+)"
        >
          M+
        </button>
        <button
          type="button"
          onClick={() => onMemoryAction('M−')}
          className="py-2 rounded-lg text-xs font-mono font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-250 dark:border-neutral-700 active:scale-95 transition-all"
          title="Memory Subtract (M−)"
        >
          M−
        </button>
        <button
          type="button"
          onClick={() => onMemoryAction('MS')}
          className="py-2 rounded-lg text-xs font-mono font-bold bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/40 active:scale-95 transition-all"
          title="Memory Store (MS)"
        >
          MS
        </button>
      </div>

      {/* Memory Transaction History */}
      <div className="flex-1 flex flex-col min-h-[120px]">
        <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-2 uppercase tracking-wider">
          Recent Memory Transactions
        </span>

        {memory.history.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-neutral-400 dark:text-neutral-600 italic">
            No memory modifications yet
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto max-h-[160px] space-y-1.5 pr-1">
            {memory.history.map((h, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 text-xs font-mono"
              >
                <span className="text-neutral-500 dark:text-neutral-400 text-[11px] font-semibold">{h.action}</span>
                <span className="font-bold text-neutral-900 dark:text-white">{h.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
