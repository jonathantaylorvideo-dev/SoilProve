import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { loginUser, registerUser, getProfile, UserLoginData, UserRegisterData } from '@/services/authService';

// Define the shape of the user data we expect from the backend
interface User {
  id: number;
  email: string;
  role: string;
  is_active: boolean;
  profile: {
    full_name?: string;
    contact_number?: string;
    assigned_zones: string[];
    preferences: { [key: string]: any };
  };
}

// Define the shape of the AuthContext
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: UserLoginData) => Promise<boolean>;
  register: (userData: UserRegisterData) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

// Create the context with default values
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider component to wrap the application
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // On mount, try to load token and user from local storage
  useEffect(() => {
    const storedToken = localStorage.getItem('soilprove_jwt');
    if (storedToken) {
      setToken(storedToken);
      // Attempt to fetch user profile with the stored token
      fetchUserProfile(storedToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchUserProfile = async (authToken: string) => {
    try {
      const profileData = await getProfile(authToken);
      setUser(profileData as unknown as User); // Map backend aggregated record to state
      setError(null);
    } catch (err: any) {
      console.error("Failed to fetch user profile:", err);
      setError(err.message || "Failed to load user profile.");
      // If token is invalid, clear it
      localStorage.removeItem('soilprove_jwt');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (credentials: UserLoginData): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const newToken = await loginUser(credentials);
      localStorage.setItem('soilprove_jwt', newToken);
      setToken(newToken);
      await fetchUserProfile(newToken); // Fetch user details immediately after login
      return true;
    } catch (err: any) {
      setError(err.message || "Login failed.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (userData: UserRegisterData): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await registerUser(userData);
      return handleLogin({ username: userData.email, password: userData.password }); // Auto-login after registration
    } catch (err: any) {
      setError(err.message || "Registration failed.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('soilprove_jwt');
    setToken(null);
    setUser(null);
    setError(null);
  };

  const contextValue: AuthContextType = {
    user,
    token,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    isLoading,
    error,
  };

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

// Custom hook for easy access to auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};