import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Crop,
  Edit3,
  Palette,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Product, ProductFinish } from '../../data/catalog';
import { uploadStoreImage } from '../../lib/supabase';
import {
  calculateDiscountPercent,
  calculateDiscountedPrice,
  calculateProductStock,
  formatINR,
} from '../../utils/storeLogic';
import { SafeImage } from '../SafeImage';
import { ImageCropModal } from './ImageCropModal';

interface ProductEditorState {
  isNew: boolean;
  id: string;
  title: string;
  category: string;
  description: string;
  originalPrice: number;
  discountPercent: number;
  price: number;
  stock: number;
  inStock: boolean;
  material: string;
  capacity: string;
  dimensions: string;
  highlight: '' | 'Bestseller' | 'Small Batch' | 'Limited Run' | 'New Arrival';
  careNote: string;
  foodSafe: boolean;
  microwaveSafe: boolean;
  dishwasherSafe: boolean;
  primaryImage: string;
  secondaryImage: string;
  finishes: Array<{ name: string; hex: string; stock: number }>;
}

const DEFAULT_FALLBACK_IMG = '/src/assets/images/product_clay_jar_1797445436255.jpg';

function toEditorState(product: Product): ProductEditorState {
  const mrp = product.originalPrice ?? product.price;
  const pct = calculateDiscountPercent(mrp, product.price);
  return {
    isNew: false,
    id: product.id,
    title: product.title,
    category: product.category,
    description: product.description,
    originalPrice: mrp,
    discountPercent: pct,
    price: product.price,
    stock: calculateProductStock(product),
    inStock: product.inStock ?? true,
    material: product.material,
    capacity: product.capacity,
    dimensions: product.dimensions,
    highlight: product.highlight ?? '',
    careNote: product.careNote,
    foodSafe: product.foodSafe,
    microwaveSafe: product.microwaveSafe,
    dishwasherSafe: product.dishwasherSafe,
    primaryImage: product.primaryImage,
    secondaryImage: product.secondaryImage || product.primaryImage,
    finishes: (product.finishes ?? []).map((f) => ({
      name: f.name,
      hex: f.hex,
      stock: typeof f.stock === 'number' ? f.stock : 10,
    })),
  };
}

export function InventoryTab() {
  const { categories, products, saveProduct, deleteProduct } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editor, setEditor] = useState<ProductEditorState | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<'primary' | 'secondary' | null>(null);
  const [cropSession, setCropSession] = useState<{
    target: 'primary' | 'secondary';
    src: string;
    fileName: string;
    originalFile?: File;
    isObjectUrl: boolean;
  } | null>(null);
  const [uploadNotice, setUploadNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [savedToast, setSavedToast] = useState('');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  const openNewProduct = () => {
    const defaultCat =
      selectedCategory !== 'All'
        ? selectedCategory
        : categories[0]?.id ?? 'Clay Jars';
    setFormError('');
    setUploadNotice('');
    setEditor({
      isNew: true,
      id: `vessel-${Date.now().toString(36)}`,
      title: '',
      category: defaultCat,
      description: '',
      originalPrice: 1499,
      discountPercent: 15,
      price: calculateDiscountedPrice(1499, 15),
      stock: 20,
      inStock: true,
      material: 'Natural Terracotta & Stoneware',
      capacity: '750 ml',
      dimensions: '14 cm H × 12 cm Ø',
      highlight: 'New Arrival',
      careNote: 'Hand wash gently with warm water and mild soap.',
      foodSafe: true,
      microwaveSafe: false,
      dishwasherSafe: false,
      primaryImage: DEFAULT_FALLBACK_IMG,
      secondaryImage: DEFAULT_FALLBACK_IMG,
      finishes: [
        { name: 'Raw Terracotta', hex: '#B85D3B', stock: 12 },
        { name: 'Kiln Ochre', hex: '#C77E53', stock: 8 },
      ],
    });
  };

  const openEditProduct = (product: Product) => {
    setFormError('');
    setUploadNotice('');
    setEditor(toEditorState(product));
  };

  const closeCropSession = () => {
    setCropSession((prev) => {
      if (prev?.isObjectUrl) URL.revokeObjectURL(prev.src);
      return null;
    });
  };

  const handleImageUpload = async (
    file: File | undefined,
    target: 'primary' | 'secondary',
    skipCrop = false
  ) => {
    if (!file || !editor) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please choose a valid image file (PNG, JPG, or WEBP).');
      return;
    }

    if (!skipCrop) {
      const objectUrl = URL.createObjectURL(file);
      setFormError('');
      setCropSession({
        target,
        src: objectUrl,
        fileName: file.name,
        originalFile: file,
        isObjectUrl: true,
      });
      return;
    }

    setUploadingTarget(target);
    setFormError('');
    try {
      const { url, storage } = await uploadStoreImage(file, 'products');
      setEditor((prev) => {
        if (!prev) return prev;
        return target === 'primary'
          ? {
              ...prev,
              primaryImage: url,
              secondaryImage:
                prev.secondaryImage === DEFAULT_FALLBACK_IMG ? url : prev.secondaryImage,
            }
          : { ...prev, secondaryImage: url };
      });
      setUploadNotice(
        storage === 'supabase'
          ? 'Uploaded cropped image to Supabase Storage bucket.'
          : 'Image preview ready (will upload to Supabase Storage once connected).'
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploadingTarget(null);
    }
  };

  const openCropExisting = (target: 'primary' | 'secondary') => {
    if (!editor) return;
    const src = target === 'primary' ? editor.primaryImage : editor.secondaryImage;
    if (!src) return;
    setFormError('');
    setCropSession({
      target,
      src,
      fileName: `${editor.id || 'product'}-${target}.jpg`,
      isObjectUrl: false,
    });
  };

  const handleMrpChange = (newMrp: number) => {
    if (!editor) return;
    const safeMrp = Math.max(0, newMrp);
    const updatedPrice = calculateDiscountedPrice(safeMrp, editor.discountPercent);
    setEditor({
      ...editor,
      originalPrice: safeMrp,
      price: updatedPrice,
    });
  };

  const handleDiscountPctChange = (newPct: number) => {
    if (!editor) return;
    const safePct = Math.min(99, Math.max(0, newPct));
    const baseMrp = editor.originalPrice > 0 ? editor.originalPrice : editor.price;
    const updatedPrice = calculateDiscountedPrice(baseMrp, safePct);
    setEditor({
      ...editor,
      originalPrice: baseMrp,
      discountPercent: safePct,
      price: updatedPrice,
    });
  };

  const handleManualPriceOverride = (newPrice: number) => {
    if (!editor) return;
    const safePrice = Math.max(0, newPrice);
    const effectivePct = calculateDiscountPercent(editor.originalPrice, safePrice);
    setEditor({
      ...editor,
      price: safePrice,
      discountPercent: effectivePct,
    });
  };

  const handleAddColorVariant = () => {
    if (!editor) return;
    setEditor({
      ...editor,
      finishes: [
        ...editor.finishes,
        { name: 'New Clay Glaze', hex: '#7B5CFA', stock: 10 },
      ],
    });
  };

  const handleUpdateColorVariant = (
    idx: number,
    patch: Partial<{ name: string; hex: string; stock: number }>
  ) => {
    if (!editor) return;
    const nextFinishes = editor.finishes.map((f, i) =>
      i === idx ? { ...f, ...patch } : f
    );
    const summed = nextFinishes.reduce((s, f) => s + Math.max(0, f.stock), 0);
    setEditor({
      ...editor,
      finishes: nextFinishes,
      stock: nextFinishes.length > 0 ? summed : editor.stock,
    });
  };

  const handleRemoveColorVariant = (idx: number) => {
    if (!editor) return;
    const nextFinishes = editor.finishes.filter((_, i) => i !== idx);
    const summed = nextFinishes.reduce((s, f) => s + Math.max(0, f.stock), 0);
    setEditor({
      ...editor,
      finishes: nextFinishes,
      stock: nextFinishes.length > 0 ? summed : editor.stock,
    });
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    if (editor.title.trim().length < 2) {
      setFormError('Please enter a product name.');
      return;
    }
    if (editor.price <= 0) {
      setFormError('Selling price must be greater than ₹0.');
      return;
    }

    const cleanedFinishes: ProductFinish[] = editor.finishes
      .filter((f) => f.name.trim().length > 0)
      .map((f) => ({
        name: f.name.trim(),
        hex: /^#[0-9a-fA-F]{6}$/.test(f.hex.trim()) ? f.hex.trim() : '#B85D3B',
        stock: Math.max(0, Number(f.stock) || 0),
      }));

    const totalStock =
      cleanedFinishes.length > 0
        ? cleanedFinishes.reduce((sum, f) => sum + (f.stock ?? 0), 0)
        : Math.max(0, editor.stock);

    const existing = products.find((p) => p.id === editor.id);

    const nextProduct: Product = {
      id: editor.id,
      title: editor.title.trim(),
      category: editor.category,
      description: editor.description.trim() || 'Handcrafted ceramic & clay vessel.',
      originalPrice:
        editor.originalPrice > editor.price ? editor.originalPrice : undefined,
      price: Math.round(editor.price),
      stock: totalStock,
      inStock: editor.inStock && totalStock > 0,
      rating: existing?.rating ?? 4.9,
      reviewCount: existing?.reviewCount ?? 1,
      finishes: cleanedFinishes,
      dimensions: editor.dimensions.trim() || 'Standard Size',
      capacity: editor.capacity.trim() || '500 ml',
      material: editor.material.trim() || 'Natural Clay',
      highlight: editor.highlight || undefined,
      careNote: editor.careNote.trim() || 'Hand wash gently.',
      foodSafe: editor.foodSafe,
      microwaveSafe: editor.microwaveSafe,
      dishwasherSafe: editor.dishwasherSafe,
      primaryImage: editor.primaryImage || DEFAULT_FALLBACK_IMG,
      secondaryImage: editor.secondaryImage || editor.primaryImage || DEFAULT_FALLBACK_IMG,
      primaryCropClass: existing?.primaryCropClass ?? 'object-center',
      secondaryCropClass: existing?.secondaryCropClass ?? 'object-center',
    };

    try {
      await saveProduct(nextProduct);
    } catch (saveError) {
      setFormError(
        saveError instanceof Error ? saveError.message : 'Could not save product.'
      );
      return;
    }
    setEditor(null);
    setSavedToast(`Saved "${nextProduct.title}" and synced to storefront.`);
    window.setTimeout(() => setSavedToast(''), 2600);
  };

  return (
    <div className="space-y-5 animate-fade-slide-up">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1D0B3B]">
            Category-Wise Inventory
          </h2>
          <p className="text-xs text-[#1D0B3B]/65">
            Manage products, MRP, discount %, color stock variants, and product images.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {savedToast && (
        <div className="rounded-xl bg-[#DCFCE7] border border-[#86EFAC] px-4 py-2.5 text-xs font-semibold text-[#166534] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}
      {formError && !editor && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {formError}
        </p>
      )}

      {/* Category Filter Tabs & Search */}
      <div className="rounded-2xl bg-white border border-[#DFD6FE] p-4 space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['All', ...categories.map((c) => c.id)].map((cat) => {
            const count =
              cat === 'All'
                ? products.length
                : products.filter((p) => p.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#3B1785] text-white'
                    : 'bg-[#F6F3FF] text-[#1D0B3B] border border-[#E0D7FE] hover:border-[#7B5CFA]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#7B5CFA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="inventory-search" className="sr-only">
            Search inventory products
          </label>
          <input
            id="inventory-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter products by name, category, or clay material..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F8F5FF] border border-[#DDD4FF] text-xs text-[#1D0B3B] focus:outline-none focus:border-[#7B5CFA]"
          />
        </div>
      </div>

      {/* Product Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredProducts.map((product) => {
          const totalStock = calculateProductStock(product);
          const discountPct = calculateDiscountPercent(
            product.originalPrice,
            product.price
          );

          return (
            <article
              key={product.id}
              data-testid={`admin-product-${product.id}`}
              className="rounded-2xl bg-white border border-[#DFD6FE] p-4 flex flex-col gap-3 shadow-xs hover:border-[#9277FF] transition-colors"
            >
              <div className="flex gap-3">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F6F3FF] border border-[#E0D7FE] shrink-0">
                  <SafeImage
                    src={product.primaryImage}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#EFEAFC] text-[#3B1785] text-[10px] font-bold">
                      {product.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                        totalStock > 0
                          ? 'bg-[#DCFCE7] text-[#166534]'
                          : 'bg-[#FEE2E2] text-[#B91C1C]'
                      }`}
                    >
                      {totalStock > 0 ? `${totalStock} in stock` : 'Out of Stock'}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-sm font-bold text-[#1D0B3B] line-clamp-1">
                    {product.title}
                  </h3>

                  <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                    <span className="text-base font-bold text-[#1D0B3B]">
                      {formatINR(product.price)}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <>
                        <span className="text-xs line-through text-[#1D0B3B]/45">
                          {formatINR(product.originalPrice)}
                        </span>
                        <span className="text-[10px] font-bold text-[#15803D]">
                          {discountPct}% OFF
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Color Inventory Summary */}
              {product.finishes && product.finishes.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EFEAFC]">
                  {product.finishes.map((fin) => (
                    <span
                      key={fin.name}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F8F5FF] border border-[#E0D7FE] text-[10px] font-medium text-[#1D0B3B]"
                    >
                      <span
                        style={{ backgroundColor: fin.hex }}
                        className="w-2.5 h-2.5 rounded-full border border-black/15"
                      />
                      <span>{fin.name}</span>
                      <span className="text-[#7B5CFA] font-bold tabular-nums">
                        ({fin.stock ?? 10})
                      </span>
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-auto pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditProduct(product)}
                  aria-label={`Edit ${product.title}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#F6F3FF] border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Product</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void deleteProduct(product.id).catch((deleteError: unknown) => {
                      setFormError(
                        deleteError instanceof Error
                          ? deleteError.message
                          : 'Could not delete product.'
                      );
                    });
                  }}
                  aria-label={`Delete ${product.title}`}
                  className="p-2 rounded-xl border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Product Add / Edit Modal */}
      {editor &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editor.isNew ? 'Add New Product' : `Edit ${editor.title}`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
          <div
            onClick={() => setEditor(null)}
            aria-hidden="true"
            className="absolute inset-0 bg-[#1D0B3B]/60 backdrop-blur-sm"
          />

          <div className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-[#DFD6FE] shadow-2xl p-6 sm:p-8 animate-fade-slide-up">
            <button
              type="button"
              onClick={() => setEditor(null)}
              aria-label="Close product editor"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#F6F3FF] border border-[#E0D7FE] flex items-center justify-center text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-[#1D0B3B] mb-1">
              {editor.isNew ? 'Add New Product' : `Edit: ${editor.title}`}
            </h3>
            <p className="text-xs text-[#1D0B3B]/65 mb-5">
              Changes save immediately and sync live to the storefront &amp; Supabase.
            </p>

            <form onSubmit={(e) => void handleSaveEditor(e)} className="space-y-5">
              {formError && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-2.5 text-xs font-semibold text-[#B91C1C]"
                >
                  {formError}
                </div>
              )}

              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prod-title"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Product Name
                  </label>
                  <input
                    id="prod-title"
                    type="text"
                    value={editor.title}
                    onChange={(e) => setEditor({ ...editor, title: e.target.value })}
                    placeholder="Sundari Terracotta Barni"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-category"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="prod-category"
                    value={editor.category}
                    onChange={(e) => setEditor({ ...editor, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.title} ({cat.id})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="prod-desc"
                  className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                >
                  Full Description
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  value={editor.description}
                  onChange={(e) => setEditor({ ...editor, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                />
              </div>

              {/* Pricing & Discount Auto-Calculator */}
              <div className="rounded-2xl bg-[#F8F5FF] border border-[#E0D7FE] p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7B5CFA]">
                  Pricing &amp; Discount Auto-Calculator
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="prod-mrp"
                      className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                    >
                      Original Price (MRP ₹)
                    </label>
                    <input
                      id="prod-mrp"
                      type="number"
                      min={0}
                      value={editor.originalPrice}
                      onChange={(e) => handleMrpChange(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#C6B8FF] text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prod-discount"
                      className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                    >
                      Discount (%)
                    </label>
                    <input
                      id="prod-discount"
                      type="number"
                      min={0}
                      max={99}
                      value={editor.discountPercent}
                      onChange={(e) => handleDiscountPctChange(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#C6B8FF] text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prod-price"
                      className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                    >
                      Final Selling Price (₹)
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      min={0}
                      value={editor.price}
                      onChange={(e) => handleManualPriceOverride(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#3B1785] text-sm font-bold text-[#1D0B3B] tabular-nums"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-[#1D0B3B]/65">
                  Changing Discount % automatically computes the final selling price. You
                  can also type a manual Selling Price override.
                </p>
              </div>

              {/* Stock Availability & Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label
                    htmlFor="prod-stock"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Stock Quantity
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min={0}
                    value={editor.stock}
                    onChange={(e) =>
                      setEditor({ ...editor, stock: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-capacity"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Capacity
                  </label>
                  <input
                    id="prod-capacity"
                    type="text"
                    value={editor.capacity}
                    onChange={(e) => setEditor({ ...editor, capacity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-material"
                    className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                  >
                    Material
                  </label>
                  <input
                    id="prod-material"
                    type="text"
                    value={editor.material}
                    onChange={(e) => setEditor({ ...editor, material: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                  />
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D0B3B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editor.inStock}
                      onChange={(e) => setEditor({ ...editor, inStock: e.target.checked })}
                      className="w-4 h-4 accent-[#3B1785]"
                    />
                    <span>Available In Stock</span>
                  </label>
                </div>
              </div>

              {/* Dedicated Color Inventory / Variants Manager */}
              <div className="rounded-2xl bg-[#F8F5FF] border border-[#E0D7FE] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-[#7B5CFA]" />
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7B5CFA]">
                      Color Inventory &amp; Stock Variants
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddColorVariant}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#C6B8FF] text-xs font-semibold text-[#3B1785] hover:bg-[#3B1785] hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Color</span>
                  </button>
                </div>

                {editor.finishes.length === 0 ? (
                  <p className="text-xs text-[#1D0B3B]/60">
                    No color variants added. Click &quot;Add Color&quot; to manage per-color
                    swatches and stock counts.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {editor.finishes.map((fin, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-12 items-center gap-2 bg-white rounded-xl border border-[#E0D7FE] p-2.5"
                      >
                        <div className="col-span-5">
                          <label className="sr-only">Color name</label>
                          <input
                            type="text"
                            value={fin.name}
                            onChange={(e) =>
                              handleUpdateColorVariant(idx, { name: e.target.value })
                            }
                            placeholder="Color name (e.g. Sage Ash)"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#F8F5FF] border border-[#DDD4FF] text-xs"
                          />
                        </div>

                        <div className="col-span-3 flex items-center gap-1.5">
                          <input
                            type="color"
                            aria-label={`Pick color for ${fin.name || `variant ${idx + 1}`}`}
                            value={/^#[0-9a-fA-F]{6}$/.test(fin.hex) ? fin.hex : '#B85D3B'}
                            onChange={(e) =>
                              handleUpdateColorVariant(idx, { hex: e.target.value })
                            }
                            className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                          />
                          <input
                            type="text"
                            aria-label="Hex color code"
                            value={fin.hex}
                            onChange={(e) =>
                              handleUpdateColorVariant(idx, { hex: e.target.value })
                            }
                            className="w-full px-2 py-1.5 rounded-lg bg-[#F8F5FF] border border-[#DDD4FF] text-[11px] font-mono"
                          />
                        </div>

                        <div className="col-span-3">
                          <input
                            type="number"
                            min={0}
                            aria-label={`Stock for ${fin.name || `variant ${idx + 1}`}`}
                            value={fin.stock}
                            onChange={(e) =>
                              handleUpdateColorVariant(idx, {
                                stock: Math.max(0, Number(e.target.value)),
                              })
                            }
                            placeholder="Stock"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#F8F5FF] border border-[#DDD4FF] text-xs tabular-nums"
                          />
                        </div>

                        <div className="col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveColorVariant(idx)}
                            aria-label={`Remove color ${fin.name}`}
                            className="p-1.5 text-[#B91C1C] hover:bg-[#FEE2E2] rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Direct Device / Gallery Image Uploads */}
              <div className="rounded-2xl bg-[#F8F5FF] border border-[#E0D7FE] p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7B5CFA]">
                  Product Images (Device Upload → Supabase Storage)
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#1D0B3B]">Primary Image</p>
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#E0D7FE]">
                      <SafeImage
                        src={editor.primaryImage}
                        alt="Primary preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => openCropExisting('primary')}
                        title="Edit crop"
                        aria-label="Edit crop for primary image"
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm border border-[#C6B8FF] text-[#3B1785] shadow-md flex items-center justify-center hover:bg-[#3B1785] hover:text-white transition-colors cursor-pointer"
                      >
                        <Crop className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:border-[#3B1785] cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#7B5CFA]" />
                        <span>
                          {uploadingTarget === 'primary'
                            ? 'Uploading...'
                            : 'Upload from Device'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            void handleImageUpload(file, 'primary');
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => openCropExisting('primary')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F6F3FF] border border-[#C6B8FF] text-xs font-semibold text-[#3B1785] hover:border-[#3B1785] cursor-pointer"
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>Crop</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#1D0B3B]">
                      Secondary / Hover Image
                    </p>
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#E0D7FE]">
                      <SafeImage
                        src={editor.secondaryImage}
                        alt="Secondary preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => openCropExisting('secondary')}
                        title="Edit crop"
                        aria-label="Edit crop for secondary image"
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm border border-[#C6B8FF] text-[#3B1785] shadow-md flex items-center justify-center hover:bg-[#3B1785] hover:text-white transition-colors cursor-pointer"
                      >
                        <Crop className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:border-[#3B1785] cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#7B5CFA]" />
                        <span>
                          {uploadingTarget === 'secondary'
                            ? 'Uploading...'
                            : 'Upload Alternate Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            void handleImageUpload(file, 'secondary');
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => openCropExisting('secondary')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F6F3FF] border border-[#C6B8FF] text-xs font-semibold text-[#3B1785] hover:border-[#3B1785] cursor-pointer"
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>Crop</span>
                      </button>
                    </div>
                  </div>
                </div>

                {uploadNotice && (
                  <p className="text-[11px] font-medium text-[#15803D]">
                    {uploadNotice}
                  </p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="px-5 py-2.5 rounded-xl border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:bg-[#F6F3FF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-xl bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer"
                >
                  {editor.isNew ? 'Create Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {cropSession && (
        <ImageCropModal
          src={cropSession.src}
          fileName={cropSession.fileName}
          allowSkip={Boolean(cropSession.originalFile)}
          onCancel={closeCropSession}
          onSkip={() => {
            const target = cropSession.target;
            const original = cropSession.originalFile;
            closeCropSession();
            if (original) void handleImageUpload(original, target, true);
          }}
          onConfirm={(croppedFile) => {
            const target = cropSession.target;
            closeCropSession();
            void handleImageUpload(croppedFile, target, true);
          }}
        />
      )}
    </div>
  );
}
