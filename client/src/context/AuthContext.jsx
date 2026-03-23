import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const AUTH_STORAGE_KEY = 'seal_user_auth';

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const savedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
    if (savedAuth) {
      try {
        const data = JSON.parse(savedAuth);
        setIsLoggedIn(true);
        setUser(data.user);
      } catch (error) {
        console.error('Failed to load auth state:', error);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const signIn = (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Demo credentials for sign in
        if (email === 'demo@seal.com' && password === 'demo123') {
          const userData = { email, name: 'Demo User' };
          setUser(userData);
          setIsLoggedIn(true);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: userData }));
          resolve({ success: true, user: userData });
        } else {
          reject({ message: 'Invalid credentials. Use demo@seal.com / demo123' });
        }
      }, 500);
    });
  };

  const signUp = (email, password) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // For demo, accept any email/password for signup
        const userData = { email, name: email.split('@')[0] };
        setUser(userData);
        setIsLoggedIn(true);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: userData }));
        resolve({ success: true, user: userData });
      }, 500);
    });
  };

  const signOut = () => {
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const value = {
    isLoggedIn,
    user,
    isLoading,
    signIn,
    signUp,
    signOut
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
