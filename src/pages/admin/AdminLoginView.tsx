import React, { useState } from 'react';
import { AlertCircle, Loader2, Lock } from 'lucide-react';
import { OfficialLogo } from '../../components/BrandMark';

interface AdminLoginViewProps {
  onPasswordLogin: (email: string, password: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  error: string | null;
  loading: boolean;
}

export function AdminLoginView({
  onPasswordLogin,
  onGoogleLogin,
  error,
  loading,
}: AdminLoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onPasswordLogin(email, password);
  };

  return (
    <div className="min-h-[80vh] bg-[#F4F5F3] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white border border-[#101820]/12 p-8 sm:p-10 space-y-7">
        <div className="space-y-3">
          <div>
            <OfficialLogo size="md" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#101820]">
            Administrator Portal
          </h1>
          <p className="text-sm text-[#101820]/70">
            Authorized personnel only. Sign in with your administrator credentials.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-900 px-4 py-3 text-xs leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#101820]/80 mb-1.5">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="info@dpc.ng"
              className="w-full border border-[#101820]/20 px-3.5 py-2.5 text-sm text-[#101820] focus:outline-none focus:border-[#159CC4]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-[#101820]/80 mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="w-full border border-[#101820]/20 px-3.5 py-2.5 text-sm text-[#101820] focus:outline-none focus:border-[#159CC4]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#101820] text-white hover:bg-[#159CC4] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>Sign In with Password</span>
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#101820]/10" />
          <span className="mx-3 text-xs text-[#101820]/50">or</span>
          <div className="flex-grow border-t border-[#101820]/10" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onGoogleLogin}
          className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-medium border border-[#101820]/20 text-[#101820] hover:border-[#159CC4] hover:text-[#159CC4] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <span>Sign In with Authorized Google Account</span>
        </button>
      </div>
    </div>
  );
}
