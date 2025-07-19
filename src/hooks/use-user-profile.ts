
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface ProfileData {
    name: string;
    email: string;
    skinType: string | null;
    profileImage: string | null;
    isMerchantMode: boolean;
}

interface UserProfileState {
    profile: ProfileData;
    setProfile: (data: Partial<Omit<ProfileData, 'skinType' | 'profileImage' | 'isMerchantMode'>>) => void;
    setProfileImage: (image: string) => void;
    setSkinType: (skinType: string) => void;
    toggleMerchantMode: () => void;
}

export const useUserProfile = create<UserProfileState>()(
  persist(
    (set) => ({
      profile: {
        name: "Demo User",
        email: "demo@example.com",
        skinType: "Normal",
        profileImage: null,
        isMerchantMode: false,
      },
      setProfile: (data) => set((state) => ({ profile: { ...state.profile, ...data } })),
      setProfileImage: (image) => set((state) => ({ profile: { ...state.profile, profileImage: image } })),
      setSkinType: (skinType) => set((state) => ({ profile: { ...state.profile, skinType } })),
      toggleMerchantMode: () => set((state) => ({
          profile: { ...state.profile, isMerchantMode: !state.profile.isMerchantMode }
      })),
    }),
    {
      name: 'user-profile-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
