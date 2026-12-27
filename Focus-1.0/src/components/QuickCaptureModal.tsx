import React, { useState, useEffect } from 'react';
import { Priority, Category } from '../types/task';
import { Command, Sparkles, X, Plus } from 'lucide-react';

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (taskData: {
    title: string;
    priority?: Priority;
    category?: Category;
    dueDate?: string;
  }) => void;
}

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  onClose,
  onAddTask,
}) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('ideas');

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setPriority('medium');
      setCategory('ideas');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title: title.trim(),
      priority,
      category,
      dueDate: new Date().toISOString().split('T')[0],
    });
    onClose();
  };

  return (
    <div
      id="quick-capture-backdrop"
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="quick-capture-card"
        className="w-full max-w-xl bg-white dark:bg-[#121824] rounded-3xl p-5 border border-gray-100 dark:border-gray-800 shadow-2xl animate-in zoom-in-95 duration-150"
      >
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0055ff] uppercase tracking-wider">
              <Command className="w-3.5 h-3.5" />
              <span>Quick Capture</span>
            </div>
            <span className="text-[11px] text-gray-400 font-mono">ESC to close</span>
          </div>

          <div className="py-4">
            <input
              id="quick-capture-input"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="What's on your mind? e.g. Draft blog post about focus"
              autoFocus
              className="w-full text-base sm:text-lg font-medium text-gray-900 dark:text-white placeholder-gray-400 bg-transparent focus:outline-none"
            />
          </div>

          {/* Quick tags selection */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <select
                value={category}
                onChange={e => setCategory(e.target.value as Category)}
                className="px-2.5 py-1 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none"
              >
                <option value="ideas">💡 Ideas</option>
                <option value="work">💼 Work</option>
                <option value="personal">🏠 Personal</option>
                <option value="study">📚 Study</option>
              </select>

              <select
                value={priority}
                onChange={e => setPriority(e.target.value as Priority)}
                className="px-2.5 py-1 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none"
              >
                <option value="high">🔴 High Priority</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!title.trim()}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                title.trim()
                  ? 'bg-[#0055ff] hover:bg-[#0047d6] text-white shadow-xs cursor-pointer'
                  : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Capture Task</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
