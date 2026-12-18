import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Edit3, FolderPlus, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { CategoryTile } from '../../data/catalog';
import { uploadStoreImage } from '../../lib/supabase';
import { SafeImage } from '../SafeImage';

interface CategoryEditorState {
  isNew: boolean;
  previousId?: string;
  id: string;
  title: string;
  subtitle: string;
  pieceCountLabel: string;
  image: string;
}

const DEFAULT_CAT_IMAGE = '/src/assets/images/product_clay_jar_1797445436255.jpg';

export function CategoriesTab() {
  const { categories, products, addOrUpdateCategory, deleteCategory } = useStore();
  const [editor, setEditor] = useState<CategoryEditorState | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const openNew = () => {
    setError('');
    setEditor({
      isNew: true,
      id: '',
      title: '',
      subtitle: '',
      pieceCountLabel: 'Curated Pieces',
      image: DEFAULT_CAT_IMAGE,
    });
  };

  const openEdit = (cat: CategoryTile) => {
    setError('');
    setEditor({
      isNew: false,
      previousId: cat.id,
      id: cat.id,
      title: cat.title,
      subtitle: cat.subtitle,
      pieceCountLabel: cat.pieceCountLabel,
      image: cat.image || DEFAULT_CAT_IMAGE,
    });
  };

  const handleUploadImage = async (file: File | undefined) => {
    if (!file || !editor) return;
    setUploading(true);
    setError('');
    try {
      const { url } = await uploadStoreImage(file, 'categories');
      setEditor((prev) => (prev ? { ...prev, image: url } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const cleanTitle = editor.title.trim();
    if (cleanTitle.length < 2) {
      setError('Please enter a category name.');
      return;
    }

    const nextId = editor.id.trim() || cleanTitle;
    try {
      await addOrUpdateCategory(
        {
          id: nextId,
          title: cleanTitle,
          subtitle: editor.subtitle.trim() || `Handcrafted ${cleanTitle} collection`,
          pieceCountLabel: editor.pieceCountLabel.trim() || 'Curated Pieces',
          image: editor.image || DEFAULT_CAT_IMAGE,
          cropClass: 'object-center',
        },
        editor.previousId
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Could not save category.'
      );
      return;
    }

    setEditor(null);
    setToast(`Category "${cleanTitle}" updated on the live storefront.`);
    window.setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="space-y-5 animate-fade-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1D0B3B]">
            Product Categories
          </h2>
          <p className="text-xs text-[#1D0B3B]/65">
            Add, rename, or remove categories. Changes reflect immediately on the storefront.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Add Category</span>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const productCount = products.filter((p) => p.category === cat.id).length;

          return (
            <article
              key={cat.id}
              data-testid={`admin-category-${cat.id}`}
              className="rounded-2xl bg-white border border-[#DFD6FE] p-4 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F6F3FF] border border-[#E0D7FE] shrink-0">
                  <SafeImage
                    src={cat.image || DEFAULT_CAT_IMAGE}
                    alt={cat.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-lg font-bold text-[#1D0B3B] truncate">
                    {cat.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#7B5CFA]">
                    Key: {cat.id} · {productCount}{' '}
                    {productCount === 1 ? 'product' : 'products'}
                  </p>
                  <p className="text-xs text-[#1D0B3B]/65 line-clamp-2 mt-0.5">
                    {cat.subtitle}
                  </p>
                </div>
              </div>

              <div className="mt-auto pt-3 border-t border-[#EFEAFC] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  aria-label={`Edit category ${cat.title}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#F6F3FF] border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit / Rename</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void deleteCategory(cat.id).catch((deleteError: unknown) => {
                      setError(
                        deleteError instanceof Error
                          ? deleteError.message
                          : 'Could not delete category.'
                      );
                    });
                  }}
                  aria-label={`Delete category ${cat.title}`}
                  className="p-2 rounded-xl border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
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
            aria-label={editor.isNew ? 'Add Category' : `Edit ${editor.title}`}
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
              aria-label="Close category editor"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F6F3FF] border border-[#E0D7FE] flex items-center justify-center text-[#1D0B3B] hover:bg-[#1D0B3B] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-[#1D0B3B] mb-4">
              {editor.isNew ? 'Add Category' : 'Edit & Rename Category'}
            </h3>

            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              {error && (
                <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
                  {error}
                </p>
              )}

              <div>
                <label
                  htmlFor="cat-title"
                  className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                >
                  Display Title
                </label>
                <input
                  id="cat-title"
                  type="text"
                  value={editor.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditor((prev) =>
                      prev
                        ? {
                            ...prev,
                            title: nextTitle,
                            id: prev.isNew ? nextTitle : prev.id,
                          }
                        : prev
                    );
                  }}
                  placeholder="Terracotta Planters"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="cat-id"
                  className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                >
                  Category Slug / Key (updates linked products automatically)
                </label>
                <input
                  id="cat-id"
                  type="text"
                  value={editor.id}
                  onChange={(e) => setEditor({ ...editor, id: e.target.value })}
                  placeholder="Terracotta Planters"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="cat-subtitle"
                  className="block text-xs font-semibold text-[#1D0B3B] mb-1"
                >
                  Short Description
                </label>
                <input
                  id="cat-subtitle"
                  type="text"
                  value={editor.subtitle}
                  onChange={(e) => setEditor({ ...editor, subtitle: e.target.value })}
                  placeholder="Breathable indoor clay planters with drainage saucers"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FF] border border-[#C6B8FF] text-sm"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1D0B3B] mb-1.5">
                  Category Thumbnail
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F6F3FF] border border-[#E0D7FE] shrink-0">
                    <SafeImage
                      src={editor.image}
                      alt="Category thumbnail"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F6F3FF] border border-[#C6B8FF] text-xs font-semibold text-[#1D0B3B] hover:border-[#3B1785] cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#7B5CFA]" />
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => void handleUploadImage(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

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
                  Save Category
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
