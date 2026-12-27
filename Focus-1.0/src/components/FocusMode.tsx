import React, { useState } from 'react';
import { Task, TaskStats, TimerMode } from '../types/task';
import { useFocusTimer } from '../hooks/useFocusTimer';
import { formatSecondsToTime } from '../utils/dateUtils';
import {
  Play,
  Pause,
  RotateCcw,
  Flame,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  Clock,
  ArrowRight,
} from 'lucide-react';

interface FocusModeProps {
  tasks: Task[];
  stats: TaskStats;
  selectedTaskId?: string | null;
  onToggleTask: (id: string) => void;
  onSelectTaskToFocus: (task: Task) => void;
}

export const FocusMode: React.FC<FocusModeProps> = ({
  tasks,
  stats,
  selectedTaskId,
  onToggleTask,
  onSelectTaskToFocus,
}) => {
  const activeTasks = tasks.filter(t => !t.completed);
  const currentTask = tasks.find(t => t.id === selectedTaskId) || activeTasks[0] || null;

  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const {
    mode,
    selectMode,
    remainingSeconds,
    status,
    progressPercent,
    completedSessions,
    start,
    pause,
    reset,
    completeCurrentTask,
  } = useFocusTimer(currentTask, (taskId) => {
    onToggleTask(taskId);
  });

  const formattedTime = formatSecondsToTime(remainingSeconds);

  // SVG circular radius math
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - (status === 'completed' ? 1 : progressPercent / 100));

  return (
    <section id="focus-mode-section" className="py-8 md:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Main Focus Card (matching Image 3) */}
          <div
            id="focus-timer-main-card"
            className="lg:col-span-8 bg-white dark:bg-[#121824] rounded-3xl p-8 sm:p-12 border border-gray-100 dark:border-gray-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.25)] flex flex-col items-center text-center relative overflow-hidden"
          >
            {/* Deep Work Session Pill Badge */}
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0055ff] dark:text-blue-400 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Deep Work Session</span>
            </div>

            {/* Active Task Selector / Title */}
            <div className="mt-4 max-w-md w-full relative">
              {currentTask ? (
                <div className="flex items-center justify-center gap-2">
                  <h2
                    id="focus-current-task-title"
                    className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight truncate"
                  >
                    {currentTask.title}
                  </h2>
                  <button
                    onClick={() => setIsPickerOpen(!isPickerOpen)}
                    title="Change Focus Task"
                    className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-full transition-colors cursor-pointer"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                  One task. Full attention.
                </h2>
              )}

              {/* Task Switcher Dropdown */}
              {isPickerOpen && (
                <div
                  id="task-picker-dropdown"
                  className="absolute z-20 left-0 right-0 mt-2 bg-white dark:bg-[#151c2a] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl p-2 text-left space-y-1 max-h-60 overflow-y-auto"
                >
                  <p className="text-[11px] font-bold text-gray-400 uppercase px-3 py-1">
                    Select Task to Focus:
                  </p>
                  {activeTasks.map(t => (
                    <button
                      key={t.id}
                      onClick={() => {
                        onSelectTaskToFocus(t);
                        setIsPickerOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm truncate transition-colors cursor-pointer ${
                        currentTask?.id === t.id
                          ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-semibold'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      {t.title}
                    </button>
                  ))}
                  {activeTasks.length === 0 && (
                    <p className="text-xs text-gray-400 px-3 py-2">No active tasks available.</p>
                  )}
                </div>
              )}
            </div>

            {/* Circular Timer Ring (SVG with accurate animation) */}
            <div className="my-8 sm:my-10 relative flex items-center justify-center">
              <div className="w-64 h-64 sm:w-72 sm:h-72 relative flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 300 300">
                  {/* Background track circle */}
                  <circle
                    cx="150"
                    cy="150"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="10"
                    className="text-gray-100 dark:text-gray-800"
                    fill="transparent"
                  />
                  {/* Active progress stroke */}
                  <circle
                    cx="150"
                    cy="150"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="text-[#0055ff] transition-all duration-300 ease-linear"
                    fill="transparent"
                  />
                </svg>

                {/* Center Timer Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    id="focus-timer-clock-text"
                    className="text-5xl sm:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight font-mono"
                  >
                    {formattedTime}
                  </span>
                  <span className="mt-1 text-xs sm:text-sm font-medium text-gray-400 uppercase tracking-widest">
                    {status === 'completed' ? 'Session Complete' : 'remaining'}
                  </span>
                </div>
              </div>
            </div>

            {/* Mode Presets: 15m, 25m, 45m */}
            <div className="flex items-center gap-2 mb-8">
              {([15, 25, 45] as TimerMode[]).map(mins => (
                <button
                  key={mins}
                  id={`timer-mode-${mins}m`}
                  onClick={() => selectMode(mins)}
                  disabled={status === 'running'}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    mode === mins
                      ? 'bg-blue-50 dark:bg-blue-950/80 text-[#0055ff] dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                      : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-800/80 border border-transparent'
                  } ${status === 'running' ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {mins} min
                </button>
              ))}
            </div>

            {/* Timer Action Buttons */}
            <div className="flex items-center justify-center gap-5">
              {/* Reset Button */}
              <button
                id="timer-reset-btn"
                onClick={reset}
                title="Reset timer"
                className="w-12 h-12 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center transition-all active:scale-95 shadow-xs cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              {/* Main Play / Pause Button */}
              {status === 'running' ? (
                <button
                  id="timer-pause-btn"
                  onClick={pause}
                  title="Pause timer"
                  className="w-16 h-16 rounded-full bg-[#0055ff] hover:bg-[#0047d6] text-white flex items-center justify-center shadow-lg shadow-blue-500/25 transition-all active:scale-95 cursor-pointer"
                >
                  <Pause className="w-7 h-7 fill-current" />
                </button>
              ) : (
                <button
                  id="timer-play-btn"
                  onClick={start}
                  title="Start session"
                  className="w-16 h-16 rounded-full bg-[#0055ff] hover:bg-[#0047d6] text-white flex items-center justify-center shadow-lg shadow-blue-500/25 transition-all active:scale-95 cursor-pointer pl-1"
                >
                  <Play className="w-7 h-7 fill-current" />
                </button>
              )}

              {/* Mark Task Complete Button */}
              {currentTask && (
                <button
                  id="timer-complete-task-btn"
                  onClick={completeCurrentTask}
                  title="Mark task as complete"
                  className="w-12 h-12 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center justify-center transition-all active:scale-95 shadow-xs cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Session Complete Banner */}
            {status === 'completed' && (
              <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-2xl w-full max-w-md animate-in zoom-in-95">
                <p className="text-sm font-bold text-blue-900 dark:text-blue-200">
                  Focus session complete! 🎉
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                  You took a meaningful step towards your goal.
                </p>
                <div className="mt-3 flex items-center justify-center gap-3">
                  {currentTask && (
                    <button
                      onClick={completeCurrentTask}
                      className="px-4 py-1.5 text-xs font-semibold bg-[#0055ff] text-white rounded-full hover:bg-blue-700 transition-colors"
                    >
                      Mark task complete
                    </button>
                  )}
                  <button
                    onClick={reset}
                    className="px-4 py-1.5 text-xs font-medium bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-full border border-gray-200 dark:border-gray-700"
                  >
                    Start Another Session
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column Metrics (matching Image 3) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Streak Card with Flame Icon */}
            <div
              id="focus-streak-card"
              className="bg-white dark:bg-[#121824] rounded-3xl p-6 border border-gray-100 dark:border-gray-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] flex items-center justify-between"
            >
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {stats.streakDays}-day streak
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  Keep it up! You're on fire.
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-500 flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 fill-current" />
              </div>
            </div>

            {/* Two Side-by-Side Mini Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white dark:bg-[#121824] rounded-3xl p-5 border border-gray-100 dark:border-gray-800/80 shadow-xs">
                <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
                  Tasks Completed
                </span>
                <span
                  id="stats-completed-val"
                  className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-2 block"
                >
                  {stats.completed}
                </span>
              </div>

              <div className="bg-white dark:bg-[#121824] rounded-3xl p-5 border border-gray-100 dark:border-gray-800/80 shadow-xs">
                <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
                  Remaining
                </span>
                <span
                  id="stats-remaining-val"
                  className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-2 block"
                >
                  {stats.remaining}
                </span>
              </div>
            </div>

            {/* Completion Rate & Weekly Momentum Bar Chart */}
            <div
              id="focus-completion-chart-card"
              className="bg-white dark:bg-[#121824] rounded-3xl p-6 border border-gray-100 dark:border-gray-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
            >
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
                    Completion Rate
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                      {stats.completionRate}
                    </span>
                    <span className="text-xl font-bold text-gray-400">%</span>
                  </div>
                </div>
                <span className="text-xs text-gray-400 font-medium">This Week</span>
              </div>

              {/* Weekly Bar Chart Bars (matching Image 3 design) */}
              <div className="mt-8 flex items-end justify-between gap-2 h-24 pt-4">
                {stats.weeklyHistory.map((item, i) => {
                  const isToday = i === (new Date().getDay() + 6) % 7;
                  const maxVal = Math.max(...stats.weeklyHistory.map(h => h.count), 5);
                  const barHeightPercent = Math.max(15, Math.round((item.completed / maxVal) * 100));

                  return (
                    <div key={item.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      {isToday && <div className="w-1.5 h-1.5 rounded-full bg-[#0055ff]" />}
                      <div
                        style={{ height: `${barHeightPercent}%` }}
                        className={`w-full max-w-[28px] rounded-lg transition-all duration-500 ${
                          isToday
                            ? 'bg-[#0055ff]'
                            : i % 2 === 0
                            ? 'bg-blue-300 dark:bg-blue-800'
                            : 'bg-blue-200 dark:bg-blue-900'
                        }`}
                      />
                      <span className="text-[10px] font-semibold text-gray-400 mt-1">
                        {item.shortDay}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
