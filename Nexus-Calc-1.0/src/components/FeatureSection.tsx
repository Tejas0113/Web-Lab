import React from 'react';
import { Layers, History, Keyboard, BookOpen, Bookmark, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export const FeatureSection: React.FC = () => {
  const features = [
    {
      icon: Layers,
      title: 'Scientific Suite',
      description:
        'Complete suite of trigonometric (sin, cos, tan, cot, sec, csc), inverse, hyperbolic, logarithmic, root, and combinatorics (nCr, nPr, n!) solvers.',
      color: 'from-cyan-500/20 to-blue-500/10 text-cyan-400 border-cyan-500/30',
    },
    {
      icon: History,
      title: 'Smart History & Search',
      description:
        'Every calculation is automatically preserved in client storage. Search previous formulas by keyword or reuse expressions with a single click.',
      color: 'from-sky-500/20 to-indigo-500/10 text-sky-400 border-sky-500/30',
    },
    {
      icon: Keyboard,
      title: 'Keyboard Ready',
      description:
        'Designed for high-speed calculation workflows. Type numbers, operators (+, -, *, /), powers (^), factorials (!), Enter to solve, and Esc to clear.',
      color: 'from-indigo-500/20 to-purple-500/10 text-indigo-400 border-indigo-500/30',
    },
    {
      icon: BookOpen,
      title: 'Educational Explorer',
      description:
        'Understand how mathematics works. View step-by-step evaluation sequences and explore definitions, formulas, and domains for all functions.',
      color: 'from-purple-500/20 to-pink-500/10 text-purple-400 border-purple-500/30',
    },
    {
      icon: Bookmark,
      title: 'Memory Engine',
      description:
        'Full memory register operations (MC, MR, M+, M−, MS) with live visual badges and detailed transaction audit history.',
      color: 'from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/30',
    },
    {
      icon: ShieldCheck,
      title: 'Private by Design',
      description:
        'Everything runs 100% inside your local browser instance. Zero server round-trips, zero analytics tracking, and zero data leakage.',
      color: 'from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/30',
    },
  ];

  return (
    <section id="features" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20 border-t border-neutral-200 dark:border-neutral-800">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs uppercase font-extrabold tracking-widest text-cyan-600 dark:text-cyan-400 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 inline-block mb-3">
          Architecture & Capabilities
        </span>
        <h2 className="text-3xl sm:text-5xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
          More Than a Calculator.
        </h2>
        <p className="mt-4 text-base sm:text-lg text-neutral-600 dark:text-neutral-400">
          Engineered as a modern mathematical workstation for students, researchers, engineers, and developers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="p-6 sm:p-7 rounded-3xl bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800/80 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} border flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-xs`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-2.5">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
