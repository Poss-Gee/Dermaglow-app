"use client";

import { useContext } from 'react';
import { AuthContext, AuthContextType } from '@/components/providers/auth-provider';

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // This can happen if the provider has not yet mounted.
    // We can return a default unconfigured state to prevent crashing.
    return {
        user: null,
        loading: true,
        isFirebaseConfigured: false,
        signUp: () => Promise.reject(new Error("AuthProvider not ready")),
        signIn: () => Promise.reject(new Error("AuthProvider not ready")),
        signOut: () => Promise.reject(new Error("AuthProvider not ready")),
    };
  }
  return context;
};
