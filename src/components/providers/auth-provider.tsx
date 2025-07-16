"use client";

import React, { createContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { 
  User, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
  signUp: (email: string, pass: string) => Promise<any>;
  signIn: (email: string, pass:string) => Promise<any>;
  signOut: () => Promise<void>;
}

const unconfiguredAuthContext: AuthContextType = {
    user: null,
    loading: false,
    isFirebaseConfigured: false,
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
  const [authLoading, setAuthLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const isFirebaseConfigured = useMemo(() => !!auth, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth!, (user) => {
      setUser(user);
      setAuthLoading(false);
      
      const isPublicRoute = publicRoutes.includes(pathname);
      
      if (user && isPublicRoute) {
        router.push('/');
      } else if (!user && !isPublicRoute) {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [pathname, router, isFirebaseConfigured]);

  const signUp = async (email: string, pass: string) => {
    if (!isFirebaseConfigured) throw new Error("Firebase not configured");
    setFormLoading(true);
    try {
        return await createUserWithEmailAndPassword(auth!, email, pass);
    } finally {
        setFormLoading(false);
    }
  };

  const signIn = async (email: string, pass: string) => {
     if (!isFirebaseConfigured) throw new Error("Firebase not configured");
     setFormLoading(true);
     try {
        return await signInWithEmailAndPassword(auth!, email, pass);
     } finally {
        setFormLoading(false);
     }
  };

  const signOut = async () => {
    if (!isFirebaseConfigured) throw new Error("Firebase not configured");
    await firebaseSignOut(auth!);
    router.push('/login');
  };
  
  const value: AuthContextType = {
    user,
    loading: formLoading,
    isFirebaseConfigured,
    signUp,
    signIn,
    signOut
  };
  
  if (!isFirebaseConfigured && !publicRoutes.includes(pathname)) {
    return (
        <AuthContext.Provider value={unconfiguredAuthContext}>
            <NoFirebaseWarning />
        </AuthContext.Provider>
    );
  }

  if (authLoading || (!user && !publicRoutes.includes(pathname))) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {!isFirebaseConfigured && publicRoutes.includes(pathname) && (
         <Alert variant="destructive" className="m-4">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Firebase Not Configured</AlertTitle>
            <AlertDescription>
                Login and signup are disabled. Please add your Firebase credentials to .env.local.
            </AlertDescription>
        </Alert>
      )}
      {children}
    </AuthContext.Provider>
  );
}
