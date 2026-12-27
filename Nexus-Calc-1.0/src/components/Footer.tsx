import React from 'react';
import { Calculator, Github, Heart, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-950 py-12 px-4 sm:px-6 lg:px-8 text-neutral-600 dark:text-neutral-400">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center shadow-md shadow-cyan-500/20">
            <Calculator className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-sm text-neutral-900 dark:text-white tracking-tight">
              NEXUS<span className="text-cyan-500 dark:text-cyan-400">CALC</span>
            </span>
            <p className="text-xs text-neutral-500">Calculate Beyond Limits.</p>
          </div>
        </div>

        {/* Links */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
          <button
            onClick={() => scrollTo('calculator')}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Calculator
          </button>
          <button
            onClick={() => scrollTo('functions')}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Function Explorer
          </button>
          <button
            onClick={() => scrollTo('features')}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => scrollTo('guide')}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            How It Works
          </button>
        </div>

        {/* Copyright */}
        <div className="text-xs text-neutral-500 flex items-center gap-1.5">
          <span>© 2026 NEXUS CALC. All calculations processed locally.</span>
        </div>
      </div>
    </footer>
  );
};
