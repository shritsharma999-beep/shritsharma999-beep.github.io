import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { updateAdminPassword } from '../../lib/supabase';

interface AdminPasswordResetScreenProps {
  onComplete: () => void;
}

export function AdminPasswordResetScreen({
  onComplete,
}: AdminPasswordResetScreenProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (password.length < 12) {
      setError('Choose a password with at least 12 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await updateAdminPassword(password);
      setPassword('');
      setConfirmPassword('');
      setUpdated(true);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : 'Could not update the admin password.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8F5FF] via-white to-[#EFEAFC] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#DFD6FE] shadow-[0_24px_60px_-20px_rgba(29,11,59,0.22)] p-7 sm:p-9">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-[#1D0B3B] text-white flex items-center justify-center shadow-md shrink-0">
            <Lock className="w-5 h-5 text-[#D4F542]" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7B5CFA]">
              Clay Vibes by Tavishi
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1D0B3B] leading-tight">
              Update Admin Password
            </h1>
          </div>
        </div>

        {updated ? (
          <>
            <p role="status" className="rounded-lg bg-green-50 px-3.5 py-3 text-sm text-green-800">
              Your admin password has been updated.
            </p>
            <button
              type="button"
              onClick={onComplete}
              className="mt-5 w-full rounded-xl bg-[#1D0B3B] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#3B1785]"
            >
              Continue to Admin Panel
            </button>
          </>
        ) : (
          <>
            <p className="text-xs text-[#1D0B3B]/70 leading-relaxed mb-6">
              Choose a new password with at least 12 characters.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-xs font-semibold text-[#1D0B3B]">
                New password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  autoFocus
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#C6B8FF] bg-[#F8F5FF] px-4 py-3 text-sm text-[#1D0B3B] focus:border-[#3B1785] focus:outline-none"
                />
              </label>
              <label className="block text-xs font-semibold text-[#1D0B3B]">
                Confirm new password
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#C6B8FF] bg-[#F8F5FF] px-4 py-3 text-sm text-[#1D0B3B] focus:border-[#3B1785] focus:outline-none"
                />
              </label>
              {error && (
                <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-[#1D0B3B] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#3B1785] disabled:cursor-wait disabled:opacity-60"
              >
                {isSubmitting ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </>
        )}

        <div className="mt-6 pt-4 border-t border-[#EFEAFC] flex items-center gap-2 text-[11px] text-[#1D0B3B]/60">
          <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0" />
          <span>Password updates are verified through Supabase Auth.</span>
        </div>
      </div>
    </div>
  );
}
