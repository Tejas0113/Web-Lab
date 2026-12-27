import { Task } from '../types/task';

const TASKS_STORAGE_KEY = 'focus_tasks_v1';
const THEME_STORAGE_KEY = 'focus_theme_v1';
const TIMER_STORAGE_KEY = 'focus_timer_settings_v1';
const STREAK_STORAGE_KEY = 'focus_streak_v1';

export const INITIAL_DEFAULT_TASKS: Task[] = [
  {
    id: 'initial-1',
    title: 'Finish Python assignment',
    description: 'Complete the remaining graph algorithm exercises and submit via portal.',
    completed: false,
    priority: 'high',
    category: 'study',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '18:00',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    completedAt: null,
  },
  {
    id: 'initial-2',
    title: 'Review meeting notes',
    description: 'Go over product roadmap feedback from design team sync.',
    completed: false,
    priority: 'medium',
    category: 'work',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    dueTime: '10:00',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    completedAt: null,
  },
  {
    id: 'initial-3',
    title: 'Call Mom',
    description: 'Catch up and plan weekend family dinner.',
    completed: false,
    priority: 'low',
    category: 'personal',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '19:30',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    completedAt: null,
  },
  {
    id: 'initial-4',
    title: 'Finalize Q3 Marketing Strategy',
    description: 'Review quarterly goals and deliver executive summary slide deck.',
    completed: false,
    priority: 'high',
    category: 'work',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '16:00',
    createdAt: new Date(Date.now() - 3600000 * 20).toISOString(),
    completedAt: null,
  },
  {
    id: 'initial-5',
    title: 'Design System Review',
    description: 'Audit typography tokens and button states across all components.',
    completed: false,
    priority: 'medium',
    category: 'work',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    dueTime: '14:00',
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    completedAt: null,
  },
  {
    id: 'initial-6',
    title: 'Grocery shopping',
    description: 'Fresh vegetables, almond milk, coffee beans, and whole grain bread.',
    completed: true,
    priority: 'low',
    category: 'personal',
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    dueTime: '11:00',
    createdAt: new Date(Date.now() - 3600000 * 30).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: 'initial-7',
    title: 'Explore deep work techniques',
    description: 'Read Cal Newport chapters on rhythmic scheduling and attention residue.',
    completed: true,
    priority: 'low',
    category: 'ideas',
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    dueTime: '20:00',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 28).toISOString(),
  },
];

export function getStoredTasks(): Task[] {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(INITIAL_DEFAULT_TASKS));
      return INITIAL_DEFAULT_TASKS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return INITIAL_DEFAULT_TASKS;
  } catch {
    return INITIAL_DEFAULT_TASKS;
  }
}

export function saveStoredTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to localStorage', err);
  }
}

export function getStoredTheme(): 'light' | 'dark' {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'light') return raw;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveStoredTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (err) {
    console.error('Failed to save theme to localStorage', err);
  }
}

export function getStoredStreak(): { count: number; lastActiveDate: string } {
  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {}
  return { count: 4, lastActiveDate: new Date().toISOString().split('T')[0] };
}

export function saveStoredStreak(streak: { count: number; lastActiveDate: string }): void {
  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(streak));
  } catch (err) {
    console.error('Failed to save streak to localStorage', err);
  }
}
