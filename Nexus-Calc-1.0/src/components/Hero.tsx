import React from 'react';
import { ArrowDown, Sparkles, BookOpen, ShieldCheck, Zap, Cpu, Compass } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onOpenCalculator: () => void;
  onExploreFeatures: () => void;
}

const FLOATING_SYMBOLS = [
  { symbol: 'π', top: '12%', left: '8%', delay: 0, size: 'text-4xl sm:text-5xl', color: 'text-cyan-400/40' },
  { symbol: '√', top: '22%', left: '88%', delay: 1.2, size: 'text-5xl sm:text-6xl', color: 'text-indigo-400/40' },
  { symbol: '∑', top: '68%', left: '6%', delay: 0.6, size: 'text-4xl sm:text-5xl', color: 'text-sky-400/35' },
  { symbol: '∞', top: '75%', left: '84%', delay: 1.8, size: 'text-5xl sm:text-6xl', color: 'text-emerald-400/35' },
  { symbol: 'sin', top: '18%', left: '72%', delay: 0.4, size: 'text-2xl sm:text-3xl font-mono', color: 'text-purple-400/40' },
  { symbol: 'cos', top: '80%', left: '22%', delay: 1.5, size: 'text-2xl sm:text-3xl font-mono', color: 'text-blue-400/35' },
  { symbol: 'tan', top: '35%', left: '16%', delay: 2.1, size: 'text-2xl sm:text-3xl font-mono', color: 'text-pink-400/35' },
  { symbol: 'x²', top: '55%', left: '92%', delay: 0.9, size: 'text-3xl sm:text-4xl font-mono', color: 'text-teal-400/40' },
  { symbol: 'log', top: '10%', left: '42%', delay: 1.7, size: 'text-2xl sm:text-3xl font-mono', color: 'text-amber-400/35' },
  { symbol: '∫', top: '48%', left: '4%', delay: 2.4, size: 'text-4xl sm:text-5xl font-serif', color: 'text-violet-400/40' },
  { symbol: 'Δ', top: '60%', left: '76%', delay: 1.1, size: 'text-3xl sm:text-4xl', color: 'text-cyan-400/35' },
  { symbol: 'θ', top: '85%', left: '64%', delay: 0.7, size: 'text-3xl sm:text-4xl', color: 'text-sky-400/40' },
];

export const Hero: React.FC<HeroProps> = ({ onOpenCalculator, onExploreFeatures }) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 border-b border-neutral-200 dark:border-neutral-800/60 bg-gradient-to-b from-neutral-50 via-white to-neutral-100/60 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 transition-colors">
      {/* Background radial glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[900px] h-[350px] sm:h-[450px] bg-gradient-to-tr from-cyan-500/10 via-sky-500/10 to-indigo-500/10 dark:from-cyan-500/15 dark:via-indigo-500/10 dark:to-purple-500/15 blur-3xl rounded-full" />
        <div className="absolute -top-10 right-10 w-72 h-72 bg-cyan-500/5 dark:bg-cyan-500/10 blur-2xl rounded-full" />
        <div className="absolute -bottom-10 left-10 w-80 h-80 bg-indigo-500/5 dark:bg-indigo-500/10 blur-2xl rounded-full" />
      </div>

      {/* Floating Mathematical Symbols */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {FLOATING_SYMBOLS.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{
              opacity: [0.3, 0.7, 0.3],
              y: [-8, 8, -8],
              rotate: [-4, 4, -4],
            }}
            transition={{
              duration: 6 + (idx % 4) * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: item.delay,
            }}
            style={{ top: item.top, left: item.left }}
            className={`absolute font-bold drop-shadow-sm ${item.size} ${item.color} filter backdrop-blur-[0.5px]`}
          >
            {item.symbol}
          </motion.div>
        ))}
      </div>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Subtle Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 mb-6 shadow-sm backdrop-blur-md"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
          <span>Next-Generation Mathematical Workspace</span>
        </motion.div>

        {/* Hero Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-[1.1]"
        >
          Calculate{' '}
          <span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 bg-clip-text text-transparent">
            Beyond Limits.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-base sm:text-xl text-neutral-600 dark:text-neutral-300 max-w-3xl mx-auto font-normal leading-relaxed"
        >
          A modern scientific calculator designed for powerful calculations, clear thinking, and effortless interaction.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={onOpenCalculator}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-white bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Open Calculator</span>
            <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          </button>

          <button
            onClick={onExploreFeatures}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-neutral-800 dark:text-neutral-200 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800/90 border border-neutral-200 dark:border-neutral-700/80 shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
            <span>Explore Features</span>
          </button>
        </motion.div>

        {/* Feature Highlights Grid */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto pt-6 border-t border-neutral-200/80 dark:border-neutral-800/80"
        >
          <div className="flex items-center gap-2 text-left p-2 rounded-lg bg-neutral-100/60 dark:bg-neutral-900/40 border border-neutral-200/50 dark:border-neutral-800/50">
            <Zap className="w-4 h-4 text-cyan-500 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">Real-Time AST</p>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Live preview as you type</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-left p-2 rounded-lg bg-neutral-100/60 dark:bg-neutral-900/40 border border-neutral-200/50 dark:border-neutral-800/50">
            <Compass className="w-4 h-4 text-sky-500 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">DEG | RAD</p>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Full trigonometric suite</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-left p-2 rounded-lg bg-neutral-100/60 dark:bg-neutral-900/40 border border-neutral-200/50 dark:border-neutral-800/50">
            <Cpu className="w-4 h-4 text-indigo-500 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">Step-by-Step</p>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Clear solution logic</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-left p-2 rounded-lg bg-neutral-100/60 dark:bg-neutral-900/40 border border-neutral-200/50 dark:border-neutral-800/50">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-neutral-900 dark:text-white">100% Client-Side</p>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Zero tracking or servers</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
