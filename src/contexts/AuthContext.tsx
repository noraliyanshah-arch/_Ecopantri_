import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { authService } from '../services/authService';
import { Profile, Language } from '../types';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  lang: Language;
  setLang: (lang: Language) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, userData: {
    full_name?: string;
    phone?: string;
    user_type: 'customer' | 'store';
  }) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  uploadAvatar: (file: File) => Promise<string>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<Language>(() => {
    return (localStorage.getItem('ecopantri_lang') as Language) || 'EN';
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('ecopantri_lang', newLang);
  };

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      const profileData = await authService.getUserProfile(userId);
      if (!profileData) {
        console.warn('No profile found for user, signing out to clear session');
        signOut();
        return;
      }
      setProfile(profileData);
    } catch (error) {
      console.error('Error loading profile:', error);
      signOut();
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user.id);
    }
  };

  const signIn = async (email: string, password: string) => {
    const data = await authService.signIn(email, password);
    if (data?.user) {
      await loadProfile(data.user.id);
    }
  };

  const signUp = async (email: string, password: string, userData: {
    full_name?: string;
    phone?: string;
    user_type: 'customer' | 'store';
  }) => {
    const data = await authService.signUp(email, password, userData);
    if (data?.user) {
      await loadProfile(data.user.id);
    }
  };

  const signOut = async () => {
    await authService.signOut();
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return;
    const updated = await authService.updateProfile(user.id, updates);
    if (updated) {
      setProfile(updated);
    }
  };

  const uploadAvatar = async (file: File) => {
    if (!user) throw new Error('No user');
    const url = await authService.uploadAvatar(user.id, file);
    await refreshProfile();
    return url;
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      lang,
      setLang,
      signIn,
      signUp,
      signOut,
      updateProfile,
      uploadAvatar,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};
