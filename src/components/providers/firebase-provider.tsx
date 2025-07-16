// This file is intentionally left blank. 
// It is used to ensure the firebase config is loaded.
// The actual logic is in auth-provider.tsx
"use client";
import '@/lib/firebase';

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
