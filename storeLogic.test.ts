import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/catalog';
import {
  CUSTOMER_PROFILE_STORAGE_KEY,
  readCustomerProfile,
  writeCustomerProfile,
} from '../lib/customerProfile';
import {
  CUSTOMER_ORDER_REFERENCES_STORAGE_KEY,
  readCustomerOrderReferences,
  writeCustomerOrderReferences,
} from '../lib/customerOrders';
import {
  buildClientSummaries,
  buildWhatsAppOrderUrl,
  calculateCartSummary,
  calculateDiscountedPrice,
  calculateDiscountPercent,
  calculateProductStock,
  filterAndSortProducts,
  formatINR,
  getOrderStageIndex,
  normalizeOrderStatusSelectValue,
  shuffleProducts,
  toAdminStatusLabel,
  validateCheckoutForm,
  validateNewsletterEmail,
} from './storeLogic';
import { buildRouteHash, parseHashRoute } from './router';

test('formatINR formats Indian Rupee totals cleanly', () => {
  assert.equal(formatINR(1499), '₹1,499');
  assert.equal(formatINR(890), '₹890');
});

test('filterAndSortProducts filters by category, search query, and price sort', () => {
  const clayOnly = filterAndSortProducts(PRODUCTS, {
    category: 'Clay Jars',
    searchQuery: '',
    sortBy: 'featured',
  });
  assert.ok(clayOnly.length >= 2);
  assert.ok(clayOnly.every((p) => p.category === 'Clay Jars'));

  const sortedAsc = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    searchQuery: '',
    sortBy: 'price-asc',
  });
  for (let i = 1; i < sortedAsc.length; i += 1) {
    assert.ok(sortedAsc[i].price >= sortedAsc[i - 1].price);
  }

  const searched = filterAndSortProducts(PRODUCTS, {
    category: 'All',
    searchQuery: 'teakwood',
    sortBy: 'featured',
  });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'sage-ash-stoneware-canister');
});

test('calculateCartSummary keeps delivery free for every order', () => {
  const mug = PRODUCTS.find((p) => p.id === 'kiln-thumb-mug-duo')!;
  const oneItem = calculateCartSummary([{ product: mug, quantity: 1 }]);
  assert.equal(oneItem.subtotal, 890);
  assert.equal(oneItem.shippingFee, 0);
  assert.equal(oneItem.total, 890);

  const multipleItems = calculateCartSummary([{ product: mug, quantity: 2 }]);
  assert.equal(multipleItems.subtotal, 1780);
  assert.equal(multipleItems.shippingFee, 0);
  assert.equal(multipleItems.total, 1780);
});

test('buildWhatsAppOrderUrl creates properly encoded wa.me order message', () => {
  const mug = PRODUCTS[2];
  const summary = calculateCartSummary([{ product: mug, quantity: 2 }]);
  const url = buildWhatsAppOrderUrl('+91 98765 43210', 'Mitti Atelier', [{ product: mug, quantity: 2 }], summary);
  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Mitti Atelier'));
  assert.ok(decoded.includes(mug.title));
  assert.ok(decoded.includes('Delivery: Free'));
});

test('validateCheckoutForm rejects invalid inputs and accepts valid details', () => {
  const invalid = validateCheckoutForm({
    fullName: '',
    phone: '123',
    email: 'not-an-email',
    address: 'abc',
    city: '',
    postalCode: '4000',
    paymentMethod: 'upi',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.city);
  assert.ok(invalid.errors.postalCode);

  const valid = validateCheckoutForm({
    fullName: 'Aarav Kulkarni',
    phone: '9876543210',
    email: 'aarav@example.in',
    address: '42 Indiranagar 12th Main Road',
    city: 'Bengaluru',
    postalCode: '560038',
    paymentMethod: 'cod',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});

  const missingEmail = validateCheckoutForm({
    fullName: 'Aarav Kulkarni',
    phone: '9876543210',
    email: '',
    address: '42 Indiranagar 12th Main Road',
    city: 'Bengaluru',
    postalCode: '560038',
    paymentMethod: 'cod',
  });
  assert.equal(missingEmail.valid, false);
  assert.equal(missingEmail.errors.email, 'Please enter your email address.');
});

test('customer delivery profile saves locally and can prefill checkout later', () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
  const saved = writeCustomerProfile(
    {
      fullName: ' Aarav Kulkarni ',
      phone: '9876543210',
      email: 'aarav@example.in',
      address: '42 Indiranagar 12th Main Road',
      city: 'Bengaluru',
      postalCode: '560038',
    },
    storage
  );

  assert.equal(values.has(CUSTOMER_PROFILE_STORAGE_KEY), true);
  assert.equal(saved.fullName, 'Aarav Kulkarni');
  assert.deepEqual(readCustomerProfile(storage), saved);
});

test('customer order references persist for same-device status lookup', () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
  const references = [
    { trackingCode: `TRK-${'A'.repeat(32)}`, phone: '9876543210' },
  ];

  writeCustomerOrderReferences(references, storage);
  assert.equal(values.has(CUSTOMER_ORDER_REFERENCES_STORAGE_KEY), true);
  assert.deepEqual(readCustomerOrderReferences(storage), references);

  values.set(CUSTOMER_ORDER_REFERENCES_STORAGE_KEY, JSON.stringify([{ trackingCode: 'bad' }]));
  assert.throws(() => readCustomerOrderReferences(storage), /unexpected format/);
});

test('customer delivery profile reports malformed saved data', () => {
  const storage = {
    getItem: () => '{not json',
  };
  assert.throws(() => readCustomerProfile(storage), /not valid JSON/);
});

test('validateNewsletterEmail validates email syntax', () => {
  assert.equal(validateNewsletterEmail('ananya@example.in'), true);
  assert.equal(validateNewsletterEmail('invalid-email'), false);
});

test('getOrderStageIndex keeps pending requests at the unconfirmed stage', () => {
  assert.equal(getOrderStageIndex('pending'), 0);
  assert.equal(getOrderStageIndex('packed'), 1);
  assert.equal(getOrderStageIndex('shipped'), 2);
});

test('parseHashRoute and buildRouteHash round-trip multi-page and /admin routes cleanly', () => {
  assert.deepEqual(parseHashRoute(''), { page: 'home' });
  assert.deepEqual(parseHashRoute('#/'), { page: 'home' });
  assert.deepEqual(parseHashRoute('', '/admin'), { page: 'admin' });
  assert.deepEqual(
    parseHashRoute('#access_token=recovery-token&type=recovery', '/admin'),
    { page: 'admin' }
  );
  assert.deepEqual(parseHashRoute('#/admin', '/'), { page: 'admin' });
  assert.deepEqual(parseHashRoute('#/shop'), { page: 'shop' });
  assert.deepEqual(parseHashRoute('#/shop?category=Clay%20Jars'), {
    page: 'shop',
    category: 'Clay Jars',
  });
  assert.deepEqual(parseHashRoute('#/product/sundari-terracotta-barni'), {
    page: 'product',
    productId: 'sundari-terracotta-barni',
  });
  assert.deepEqual(parseHashRoute('#/bestsellers'), { page: 'bestsellers' });
  assert.deepEqual(parseHashRoute('#/build-box'), { page: 'build-box' });
  assert.deepEqual(parseHashRoute('#/our-craft'), { page: 'our-craft' });
  assert.deepEqual(parseHashRoute('#/care-guide'), { page: 'care-guide' });
  assert.deepEqual(parseHashRoute('#/track-orders'), { page: 'track-orders' });

  assert.equal(buildRouteHash({ page: 'admin' }), '#/admin');
  assert.equal(
    buildRouteHash({ page: 'shop', category: 'Ceramic Jars' }),
    '#/shop?category=Ceramic%20Jars'
  );
  assert.equal(buildRouteHash({ page: 'build-box' }), '#/build-box');
  assert.equal(
    buildRouteHash({ page: 'product', productId: 'kiln-thumb-mug-duo' }),
    '#/product/kiln-thumb-mug-duo'
  );
});

test('shuffleProducts preserves all products across all categories without mutating source', () => {
  const shuffled = shuffleProducts(PRODUCTS, () => 0.25);
  assert.equal(shuffled.length, PRODUCTS.length);
  const originalIds = new Set(PRODUCTS.map((p) => p.id));
  const shuffledIds = new Set(shuffled.map((p) => p.id));
  assert.deepEqual(shuffledIds, originalIds);
  const categories = new Set(shuffled.map((p) => p.category));
  assert.equal(categories.size, 4);
});

test('calculateDiscountedPrice, calculateDiscountPercent, and calculateProductStock compute pricing and variant totals', () => {
  assert.equal(calculateDiscountedPrice(1500, 20), 1200);
  assert.equal(calculateDiscountedPrice(999, 0), 999);
  assert.equal(calculateDiscountPercent(1500, 1200), 20);
  assert.equal(calculateDiscountPercent(undefined, 1200), 0);

  const sampleProduct = {
    ...PRODUCTS[0],
    inStock: true,
    finishes: [
      { name: 'Terracotta', hex: '#C05621', stock: 12 },
      { name: 'Ivory Cream', hex: '#F3EEE7', stock: 8 },
    ],
  };
  assert.equal(calculateProductStock(sampleProduct), 20);
  assert.equal(calculateProductStock({ ...sampleProduct, inStock: false }), 0);
});

test('buildClientSummaries groups orders by phone and filters by name or phone number', () => {
  const mug = PRODUCTS[0];
  const buildOrder = (
    id: string,
    customer: {
      name: string;
      phone: string;
      email?: string;
      address: string;
      city: string;
      postalCode: string;
      paymentMethod: 'upi' | 'card' | 'cod';
    },
    quantity: number,
    createdAt: string
  ) => {
    const items = [{ product: mug, quantity }];
    const summary = calculateCartSummary(items);
    return {
      id,
      trackingCode: `TRK-${id}`,
      createdAt,
      statusUpdatedAt: createdAt,
      customerName: customer.name,
      phone: customer.phone,
      email: customer.email ?? '',
      address: customer.address,
      city: customer.city,
      postalCode: customer.postalCode,
      paymentMethod: customer.paymentMethod,
      items,
      subtotal: summary.subtotal,
      shippingFee: summary.shippingFee,
      total: summary.total,
      status: 'pending' as const,
      estimatedDelivery: '',
    };
  };

  const order1 = buildOrder(
    'MA-1001',
    {
      name: 'Meera Nair',
      phone: '9820011223',
      email: 'meera@example.in',
      address: '14 Bandra West',
      city: 'Mumbai',
      postalCode: '400050',
      paymentMethod: 'upi',
    },
    1,
    '2026-12-10T09:00:00.000Z'
  );
  const order2 = buildOrder(
    'MA-1002',
    {
      name: 'Meera Nair',
      phone: '+91 98200 11223',
      email: 'meera@example.in',
      address: '14 Bandra West',
      city: 'Mumbai',
      postalCode: '400050',
      paymentMethod: 'card',
    },
    2,
    '2026-12-12T09:00:00.000Z'
  );
  const order3 = buildOrder(
    'MA-1003',
    {
      name: 'Rohan Sharma',
      phone: '9911223344',
      address: '88 Civil Lines Road',
      city: 'Jaipur',
      postalCode: '302006',
      paymentMethod: 'cod',
    },
    1,
    '2026-12-11T09:00:00.000Z'
  );

  const allClients = buildClientSummaries([order1, order2, order3]);
  assert.equal(allClients.length, 2);
  assert.equal(allClients[0].name, 'Meera Nair');
  assert.equal(allClients[0].totalOrders, 2);

  const byPhone = buildClientSummaries([order1, order2, order3], '991122');
  assert.equal(byPhone.length, 1);
  assert.equal(byPhone[0].name, 'Rohan Sharma');

  const byName = buildClientSummaries([order1, order2, order3], 'meera');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].orders.length, 2);

  assert.equal(toAdminStatusLabel('pending'), 'Pending');
  assert.equal(toAdminStatusLabel('packed'), 'Confirmed');
  assert.equal(toAdminStatusLabel('shipped'), 'Shipped');
  assert.equal(toAdminStatusLabel('delivered'), 'Delivered');
  assert.equal(normalizeOrderStatusSelectValue('placed'), 'packed');
  assert.equal(normalizeOrderStatusSelectValue('confirmed'), 'packed');
});
