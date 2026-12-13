import React, { createContext, useContext, useEffect, useState } from 'react';

export type CompareItem = {
  id: string;
  name: string;
  image?: string;
};

type CompareContextValue = {
  items: CompareItem[];
  isComparing: (id: string) => boolean;
  toggleCompare: (item: CompareItem) => void;
  remove: (id: string) => void;
  clear: () => void;
  max: number;
};

const MAX_COMPARE = 3;
const STORAGE_KEY = 'te_compare_items';

const CompareContext = createContext<CompareContextValue | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE) : [];
    } catch (_) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {}
  }, [items]);

  const isComparing = (id: string) => items.some(item => item.id === id);

  const toggleCompare = (item: CompareItem) => {
    setItems(prev => {
      if (prev.some(existing => existing.id === item.id)) {
        return prev.filter(existing => existing.id !== item.id);
      }
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, item];
    });
  };

  return (
    <CompareContext.Provider
      value={{
        items,
        isComparing,
        toggleCompare,
        remove: (id) => setItems(prev => prev.filter(item => item.id !== id)),
        clear: () => setItems([]),
        max: MAX_COMPARE,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
