import React from 'react';
import { Terminal, CheckCircle2, Zap, ArrowRight } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Type or Compose',
      description: 'Enter natural mathematical expressions like sin(45) + √25 × 3 or use the tactile scientific keypad.',
    },
    {
      num: '02',
      title: 'Safe AST Evaluation',
      description: 'The zero-dependency mathematical parser constructs an abstract syntax tree enforcing standard operator precedence.',
    },
    {
      num: '03',
      title: 'Angle & Notation Modes',
      description: 'Trigonometric operations respect the active DEG/RAD switch, and results format dynamically in standard or scientific notation.',
    },
    {
      num: '04',
      title: 'Inspect & Store',
      description: 'Inspect step-by-step mathematical reasoning, copy exact figures, commit values to memory, or search past calculations.',
    },
  ];

  const syntaxExamples = [
    { syntax: 'sin(90)', result: '1 (in DEG mode) or 0.893997 (in RAD mode)' },
    { syntax: '√144 + 10', result: '22 (evaluated step-by-step)' },
    { syntax: '5!', result: '120 (5 × 4 × 3 × 2 × 1)' },
    { syntax: '5 nCr 2', result: '10 (combinations: 5 choose 2)' },
    { syntax: '2^10', result: '1024 (power exponentiation)' },
    { syntax: 'log(100) + ln(e)', result: '2 + 1 = 3' },
  ];

  return (
    <section id="guide" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20 border-t border-neutral-200 dark:border-neutral-800">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs uppercase font-extrabold tracking-widest text-cyan-600 dark:text-cyan-400 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 inline-block mb-3">
          Workflow
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
          How Nexus Calc Works
        </h2>
        <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
          Built on a deterministic mathematical evaluation architecture designed for speed, safety, and transparency.
        </p>
      </div>

      {/* 4 Step Process Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {steps.map((s, idx) => (
          <div
            key={idx}
            className="p-6 rounded-3xl bg-neutral-50 dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 relative flex flex-col justify-between"
          >
            <div>
              <span className="font-mono text-3xl font-black text-cyan-500/40 dark:text-cyan-400/30 block mb-3">
                {s.num}
              </span>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-2">
                {s.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {s.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Syntax Quick Reference Box */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-925 to-black text-white border border-neutral-800 shadow-xl">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-neutral-800">
          <Terminal className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-lg font-bold text-white">Syntax & Expression Reference</h3>
            <p className="text-xs text-neutral-400">Examples of valid mathematical notation supported by the engine</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {syntaxExamples.map((item, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-neutral-850/80 border border-neutral-750 flex flex-col justify-between"
            >
              <div className="font-mono text-xs font-bold text-cyan-300 mb-1">
                {item.syntax}
              </div>
              <div className="text-[11px] text-neutral-400">
                → {item.result}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
