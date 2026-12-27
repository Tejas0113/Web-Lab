import React from 'react';
import { CheckCircle2, ArrowRight, Layers, Target, TrendingUp, Sparkles } from 'lucide-react';

interface FeaturesProps {
  onExploreFocus: () => void;
  onStartOrganizing: () => void;
}

export const Features: React.FC<FeaturesProps> = ({ onExploreFocus, onStartOrganizing }) => {
  return (
    <section id="features-section" className="py-16 md:py-24 border-t border-gray-100 dark:border-gray-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 sm:space-y-28">
        {/* Feature Block 1: Everything in one place (Image 1 reference) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Laptop & Desk Mockup Illustration / Visual Container */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-tr from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 p-8 sm:p-12 border border-gray-200/80 dark:border-gray-700 shadow-xl">
              {/* Clean Stylized Laptop Illustration */}
              <div className="w-full max-w-sm mx-auto bg-gray-900 rounded-2xl p-3 shadow-2xl border-4 border-gray-800">
                <div className="bg-white dark:bg-[#121824] rounded-lg p-3 space-y-2 aspect-video overflow-hidden">
                  <div className="flex items-center justify-between pb-1.5 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-rose-400" />
                      <div className="w-2 h-2 rounded-full bg-amber-400" />
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    </div>
                    <span className="text-[9px] font-semibold text-gray-400">Focus Workspace</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <div className="h-4 bg-blue-100 dark:bg-blue-900/50 rounded" />
                    <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded" />
                    <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded" />
                  </div>
                  <div className="space-y-1 pt-1">
                    <div className="h-3 bg-blue-500 rounded w-5/6" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-4/6" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/6" />
                  </div>
                </div>
              </div>
              <div className="w-32 h-2 bg-gray-400/50 dark:bg-gray-600/50 rounded-full mx-auto mt-2" />
            </div>
          </div>

          {/* Right: Copy & Details */}
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
              Everything in one place
            </h2>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
              Consolidate your tools. Focus brings your tasks, priorities, deadlines, and deep work timers into a single, unified workspace designed for clarity.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0055ff] shrink-0" />
                <span className="text-sm sm:text-base font-medium text-gray-800 dark:text-gray-200">
                  Seamless calendar integration & due date tracking
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0055ff] shrink-0" />
                <span className="text-sm sm:text-base font-medium text-gray-800 dark:text-gray-200">
                  Rich notes and multi-category task management
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0055ff] shrink-0" />
                <span className="text-sm sm:text-base font-medium text-gray-800 dark:text-gray-200">
                  100% private client-side browser persistence
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Block 2: Know what matters (Image 1 reference) */}
        <div className="bg-blue-50/50 dark:bg-[#121824]/60 rounded-3xl p-8 sm:p-14 border border-blue-100/80 dark:border-gray-800/80">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left: Copy */}
            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
                Know what matters
              </h2>
              <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                Intelligent prioritization ensures you're always working on the most impactful tasks. Let Focus handle the organization while you handle the execution.
              </p>
              <div>
                <button
                  onClick={onExploreFocus}
                  className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-[#0055ff] dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 group cursor-pointer"
                >
                  <span>Explore Focus Mode</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            {/* Right: Minimalist stacked pill progress visual (from Image 1 bottom) */}
            <div className="lg:col-span-6">
              <div className="bg-white dark:bg-[#151c2a] rounded-3xl p-6 sm:p-8 border border-gray-200/80 dark:border-gray-700/80 shadow-md space-y-4">
                {/* Thin active blue line */}
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#0055ff] h-full rounded-full w-2/5" />
                </div>
                {/* 3 subtle rounded placeholder task bars */}
                <div className="h-10 bg-gray-100 dark:bg-gray-800/80 rounded-2xl w-full flex items-center px-4">
                  <div className="w-4 h-4 rounded-full border border-blue-500 mr-3" />
                  <div className="h-2.5 bg-gray-300 dark:bg-gray-600 rounded-full w-2/3" />
                </div>
                <div className="h-10 bg-gray-100 dark:bg-gray-800/80 rounded-2xl w-4/5 flex items-center px-4">
                  <div className="w-4 h-4 rounded-full border border-amber-400 mr-3" />
                  <div className="h-2.5 bg-gray-300 dark:bg-gray-600 rounded-full w-1/2" />
                </div>
                <div className="h-10 bg-gray-100 dark:bg-gray-800/80 rounded-2xl w-11/12 flex items-center px-4">
                  <div className="w-4 h-4 rounded-full border border-emerald-400 mr-3" />
                  <div className="h-2.5 bg-gray-300 dark:bg-gray-600 rounded-full w-3/4" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Feature Value Grid Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
          <div className="bg-white dark:bg-[#121824] p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#0055ff] flex items-center justify-center mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Everything in one place</h3>
            <p className="mt-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              Keep daily tasks organized without unnecessary complexity or cognitive overload.
            </p>
          </div>

          <div className="bg-white dark:bg-[#121824] p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center mb-4">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Know what matters</h3>
            <p className="mt-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              Use visual priorities and categories to focus your energy on what drives results.
            </p>
          </div>

          <div className="bg-white dark:bg-[#121824] p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center mb-4">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">See your progress</h3>
            <p className="mt-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              Track completed tasks, calculate real completion rates, and maintain your streak.
            </p>
          </div>

          <div className="bg-white dark:bg-[#121824] p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-500 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Focus deeply</h3>
            <p className="mt-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              Use full-screen Focus Mode with Pomodoro sessions to work without distraction.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
