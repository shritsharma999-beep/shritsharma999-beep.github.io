import { useState } from 'react';
import { Check, Copy, Database, Download, HardDrive, X } from 'lucide-react';
import SQL_SETUP_SCRIPT from '../../../supabase/schema.sql?raw';

interface SupabaseSetupModalProps {
  open: boolean;
  isConfigured: boolean;
  onClose: () => void;
}

export function SupabaseSetupModal({
  open,
  isConfigured,
  onClose,
}: SupabaseSetupModalProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SQL_SETUP_SCRIPT);
      setCopied(true);
      setCopyError('');
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      setCopyError(
        error instanceof Error ? error.message : 'Could not copy the SQL script.'
      );
    }
  };

  const handleDownloadSql = () => {
    const blob = new Blob([SQL_SETUP_SCRIPT], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mitti-atelier-supabase-schema.sql';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="supabase-setup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-[#1D0B3B]/60 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#DFD6FE] shadow-2xl p-6 sm:p-8 animate-fade-slide-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Supabase setup modal"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#F6F3FF] border border-[#E0D7FE] flex items-center justify-center text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-[#EFEAFC] text-[#3B1785] flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2
              id="supabase-setup-title"
              className="font-serif text-2xl font-bold text-[#1D0B3B]"
            >
              Supabase Database &amp; Storage Setup
            </h2>
            <p className="text-xs text-[#1D0B3B]/65">
              Status:{' '}
              <span
                className={`font-bold ${
                  isConfigured ? 'text-[#15803D]' : 'text-[#7B5CFA]'
                }`}
              >
                {isConfigured
                  ? 'Connected to live Supabase project'
                  : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect'}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div className="rounded-xl bg-[#F8F5FF] border border-[#E0D7FE] p-4 space-y-2 text-xs">
            <p className="font-bold text-[#1D0B3B]">1. Public Environment Variables</p>
            <p className="text-[#1D0B3B]/75 leading-relaxed">
              Configure the project URL and publishable/anon key in your local
              <code className="mx-1 font-mono">.env.local</code> file:
            </p>
            <pre className="p-2.5 rounded-lg bg-[#1D0B3B] text-[#E0D7FE] font-mono text-[11px] overflow-x-auto">
{`VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY`}
            </pre>
          </div>

          <div className="rounded-xl bg-[#F8F5FF] border border-[#E0D7FE] p-4 space-y-2 text-xs">
            <p className="font-bold text-[#1D0B3B] flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-[#7B5CFA]" />
              <span>2. Admin Account &amp; Storage</span>
            </p>
            <p className="text-[#1D0B3B]/75 leading-relaxed">
              Create an email/password user in Supabase Auth, then add its user UUID
              to <code className="font-mono">public.admin_users</code>. Image reads
              are public; uploads are admin-only. Never put a service-role key in the
              website.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#F8F5FF] border border-[#E0D7FE] p-4 mb-5 text-xs text-[#1D0B3B]/75 leading-relaxed">
          <p className="font-bold text-[#1D0B3B] mb-1">3. Secure order services</p>
          <p>
            Run this schema in the Supabase SQL Editor. Deploy the{' '}
            <code className="font-mono">create-order</code> and{' '}
            <code className="font-mono">track-order</code> Edge Functions, and set
            their <code className="font-mono">APP_ORIGIN</code> to your exact
            storefront origin before enabling checkout.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-xs font-bold text-[#1D0B3B]">
            Secure PostgreSQL Tables, RLS Policies &amp; Functions
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadSql}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:bg-[#F6F3FF] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .sql</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#D4F542]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL</span>
                </>
              )}
            </button>
          </div>
        </div>

        {copyError && (
          <p role="alert" className="mb-2 text-xs text-red-700">
            {copyError}
          </p>
        )}
        <pre className="p-4 rounded-xl bg-[#1D0B3B] text-[#E0D7FE] font-mono text-[11px] leading-relaxed max-h-64 overflow-auto">
          {SQL_SETUP_SCRIPT}
        </pre>
      </div>
    </div>
  );
}
