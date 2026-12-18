import type { CustomerProfile, CustomerProfileInput } from '../types/customer';

export const CUSTOMER_PROFILE_STORAGE_KEY = 'clay_vibes_customer_profile_v1';

function isCustomerProfile(value: unknown): value is CustomerProfile {
  if (typeof value !== 'object' || value === null) return false;
  const profile = value as Record<string, unknown>;
  return (
    typeof profile.fullName === 'string' &&
    typeof profile.phone === 'string' &&
    typeof profile.email === 'string' &&
    typeof profile.address === 'string' &&
    typeof profile.city === 'string' &&
    typeof profile.postalCode === 'string' &&
    (typeof profile.updatedAt === 'string' || profile.updatedAt === null)
  );
}

export function readCustomerProfile(storage: Pick<Storage, 'getItem'>): CustomerProfile | null {
  const saved = storage.getItem(CUSTOMER_PROFILE_STORAGE_KEY);
  if (!saved) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch {
    throw new Error('Saved customer details are not valid JSON.');
  }
  if (!isCustomerProfile(parsed)) {
    throw new Error('Saved customer details have an unexpected format.');
  }
  return parsed;
}

export function writeCustomerProfile(
  profile: CustomerProfileInput,
  storage: Pick<Storage, 'setItem'>
): CustomerProfile {
  const savedProfile: CustomerProfile = {
    fullName: profile.fullName.trim(),
    phone: profile.phone.trim(),
    email: profile.email.trim(),
    address: profile.address.trim(),
    city: profile.city.trim(),
    postalCode: profile.postalCode.trim(),
    updatedAt: new Date().toISOString(),
  };
  storage.setItem(CUSTOMER_PROFILE_STORAGE_KEY, JSON.stringify(savedProfile));
  return savedProfile;
}
