import React from 'react';
import { Task, TaskStats } from '../types/task';
import { CheckCircle2, CircleDot, Flame, TrendingUp, Award, Clock, ArrowRight } from 'lucide-react';

interface ProgressSectionProps {
  tasks: Task[];
  stats: TaskStats;
  onStartOrganizing: () => void;
  onOpenFocusMode: () => void;
}

export const ProgressSection: React.FC<ProgressSectionProps> = ({
  tasks,
  stats,
  onStartOrganizing,
  onOpenFocusMode,
}) => {
  // Category counts
  const personalCount = tasks.filter(t => t.category === 'personal').length;
  const workCount = tasks.filter(t => t.category === 'work').length;
  const studyCount = tasks.filter(t => t.category === 'study').length;
  const ideasCount = tasks.filter(t => t.category === 'ideas').length;

  return (
    <section id="progress-section" className="py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold tracking-widest text-[#0055ff] uppercase">
            Performance & Momentum
          </span>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-2">
            Your Progress
          </h2>
          <p className="mt-3 text-base text-gray-600 dark:text-gray-300">
            Real-time analytics calculated from your actual task interactions.
          </p>
        </div>

        {/* 4 Key Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white dark:bg-[#121824] p-6 rounded-3xl border border-gray-100 dark:border-gray-800/80 shadow-xs">
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Total Tasks
            </span>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                {stats.total}
              </span>
              <span className="text-xs text-gray-400 font-medium">all time</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#121824] p-6 rounded-3xl border border-gray-100 dark:border-gray-800/80 shadow-xs">
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Completed
            </span>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">
                {stats.completed}
              </span>
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-[#121824] p-6 rounded-3xl border border-gray-100 dark:border-gray-800/80 shadow-xs">
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Remaining
            </span>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-extrabold text-[#0055ff] dark:text-blue-400 tracking-tight">
                {stats.remaining}
              </span>
              <CircleDot className="w-5 h-5 text-blue-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-[#121824] p-6 rounded-3xl border border-gray-100 dark:border-gray-800/80 shadow-xs">
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Completion Rate
            </span>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                {stats.completionRate}
              </span>
              <span className="text-2xl font-bold text-gray-400">%</span>
            </div>
          </div>
        </div>

        {/* In-depth Breakdowns: Category Distribution & Weekly Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Category Distribution */}
          <div className="lg:col-span-6 bg-white dark:bg-[#121824] p-7 rounded-3xl border border-gray-100 dark:border-gray-800/80 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Category Distribution</h3>
              <span className="text-xs text-gray-400 font-mono">{stats.total} total</span>
            </div>

            <div className="space-y-3.5">
              {[
                { label: 'Work', count: workCount, color: 'bg-blue-600' },
                { label: 'Personal', count: personalCount, color: 'bg-emerald-500' },
                { label: 'Study', count: studyCount, color: 'bg-purple-500' },
                { label: 'Ideas', count: ideasCount, color: 'bg-amber-500' },
              ].map(cat => {
                const percent = stats.total > 0 ? Math.round((cat.count / stats.total) * 100) : 0;
                return (
                  <div key={cat.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium text-gray-700 dark:text-gray-300">
                      <span>{cat.label}</span>
                      <span className="text-gray-400 font-mono">
                        {cat.count} ({percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${percent}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${cat.color}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Habit & Streak Coach Card */}
          <div className="lg:col-span-6 bg-white dark:bg-[#121824] p-7 rounded-3xl border border-gray-100 dark:border-gray-800/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-500 uppercase tracking-wider flex items-center gap-1">
                  <Flame className="w-4 h-4 fill-current" /> Daily Streak
                </span>
                <span className="text-xs text-gray-400 font-medium">Keep Going</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.streakDays} Consecutive Days Active
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                Consistency is the key to deep work. When you focus on completing just one small task every day, progress compounds into breakthrough results.
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <button
                onClick={onOpenFocusMode}
                className="px-5 py-2.5 rounded-full bg-[#0055ff] hover:bg-[#0047d6] text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                <span>Start Focus Session</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onStartOrganizing}
                className="text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                Manage Tasks
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
