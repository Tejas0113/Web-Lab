/**
 * Safe local storage utility with memory fallback
 */

const memoryStore: Record<string, string> = {};

export function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        return JSON.parse(item) as T;
      }
    }
  } catch (e) {
    console.warn(`LocalStorage read error for key "${key}":`, e);
  }

  // Fallback to memory
  if (memoryStore[key]) {
    try {
      return JSON.parse(memoryStore[key]) as T;
    } catch {
      return defaultValue;
    }
  }

  return defaultValue;
}

export function setStorageItem<T>(key: string, value: T): void {
  const serialized = JSON.stringify(value);
  memoryStore[key] = serialized;

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, serialized);
    }
  } catch (e) {
    console.warn(`LocalStorage write error for key "${key}":`, e);
  }
}

export function removeStorageItem(key: string): void {
  delete memoryStore[key];
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch (e) {
    console.warn(`LocalStorage remove error for key "${key}":`, e);
  }
}
