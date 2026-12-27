import React, { useState, useMemo } from 'react';
import { FUNCTIONS_DATA } from '../data/functionsData';
import { FunctionDoc } from '../types';
import { BookOpen, Search, ArrowUpRight, Sparkles, Sigma, HelpCircle } from 'lucide-react';

interface FunctionExplorerProps {
  onTryExample: (exampleInput: string) => void;
}

export const FunctionExplorer: React.FC<FunctionExplorerProps> = ({ onTryExample }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFunction, setActiveFunction] = useState<FunctionDoc | null>(FUNCTIONS_DATA[0]);

  const categories = [
    { id: 'all', label: 'All Functions' },
    { id: 'trigonometry', label: 'Trigonometry' },
    { id: 'algebra', label: 'Algebra & Roots' },
    { id: 'logarithms', label: 'Logarithms & Exp' },
    { id: 'constants', label: 'Constants' },
    { id: 'combinatorics', label: 'Combinatorics' },
  ];

  const filteredFunctions = useMemo(() => {
    return FUNCTIONS_DATA.filter((fn) => {
      const matchesCat = selectedCategory === 'all' || fn.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        fn.name.toLowerCase().includes(q) ||
        fn.symbol.toLowerCase().includes(q) ||
        fn.shortDesc.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section id="functions" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20 border-t border-neutral-200 dark:border-neutral-800">
      {/* Section Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Interactive Educational Reference</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            Function Explorer
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-1 max-w-2xl">
            Explore mathematical functions, identities, formulas, and domains with interactive live examples.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sin, sqrt, log, π..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 text-xs sm:text-sm text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-hidden focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-neutral-200 dark:border-neutral-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Two Column Explorer: List + Deep Dive Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Function Cards Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[550px] overflow-y-auto pr-1">
          {filteredFunctions.map((fn) => {
            const isSelected = activeFunction?.id === fn.id;
            return (
              <div
                key={fn.id}
                onClick={() => setActiveFunction(fn)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-cyan-500/10 border-cyan-500/50 shadow-md ring-1 ring-cyan-500/30'
                    : 'bg-neutral-50 dark:bg-neutral-900/60 hover:bg-neutral-100 dark:hover:bg-neutral-850 border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-base font-bold text-cyan-600 dark:text-cyan-400">
                      {fn.symbol}
                    </span>
                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                      {fn.category}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-neutral-900 dark:text-white mb-1">
                    {fn.name}
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                    {fn.shortDesc}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-neutral-200/60 dark:border-neutral-800/60 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-neutral-500">
                    Ex: {fn.exampleInput}
                  </span>
                  <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 flex items-center gap-0.5">
                    Details →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Focused Detail Inspector & Try in Calculator Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-neutral-900 via-neutral-925 to-black text-white p-6 rounded-3xl border border-neutral-800 shadow-2xl sticky top-24">
          {activeFunction ? (
            <div className="flex flex-col justify-between h-full space-y-5">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                  <span className="px-2.5 py-1 rounded-md bg-cyan-500/20 text-cyan-300 text-xs font-mono font-bold uppercase">
                    {activeFunction.category}
                  </span>
                  <span className="font-mono text-xl font-bold text-cyan-400">
                    {activeFunction.symbol}
                  </span>
                </div>

                <h3 className="text-2xl font-extrabold text-white mt-4 tracking-tight">
                  {activeFunction.name}
                </h3>

                <p className="text-sm text-neutral-300 mt-2 leading-relaxed font-normal">
                  {activeFunction.longDesc}
                </p>

                {/* Mathematical Formula Box */}
                <div className="mt-4 p-3.5 rounded-xl bg-black/60 border border-neutral-800">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1">
                    Formal Definition
                  </span>
                  <code className="text-sm font-mono font-semibold text-cyan-300">
                    {activeFunction.formula}
                  </code>
                </div>

                {/* Domain & Range Notes */}
                {activeFunction.domainNote && (
                  <div className="mt-3 flex items-start gap-2 text-xs text-neutral-400 bg-neutral-800/40 p-2.5 rounded-xl border border-neutral-800">
                    <HelpCircle className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                    <span>{activeFunction.domainNote}</span>
                  </div>
                )}

                {/* Worked Example */}
                <div className="mt-4 p-3.5 rounded-xl bg-neutral-800/60 border border-neutral-700/60">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider block mb-1">
                    Worked Calculation Example
                  </span>
                  <div className="flex items-center justify-between text-sm font-mono">
                    <span className="text-white font-medium">{activeFunction.exampleInput}</span>
                    <span className="text-neutral-400">=</span>
                    <span className="text-emerald-400 font-bold">{activeFunction.exampleOutput}</span>
                  </div>
                </div>
              </div>

              {/* Try It Action */}
              <button
                type="button"
                onClick={() => onTryExample(activeFunction.exampleInput)}
                className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Load &quot;{activeFunction.exampleInput}&quot; in Calculator</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="py-20 text-center text-neutral-500 text-sm">
              Select a function from the list to view detailed documentation.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
