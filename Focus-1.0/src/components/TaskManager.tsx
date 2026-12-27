import React, { useState } from 'react';
import { Task, FilterType, SortType, TaskStats, Category, Priority } from '../types/task';
import { TaskCard } from './TaskCard';
import { getGreeting } from '../utils/dateUtils';
import {
  Plus,
  Search,
  CheckCircle2,
  CircleDot,
  AlertCircle,
  Folder,
  Layers,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Trash2,
  Sparkles,
  Inbox,
  X,
} from 'lucide-react';

interface TaskManagerProps {
  tasks: Task[];
  filteredTasks: Task[];
  stats: TaskStats;
  filter: FilterType;
  onSelectFilter: (filter: FilterType) => void;
  sort: SortType;
  onSelectSort: (sort: SortType) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAddTask: (taskData: {
    title: string;
    description?: string;
    priority?: Priority;
    category?: Category;
    dueDate?: string;
    dueTime?: string;
  }) => Task | null;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onRestoreTask: (id: string) => void;
  onClearCompleted: () => void;
  onOpenFocusMode: (task: Task) => void;
  onOpenAddModal: () => void;
}

export const TaskManager: React.FC<TaskManagerProps> = ({
  tasks,
  filteredTasks,
  stats,
  filter,
  onSelectFilter,
  sort,
  onSelectSort,
  searchQuery,
  onSearchChange,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onRestoreTask,
  onClearCompleted,
  onOpenFocusMode,
  onOpenAddModal,
}) => {
  const [quickTitle, setQuickTitle] = useState('');
  const [completedExpanded, setCompletedExpanded] = useState(true);
  const [showFiltersOnMobile, setShowFiltersOnMobile] = useState(false);

  const greeting = getGreeting();

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    onAddTask({
      title: quickTitle,
      priority: 'medium',
      category: 'work',
      dueDate: new Date().toISOString().split('T')[0],
    });
    setQuickTitle('');
  };

  // Separate active vs completed
  const activeTasks = filteredTasks.filter(t => !t.completed);
  const completedTasks = filteredTasks.filter(t => t.completed);

  const sidebarFilters: { id: FilterType; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'all', label: 'All Tasks', icon: <Layers className="w-4 h-4" />, count: stats.total },
    { id: 'active', label: 'Active', icon: <CircleDot className="w-4 h-4" />, count: stats.remaining },
    { id: 'completed', label: 'Completed', icon: <CheckCircle2 className="w-4 h-4" />, count: stats.completed },
    { id: 'high', label: 'High Priority', icon: <AlertCircle className="w-4 h-4 text-rose-500" />, count: stats.highPriorityRemaining },
  ];

  const categoryFilters: { id: Category; label: string }[] = [
    { id: 'personal', label: 'Personal' },
    { id: 'work', label: 'Work' },
    { id: 'study', label: 'Study' },
    { id: 'ideas', label: 'Ideas' },
  ];

  return (
    <section id="task-manager-section" className="py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar (Filters & Categories) */}
          <aside
            id="task-manager-sidebar"
            className="lg:col-span-3 space-y-6 bg-white dark:bg-[#121824] p-5 rounded-3xl border border-gray-100 dark:border-gray-800/80 shadow-xs"
          >
            {/* Main status filters */}
            <div>
              <span className="text-[11px] font-bold tracking-wider text-gray-400 dark:text-gray-500 uppercase px-3">
                Views
              </span>
              <div className="mt-2 space-y-1">
                {sidebarFilters.map(item => {
                  const isActive = filter === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`sidebar-filter-${item.id}`}
                      onClick={() => onSelectFilter(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-[#0055ff] dark:text-blue-400 font-semibold shadow-xs'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100/70 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {item.icon}
                        <span>{item.label}</span>
                      </div>
                      {item.count !== undefined && (
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-mono ${
                            isActive
                              ? 'bg-[#0055ff] text-white'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category filters */}
            <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
              <span className="text-[11px] font-bold tracking-wider text-gray-400 dark:text-gray-500 uppercase px-3">
                Categories
              </span>
              <div className="mt-2 space-y-1">
                {categoryFilters.map(c => {
                  const isActive = filter === c.id;
                  const count = tasks.filter(t => t.category === c.id).length;
                  return (
                    <button
                      key={c.id}
                      id={`sidebar-category-${c.id}`}
                      onClick={() => onSelectFilter(c.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2 rounded-2xl text-sm transition-all cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-[#0055ff] dark:text-blue-400 font-semibold'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/70 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Folder className="w-3.5 h-3.5 opacity-60" />
                        <span>{c.label}</span>
                      </div>
                      <span className="text-xs text-gray-400 font-mono">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Task List Area */}
          <main id="task-manager-main" className="lg:col-span-9 space-y-6">
            {/* Header Greeting & dynamic remaining count (matching Image 2) */}
            <div>
              <h1
                id="task-header-greeting"
                className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white"
              >
                {greeting}
              </h1>
              <p
                id="task-header-count"
                className="mt-2 text-base sm:text-lg text-gray-600 dark:text-gray-300 font-normal"
              >
                {stats.remaining === 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    All caught up! No tasks remaining today.
                  </span>
                ) : (
                  `You have ${stats.remaining} ${stats.remaining === 1 ? 'task' : 'tasks'} remaining today.`
                )}
              </p>
            </div>

            {/* Quick Add Task Input Box (matching Image 2) */}
            <div
              id="quick-add-task-container"
              className="relative bg-white dark:bg-[#121824] rounded-2xl sm:rounded-3xl p-2 sm:p-2.5 border border-gray-200/80 dark:border-gray-800 shadow-xs focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all"
            >
              <form onSubmit={handleQuickSubmit} className="flex items-center gap-2">
                <input
                  id="quick-add-input"
                  type="text"
                  value={quickTitle}
                  onChange={e => setQuickTitle(e.target.value)}
                  placeholder="Add a new task..."
                  className="flex-1 px-4 py-2.5 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 text-sm sm:text-base font-medium focus:outline-none"
                />

                {/* Open full modal button for details */}
                <button
                  type="button"
                  id="open-full-modal-btn"
                  onClick={onOpenAddModal}
                  title="Detailed Task Creation"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Options</span>
                </button>

                {/* Submit button */}
                <button
                  type="submit"
                  id="quick-add-submit-btn"
                  aria-label="Add task"
                  className="w-10 h-10 rounded-xl sm:rounded-2xl bg-[#0055ff] hover:bg-[#0047d6] text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 cursor-pointer shrink-0"
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </button>
              </form>
            </div>

            {/* Controls Bar: Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="task-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={e => onSearchChange(e.target.value)}
                  placeholder="Search tasks by title, description, or tag..."
                  className="w-full pl-10 pr-9 py-2 rounded-xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-[#121824] text-xs sm:text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 whitespace-nowrap">
                  Sort:
                </span>
                <select
                  id="task-sort-select"
                  value={sort}
                  onChange={e => onSelectSort(e.target.value as SortType)}
                  className="px-3 py-2 rounded-xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-[#121824] text-xs font-medium text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="priority">Priority (High to Low)</option>
                  <option value="dueDate">Due Date</option>
                </select>
              </div>
            </div>

            {/* Active Tasks Section */}
            <div id="active-tasks-container" className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold tracking-wider text-gray-500 dark:text-gray-400 uppercase">
                  Active Tasks ({activeTasks.length})
                </h2>
                {activeTasks.length > 0 && (
                  <button
                    onClick={() => onOpenFocusMode(activeTasks[0])}
                    className="text-xs text-[#0055ff] dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Focus on top task
                  </button>
                )}
              </div>

              {activeTasks.length === 0 ? (
                /* Empty state */
                <div
                  id="empty-active-tasks"
                  className="text-center py-12 px-4 rounded-3xl border border-dashed border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/20"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0055ff] dark:text-blue-400 flex items-center justify-center mx-auto mb-3">
                    <Inbox className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    {searchQuery ? 'No matching tasks found' : 'Nothing left to do.'}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
                    {searchQuery
                      ? 'Try adjusting your search terms or filters.'
                      : 'Enjoy the moment or add something new to build momentum.'}
                  </p>
                  {searchQuery ? (
                    <button
                      onClick={() => onSearchChange('')}
                      className="mt-4 px-4 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-full hover:bg-blue-50 dark:hover:bg-blue-950/50"
                    >
                      Clear Search
                    </button>
                  ) : (
                    <button
                      onClick={onOpenAddModal}
                      className="mt-4 px-5 py-2 text-xs font-semibold text-white bg-[#0055ff] hover:bg-[#0047d6] rounded-full shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      Add a task
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggle={onToggleTask}
                      onEdit={onEditTask}
                      onDelete={onDeleteTask}
                      onFocus={onOpenFocusMode}
                      onRestore={onRestoreTask}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Completed Tasks Accordion */}
            {completedTasks.length > 0 && (
              <div id="completed-tasks-container" className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between mb-3">
                  <button
                    id="toggle-completed-accordion-btn"
                    onClick={() => setCompletedExpanded(!completedExpanded)}
                    className="flex items-center gap-2 text-xs font-bold tracking-wider text-gray-500 dark:text-gray-400 uppercase hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer"
                  >
                    {completedExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    <span>Completed ({completedTasks.length})</span>
                  </button>

                  <button
                    id="clear-completed-btn"
                    onClick={onClearCompleted}
                    className="text-xs font-medium text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Completed</span>
                  </button>
                </div>

                {completedExpanded && (
                  <div className="space-y-2.5">
                    {completedTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggle={onToggleTask}
                        onEdit={onEditTask}
                        onDelete={onDeleteTask}
                        onFocus={onOpenFocusMode}
                        onRestore={onRestoreTask}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </section>
  );
};
