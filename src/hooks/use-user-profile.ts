"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface UserProfileState {
    skinType: string | null;
    setSkinType: (skinType: string) => void;
}

export const useUserProfile = create<UserProfileState>()(
  persist(
    (set) => ({
      skinType: null,
      setSkinType: (skinType) => set({ skinType }),
    }),
    {
      name: 'user-profile-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
