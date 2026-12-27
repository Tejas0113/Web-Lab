export type Priority = 'low' | 'medium' | 'high';

export type Category = 'personal' | 'work' | 'study' | 'ideas';

export type FilterType = 'all' | 'active' | 'completed' | 'high' | Category;

export type SortType = 'newest' | 'oldest' | 'priority' | 'dueDate';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM
  createdAt: string; // ISO string
  completedAt?: string | null;
}

export interface TaskStats {
  total: number;
  completed: number;
  remaining: number;
  completionRate: number;
  highPriorityRemaining: number;
  streakDays: number;
  weeklyCompleted: number;
  weeklyHistory: { day: string; shortDay: string; count: number; completed: number }[];
}

export type ActiveTab = 'product' | 'features' | 'focus-mode' | 'progress';

export type TimerMode = 15 | 25 | 45;

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';
