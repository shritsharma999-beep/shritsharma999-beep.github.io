import { useEffect, useState } from 'react';
import { UserRound, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { CustomerProfileInput } from '../types/customer';
import { validateNewsletterEmail } from '../utils/storeLogic';

interface CustomerAccountModalProps {
  open: boolean;
  onClose: () => void;
}

const EMPTY_PROFILE: CustomerProfileInput = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
};

function formatUpdatedAt(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}

export function CustomerAccountModal({ open, onClose }: CustomerAccountModalProps) {
  const { customerProfile, customerProfileError, saveCustomerProfile } = useStore();
  const [profile, setProfile] = useState<CustomerProfileInput>(EMPTY_PROFILE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!open) return;
    setProfile(customerProfile ?? EMPTY_PROFILE);
    setError(customerProfileError ?? '');
  }, [open, customerProfile, customerProfileError]);

  useEffect(() => {
    if (!open) return;
    setNotice('');
  }, [open]);

  if (!open) return null;

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const phoneDigits = profile.phone.replace(/\D/g, '');
    if (profile.fullName.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      setError('Enter a valid phone number.');
      return;
    }
    if (!validateNewsletterEmail(profile.email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (profile.address.trim().length < 8) {
      setError('Enter your street address and landmark.');
      return;
    }
    if (profile.city.trim().length < 2 || !/^\d{6}$/.test(profile.postalCode.trim())) {
      setError('Enter a city and a valid 6-digit PIN code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = saveCustomerProfile({
        ...profile,
        phone: phoneDigits,
      });
      setProfile({
        fullName: saved.fullName,
        phone: saved.phone,
        email: saved.email,
        address: saved.address,
        city: saved.city,
        postalCode: saved.postalCode,
      });
      setNotice('Your delivery details are saved on this device.');
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Could not save your details.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClassName =
    'w-full rounded-xl border border-[#C6B8FF] bg-white px-3.5 py-2.5 text-sm text-[#1D0B3B] focus:border-[#3B1785] focus:outline-none';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-account-title"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close saved delivery details"
        className="absolute inset-0 bg-[#1D0B3B]/55 backdrop-blur-sm"
      />
      <section className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E0D7FE] bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close saved delivery details"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#F6F3FF] text-[#1D0B3B] hover:bg-[#E0D7FE]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-3 pr-10">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFEAFC] text-[#7B5CFA]">
            <UserRound className="h-5 w-5" />
          </span>
          <div>
            <h2
              id="customer-account-title"
              className="font-serif text-2xl font-bold text-[#1D0B3B]"
            >
              Saved Delivery Details
            </h2>
            <p className="mt-0.5 text-xs text-[#1D0B3B]/65">
              No sign-in needed. Details stay on this device.
            </p>
          </div>
        </div>

        <p className="mb-4 rounded-lg bg-[#F6F3FF] px-3.5 py-3 text-xs text-[#1D0B3B]/70">
          Saved details can prefill checkout in this browser only. Avoid saving them
          on a shared device.
        </p>

        {(error || customerProfileError) && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-800">
            {error || customerProfileError}
          </p>
        )}
        {notice && (
          <p role="status" className="mb-4 rounded-lg bg-green-50 px-3.5 py-3 text-sm text-green-800">
            {notice}
            {customerProfile?.updatedAt && (
              <> Last saved {formatUpdatedAt(customerProfile.updatedAt)}.</>
            )}
          </p>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-3">
          <label className="block text-xs font-semibold text-[#1D0B3B]">
            Full name
            <input
              autoComplete="name"
              required
              minLength={2}
              className={`${inputClassName} mt-1.5`}
              value={profile.fullName}
              onChange={(event) =>
                setProfile({ ...profile, fullName: event.target.value })
              }
            />
          </label>
          <label className="block text-xs font-semibold text-[#1D0B3B]">
            Phone number
            <input
              autoComplete="tel"
              inputMode="tel"
              required
              className={`${inputClassName} mt-1.5`}
              value={profile.phone}
              onChange={(event) =>
                setProfile({ ...profile, phone: event.target.value })
              }
            />
          </label>
          <label className="block text-xs font-semibold text-[#1D0B3B]">
            Email address
            <input
              type="email"
              autoComplete="email"
              required
              className={`${inputClassName} mt-1.5`}
              value={profile.email}
              onChange={(event) =>
                setProfile({ ...profile, email: event.target.value })
              }
            />
          </label>
          <label className="block text-xs font-semibold text-[#1D0B3B]">
            Street address &amp; landmark
            <input
              autoComplete="street-address"
              required
              className={`${inputClassName} mt-1.5`}
              value={profile.address}
              onChange={(event) =>
                setProfile({ ...profile, address: event.target.value })
              }
            />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-[#1D0B3B]">
              City
              <input
                autoComplete="address-level2"
                required
                className={`${inputClassName} mt-1.5`}
                value={profile.city}
                onChange={(event) =>
                  setProfile({ ...profile, city: event.target.value })
                }
              />
            </label>
            <label className="block text-xs font-semibold text-[#1D0B3B]">
              PIN code
              <input
                autoComplete="postal-code"
                inputMode="numeric"
                maxLength={6}
                required
                className={`${inputClassName} mt-1.5`}
                value={profile.postalCode}
                onChange={(event) =>
                  setProfile({ ...profile, postalCode: event.target.value })
                }
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#1D0B3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3B1785] disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Saving…' : 'Save delivery details'}
          </button>
        </form>
      </section>
    </div>
  );
}
