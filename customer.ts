export interface CustomerProfile {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  updatedAt: string | null;
}

export type CustomerProfileInput = Omit<CustomerProfile, 'updatedAt'>;
