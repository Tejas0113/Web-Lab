import React from 'react';
import { ShieldCheck, Lock, HardDrive, EyeOff } from 'lucide-react';

export const PrivacyNotice: React.FC = () => {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="p-8 rounded-3xl bg-neutral-100 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800 text-center flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>

        <h3 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
          Your calculations stay on your device.
        </h3>

        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-2 max-w-xl">
          No account. No server. No tracking. No API required. Every trigonometric equation, algebraic root, and history entry is processed locally inside your browser memory.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 w-full max-w-2xl text-left">
          <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex items-center gap-3">
            <Lock className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">100% Client Computing</span>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex items-center gap-3">
            <HardDrive className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Local Browser Storage</span>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex items-center gap-3">
            <EyeOff className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">Zero Network Telemetry</span>
          </div>
        </div>
      </div>
    </section>
  );
};
