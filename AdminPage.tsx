import { useEffect, useState, type ComponentType } from 'react';
import {
  Boxes,
  Database,
  ExternalLink,
  FolderTree,
  LayoutTemplate,
  LogOut,
  Menu,
  Percent,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { AdminTabId } from '../types/store';
import { isAdminAuthenticated, signOutAdmin } from '../lib/supabase';
import type { PageRoute } from '../utils/router';
import { AdminLoginScreen } from './admin/AdminLoginScreen';
import { AdminPasswordResetScreen } from './admin/AdminPasswordResetScreen';
import { CategoriesTab } from './admin/CategoriesTab';
import { HomepageEditorTab } from './admin/HomepageEditorTab';
import { InventoryTab } from './admin/InventoryTab';
import { OffersTab } from './admin/OffersTab';
import { OrdersClientsTab } from './admin/OrdersClientsTab';
import { SupabaseSetupModal } from './admin/SupabaseSetupModal';

interface AdminPageProps {
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: Array<{
  id: AdminTabId;
  label: string;
  Icon: ComponentType<{ className?: string }>;
}> = [
  { id: 'orders', label: 'Orders & Clients', Icon: Users },
  { id: 'inventory', label: 'Inventory', Icon: Boxes },
  { id: 'categories', label: 'Categories', Icon: FolderTree },
  { id: 'offers', label: 'Offers', Icon: Percent },
  { id: 'homepage', label: 'Homepage Editor', Icon: LayoutTemplate },
];

export function AdminPage({ onNavigate }: AdminPageProps) {
  const {
    supabaseConfigured,
    orders,
    products,
    categories,
    offers,
    refreshFromSupabase,
  } = useStore();
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTabId>('orders');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [passwordRecovery, setPasswordRecovery] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('reset-password') === 'true'
  );
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  useEffect(() => {
    if (passwordRecovery) return;
    setCheckingAuth(true);
    let active = true;
    void isAdminAuthenticated()
      .then((isAuthenticated) => {
        if (active) setAuthenticated(isAuthenticated);
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthError(
            error instanceof Error ? error.message : 'Could not verify admin access.'
          );
        }
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, [passwordRecovery]);

  const handlePasswordRecoveryComplete = () => {
    window.history.replaceState(null, '', '/admin');
    setPasswordRecovery(false);
    setPasswordUpdated(true);
  };

  const handleLoginSuccess = async () => {
    setAuthenticated(true);
    setAuthError('');
    try {
      await refreshFromSupabase();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not sync store data.');
    }
  };

  const handleLogout = async () => {
    setAuthenticated(false);
    try {
      await signOutAdmin();
      setAuthError('');
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not sign out.');
    }
  };

  if (passwordRecovery) {
    return (
      <AdminPasswordResetScreen onComplete={handlePasswordRecoveryComplete} />
    );
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F5FF] text-sm text-[#1D0B3B]/70">
        Verifying admin access…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminLoginScreen
        onSuccess={handleLoginSuccess}
        onExitToStore={() => onNavigate({ page: 'home' })}
        externalError={authError}
        passwordUpdated={passwordUpdated}
      />
    );
  }

  const badgeCounts: Record<AdminTabId, number | null> = {
    orders: orders.length,
    inventory: products.length,
    categories: categories.length,
    offers: offers.filter((o) => o.active).length,
    homepage: null,
  };

  const selectTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F5FF] text-[#1D0B3B] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#1D0B3B] text-white px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((p) => !p)}
            aria-label="Toggle admin navigation"
            className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="min-w-0">
            <p className="font-serif text-base sm:text-lg font-bold leading-none whitespace-nowrap">
              Clay Vibes Admin
            </p>
            <p className="text-[10px] text-[#C6B8FF]">by Tavishi</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSetupModalOpen(true)}
            className="px-2.5 py-1.5 rounded-lg bg-white/10 text-[11px] font-semibold whitespace-nowrap"
          >
            SQL Setup
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#7B5CFA] text-[11px] font-semibold whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Responsive Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-0 z-40 flex' : 'hidden lg:flex'
        } lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen flex-col`}
      >
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 bg-black/45 lg:hidden"
          />
        )}

        <div className="relative z-10 w-64 h-full bg-[#1D0B3B] text-white flex flex-col p-5 shadow-xl">
          <div className="pb-5 border-b border-white/10">
            <p className="font-script text-3xl font-bold text-[#FBF7F0] leading-none">
              Clay Vibes
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E6C587]">
              Atelier Admin Panel
            </p>
          </div>

          <nav aria-label="Admin sections" className="mt-5 flex-1 space-y-1.5">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              const count = badgeCounts[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectTab(id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#7B5CFA] text-white shadow-md'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </span>
                  {count !== null && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                        active ? 'bg-white text-[#1D0B3B]' : 'bg-white/15 text-white'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-white/10 space-y-2">
            <button
              type="button"
              onClick={() => setSetupModalOpen(true)}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/15 text-xs font-semibold transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Database className="w-4 h-4 text-[#D4F542]" />
                <span>Supabase SQL</span>
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  supabaseConfigured ? 'bg-[#4ADE80]' : 'bg-[#FACC15]'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-white/20 text-xs font-semibold text-white/90 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Storefront</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#B91C1C]/80 hover:bg-[#B91C1C] text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
        {authError && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
            {authError}
          </p>
        )}
        {activeTab === 'orders' && <OrdersClientsTab />}
        {activeTab === 'inventory' && <InventoryTab />}
        {activeTab === 'categories' && <CategoriesTab />}
        {activeTab === 'offers' && <OffersTab />}
        {activeTab === 'homepage' && <HomepageEditorTab />}
      </main>

      <SupabaseSetupModal
        open={setupModalOpen}
        isConfigured={supabaseConfigured}
        onClose={() => setSetupModalOpen(false)}
      />
    </div>
  );
}
