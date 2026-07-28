import React, { useState } from 'react';
import { useAuth } from '@/AuthContext';
import { UserRole } from '../services/Database.types';

type AuthMode = 'login' | 'register';

const LoginScreen: React.FC = () => {
  const { login, register, isLoading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.FieldOperator);
  const [mode, setMode] = useState<AuthMode>('login');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (mode === 'register' && password !== confirmPassword) {
      setLocalError("Passwords do not match.");
      return;
    }

    if (mode === 'login') {
      await login({ username: email, password });
    } else {
      await register({ email, password, role });
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-vibe-dark/95 backdrop-blur-xl p-4">
      <div className="bg-vibe-teal border border-white/10 rounded-xl p-6 w-full max-w-md shadow-2xl animate-fade-in">
        <h2 className="text-white font-oswald uppercase text-2xl mb-6 text-center">
          {mode === 'login' ? 'Tractor OS Login' : 'Register New Operator'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/70 text-sm font-bold mb-2" htmlFor="email">
              Email
            </label>
            <input
              type="email"
              id="email"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white/90"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-white/70 text-sm font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline bg-white/90"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'register' && (
            <>
              <div>
                <label className="block text-white/70 text-sm font-bold mb-2" htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline bg-white/90"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm font-bold mb-2" htmlFor="role">
                  Role
                </label>
                <select
                  id="role"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white/90"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  {(Object.values(UserRole) as string[]).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {(error || localError) && (
            <p className="text-vibe-red text-xs italic text-center">{error || localError}</p>
          )}

          <button
            type="submit"
            className="w-full bg-vibe-lime hover:bg-vibe-lime/90 text-vibe-dark font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : (mode === 'login' ? 'Login' : 'Register')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="inline-block align-baseline font-bold text-sm text-vibe-lime hover:text-vibe-lime/80"
          >
            {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Login'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;