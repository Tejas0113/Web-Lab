import React from 'react';
import { Task, TaskStats } from '../types/task';
import { MoreHorizontal, ArrowRight, Sparkles, Check, CheckCircle2, Command } from 'lucide-react';

interface HeroProps {
  tasks: Task[];
  stats: TaskStats;
  onToggleTask: (id: string) => void;
  onStartOrganizing: () => void;
  onOpenFocusMode: (task?: Task) => void;
  onOpenQuickCapture: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  tasks,
  stats,
  onToggleTask,
  onStartOrganizing,
  onOpenFocusMode,
  onOpenQuickCapture,
}) => {
  // Take up to 3 active or top tasks for the hero preview
  const displayTasks = tasks.slice(0, 3);

  return (
    <section id="hero-section" className="pt-10 pb-16 md:pt-16 md:pb-24 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Main Headline */}
        <h1
          id="hero-title"
          className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-[1.1]"
        >
          Your day.
          <br />
          <span className="text-[#0055ff] dark:text-[#3b82f6]">Focused.</span>
        </h1>

        {/* Supporting Subtitle */}
        <p
          id="hero-subtitle"
          className="mt-6 text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto font-normal leading-relaxed"
        >
          Organize your tasks, focus on what matters, and turn small actions into meaningful progress.
        </p>

        {/* CTA Action Buttons */}
        <div id="hero-actions" className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <button
            id="hero-start-btn"
            onClick={onStartOrganizing}
            className="px-6 py-3 rounded-full bg-[#0055ff] hover:bg-[#0047d6] text-white font-medium text-sm sm:text-base shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-2"
          >
            <span>Start Organizing</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            id="hero-demo-btn"
            onClick={() => onOpenFocusMode(displayTasks[0])}
            className="px-6 py-3 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium text-sm sm:text-base transition-all active:scale-95 cursor-pointer"
          >
            <span>Try Focus Mode</span>
          </button>
        </div>

        {/* Interactive Live Preview Component (from Reference Image 1) */}
        <div
          id="hero-preview-container"
          className="mt-14 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 text-left"
        >
          {/* Left Column: Today's Focus Card */}
          <div
            id="hero-today-focus-card"
            className="md:col-span-7 bg-white dark:bg-[#121824] rounded-3xl p-6 sm:p-7 border border-gray-100 dark:border-gray-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] transition-all"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Today's Focus</h2>
              <button
                onClick={onStartOrganizing}
                title="Manage All Tasks"
                className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>

            {/* Task Item Rows in Preview */}
            <div className="space-y-3">
              {displayTasks.map((task, idx) => {
                const isSelected = idx === 1 && !task.completed; // middle one highlighted as in-progress like mockup
                return (
                  <div
                    key={task.id}
                    id={`hero-task-preview-${task.id}`}
                    onClick={() => onToggleTask(task.id)}
                    className={`group relative flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20 shadow-xs'
                        : 'border-gray-200/80 dark:border-gray-800 bg-white dark:bg-[#151c2a] hover:border-gray-300 dark:hover:border-gray-700'
                    }`}
                  >
                    {/* Circle Checkbox */}
                    <div className="pt-0.5">
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                          task.completed
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : isSelected
                            ? 'border-blue-600 text-blue-600'
                            : 'border-gray-300 dark:border-gray-600 group-hover:border-blue-500'
                        }`}
                      >
                        {task.completed ? (
                          <Check className="w-3 h-3 stroke-[3]" />
                        ) : isSelected ? (
                          <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
                        ) : null}
                      </div>
                    </div>

                    {/* Task Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold truncate ${
                            task.completed
                              ? 'line-through text-gray-400 dark:text-gray-500'
                              : 'text-gray-900 dark:text-white'
                          }`}
                        >
                          {task.title}
                        </span>
                        {task.priority === 'high' && (
                          <span className="shrink-0 px-2 py-0.5 text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-full border border-rose-200/60 dark:border-rose-800/40">
                            High Priority
                          </span>
                        )}
                      </div>

                      {/* Subtitle tag / due metadata */}
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {isSelected
                          ? 'In Progress • 25 min remaining'
                          : task.dueDate
                          ? `Due Today • ${task.category.charAt(0).toUpperCase() + task.category.slice(1)}`
                          : `${task.category.charAt(0).toUpperCase() + task.category.slice(1)}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Weekly Progress & Capture Thought Cards */}
          <div className="md:col-span-5 flex flex-col gap-6">
            {/* Top Widget: Weekly Progress Circle */}
            <div
              id="hero-weekly-progress-widget"
              className="bg-white dark:bg-[#121824] rounded-3xl p-6 border border-gray-100 dark:border-gray-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-gray-500 dark:text-gray-400 uppercase">
                  Weekly Progress
                </span>
                <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {stats.streakDays}-day streak
                </span>
              </div>

              {/* Circular Radial Donut */}
              <div className="my-3 flex items-center justify-center">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="10"
                      className="text-gray-100 dark:text-gray-800"
                      fill="transparent"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="10"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - (stats.completionRate || 75) / 100)}
                      strokeLinecap="round"
                      className="text-[#0055ff] transition-all duration-1000 ease-out"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                      {stats.completionRate || 75}%
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-center text-gray-600 dark:text-gray-300 font-medium">
                {stats.completed > 0
                  ? `Great pace! ${stats.completed} tasks completed this week.`
                  : 'Start your day by organizing high-priority tasks.'}
              </p>
            </div>

            {/* Bottom Widget: Capture Thought in vibrant blue */}
            <div
              id="hero-capture-thought-widget"
              onClick={onOpenQuickCapture}
              className="bg-[#0055ff] hover:bg-[#0047d6] text-white rounded-3xl p-6 shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  Quick Capture
                </span>
                <h3 className="text-lg font-bold text-white mt-1">Capture Thought</h3>
              </div>

              <div className="mt-5 bg-white/15 hover:bg-white/20 border border-white/20 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-white/90 transition-colors">
                <span className="truncate">Type 'cmd+k' to add a new task...</span>
                <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 ml-2">
                  ⌘K
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
