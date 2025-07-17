
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { DailyTipOutput } from '@/ai/flows/daily-tip-flow';

interface CachedTip {
    tip: DailyTipOutput;
    timestamp: number;
    skinType: string;
}

interface DailyTipState {
    cachedTip: CachedTip | null;
    setCachedTip: (tip: DailyTipOutput, skinType: string) => void;
}

export const useDailyTipStore = create<DailyTipState>()(
  persist(
    (set) => ({
      cachedTip: null,
      setCachedTip: (tip, skinType) => {
        set({
            cachedTip: {
                tip,
                skinType,
                timestamp: Date.now()
            }
        });
      },
    }),
    {
      name: 'daily-tip-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
