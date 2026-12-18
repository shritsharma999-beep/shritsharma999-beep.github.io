import { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import type { PageRoute } from '../utils/router';
import {
  ORDER_STAGES,
  formatINR,
  getOrderStageIndex,
  type TrackedOrder,
} from '../utils/storeLogic';
import { SafeImage } from './SafeImage';

interface OrderTrackingPageProps {
  orders: TrackedOrder[];
  isRefreshing: boolean;
  refreshError: string | null;
  onNavigate: (route: PageRoute) => void;
  onRefreshOrders: () => Promise<void>;
}

export function OrderTrackingPage({
  orders,
  isRefreshing,
  refreshError,
  onNavigate,
  onRefreshOrders,
}: OrderTrackingPageProps) {
  useEffect(() => {
    const refresh = () => {
      void onRefreshOrders().catch((error: unknown) => {
        console.error('Could not refresh customer order statuses:', error);
      });
    };
    refresh();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [onRefreshOrders]);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 animate-fade-slide-up">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-[#1D0B3B]/65 mb-8"
      >
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className="hover:text-[#7B5CFA] transition-colors cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1D0B3B]">Your Orders</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1D0B3B]">
            Your <span className="text-[#9277FF]">Order Status</span>
          </h1>
          <p className="mt-2 text-sm text-[#1D0B3B]/65">
            Status updates refresh automatically while you are on this page.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              void onRefreshOrders().catch((error: unknown) => {
                console.error('Could not refresh customer order statuses:', error);
              });
            }}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#C6B8FF] bg-[#F6F3FF] text-xs font-semibold text-[#1D0B3B] hover:border-[#3B1785] transition-colors disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Refreshing…' : 'Refresh status'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All' })}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#C6B8FF] bg-[#F6F3FF] text-xs font-semibold text-[#1D0B3B] hover:border-[#3B1785] transition-colors self-start sm:self-auto cursor-pointer"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {refreshError && (
        <p role="alert" className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {refreshError}
        </p>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-white text-[#7B5CFA] border border-[#E0D7FE] flex items-center justify-center mx-auto mb-4 shadow-sm">
            <PackageCheck className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1D0B3B]">
            No orders on this device yet
          </h2>
          <p className="mt-2 text-sm text-[#1D0B3B]/70 max-w-md mx-auto leading-relaxed">
            Orders placed in this browser will appear here. Your order history is saved
            only on this device, so it will not sync to other browsers.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'All' })}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
            >
              <span>Shop All Vessels</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'bestsellers' })}
              className="px-6 py-3 rounded-full border border-[#C6B8FF] bg-white text-[#1D0B3B] text-xs font-semibold hover:border-[#3B1785] transition-colors cursor-pointer"
            >
              Explore Bestsellers
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const currentStageIndex = getOrderStageIndex(order.status);
            const currentMeta = ORDER_STAGES[currentStageIndex];

            return (
              <div
                key={order.id}
                data-testid={`tracked-order-${order.id}`}
                className="rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] overflow-hidden"
              >
                <div className="p-6 border-b border-[#E0D7FE] flex flex-wrap items-center justify-between gap-4 bg-[#EFEAFC]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-base text-[#1D0B3B] tabular-nums">
                        {order.id}
                      </span>
                      <span aria-hidden="true" className="text-[#1D0B3B]/35">
                        ·
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#1D0B3B]/65">
                      {order.status === 'pending' ? 'ETA after confirmation' : 'Est. Arrival'}:{' '}
                      {order.estimatedDelivery} · Preferred method:{' '}
                      {order.paymentMethod.toUpperCase()}
                    </p>
                  </div>

                  <span
                    data-testid={`order-status-label-${order.id}`}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${
                      order.status === 'pending'
                        ? 'bg-[#FEF3C7] text-[#92400E]'
                        : 'bg-[#DCFCE7] text-[#166534]'
                    }`}
                  >
                    <PackageCheck className="w-3.5 h-3.5" />
                    <span>
                      {order.status === 'pending'
                        ? 'Awaiting confirmation'
                        : currentMeta.label}
                    </span>
                  </span>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left: 4-Stage Milestone Stepper */}
                  <div className="lg:col-span-6 space-y-3">
                    {ORDER_STAGES.map((stage, idx) => {
                      const completed = idx <= currentStageIndex;
                      const isCurrent = idx === currentStageIndex;
                      return (
                        <div key={stage.key} className="flex items-start gap-3">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                                completed
                                  ? isCurrent
                                    ? 'bg-[#7B5CFA] text-white'
                                    : 'bg-[#166534] text-white'
                                  : 'bg-[#E0D7FE] text-[#1D0B3B]/45'
                              }`}
                            >
                              {completed ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                idx + 1
                              )}
                            </div>
                            {idx < ORDER_STAGES.length - 1 && (
                              <div
                                className={`w-0.5 h-5 mt-1 ${
                                  idx < currentStageIndex
                                    ? 'bg-[#166534]'
                                    : 'bg-[#E0D7FE]'
                                }`}
                              />
                            )}
                          </div>

                          <div className="pt-0.5">
                            <p
                              className={`text-xs font-semibold ${
                                completed ? 'text-[#1D0B3B]' : 'text-[#1D0B3B]/45'
                              }`}
                            >
                              {stage.label}
                            </p>
                            <p className="text-[11px] text-[#1D0B3B]/65 mt-0.5">
                              {stage.detail}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right: Items, Address & Courier Preview */}
                  <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <button
                          key={`${item.product.id}-${item.selectedColor ?? 'default'}`}
                          type="button"
                          onClick={() =>
                            onNavigate({ page: 'product', productId: item.product.id })
                          }
                          className="w-full flex items-center justify-between gap-3 text-xs text-left p-2 rounded-xl bg-white border border-[#E0D7FE] hover:border-[#9277FF] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F6F3FF] shrink-0">
                              <SafeImage
                                src={item.product.primaryImage}
                                alt={item.product.title}
                                className={`w-full h-full object-cover ${
                                  item.product.primaryCropClass ?? 'object-center'
                                }`}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#1D0B3B] truncate">
                                {item.product.title}
                              </p>
                              <p className="text-[#1D0B3B]/60 tabular-nums">
                                {item.selectedColor ? `${item.selectedColor} · ` : ''}
                                Qty: {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="font-bold text-[#1D0B3B] tabular-nums shrink-0">
                            {formatINR(item.product.price * item.quantity)}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#E0D7FE] flex items-start justify-between gap-4 text-xs text-[#1D0B3B]/75">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#7B5CFA] shrink-0 mt-0.5" />
                        <span>
                          {order.customerName} · {order.address}, {order.city} –{' '}
                          {order.postalCode}
                        </span>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <p>Subtotal {formatINR(order.subtotal)}</p>
                        <p>Delivery fee Free</p>
                        <p className="mt-1 font-bold text-[#1D0B3B]">
                          Order total {formatINR(order.total)}
                        </p>
                      </div>
                    </div>

                    {order.status === 'delivered' && (
                      <div className="flex items-center justify-center gap-2 py-2 text-xs font-bold text-[#166534]">
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Delivered Safely · Covered by Craft Care</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
