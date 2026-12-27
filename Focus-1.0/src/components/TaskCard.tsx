import React from 'react';
import { Task } from '../types/task';
import { formatDueDateDisplay } from '../utils/dateUtils';
import { Check, Clock, Calendar, Pencil, Trash2, Play, RotateCcw } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onFocus: (task: Task) => void;
  onRestore?: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  onFocus,
  onRestore,
}) => {
  const dueInfo = formatDueDateDisplay(task.dueDate, task.dueTime);

  const getPriorityBadge = () => {
    switch (task.priority) {
      case 'high':
        return (
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/40">
            High
          </span>
        );
      case 'medium':
        return (
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40">
            Medium
          </span>
        );
      case 'low':
        return (
          <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            Low
          </span>
        );
      default:
        return null;
    }
  };

  const getCategoryBadge = () => {
    const categoryLabels: Record<string, string> = {
      personal: 'Personal',
      work: 'Work',
      study: 'Study',
      ideas: 'Ideas',
    };
    const label = categoryLabels[task.category] || task.category;
    return (
      <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200/70 dark:border-gray-700">
        {label}
      </span>
    );
  };

  return (
    <div
      id={`task-card-${task.id}`}
      className={`group relative flex items-center justify-between p-4 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all duration-200 ${
        task.completed
          ? 'bg-gray-50/70 dark:bg-[#101520]/60 border-gray-200/60 dark:border-gray-800/60 opacity-75'
          : 'bg-white dark:bg-[#121824] border-gray-200/80 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-xs'
      }`}
    >
      {/* Left Checkbox and Main Content */}
      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1 min-w-0 pr-2">
        {/* Checkbox */}
        <button
          id={`toggle-task-${task.id}`}
          onClick={() => onToggle(task.id)}
          aria-label={task.completed ? 'Mark task as incomplete' : 'Mark task as complete'}
          className={`shrink-0 w-6 h-6 rounded-lg sm:rounded-xl border flex items-center justify-center transition-all cursor-pointer mt-0.5 sm:mt-0 ${
            task.completed
              ? 'bg-[#0055ff] border-[#0055ff] text-white shadow-xs'
              : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-[#0055ff] dark:hover:border-blue-400'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        {/* Task Details */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm sm:text-base font-semibold tracking-tight transition-all truncate ${
                task.completed
                  ? 'line-through text-gray-400 dark:text-gray-500 font-normal'
                  : 'text-gray-900 dark:text-white'
              }`}
            >
              {task.title}
            </span>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-1.5 ml-1">
              {getPriorityBadge()}
              {getCategoryBadge()}
            </div>
          </div>

          {/* Description (if present) */}
          {task.description && !task.completed && (
            <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Due date info */}
          {dueInfo.status !== 'none' && !task.completed && (
            <div className="mt-1.5 flex items-center gap-1 text-xs">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span
                className={`font-medium ${
                  dueInfo.status === 'overdue'
                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                    : dueInfo.status === 'today'
                    ? 'text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {dueInfo.label}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons (visible on hover on desktop, always visible on mobile) */}
      <div className="flex items-center gap-1 shrink-0">
        {!task.completed && (
          <button
            id={`focus-task-btn-${task.id}`}
            onClick={() => onFocus(task)}
            title="Start Focus Session on this task"
            className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-full hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
          </button>
        )}

        {task.completed ? (
          <button
            id={`restore-task-btn-${task.id}`}
            onClick={() => (onRestore ? onRestore(task.id) : onToggle(task.id))}
            title="Restore Task"
            className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        ) : (
          <button
            id={`edit-task-btn-${task.id}`}
            onClick={() => onEdit(task)}
            title="Edit Task"
            className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}

        <button
          id={`delete-task-btn-${task.id}`}
          onClick={() => onDelete(task)}
          title="Delete Task"
          className="p-2 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
