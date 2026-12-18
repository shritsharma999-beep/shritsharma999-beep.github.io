import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  ORDER_STAGES,
  calculateCartSummary,
  formatINR,
  getOrderStageIndex,
  validateCheckoutForm,
  type CartItem,
  type CheckoutFormInput,
  type TrackedOrder,
} from '../utils/storeLogic';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onOrderCreated: (
    customer: CheckoutFormInput,
    items: CartItem[]
  ) => Promise<TrackedOrder>;
  onOpenOrderTracker: () => void;
}

const INITIAL_FORM: CheckoutFormInput = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
  paymentMethod: 'upi',
};

export function CheckoutModal({
  open,
  items,
  onClose,
  onOrderCreated,
  onOpenOrderTracker,
}: CheckoutModalProps) {
  const { customerProfile, saveCustomerProfile } = useStore();
  const [form, setForm] = useState<CheckoutFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormInput, string>>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<TrackedOrder | null>(null);
  const [submissionError, setSubmissionError] = useState('');
  const [profileSaveError, setProfileSaveError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm((current) => ({
      ...current,
      fullName: customerProfile?.fullName || current.fullName,
      phone: customerProfile?.phone || current.phone,
      email: customerProfile?.email || current.email || '',
      address: customerProfile?.address || current.address,
      city: customerProfile?.city || current.city,
      postalCode: customerProfile?.postalCode || current.postalCode,
    }));
  }, [open, customerProfile]);

  if (!open) return null;

  const summary = calculateCartSummary(items);

  const updateCustomerDetail = (
    field: keyof Omit<CheckoutFormInput, 'paymentMethod'>,
    value: string
  ) => {
    const updatedForm = { ...form, [field]: value };
    setForm(updatedForm);
    try {
      saveCustomerProfile({
        fullName: updatedForm.fullName,
        phone: updatedForm.phone,
        email: updatedForm.email ?? '',
        address: updatedForm.address,
        city: updatedForm.city,
        postalCode: updatedForm.postalCode,
      });
      setProfileSaveError('');
    } catch (error) {
      setProfileSaveError(
        error instanceof Error
          ? error.message
          : 'Could not save your details on this device.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateCheckoutForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmissionError('');
    setProfileSaveError('');
    setIsSubmitting(true);
    try {
      const newOrder = await onOrderCreated(form, items);
      setConfirmedOrder(newOrder);
      try {
        saveCustomerProfile({
          fullName: form.fullName,
          phone: form.phone.replace(/\D/g, ''),
          email: form.email ?? '',
          address: form.address,
          city: form.city,
          postalCode: form.postalCode,
        });
      } catch (error) {
        setProfileSaveError(
          error instanceof Error
            ? `Your order was received, but your details could not be saved: ${error.message}`
            : 'Your order was received, but your details could not be saved on this device.'
        );
      }
    } catch (error) {
      setSubmissionError(
        error instanceof Error ? error.message : 'Could not submit your order.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setConfirmedOrder(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmissionError('');
    setProfileSaveError('');
    onClose();
  };

  const handleTrackOrder = () => {
    setConfirmedOrder(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmissionError('');
    setProfileSaveError('');
    onClose();
    onOpenOrderTracker();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={handleCloseModal}
        aria-hidden="true"
        className="absolute inset-0 bg-[#1D0B3B]/55 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E0D7FE] shadow-2xl p-6 sm:p-8 animate-fade-slide-up">
        <button
          type="button"
          onClick={handleCloseModal}
          aria-label="Close checkout"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#F6F3FF] text-[#1D0B3B] border border-[#E0D7FE] flex items-center justify-center hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {confirmedOrder ? (
          <div className="py-4 text-center">
            <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="text-xs tracking-[0.16em] uppercase font-bold text-[#166534]">
              Order Request Received
            </p>
            <h2
              id="checkout-modal-title"
              className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#1D0B3B]"
            >
              Order {confirmedOrder.id} Received
            </h2>
            <p className="mt-2 text-sm text-[#1D0B3B]/75">
              Total <strong className="tabular-nums">{formatINR(confirmedOrder.total)}</strong>{' '}
              · Preferred payment:{' '}
              {confirmedOrder.paymentMethod === 'cod'
                ? 'Cash on Delivery'
                : confirmedOrder.paymentMethod.toUpperCase()}
              . No payment has been processed.
            </p>
            <p className="mt-2 text-xs text-[#1D0B3B]/65">
              You can view this order’s status from Your Orders on this device.
            </p>
            {profileSaveError && (
              <p role="status" className="mt-3 rounded-lg bg-amber-50 px-3.5 py-3 text-left text-sm text-amber-900">
                {profileSaveError}
              </p>
            )}

            {/* Order status preview */}
            <div className="mt-6 rounded-2xl bg-[#F6F3FF] border border-[#E0D7FE] p-5 text-left">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#1D0B3B]">
                  <PackageCheck className="w-4 h-4 text-[#7B5CFA]" />
                  <span>Order Status</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold">
                  Awaiting confirmation
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ORDER_STAGES.map((stage, idx) => {
                  const stageIdx = getOrderStageIndex(confirmedOrder.status);
                  const active = idx <= stageIdx;
                  return (
                    <div key={stage.key} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          active ? 'bg-[#7B5CFA]' : 'bg-[#E0D7FE]'
                        }`}
                      />
                      <p
                        className={`text-[11px] font-semibold ${
                          active ? 'text-[#1D0B3B]' : 'text-[#1D0B3B]/45'
                        }`}
                      >
                        {stage.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-[#E0D7FE] text-xs text-[#1D0B3B]/75 space-y-1">
                <p>
                  <strong className="text-[#1D0B3B]">Delivering to:</strong>{' '}
                  {confirmedOrder.address}, {confirmedOrder.city} –{' '}
                  {confirmedOrder.postalCode}
                </p>
                <p>
                  <strong className="text-[#1D0B3B]">Estimated Delivery:</strong>{' '}
                  {confirmedOrder.estimatedDelivery} after confirmation · 100% Breakage
                  Replacement Covered
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleTrackOrder}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#1D0B3B] text-white text-sm font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                <span>View Order Status</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleCloseModal}
                className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-[#C6B8FF] text-[#1D0B3B] text-sm font-semibold hover:bg-[#F6F3FF] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2
              id="checkout-modal-title"
              className="font-serif text-3xl font-bold text-[#1D0B3B]"
            >
              Checkout &amp; Order Request
            </h2>
            <p className="mt-1 text-xs text-[#1D0B3B]/65">
              Submit your details and preferred payment method. Online payment is not
              processed on this page.
            </p>

            {/* Compact Order Summary */}
            <div className="mt-5 rounded-xl bg-[#F6F3FF] border border-[#E0D7FE] p-4 space-y-2 text-xs">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedColor ?? 'default'}`}
                  className="flex items-center justify-between text-[#1D0B3B]"
                >
                  <span>
                    {item.product.title}
                    {item.selectedColor ? ` (${item.selectedColor})` : ''} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#E0D7FE] flex justify-between text-xs text-[#1D0B3B]/75">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#1D0B3B]/75">
                <span>Delivery fee</span>
                <span className="font-semibold">Free</span>
              </div>
              <div className="pt-2 border-t border-[#E0D7FE] flex justify-between font-bold text-sm text-[#1D0B3B]">
                <span>Total payable</span>
                <span className="tabular-nums">{formatINR(summary.total)}</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateCustomerDetail('fullName', e.target.value)}
                    placeholder="Ananya Deshmukh"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3FF]/60 border border-[#C6B8FF] text-sm focus:outline-none focus:border-[#3B1785]"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1.5"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateCustomerDetail('phone', e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3FF]/60 border border-[#C6B8FF] text-sm focus:outline-none focus:border-[#3B1785]"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-semibold text-[#1D0B3B] mb-1.5"
                >
                  Email Address <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={form.email ?? ''}
                  onChange={(e) => updateCustomerDetail('email', e.target.value)}
                  placeholder="ananya@example.in"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3FF]/60 border border-[#C6B8FF] text-sm focus:outline-none focus:border-[#3B1785]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#B91C1C]">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[#1D0B3B] mb-1.5"
                >
                  Street Address &amp; Landmark
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => updateCustomerDetail('address', e.target.value)}
                  placeholder="42, 12th Main Road, Indiranagar"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3FF]/60 border border-[#C6B8FF] text-sm focus:outline-none focus:border-[#3B1785]"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#B91C1C]">{errors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1.5"
                  >
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => updateCustomerDetail('city', e.target.value)}
                    placeholder="Bengaluru"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3FF]/60 border border-[#C6B8FF] text-sm focus:outline-none focus:border-[#3B1785]"
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-pin"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1.5"
                  >
                    PIN Code
                  </label>
                  <input
                    id="checkout-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.postalCode}
                    onChange={(e) => updateCustomerDetail('postalCode', e.target.value)}
                    placeholder="560038"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F6F3FF]/60 border border-[#C6B8FF] text-sm tabular-nums focus:outline-none focus:border-[#3B1785]"
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors.postalCode}</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1D0B3B] mb-2">
                  Preferred Payment Method
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'cod', label: 'Cash on Delivery', icon: Wallet },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            paymentMethod: opt.id as CheckoutFormInput['paymentMethod'],
                          })
                        }
                        className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          form.paymentMethod === opt.id
                            ? 'bg-[#3B1785] text-white border-[#3B1785]'
                            : 'bg-[#F6F3FF] text-[#1D0B3B] border-[#C6B8FF] hover:border-[#3B1785]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {profileSaveError && (
                <p role="status" className="text-sm font-medium text-[#B91C1C]">
                  {profileSaveError}
                </p>
              )}
              <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#166534]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>100% Breakage Replacement Guarantee</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#1D0B3B] text-white text-sm font-semibold hover:bg-[#3B1785] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Submitting…' : `Submit Order Request · ${formatINR(summary.total)}`}</span>
                </button>
              </div>
              {submissionError && (
                <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                  {submissionError}
                </p>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
}
