export interface CustomerOrderReference {
  trackingCode: string;
  phone: string;
}

export const CUSTOMER_ORDER_REFERENCES_STORAGE_KEY =
  'clay_vibes_customer_order_references_v1';

function isCustomerOrderReference(value: unknown): value is CustomerOrderReference {
  if (typeof value !== 'object' || value === null) return false;
  const reference = value as Record<string, unknown>;
  return (
    typeof reference.trackingCode === 'string' &&
    /^TRK-[A-F0-9]{32}$/.test(reference.trackingCode) &&
    typeof reference.phone === 'string' &&
    /^\d{10,13}$/.test(reference.phone)
  );
}

export function readCustomerOrderReferences(
  storage: Pick<Storage, 'getItem'>
): CustomerOrderReference[] {
  const saved = storage.getItem(CUSTOMER_ORDER_REFERENCES_STORAGE_KEY);
  if (!saved) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch {
    throw new Error('Saved order history is not valid JSON.');
  }
  if (!Array.isArray(parsed) || !parsed.every(isCustomerOrderReference)) {
    throw new Error('Saved order history has an unexpected format.');
  }

  return parsed;
}

export function writeCustomerOrderReferences(
  references: CustomerOrderReference[],
  storage: Pick<Storage, 'setItem'>
): void {
  storage.setItem(CUSTOMER_ORDER_REFERENCES_STORAGE_KEY, JSON.stringify(references));
}
