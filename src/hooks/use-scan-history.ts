
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AnalyzeSkinOutput } from '@/ai/flows/skin-analyzer';

export interface ScanResult {
    id: number;
    date: string;
    mainIssue: string;
    confidence: number;
    imagePreview: string; // Data URI of the preview image
    analysis: AnalyzeSkinOutput;
    // Add these from the analysis output for charting
    issues: string[];
    confidenceLevels: number[];
}

interface ScanHistoryState {
    scans: ScanResult[];
    addScan: (scan: ScanResult) => void;
    clearHistory: () => void;
}

export const useScanHistory = create<ScanHistoryState>()(
  persist(
    (set) => ({
      scans: [],
      addScan: (scan) => {
        set((state) => ({ 
            // Add new scan to the beginning of the array and keep the latest 10
            scans: [scan, ...state.scans].slice(0, 10) 
        }));
      },
      clearHistory: () => {
        set({ scans: [] });
      },
    }),
    {
      name: 'scan-history-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
