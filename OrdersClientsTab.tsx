import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  ADMIN_ORDER_STATUS_OPTIONS,
  buildClientSummaries,
  formatINR,
  normalizeOrderStatusSelectValue,
  toAdminStatusLabel,
  type ClientProfileSummary,
  type OrderStatus,
  type TrackedOrder,
} from '../../utils/storeLogic';
import { SafeImage } from '../SafeImage';

export function OrdersClientsTab() {
  const {
    orders,
    updateOrderStatus,
    refreshFromSupabase,
    supabaseConfigured,
    isSyncing,
    syncError,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedClient, setSelectedClient] =
    useState<ClientProfileSummary | null>(null);
  const [statusError, setStatusError] = useState('');

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    setStatusError('');
    try {
      await updateOrderStatus(orderId, status);
    } catch (error) {
      setStatusError(
        error instanceof Error ? error.message : 'Could not update order status.'
      );
    }
  };

  const clientSummaries = useMemo(
    () => buildClientSummaries(orders, searchQuery),
    [orders, searchQuery]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    return orders.filter((order) => {
      if (statusFilter !== 'all') {
        const normalized = normalizeOrderStatusSelectValue(order.status);
        if (normalized !== statusFilter) return false;
      }
      if (!q) return true;
      const phoneDigits = order.phone.replace(/\D/g, '');
      return (
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        (qDigits.length > 0 && phoneDigits.includes(qDigits)) ||
        (order.email ?? '').toLowerCase().includes(q) ||
        order.id.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  const openClientByOrder = (order: TrackedOrder) => {
    const cleanPhone = order.phone.replace(/\D/g, '');
    const found =
      clientSummaries.find(
        (c) =>
          (cleanPhone && c.phone.replace(/\D/g, '') === cleanPhone) ||
          c.name === order.customerName
      ) ?? buildClientSummaries([order])[0];
    setSelectedClient(found);
  };

  const liveSelectedClient = useMemo(() => {
    if (!selectedClient) return null;
    return (
      buildClientSummaries(orders).find((c) => c.key === selectedClient.key) ??
      selectedClient
    );
  }, [selectedClient, orders]);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {syncError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {syncError}
        </p>
      )}

      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-[#DFD6FE] p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B5CFA]">
            Total Client Orders
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-[#1D0B3B] tabular-nums">
            {orders.length}
          </p>
          <p className="text-xs text-[#1D0B3B]/60 mt-0.5">
            {supabaseConfigured
              ? 'Synced live with Supabase'
              : 'Synced with local storefront checkout'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#DFD6FE] p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B5CFA]">
            Active Clients
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-[#1D0B3B] tabular-nums">
            {buildClientSummaries(orders).length}
          </p>
          <p className="text-xs text-[#1D0B3B]/60 mt-0.5">
            Click any client name to inspect profile &amp; history
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#DFD6FE] p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7B5CFA]">
            Order Revenue
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-[#1D0B3B] tabular-nums">
            {formatINR(totalRevenue)}
          </p>
          <p className="text-xs text-[#1D0B3B]/60 mt-0.5">
            Gross value across placed orders
          </p>
        </div>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="rounded-2xl bg-white border border-[#DFD6FE] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#7B5CFA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="admin-client-search" className="sr-only">
            Search orders by client name or phone number
          </label>
          <input
            id="admin-client-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by client name, phone number, email, or order ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#DDD4FF] text-xs text-[#1D0B3B] focus:outline-none focus:border-[#7B5CFA]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'pending', 'packed', 'shipped', 'delivered'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#1D0B3B] text-white'
                    : 'bg-[#F6F3FF] text-[#1D0B3B] border border-[#E0D7FE] hover:border-[#7B5CFA]'
                }`}
              >
                {st === 'all'
                  ? 'All Orders'
                  : st === 'packed'
                    ? 'Confirmed'
                    : st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            )
          )}

          {supabaseConfigured && (
            <button
              type="button"
              onClick={() => void refreshFromSupabase().catch(() => undefined)}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C6B8FF] text-xs font-semibold text-[#3B1785] hover:bg-[#F6F3FF] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          )}
        </div>
      </div>

      {statusError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {statusError}
        </p>
      )}

      {/* Empty State or Client Cards + Orders */}
      {orders.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DFD6FE] p-10 text-center">
          <div className="w-14 h-14 rounded-full bg-[#F6F3FF] text-[#7B5CFA] flex items-center justify-center mx-auto mb-3">
            <Package className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-[#1D0B3B]">
            No Client Orders Yet
          </h3>
          <p className="mt-1.5 text-xs text-[#1D0B3B]/70 max-w-md mx-auto leading-relaxed">
            New orders submitted through the storefront appear here after the secure
            order service is deployed and configured.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Client Directory Quick Strip */}
          <div>
            <h3 className="font-serif text-lg font-bold text-[#1D0B3B] mb-3">
              Clients ({clientSummaries.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {clientSummaries.map((client) => (
                <button
                  key={client.key}
                  type="button"
                  onClick={() => setSelectedClient(client)}
                  className="text-left rounded-2xl bg-white border border-[#DFD6FE] p-4 hover:border-[#7B5CFA] hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#EFEAFC] text-[#3B1785] font-bold text-xs flex items-center justify-center shrink-0">
                        {client.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1D0B3B] truncate">
                          {client.name}
                        </p>
                        <p className="text-[11px] text-[#1D0B3B]/65 tabular-nums truncate">
                          {client.phone}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#F6F3FF] text-[#3B1785] text-[10px] font-bold tabular-nums shrink-0">
                      {client.totalOrders}{' '}
                      {client.totalOrders === 1 ? 'order' : 'orders'}
                    </span>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#EFEAFC] flex items-center justify-between text-xs">
                    <span className="text-[#1D0B3B]/60 truncate max-w-[170px]">
                      {client.email || client.latestAddress}
                    </span>
                    <span className="font-bold text-[#1D0B3B] tabular-nums">
                      {formatINR(client.totalSpent)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Orders List Grouped / Listed Under Client Names */}
          <div>
            <h3 className="font-serif text-lg font-bold text-[#1D0B3B] mb-3">
              Order Feed ({filteredOrders.length})
            </h3>
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#DFD6FE] p-8 text-center text-xs text-[#1D0B3B]/65">
                No orders match your search or status filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const statusLabel = toAdminStatusLabel(order.status);
                  const selectVal = normalizeOrderStatusSelectValue(order.status);
                  const dateFormatted = new Date(order.createdAt).toLocaleDateString(
                    'en-IN',
                    {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    }
                  );

                  return (
                    <article
                      key={order.id}
                      data-testid={`admin-order-${order.id}`}
                      className="rounded-2xl bg-white border border-[#DFD6FE] overflow-hidden shadow-xs"
                    >
                      <div className="px-4 sm:px-5 py-3.5 bg-[#F8F5FF] border-b border-[#EFEAFC] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => openClientByOrder(order)}
                            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D0B3B] hover:text-[#7B5CFA] transition-colors cursor-pointer"
                          >
                            <User className="w-4 h-4 text-[#7B5CFA]" />
                            <span>{order.customerName}</span>
                          </button>
                          <span className="text-xs text-[#1D0B3B]/45">·</span>
                          <span className="text-xs font-semibold text-[#3B1785] tabular-nums">
                            {order.id}
                          </span>
                          <span className="text-xs text-[#1D0B3B]/60 tabular-nums">
                            ({dateFormatted})
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              statusLabel === 'Delivered'
                                ? 'bg-[#DCFCE7] text-[#166534]'
                                : statusLabel === 'Shipped'
                                  ? 'bg-[#E0E7FF] text-[#3730A3]'
                                  : statusLabel === 'Pending'
                                    ? 'bg-[#FEF3C7] text-[#92400E]'
                                    : 'bg-[#EFEAFC] text-[#3B1785]'
                            }`}
                          >
                            {statusLabel}
                          </span>

                          <label
                            htmlFor={`order-status-${order.id}`}
                            className="sr-only"
                          >
                            Update status for order {order.id}
                          </label>
                          <select
                            id={`order-status-${order.id}`}
                            value={selectVal}
                            onChange={(e) =>
                              void handleOrderStatusChange(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className="rounded-lg border border-[#C6B8FF] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1D0B3B] focus:outline-none focus:border-[#7B5CFA] cursor-pointer"
                          >
                            {ADMIN_ORDER_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
                        {/* Client Contact & Delivery Info */}
                        <div className="lg:col-span-5 space-y-2 text-xs text-[#1D0B3B]/80">
                          <div className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-[#7B5CFA] shrink-0" />
                            <span className="font-semibold tabular-nums">
                              {order.phone}
                            </span>
                          </div>
                          {order.email && (
                            <div className="flex items-center gap-2">
                              <Mail className="w-3.5 h-3.5 text-[#7B5CFA] shrink-0" />
                              <span>{order.email}</span>
                            </div>
                          )}
                          <div className="flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-[#7B5CFA] shrink-0 mt-0.5" />
                            <span>
                              {order.address}, {order.city} – {order.postalCode}
                            </span>
                          </div>
                          <div className="pt-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openClientByOrder(order)}
                              className="text-xs font-bold text-[#7B5CFA] hover:underline cursor-pointer"
                            >
                              View Client Details &amp; History →
                            </button>
                          </div>
                        </div>

                        {/* Ordered Items + Total */}
                        <div className="lg:col-span-7 space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {order.items.map((item, idx) => (
                              <div
                                key={`${item.product.id}-${idx}`}
                                className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F8F5FF] border border-[#EFEAFC]"
                              >
                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-white shrink-0">
                                  <SafeImage
                                    src={item.product.primaryImage}
                                    alt={item.product.title}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1 text-xs">
                                  <p className="font-bold text-[#1D0B3B] truncate">
                                    {item.product.title}
                                  </p>
                                  <p className="text-[11px] text-[#1D0B3B]/65">
                                    {item.selectedColor ? `${item.selectedColor} · ` : ''}
                                    Qty {item.quantity} ·{' '}
                                    {formatINR(item.product.price * item.quantity)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="pt-2 flex items-center justify-between text-xs border-t border-[#EFEAFC]">
                            <span className="text-[#1D0B3B]/65">
                              Payment: {order.paymentMethod.toUpperCase()}
                            </span>
                            <span className="text-sm font-bold text-[#1D0B3B] tabular-nums">
                              Total: {formatINR(order.total)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Client Detail Drawer / Modal */}
      {liveSelectedClient &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Client profile for ${liveSelectedClient.name}`}
            className="fixed inset-0 z-50 flex justify-end"
          >
            <div
              onClick={() => setSelectedClient(null)}
              aria-hidden="true"
              className="absolute inset-0 bg-[#1D0B3B]/55 backdrop-blur-sm"
            />

            <aside className="relative z-10 w-full max-w-lg h-full bg-white border-l border-[#DFD6FE] shadow-2xl flex flex-col animate-drawer-blur-right">
              <div className="px-6 py-5 border-b border-[#EFEAFC] flex items-center justify-between bg-[#F8F5FF]">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7B5CFA]">
                    Client Profile
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-[#1D0B3B]">
                    {liveSelectedClient.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedClient(null)}
                  aria-label="Close client profile"
                  className="w-9 h-9 rounded-full bg-white border border-[#E0D7FE] flex items-center justify-center text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="rounded-2xl bg-[#F8F5FF] border border-[#E0D7FE] p-4 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2 text-[#1D0B3B]">
                    <Phone className="w-4 h-4 text-[#7B5CFA] shrink-0" />
                    <span className="font-semibold tabular-nums">
                      {liveSelectedClient.phone}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#1D0B3B]">
                    <Mail className="w-4 h-4 text-[#7B5CFA] shrink-0" />
                    <span>{liveSelectedClient.email || 'No email provided'}</span>
                  </div>
                  <div className="flex items-start gap-2 text-[#1D0B3B]">
                    <MapPin className="w-4 h-4 text-[#7B5CFA] shrink-0 mt-0.5" />
                    <span>{liveSelectedClient.latestAddress}</span>
                  </div>
                  <div className="pt-2 border-t border-[#E0D7FE] flex items-center justify-between font-bold text-[#1D0B3B]">
                    <span>
                      {liveSelectedClient.totalOrders}{' '}
                      {liveSelectedClient.totalOrders === 1 ? 'Order' : 'Orders'}
                    </span>
                    <span className="tabular-nums">
                      Lifetime Spend: {formatINR(liveSelectedClient.totalSpent)}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1D0B3B] mb-3">
                    Order History
                  </h3>
                  <div className="space-y-3">
                    {liveSelectedClient.orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-xl border border-[#E0D7FE] p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-bold text-[#1D0B3B] tabular-nums">
                              {ord.id}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#1D0B3B]/60">
                              <Calendar className="w-3 h-3" />
                              {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFEAFC] text-[#3B1785] text-[11px] font-bold">
                            {toAdminStatusLabel(ord.status)}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs text-[#1D0B3B]/80">
                          {ord.items.map((it, idx) => (
                            <div
                              key={`${it.product.id}-${idx}`}
                              className="flex justify-between gap-2"
                            >
                              <span>
                                {it.product.title}
                                {it.selectedColor ? ` (${it.selectedColor})` : ''} ×{' '}
                                {it.quantity}
                              </span>
                              <span className="font-semibold tabular-nums">
                                {formatINR(it.product.price * it.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-[#EFEAFC] flex items-center justify-between text-xs font-bold text-[#1D0B3B]">
                          <span>{ord.paymentMethod.toUpperCase()}</span>
                          <span className="tabular-nums">{formatINR(ord.total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </div>
  );
}
