import { useEffect, useState } from 'react';
import { Check, LayoutTemplate, Plus, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { uploadStoreImage } from '../../lib/supabase';
import {
  HERO_GRADIENT_PRESETS,
  type HeroSlideConfig,
  type HomepageSettings,
} from '../../types/store';
import { SafeImage } from '../SafeImage';

export function HomepageEditorTab() {
  const { homepageSettings, products, categories, updateHomepageSettings } =
    useStore();
  const [draft, setDraft] = useState<HomepageSettings>(homepageSettings);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    setDraft(homepageSettings);
  }, [homepageSettings]);

  const handleSaveHomepage = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');
    try {
      await updateHomepageSettings(draft);
      setSavedMsg('Homepage layout, banners, and headings updated live.');
      window.setTimeout(() => setSavedMsg(''), 2800);
    } catch (saveError) {
      setUploadError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save homepage settings.'
      );
    }
  };

  const handleSlideUpdate = (
    slideIdx: number,
    patch: Partial<HeroSlideConfig>
  ) => {
    setDraft((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s, idx) =>
        idx === slideIdx ? { ...s, ...patch } : s
      ),
    }));
  };

  const handleSlideImageUpload = async (
    slideIdx: number,
    imgIdx: number,
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadingKey(`slide-${slideIdx}-${imgIdx}`);
    setUploadError('');
    try {
      const { url } = await uploadStoreImage(file, 'homepage');
      setDraft((prev) => ({
        ...prev,
        heroSlides: prev.heroSlides.map((s, idx) => {
          if (idx !== slideIdx) return s;
          const nextImages = s.images.map((im, i) =>
            i === imgIdx ? { ...im, src: url } : im
          );
          return { ...s, images: nextImages };
        }),
      }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleAddSlide = () => {
    const firstProd = products[0];
    const preset = HERO_GRADIENT_PRESETS[0];
    const newSlide: HeroSlideConfig = {
      id: `slide-${Date.now().toString(36)}`,
      headlineLine1: 'New Studio Batch.',
      headlineLine2: 'Hand-Thrown Clay.',
      subline: 'Fresh kiln-fired vessels crafted in small batches.',
      stamp: 'Featured',
      ctaLabel: 'Shop Collection',
      ctaTextColor: preset.ctaTextColor,
      route: { page: 'shop', category: categories[0]?.id ?? 'All' },
      productId: firstProd?.id ?? '',
      gradient: preset.gradient,
      images: [
        {
          src: firstProd?.primaryImage ?? '/src/assets/images/product_clay_jar_1797445436255.jpg',
          alt: firstProd?.title ?? 'Studio Vessel',
          productId: firstProd?.id ?? '',
        },
      ],
    };
    setDraft((prev) => ({
      ...prev,
      heroSlides: [...prev.heroSlides, newSlide],
    }));
  };

  const handleRemoveSlide = (slideIdx: number) => {
    if (draft.heroSlides.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, i) => i !== slideIdx),
    }));
  };

  const toggleFeaturedProduct = (productId: string) => {
    setDraft((prev) => {
      const exists = prev.featuredProductIds.includes(productId);
      return {
        ...prev,
        featuredProductIds: exists
          ? prev.featuredProductIds.filter((id) => id !== productId)
          : [...prev.featuredProductIds, productId],
      };
    });
  };

  return (
    <form onSubmit={(e) => void handleSaveHomepage(e)} className="space-y-6 animate-fade-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1D0B3B]">
            Homepage Live Editor
          </h2>
          <p className="text-xs text-[#1D0B3B]/65">
            Update hero slides, upload banner visuals from your device, edit section
            headings, and pick featured products.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <LayoutTemplate className="w-4 h-4" />
          <span>Publish Homepage Changes</span>
        </button>
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-[#DCFCE7] border border-[#86EFAC] px-4 py-2.5 text-xs font-semibold text-[#166534] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {uploadError && (
        <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
          {uploadError}
        </p>
      )}

      {/* Section Headings & Promo Visuals */}
      <div className="rounded-2xl bg-white border border-[#DFD6FE] p-5 space-y-4">
        <h3 className="font-serif text-lg font-bold text-[#1D0B3B]">
          Homepage Headings &amp; Promotional Banner Copy
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="home-explore-lead"
              className="block text-xs font-semibold text-[#1D0B3B] mb-1"
            >
              Explore Section Heading (Lead)
            </label>
            <input
              id="home-explore-lead"
              type="text"
              value={draft.exploreHeadingLead}
              onChange={(e) =>
                setDraft({ ...draft, exploreHeadingLead: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="home-explore-accent"
              className="block text-xs font-semibold text-[#1D0B3B] mb-1"
            >
              Explore Section Heading (Accent)
            </label>
            <input
              id="home-explore-accent"
              type="text"
              value={draft.exploreHeadingAccent}
              onChange={(e) =>
                setDraft({ ...draft, exploreHeadingAccent: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="home-promo-sub"
              className="block text-xs font-semibold text-[#1D0B3B] mb-1"
            >
              Promo Section Eyebrow / Offer Label
            </label>
            <input
              id="home-promo-sub"
              type="text"
              value={draft.promoBannerSubtitle}
              onChange={(e) =>
                setDraft({ ...draft, promoBannerSubtitle: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="home-promo-title"
              className="block text-xs font-semibold text-[#1D0B3B] mb-1"
            >
              Promo Section Main Headline
            </label>
            <input
              id="home-promo-title"
              type="text"
              value={draft.promoBannerTitle}
              onChange={(e) =>
                setDraft({ ...draft, promoBannerTitle: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
            />
          </div>
        </div>
      </div>

      {/* Hero Carousel Slides Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-[#1D0B3B]">
            Hero Banner Slides ({draft.heroSlides.length})
          </h3>
          <button
            type="button"
            onClick={handleAddSlide}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F6F3FF] border border-[#C6B8FF] text-xs font-semibold text-[#3B1785] hover:bg-[#3B1785] hover:text-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Hero Slide</span>
          </button>
        </div>

        {draft.heroSlides.map((slide, sIdx) => (
          <div
            key={slide.id}
            className="rounded-2xl bg-white border border-[#DFD6FE] p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFEAFC]">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#7B5CFA]">
                Slide {sIdx + 1} · {slide.stamp}
              </span>
              {draft.heroSlides.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSlide(sIdx)}
                  aria-label={`Delete slide ${sIdx + 1}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Slide</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1D0B3B] mb-1">
                  Headline Line 1
                </label>
                <input
                  type="text"
                  value={slide.headlineLine1}
                  onChange={(e) =>
                    handleSlideUpdate(sIdx, { headlineLine1: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D0B3B] mb-1">
                  Headline Line 2
                </label>
                <input
                  type="text"
                  value={slide.headlineLine2}
                  onChange={(e) =>
                    handleSlideUpdate(sIdx, { headlineLine2: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D0B3B] mb-1">
                  Badge Stamp
                </label>
                <input
                  type="text"
                  value={slide.stamp}
                  onChange={(e) => handleSlideUpdate(sIdx, { stamp: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1D0B3B] mb-1">
                  Subheadline / Offer Text
                </label>
                <input
                  type="text"
                  value={slide.subline}
                  onChange={(e) => handleSlideUpdate(sIdx, { subline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D0B3B] mb-1">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={slide.ctaLabel}
                  onChange={(e) => handleSlideUpdate(sIdx, { ctaLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D0B3B] mb-1">
                  Spotlight Product
                </label>
                <select
                  value={slide.productId}
                  onChange={(e) => handleSlideUpdate(sIdx, { productId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-xs"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D0B3B] mb-1">
                  Banner Color Theme
                </label>
                <select
                  value={slide.gradient}
                  onChange={(e) => {
                    const preset =
                      HERO_GRADIENT_PRESETS.find((g) => g.gradient === e.target.value) ??
                      HERO_GRADIENT_PRESETS[0];
                    handleSlideUpdate(sIdx, {
                      gradient: preset.gradient,
                      ctaTextColor: preset.ctaTextColor,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-xs"
                >
                  {HERO_GRADIENT_PRESETS.map((preset) => (
                    <option key={preset.label} value={preset.gradient}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Slide Banner Images (Device Upload) */}
            <div>
              <p className="text-xs font-semibold text-[#1D0B3B] mb-2">
                Slide Visuals (Upload from Device Gallery)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {slide.images.map((img, iIdx) => (
                  <div
                    key={iIdx}
                    className="rounded-xl bg-[#F8F5FF] border border-[#E0D7FE] p-2.5 space-y-2"
                  >
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-white">
                      <SafeImage
                        src={img.src}
                        alt={img.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white border border-[#C6B8FF] text-[11px] font-semibold text-[#1D0B3B] hover:border-[#3B1785] cursor-pointer">
                      <Upload className="w-3 h-3 text-[#7B5CFA]" />
                      <span>
                        {uploadingKey === `slide-${sIdx}-${iIdx}`
                          ? 'Uploading...'
                          : `Replace Visual ${iIdx + 1}`}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) =>
                          void handleSlideImageUpload(sIdx, iIdx, e.target.files?.[0])
                        }
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Featured Product Selection */}
      <div className="rounded-2xl bg-white border border-[#DFD6FE] p-5 space-y-3">
        <h3 className="font-serif text-lg font-bold text-[#1D0B3B]">
          Featured Homepage Products
        </h3>
        <p className="text-xs text-[#1D0B3B]/65">
          Select vessels highlighted across curated storefront promotions.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {products.map((p) => {
            const selected = draft.featuredProductIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleFeaturedProduct(p.id)}
                aria-pressed={selected}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#F6F3FF] border-[#3B1785]'
                    : 'bg-white border-[#E0D7FE] hover:border-[#9277FF]'
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F8F5FF] shrink-0">
                  <SafeImage
                    src={p.primaryImage}
                    alt={p.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#1D0B3B] truncate">{p.title}</p>
                  <p className="text-[10px] text-[#7B5CFA]">{p.category}</p>
                </div>
                {selected && <Check className="w-4 h-4 text-[#3B1785] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </form>
  );
}
