"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  logout: () => Promise<void>;
  updateProfile: (name: string, email: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PUBLIC_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const mapUser = (sbUser: SupabaseUser | null): User | null => {
    if (!sbUser || !sbUser.email) return null;
    const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "").split(",");
    const isAdmin = adminEmails.includes(sbUser.email);
    
    // Attempt to extract name from user_metadata
    let name = sbUser.user_metadata?.full_name || sbUser.user_metadata?.name;
    if (!name) name = sbUser.email.split('@')[0];

    const avatarUrl = sbUser.user_metadata?.avatar_url;

    return {
      id: sbUser.id,
      name,
      email: sbUser.email,
      avatarUrl,
      isAdmin
    };
  };

  useEffect(() => {
    const initSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.error("Error getting session:", error.message);
      }
      setUser(mapUser(session?.user || null));
      setIsLoading(false);
    };

    initSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(mapUser(session?.user || null));
        setIsLoading(false);

        if (event === 'SIGNED_OUT') {
          router.push('/login');
        } else if (event === 'SIGNED_IN') {
          if (PUBLIC_ROUTES.includes(pathname)) {
            router.push('/');
          }
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [pathname, router]);

  useEffect(() => {
    if (!isLoading && !user && !PUBLIC_ROUTES.includes(pathname)) {
      router.push('/login');
    }
  }, [isLoading, user, pathname, router]);

  const updateProfile = (name: string, email: string) => {
    if (user) {
      setUser({ ...user, name, email });
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, logout, updateProfile }}>
      {/* Hide content while determining auth state on protected routes to prevent flashing */}
      {!isLoading && (!user && !PUBLIC_ROUTES.includes(pathname) ? null : children)}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
