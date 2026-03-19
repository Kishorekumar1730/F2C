import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, Profile } from '../lib/api';

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, userData: { full_name: string; user_type: 'farmer' | 'consumer'; phone?: string; address?: string }) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const profileData = await api.auth.getProfile();
          setProfile(profileData);
          setUser(profileData);
        } catch (error) {
          console.error('Failed to load profile:', error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    }
    checkAuth();
  }, []);

  async function signIn(email: string, password: string) {
    try {
      const data = await api.auth.login({ email, password });
      localStorage.setItem('token', data.token);
      setProfile(data);
      setUser(data);
      return { error: null };
    } catch (error: any) {
      return { error: error as Error };
    }
  }

  async function signUp(
    email: string,
    password: string,
    userData: { full_name: string; user_type: 'farmer' | 'consumer'; phone?: string; address?: string }
  ) {
    try {
      const data = await api.auth.register({
        email,
        password,
        ...userData
      });
      localStorage.setItem('token', data.token);
      setProfile(data);
      setUser(data);
      return { error: null };
    } catch (error: any) {
      return { error: error as Error };
    }
  }

  async function signOut() {
    localStorage.removeItem('token');
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
