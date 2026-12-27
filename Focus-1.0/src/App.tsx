import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from './hooks/useTheme';
import { useTasks } from './hooks/useTasks';
import { ActiveTab, Task } from './types/task';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TaskManager } from './components/TaskManager';
import { FocusMode } from './components/FocusMode';
import { ProgressSection } from './components/ProgressSection';
import { Features } from './components/Features';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { TaskModal } from './components/TaskModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { QuickCaptureModal } from './components/QuickCaptureModal';

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const {
    tasks,
    filteredTasks,
    stats,
    filter,
    setFilter,
    sort,
    setSort,
    searchQuery,
    setSearchQuery,
    addTask,
    editTask,
    deleteTask,
    toggleTask,
    restoreTask,
    clearCompleted,
  } = useTasks();

  const [activeTab, setActiveTab] = useState<ActiveTab>('product');
  const [selectedFocusTask, setSelectedFocusTask] = useState<Task | null>(null);

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);

  // Delete & Clear Confirm Dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    isDestructive: boolean;
    confirmLabel: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    isDestructive: false,
    confirmLabel: 'Confirm',
    onConfirm: () => {},
  });

  const taskManagerRef = useRef<HTMLDivElement>(null);

  // Global keyboard shortcut for Cmd+K / Ctrl+K Quick Capture
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickCaptureOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleStartOrganizing = () => {
    setActiveTab('product');
    setTimeout(() => {
      if (taskManagerRef.current) {
        taskManagerRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  const handleOpenFocusMode = (task?: Task) => {
    if (task) {
      setSelectedFocusTask(task);
    } else if (tasks.length > 0) {
      const active = tasks.find(t => !t.completed);
      setSelectedFocusTask(active || tasks[0]);
    }
    setActiveTab('focus-mode');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open Edit Task Modal
  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  // Open Add Task Modal
  const handleAddNewClick = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  // Save Task (Create or Update)
  const handleSaveTask = (taskData: {
    title: string;
    description?: string;
    priority: Task['priority'];
    category: Task['category'];
    dueDate?: string;
    dueTime?: string;
  }) => {
    if (editingTask) {
      editTask(editingTask.id, taskData);
    } else {
      addTask(taskData);
    }
  };

  // Trigger Delete confirmation
  const handleDeleteClick = (task: Task) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete this task?',
      message: `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
      isDestructive: true,
      confirmLabel: 'Delete',
      onConfirm: () => {
        deleteTask(task.id);
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  // Trigger Clear Completed confirmation
  const handleClearCompletedClick = () => {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) return;

    setConfirmDialog({
      isOpen: true,
      title: 'Remove all completed tasks?',
      message: `This will permanently remove ${completedCount} completed ${
        completedCount === 1 ? 'task' : 'tasks'
      } from your list.`,
      isDestructive: true,
      confirmLabel: 'Clear Completed',
      onConfirm: () => {
        clearCompleted();
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfcfd] dark:bg-[#0b0f17] text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Sticky Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={tab => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onStartOrganizing={handleStartOrganizing}
        remainingCount={stats.remaining}
      />

      {/* Main Content Area based on Active Tab */}
      <div className="flex-1">
        {activeTab === 'product' && (
          <div className="space-y-4">
            {/* Hero with interactive Today's preview */}
            <Hero
              tasks={tasks}
              stats={stats}
              onToggleTask={toggleTask}
              onStartOrganizing={handleStartOrganizing}
              onOpenFocusMode={handleOpenFocusMode}
              onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
            />

            {/* Main Task Management Workspace */}
            <div ref={taskManagerRef}>
              <TaskManager
                tasks={tasks}
                filteredTasks={filteredTasks}
                stats={stats}
                filter={filter}
                onSelectFilter={setFilter}
                sort={sort}
                onSelectSort={setSort}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onAddTask={addTask}
                onToggleTask={toggleTask}
                onEditTask={handleEditClick}
                onDeleteTask={handleDeleteClick}
                onRestoreTask={restoreTask}
                onClearCompleted={handleClearCompletedClick}
                onOpenFocusMode={handleOpenFocusMode}
                onOpenAddModal={handleAddNewClick}
              />
            </div>

            {/* Feature Showcase */}
            <Features
              onExploreFocus={() => {
                setActiveTab('focus-mode');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onStartOrganizing={handleStartOrganizing}
            />

            {/* Final CTA */}
            <FinalCTA onStartOrganizing={handleStartOrganizing} />
          </div>
        )}

        {activeTab === 'focus-mode' && (
          <FocusMode
            tasks={tasks}
            stats={stats}
            selectedTaskId={selectedFocusTask?.id}
            onToggleTask={toggleTask}
            onSelectTaskToFocus={task => setSelectedFocusTask(task)}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressSection
            tasks={tasks}
            stats={stats}
            onStartOrganizing={handleStartOrganizing}
            onOpenFocusMode={() => {
              setActiveTab('focus-mode');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'features' && (
          <div className="pt-6">
            <Features
              onExploreFocus={() => {
                setActiveTab('focus-mode');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onStartOrganizing={handleStartOrganizing}
            />
            <FinalCTA onStartOrganizing={handleStartOrganizing} />
          </div>
        )}
      </div>

      {/* Footer */}
      <Footer
        onSelectTab={tab => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Create / Edit Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
      />

      {/* Confirmation Dialog (Destructive actions) */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        isDestructive={confirmDialog.isDestructive}
        confirmLabel={confirmDialog.confirmLabel}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
      />

      {/* Quick Thought Capture Modal (Cmd+K) */}
      <QuickCaptureModal
        isOpen={isQuickCaptureOpen}
        onClose={() => setIsQuickCaptureOpen(false)}
        onAddTask={taskData => {
          addTask(taskData);
        }}
      />
    </div>
  );
}
