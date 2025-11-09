import React, { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { logoIconUrl, logoTextUrl } from '../assets/logo';

interface LoginProps {
  onSwitchToSignUp: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSwitchToSignUp }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await login(email, password);
      // The parent component will handle redirecting
    } catch (err) {
      setError('Failed to log in. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md animate-fade-in">
        <div className="text-center">
            <div className="flex flex-col items-center">
                <img src={logoIconUrl} alt="FairCart Logo" className="w-24 h-24 mx-auto" />
                <img src={logoTextUrl} alt="FairCart" className="w-32 mt-2" />
            </div>
            <h2 className="mt-4 text-3xl font-bold text-slate-800">Welcome Back!</h2>
            <p className="mt-2 text-sm text-slate-500">Sign in to continue to FairCart</p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border-2 border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-accenture-green focus:border-accenture-green text-slate-900"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password"className="block text-sm font-medium text-slate-700">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border-2 border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-accenture-green focus:border-accenture-green text-slate-900"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-slate-800 bg-accenture-green hover:bg-accenture-green-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accenture-green disabled:bg-slate-400"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
        <p className="text-sm text-center text-slate-500">
          Don't have an account?{' '}
          <button onClick={onSwitchToSignUp} className="font-medium text-accenture-text hover:underline">
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
};