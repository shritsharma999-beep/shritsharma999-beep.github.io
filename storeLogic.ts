import type { Product, ProductCategory } from '../data/catalog';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}

export interface CartSummary {
  subtotal: number;
  itemCount: number;
  shippingFee: number;
  total: number;
}

export interface FilterOptions {
  category: 'All' | ProductCategory;
  searchQuery: string;
  sortBy: SortOption;
  wishlistIds?: string[];
  onlyWishlist?: boolean;
}

export interface CheckoutFormInput {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'upi' | 'card' | 'cod';
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormInput, string>>;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function calculateDiscountedPrice(
  originalPrice: number,
  discountPercent: number
): number {
  const safeMrp = Math.max(0, Number(originalPrice) || 0);
  const safeDiscount = Math.min(99, Math.max(0, Number(discountPercent) || 0));
  return Math.max(0, Math.round(safeMrp * (1 - safeDiscount / 100)));
}

export function calculateDiscountPercent(
  originalPrice: number | undefined,
  sellingPrice: number
): number {
  if (!originalPrice || originalPrice <= 0 || originalPrice <= sellingPrice) {
    return 0;
  }
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

export function calculateProductStock(product: Product): number {
  if (product.inStock === false) return 0;
  if (product.finishes && product.finishes.length > 0) {
    const withStock = product.finishes.filter((f) => typeof f.stock === 'number');
    if (withStock.length > 0) {
      return product.finishes.reduce((sum, f) => sum + Math.max(0, f.stock ?? 0), 0);
    }
  }
  if (typeof product.stock === 'number') {
    return Math.max(0, product.stock);
  }
  return 25;
}

export function filterAndSortProducts(
  products: Product[],
  options: FilterOptions
): Product[] {
  const query = options.searchQuery.trim().toLowerCase();
  const wishlistSet = new Set(options.wishlistIds ?? []);

  const filtered = products.filter((product) => {
    if (options.onlyWishlist && !wishlistSet.has(product.id)) {
      return false;
    }
    if (options.category !== 'All' && product.category !== options.category) {
      return false;
    }
    if (query) {
      const haystack = `${product.title} ${product.category} ${product.material} ${product.description}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  if (options.sortBy === 'price-asc') {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (options.sortBy === 'price-desc') {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  return filtered;
}

export function calculateCartSummary(items: CartItem[]): CartSummary {
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * Math.max(0, item.quantity),
    0
  );
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);

  return {
    subtotal,
    itemCount,
    shippingFee: 0,
    total: subtotal,
  };
}

export function buildWhatsAppOrderUrl(
  whatsappNumber: string,
  brandName: string,
  items: CartItem[],
  summary: CartSummary
): string {
  const cleanPhone = whatsappNumber.replace(/\D/g, '');
  const lines = [
    `Hello ${brandName}, I would like to place an order:`,
    '',
    ...items.map((item, idx) => {
      const colorNote = item.selectedColor ? ` (${item.selectedColor})` : '';
      return `${idx + 1}. ${item.product.title}${colorNote} × ${item.quantity} — ${formatINR(
        item.product.price * item.quantity
      )}`;
    }),
    '',
    `Subtotal: ${formatINR(summary.subtotal)}`,
    'Delivery: Free',
    `Total: ${formatINR(summary.total)}`,
  ];

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanPhone}?text=${encoded}`;
}

export function validateCheckoutForm(form: CheckoutFormInput): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormInput, string>> = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const digits = form.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (typeof form.email !== 'string' || form.email.trim().length === 0) {
    errors.email = 'Please enter your email address.';
  } else if (!validateNewsletterEmail(form.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (form.address.trim().length < 8) {
    errors.address = 'Please enter your complete street address.';
  }

  if (form.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (!/^\d{6}$/.test(form.postalCode.trim())) {
    errors.postalCode = 'Enter a valid 6-digit PIN code.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateNewsletterEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export type OrderStatus =
  | 'pending'
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered';

export type AdminOrderStatus = 'pending' | 'packed' | 'shipped' | 'delivered';

export const ADMIN_ORDER_STATUS_OPTIONS: Array<{
  value: OrderStatus;
  label: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered';
}> = [
  { value: 'pending', label: 'Pending' },
  { value: 'packed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
];

export interface OrderStageMeta {
  key: OrderStatus;
  label: string;
  detail: string;
}

export const ORDER_STAGES: OrderStageMeta[] = [
  {
    key: 'pending',
    label: 'Order Request Received',
    detail: 'The atelier is reviewing your order and preferred payment method.',
  },
  {
    key: 'packed',
    label: 'Confirmed by Atelier',
    detail: 'Your order is confirmed and being prepared for safe packing.',
  },
  {
    key: 'shipped',
    label: 'Shipped',
    detail: 'Dispatched with Fragile Artisan Express courier.',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    detail: 'Signed and delivered safely to your doorstep.',
  },
];

export interface TrackedOrder {
  id: string;
  trackingCode: string;
  createdAt: string;
  statusUpdatedAt: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: CheckoutFormInput['paymentMethod'];
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  estimatedDelivery: string;
}

export function getOrderStageIndex(status: OrderStatus): number {
  if (status === 'pending') return 0;
  if (status === 'placed' || status === 'confirmed') return 1;
  const idx = ORDER_STAGES.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

export function toAdminStatusLabel(
  status: OrderStatus
): 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' {
  if (status === 'pending') return 'Pending';
  if (status === 'shipped') return 'Shipped';
  if (status === 'delivered') return 'Delivered';
  return 'Confirmed';
}

export function normalizeOrderStatusSelectValue(status: OrderStatus): OrderStatus {
  if (status === 'placed' || status === 'confirmed') return 'packed';
  return status;
}

export interface ClientProfileSummary {
  key: string;
  name: string;
  phone: string;
  email: string;
  latestAddress: string;
  totalOrders: number;
  totalSpent: number;
  latestOrderAt: string;
  orders: TrackedOrder[];
}

export function buildClientSummaries(
  orders: TrackedOrder[],
  searchQuery = ''
): ClientProfileSummary[] {
  const groups = new Map<string, ClientProfileSummary>();

  for (const order of orders) {
    const rawDigits = order.phone.replace(/\D/g, '');
    const cleanPhone = rawDigits.length > 10 ? rawDigits.slice(-10) : rawDigits;
    const key = cleanPhone || `${order.customerName.toLowerCase()}::${order.email ?? ''}`;
    const existing = groups.get(key);
    const formattedAddress = `${order.address}, ${order.city} – ${order.postalCode}`;

    if (!existing) {
      groups.set(key, {
        key,
        name: order.customerName,
        phone: order.phone,
        email: order.email ?? '',
        latestAddress: formattedAddress,
        totalOrders: 1,
        totalSpent: order.total,
        latestOrderAt: order.createdAt,
        orders: [order],
      });
    } else {
      existing.totalOrders += 1;
      existing.totalSpent += order.total;
      existing.orders.push(order);
      if (order.createdAt > existing.latestOrderAt) {
        existing.latestOrderAt = order.createdAt;
        existing.name = order.customerName;
        existing.latestAddress = formattedAddress;
        if (order.email) existing.email = order.email;
      }
    }
  }

  const query = searchQuery.trim().toLowerCase();
  const list = Array.from(groups.values()).map((client) => ({
    ...client,
    orders: [...client.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }));

  list.sort((a, b) => b.latestOrderAt.localeCompare(a.latestOrderAt));

  if (!query) return list;

  return list.filter((client) => {
    const phoneDigits = client.phone.replace(/\D/g, '');
    const queryDigits = query.replace(/\D/g, '');
    return (
      client.name.toLowerCase().includes(query) ||
      client.phone.toLowerCase().includes(query) ||
      (queryDigits.length > 0 && phoneDigits.includes(queryDigits)) ||
      client.email.toLowerCase().includes(query)
    );
  });
}

export function shuffleProducts<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
