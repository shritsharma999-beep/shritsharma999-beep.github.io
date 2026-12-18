import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Edit3, Plus, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { StoreOffer } from '../../types/store';

export function OffersTab() {
  const { offers, categories, products, saveOffer, toggleOfferActive, deleteOffer } =
    useStore();
  const [editor, setEditor] = useState<StoreOffer | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const openNewOffer = () => {
    setError('');
    setEditor({
      id: `offer-${Date.now().toString(36)}`,
      title: '',
      badgeText: '15% OFF',
      description: '',
      discountPercent: 15,
      promoCode: 'CLAY15',
      targetType: 'all',
      targetId: '',
      active: true,
      createdAt: new Date().toISOString(),
    });
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    if (editor.title.trim().length < 2) {
      setError('Please enter an offer title.');
      return;
    }

    const cleaned: StoreOffer = {
      ...editor,
      title: editor.title.trim(),
      badgeText: editor.badgeText.trim() || `${editor.discountPercent}% OFF`,
      description: editor.description.trim(),
      promoCode: editor.promoCode?.trim().toUpperCase() || undefined,
      targetId:
        editor.targetType === 'all' ? undefined : editor.targetId || undefined,
    };

    try {
      await saveOffer(cleaned);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save offer.');
      return;
    }
    setEditor(null);
    setToast(`Offer "${cleaned.title}" saved and synced.`);
    window.setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="space-y-5 animate-fade-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1D0B3B]">
            Offers &amp; Promotional Deals
          </h2>
          <p className="text-xs text-[#1D0B3B]/65">
            Create discount banners, promo codes, and deals linked to categories or
            products. Active offers display live on the storefront.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewOffer}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Offer</span>
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-[#DCFCE7] border border-[#86EFAC] px-4 py-2.5 text-xs font-semibold text-[#166534] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      {error && !editor && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offers.map((offer) => {
          const targetLabel =
            offer.targetType === 'all'
              ? 'All Storefront Vessels'
              : offer.targetType === 'category'
                ? `Category: ${offer.targetId ?? ''}`
                : `Product: ${
                    products.find((p) => p.id === offer.targetId)?.title ??
                    offer.targetId ??
                    ''
                  }`;

          return (
            <article
              key={offer.id}
              data-testid={`admin-offer-${offer.id}`}
              className="rounded-2xl bg-white border border-[#DFD6FE] p-5 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1D0B3B] text-[#D4F542] text-[10px] font-bold">
                      {offer.badgeText}
                    </span>
                    {offer.promoCode && (
                      <span className="px-2 py-0.5 rounded-md bg-[#F6F3FF] border border-[#E0D7FE] font-mono text-[11px] font-bold text-[#3B1785]">
                        {offer.promoCode}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#1D0B3B]">
                    {offer.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void toggleOfferActive(offer.id).catch((toggleError: unknown) => {
                      setError(
                        toggleError instanceof Error
                          ? toggleError.message
                          : 'Could not update offer.'
                      );
                    });
                  }}
                  aria-pressed={offer.active}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer shrink-0 ${
                    offer.active
                      ? 'bg-[#DCFCE7] text-[#166534]'
                      : 'bg-[#F3F4F6] text-[#4B5563]'
                  }`}
                >
                  {offer.active ? 'Active' : 'Paused'}
                </button>
              </div>

              <p className="text-xs text-[#1D0B3B]/75 leading-relaxed">
                {offer.description || 'Promotional storefront discount deal.'}
              </p>

              <div className="mt-auto pt-3 border-t border-[#EFEAFC] flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#7B5CFA] font-semibold truncate">
                  <Tag className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{targetLabel}</span>
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setEditor(offer);
                    }}
                    aria-label={`Edit offer ${offer.title}`}
                    className="px-3 py-1.5 rounded-lg bg-[#F6F3FF] border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void deleteOffer(offer.id).catch((deleteError: unknown) => {
                        setError(
                          deleteError instanceof Error
                            ? deleteError.message
                            : 'Could not delete offer.'
                        );
                      });
                    }}
                    aria-label={`Delete offer ${offer.title}`}
                    className="p-1.5 rounded-lg border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {editor &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit Offer"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
          <div
            onClick={() => setEditor(null)}
            aria-hidden="true"
            className="absolute inset-0 bg-[#1D0B3B]/60 backdrop-blur-sm"
          />

          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white border border-[#DFD6FE] shadow-2xl p-6 sm:p-7 animate-fade-slide-up">
            <button
              type="button"
              onClick={() => setEditor(null)}
              aria-label="Close offer editor"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F6F3FF] border border-[#E0D7FE] flex items-center justify-center text-[#1D0B3B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-[#1D0B3B] mb-4">
              Offer Configuration
            </h3>

            <form onSubmit={(e) => void handleSaveOffer(e)} className="space-y-4">
              {error && (
                <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
                  {error}
                </p>
              )}

              <div>
                <label
                  htmlFor="offer-title"
                  className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                >
                  Offer Title
                </label>
                <input
                  id="offer-title"
                  type="text"
                  value={editor.title}
                  onChange={(e) => setEditor({ ...editor, title: e.target.value })}
                  placeholder="Monsoon Kiln Flash Sale"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="offer-badge"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Banner Badge
                  </label>
                  <input
                    id="offer-badge"
                    type="text"
                    value={editor.badgeText}
                    onChange={(e) => setEditor({ ...editor, badgeText: e.target.value })}
                    placeholder="15% OFF"
                    className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="offer-pct"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Discount (%)
                  </label>
                  <input
                    id="offer-pct"
                    type="number"
                    min={0}
                    max={90}
                    value={editor.discountPercent}
                    onChange={(e) =>
                      setEditor({
                        ...editor,
                        discountPercent: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="offer-code"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Promo Code
                  </label>
                  <input
                    id="offer-code"
                    type="text"
                    value={editor.promoCode ?? ''}
                    onChange={(e) => setEditor({ ...editor, promoCode: e.target.value })}
                    placeholder="CLAY15"
                    className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm uppercase font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="offer-target-type"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Applies To
                  </label>
                  <select
                    id="offer-target-type"
                    value={editor.targetType}
                    onChange={(e) => {
                      const nextType = e.target.value as StoreOffer['targetType'];
                      setEditor({
                        ...editor,
                        targetType: nextType,
                        targetId:
                          nextType === 'category'
                            ? categories[0]?.id ?? ''
                            : nextType === 'product'
                              ? products[0]?.id ?? ''
                              : '',
                      });
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                  >
                    <option value="all">Entire Storefront</option>
                    <option value="category">Specific Category</option>
                    <option value="product">Specific Product</option>
                  </select>
                </div>

                {editor.targetType === 'category' && (
                  <div>
                    <label
                      htmlFor="offer-target-cat"
                      className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                    >
                      Linked Category
                    </label>
                    <select
                      id="offer-target-cat"
                      value={editor.targetId ?? ''}
                      onChange={(e) => setEditor({ ...editor, targetId: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {editor.targetType === 'product' && (
                  <div>
                    <label
                      htmlFor="offer-target-prod"
                      className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                    >
                      Linked Product
                    </label>
                    <select
                      id="offer-target-prod"
                      value={editor.targetId ?? ''}
                      onChange={(e) => setEditor({ ...editor, targetId: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="offer-desc"
                  className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                >
                  Offer Copy
                </label>
                <textarea
                  id="offer-desc"
                  rows={2}
                  value={editor.description}
                  onChange={(e) => setEditor({ ...editor, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D0B3B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editor.active}
                  onChange={(e) => setEditor({ ...editor, active: e.target.checked })}
                  className="w-4 h-4 accent-[#3B1785]"
                />
                <span>Activate offer on live storefront immediately</span>
              </label>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="px-4 py-2 rounded-xl border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] cursor-pointer"
                >
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
