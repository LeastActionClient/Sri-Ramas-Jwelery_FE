import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  FolderTree,
  GitFork,
  Layers,
  Search,
  ArrowRight,
  ChevronDown,
  MoreVertical,
} from 'lucide-react';
import { categoriesApi } from '@/services/api/categories.api';
import { Category } from '@/types';
import { ImageDropzone } from '@/components/admin/ImageDropzone';
import { CategoryCard } from '@/components/customer/CategoryCard';
import { AdminModalPortal } from '@/components/admin/AdminModalPortal';
import { AdminDetailsPopover } from '@/components/admin/AdminDetailsPopover';
import {
  AdminMobileActionSheet,
  AdminMobileDetailsSheet,
  AdminSheetAction,
  AdminSheetDetailRow,
} from '@/components/admin/AdminMobileSheet';
import { generateLocalCategorySkuPreview } from '@/utils/sku';
import { extractApiErrorMessage } from '@/utils/apiError';

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required'),
  sku: z
    .string()
    .trim()
    .refine((v) => v === '' || v.length >= 3, 'Category SKU must be at least 3 characters')
    .optional()
    .or(z.literal('')),
  description: z.string().optional(),
  metalType: z.enum(['GOLD', 'SILVER', 'DIAMOND', 'PLATINUM', 'GEMSTONE', 'MIXED', 'ALL']),
  imageUrl: z.string().optional().or(z.literal('')),
  imagePublicId: z.string().optional().or(z.literal('')),
  isActive: z.boolean(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface StatusBanner {
  type: 'success' | 'error';
  message: string;
}

export const CategoryManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [metalFilter, setMetalFilter] = useState<'ALL' | 'GOLD' | 'SILVER'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [previewCategory, setPreviewCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [busyCategoryId, setBusyCategoryId] = useState<string | null>(null);
  const [banner, setBanner] = useState<StatusBanner | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSkuManual, setIsSkuManual] = useState(false);

  // View Mode: 'split' (shows both separate tables), 'categories' (only main), 'subcategories' (only sub)
  const [viewMode, setViewMode] = useState<'split' | 'categories' | 'subcategories'>('split');
  const [selectedParentFilter, setSelectedParentFilter] = useState<string>('');
  const [subcategorySearchQuery, setSubcategorySearchQuery] = useState<string>('');

  // Subcategory management modal state
  const [isSubcatModalOpen, setIsSubcatModalOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<Category | null>(null);
  const [subcatName, setSubcatName] = useState('');
  const [subcatParentId, setSubcatParentId] = useState('');
  const [subcatError, setSubcatError] = useState<string | null>(null);
  const [isSubcatSubmitting, setIsSubcatSubmitting] = useState(false);
  const [mobileActionItem, setMobileActionItem] = useState<{ category: Category; isSub: boolean } | null>(null);
  const [mobileDetailItem, setMobileDetailItem] = useState<{ category: Category; isSub: boolean } | null>(null);

  const skuTimerRef = useRef<number | null>(null);
  const skuReqSeqRef = useRef(0);
  const modalFormRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    return () => {
      if (skuTimerRef.current) window.clearTimeout(skuTimerRef.current);
    };
  }, []);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: categoriesApi.adminGetCategories,
  });

  // Helper to extract parent category ID (robust for parentCategoryId, parentId, and parentCategory)
  const getCategoryParentId = (c: Category): string | null => {
    if (c.parentCategoryId) return String(c.parentCategoryId);
    if ((c as any).parentId) {
      const pid = (c as any).parentId;
      return typeof pid === 'string' ? pid : pid._id ? String(pid._id) : null;
    }
    if (c.parentCategory) {
      return typeof c.parentCategory === 'string'
        ? c.parentCategory
        : (c.parentCategory as any)?._id
          ? String((c.parentCategory as any)._id)
          : null;
    }
    return null;
  };

  /**
   * Main categories (root level, no parent category assigned)
   */
  const allMainCategories = useMemo(() => {
    return categories
      .filter((c) => !getCategoryParentId(c))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || a.name.localeCompare(b.name));
  }, [categories]);

  /**
   * Filtered main categories based on metal filter
   */
  const filteredMainCategories = useMemo(() => {
    return allMainCategories.filter((c) => {
      if (metalFilter === 'ALL') return true;
      if (c.metalType === 'ALL') return true;
      return (c.metalType || 'GOLD') === metalFilter;
    });
  }, [allMainCategories, metalFilter]);

  /**
   * Subcategories (categories with a parent category assigned)
   */
  const allSubcategories = useMemo(() => {
    return categories
      .filter((c) => Boolean(getCategoryParentId(c)))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || a.name.localeCompare(b.name));
  }, [categories]);

  /**
   * Subcategories grouped by parent category ID
   */
  const subcategoriesByParentMap = useMemo(() => {
    const map = new Map<string, Category[]>();
    for (const sub of allSubcategories) {
      const pid = getCategoryParentId(sub);
      if (!pid) continue;
      if (!map.has(pid)) {
        map.set(pid, []);
      }
      map.get(pid)!.push(sub);
    }
    return map;
  }, [allSubcategories]);

  /**
   * Filtered subcategories based on metal, parent category dropdown, and search query
   */
  const filteredSubcategories = useMemo(() => {
    return allSubcategories.filter((c) => {
      const pid = getCategoryParentId(c);
      const parent = allMainCategories.find((p) => p._id === pid);

      // Metal filter
      if (metalFilter !== 'ALL') {
        const effectiveMetal = c.metalType || parent?.metalType || 'GOLD';
        if (effectiveMetal !== 'ALL' && effectiveMetal !== metalFilter) {
          return false;
        }
      }

      // Parent category dropdown filter
      if (selectedParentFilter && pid !== selectedParentFilter) {
        return false;
      }

      // Subcategory quick search
      if (subcategorySearchQuery.trim()) {
        const q = subcategorySearchQuery.trim().toLowerCase();
        const matchName = c.name.toLowerCase().includes(q);
        const matchSku = c.sku?.toLowerCase().includes(q) ?? false;
        const matchParent = parent?.name.toLowerCase().includes(q) ?? false;
        if (!matchName && !matchSku && !matchParent) return false;
      }

      return true;
    });
  }, [allSubcategories, allMainCategories, metalFilter, selectedParentFilter, subcategorySearchQuery]);

  /**
   * Active root categories that can serve as parents for subcategory creation/assignment.
   */
  const mainCategories = useMemo(
    () => allMainCategories.filter((c) => c.isActive),
    [allMainCategories]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      sku: '',
      description: '',
      metalType: 'GOLD',
      isActive: true,
      imageUrl: '',
      imagePublicId: '',
    },
  });

  useEffect(() => {
    register('imageUrl');
    register('imagePublicId');
  }, [register]);

  const invalidateCategoryCaches = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    queryClient.invalidateQueries({ queryKey: ['homepage'] });
    queryClient.refetchQueries({ queryKey: ['admin', 'categories'] });
    queryClient.refetchQueries({ queryKey: ['categories'] });
  };

  const showStatus = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
    window.setTimeout(() => setBanner(null), 5000);
  };

  const requestAutoCategorySku = (categoryName: string, excludeId?: string) => {
    const trimmed = categoryName.trim();
    const localPreview = trimmed
      ? generateLocalCategorySkuPreview(
          trimmed,
          categories.filter((c) => c._id !== excludeId).map((c) => c.sku)
        )
      : '';
    setValue('sku', localPreview, { shouldDirty: false });

    if (skuTimerRef.current) window.clearTimeout(skuTimerRef.current);
    if (trimmed.length < 2) return;

    const reqSeq = ++skuReqSeqRef.current;
    skuTimerRef.current = window.setTimeout(async () => {
      try {
        const generated = await categoriesApi.adminGenerateSku(trimmed, excludeId);
        if (skuReqSeqRef.current === reqSeq && generated) {
          setValue('sku', generated, { shouldDirty: false });
        }
      } catch {
        // Keep local preview if backend preview request fails
      }
    }, 180);
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setModalError(null);
    setIsSkuManual(false);
    reset({
      name: '',
      sku: '',
      description: '',
      metalType: 'GOLD',
      imageUrl: '',
      imagePublicId: '',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setModalError(null);
    const fallbackSku =
      cat.sku ||
      generateLocalCategorySkuPreview(
        cat.name,
        categories.filter((c) => c._id !== cat._id).map((c) => c.sku)
      );
    setIsSkuManual(Boolean(cat.sku));
    reset({
      name: cat.name,
      sku: fallbackSku,
      description: cat.description || '',
      metalType: (cat.metalType as any) || 'GOLD',
      imageUrl: cat.imageUrl || '',
      imagePublicId: cat.imagePublicId || '',
      isActive: cat.isActive,
    });
    setIsModalOpen(true);
  };

  const openCreateSubcategoryModal = (presetParentId?: string) => {
    setEditingSubcategory(null);
    setSubcatError(null);
    setSubcatName('');
    const targetParentId = presetParentId || selectedParentFilter || mainCategories[0]?._id || '';
    setSubcatParentId(targetParentId);
    setIsSubcatModalOpen(true);
  };

  const openEditSubcategoryModal = (cat: Category) => {
    setEditingSubcategory(cat);
    setSubcatError(null);
    setSubcatName(cat.name);
    const pId =
      cat.parentCategoryId ||
      (typeof cat.parentCategory === 'string'
        ? cat.parentCategory
        : (cat.parentCategory as any)?._id || '');
    setSubcatParentId(pId);
    setIsSubcatModalOpen(true);
  };

  const handleSubcategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubcatError(null);
    const trimmedName = subcatName.trim();
    if (trimmedName.length < 2) {
      setSubcatError('Subcategory name must be at least 2 characters.');
      return;
    }
    if (!subcatParentId) {
      setSubcatError('Please select a main category.');
      return;
    }

    const parentCat = categories.find((c) => c._id === subcatParentId);
    if (!parentCat) {
      setSubcatError('Selected category was not found.');
      return;
    }

    // Client-side duplicate check under same parent category
    const isDuplicate = categories.some((c) => {
      if (editingSubcategory && c._id === editingSubcategory._id) return false;
      const pId =
        c.parentCategoryId ||
        (typeof c.parentCategory === 'string'
          ? c.parentCategory
          : (c.parentCategory as any)?._id);
      return (
        pId === subcatParentId &&
        c.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
    });

    if (isDuplicate) {
      setSubcatError(
        `A subcategory named "${trimmedName}" already exists under category "${parentCat.name}".`
      );
      return;
    }

    setIsSubcatSubmitting(true);
    try {
      if (editingSubcategory) {
        const updated = await categoriesApi.adminUpdateCategory(editingSubcategory._id, {
          name: trimmedName,
          parentCategoryId: subcatParentId,
          metalType: parentCat.metalType || 'GOLD',
        });
        showStatus('success', `Subcategory "${updated.name}" updated successfully.`);
      } else {
        const created = await categoriesApi.adminCreateCategory({
          name: trimmedName,
          parentCategoryId: subcatParentId,
          metalType: parentCat.metalType || 'GOLD',
          isActive: true,
        });
        showStatus('success', `Subcategory "${created.name}" created under "${parentCat.name}".`);
      }

      invalidateCategoryCaches();
      setIsSubcatModalOpen(false);
      setEditingSubcategory(null);
    } catch (err: any) {
      const msg = extractApiErrorMessage(err, 'Failed to save subcategory.');
      setSubcatError(msg);
      showStatus('error', msg);
    } finally {
      setIsSubcatSubmitting(false);
    }
  };

  const onSubmit = async (data: CategoryFormData) => {
    setModalError(null);
    try {
      const cleanedSku = (data.sku || '').trim().toUpperCase();
      const shouldSendSku = Boolean(cleanedSku && (editingCategory || isSkuManual));
      const payload: Partial<Category> = {
        name: data.name.trim(),
        ...(shouldSendSku ? { sku: cleanedSku } : {}),
        description: data.description,
        parentCategoryId: null, // Category Creation form creates ONLY root/main categories
        metalType: data.metalType,
        displayOrder: editingCategory ? Number(editingCategory.displayOrder ?? 0) : categories.length,
        imageUrl: data.imageUrl || null,
        imagePublicId: data.imagePublicId || null,
        isActive: data.isActive,
      };

      if (editingCategory) {
        const updated = await categoriesApi.adminUpdateCategory(editingCategory._id, payload);
        showStatus(
          'success',
          `Category "${updated.name}"${updated.sku ? ` (${updated.sku})` : ''} updated successfully.`
        );
      } else {
        const created = await categoriesApi.adminCreateCategory(payload);
        showStatus(
          'success',
          `Category "${created.name}"${created.sku ? ` (${created.sku})` : ''} created and synced.`
        );
      }

      invalidateCategoryCaches();
      setModalError(null);
      setIsModalOpen(false);
    } catch (err: any) {
      const msg = extractApiErrorMessage(err, 'Error saving category.');
      setModalError(msg);
      showStatus('error', msg);
      window.requestAnimationFrame(() => {
        modalFormRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  };

  const handleToggleActive = async (cat: Category) => {
    setBusyCategoryId(cat._id);
    try {
      await categoriesApi.adminUpdateCategory(cat._id, { isActive: !cat.isActive });
      invalidateCategoryCaches();
      showStatus(
        'success',
        `"${cat.name}" is now ${!cat.isActive ? 'Active (visible on homepage)' : 'Hidden from storefront'}.`
      );
    } catch (err: any) {
      showStatus('error', err?.response?.data?.error?.message || 'Failed to update status.');
    } finally {
      setBusyCategoryId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await categoriesApi.adminDeleteCategory(deleteTarget._id);
      invalidateCategoryCaches();
      showStatus('success', `Category "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
    } catch (err: any) {
      const message = err?.response?.data?.error?.message || 'Unable to delete category.';
      setDeleteError(message);
      showStatus('error', message);
    } finally {
      setIsDeleting(false);
    }
  };

  const watchedName = watch('name');
  const watchedSku = watch('sku');
  const watchedImageUrl = watch('imageUrl');
  const watchedPublicId = watch('imagePublicId');
  const watchedActive = watch('isActive');

  const livePreviewCategory: Category = {
    _id: editingCategory?._id || 'preview',
    name: watchedName || 'Category Name',
    slug: editingCategory?.slug || '',
    imageUrl: watchedImageUrl || undefined,
    imagePublicId: watchedPublicId || undefined,
    sortOrder: editingCategory?.sortOrder ?? 0,
    isActive: watchedActive ?? true,
    createdAt: '',
    updatedAt: '',
  };

  return (
    <div className="space-y-5 pt-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif text-[22px] sm:text-3xl font-bold text-burgundy-950 tracking-tight">
            Category Management
          </h1>
          <p className="text-[13px] sm:text-sm text-stone-600 mt-0.5">
            Manage jewellery categories, subcategories, and storefront visibility.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={openCreateModal}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-brand-maroon-gradient text-gold-200 text-[13px] sm:text-xs font-bold sm:uppercase sm:tracking-wider shadow-md hover:opacity-95 transition-opacity"
          >
            <Plus className="w-4 h-4 text-gold-400 shrink-0" />
            <span>Add Category</span>
          </button>
          <button
            type="button"
            onClick={() => openCreateSubcategoryModal()}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl border border-gold-500/70 bg-burgundy-950 text-gold-200 text-[13px] sm:text-xs font-bold sm:uppercase sm:tracking-wider shadow-md hover:bg-burgundy-900 hover:text-gold-100 transition-colors"
          >
            <Plus className="w-4 h-4 text-gold-400 shrink-0" />
            <span>Add Subcategory</span>
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs font-medium ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {banner.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span className="flex-1">{banner.message}</span>
          <button type="button" onClick={() => setBanner(null)} className="opacity-60 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* View Mode & Metal Filter Bar */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs p-3 sm:p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* View Mode Switcher: Split View / Main Categories / Subcategories */}
        <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-xl border border-stone-200 overflow-x-auto no-scrollbar scroll-smooth max-w-full">
          <button
            type="button"
            onClick={() => setViewMode('split')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all shrink-0 whitespace-nowrap ${
              viewMode === 'split'
                ? 'bg-burgundy-900 text-gold-200 shadow-sm'
                : 'text-stone-700 hover:text-burgundy-950 hover:bg-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Split View</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('categories')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all shrink-0 whitespace-nowrap ${
              viewMode === 'categories'
                ? 'bg-burgundy-900 text-gold-200 shadow-sm'
                : 'text-stone-700 hover:text-burgundy-950 hover:bg-white'
            }`}
          >
            <FolderTree className="w-3.5 h-3.5" />
            <span>Main Categories</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                viewMode === 'categories'
                  ? 'bg-gold-500/30 text-gold-100'
                  : 'bg-stone-200 text-stone-800'
              }`}
            >
              {filteredMainCategories.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('subcategories')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all shrink-0 whitespace-nowrap ${
              viewMode === 'subcategories'
                ? 'bg-burgundy-900 text-gold-200 shadow-sm'
                : 'text-stone-700 hover:text-burgundy-950 hover:bg-white'
            }`}
          >
            <GitFork className="w-3.5 h-3.5" />
            <span>Subcategories</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                viewMode === 'subcategories'
                  ? 'bg-gold-500/30 text-gold-100'
                  : 'bg-stone-200 text-stone-800'
              }`}
            >
              {filteredSubcategories.length}
            </span>
          </button>
        </div>

        {/* Metal Filter: All Metals / Gold / Silver */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-stone-600 mr-0.5 shrink-0">
            Metal:
          </span>
          <button
            type="button"
            onClick={() => setMetalFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 whitespace-nowrap ${
              metalFilter === 'ALL'
                ? 'bg-burgundy-900 text-gold-200 shadow-xs'
                : 'text-stone-700 hover:bg-stone-100 border border-stone-200 bg-white'
            }`}
          >
            All Metals ({allMainCategories.length})
          </button>
          <button
            type="button"
            onClick={() => setMetalFilter('GOLD')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              metalFilter === 'GOLD'
                ? 'bg-amber-700 text-white shadow-xs'
                : 'text-amber-900 hover:bg-amber-50 border border-amber-300/80 bg-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block shrink-0" />
            <span>Gold</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                metalFilter === 'GOLD' ? 'bg-amber-900/40 text-white' : 'bg-amber-100 text-amber-900'
              }`}
            >
              {allMainCategories.filter((c) => (c.metalType || 'GOLD') === 'GOLD' || c.metalType === 'ALL').length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMetalFilter('SILVER')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              metalFilter === 'SILVER'
                ? 'bg-slate-700 text-white shadow-xs'
                : 'text-slate-800 hover:bg-slate-100 border border-slate-300 bg-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-slate-400 inline-block shrink-0" />
            <span>Silver</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                metalFilter === 'SILVER' ? 'bg-slate-900/40 text-white' : 'bg-slate-200 text-slate-800'
              }`}
            >
              {allMainCategories.filter((c) => c.metalType === 'SILVER' || c.metalType === 'ALL').length}
            </span>
          </button>
        </div>
      </div>

      {/* SECTION 1: MAIN CATEGORIES TABLE (Unwrapped native mobile cards, bordered table on md+) */}
      {(viewMode === 'split' || viewMode === 'categories') && (
        <div className="md:bg-white md:rounded-2xl md:border md:border-stone-200 md:shadow-sm md:overflow-hidden space-y-3 md:space-y-0">
          <div className="flex items-center justify-between gap-2 px-1 py-1 md:px-6 md:py-3.5 md:bg-[#FAF6F0] md:border-b md:border-gold-300/60">
            <h2 className="font-serif font-bold text-[18px] sm:text-lg text-burgundy-950 flex items-center gap-2 min-w-0">
              <span>Main Categories</span>
              <span className="px-2.5 py-0.5 rounded-full bg-burgundy-900/10 text-burgundy-900 text-xs font-sans font-bold shrink-0">
                {filteredMainCategories.length}
              </span>
            </h2>

            {/* Desktop only: primary Add Category sits at page header on mobile */}
            <button
              type="button"
              onClick={openCreateModal}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-burgundy-900 text-gold-200 text-xs font-semibold hover:bg-burgundy-800 shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-gold-400" />
              <span>Add Category</span>
            </button>
          </div>

          {/* Desktop Table Presentation */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-burgundy-950/80 uppercase font-bold text-[11px] tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Metal Type</th>
                  <th className="px-4 py-3.5">Subcategories</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-stone-500 text-sm">
                      Loading categories...
                    </td>
                  </tr>
                ) : filteredMainCategories.length > 0 ? (
                  filteredMainCategories.map((cat) => {
                    const isSilver = cat.metalType === 'SILVER';
                    const isCommon = cat.metalType === 'ALL';
                    const assignedSubs = subcategoriesByParentMap.get(cat._id) || [];

                    return (
                      <tr key={cat._id} className="hover:bg-[#FAF6F0]/60 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-lg bg-[#3A060E] overflow-hidden shrink-0 border border-gold-400/60 shadow-xs">
                              <img
                                src={cat.imageUrl || '/logo.jpg'}
                                alt={cat.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/logo.jpg';
                                }}
                              />
                            </div>
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="font-serif font-bold text-sm text-burgundy-950 leading-snug">
                                {cat.name}
                              </span>
                              {cat.sku && (
                                <span className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 font-mono text-[11px] font-medium text-stone-600">
                                  {cat.sku}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {isCommon ? (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide bg-gold-100 text-gold-950 border border-gold-300">
                              All Metals
                            </span>
                          ) : isSilver ? (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide bg-slate-100 text-slate-800 border border-slate-300">
                              Silver
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide bg-amber-100 text-amber-900 border border-amber-300">
                              {cat.metalType || 'GOLD'}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {assignedSubs.length > 0 ? (
                            <div className="inline-flex items-center gap-2">
                              <AdminDetailsPopover
                                title={`Assigned Subcategories (${assignedSubs.length})`}
                                triggerAriaLabel={`View ${assignedSubs.length} assigned subcategories for ${cat.name}`}
                                triggerClassName="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gold-50 hover:bg-gold-100 border border-gold-300/80 text-burgundy-950 font-semibold text-xs transition-colors"
                                trigger={
                                  <>
                                    <span>
                                      {assignedSubs.length}{' '}
                                      {assignedSubs.length === 1 ? 'Subcategory' : 'Subcategories'}
                                    </span>
                                    <ChevronDown className="w-3.5 h-3.5 text-gold-800" />
                                  </>
                                }
                              >
                                <ul className="space-y-1.5">
                                  {assignedSubs.map((sub) => (
                                    <li
                                      key={sub._id}
                                      className="flex items-center gap-2 text-stone-800 font-medium"
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-gold-600 shrink-0" />
                                      <span>{sub.name}</span>
                                    </li>
                                  ))}
                                </ul>
                              </AdminDetailsPopover>
                              <span aria-hidden="true" className="text-stone-300">|</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedParentFilter(cat._id);
                                  setViewMode('subcategories');
                                }}
                                className="text-xs text-burgundy-900 font-bold hover:text-gold-800 hover:underline inline-flex items-center gap-1"
                                title="View subcategories for this category"
                              >
                                <span>View</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                              <span aria-hidden="true" className="text-stone-300">|</span>
                              <button
                                type="button"
                                onClick={() => openCreateSubcategoryModal(cat._id)}
                                className="text-xs text-gold-800 font-bold hover:text-burgundy-900 hover:underline inline-flex items-center gap-0.5"
                                title="Add subcategory to this category"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add</span>
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2.5">
                              <span className="text-xs text-stone-600 font-medium">0 Subcategories</span>
                              <span aria-hidden="true" className="text-stone-300">|</span>
                              <button
                                type="button"
                                onClick={() => openCreateSubcategoryModal(cat._id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-gold-300 bg-gold-50/70 text-xs font-bold text-burgundy-900 hover:bg-gold-100 transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5 text-gold-700" />
                                <span>Add</span>
                              </button>
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busyCategoryId === cat._id}
                            onClick={() => handleToggleActive(cat)}
                            title="Click to toggle public visibility"
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase transition-colors disabled:opacity-50 ${
                              cat.isActive
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                            }`}
                          >
                            {cat.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            <span>{cat.isActive ? 'Active' : 'Hidden'}</span>
                          </button>
                        </td>

                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewCategory(cat)}
                              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gold-400/80 bg-gold-50/80 hover:bg-gold-100 text-burgundy-900 transition-colors"
                              title="View Category Preview"
                              aria-label={`View ${cat.name}`}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(cat)}
                              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-burgundy-900/25 bg-burgundy-50 hover:bg-burgundy-100 text-burgundy-900 transition-colors"
                              title="Edit Category"
                              aria-label={`Edit ${cat.name}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError(null);
                                setDeleteTarget(cat);
                              }}
                              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-600 transition-colors"
                              title="Delete Category"
                              aria-label={`Delete ${cat.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-stone-600 text-sm">
                      No main categories match the selected filter. Use &quot;Add Category&quot; to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Main Categories Cards (Minimal 2-section card + 3-dot action sheet + single Details sheet) */}
          <div className="block md:hidden space-y-2.5">
            {isLoading ? (
              <div className="bg-white rounded-xl border border-stone-200 p-6 text-center text-stone-600 text-sm">
                Loading categories...
              </div>
            ) : filteredMainCategories.length > 0 ? (
              filteredMainCategories.map((cat) => {
                const metalLabel =
                  cat.metalType === 'ALL'
                    ? 'All Metals'
                    : cat.metalType === 'SILVER'
                      ? 'Silver'
                      : cat.metalType === 'GOLD'
                        ? 'Gold'
                        : cat.metalType || 'Gold';
                const assignedSubs = subcategoriesByParentMap.get(cat._id) || [];
                const subCountLabel = `${assignedSubs.length} ${
                  assignedSubs.length === 1 ? 'Subcategory' : 'Subcategories'
                }`;
                const secondaryLine = [metalLabel, subCountLabel].join(' · ');

                return (
                  <div
                    key={cat._id}
                    className="bg-white border border-stone-200 rounded-xl p-3 space-y-2.5 shadow-2xs"
                  >
                    {/* Upper Section: Thumbnail, Name, Code, Secondary Line, Three-Dot Menu */}
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#3A060E] overflow-hidden shrink-0 border border-gold-400/60">
                        <img
                          src={cat.imageUrl || '/logo.jpg'}
                          alt={cat.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/logo.jpg';
                          }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="font-sans font-semibold text-[15px] text-burgundy-950 leading-snug break-words">
                          {cat.name}
                        </h4>
                        {cat.sku && (
                          <div className="text-[12px] font-medium text-stone-600 mt-0.5">
                            {cat.sku}
                          </div>
                        )}
                        <div className="text-[12.5px] text-stone-600 mt-0.5">
                          {secondaryLine}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setMobileActionItem({ category: cat, isSub: false })}
                        className="w-9 h-9 -mr-1 -mt-0.5 inline-flex items-center justify-center rounded-lg text-stone-600 hover:text-burgundy-950 hover:bg-stone-100 shrink-0"
                        aria-label={`Actions for ${cat.name}`}
                      >
                        <MoreVertical className="w-4.5 h-4.5" />
                      </button>
                    </div>

                    {/* Lower Section: Status Dot + Single Details Trigger */}
                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 text-[12.5px]">
                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          cat.isActive ? 'text-emerald-700' : 'text-stone-600'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            cat.isActive ? 'bg-emerald-500' : 'bg-stone-400'
                          }`}
                        />
                        <span>{cat.isActive ? 'Active' : 'Inactive'}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => setMobileDetailItem({ category: cat, isSub: false })}
                        className="min-h-[34px] inline-flex items-center gap-1 px-1.5 text-[13px] font-semibold text-burgundy-900 hover:text-gold-800"
                      >
                        <span>Details</span>
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white rounded-xl border border-stone-200 p-6 text-center text-stone-600 text-sm">
                No main categories match the selected filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 2: SUBCATEGORIES TABLE (Unwrapped native mobile cards, bordered table on md+) */}
      {(viewMode === 'split' || viewMode === 'subcategories') && (
        <div className="md:bg-white md:rounded-2xl md:border md:border-stone-200 md:shadow-sm md:overflow-hidden space-y-3 md:space-y-0">
          <div className="md:px-6 md:py-3.5 md:bg-[#FAF6F0] md:border-b md:border-gold-300/60 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3">
            <h2 className="font-serif font-bold text-[18px] sm:text-lg text-burgundy-950 flex items-center gap-2 px-1 md:px-0">
              <span>Subcategories</span>
              <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-burgundy-900 text-xs font-sans font-bold">
                {filteredSubcategories.length}
              </span>
            </h2>

            {/* Subcategories Filter & Action Controls */}
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:flex md:flex-wrap md:items-center gap-2 md:gap-2.5 w-full lg:w-auto">
              <select
                id="subcat-parent-filter"
                value={selectedParentFilter}
                onChange={(e) => setSelectedParentFilter(e.target.value)}
                aria-label="Filter subcategories by main category"
                className="w-full md:w-auto h-[40px] md:h-auto text-[13px] md:text-xs px-3 md:p-2 border border-stone-300 rounded-xl md:rounded-lg bg-white text-stone-800 font-medium outline-none focus:border-gold-500"
              >
                <option value="">All Categories ({allSubcategories.length})</option>
                {allMainCategories.map((p) => {
                  const count = subcategoriesByParentMap.get(p._id)?.length || 0;
                  return (
                    <option key={p._id} value={p._id}>
                      {p.name} ({count})
                    </option>
                  );
                })}
              </select>

              {/* Quick Search */}
              <div className="relative w-full md:w-48">
                <input
                  type="text"
                  value={subcategorySearchQuery}
                  onChange={(e) => setSubcategorySearchQuery(e.target.value)}
                  placeholder="Search subcategories..."
                  className="w-full h-[40px] md:h-auto text-[13px] md:text-xs pl-9 md:pl-8 pr-8 md:pr-7 py-2 border border-stone-300 rounded-xl md:rounded-lg outline-none focus:border-gold-500 bg-white font-medium text-stone-800"
                />
                <Search className="w-4 md:w-3.5 h-4 md:h-3.5 text-stone-500 absolute left-3 md:left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                {subcategorySearchQuery && (
                  <button
                    type="button"
                    onClick={() => setSubcategorySearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Desktop only: primary Add Subcategory sits at page header on mobile */}
              <button
                type="button"
                onClick={() => openCreateSubcategoryModal(selectedParentFilter || undefined)}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gold-500/70 bg-burgundy-950 text-gold-200 text-xs font-semibold hover:bg-burgundy-900 shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-gold-400" />
                <span>Add Subcategory</span>
              </button>
            </div>
          </div>

          {/* Desktop Table Presentation */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-burgundy-950/80 uppercase font-bold text-[11px] tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Subcategory</th>
                  <th className="px-4 py-3.5">Main Category</th>
                  <th className="px-4 py-3.5">Metal Type</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-stone-500 text-sm">
                      Loading subcategories...
                    </td>
                  </tr>
                ) : filteredSubcategories.length > 0 ? (
                  filteredSubcategories.map((sub) => {
                    const pid = getCategoryParentId(sub);
                    const parent = allMainCategories.find((p) => p._id === pid);
                    const effectiveMetal = sub.metalType || parent?.metalType || 'GOLD';
                    const isSilver = effectiveMetal === 'SILVER';
                    const isCommon = effectiveMetal === 'ALL';

                    return (
                      <tr key={sub._id} className="hover:bg-[#FAF6F0]/60 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="font-serif font-bold text-sm text-burgundy-950 leading-snug">
                              {sub.name}
                            </span>
                            {sub.sku && (
                              <span className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 font-mono text-[11px] font-medium text-stone-600">
                                {sub.sku}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {parent ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-burgundy-50 border border-gold-300/80 text-burgundy-950 font-semibold text-xs">
                              {parent.name}
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded bg-red-50 text-red-700 text-xs font-semibold">
                              Unassigned
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {isCommon ? (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide bg-gold-100 text-gold-950 border border-gold-300">
                              All Metals
                            </span>
                          ) : isSilver ? (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide bg-slate-100 text-slate-800 border border-slate-300">
                              Silver
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide bg-amber-100 text-amber-900 border border-amber-300">
                              {effectiveMetal}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busyCategoryId === sub._id}
                            onClick={() => handleToggleActive(sub)}
                            title="Click to toggle public visibility"
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase transition-colors disabled:opacity-50 ${
                              sub.isActive
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                            }`}
                          >
                            {sub.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            <span>{sub.isActive ? 'Active' : 'Hidden'}</span>
                          </button>
                        </td>

                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewCategory(sub)}
                              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gold-400/80 bg-gold-50/80 hover:bg-gold-100 text-burgundy-900 transition-colors"
                              title="View Subcategory Preview"
                              aria-label={`View ${sub.name}`}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditSubcategoryModal(sub)}
                              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-burgundy-900/25 bg-burgundy-50 hover:bg-burgundy-100 text-burgundy-900 transition-colors"
                              title="Edit Subcategory"
                              aria-label={`Edit ${sub.name}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError(null);
                                setDeleteTarget(sub);
                              }}
                              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-600 transition-colors"
                              title="Delete Subcategory"
                              aria-label={`Delete ${sub.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-stone-600 text-sm">
                      {selectedParentFilter
                        ? 'No subcategories found under the selected category.'
                        : 'No subcategories created yet. Use "Add Subcategory" to create one.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Subcategories Cards (Minimal 2-section card + 3-dot action sheet + single Details sheet) */}
          <div className="block md:hidden space-y-2.5">
            {isLoading ? (
              <div className="bg-white rounded-xl border border-stone-200 p-6 text-center text-stone-600 text-sm">
                Loading subcategories...
              </div>
            ) : filteredSubcategories.length > 0 ? (
              filteredSubcategories.map((sub) => {
                const pid = getCategoryParentId(sub);
                const parent = allMainCategories.find((p) => p._id === pid);
                const effectiveMetal = sub.metalType || parent?.metalType || 'GOLD';
                const metalLabel =
                  effectiveMetal === 'ALL'
                    ? 'All Metals'
                    : effectiveMetal === 'SILVER'
                      ? 'Silver'
                      : effectiveMetal === 'GOLD'
                        ? 'Gold'
                        : effectiveMetal;
                const secondaryLine = [
                  metalLabel,
                  parent ? parent.name : 'Unassigned',
                ].join(' · ');

                return (
                  <div
                    key={sub._id}
                    className="bg-white border border-stone-200 rounded-xl p-3 space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-sans font-semibold text-[15px] text-burgundy-950 leading-snug break-words">
                          {sub.name}
                        </h4>
                        {sub.sku && (
                          <div className="text-[12px] font-medium text-stone-600 mt-0.5">
                            {sub.sku}
                          </div>
                        )}
                        <div className="text-[12.5px] text-stone-600 mt-0.5">
                          {secondaryLine}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setMobileActionItem({ category: sub, isSub: true })}
                        className="w-9 h-9 -mr-1 -mt-0.5 inline-flex items-center justify-center rounded-lg text-stone-600 hover:text-burgundy-950 hover:bg-stone-100 shrink-0"
                        aria-label={`Actions for ${sub.name}`}
                      >
                        <MoreVertical className="w-4.5 h-4.5" />
                      </button>
                    </div>

                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 text-[12.5px]">
                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          sub.isActive ? 'text-emerald-700' : 'text-stone-600'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            sub.isActive ? 'bg-emerald-500' : 'bg-stone-400'
                          }`}
                        />
                        <span>{sub.isActive ? 'Active' : 'Inactive'}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => setMobileDetailItem({ category: sub, isSub: true })}
                        className="min-h-[34px] inline-flex items-center gap-1 px-1.5 text-[13px] font-semibold text-burgundy-900 hover:text-gold-800"
                      >
                        <span>Details</span>
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white rounded-xl border border-stone-200 p-6 text-center text-stone-600 text-sm">
                {selectedParentFilter
                  ? 'No subcategories found under the selected category.'
                  : 'No subcategories created yet.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Three-Dot Action Menu Bottom Sheet */}
      {(() => {
        if (!mobileActionItem) return null;
        const { category: cat, isSub } = mobileActionItem;
        const assignedSubs = isSub ? [] : subcategoriesByParentMap.get(cat._id) || [];

        const actions: AdminSheetAction[] = [
          {
            key: 'preview',
            label: isSub ? 'View Subcategory' : 'View Category',
            icon: <Eye className="w-4 h-4" />,
            onClick: () => setPreviewCategory(cat),
          },
          {
            key: 'edit',
            label: isSub ? 'Edit Subcategory' : 'Edit Category',
            icon: <Edit2 className="w-4 h-4" />,
            onClick: () => (isSub ? openEditSubcategoryModal(cat) : openEditModal(cat)),
          },
          ...(!isSub && assignedSubs.length > 0
            ? [
                {
                  key: 'view-subs',
                  label: `View Subcategories (${assignedSubs.length})`,
                  icon: <ArrowRight className="w-4 h-4" />,
                  onClick: () => {
                    setSelectedParentFilter(cat._id);
                    setViewMode('subcategories');
                  },
                },
              ]
            : []),
          ...(!isSub
            ? [
                {
                  key: 'add-sub',
                  label: 'Add Subcategory',
                  icon: <Plus className="w-4 h-4" />,
                  onClick: () => openCreateSubcategoryModal(cat._id),
                },
              ]
            : []),
          {
            key: 'toggle',
            label: cat.isActive ? 'Mark Inactive' : 'Mark Active',
            icon: cat.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />,
            disabled: busyCategoryId === cat._id,
            onClick: () => handleToggleActive(cat),
          },
          {
            key: 'delete',
            label: isSub ? 'Delete Subcategory' : 'Delete Category',
            icon: <Trash2 className="w-4 h-4" />,
            destructive: true,
            onClick: () => {
              setDeleteError(null);
              setDeleteTarget(cat);
            },
          },
        ];

        return (
          <AdminMobileActionSheet
            open={true}
            onClose={() => setMobileActionItem(null)}
            title={cat.name}
            subtitle={cat.sku || (isSub ? 'Subcategory' : 'Main Category')}
            actions={actions}
          />
        );
      })()}

      {/* Mobile Consolidated Category/Subcategory Details Sheet */}
      {(() => {
        if (!mobileDetailItem) return null;
        const { category: cat, isSub } = mobileDetailItem;
        const pid = isSub ? getCategoryParentId(cat) : null;
        const parent = pid ? allMainCategories.find((p) => p._id === pid) : null;
        const effectiveMetal = (isSub ? cat.metalType || parent?.metalType : cat.metalType) || 'GOLD';
        const metalLabel =
          effectiveMetal === 'ALL'
            ? 'All Metals'
            : effectiveMetal === 'SILVER'
              ? 'Silver'
              : effectiveMetal === 'GOLD'
                ? 'Gold'
                : effectiveMetal;
        const assignedSubs = isSub ? [] : subcategoriesByParentMap.get(cat._id) || [];

        const rows: AdminSheetDetailRow[] = [
          { label: 'Code / SKU', value: cat.sku || '—' },
          { label: 'Metal Type', value: metalLabel },
          {
            label: 'Status',
            value: (
              <span className={cat.isActive ? 'text-emerald-700' : 'text-stone-600'}>
                {cat.isActive ? 'Active' : 'Inactive'}
              </span>
            ),
          },
          ...(isSub
            ? [
                {
                  label: 'Parent Category',
                  value: parent ? parent.name : 'Unassigned',
                },
              ]
            : [
                {
                  label: 'Subcategories',
                  value:
                    assignedSubs.length > 0
                      ? assignedSubs.map((s) => s.name).join(', ')
                      : 'None yet',
                },
              ]),
        ];

        return (
          <AdminMobileDetailsSheet
            open={true}
            onClose={() => setMobileDetailItem(null)}
            title={cat.name}
            subtitle={isSub ? 'Subcategory Details' : 'Category Details'}
            rows={rows}
            footer={
              <>
                {!isSub && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = cat._id;
                      setMobileDetailItem(null);
                      openCreateSubcategoryModal(targetId);
                    }}
                    className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-semibold"
                  >
                    + Add Subcategory
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const target = cat;
                    setMobileDetailItem(null);
                    if (isSub) {
                      openEditSubcategoryModal(target);
                    } else {
                      openEditModal(target);
                    }
                  }}
                  className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-burgundy-900 text-gold-200 text-xs font-semibold"
                >
                  Edit {isSub ? 'Subcategory' : 'Category'}
                </button>
              </>
            }
          />
        );
      })()}

      {/* Add / Edit Category Modal with Live Storefront Preview */}
      {isModalOpen && (
        <AdminModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto bg-charcoal-950/70 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full sm:max-w-3xl bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-gold-500/40 overflow-hidden sm:my-auto max-h-[94dvh] sm:max-h-[94vh] flex flex-col animate-modal-enter">
            <div className="bg-burgundy-900 text-gold-100 p-4 sm:p-5 border-b border-gold-600/40 flex items-center justify-between shrink-0">
              <h2 className="font-serif font-bold text-lg text-gold-100">
                {editingCategory ? 'Edit Category' : 'Create New Category'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setModalError(null);
                  setIsModalOpen(false);
                }}
                className="text-gold-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              ref={modalFormRef}
              onSubmit={handleSubmit(onSubmit)}
              className="p-5 sm:p-6 overflow-y-auto text-xs grid grid-cols-1 md:grid-cols-12 gap-6"
            >
              <div className="md:col-span-7 space-y-4">
                {modalError && (
                  <div
                    role="alert"
                    className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-xl flex items-start justify-between gap-2"
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span className="font-medium leading-relaxed">{modalError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalError(null)}
                      className="text-red-500 hover:text-red-800 shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      {...register('name', {
                        onChange: (e) => {
                          if (!editingCategory && !isSkuManual) {
                            requestAutoCategorySku(e.target.value);
                          }
                        },
                      })}
                      placeholder="e.g. Heritage Temple Collections"
                      className="w-full p-2.5 border rounded-lg outline-none focus:border-gold-500"
                    />
                    {errors.name && <p className="text-red-600 mt-1">{errors.name.message}</p>}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-semibold uppercase text-stone-700">
                        Category Code (SKU)
                      </label>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          isSkuManual
                            ? 'bg-stone-100 text-stone-600'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {isSkuManual ? 'Custom' : 'Auto-Generated'}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        {...register('sku', {
                          onChange: (e) => {
                            const upper = String(e.target.value || '').toUpperCase();
                            setValue('sku', upper, { shouldDirty: true });
                            setIsSkuManual(upper.trim().length > 0);
                          },
                        })}
                        placeholder="Auto-generated (e.g. SRJ-CAT-NCK)"
                        className="flex-1 min-w-0 p-2.5 border rounded-lg font-mono uppercase outline-none focus:border-gold-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setIsSkuManual(false);
                          requestAutoCategorySku(watchedName || '', editingCategory?._id);
                        }}
                        title="Auto-generate Category SKU"
                        className="px-2.5 py-2 border border-stone-200 rounded-lg text-burgundy-900 hover:bg-gold-50 shrink-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {errors.sku && <p className="text-red-600 mt-1">{errors.sku.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-stone-700 mb-1">
                    Metal Group
                  </label>
                  <select
                    {...register('metalType')}
                    className="w-full p-2.5 border rounded-lg outline-none bg-white focus:border-gold-500 font-medium text-stone-800"
                  >
                    <option value="ALL">Common / All Metals (Gold, Silver, Platinum)</option>
                    <option value="GOLD">Gold</option>
                    <option value="SILVER">Silver</option>
                    <option value="PLATINUM">Platinum</option>
                    <option value="DIAMOND">Diamond</option>
                  </select>
                </div>

                <ImageDropzone
                  label="Category Cover Image (Cloudinary Upload)"
                  value={watchedImageUrl}
                  publicId={watchedPublicId}
                  onChange={(url) =>
                    setValue('imageUrl', url, { shouldValidate: true, shouldDirty: true, shouldTouch: true })
                  }
                  onPublicIdChange={(pid) =>
                    setValue('imagePublicId', pid, { shouldValidate: true, shouldDirty: true, shouldTouch: true })
                  }
                  uploadFolder="categories"
                  helperText="Upload PNG/JPG/WEBP (max 10MB) to Cloudinary or paste a hosted image URL"
                />

                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register('isActive')} className="w-4 h-4 rounded text-burgundy-900 focus:ring-gold-500" />
                    <span className="font-semibold text-stone-700">Published / Active</span>
                  </label>
                </div>
              </div>

              {/* Right Column: Live Storefront Card Preview */}
              <div className="md:col-span-5 bg-[#FAF4EA] rounded-2xl border border-[#DEC48C] p-4 flex flex-col justify-start space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#A4792B]">
                    Storefront Card Preview
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      livePreviewCategory.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {livePreviewCategory.isActive ? 'Visible on Home' : 'Draft / Hidden'}
                  </span>
                </div>

                <div className="max-w-[200px] mx-auto py-1">
                  <CategoryCard category={livePreviewCategory} previewOnly />
                </div>

                <div className="text-[10px] text-stone-500 border-t border-[#E6D6B5] pt-2.5 space-y-1">
                  <p>
                    <strong>Category SKU:</strong>{' '}
                    <span className="font-mono text-burgundy-900">
                      {watchedSku || 'Auto-generated on save'}
                    </span>
                  </p>
                  <p>
                    Public storefront links are managed automatically by the system.
                  </p>
                </div>
              </div>

              {modalError && (
                <div className="md:col-span-12 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span className="font-medium">{modalError}</span>
                </div>
              )}

              <div className="md:col-span-12 pt-4 border-t border-stone-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setIsModalOpen(false);
                  }}
                  className="px-4 py-2 border rounded-lg text-stone-700 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-burgundy-900 text-gold-200 rounded-lg font-bold shadow-md hover:bg-burgundy-800 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingCategory ? 'Update Category' : 'Publish Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </AdminModalPortal>
      )}

      {/* Standalone Row Preview Modal */}
      {previewCategory && (
        <AdminModalPortal>
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-charcoal-950/70 backdrop-blur-sm animate-fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewCategory(null);
            }}
          >
            <div className="w-full max-w-sm bg-[#FAF4EA] rounded-2xl border border-[#C99B3B] shadow-2xl overflow-hidden animate-modal-enter">
              <div className="bg-burgundy-900 text-gold-100 px-5 py-3.5 flex items-center justify-between">
                <span className="font-serif font-bold text-sm">Category Homepage Preview</span>
                <button type="button" onClick={() => setPreviewCategory(null)} className="text-gold-300 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="max-w-[220px] mx-auto">
                  <CategoryCard category={previewCategory} previewOnly />
                </div>
                {previewCategory.description && (
                  <p className="text-xs text-[#5C3D35] text-center">{previewCategory.description}</p>
                )}
                <div className="text-[11px] text-stone-600 bg-white/75 rounded-lg p-3 border border-[#E6D6B5] space-y-1">
                  <p><strong>Status:</strong> {previewCategory.isActive ? 'Published on Public Site' : 'Hidden from Public Site'}</p>
                  {previewCategory.imagePublicId && (
                    <p className="truncate"><strong>Cloudinary ID:</strong> {previewCategory.imagePublicId}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </AdminModalPortal>
      )}

      {/* Create / Edit Subcategory Modal */}
      {isSubcatModalOpen && (
        <AdminModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto bg-charcoal-950/70 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-gold-500/40 overflow-hidden sm:my-auto max-h-[92dvh] overflow-y-auto animate-modal-enter">
              <div className="bg-burgundy-900 text-gold-100 p-4 sm:p-5 border-b border-gold-600/40 flex items-center justify-between">
                <div>
                  <h2 className="font-serif font-bold text-lg text-gold-100">
                    {editingSubcategory ? 'Edit Subcategory' : 'Create New Subcategory'}
                  </h2>
                  <p className="text-[11px] text-gold-300/80 mt-0.5">
                    {editingSubcategory
                      ? 'Update subcategory name or reassign it to another main category.'
                      : 'Assign a new subcategory to an existing active main category.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubcatError(null);
                    setIsSubcatModalOpen(false);
                    setEditingSubcategory(null);
                  }}
                  className="text-gold-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubcategorySubmit} className="p-5 sm:p-6 space-y-4 text-xs">
                {subcatError && (
                  <div
                    role="alert"
                    className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-xl flex items-start justify-between gap-2"
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span className="font-medium leading-relaxed">{subcatError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubcatError(null)}
                      className="text-red-500 hover:text-red-800 shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div>
                  <label className="block font-semibold uppercase text-stone-700 mb-1">
                    Subcategory Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={subcatName}
                    onChange={(e) => setSubcatName(e.target.value)}
                    placeholder="Enter subcategory name (e.g. Long, Short, Bracelet, Antique)"
                    className="w-full p-2.5 border rounded-lg outline-none focus:border-gold-500 font-medium text-stone-800"
                  />
                  <p className="text-[10px] text-stone-400 mt-1">
                    Manually typed subcategory name for jewellery classification.
                  </p>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-stone-700 mb-1">
                    Select Category *
                  </label>
                  <select
                    required
                    value={subcatParentId}
                    onChange={(e) => setSubcatParentId(e.target.value)}
                    className="w-full p-2.5 border rounded-lg outline-none bg-white focus:border-gold-500 font-medium text-stone-800"
                  >
                    <option value="">Select Main Category</option>
                    {mainCategories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} {c.metalType === 'ALL' ? '(Common • All Metals)' : `(${c.metalType || 'GOLD'})`}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-stone-400 mt-1">
                    This subcategory will appear only under the selected main category.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
                  <button
                    type="button"
                    disabled={isSubcatSubmitting}
                    onClick={() => {
                      setSubcatError(null);
                      setIsSubcatModalOpen(false);
                      setEditingSubcategory(null);
                    }}
                    className="px-4 py-2 border rounded-xl text-stone-600 hover:bg-stone-50 font-medium text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubcatSubmitting || !subcatName.trim() || !subcatParentId}
                    className="px-5 py-2.5 rounded-xl bg-brand-maroon-gradient text-gold-200 font-bold uppercase tracking-wider text-xs shadow-md hover:opacity-95 disabled:opacity-50"
                  >
                    {isSubcatSubmitting
                      ? 'Saving...'
                      : editingSubcategory
                      ? 'Update Subcategory'
                      : 'Create Subcategory'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </AdminModalPortal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <AdminModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-charcoal-950/70 backdrop-blur-sm animate-fade-in">
            <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border border-red-200 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto animate-modal-enter">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-burgundy-950">
                    {Boolean(deleteTarget.parentCategoryId || deleteTarget.parentCategory)
                      ? `Delete Subcategory "${deleteTarget.name}"?`
                      : `Delete Category "${deleteTarget.name}"?`}
                  </h3>
                  <p className="text-xs text-stone-600 mt-1">
                    {Boolean(deleteTarget.parentCategoryId || deleteTarget.parentCategory)
                      ? 'This removes the subcategory from selection dropdowns. Deletion is blocked if active jewellery products are currently assigned to it.'
                      : 'This removes the category from the public website carousel and catalogue. Deletion is blocked if active jewellery products or subcategories still belong to it.'}
                  </p>
                </div>
              </div>

              {deleteError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                  {deleteError}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteTarget(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold border border-stone-300 rounded-lg text-stone-700 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>
        </AdminModalPortal>
      )}
    </div>
  );
};
