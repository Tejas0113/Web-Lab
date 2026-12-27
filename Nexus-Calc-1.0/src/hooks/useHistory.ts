import { useMemo, useState } from 'react';
import { CalculationItem } from '../types';
import { getStorageItem, setStorageItem } from '../utils/storage';

export function useHistory() {
  const [history, setHistory] = useState<CalculationItem[]>(() => {
    const saved = getStorageItem<CalculationItem[]>('nexus_history', []);
    if (Array.isArray(saved)) return saved;
    return [];
  });

  const [searchQuery, setSearchQuery] = useState('');

  const addCalculation = (item: Omit<CalculationItem, 'id' | 'timestamp'>) => {
    const newItem: CalculationItem = {
      ...item,
      id: `calc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      // Keep latest 100 entries
      const updated = [newItem, ...prev.slice(0, 99)];
      setStorageItem('nexus_history', updated);
      return updated;
    });

    return newItem;
  };

  const removeCalculation = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      setStorageItem('nexus_history', updated);
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    setStorageItem('nexus_history', []);
  };

  const filteredHistory = useMemo(() => {
    if (!searchQuery.trim()) return history;
    const query = searchQuery.toLowerCase().trim();
    return history.filter(
      (item) =>
        item.expression.toLowerCase().includes(query) ||
        item.formattedResult.toLowerCase().includes(query) ||
        item.result.toString().includes(query)
    );
  }, [history, searchQuery]);

  return {
    history: filteredHistory,
    totalHistoryCount: history.length,
    searchQuery,
    setSearchQuery,
    addCalculation,
    removeCalculation,
    clearHistory,
  };
}
