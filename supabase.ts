import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { CategoryTile, Product, ProductFinish } from '../data/catalog';
import type { HomepageSettings, StoreOffer } from '../types/store';
import {
  calculateDiscountPercent,
  calculateProductStock,
  type CartItem,
  type CheckoutFormInput,
  type OrderStatus,
  type TrackedOrder,
} from '../utils/storeLogic';
import type { CustomerOrderReference } from './customerOrders';

const SUPABASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL
    ? String(import.meta.env.VITE_SUPABASE_URL).trim()
    : '';

const SUPABASE_ANON_KEY =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY
    ? String(import.meta.env.VITE_SUPABASE_ANON_KEY).trim()
    : '';

const ADMIN_EMAIL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_EMAIL
    ? String(import.meta.env.VITE_ADMIN_EMAIL).trim()
    : '';

export const isAdminEmailConfigured =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ADMIN_EMAIL);

function isValidHttpUrl(candidate: string): boolean {
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured =
  isValidHttpUrl(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 10;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const SUPABASE_STORAGE_BUCKET = 'store-assets';

function assertSupabaseSuccess(
  error: { message: string } | null,
  operation: string
): void {
  if (error) throw new Error(`${operation}: ${error.message}`);
}

async function getFunctionErrorMessage(error: unknown): Promise<string> {
  if (error instanceof Error && 'context' in error) {
    const context: unknown = error.context;
    if (context instanceof Response) {
      try {
        const payload: unknown = await context.clone().json();
        if (
          typeof payload === 'object' &&
          payload !== null &&
          'error' in payload &&
          typeof payload.error === 'string'
        ) {
          return payload.error;
        }
      } catch {
        // Keep the SDK error when the response is not JSON.
      }
    }
  }
  return error instanceof Error ? error.message : 'Supabase function request failed.';
}

function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase is not configured for this application.');
  }
  return supabase;
}

async function clearSupabaseSession(client: SupabaseClient): Promise<void> {
  const { error } = await client.auth.signOut();
  if (error) throw new Error(`Could not clear unauthorized session: ${error.message}`);
}

function getAdminEmail(): string {
  if (!isAdminEmailConfigured) {
    throw new Error('Configure VITE_ADMIN_EMAIL before signing in to the admin panel.');
  }
  return ADMIN_EMAIL;
}

export async function signInAdmin(password: string): Promise<void> {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: getAdminEmail(),
    password,
  });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Supabase did not return an authenticated user.');

  const { data: isAdmin, error: membershipError } =
    await client.rpc('is_store_admin');
  if (membershipError) {
    await clearSupabaseSession(client);
    throw new Error('Could not verify admin access. Check the Supabase security schema.');
  }
  if (isAdmin !== true) {
    await clearSupabaseSession(client);
    throw new Error('This account is not authorized to access the admin dashboard.');
  }
}

export async function sendAdminPasswordReset(): Promise<void> {
  const { error } = await getSupabaseClient().auth.resetPasswordForEmail(
    getAdminEmail(),
    {
      redirectTo: `${window.location.origin}/admin?reset-password=true`,
    }
  );
  if (error) throw new Error(error.message);
}

export async function updateAdminPassword(password: string): Promise<void> {
  const client = getSupabaseClient();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw new Error(userError.message);
  if (userData.user?.email?.toLowerCase() !== getAdminEmail().toLowerCase()) {
    throw new Error('The recovery link is not for the configured admin account.');
  }

  const { data: isAdmin, error: membershipError } =
    await client.rpc('is_store_admin');
  if (membershipError) {
    throw new Error('Could not verify admin access. Check the Supabase security schema.');
  }
  if (isAdmin !== true) {
    throw new Error('This account is not authorized to change the admin password.');
  }

  const { data, error } = await client.auth.updateUser({ password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Supabase did not confirm the password update.');
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!supabase) return false;
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();
  if (sessionError) throw new Error(sessionError.message);
  if (!sessionData.session) return false;

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw new Error(userError.message);
  if (!userData.user) return false;

  const { data: isAdmin, error: membershipError } =
    await supabase.rpc('is_store_admin');
  if (membershipError) {
    throw new Error('Could not verify admin access. Check the Supabase security schema.');
  }
  return isAdmin === true;
}

export async function signOutAdmin(): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.auth.signOut();
  if (error) throw new Error(error.message);
}

function readFileAsCompressedDataUrl(file: File, maxDimension = 1100): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      if (!rawDataUrl) {
        reject(new Error('Empty image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDimension / Math.max(img.width, img.height, 1));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          resolve(canvas.toDataURL(mime, 0.86));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadStoreImage(
  file: File,
  folder: 'products' | 'categories' | 'homepage' = 'products'
): Promise<{ url: string; storage: 'supabase' | 'local' }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, or WEBP).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or less.');
  }

  if (supabase) {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectPath = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}-${cleanName}`;

    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .upload(objectPath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Could not upload image to Supabase: ${uploadError.message}`);
    }
    const { data } = supabase.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .getPublicUrl(objectPath);
    if (!data?.publicUrl) {
      throw new Error('Supabase did not return a public image URL.');
    }
    return { url: data.publicUrl, storage: 'supabase' };
  }

  const fallbackUrl = await readFileAsCompressedDataUrl(file);
  return { url: fallbackUrl, storage: 'local' };
}

interface DbCategoryRow {
  id: string;
  title: string;
  subtitle: string | null;
  piece_count_label: string | null;
  image: string | null;
  crop_class: string | null;
  sort_order: number | null;
}

interface DbColorVariantRow {
  id?: string;
  product_id: string;
  color_name: string;
  hex_code: string;
  stock: number;
  sort_order: number;
}

interface DbProductRow {
  id: string;
  title: string;
  category_id: string | null;
  description: string | null;
  original_price: number | null;
  discount_percent: number | null;
  price: number;
  stock: number | null;
  in_stock: boolean | null;
  rating: number | null;
  review_count: number | null;
  dimensions: string | null;
  capacity: string | null;
  material: string | null;
  highlight: Product['highlight'] | null;
  care_note: string | null;
  food_safe: boolean | null;
  microwave_safe: boolean | null;
  dishwasher_safe: boolean | null;
  primary_image: string | null;
  secondary_image: string | null;
  primary_crop_class: string | null;
  secondary_crop_class: string | null;
}

interface DbOfferRow {
  id: string;
  title: string;
  badge_text: string | null;
  description: string | null;
  discount_percent: number | null;
  promo_code: string | null;
  target_type: 'all' | 'category' | 'product';
  target_id: string | null;
  active: boolean;
  created_at: string;
}

interface DbHomepageRow {
  id: string;
  hero_slides: HomepageSettings['heroSlides'] | null;
  explore_heading_lead: string | null;
  explore_heading_accent: string | null;
  promo_banner_title: string | null;
  promo_banner_subtitle: string | null;
  promo_banner_image: string | null;
  featured_product_ids: string[] | null;
}

interface DbOrderRow {
  id: string;
  tracking_code: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  postal_code: string;
  payment_method: 'upi' | 'card' | 'cod';
  items: TrackedOrder['items'];
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  estimated_delivery: string | null;
  created_at: string;
  status_updated_at: string;
}

export async function fetchCategoriesFromSupabase(): Promise<CategoryTile[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });
  assertSupabaseSuccess(error, 'Could not fetch categories from Supabase');
  if (!data || data.length === 0) return null;
  return (data as DbCategoryRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle ?? '',
    pieceCountLabel: row.piece_count_label ?? 'Curated Pieces',
    image: row.image ?? '',
    cropClass: row.crop_class ?? 'object-center',
  }));
}

export async function upsertCategoryInSupabase(
  category: CategoryTile,
  sortOrder = 0
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('categories').upsert({
    id: category.id,
    title: category.title,
    subtitle: category.subtitle,
    piece_count_label: category.pieceCountLabel,
    image: category.image,
    crop_class: category.cropClass ?? 'object-center',
    sort_order: sortOrder,
    updated_at: new Date().toISOString(),
  });
  assertSupabaseSuccess(error, 'Could not save category to Supabase');
}

export async function renameCategoryInSupabase(
  oldId: string,
  updated: CategoryTile,
  sortOrder = 0
): Promise<void> {
  if (!supabase) return;
  if (oldId === updated.id) {
    await upsertCategoryInSupabase(updated, sortOrder);
    return;
  }
  const { error: insertError } = await supabase.from('categories').insert({
    id: updated.id,
    title: updated.title,
    subtitle: updated.subtitle,
    piece_count_label: updated.pieceCountLabel,
    image: updated.image,
    crop_class: updated.cropClass ?? 'object-center',
    sort_order: sortOrder,
  });
  assertSupabaseSuccess(insertError, 'Could not create renamed category in Supabase');
  const { error: updateError } = await supabase
    .from('products')
    .update({ category_id: updated.id })
    .eq('category_id', oldId);
  assertSupabaseSuccess(updateError, 'Could not update products for renamed category');
  const { error: deleteError } = await supabase.from('categories').delete().eq('id', oldId);
  assertSupabaseSuccess(deleteError, 'Could not remove previous category from Supabase');
}

export async function deleteCategoryInSupabase(categoryId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('categories').delete().eq('id', categoryId);
  assertSupabaseSuccess(error, 'Could not delete category from Supabase');
}

export async function fetchProductsFromSupabase(): Promise<Product[] | null> {
  if (!supabase) return null;
  const [
    { data: prodRows, error: prodError },
    { data: variantRows, error: variantError },
  ] =
    await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: true }),
      supabase
        .from('product_color_variants')
        .select('*')
        .order('sort_order', { ascending: true }),
    ]);

  assertSupabaseSuccess(prodError, 'Could not fetch products from Supabase');
  assertSupabaseSuccess(variantError, 'Could not fetch product variants from Supabase');
  if (!prodRows || prodRows.length === 0) return null;

  const variantsByProduct = new Map<string, ProductFinish[]>();
  for (const v of (variantRows as DbColorVariantRow[] | null) ?? []) {
    const existing = variantsByProduct.get(v.product_id) ?? [];
    existing.push({
      name: v.color_name,
      hex: v.hex_code,
      stock: Number(v.stock ?? 0),
    });
    variantsByProduct.set(v.product_id, existing);
  }

  return (prodRows as DbProductRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category_id ?? 'Clay Jars',
    description: row.description ?? '',
    originalPrice:
      row.original_price !== null && row.original_price !== undefined
        ? Number(row.original_price)
        : undefined,
    price: Number(row.price),
    stock: row.stock ?? 25,
    inStock: row.in_stock ?? true,
    rating: Number(row.rating ?? 4.8),
    reviewCount: Number(row.review_count ?? 12),
    dimensions: row.dimensions ?? 'Standard Size',
    capacity: row.capacity ?? '500 ml',
    material: row.material ?? 'Natural Clay & Stoneware',
    highlight: row.highlight ?? undefined,
    careNote: row.care_note ?? 'Hand wash gently with warm water.',
    foodSafe: row.food_safe ?? true,
    microwaveSafe: row.microwave_safe ?? false,
    dishwasherSafe: row.dishwasher_safe ?? false,
    primaryImage: row.primary_image ?? '',
    secondaryImage: row.secondary_image ?? row.primary_image ?? '',
    primaryCropClass: row.primary_crop_class ?? 'object-center',
    secondaryCropClass: row.secondary_crop_class ?? 'object-center',
    finishes: variantsByProduct.get(row.id) ?? [],
  }));
}

export async function upsertProductInSupabase(product: Product): Promise<void> {
  if (!supabase) return;
  const discountPct = calculateDiscountPercent(product.originalPrice, product.price);
  const computedStock = calculateProductStock(product);

  const { error: productError } = await supabase.from('products').upsert({
    id: product.id,
    title: product.title,
    category_id: product.category,
    description: product.description,
    original_price: product.originalPrice ?? null,
    discount_percent: discountPct,
    price: product.price,
    stock: computedStock,
    in_stock: product.inStock ?? computedStock > 0,
    rating: product.rating,
    review_count: product.reviewCount,
    dimensions: product.dimensions,
    capacity: product.capacity,
    material: product.material,
    highlight: product.highlight ?? null,
    care_note: product.careNote,
    food_safe: product.foodSafe,
    microwave_safe: product.microwaveSafe,
    dishwasher_safe: product.dishwasherSafe,
    primary_image: product.primaryImage,
    secondary_image: product.secondaryImage || product.primaryImage,
    primary_crop_class: product.primaryCropClass ?? 'object-center',
    secondary_crop_class: product.secondaryCropClass ?? 'object-center',
    updated_at: new Date().toISOString(),
  });
  assertSupabaseSuccess(productError, 'Could not save product to Supabase');

  const { error: clearVariantsError } = await supabase
    .from('product_color_variants')
    .delete()
    .eq('product_id', product.id);
  assertSupabaseSuccess(clearVariantsError, 'Could not update product color variants');

  if (product.finishes && product.finishes.length > 0) {
    const { error: variantInsertError } = await supabase.from('product_color_variants').insert(
      product.finishes.map((finish, idx) => ({
        product_id: product.id,
        color_name: finish.name,
        hex_code: finish.hex,
        stock: Math.max(0, Number(finish.stock ?? 10)),
        sort_order: idx,
      }))
    );
    assertSupabaseSuccess(variantInsertError, 'Could not save product color variants');
  }
}

export async function deleteProductInSupabase(productId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('products').delete().eq('id', productId);
  assertSupabaseSuccess(error, 'Could not delete product from Supabase');
}

export async function fetchOffersFromSupabase(): Promise<StoreOffer[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('offers')
    .select('*')
    .order('created_at', { ascending: false });
  assertSupabaseSuccess(error, 'Could not fetch offers from Supabase');
  if (!data || data.length === 0) return null;
  return (data as DbOfferRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    badgeText: row.badge_text ?? 'OFFER',
    description: row.description ?? '',
    discountPercent: Number(row.discount_percent ?? 0),
    promoCode: row.promo_code ?? undefined,
    targetType: row.target_type,
    targetId: row.target_id ?? undefined,
    active: row.active,
    createdAt: row.created_at,
  }));
}

export async function upsertOfferInSupabase(offer: StoreOffer): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('offers').upsert({
    id: offer.id,
    title: offer.title,
    badge_text: offer.badgeText,
    description: offer.description,
    discount_percent: offer.discountPercent,
    promo_code: offer.promoCode ?? null,
    target_type: offer.targetType,
    target_id: offer.targetId ?? null,
    active: offer.active,
    created_at: offer.createdAt,
    updated_at: new Date().toISOString(),
  });
  assertSupabaseSuccess(error, 'Could not save offer to Supabase');
}

export async function deleteOfferInSupabase(offerId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('offers').delete().eq('id', offerId);
  assertSupabaseSuccess(error, 'Could not delete offer from Supabase');
}

export async function fetchHomepageFromSupabase(): Promise<HomepageSettings | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('homepage_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();
  assertSupabaseSuccess(error, 'Could not fetch homepage settings from Supabase');
  if (!data) return null;
  const row = data as DbHomepageRow;
  if (!row.hero_slides || row.hero_slides.length === 0) return null;
  return {
    heroSlides: row.hero_slides,
    exploreHeadingLead: row.explore_heading_lead ?? 'Explore',
    exploreHeadingAccent: row.explore_heading_accent ?? 'Clay Craft',
    promoBannerTitle:
      row.promo_banner_title ?? 'Build Your Own 3-Vessel Honeycomb Gift Box',
    promoBannerSubtitle: row.promo_banner_subtitle ?? 'Bundle & Save',
    promoBannerImage: row.promo_banner_image ?? '',
    featuredProductIds: row.featured_product_ids ?? [],
  };
}

export async function saveHomepageInSupabase(
  settings: HomepageSettings
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('homepage_settings').upsert({
    id: 'default',
    hero_slides: settings.heroSlides,
    explore_heading_lead: settings.exploreHeadingLead,
    explore_heading_accent: settings.exploreHeadingAccent,
    promo_banner_title: settings.promoBannerTitle,
    promo_banner_subtitle: settings.promoBannerSubtitle,
    promo_banner_image: settings.promoBannerImage,
    featured_product_ids: settings.featuredProductIds,
    updated_at: new Date().toISOString(),
  });
  assertSupabaseSuccess(error, 'Could not save homepage settings to Supabase');
}

export async function fetchOrdersFromSupabase(): Promise<TrackedOrder[] | null> {
  if (!supabase) return null;
  if (!(await isAdminAuthenticated())) {
    throw new Error('Admin authentication is required to fetch orders.');
  }
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Could not fetch orders from Supabase: ${error.message}`);
  if (!data) return [];
  return (data as DbOrderRow[]).map(mapDbOrderRow);
}

function mapDbOrderRow(row: DbOrderRow): TrackedOrder {
  return {
    id: row.id,
    trackingCode: row.tracking_code,
    createdAt: row.created_at,
    statusUpdatedAt: row.status_updated_at,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email ?? '',
    address: row.address,
    city: row.city,
    postalCode: row.postal_code,
    paymentMethod: row.payment_method,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal ?? 0),
    shippingFee: Number(row.shipping_fee ?? 0),
    total: Number(row.total ?? 0),
    status: row.status,
    estimatedDelivery: row.estimated_delivery ?? '',
  };
}

export async function createOrderInSupabase(
  customer: CheckoutFormInput,
  items: CartItem[]
): Promise<TrackedOrder> {
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke<{ order: DbOrderRow }>(
    'create-order',
    {
      body: {
        customer,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          selectedColor: item.selectedColor,
        })),
      },
    }
  );
  if (error) {
    throw new Error(`Could not submit order: ${await getFunctionErrorMessage(error)}`);
  }
  if (!data?.order) throw new Error('The order service returned no order confirmation.');
  return mapDbOrderRow(data.order);
}

export async function fetchCustomerOrdersFromSupabase(
  references: CustomerOrderReference[]
): Promise<TrackedOrder[]> {
  if (references.length === 0) return [];
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke<{ orders: DbOrderRow[] }>(
    'track-order',
    {
      body: { orders: references },
    }
  );
  if (error) {
    throw new Error(`Could not look up your orders: ${await getFunctionErrorMessage(error)}`);
  }
  if (!data || !Array.isArray(data.orders)) {
    throw new Error('The order status service returned an invalid response.');
  }
  return data.orders.map(mapDbOrderRow);
}

export async function updateOrderStatusInSupabase(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  if (!supabase) return;
  const client = getSupabaseClient();
  const { error } = await client
    .from('orders')
    .update({
      status,
      status_updated_at: new Date().toISOString(),
    })
    .eq('id', orderId);
  assertSupabaseSuccess(error, 'Could not update order status in Supabase');
}
