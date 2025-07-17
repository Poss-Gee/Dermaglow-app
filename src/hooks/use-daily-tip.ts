
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getDailyTip, type DailyTipOutput } from '@/ai/flows/daily-tip-flow';

const TIP_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface DailyTipState {
    tip: DailyTipOutput | null;
    timestamp: number | null;
    skinType: string | null;
    loading: boolean;
    error: string | null;
    fetchTipIfNeeded: (currentSkinType: string) => Promise<void>;
}

const defaultTip = {
    title: "Stay Hydrated",
    tip: "Dermatologists recommend drinking at least 8 glasses of water daily for healthy, glowing skin."
};

export const useDailyTipStore = create<DailyTipState>()(
  persist(
    (set, get) => ({
      tip: null,
      timestamp: null,
      skinType: null,
      loading: true,
      error: null,
      fetchTipIfNeeded: async (currentSkinType) => {
        const { tip, timestamp, skinType, loading } = get();
        const now = Date.now();

        // If already loading, don't fetch again
        if (loading && !tip) return;
        
        // Check for a valid, non-expired cached tip
        if (tip && timestamp && skinType === currentSkinType && (now - timestamp < TIP_CACHE_DURATION)) {
          set({ loading: false });
          return;
        }

        set({ loading: true, error: null });

        try {
          const result = await getDailyTip({ skinType: currentSkinType });
          set({
            tip: result,
            timestamp: now,
            skinType: currentSkinType,
            loading: false,
          });
        } catch (err) {
          console.error("Failed to fetch daily tip:", err);
          set({
            tip: defaultTip,
            error: "Could not load a tip right now. Here's a general one!",
            loading: false,
          });
        }
      },
    }),
    {
      name: 'daily-tip-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist a subset of the state
      partialize: (state) => ({
          tip: state.tip,
          timestamp: state.timestamp,
          skinType: state.skinType,
      }),
    }
  )
);
