import { useState } from 'react';
import { MemoryState } from '../types';
import { formatNumber } from '../utils/numberFormatter';
import { getStorageItem, setStorageItem } from '../utils/storage';

export function useMemory() {
  const [memory, setMemory] = useState<MemoryState>(() => {
    const saved = getStorageItem<MemoryState | null>('nexus_memory', null);
    if (saved && typeof saved.value === 'number') {
      return saved;
    }
    return {
      value: 0,
      formattedValue: '0',
      hasValue: false,
      history: [],
    };
  });

  const updateMemory = (newValue: number, action: string) => {
    const updated: MemoryState = {
      value: newValue,
      formattedValue: formatNumber(newValue, 'auto'),
      hasValue: Math.abs(newValue) > 0,
      history: [
        { value: newValue, timestamp: Date.now(), action },
        ...memory.history.slice(0, 19),
      ],
    };
    setMemory(updated);
    setStorageItem('nexus_memory', updated);
  };

  const memoryClear = () => {
    const cleared: MemoryState = {
      value: 0,
      formattedValue: '0',
      hasValue: false,
      history: [],
    };
    setMemory(cleared);
    setStorageItem('nexus_memory', cleared);
  };

  const memoryStore = (currentValue: number) => {
    updateMemory(currentValue, 'Store (MS)');
  };

  const memoryAdd = (addValue: number) => {
    updateMemory(memory.value + addValue, `Add +${addValue} (M+)`);
  };

  const memorySubtract = (subValue: number) => {
    updateMemory(memory.value - subValue, `Subtract -${subValue} (M−)`);
  };

  return {
    memory,
    memoryValue: memory.value,
    hasMemory: memory.hasValue,
    memoryClear,
    memoryStore,
    memoryAdd,
    memorySubtract,
  };
}
