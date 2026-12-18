import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  CATEGORY_TILES,
  PRODUCTS,
  type CategoryTile,
  type Product,
} from '../data/catalog';
import {
  deleteCategoryInSupabase,
  deleteOfferInSupabase,
  deleteProductInSupabase,
  fetchCustomerOrdersFromSupabase,
  fetchCategoriesFromSupabase,
  fetchHomepageFromSupabase,
  fetchOffersFromSupabase,
  fetchOrdersFromSupabase,
  fetchProductsFromSupabase,
  createOrderInSupabase,
  isAdminAuthenticated,
  isSupabaseConfigured,
  renameCategoryInSupabase,
  saveHomepageInSupabase,
  supabase,
  updateOrderStatusInSupabase,
  upsertCategoryInSupabase,
  upsertOfferInSupabase,
  upsertProductInSupabase,
} from '../lib/supabase';
import { readCustomerProfile, writeCustomerProfile } from '../lib/customerProfile';
import {
  readCustomerOrderReferences,
  writeCustomerOrderReferences,
  type CustomerOrderReference,
} from '../lib/customerOrders';
import type { CustomerProfile, CustomerProfileInput } from '../types/customer';
import {
  DEFAULT_HOMEPAGE_SETTINGS,
  DEFAULT_OFFERS,
  type HomepageSettings,
  type StoreOffer,
} from '../types/store';
import {
  type CartItem,
  type CheckoutFormInput,
  type OrderStatus,
  type TrackedOrder,
} from '../utils/storeLogic';

const STORAGE_KEYS = {
  categories: 'clay_vibes_categories_v1',
  products: 'clay_vibes_products_v1',
  offers: 'clay_vibes_offers_v1',
  homepage: 'clay_vibes_homepage_v1',
} as const;

function normalizeSeedProducts(raw: Product[]): Product[] {
  return raw.map((product) => ({
    ...product,
    inStock: product.inStock ?? true,
    stock: product.stock ?? 25,
    finishes: (product.finishes ?? []).map((f) => ({
      ...f,
      stock: typeof f.stock === 'number' ? f.stock : 12,
    })),
  }));
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
  }
}

function loadStoredCustomerProfile(): {
  profile: CustomerProfile | null;
  error: string | null;
} {
  if (typeof window === 'undefined') return { profile: null, error: null };
  try {
    return { profile: readCustomerProfile(window.localStorage), error: null };
  } catch (error) {
    console.error('Could not load saved customer details:', error);
    return {
      profile: null,
      error:
        error instanceof Error
          ? error.message
          : 'Could not load saved details from this device.',
    };
  }
}

function loadStoredCustomerOrderReferences(): {
  references: CustomerOrderReference[];
  error: string | null;
} {
  if (typeof window === 'undefined') return { references: [], error: null };
  try {
    return {
      references: readCustomerOrderReferences(window.localStorage),
      error: null,
    };
  } catch (error) {
    console.error('Could not load saved order history:', error);
    return {
      references: [],
      error: 'Could not load saved order history from this device.',
    };
  }
}

interface StoreContextValue {
  categories: CategoryTile[];
  products: Product[];
  offers: StoreOffer[];
  homepageSettings: HomepageSettings;
  orders: TrackedOrder[];
  supabaseConfigured: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  customerProfile: CustomerProfile | null;
  customerProfileError: string | null;
  saveCustomerProfile: (profile: CustomerProfileInput) => CustomerProfile;
  customerOrders: TrackedOrder[];
  customerOrderSyncError: string | null;
  isSyncingCustomerOrders: boolean;
  refreshCustomerOrders: () => Promise<void>;

  // Categories
  addOrUpdateCategory: (category: CategoryTile, previousId?: string) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;

  // Products / Inventory
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;

  // Offers
  saveOffer: (offer: StoreOffer) => Promise<void>;
  toggleOfferActive: (offerId: string) => Promise<void>;
  deleteOffer: (offerId: string) => Promise<void>;

  // Homepage Editor
  updateHomepageSettings: (settings: HomepageSettings) => Promise<void>;

  // Orders & Clients
  placeOrder: (
    customer: CheckoutFormInput,
    items: CartItem[]
  ) => Promise<TrackedOrder>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  refreshFromSupabase: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<CategoryTile[]>(() =>
    readLocalJson<CategoryTile[]>(STORAGE_KEYS.categories, CATEGORY_TILES)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    readLocalJson<Product[]>(STORAGE_KEYS.products, normalizeSeedProducts(PRODUCTS))
  );
  const [offers, setOffers] = useState<StoreOffer[]>(() =>
    readLocalJson<StoreOffer[]>(STORAGE_KEYS.offers, DEFAULT_OFFERS)
  );
  const [homepageSettings, setHomepageSettings] = useState<HomepageSettings>(() =>
    readLocalJson<HomepageSettings>(STORAGE_KEYS.homepage, DEFAULT_HOMEPAGE_SETTINGS)
  );
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [customerOrderReferenceState, setCustomerOrderReferenceState] = useState(
    loadStoredCustomerOrderReferences
  );
  const { references: customerOrderReferences, error: customerOrderReferencesError } =
    customerOrderReferenceState;
  const [customerOrders, setCustomerOrders] = useState<TrackedOrder[]>([]);
  const [customerOrderSyncError, setCustomerOrderSyncError] = useState<string | null>(
    customerOrderReferencesError
  );
  const [isSyncingCustomerOrders, setIsSyncingCustomerOrders] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [customerProfileState, setCustomerProfileState] = useState(
    loadStoredCustomerProfile
  );
  const { profile: customerProfile, error: customerProfileError } =
    customerProfileState;

  const saveCustomerProfile = useCallback((profile: CustomerProfileInput) => {
    if (typeof window === 'undefined') {
      throw new Error('Customer details can only be saved in a browser.');
    }
    let savedProfile: CustomerProfile;
    try {
      savedProfile = writeCustomerProfile(profile, window.localStorage);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Browser storage is unavailable.';
      setCustomerProfileState((current) => ({
        ...current,
        error: `Could not save your details on this device: ${message}`,
      }));
      throw new Error(`Could not save your details on this device: ${message}`);
    }
    setCustomerProfileState({ profile: savedProfile, error: null });
    return savedProfile;
  }, []);

  const refreshFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const isAdmin = await isAdminAuthenticated();
      const [remoteCats, remoteProds, remoteOffers, remoteHome, remoteOrders] =
        await Promise.all([
          fetchCategoriesFromSupabase(),
          fetchProductsFromSupabase(),
          fetchOffersFromSupabase(),
          fetchHomepageFromSupabase(),
          isAdmin ? fetchOrdersFromSupabase() : Promise.resolve(null),
        ]);

      if (remoteCats) setCategories(remoteCats);
      if (remoteProds) setProducts(remoteProds);
      if (remoteOffers) setOffers(remoteOffers);
      if (remoteHome) setHomepageSettings(remoteHome);
      if (isAdmin && remoteOrders) setOrders(remoteOrders);
      setLastSyncedAt(new Date().toISOString());
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : 'Could not sync data from Supabase.'
      );
      throw error;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshFromSupabase().catch((error: unknown) => {
      console.error('Supabase sync failed:', error);
    });
  }, [refreshFromSupabase]);

  useEffect(() => {
    try {
      window.localStorage.removeItem('mitti_atelier_orders_v1');
    } catch (error) {
      console.error('Could not remove locally cached order data:', error);
    }
  }, []);

  // Listen for Supabase Realtime updates when connected
  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('clay-vibes-live-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          void fetchProductsFromSupabase().then((remote) => {
            if (remote) setProducts(remote);
          }).catch((error: unknown) => {
            setSyncError(
              error instanceof Error ? error.message : 'Could not refresh products.'
            );
          });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        () => {
          void fetchCategoriesFromSupabase().then((remote) => {
            if (remote) setCategories(remote);
          }).catch((error: unknown) => {
            setSyncError(
              error instanceof Error ? error.message : 'Could not refresh categories.'
            );
          });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'offers' },
        () => {
          void fetchOffersFromSupabase().then((remote) => {
            if (remote) setOffers(remote);
          }).catch((error: unknown) => {
            setSyncError(
              error instanceof Error ? error.message : 'Could not refresh offers.'
            );
          });
        }
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.categories, categories);
  }, [categories]);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.offers, offers);
  }, [offers]);

  useEffect(() => {
    writeLocalJson(STORAGE_KEYS.homepage, homepageSettings);
  }, [homepageSettings]);

  const addOrUpdateCategory = useCallback(
    async (category: CategoryTile, previousId?: string) => {
      const targetId = category.id.trim() || category.title.trim();
      const normalized: CategoryTile = {
        ...category,
        id: targetId,
        title: category.title.trim() || targetId,
      };

      if (previousId && previousId !== normalized.id) {
        await renameCategoryInSupabase(previousId, normalized);
      } else {
        await upsertCategoryInSupabase(normalized);
      }

      setCategories((prev) => {
        const matchKey = previousId ?? normalized.id;
        const exists = prev.some((c) => c.id === matchKey);
        if (exists) {
          return prev.map((c) => (c.id === matchKey ? normalized : c));
        }
        return [...prev, normalized];
      });
      if (previousId && previousId !== normalized.id) {
        setProducts((prev) =>
          prev.map((p) =>
            p.category === previousId ? { ...p, category: normalized.id } : p
          )
        );
      }
    },
    []
  );

  const deleteCategory = useCallback(async (categoryId: string) => {
    await deleteCategoryInSupabase(categoryId);
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  }, []);

  const saveProduct = useCallback(async (product: Product) => {
    await upsertProductInSupabase(product);
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
  }, []);

  const deleteProduct = useCallback(async (productId: string) => {
    await deleteProductInSupabase(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const saveOffer = useCallback(async (offer: StoreOffer) => {
    await upsertOfferInSupabase(offer);
    setOffers((prev) => {
      const exists = prev.some((o) => o.id === offer.id);
      if (exists) {
        return prev.map((o) => (o.id === offer.id ? offer : o));
      }
      return [offer, ...prev];
    });
  }, []);

  const toggleOfferActive = useCallback(
    async (offerId: string) => {
      const offer = offers.find((candidate) => candidate.id === offerId);
      if (!offer) return;
      const updatedOffer = { ...offer, active: !offer.active };
      await upsertOfferInSupabase(updatedOffer);
      setOffers((prev) =>
        prev.map((candidate) =>
          candidate.id === offerId ? updatedOffer : candidate
        )
      );
    },
    [offers]
  );

  const deleteOffer = useCallback(async (offerId: string) => {
    await deleteOfferInSupabase(offerId);
    setOffers((prev) => prev.filter((o) => o.id !== offerId));
  }, []);

  const updateHomepageSettings = useCallback(
    async (settings: HomepageSettings) => {
      await saveHomepageInSupabase(settings);
      setHomepageSettings(settings);
    },
    []
  );

  const rememberCustomerOrder = useCallback(
    (order: TrackedOrder, phone: string) => {
      const reference: CustomerOrderReference = {
        trackingCode: order.trackingCode,
        phone: phone.replace(/\D/g, ''),
      };
      const nextReferences = [
        reference,
        ...customerOrderReferences.filter(
          (existing) => existing.trackingCode !== reference.trackingCode
        ),
      ].slice(0, 25);

      setCustomerOrderReferenceState({ references: nextReferences, error: null });
      setCustomerOrders((current) => [
        order,
        ...current.filter((existing) => existing.trackingCode !== order.trackingCode),
      ].slice(0, 25));
      try {
        writeCustomerOrderReferences(nextReferences, window.localStorage);
        setCustomerOrderSyncError(null);
      } catch (error) {
        console.error('Could not save this order on the current device:', error);
        setCustomerOrderSyncError(
          'Your order was received, but its status could not be saved on this device.'
        );
      }
    },
    [customerOrderReferences]
  );

  const placeOrder = useCallback(
    async (customer: CheckoutFormInput, items: CartItem[]) => {
      const order = await createOrderInSupabase(customer, items);
      rememberCustomerOrder(order, customer.phone);
      return order;
    },
    [rememberCustomerOrder]
  );

  const refreshCustomerOrders = useCallback(async () => {
    if (customerOrderReferences.length === 0) {
      setCustomerOrders([]);
      setCustomerOrderSyncError(customerOrderReferencesError);
      return;
    }

    setIsSyncingCustomerOrders(true);
    try {
      const refreshedOrders = await fetchCustomerOrdersFromSupabase(
        customerOrderReferences
      );
      setCustomerOrders((current) => {
        const byTrackingCode = new Map(
          current.map((order) => [order.trackingCode, order])
        );
        for (const order of refreshedOrders) {
          byTrackingCode.set(order.trackingCode, order);
        }
        return customerOrderReferences
          .map((reference) => byTrackingCode.get(reference.trackingCode))
          .filter((order): order is TrackedOrder => order !== undefined);
      });
      setCustomerOrderSyncError(null);
    } catch (error) {
      setCustomerOrderSyncError(
        error instanceof Error
          ? error.message
          : 'Could not refresh order statuses from the store.'
      );
      throw error;
    } finally {
      setIsSyncingCustomerOrders(false);
    }
  }, [customerOrderReferences, customerOrderReferencesError]);

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      await updateOrderStatusInSupabase(orderId, status);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status,
                statusUpdatedAt: new Date().toISOString(),
              }
            : order
        )
      );
    },
    []
  );

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        offers,
        homepageSettings,
        orders,
        supabaseConfigured: isSupabaseConfigured,
        isSyncing,
        lastSyncedAt,
        syncError,
        customerProfile,
        customerProfileError,
        saveCustomerProfile,
        customerOrders,
        customerOrderSyncError,
        isSyncingCustomerOrders,
        refreshCustomerOrders,
        addOrUpdateCategory,
        deleteCategory,
        saveProduct,
        deleteProduct,
        saveOffer,
        toggleOfferActive,
        deleteOffer,
        updateHomepageSettings,
        placeOrder,
        updateOrderStatus,
        refreshFromSupabase,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
