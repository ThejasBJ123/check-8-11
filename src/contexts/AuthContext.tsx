'use client';

import { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export type User = {
  name: string;
  email: string;
  role: 'Farmer' | 'Agent' | 'Admin';
  location?: string;
  status?: 'active' | 'removed';
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (credentials: { email: string; pass: string; role: 'Farmer' | 'Agent' | 'Admin' }) => Promise<void>;
  logout: () => void;
  register: (details: any) => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | null>(null);

const MOCK_USERS = {
  admin: { email: 'admin@gmail.com', pass: '123456', name: 'Admin User' },
  agent: { email: 'agent@gmail.com', pass: '123456', name: 'Rajesh' },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadUserFromStorage = () => {
        try {
          const storedUser = localStorage.getItem('agri-user');
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        } catch (error) {
          console.error("Failed to parse user from localStorage", error);
        } finally {
          setLoading(false);
        }
    };
    
    loadUserFromStorage();
  }, []);

  const login = async (credentials: { email: string; pass: string; role: 'Farmer' | 'Agent' | 'Admin' }) => {
    // We don't set loading to true here to avoid screen flash
    // The redirect will happen upon success.
    
    // Simulate API call
    await new Promise(res => setTimeout(res, 500));
    
    let loggedInUser: User | null = null;
    
    if (credentials.role === 'Admin' && credentials.email === MOCK_USERS.admin.email && credentials.pass === MOCK_USERS.admin.pass) {
      loggedInUser = { name: MOCK_USERS.admin.name, email: MOCK_USERS.admin.email, role: 'Admin', status: 'active' };
    } else if (credentials.role === 'Agent') {
      const agents = JSON.parse(localStorage.getItem('agri-agents') || JSON.stringify([MOCK_USERS.agent]));
      const foundAgent = agents.find((a: any) => a.email === credentials.email && a.password === credentials.pass);
       if (foundAgent) {
        if (foundAgent.status === 'removed') {
            throw new Error('This account has been removed. Please contact support.');
        }
        loggedInUser = { name: foundAgent.name, email: foundAgent.email, role: 'Agent', status: 'active' };
      }
    } else if (credentials.role === 'Farmer') {
      const farmers = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
      const foundFarmer = farmers.find((f: any) => f.email === credentials.email && f.password === credentials.pass);
      if (foundFarmer) {
        if (foundFarmer.status === 'removed') {
            throw new Error('This account has been removed. Please contact support.');
        }
        loggedInUser = { name: foundFarmer.name, email: foundFarmer.email, role: 'Farmer', location: foundFarmer.location, status: 'active' };
      }
    }

    if (loggedInUser) {
      setUser(loggedInUser);
      localStorage.setItem('agri-user', JSON.stringify(loggedInUser));

      // Track login history for farmers and agents
      if (loggedInUser.role === 'Farmer' || loggedInUser.role === 'Agent') {
        const loginHistory = JSON.parse(localStorage.getItem('agri-login-history') || '{}');
        if (!loginHistory[loggedInUser.email]) {
          loginHistory[loggedInUser.email] = [];
        }
        loginHistory[loggedInUser.email].push(new Date().toISOString());
        localStorage.setItem('agri-login-history', JSON.stringify(loginHistory));
      }

      setLoading(false); // Ensure loading is false before redirect
      const redirectPath = `/${loggedInUser.role.toLowerCase()}/dashboard`;
      router.push(redirectPath);
    } else {
      throw new Error('Invalid credentials');
    }
  };

  const register = async (details: any) => {
    // Simulate saving to DB
    await new Promise(res => setTimeout(res, 500));
    const farmers = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
    if (farmers.some((f: any) => f.email === details.email)) {
        throw new Error('User with this email already exists.');
    }
    const newFarmer = { ...details, status: 'active' };
    farmers.push(newFarmer);
    localStorage.setItem('agri-farmers', JSON.stringify(farmers));
  };


  const logout = () => {
    setUser(null);
    localStorage.removeItem('agri-user');
    router.push('/login');
  };

  const value = { user, loading, login, logout, register };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
