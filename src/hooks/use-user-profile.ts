
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface ProfileData {
    name: string;
    email: string;
    skinType: string | null;
    profileImage: string | null;
}

interface UserProfileState {
    profile: ProfileData;
    setProfile: (data: Partial<Omit<ProfileData, 'skinType' | 'profileImage'>>) => void;
    setProfileImage: (image: string) => void;
    setSkinType: (skinType: string) => void;
}

export const useUserProfile = create<UserProfileState>()(
  persist(
    (set) => ({
      profile: {
        name: "Demo User",
        email: "demo@example.com",
        skinType: "Normal",
        profileImage: null,
      },
      setProfile: (data) => set((state) => ({ profile: { ...state.profile, ...data } })),
      setProfileImage: (image) => set((state) => ({ profile: { ...state.profile, profileImage: image } })),
      setSkinType: (skinType) => set((state) => ({ profile: { ...state.profile, skinType } })),
    }),
    {
      name: 'user-profile-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
