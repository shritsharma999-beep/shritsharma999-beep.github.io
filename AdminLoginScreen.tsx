import { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import {
  isAdminEmailConfigured,
  sendAdminPasswordReset,
  signInAdmin,
} from '../../lib/supabase';

interface AdminLoginScreenProps {
  onSuccess: () => void;
  onExitToStore: () => void;
  externalError?: string;
  passwordUpdated?: boolean;
}

export function AdminLoginScreen({
  onSuccess,
  onExitToStore,
  externalError,
  passwordUpdated = false,
}: AdminLoginScreenProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (externalError) setError(externalError);
  }, [externalError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);
    try {
      await signInAdmin(password);
      setPassword('');
      onSuccess();
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : 'Unable to sign in. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setNotice('');
    setIsSubmitting(true);
    try {
      await sendAdminPasswordReset();
      setNotice('Password reset link sent to the configured admin email.');
    } catch (resetError) {
      setError(
        resetError instanceof Error
          ? resetError.message
          : 'Could not send the password reset link.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8F5FF] via-white to-[#EFEAFC] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#DFD6FE] shadow-[0_24px_60px_-20px_rgba(29,11,59,0.22)] p-7 sm:p-9 animate-fade-slide-up">
        <button
          type="button"
          onClick={onExitToStore}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D0B3B]/65 hover:text-[#7B5CFA] transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Storefront</span>
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-[#1D0B3B] text-white flex items-center justify-center shadow-md shrink-0">
            <Lock className="w-5 h-5 text-[#D4F542]" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7B5CFA]">
              Clay Vibes by Tavishi
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1D0B3B] leading-tight">
              Atelier Admin Portal
            </h1>
          </div>
        </div>

        <p className="text-xs text-[#1D0B3B]/70 leading-relaxed mb-6">
          Enter the admin password to manage inventory, categories, offers, homepage
          settings, and customer orders.
        </p>

        {passwordUpdated && (
          <p role="status" className="mb-4 rounded-lg bg-green-50 px-3.5 py-3 text-sm text-green-800">
            Admin password updated. Sign in with your new password.
          </p>
        )}
        {notice && (
          <p role="status" className="mb-4 rounded-lg bg-green-50 px-3.5 py-3 text-sm text-green-800">
            {notice}
          </p>
        )}
        {!isAdminEmailConfigured && (
          <p role="alert" className="mb-4 rounded-lg bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
            Configure VITE_ADMIN_EMAIL in the project environment before using admin
            sign-in.
          </p>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="admin-password-input"
              className="block text-xs font-semibold text-[#1D0B3B] mb-1.5"
            >
              Admin Passphrase
            </label>
            <div className="relative flex items-center">
              <input
                id="admin-password-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
                placeholder="Enter your password"
                className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm text-[#1D0B3B] focus:outline-none focus:border-[#3B1785]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 p-1 text-[#1D0B3B]/55 hover:text-[#3B1785] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {error && (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium text-[#B91C1C]"
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !isAdminEmailConfigured}
            className="w-full py-3.5 px-6 rounded-xl bg-[#1D0B3B] text-white text-sm font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
          >
            {isSubmitting ? 'Signing in…' : 'Sign in to Admin Dashboard'}
          </button>
        </form>

        <button
          type="button"
          onClick={handlePasswordReset}
          disabled={isSubmitting || !isAdminEmailConfigured}
          className="mt-3 w-full rounded-xl px-4 py-2.5 text-xs font-semibold text-[#3B1785] hover:bg-[#F6F3FF] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'Please wait…' : 'Forgot password? Send reset link'}
        </button>

        <div className="mt-6 pt-4 border-t border-[#EFEAFC] flex items-center gap-2 text-[11px] text-[#1D0B3B]/60">
          <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0" />
          <span>Admin access is verified by Supabase Auth and database membership.</span>
        </div>
      </div>
    </div>
  );
}
