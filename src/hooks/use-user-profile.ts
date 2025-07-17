"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface UserProfileState {
    name: string;
    email: string;
    skinType: string | null;
    profileImage: string | null;
    setName: (name: string) => void;
    setEmail: (email: string) => void;
    setSkinType: (skinType: string) => void;
    setProfileImage: (image: string) => void;
}

export const useUserProfile = create<UserProfileState>()(
  persist(
    (set) => ({
      name: "Demo User",
      email: "demo@example.com",
      skinType: null,
      profileImage: null,
      setName: (name) => set({ name }),
      setEmail: (email) => set({ email }),
      setSkinType: (skinType) => set({ skinType }),
      setProfileImage: (image) => set({ profileImage: image }),
    }),
    {
      name: 'user-profile-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
