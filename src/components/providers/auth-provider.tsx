"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { 
  getAuth, 
  onAuthStateChanged, 
  User, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut 
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, pass: string) => Promise<any>;
  signIn: (email: string, pass: string) => Promise<any>;
  signOut: () => Promise<void>;
}

const unconfiguredAuthContext: AuthContextType = {
    user: null,
    loading: false,
    signUp: () => Promise.reject(new Error("Firebase not configured")),
    signIn: () => Promise.reject(new Error("Firebase not configured")),
    signOut: () => Promise.reject(new Error("Firebase not configured")),
};


export const AuthContext = createContext<AuthContextType>(unconfiguredAuthContext);

const publicRoutes = ['/login', '/signup'];

const NoFirebaseWarning = () => (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 p-4 text-center">
        <Alert variant="destructive" className="max-w-md">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Firebase Not Configured</AlertTitle>
            <AlertDescription>
                <p>Authentication is disabled.</p>
                <p className="mt-2 text-xs">
                    Please create a <strong>.env.local</strong> file with your Firebase project credentials to enable login and signup.
                </p>
            </AlertDescription>
        </Alert>
    </div>
);


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      
      const isPublicRoute = publicRoutes.includes(pathname);
      
      if (user && isPublicRoute) {
        router.push('/');
      } else if (!user && !isPublicRoute) {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [pathname, router]);

  if (!auth) {
     return (
        <AuthContext.Provider value={unconfiguredAuthContext}>
            {publicRoutes.includes(pathname) ? children : <NoFirebaseWarning />}
        </AuthContext.Provider>
    )
  }

  const signUp = (email: string, pass: string) => {
    if (!auth) return Promise.reject(new Error("Firebase not initialized"));
    return createUserWithEmailAndPassword(auth, email, pass);
  };

  const signIn = (email: string, pass: string) => {
    if (!auth) return Promise.reject(new Error("Firebase not initialized"));
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const signOut = () => {
    if (!auth) return Promise.reject(new Error("Firebase not initialized"));
    return firebaseSignOut(auth);
  };

  const value: AuthContextType = {
    user,
    loading,
    signUp,
    signIn,
    signOut
  };

  if (loading || (!user && !publicRoutes.includes(pathname))) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
