import { createContext, useContext, useEffect, useState, ReactNode, FC } from 'react';
import { getEnvironmentConfig } from '../config/env';
import { MOCK_TEST_USER, UserSession } from '../mocks/testUser';

interface AuthContextType {
  readonly user: UserSession | null;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
});

interface AuthProviderProps {
  readonly children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const { isTestMode } = getEnvironmentConfig();

    if (isTestMode) {
      setUser(MOCK_TEST_USER);
      setIsLoading(false);
      return;
    }

    const verifySession = async () => {
      try {
        setUser(null);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    verifySession();
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: user !== null, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => useContext(AuthContext);
