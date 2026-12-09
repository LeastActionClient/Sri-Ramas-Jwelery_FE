import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  X,
  ArrowUp,
  ArrowDown,
  AlertCircle,
  RefreshCw,
  Upload,
  Film,
  Image as ImageIcon,
  Star,
  Loader2,
  ClipboardPaste,
  Copy,
  Check,
  RotateCcw,
  Info,
  Filter,
  MoreVertical,
  Globe
} from 'lucide-react';
import { productsApi, ProductAdminPayload } from '@/services/api/products.api';
import { categoriesApi } from '@/services/api/categories.api';
import {
  mediaApi,
  METAL_STUDIO_SPECS,
  STUDIO_METAL_TYPES,
  StudioMetalType
} from '@/services/api/media.api';
import { ProductCard } from '@/components/customer/ProductCard';
import { AdminModalPortal } from '@/components/admin/AdminModalPortal';
import { AdminDetailsPopover } from '@/components/admin/AdminDetailsPopover';
import {
  AdminMobileActionSheet,
  AdminMobileDetailsSheet,
  AdminSheetAction,
  AdminSheetDetailRow
} from '@/components/admin/AdminMobileSheet';
import { Product } from '@/types';
import { generateLocalProductSkuPreview } from '@/utils/sku';
import { extractApiErrorMessage } from '@/utils/apiError';
import { formatWeight } from '@/utils/weight';

const formatMetalTitle = (metal?: string | null): string => {
  if (!metal) return 'Gold';
  const upper = metal.toUpperCase();
  if (upper === 'GOLD') return 'Gold';
  if (upper === 'SILVER') return 'Silver';
  if (upper === 'PLATINUM') return 'Platinum';
  if (upper === 'DIAMOND') return 'Diamond';
  return metal.charAt(0).toUpperCase() + metal.slice(1).toLowerCase();
};

const formatClassificationLabel = (classification?: string | null): string => {
  if (!classification) return '';
  const upper = classification.toUpperCase();
  if (upper === 'BRIDAL') return 'Bridal';
  if (upper === 'TRADITIONAL') return 'Traditional';
  if (upper === 'DAILY_WEAR') return 'Daily Wear';
  return classification
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const formatWastageNumber = (value: number): string => `${Number(value.toFixed(2))}%`;

const computeWeightValidationError = (grossStr: string, netStr: string): string | null => {
  const gross = grossStr.trim().length > 0 ? Number(grossStr) : null;
  const net = netStr.trim().length > 0 ? Number(netStr) : null;
  if (gross !== null && (!Number.isFinite(gross) || gross <= 0)) {
    return 'Gross weight must be greater than 0 g, or leave the field blank.';
  }
  if (net !== null && (!Number.isFinite(net) || net <= 0)) {
    return 'Net metal weight must be greater than 0 g, or leave the field blank.';
  }
  if (gross !== null && net !== null && net > gross) {
    return `Net metal weight (${net} g) cannot exceed gross weight (${gross} g). Reduce Net Weight or increase/clear Gross Weight.`;
  }
  return null;
};

export interface ProductMediaItem {
  url: string;
  publicId?: string;
  mediaType: 'IMAGE' | 'VIDEO';
  isPrimary: boolean;
}

interface ProductFormState {
  name: string;
  sku: string;
  categoryId: string;
  subcategoryId: string;
  classification: 'BRIDAL' | 'TRADITIONAL' | 'DAILY_WEAR' | '';
  metalType: 'GOLD' | 'SILVER' | 'PLATINUM' | 'DIAMOND';
  purity: string;
  jewelleryType: string;
  grossWeightGrams: string;
  netMetalWeightGrams: string;
  stoneWeightGrams: string;
  stoneDetails: string;
  gemstone: string;
  design: string;
  gender: 'WOMEN' | 'MEN' | 'UNISEX' | 'KIDS';
  occasion: string;
  huid: string;
  hallmarkStatus: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  stockStatus: 'IN_STOCK' | 'MADE_TO_ORDER' | 'OUT_OF_STOCK';
  description: string;
  actualWastagePercent: string;
  offerWastagePercent: string;
  stockQuantity: string;
  mediaItems: ProductMediaItem[];
  makingChargeType: 'PER_GRAM' | 'PERCENTAGE' | 'FIXED_AMOUNT';
  makingChargeValue: string;
  wastageValue: string;
  visibility: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
  // Diamond 4Cs and Attributes
  diamondCut: string;
  diamondColor: string;
  diamondClarity: string;
  diamondShape: string;
  diamondCaratWeight: string;
  diamondTotalCaratWeight: string;
  diamondStoneCount: string;
  diamondCertification: string;
  diamondSettingType: string;
}

const createEmptyProductForm = (defaultCategoryId = ''): ProductFormState => ({
  name: '',
  sku: '',
  categoryId: defaultCategoryId,
  subcategoryId: '',
  classification: 'TRADITIONAL',
  metalType: 'GOLD',
  purity: '22K',
  jewelleryType: '',
  grossWeightGrams: '',
  netMetalWeightGrams: '',
  stoneWeightGrams: '',
  stoneDetails: '',
  gemstone: '',
  design: '',
  gender: 'WOMEN',
  occasion: '',
  huid: '',
  hallmarkStatus: true,
  isNewArrival: false,
  isFeatured: false,
  stockStatus: 'IN_STOCK',
  description: '',
  actualWastagePercent: '',
  offerWastagePercent: '',
  stockQuantity: '1',
  mediaItems: [],
  makingChargeType: 'PER_GRAM',
  makingChargeValue: '0',
  wastageValue: '0',
  visibility: 'PUBLISHED',
  diamondCut: '',
  diamondColor: '',
  diamondClarity: '',
  diamondShape: '',
  diamondCaratWeight: '',
  diamondTotalCaratWeight: '',
  diamondStoneCount: '',
  diamondCertification: '',
  diamondSettingType: ''
});

export const ProductManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState('');
  const [metalFilter, setMetalFilter] = useState<'ALL' | StudioMetalType>('ALL');
  const [mobileFilterDrawerOpen, setMobileFilterDrawerOpen] = useState(false);
  const [draftCategoryFilter, setDraftCategoryFilter] = useState('');
  const [draftVisibilityFilter, setDraftVisibilityFilter] = useState('');
  const [draftMetalFilter, setDraftMetalFilter] = useState<'ALL' | StudioMetalType>('ALL');
  const [mobileActionItem, setMobileActionItem] = useState<{ product: Product; index: number } | null>(null);
  const [mobileDetailProduct, setMobileDetailProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [formState, setFormState] = useState<ProductFormState>(createEmptyProductForm());
  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [isDraggingMedia, setIsDraggingMedia] = useState(false);
  const [copiedMediaIndex, setCopiedMediaIndex] = useState<number | null>(null);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaTypeInput, setMediaTypeInput] = useState<'IMAGE' | 'VIDEO'>('IMAGE');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSkuManual, setIsSkuManual] = useState(false);
  const isSkuManualRef = useRef(false);
  const skuReqSeqRef = useRef(0);
  const modalFormRef = useRef<HTMLFormElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', searchTerm, categoryFilter, visibilityFilter],
    queryFn: () =>
      productsApi.adminGetProducts({
        search: searchTerm || undefined,
        categoryId: categoryFilter || undefined,
        visibility: visibilityFilter || undefined,
        limit: 100
      })
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: categoriesApi.adminGetCategories
  });

  const eligibleCategories = useMemo(
    () => categories.filter((c) => c.isActive),
    [categories]
  );

  const mainCategories = useMemo(
    () => eligibleCategories.filter((c) => !c.parentCategoryId && !c.parentCategory),
    [eligibleCategories]
  );

  const availableSubcategories = useMemo(() => {
    if (!formState.categoryId) return [];
    return eligibleCategories.filter((c) => {
      const pId =
        c.parentCategoryId ||
        (typeof c.parentCategory === 'string'
          ? c.parentCategory
          : (c.parentCategory as any)?._id);
      return pId === formState.categoryId;
    });
  }, [eligibleCategories, formState.categoryId]);

  const sortedProducts = useMemo(
    () =>
      [...(data?.products || [])].sort(
        (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
      ),
    [data?.products]
  );

  const products = useMemo(() => {
    return sortedProducts.filter((p) => {
      if (metalFilter !== 'ALL' && p.metal?.metalType !== metalFilter) {
        return false;
      }
      return true;
    });
  }, [sortedProducts, metalFilter]);

  const invalidateProductQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['homepage'] });
  };

  const requestAutoProductSku = (categoryId?: string) => {
    const selectedCat = eligibleCategories.find((c) => c._id === categoryId);
    const localPreview = selectedCat
      ? generateLocalProductSkuPreview(
          selectedCat,
          sortedProducts.map((p) => p.sku)
        )
      : '';

    setFormState((prev) => ({
      ...prev,
      ...(categoryId !== undefined ? { categoryId, subcategoryId: '' } : {}),
      sku: localPreview,
    }));

    if (!categoryId) return;
    const reqSeq = ++skuReqSeqRef.current;
    void productsApi
      .adminGenerateSku(categoryId)
      .then((serverSku) => {
        if (skuReqSeqRef.current === reqSeq && !isSkuManualRef.current && serverSku) {
          setFormState((prev) => ({ ...prev, sku: serverSku }));
        }
      })
      .catch(() => {
        // Keep optimistic local preview SKU if network preview fails
      });
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setErrorMsg(null);
    setModalError(null);
    setIsSkuManual(false);
    isSkuManualRef.current = false;
    const initialCat = mainCategories[0];
    const initialMetal = (initialCat?.metalType === 'SILVER' ? 'SILVER' : 'GOLD') as any;
    const initialPurity = initialMetal === 'SILVER' ? '925' : '22K';
    const initialPreviewSku = initialCat
      ? generateLocalProductSkuPreview(
          initialCat,
          sortedProducts.map((p) => p.sku)
        )
      : '';
    setFormState({
      ...createEmptyProductForm(initialCat?._id || ''),
      metalType: initialMetal,
      purity: initialPurity,
      sku: initialPreviewSku
    });
    setIsModalOpen(true);
    if (initialCat?._id) {
      requestAutoProductSku(initialCat._id);
    }
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setErrorMsg(null);
    setModalError(null);
    setIsSkuManual(true);
    isSkuManualRef.current = true;

    // Collect all media items: images & videos
    const mediaItems: ProductMediaItem[] = [];
    const images = product.images || [];
    images.forEach((img, idx) => {
      mediaItems.push({
        url: img.url,
        publicId: img.publicId || product.imagePublicIds?.[idx],
        mediaType: 'IMAGE',
        isPrimary: Boolean(img.isPrimary || idx === 0)
      });
    });

    const videos = product.videos || [];
    videos.forEach((vid, idx) => {
      mediaItems.push({
        url: vid,
        publicId: product.videoPublicIds?.[idx],
        mediaType: 'VIDEO',
        isPrimary: false
      });
    });

    // If media array exists with specific flags
    if (Array.isArray(product.media) && product.media.length > 0) {
      const explicitMedia: ProductMediaItem[] = product.media.map((m: any, idx: number) => ({
        url: m.url,
        publicId: m.publicId,
        mediaType: m.type === 'VIDEO' ? 'VIDEO' : 'IMAGE',
        isPrimary: Boolean(m.isPrimary || (idx === 0 && m.type !== 'VIDEO'))
      }));
      if (explicitMedia.length > 0) {
        mediaItems.length = 0;
        mediaItems.push(...explicitMedia);
      }
    }

    const dDetails =
      product.metalDetails?.diamondDetails ||
      product.metalDetails?.diamond ||
      (product.categoryAttributes as any) ||
      {};

    const savedCategoryId =
      typeof product.categoryId === 'object' && product.categoryId
        ? (product.categoryId as any)._id
        : (product.categoryId || product.category?._id || '');

    const savedSubcategoryId =
      typeof product.subcategoryId === 'object' && product.subcategoryId
        ? (product.subcategoryId as any)._id
        : (product.subcategoryId || product.subcategory?._id || '');

    setFormState({
      name: product.name || product.title || '',
      sku: product.sku || '',
      categoryId: savedCategoryId,
      subcategoryId: savedSubcategoryId,
      classification: ((product.classification || product.collectionType || '') as any),
      metalType: (product.metalType || product.metal?.metalType || 'GOLD') as any,
      purity: product.purity || product.metal?.purity || '',
      jewelleryType: String(product.categoryAttributes?.jewelleryType || product.categoryAttributes?.productType || ''),
      grossWeightGrams:
        product.grossWeightGrams && product.grossWeightGrams > 0
          ? String(product.grossWeightGrams)
          : '',
      netMetalWeightGrams:
        product.netMetalWeightGrams && product.netMetalWeightGrams > 0
          ? String(product.netMetalWeightGrams)
          : '',
      stoneWeightGrams:
        product.stoneWeightGrams && Number(product.stoneWeightGrams) > 0
          ? String(product.stoneWeightGrams)
          : '',
      stoneDetails: String(product.categoryAttributes?.stoneDetails || product.categoryAttributes?.stones || ''),
      gemstone: String(product.categoryAttributes?.gemstone || product.categoryAttributes?.gemstones || ''),
      design: String(product.categoryAttributes?.design || product.categoryAttributes?.designDetails || ''),
      gender: (product.gender as any) || 'WOMEN',
      occasion: Array.isArray(product.occasion) ? product.occasion.join(', ') : '',
      huid: product.huid || '',
      hallmarkStatus: product.hallmarkStatus ?? true,
      isNewArrival: Boolean(product.isNewArrival),
      isFeatured: Boolean(product.isFeatured),
      stockStatus: ((product.stockStatus || 'IN_STOCK') as any),
      description: product.description || '',
      actualWastagePercent: product.actualWastagePercent != null ? String(product.actualWastagePercent) : '',
      offerWastagePercent: product.offerWastagePercent != null ? String(product.offerWastagePercent) : '',
      stockQuantity: product.stockQuantity != null ? String(product.stockQuantity) : '1',
      mediaItems,
      makingChargeType:
        product.makingCharges?.chargeType === 'FLAT'
          ? 'FIXED_AMOUNT'
          : (product.makingCharges?.chargeType as any) || 'PER_GRAM',
      makingChargeValue: String(product.makingCharges?.value ?? 0),
      wastageValue: String(product.wastagePercentage ?? 0),
      visibility: (product.visibility as any) || 'PUBLISHED',
      diamondCut: String(dDetails.cut || dDetails.diamondCut || ''),
      diamondColor: String(dDetails.color || dDetails.diamondColor || ''),
      diamondClarity: String(dDetails.clarity || dDetails.diamondClarity || ''),
      diamondShape: String(dDetails.shape || dDetails.diamondShape || ''),
      diamondCaratWeight: dDetails.caratWeight != null ? String(dDetails.caratWeight) : '',
      diamondTotalCaratWeight: dDetails.totalCaratWeight != null ? String(dDetails.totalCaratWeight) : '',
      diamondStoneCount: dDetails.stoneCount != null ? String(dDetails.stoneCount) : '',
      diamondCertification: String(dDetails.certification || dDetails.diamondCertification || product.certification?.agency || ''),
      diamondSettingType: String(dDetails.settingType || dDetails.diamondSettingType || '')
    });
    setIsModalOpen(true);
  };

  const processUploadFiles = async (files: (File | Blob)[], defaultNamePrefix = 'product-media') => {
    if (!files || files.length === 0) return;

    setUploadingMedia(true);
    setModalError(null);

    try {
      const newItems: ProductMediaItem[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isVideo = file.type.startsWith('video/') || ((file as any).name && /\.(mp4|webm|mov)$/i.test((file as any).name));
        const isImage = file.type.startsWith('image/') || ((file as any).name && /\.(png|jpe?g|webp|gif|svg)$/i.test((file as any).name));

        if (!isVideo && !isImage) {
          throw new Error(`Unsupported file type: ${(file as any).name || 'media'}. Only images and videos are supported.`);
        }

        const fileName = (file as any).name || `${defaultNamePrefix}-${Date.now()}-${i}`;
        const uploaded = await mediaApi.uploadImageToCloudinary(
          file,
          'products',
          fileName
        );

        const hasExistingPrimaryImage = formState.mediaItems.some(
          (m) => m.mediaType === 'IMAGE' && m.isPrimary
        );

        newItems.push({
          url: uploaded.secureUrl,
          publicId: uploaded.publicId,
          mediaType: isVideo ? 'VIDEO' : 'IMAGE',
          isPrimary: !isVideo && !hasExistingPrimaryImage && newItems.length === 0
        });
      }

      setFormState((prev) => ({
        ...prev,
        mediaItems: [...prev.mediaItems, ...newItems]
      }));
      setFeedbackMsg(`Successfully uploaded ${newItems.length} media item(s) to Cloudinary.`);
    } catch (err: any) {
      setModalError(err.message || 'Failed to upload media files.');
    } finally {
      setUploadingMedia(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await processUploadFiles(Array.from(files));
  };

  const handlePasteProductMediaFromClipboard = async () => {
    if (!navigator.clipboard) {
      setFeedbackMsg('Press Ctrl+V to paste your copied image.');
      return;
    }

    try {
      if (typeof navigator.clipboard.read === 'function') {
        try {
          const items = await navigator.clipboard.read();
          const pastedBlobs: Blob[] = [];

          for (const item of items) {
            const mediaType = item.types.find((t) => t.startsWith('image/') || t.startsWith('video/'));
            if (mediaType) {
              const blob = await item.getType(mediaType);
              if (blob) pastedBlobs.push(blob);
            }
          }

          if (pastedBlobs.length > 0) {
            await processUploadFiles(pastedBlobs, 'clipboard-image');
            return;
          }

          // Check for URL in text/plain
          for (const item of items) {
            if (item.types.includes('text/plain')) {
              const textBlob = await item.getType('text/plain');
              const text = (await textBlob.text()).trim();
              if (/^https?:\/\//i.test(text) || text.startsWith('data:')) {
                const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(text);
                const hasExistingPrimary = formState.mediaItems.some((m) => m.mediaType === 'IMAGE' && m.isPrimary);
                setFormState((prev) => ({
                  ...prev,
                  mediaItems: [
                    ...prev.mediaItems,
                    { url: text, mediaType: isVideo ? 'VIDEO' : 'IMAGE', isPrimary: !isVideo && !hasExistingPrimary }
                  ]
                }));
                setFeedbackMsg('Media link pasted from clipboard.');
                return;
              }
            }
          }
        } catch {
          // Fall through to readText
        }
      }

      if (typeof navigator.clipboard.readText === 'function') {
        const text = (await navigator.clipboard.readText()).trim();
        if (/^https?:\/\//i.test(text) || text.startsWith('data:')) {
          const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(text);
          const hasExistingPrimary = formState.mediaItems.some((m) => m.mediaType === 'IMAGE' && m.isPrimary);
          setFormState((prev) => ({
            ...prev,
            mediaItems: [
              ...prev.mediaItems,
              { url: text, mediaType: isVideo ? 'VIDEO' : 'IMAGE', isPrimary: !isVideo && !hasExistingPrimary }
            ]
          }));
          setFeedbackMsg('Media link pasted from clipboard.');
          return;
        }
      }

      setModalError('No image or media found in clipboard. Copy an image (Right-click → Copy image or Win+Shift+S), then press Ctrl+V or click Paste Copied Image.');
    } catch {
      setModalError('Clipboard access was blocked. Click inside the form and press Ctrl+V to paste.');
    }
  };

  const handleCopyProductMediaUrl = async (url: string, index: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(url);
      setCopiedMediaIndex(index);
      setFeedbackMsg('Product image URL copied to clipboard.');
      setTimeout(() => setCopiedMediaIndex(null), 2000);
    } catch {
      setModalError('Unable to copy image URL to clipboard.');
    }
  };

  const handleMediaDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingMedia(true);
  };

  const handleMediaDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingMedia(false);
  };

  const handleMediaDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingMedia(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) {
      await processUploadFiles(files);
    }
  };

  // Window-level Ctrl+V listener while product modal is open
  React.useEffect(() => {
    if (!isModalOpen) return;

    const handleWindowPaste = (e: ClipboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName) || activeEl.isContentEditable)
      ) {
        return;
      }

      const items = Array.from(e.clipboardData?.items || []);
      const pastedFiles: File[] = [];
      for (const item of items) {
        if (item.kind === 'file' && (item.type.startsWith('image/') || item.type.startsWith('video/'))) {
          const file = item.getAsFile();
          if (file) pastedFiles.push(file);
        }
      }

      if (pastedFiles.length > 0) {
        e.preventDefault();
        processUploadFiles(pastedFiles, 'clipboard-image');
        return;
      }

      const text = e.clipboardData?.getData('text')?.trim();
      if (text && (/^https?:\/\//i.test(text) || text.startsWith('data:'))) {
        e.preventDefault();
        const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(text);
        const hasExistingPrimary = formState.mediaItems.some((m) => m.mediaType === 'IMAGE' && m.isPrimary);
        setFormState((prev) => ({
          ...prev,
          mediaItems: [
            ...prev.mediaItems,
            { url: text, mediaType: isVideo ? 'VIDEO' : 'IMAGE', isPrimary: !isVideo && !hasExistingPrimary }
          ]
        }));
        setFeedbackMsg('Media link pasted from clipboard.');
      }
    };

    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [isModalOpen, formState.mediaItems]);

  const handleAddMediaUrl = () => {
    const trimmed = mediaUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setModalError('Please enter a valid HTTP or HTTPS media URL.');
      return;
    }

    const hasExistingPrimary = formState.mediaItems.some(
      (m) => m.mediaType === 'IMAGE' && m.isPrimary
    );

    const newItem: ProductMediaItem = {
      url: trimmed,
      mediaType: mediaTypeInput,
      isPrimary: mediaTypeInput === 'IMAGE' && !hasExistingPrimary
    };

    setFormState((prev) => ({
      ...prev,
      mediaItems: [...prev.mediaItems, newItem]
    }));
    setMediaUrlInput('');
  };

  const handleRemoveMedia = (index: number) => {
    setFormState((prev) => {
      const updated = [...prev.mediaItems];
      const removed = updated.splice(index, 1)[0];
      if (removed?.isPrimary) {
        const nextImg = updated.find((m) => m.mediaType === 'IMAGE');
        if (nextImg) nextImg.isPrimary = true;
      }
      return { ...prev, mediaItems: updated };
    });
  };

  const handleSetPrimaryMedia = (index: number) => {
    setFormState((prev) => {
      const updated = prev.mediaItems.map((m, idx) => ({
        ...m,
        isPrimary: idx === index && m.mediaType === 'IMAGE'
      }));
      return { ...prev, mediaItems: updated };
    });
  };

  const livePreviewProduct: Product = useMemo(() => {
    const selectedCategory = categories.find((c) => c._id === formState.categoryId);
    const gross = formState.grossWeightGrams ? Number(formState.grossWeightGrams) : null;
    const net = formState.netMetalWeightGrams ? Number(formState.netMetalWeightGrams) : null;

    const primaryMedia = formState.mediaItems.find((m) => m.mediaType === 'IMAGE' && m.isPrimary) ||
      formState.mediaItems.find((m) => m.mediaType === 'IMAGE');

    const images = formState.mediaItems
      .filter((m) => m.mediaType === 'IMAGE')
      .map((m) => ({
        url: m.url,
        isPrimary: m.isPrimary,
        publicId: m.publicId
      }));

    const videos = formState.mediaItems
      .filter((m) => m.mediaType === 'VIDEO')
      .map((m) => m.url);

    return {
      _id: editingProduct?._id || 'preview',
      title: formState.name || 'Sample Product Title',
      name: formState.name || 'Sample Product Title',
      slug: editingProduct?.slug || 'preview-product',
      sku: (formState.sku || 'SRJ-PREVIEW').toUpperCase(),
      description: formState.description,
      categoryId: formState.categoryId,
      category: selectedCategory,
      metal: {
        metalType: formState.metalType,
        purity: formState.purity.trim() || undefined,
        grossWeightGrams: gross,
        netWeightGrams: net
      },
      metalType: formState.metalType,
      purity: formState.purity.trim() || undefined,
      grossWeightGrams: gross,
      netMetalWeightGrams: net,
      actualWastagePercent: formState.actualWastagePercent ? Number(formState.actualWastagePercent) : null,
      offerWastagePercent: formState.offerWastagePercent ? Number(formState.offerWastagePercent) : null,
      stockQuantity: formState.stockQuantity ? Math.max(0, parseInt(formState.stockQuantity, 10)) : 1,
      makingCharges: {
        chargeType:
          formState.makingChargeType === 'FIXED_AMOUNT' ? 'FLAT' : formState.makingChargeType,
        value: Number(formState.makingChargeValue || 0)
      },
      pricingType: 'CALCULATED',
      images: images.length > 0 ? images : primaryMedia ? [{ url: primaryMedia.url, isPrimary: true }] : [],
      videos,
      classification: formState.classification || undefined,
      isFeatured: formState.isFeatured,
      isNewArrival: formState.isNewArrival,
      hallmarkStatus: formState.hallmarkStatus,
      stockStatus: formState.stockStatus,
      displayOrder: editingProduct?.displayOrder ?? 0,
      isActive: formState.visibility === 'PUBLISHED',
      visibility: formState.visibility,
      createdAt: '',
      updatedAt: ''
    };
  }, [formState, categories, editingProduct]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setModalError(null);

    try {
      if (formState.name.trim().length < 3) {
        throw new Error('Product name must be at least 3 characters long.');
      }
      if (!formState.categoryId || !eligibleCategories.some((c) => c._id === formState.categoryId)) {
        throw new Error(
          eligibleCategories.length === 0
            ? 'No categories available. Please create a category from Category Management.'
            : 'Please select an active category for this product.'
        );
      }

      // Validate that selected subcategory strictly belongs to the chosen main category
      if (formState.subcategoryId) {
        const subcat = eligibleCategories.find((c) => c._id === formState.subcategoryId);
        const pId =
          subcat?.parentCategoryId ||
          (typeof subcat?.parentCategory === 'string'
            ? subcat?.parentCategory
            : (subcat?.parentCategory as any)?._id);
        if (!subcat || pId !== formState.categoryId) {
          throw new Error('Selected subcategory does not belong to the selected category.');
        }
      }

      const weightValidationError = computeWeightValidationError(
        formState.grossWeightGrams,
        formState.netMetalWeightGrams
      );
      if (weightValidationError) {
        throw new Error(weightValidationError);
      }

      const actualWastageNum = formState.actualWastagePercent.trim()
        ? Number(formState.actualWastagePercent)
        : null;
      const offerWastageNum = formState.offerWastagePercent.trim()
        ? Number(formState.offerWastagePercent)
        : null;

      if (actualWastageNum !== null && (isNaN(actualWastageNum) || actualWastageNum < 0)) {
        throw new Error('Actual Wastage (%) must be a valid non-negative number.');
      }
      if (offerWastageNum !== null && (isNaN(offerWastageNum) || offerWastageNum < 0)) {
        throw new Error('Offer Wastage (%) must be a valid non-negative number.');
      }
      if (actualWastageNum !== null && offerWastageNum !== null && offerWastageNum > actualWastageNum) {
        throw new Error(`Offer wastage (${offerWastageNum}%) cannot exceed actual wastage (${actualWastageNum}%).`);
      }

      const stockQuantityNum = formState.stockQuantity.trim()
        ? parseInt(formState.stockQuantity, 10)
        : 1;
      if (isNaN(stockQuantityNum) || stockQuantityNum < 0) {
        throw new Error('Stock Quantity must be a valid non-negative integer.');
      }

      const gross = formState.grossWeightGrams.trim() ? Number(formState.grossWeightGrams) : null;
      const net = formState.netMetalWeightGrams.trim() ? Number(formState.netMetalWeightGrams) : null;

      const cleanedSku = formState.sku.trim().toUpperCase();
      if (isSkuManual && cleanedSku.length > 0 && cleanedSku.length < 3) {
        throw new Error('Product SKU must be at least 3 characters, or clear it to auto-generate.');
      }
      const shouldSendSku = Boolean(cleanedSku && (editingProduct || isSkuManual));

      const stoneWeightNum = formState.stoneWeightGrams.trim() ? Number(formState.stoneWeightGrams) : 0;
      const categoryAttributes = {
        ...(editingProduct?.categoryAttributes || {}),
        ...(formState.jewelleryType.trim() ? { jewelleryType: formState.jewelleryType.trim() } : {}),
        ...(formState.stoneDetails.trim() ? { stoneDetails: formState.stoneDetails.trim() } : {}),
        ...(formState.gemstone.trim() ? { gemstone: formState.gemstone.trim() } : {}),
        ...(formState.design.trim() ? { design: formState.design.trim() } : {}),
      };

      // Prepare ordered media items (primary image first)
      const imageItems = formState.mediaItems.filter((m) => m.mediaType === 'IMAGE');
      const primaryImg = imageItems.find((m) => m.isPrimary) || imageItems[0];
      const otherImgs = imageItems.filter((m) => m !== primaryImg);
      const orderedImages = primaryImg ? [primaryImg, ...otherImgs] : [];

      const videoItems = formState.mediaItems.filter((m) => m.mediaType === 'VIDEO');

      const images = orderedImages.map((m) => m.url);
      const imagePublicIds = orderedImages.map((m) => m.publicId || '');
      const videos = videoItems.map((m) => m.url);
      const videoPublicIds = videoItems.map((m) => m.publicId || '');

      const media = [
        ...orderedImages.map((m, idx) => ({
          type: 'IMAGE' as const,
          url: m.url,
          publicId: m.publicId,
          isPrimary: idx === 0,
          order: idx
        })),
        ...videoItems.map((m, idx) => ({
          type: 'VIDEO' as const,
          url: m.url,
          publicId: m.publicId,
          isPrimary: false,
          order: orderedImages.length + idx
        }))
      ];

      const payload: ProductAdminPayload = {
        name: formState.name.trim(),
        ...(shouldSendSku ? { sku: cleanedSku } : {}),
        categoryId: formState.categoryId,
        subcategoryId: formState.subcategoryId || null,
        classification: formState.classification || null,
        metalType: formState.metalType,
        purity: formState.purity.trim(),
        description: formState.description.trim(),
        grossWeightGrams: gross,
        netMetalWeightGrams: net,
        stoneWeightGrams: stoneWeightNum > 0 ? stoneWeightNum : 0,
        actualWastagePercent: actualWastageNum,
        offerWastagePercent: offerWastageNum,
        stockQuantity: stockQuantityNum,
        stockStatus: formState.stockStatus,
        isNewArrival: formState.isNewArrival,
        isFeatured: formState.isFeatured,
        hallmarkStatus: formState.hallmarkStatus,
        gender: formState.gender,
        occasion: formState.occasion.split(',').map((s) => s.trim()).filter(Boolean),
        huid: formState.huid.trim() || null,
        metalDetails: {
          metalType: formState.metalType,
          purity: formState.purity.trim(),
          ...(formState.metalType === 'DIAMOND'
            ? {
                diamondDetails: {
                  cut: formState.diamondCut || undefined,
                  color: formState.diamondColor || undefined,
                  clarity: formState.diamondClarity || undefined,
                  shape: formState.diamondShape || undefined,
                  caratWeight: formState.diamondCaratWeight ? Number(formState.diamondCaratWeight) : undefined,
                  totalCaratWeight: formState.diamondTotalCaratWeight ? Number(formState.diamondTotalCaratWeight) : undefined,
                  stoneCount: formState.diamondStoneCount ? Number(formState.diamondStoneCount) : undefined,
                  certification: formState.diamondCertification || undefined,
                  settingType: formState.diamondSettingType || undefined
                }
              }
            : formState.metalType === 'PLATINUM'
            ? {
                hallmarkGrade: formState.purity.trim(),
                fineness: formState.purity.replace(/\D/g, '')
              }
            : {}),
        },
        categoryAttributes: {
          ...categoryAttributes,
          ...(formState.metalType === 'DIAMOND'
            ? {
                diamondCut: formState.diamondCut,
                diamondColor: formState.diamondColor,
                diamondClarity: formState.diamondClarity,
                diamondShape: formState.diamondShape,
                diamondCertification: formState.diamondCertification,
                diamondSettingType: formState.diamondSettingType,
              }
            : {})
        },
        visibility: formState.visibility,
        images,
        imagePublicIds,
        videos,
        videoPublicIds,
        media,
        pricingModel: {
          wastageType: 'PERCENTAGE',
          wastageValue: actualWastageNum ?? Number(formState.wastageValue || 0),
          makingChargeType: formState.makingChargeType,
          makingChargeValue: Number(formState.makingChargeValue || 0),
          stoneChargesPaise: 0,
          otherChargesPaise: 0
        }
      };

      if (editingProduct) {
        const updated = await productsApi.adminUpdateProduct(editingProduct._id, payload);
        setFeedbackMsg(`Updated "${updated.name || payload.name}" (${updated.sku}).`);
      } else {
        const created = await productsApi.adminCreateProduct(payload);
        setFeedbackMsg(`Published new jewellery piece "${created.name || payload.name}" (${created.sku}).`);
      }

      invalidateProductQueries();
      setModalError(null);
      setIsModalOpen(false);
    } catch (err: any) {
      const msg = extractApiErrorMessage(err, 'Failed to save jewellery product.');
      setModalError(msg);
      setErrorMsg(msg);
      window.requestAnimationFrame(() => {
        modalFormRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (product: Product) => {
    try {
      await productsApi.adminToggleProductStatus(product._id);
      setFeedbackMsg(`"${product.title}" visibility switched.`);
      invalidateProductQueries();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error?.message || 'Failed to update visibility.');
    }
  };

  const handleToggleStockStatus = async (product: Product) => {
    try {
      const nextStatus = product.stockStatus === 'OUT_OF_STOCK' ? 'IN_STOCK' : 'OUT_OF_STOCK';
      const nextQuantity = nextStatus === 'OUT_OF_STOCK' ? 0 : Math.max(product.stockQuantity || 1, 1);
      await productsApi.adminUpdateProduct(product._id, {
        stockStatus: nextStatus as any,
        stockQuantity: nextQuantity,
      });
      setFeedbackMsg(`Stock status for "${product.title || product.sku}" set to ${nextStatus === 'OUT_OF_STOCK' ? 'Out of Stock' : 'In Stock'}.`);
      invalidateProductQueries();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error?.message || 'Failed to update stock status.');
    }
  };

  const handleMoveOrder = async (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= products.length) return;
    const current = products[index];
    const neighbor = products[targetIndex];
    try {
      await Promise.all([
        productsApi.adminUpdateProduct(current._id, { displayOrder: neighbor.displayOrder ?? targetIndex }),
        productsApi.adminUpdateProduct(neighbor._id, { displayOrder: current.displayOrder ?? index })
      ]);
      invalidateProductQueries();
    } catch {
      setErrorMsg('Failed to update product display order.');
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Archive jewellery item "${product.title}"?`)) return;
    try {
      await productsApi.adminDeleteProduct(product._id);
      setFeedbackMsg(`Archived "${product.title}".`);
      invalidateProductQueries();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error?.message || 'Failed to delete product.');
    }
  };

  const hasActiveFilters = Boolean(
    searchTerm.trim() || categoryFilter || visibilityFilter || metalFilter !== 'ALL'
  );

  const handleResetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('');
    setVisibilityFilter('');
    setMetalFilter('ALL');
  };

  const renderMetalPopoverTrigger = (p: Product) => {
    const rawMetal = (p.metalType || p.metal?.metalType || 'GOLD').toUpperCase();
    const metalDisplay = formatMetalTitle(rawMetal);
    const rawPurity = (p.purity || p.metal?.purity || '').trim();
    const diamondCut = p.metalDetails?.diamondDetails?.cut;
    const diamondCarat = p.metalDetails?.diamondDetails?.caratWeight || p.stoneWeightGrams;
    const gross = p.metal?.grossWeightGrams ?? p.grossWeightGrams ?? null;
    const net = p.metal?.netWeightGrams ?? p.netMetalWeightGrams ?? null;
    const hasGross = typeof gross === 'number' && gross > 0;
    const hasNet = typeof net === 'number' && net > 0;

    let purityDisplay = 'Not set';
    if (rawMetal === 'DIAMOND') {
      const parts = [diamondCut, diamondCarat ? `${diamondCarat} ct` : ''].filter(Boolean);
      purityDisplay = parts.length > 0 ? parts.join(' · ') : 'Not set';
    } else if (rawPurity) {
      purityDisplay =
        rawMetal === 'PLATINUM' && !rawPurity.startsWith('Pt') ? `Pt${rawPurity}` : rawPurity;
    }

    return (
      <AdminDetailsPopover
        title="Metal & Weight Details"
        triggerAriaLabel={`View metal and weight details for ${p.title || p.name}`}
        triggerClassName="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF6F0] hover:bg-gold-100/80 border border-gold-300/70 text-sm font-semibold text-burgundy-950 transition-colors"
        trigger={
          <>
            <span>{metalDisplay}</span>
            <Info className="w-3.5 h-3.5 text-gold-700 shrink-0" />
          </>
        }
      >
        <dl className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600 font-medium">Metal Type:</dt>
            <dd className="font-semibold text-burgundy-950">{metalDisplay}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600 font-medium">Purity:</dt>
            <dd className="font-semibold text-burgundy-950">{purityDisplay}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600 font-medium">Gross Weight:</dt>
            <dd className="font-semibold text-burgundy-950 tabular-nums">
              {hasGross ? formatWeight(gross) : 'Not set'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600 font-medium">Net Weight:</dt>
            <dd className="font-semibold text-burgundy-950 tabular-nums">
              {hasNet ? formatWeight(net) : 'Not set'}
            </dd>
          </div>
        </dl>
      </AdminDetailsPopover>
    );
  };

  const renderWastageStockPopoverTrigger = (p: Product) => {
    const actual =
      typeof p.actualWastagePercent === 'number' && Number.isFinite(p.actualWastagePercent)
        ? p.actualWastagePercent
        : null;
    const offer =
      typeof p.offerWastagePercent === 'number' && Number.isFinite(p.offerWastagePercent)
        ? p.offerWastagePercent
        : null;
    const qty = p.stockQuantity ?? 1;
    const isOut = p.stockStatus === 'OUT_OF_STOCK';

    const hasValidLowerOffer =
      (actual !== null && offer !== null && offer < actual) ||
      (actual === null && offer === 0);

    return (
      <AdminDetailsPopover
        title="Wastage & Stock Details"
        triggerAriaLabel={`View wastage and stock details for ${p.title || p.name}`}
        triggerClassName="w-7 h-7 inline-flex items-center justify-center rounded-lg border border-gold-300/80 bg-[#FAF6F0] hover:bg-gold-100 text-burgundy-900 transition-colors shrink-0"
        trigger={<Info className="w-3.5 h-3.5 text-gold-700" />}
      >
        <dl className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-burgundy-900 font-semibold">Actual Wastage:</dt>
            <dd className="tabular-nums">
              {actual !== null ? (
                <span
                  className={`font-semibold text-[#8B6508] ${
                    hasValidLowerOffer ? 'line-through decoration-2 decoration-[#8B6508]' : ''
                  }`}
                >
                  {formatWastageNumber(actual)}
                </span>
              ) : (
                <span className="text-stone-600 font-medium">Not set</span>
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-burgundy-900 font-semibold">Offer Wastage:</dt>
            <dd className="tabular-nums">
              {hasValidLowerOffer && offer !== null ? (
                <span className="font-bold text-[#8B6508]">{formatWastageNumber(offer)}</span>
              ) : actual !== null && offer !== null && offer === actual ? (
                <span className="font-semibold text-[#8B6508]">{formatWastageNumber(offer)}</span>
              ) : (
                <span className="text-stone-600 font-medium">Not set</span>
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-gold-200/70">
            <dt className="text-stone-600 font-medium">Stock Quantity:</dt>
            <dd className="font-semibold text-burgundy-950 tabular-nums">
              {qty} {qty === 1 ? 'pc' : 'pcs'}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-stone-600 font-medium">Stock Status:</dt>
            <dd className={`font-semibold ${isOut ? 'text-red-700' : 'text-emerald-700'}`}>
              {isOut ? 'Out of Stock' : 'In Stock'}
            </dd>
          </div>
        </dl>
      </AdminDetailsPopover>
    );
  };

  const renderOrderControls = (p: Product, index: number) => (
    <div className="inline-flex items-center gap-2">
      <span className="text-sm font-semibold text-burgundy-950 min-w-[24px] tabular-nums">
        {p.displayOrder ?? 0}
      </span>
      <div className="flex flex-col gap-1">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => handleMoveOrder(index, -1)}
          className="w-7 h-6 inline-flex items-center justify-center rounded border border-stone-200 bg-white text-burgundy-900 hover:bg-gold-50 hover:border-gold-400 disabled:opacity-35 disabled:bg-stone-100 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
          title="Move Up"
          aria-label={`Move ${p.title || p.name} up`}
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={index === products.length - 1}
          onClick={() => handleMoveOrder(index, 1)}
          className="w-7 h-6 inline-flex items-center justify-center rounded border border-stone-200 bg-white text-burgundy-900 hover:bg-gold-50 hover:border-gold-400 disabled:opacity-35 disabled:bg-stone-100 disabled:text-stone-400 disabled:cursor-not-allowed transition-colors"
          title="Move Down"
          aria-label={`Move ${p.title || p.name} down`}
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  const renderActionButtons = (p: Product) => (
    <div className="inline-flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={() => setPreviewProduct(p)}
        className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gold-400/80 bg-gold-50/80 hover:bg-gold-100 text-burgundy-900 transition-colors"
        title="View Product"
        aria-label={`View Product ${p.title || p.name}`}
      >
        <Eye className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => openEditModal(p)}
        className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-burgundy-900/25 bg-burgundy-50 hover:bg-burgundy-100 text-burgundy-900 transition-colors"
        title="Edit Product"
        aria-label={`Edit Product ${p.title || p.name}`}
      >
        <Edit2 className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => handleDelete(p)}
        className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-600 transition-colors"
        title="Delete Product"
        aria-label={`Delete Product ${p.title || p.name}`}
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );

  const renderStockToggleButton = (p: Product) => {
    const isOut = p.stockStatus === 'OUT_OF_STOCK';
    return (
      <button
        type="button"
        onClick={() => handleToggleStockStatus(p)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
          isOut
            ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
        }`}
        title={`Click to mark ${isOut ? 'In Stock' : 'Out of Stock'}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${isOut ? 'bg-red-500' : 'bg-emerald-500'}`} />
        <span>{isOut ? 'Out of Stock' : 'In Stock'}</span>
      </button>
    );
  };

  const renderVisibilityButton = (p: Product) => {
    const isPublished = p.visibility === 'PUBLISHED';
    const label = isPublished
      ? 'Published'
      : p.visibility === 'ARCHIVED'
        ? 'Archived'
        : 'Draft';

    return (
      <button
        type="button"
        onClick={() => handleToggleStatus(p)}
        title="Click to switch product visibility"
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
          isPublished
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
        }`}
      >
        {isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        <span>{label}</span>
      </button>
    );
  };

  const openMobileFilterDrawer = () => {
    setDraftCategoryFilter(categoryFilter);
    setDraftVisibilityFilter(visibilityFilter);
    setDraftMetalFilter(metalFilter);
    setMobileFilterDrawerOpen(true);
  };

  const applyMobileFilters = () => {
    setCategoryFilter(draftCategoryFilter);
    setVisibilityFilter(draftVisibilityFilter);
    setMetalFilter(draftMetalFilter);
    setMobileFilterDrawerOpen(false);
  };

  const activeDropdownFilterCount =
    (categoryFilter ? 1 : 0) +
    (visibilityFilter ? 1 : 0) +
    (metalFilter !== 'ALL' ? 1 : 0);

  return (
    <div className="space-y-4 sm:space-y-5 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif text-[22px] sm:text-3xl font-bold text-burgundy-950 tracking-tight">
            Product Catalogue
          </h1>
          <p className="text-[13px] sm:text-sm text-stone-600 mt-0.5">
            Manage your jewellery products, stock and offers.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-maroon-gradient text-gold-200 text-sm sm:text-xs font-bold sm:uppercase sm:tracking-wider shadow-md hover:opacity-95 transition-opacity shrink-0 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4 text-gold-400" />
          <span>Add New Product</span>
        </button>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-sm text-emerald-800 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
          <button type="button" onClick={() => setFeedbackMsg(null)} aria-label="Dismiss notice">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-300 text-sm text-red-800 rounded-xl flex items-center justify-between animate-toast-enter">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} aria-label="Dismiss error">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Filters (Full-width Search + Compact Drawer on Mobile < lg; Full Grid on Desktop lg+) */}
      <div className="bg-white rounded-xl sm:rounded-2xl border border-stone-200 p-3 sm:p-5 shadow-xs sm:shadow-sm space-y-3">
        {/* Mobile/Tablet (< lg): Full-width Search + Filter Sheet Button */}
        <div className="flex flex-col gap-2.5 lg:hidden">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="admin-product-search-mobile"
              type="text"
              placeholder="Search by product name or SKU"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-[44px] pl-10 pr-9 border border-stone-300 rounded-xl text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-gold-500 bg-white"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800 p-1"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openMobileFilterDrawer}
              className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-gold-500/80 bg-[#FAF6F0] text-burgundy-950 text-sm font-semibold hover:bg-gold-50 transition-colors"
            >
              <Filter className="w-4 h-4 text-gold-700" />
              <span>Filter Products</span>
              {activeDropdownFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full bg-burgundy-900 text-gold-200 text-xs font-bold">
                  {activeDropdownFilterCount}
                </span>
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-burgundy-900 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop (lg+): Full Inline Search & Dropdowns */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-3.5 items-end">
          <div className="lg:col-span-5">
            <label
              htmlFor="admin-product-search"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-product-search"
                type="text"
                placeholder="Search by product name or SKU"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-[44px] pl-10 pr-9 border border-stone-300 rounded-xl text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-gold-500 bg-white"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="admin-product-category"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Category
            </label>
            <select
              id="admin-product-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-[44px] px-3 border border-stone-300 rounded-xl text-sm text-stone-800 outline-none focus:border-gold-500 bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="admin-product-visibility"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Status
            </label>
            <select
              id="admin-product-visibility"
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value)}
              className="w-full h-[44px] px-3 border border-stone-300 rounded-xl text-sm text-stone-800 outline-none focus:border-gold-500 bg-white"
            >
              <option value="">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="admin-product-metal"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Metal
            </label>
            <select
              id="admin-product-metal"
              value={metalFilter}
              onChange={(e) => setMetalFilter(e.target.value as 'ALL' | StudioMetalType)}
              className="w-full h-[44px] px-3 border border-stone-300 rounded-xl text-sm text-stone-800 outline-none focus:border-gold-500 bg-white"
            >
              <option value="ALL">All Metals</option>
              {STUDIO_METAL_TYPES.map((metal) => (
                <option key={metal} value={metal}>
                  {METAL_STUDIO_SPECS[metal].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-[13px] sm:text-sm">
          <div className="text-stone-700 font-medium">
            Showing <span className="font-bold text-burgundy-950">{products.length}</span>{' '}
            {products.length === 1 ? 'product' : 'products'}
            {typeof data?.meta?.total === 'number' && data.meta.total > products.length && !hasActiveFilters
              ? ` of ${data.meta.total} total`
              : ''}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-burgundy-900 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Listing Table (Desktop lg+) / Clean Standalone Cards (Mobile/Tablet < lg) */}
      <div className="lg:bg-white lg:rounded-2xl lg:border lg:border-stone-200 lg:shadow-sm lg:overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF6F0] border-b border-gold-300/60 text-burgundy-950/85 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5 w-[100px]">Order</th>
                <th className="px-4 py-3.5 min-w-[260px]">Product</th>
                <th className="px-4 py-3.5 min-w-[160px]">Category</th>
                <th className="px-4 py-3.5 min-w-[175px]">Metal &amp; Weight</th>
                <th className="px-4 py-3.5 min-w-[180px]">Wastage &amp; Stock</th>
                <th className="px-4 py-3.5 w-[130px]">Status</th>
                <th className="px-5 py-3.5 w-[150px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-stone-500 text-sm">
                    Loading product catalogue...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-stone-600 text-sm">
                    No jewellery items match the current filters.
                  </td>
                </tr>
              ) : (
                products.map((p, index) => {
                  const mediaCount = (p.images?.length || 0) + (p.videos?.length || 0);
                  const classificationText = formatClassificationLabel(p.classification);

                  return (
                    <tr key={p._id} className="hover:bg-[#FAF6F0]/60 transition-colors align-middle">
                      <td className="px-4 py-4 whitespace-nowrap">
                        {renderOrderControls(p, index)}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3.5">
                          {p.images?.[0]?.url ? (
                            <div className="relative shrink-0">
                              <img
                                src={p.images[0].url}
                                alt={p.title || p.name}
                                className={`w-16 h-16 rounded-xl object-cover border border-gold-300/70 shadow-xs ${
                                  p.stockStatus === 'OUT_OF_STOCK' ? 'filter grayscale opacity-70' : ''
                                }`}
                              />
                              {mediaCount > 1 && (
                                <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-burgundy-900 text-gold-200 text-[10px] font-bold leading-none shadow-xs">
                                  +{mediaCount - 1}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-stone-100 text-stone-400 border border-stone-200 flex items-center justify-center shrink-0">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-[15px] text-burgundy-950 leading-snug break-words">
                              {p.title || p.name}
                            </div>
                            <div className="text-xs font-medium text-stone-600 mt-1 tracking-wide">
                              {p.sku}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="font-semibold text-sm text-burgundy-950">
                            {p.category?.name || 'Uncategorized'}
                          </div>
                          {p.subcategory?.name && (
                            <div className="text-[13px] text-stone-700">
                              {p.subcategory.name}
                            </div>
                          )}
                          {(classificationText || p.isNewArrival) && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {classificationText && (
                                <span className="px-2 py-0.5 rounded-md bg-[#FAF6F0] border border-gold-300/70 text-burgundy-900 font-medium text-xs">
                                  {classificationText}
                                </span>
                              )}
                              {p.isNewArrival && (
                                <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-xs">
                                  New
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        {renderMetalPopoverTrigger(p)}
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {renderStockToggleButton(p)}
                          {renderWastageStockPopoverTrigger(p)}
                        </div>
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        {renderVisibilityButton(p)}
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        {renderActionButtons(p)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Tablet & Mobile Minimal Product Cards (< lg): Compact 2-section card + bottom-sheet actions/details */}
        <div className="block lg:hidden space-y-2.5">
          {isLoading ? (
            <div className="bg-white rounded-xl border border-stone-200 p-6 text-center text-stone-600 text-sm">
              Loading product catalogue...
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-xl border border-stone-200 p-6 text-center text-stone-600 text-sm">
              No jewellery items match the current filters.
            </div>
          ) : (
            products.map((p, index) => {
              const metalDisplay = formatMetalTitle(p.metalType || p.metal?.metalType || 'GOLD');
              const classificationText = formatClassificationLabel(p.classification);
              const metaLine = [
                metalDisplay,
                p.category?.name || 'Uncategorized',
                classificationText,
              ]
                .filter(Boolean)
                .join(' · ');
              const isPublished = p.visibility === 'PUBLISHED';
              const isOut = p.stockStatus === 'OUT_OF_STOCK';

              return (
                <div
                  key={p._id}
                  className="bg-white border border-stone-200 rounded-xl p-3 space-y-2.5 shadow-2xs"
                >
                  {/* Upper Section: Thumbnail, Name, SKU, Secondary Line, Three-Dot Menu */}
                  <div className="flex items-start gap-3">
                    {p.images?.[0]?.url ? (
                      <img
                        src={p.images[0].url}
                        alt={p.title || p.name}
                        className={`w-16 h-16 rounded-xl object-cover border border-gold-300/70 shrink-0 ${
                          isOut ? 'filter grayscale opacity-70' : ''
                        }`}
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-stone-100 text-stone-400 border border-stone-200 flex items-center justify-center shrink-0">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <h4 className="font-sans font-semibold text-[14.5px] sm:text-[15px] text-burgundy-950 leading-snug whitespace-normal break-words">
                        {p.title || p.name}
                      </h4>
                      <div className="text-[12px] font-medium text-stone-600 mt-0.5">
                        {p.sku}
                      </div>
                      <div className="text-[12.5px] text-stone-600 mt-0.5 leading-snug">
                        {metaLine}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMobileActionItem({ product: p, index })}
                      className="w-9 h-9 -mr-1 -mt-0.5 inline-flex items-center justify-center rounded-lg text-stone-600 hover:text-burgundy-950 hover:bg-stone-100 shrink-0"
                      aria-label={`Actions for ${p.title || p.name}`}
                    >
                      <MoreVertical className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  {/* Single Subtle Divider + Lower Status & Details Row */}
                  <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          isPublished ? 'text-emerald-700' : 'text-stone-600'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isPublished ? 'bg-emerald-500' : 'bg-stone-400'
                          }`}
                        />
                        <span>
                          {isPublished
                            ? 'Published'
                            : p.visibility === 'ARCHIVED'
                              ? 'Archived'
                              : 'Unpublished'}
                        </span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          isOut ? 'text-red-600' : 'text-emerald-700'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isOut ? 'bg-red-500' : 'bg-emerald-500'
                          }`}
                        />
                        <span>{isOut ? 'Out of Stock' : 'In Stock'}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMobileDetailProduct(p)}
                      className="min-h-[34px] inline-flex items-center gap-1 px-1.5 text-[13px] font-semibold text-burgundy-900 hover:text-gold-800"
                    >
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Mobile Three-Dot Action Menu Bottom Sheet */}
      {(() => {
        if (!mobileActionItem) return null;
        const { product: activeProd, index: activeIdx } = mobileActionItem;
        const isPub = activeProd.visibility === 'PUBLISHED';
        const actions: AdminSheetAction[] = [
          {
            key: 'view',
            label: 'View Product',
            icon: <Eye className="w-4 h-4" />,
            onClick: () => setPreviewProduct(activeProd),
          },
          {
            key: 'edit',
            label: 'Edit Product',
            icon: <Edit2 className="w-4 h-4" />,
            onClick: () => openEditModal(activeProd),
          },
          {
            key: 'up',
            label: 'Move Up',
            icon: <ArrowUp className="w-4 h-4" />,
            disabled: activeIdx === 0,
            onClick: () => handleMoveOrder(activeIdx, -1),
          },
          {
            key: 'down',
            label: 'Move Down',
            icon: <ArrowDown className="w-4 h-4" />,
            disabled: activeIdx === products.length - 1,
            onClick: () => handleMoveOrder(activeIdx, 1),
          },
          {
            key: 'publish',
            label: isPub ? 'Unpublish Product' : 'Publish Product',
            icon: isPub ? <EyeOff className="w-4 h-4" /> : <Globe className="w-4 h-4" />,
            onClick: () => handleToggleStatus(activeProd),
          },
          {
            key: 'delete',
            label: 'Delete Product',
            icon: <Trash2 className="w-4 h-4" />,
            destructive: true,
            onClick: () => handleDelete(activeProd),
          },
        ];

        return (
          <AdminMobileActionSheet
            open={true}
            onClose={() => setMobileActionItem(null)}
            title={activeProd.title || activeProd.name || 'Product Actions'}
            subtitle={activeProd.sku}
            actions={actions}
          />
        );
      })()}

      {/* Mobile Consolidated Product Details Bottom Sheet */}
      {(() => {
        if (!mobileDetailProduct) return null;
        const p = mobileDetailProduct;
        const rawMetal = (p.metalType || p.metal?.metalType || 'GOLD').toUpperCase();
        const metalDisplay = formatMetalTitle(rawMetal);
        const rawPurity = (p.purity || p.metal?.purity || '').trim();
        const purityDisplay =
          rawMetal === 'PLATINUM' && rawPurity && !rawPurity.startsWith('Pt')
            ? `Pt${rawPurity}`
            : rawPurity || 'Not set';
        const gross = p.metal?.grossWeightGrams ?? p.grossWeightGrams ?? null;
        const net = p.metal?.netWeightGrams ?? p.netMetalWeightGrams ?? null;
        const stone = p.stoneWeightGrams ?? null;
        const actualW =
          typeof p.actualWastagePercent === 'number' && Number.isFinite(p.actualWastagePercent)
            ? formatWastageNumber(p.actualWastagePercent)
            : 'Not set';
        const offerW =
          typeof p.offerWastagePercent === 'number' && Number.isFinite(p.offerWastagePercent)
            ? formatWastageNumber(p.offerWastagePercent)
            : 'Not set';
        const qty = p.stockQuantity ?? 1;
        const isOut = p.stockStatus === 'OUT_OF_STOCK';

        const rows: AdminSheetDetailRow[] = [
          { label: 'Product Code', value: p.sku || '—' },
          { label: 'Metal Type', value: metalDisplay },
          { label: 'Purity', value: purityDisplay },
          { label: 'Gross Weight', value: gross && gross > 0 ? formatWeight(gross) : 'Not set' },
          { label: 'Net Weight', value: net && net > 0 ? formatWeight(net) : 'Not set' },
          ...(stone && Number(stone) > 0
            ? [{ label: 'Stone Weight', value: formatWeight(Number(stone)) }]
            : []),
          { label: 'Actual Wastage', value: actualW },
          { label: 'Offer Wastage', value: offerW },
          {
            label: 'Stock',
            value: (
              <span className={isOut ? 'text-red-600' : 'text-emerald-700'}>
                {isOut ? 'Out of Stock' : 'In Stock'} ({qty} {qty === 1 ? 'pc' : 'pcs'})
              </span>
            ),
          },
          { label: 'Display Order', value: `#${p.displayOrder ?? 0}` },
          { label: 'Category', value: p.category?.name || 'Uncategorized' },
          ...(p.subcategory?.name ? [{ label: 'Subcategory', value: p.subcategory.name }] : []),
          {
            label: 'Classification',
            value: formatClassificationLabel(p.classification) || 'Not set',
          },
          ...(p.huid ? [{ label: 'HUID Code', value: p.huid }] : []),
        ];

        return (
          <AdminMobileDetailsSheet
            open={true}
            onClose={() => setMobileDetailProduct(null)}
            title={p.title || p.name || 'Product Details'}
            subtitle={`${metalDisplay} · ${p.category?.name || 'Uncategorized'}`}
            rows={rows}
            footer={
              <>
                <button
                  type="button"
                  onClick={() => {
                    const target = p;
                    setMobileDetailProduct(null);
                    handleToggleStockStatus(target);
                  }}
                  className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-semibold"
                >
                  {isOut ? 'Mark In Stock' : 'Mark Out of Stock'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = p;
                    setMobileDetailProduct(null);
                    openEditModal(target);
                  }}
                  className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-burgundy-900 text-gold-200 text-xs font-semibold"
                >
                  Edit Product
                </button>
              </>
            }
          />
        );
      })()}

      {/* Mobile Filters Bottom Sheet */}
      {mobileFilterDrawerOpen && (
        <AdminModalPortal>
          <div
            className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileFilterDrawerOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Filter product catalogue"
              className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border-t sm:border border-gold-400/60 shadow-2xl overflow-hidden flex flex-col max-h-[85dvh] animate-bottom-sheet"
            >
              <div className="bg-burgundy-900 text-gold-100 px-4 py-3.5 border-b border-gold-600/30 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gold-400" />
                  <h3 className="font-serif font-bold text-base text-gold-100">
                    Filter Products
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFilterDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-gold-300 hover:text-white hover:bg-burgundy-800"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-4 overflow-y-auto flex-1">
                <div>
                  <label
                    htmlFor="mobile-admin-product-category"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="mobile-admin-product-category"
                    value={draftCategoryFilter}
                    onChange={(e) => setDraftCategoryFilter(e.target.value)}
                    className="w-full h-[44px] px-3 border border-stone-300 rounded-xl text-sm text-stone-800 outline-none focus:border-gold-500 bg-white"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="mobile-admin-product-visibility"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Status
                  </label>
                  <select
                    id="mobile-admin-product-visibility"
                    value={draftVisibilityFilter}
                    onChange={(e) => setDraftVisibilityFilter(e.target.value)}
                    className="w-full h-[44px] px-3 border border-stone-300 rounded-xl text-sm text-stone-800 outline-none focus:border-gold-500 bg-white"
                  >
                    <option value="">All Statuses</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="mobile-admin-product-metal"
                    className="block text-xs font-semibold text-stone-700 mb-1.5"
                  >
                    Metal Type
                  </label>
                  <select
                    id="mobile-admin-product-metal"
                    value={draftMetalFilter}
                    onChange={(e) => setDraftMetalFilter(e.target.value as 'ALL' | StudioMetalType)}
                    className="w-full h-[44px] px-3 border border-stone-300 rounded-xl text-sm text-stone-800 outline-none focus:border-gold-500 bg-white"
                  >
                    <option value="ALL">All Metals</option>
                    {STUDIO_METAL_TYPES.map((metal) => (
                      <option key={metal} value={metal}>
                        {METAL_STUDIO_SPECS[metal].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-3.5 border-t border-stone-200 bg-stone-50 flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setDraftCategoryFilter('');
                    setDraftVisibilityFilter('');
                    setDraftMetalFilter('ALL');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white text-stone-700 text-sm font-semibold hover:bg-stone-100"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={applyMobileFilters}
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-brand-maroon-gradient text-gold-200 text-sm font-bold shadow-sm hover:opacity-95"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </AdminModalPortal>
      )}

      {/* Add / Edit Modal with Live Preview */}
      {isModalOpen && (
        <AdminModalPortal>
          <div className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-end sm:items-start justify-center p-0 sm:p-6 overflow-y-auto animate-fade-in">
            <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-gold-400 w-full sm:max-w-5xl overflow-hidden sm:my-auto max-h-[95dvh] sm:max-h-[94vh] flex flex-col animate-modal-enter">
            <div className="bg-brand-maroon-gradient p-4 sm:p-5 text-gold-100 flex items-center justify-between shrink-0">
              <h2 className="font-serif font-bold text-lg text-gold-100">
                {editingProduct ? `Edit Product — ${editingProduct.sku}` : 'Add New Product'}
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
              onSubmit={handleSave}
              className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs"
            >
              {/* Form Inputs (8 cols) */}
              <div className="lg:col-span-8 space-y-4">
                {modalError && (
                  <div
                    role="alert"
                    className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-xl flex items-start justify-between gap-2"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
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
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="e.g. Traditional Lakshmi Temple Necklace"
                      className="w-full p-2.5 border rounded-lg outline-none focus:border-gold-500"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-semibold uppercase text-stone-700">
                        Product Code (SKU)
                      </label>
                      {!editingProduct && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            isSkuManual
                              ? 'bg-stone-100 text-stone-600'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {isSkuManual ? 'Custom' : 'Auto-Generated'}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={formState.sku}
                        onChange={(e) => {
                          const upper = e.target.value.toUpperCase();
                          const custom = upper.trim().length > 0;
                          setIsSkuManual(custom);
                          isSkuManualRef.current = custom;
                          setFormState({ ...formState, sku: upper });
                        }}
                        placeholder="Auto-generated (e.g. SRJ-NCK-001)"
                        className="flex-1 min-w-0 p-2.5 border rounded-lg font-mono uppercase outline-none focus:border-gold-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setIsSkuManual(false);
                          isSkuManualRef.current = false;
                          requestAutoProductSku(formState.categoryId);
                        }}
                        title="Auto-generate next sequential SKU"
                        className="px-2.5 py-2 border border-stone-200 rounded-lg text-burgundy-900 hover:bg-gold-50 shrink-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">
                      Category *
                    </label>
                    {mainCategories.length === 0 ? (
                      <div className="p-2.5 rounded-lg border border-amber-300 bg-amber-50 text-[11px] text-amber-900 space-y-1">
                        <p className="font-medium">
                          No categories available. Please create a category from Category Management.
                        </p>
                        <Link
                          to="/admin/categories"
                          className="inline-flex items-center font-semibold text-burgundy-900 underline hover:text-burgundy-700"
                        >
                          Go to Category Management →
                        </Link>
                      </div>
                    ) : (
                      <select
                        required
                        value={formState.categoryId}
                        onChange={(e) => {
                          const nextCatId = e.target.value;
                          const chosenCat = mainCategories.find((c) => c._id === nextCatId);
                          let nextMetal = formState.metalType;
                          if (chosenCat?.metalType === 'SILVER') nextMetal = 'SILVER';
                          else if (chosenCat?.metalType === 'GOLD') nextMetal = 'GOLD';
                          else if (chosenCat?.metalType === 'PLATINUM') nextMetal = 'PLATINUM';
                          else if (chosenCat?.metalType === 'DIAMOND') nextMetal = 'DIAMOND';
                          else if (chosenCat?.metalType === 'ALL') {
                            if (!nextMetal) nextMetal = 'GOLD';
                          }

                          let nextPurity = formState.purity;
                          if (nextMetal === 'GOLD' && !['24K', '22K', '20K', '18K', '14K', '9K'].includes(nextPurity)) {
                            nextPurity = '22K';
                          } else if (nextMetal === 'SILVER' && !['999', '925', '900', '835', '800'].includes(nextPurity)) {
                            nextPurity = '925';
                          } else if (nextMetal === 'PLATINUM' && !['Pt950', 'Pt900', 'Pt850', 'Pt999'].includes(nextPurity)) {
                            nextPurity = 'Pt950';
                          }

                          setFormState((prev) => ({
                            ...prev,
                            categoryId: nextCatId,
                            subcategoryId: '', // Clear subcategory whenever category changes
                            metalType: nextMetal,
                            purity: nextPurity
                          }));

                          if (!editingProduct && !isSkuManualRef.current && nextCatId) {
                            requestAutoProductSku(nextCatId);
                          }
                        }}
                        className="w-full p-2.5 border rounded-lg bg-white outline-none focus:border-gold-500 font-medium"
                      >
                        <option value="">Select Category</option>
                        {mainCategories.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name} {c.metalType === 'ALL' ? '(Common • All Metals)' : `(${c.metalType || 'GOLD'})`}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">
                      Subcategory (Optional)
                    </label>
                    <select
                      value={formState.subcategoryId}
                      onChange={(e) => setFormState((prev) => ({ ...prev, subcategoryId: e.target.value }))}
                      disabled={!formState.categoryId || availableSubcategories.length === 0}
                      className="w-full p-2.5 border rounded-lg bg-white outline-none focus:border-gold-500 font-medium disabled:bg-stone-100 disabled:text-stone-400"
                    >
                      <option value="">
                        {!formState.categoryId
                          ? 'Select a category first'
                          : availableSubcategories.length > 0
                          ? 'Select Subcategory (or leave empty for Direct Category)'
                          : 'No subcategories available for this category'}
                      </option>
                      {availableSubcategories.map((sub) => (
                        <option key={sub._id} value={sub._id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                    {formState.categoryId && availableSubcategories.length === 0 && (
                      <p className="text-[11px] text-stone-500 mt-1">
                        No subcategories available for this category.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">
                      Classification
                    </label>
                    <select
                      value={formState.classification}
                      onChange={(e) => setFormState({ ...formState, classification: e.target.value as any })}
                      className="w-full p-2.5 border rounded-lg bg-white outline-none focus:border-gold-500 font-medium text-stone-800"
                    >
                      <option value="BRIDAL">Bridal</option>
                      <option value="TRADITIONAL">Traditional</option>
                      <option value="DAILY_WEAR">Daily Wear</option>
                      <option value="">None / General</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    {formState.metalType === 'GOLD' ? (
                      <>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          Gold Karat &amp; Fineness
                        </label>
                        <select
                          value={formState.purity}
                          onChange={(e) => setFormState({ ...formState, purity: e.target.value })}
                          className="w-full p-2.5 border rounded-lg bg-white outline-none focus:border-gold-500 font-medium"
                        >
                          <option value="24K">24K – 999 Purity (Pure Gold)</option>
                          <option value="22K">22K – 916 Purity (Hallmark Gold)</option>
                          <option value="20K">20K – 833 Purity</option>
                          <option value="18K">18K – 750 Purity (Fine Jewellery)</option>
                          <option value="14K">14K – 585 Purity</option>
                          <option value="9K">9K – 375 Purity</option>
                        </select>
                      </>
                    ) : formState.metalType === 'SILVER' ? (
                      <>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          Silver Fineness (Parts / 1000)
                        </label>
                        <select
                          value={formState.purity}
                          onChange={(e) => setFormState({ ...formState, purity: e.target.value })}
                          className="w-full p-2.5 border rounded-lg bg-white outline-none focus:border-gold-500 font-medium"
                        >
                          <option value="999">999 – Fine Silver (999/1000)</option>
                          <option value="925">925 – Sterling Silver (925/1000)</option>
                          <option value="900">900 – Coin Silver (900/1000)</option>
                          <option value="835">835 – Silver Alloy (835/1000)</option>
                          <option value="800">800 – Silver Alloy (800/1000)</option>
                        </select>
                      </>
                    ) : formState.metalType === 'PLATINUM' ? (
                      <>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          Platinum Hallmark Grade
                        </label>
                        <select
                          value={formState.purity}
                          onChange={(e) => setFormState({ ...formState, purity: e.target.value })}
                          className="w-full p-2.5 border rounded-lg bg-white outline-none focus:border-gold-500 font-medium"
                        >
                          <option value="Pt950">Pt950 – 95% Pure Platinum</option>
                          <option value="Pt900">Pt900 – 90% Pure Platinum</option>
                          <option value="Pt850">Pt850 – 85% Pure Platinum</option>
                          <option value="Pt999">Pt999 – 99.9% Pure Platinum</option>
                        </select>
                      </>
                    ) : (
                      <>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          Diamond Base Metal / Setting
                        </label>
                        <input
                          type="text"
                          value={formState.purity}
                          onChange={(e) => setFormState({ ...formState, purity: e.target.value })}
                          placeholder="e.g. 18K White Gold / Platinum Base"
                          className="w-full p-2.5 border rounded-lg outline-none focus:border-gold-500"
                        />
                      </>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">
                      Stock Availability
                    </label>
                    <select
                      value={formState.stockStatus}
                      onChange={(e) => setFormState({ ...formState, stockStatus: e.target.value as any })}
                      className="w-full p-2.5 border rounded-lg bg-white outline-none focus:border-gold-500 font-medium"
                    >
                      <option value="IN_STOCK">In Stock (Showroom Viewing)</option>
                      <option value="MADE_TO_ORDER">Made to Order (Handcrafted)</option>
                      <option value="OUT_OF_STOCK">Out of Stock</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end">
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formState.isNewArrival}
                          onChange={(e) => setFormState({ ...formState, isNewArrival: e.target.checked })}
                          className="w-4 h-4 rounded text-burgundy-900 focus:ring-gold-500"
                        />
                        <span className="font-semibold text-stone-800 text-xs">New Arrival</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formState.isFeatured}
                          onChange={(e) => setFormState({ ...formState, isFeatured: e.target.checked })}
                          className="w-4 h-4 rounded text-burgundy-900 focus:ring-gold-500"
                        />
                        <span className="font-semibold text-stone-800 text-xs">Featured</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formState.hallmarkStatus}
                          onChange={(e) => setFormState({ ...formState, hallmarkStatus: e.target.checked })}
                          className="w-4 h-4 rounded text-burgundy-900 focus:ring-gold-500"
                        />
                        <span className="font-semibold text-stone-800 text-xs">BIS Hallmark</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Diamond 4Cs and Specifications Block (Only visible when Diamond is selected) */}
                {formState.metalType === 'DIAMOND' && (
                  <div className="p-4 sm:p-5 rounded-xl border border-gold-400/40 bg-gold-50/20 space-y-4">
                    <div className="flex items-center justify-between border-b border-gold-300/40 pb-2">
                      <span className="font-serif font-bold text-sm text-burgundy-950 flex items-center gap-1.5">
                        <span>💎</span>
                        <span>Diamond 4Cs Grading &amp; Product Specifications</span>
                      </span>
                      <span className="text-[11px] text-stone-500">Optional / Configurable by piece</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          1. Carat Weight (ct)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={formState.diamondCaratWeight}
                          onChange={(e) => setFormState({ ...formState, diamondCaratWeight: e.target.value })}
                          placeholder="e.g. 0.75"
                          className="w-full p-2 border rounded-lg outline-none focus:border-gold-500 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          2. Cut Grade
                        </label>
                        <select
                          value={formState.diamondCut}
                          onChange={(e) => setFormState({ ...formState, diamondCut: e.target.value })}
                          className="w-full p-2 border rounded-lg outline-none focus:border-gold-500 bg-white font-medium"
                        >
                          <option value="">Select Cut</option>
                          <option value="EXCELLENT">Excellent</option>
                          <option value="VERY_GOOD">Very Good</option>
                          <option value="GOOD">Good</option>
                          <option value="FAIR">Fair</option>
                          <option value="POOR">Poor</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          3. Colour (D - Z)
                        </label>
                        <select
                          value={formState.diamondColor}
                          onChange={(e) => setFormState({ ...formState, diamondColor: e.target.value })}
                          className="w-full p-2 border rounded-lg outline-none focus:border-gold-500 bg-white font-medium"
                        >
                          <option value="">Select Colour</option>
                          <option value="D">D (Colourless)</option>
                          <option value="E">E (Colourless)</option>
                          <option value="F">F (Colourless)</option>
                          <option value="G">G (Near Colourless)</option>
                          <option value="H">H (Near Colourless)</option>
                          <option value="I">I (Near Colourless)</option>
                          <option value="J">J (Near Colourless)</option>
                          <option value="K-M">K - M (Faint)</option>
                          <option value="N-Z">N - Z (Very Light)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          4. Clarity (FL - I3)
                        </label>
                        <select
                          value={formState.diamondClarity}
                          onChange={(e) => setFormState({ ...formState, diamondClarity: e.target.value })}
                          className="w-full p-2 border rounded-lg outline-none focus:border-gold-500 bg-white font-medium"
                        >
                          <option value="">Select Clarity</option>
                          <option value="FL">FL (Flawless)</option>
                          <option value="IF">IF (Internally Flawless)</option>
                          <option value="VVS1">VVS1 (Very Very Slightly Included)</option>
                          <option value="VVS2">VVS2</option>
                          <option value="VS1">VS1 (Very Slightly Included)</option>
                          <option value="VS2">VS2</option>
                          <option value="SI1">SI1 (Slightly Included)</option>
                          <option value="SI2">SI2</option>
                          <option value="I1">I1 (Included)</option>
                          <option value="I2">I2</option>
                          <option value="I3">I3</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          Diamond Shape
                        </label>
                        <select
                          value={formState.diamondShape}
                          onChange={(e) => setFormState({ ...formState, diamondShape: e.target.value })}
                          className="w-full p-2 border rounded-lg outline-none focus:border-gold-500 bg-white font-medium"
                        >
                          <option value="">Select Shape</option>
                          <option value="ROUND">Round Brilliant</option>
                          <option value="PRINCESS">Princess</option>
                          <option value="OVAL">Oval</option>
                          <option value="PEAR">Pear</option>
                          <option value="EMERALD">Emerald</option>
                          <option value="CUSHION">Cushion</option>
                          <option value="MARQUISE">Marquise</option>
                          <option value="HEART">Heart</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          Certification
                        </label>
                        <select
                          value={formState.diamondCertification}
                          onChange={(e) => setFormState({ ...formState, diamondCertification: e.target.value })}
                          className="w-full p-2 border rounded-lg outline-none focus:border-gold-500 bg-white font-medium"
                        >
                          <option value="">Select Certification</option>
                          <option value="GIA">GIA Certified</option>
                          <option value="IGI">IGI Certified</option>
                          <option value="HRD">HRD Certified</option>
                          <option value="OTHER">Other Lab</option>
                          <option value="NOT_CERTIFIED">In-House Quality Check</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          Diamond Pieces Count
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={formState.diamondStoneCount}
                          onChange={(e) => setFormState({ ...formState, diamondStoneCount: e.target.value })}
                          placeholder="e.g. 1 (Solitaire) or 18"
                          className="w-full p-2 border rounded-lg outline-none focus:border-gold-500 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold uppercase text-stone-700 mb-1">
                          Setting Type
                        </label>
                        <select
                          value={formState.diamondSettingType}
                          onChange={(e) => setFormState({ ...formState, diamondSettingType: e.target.value })}
                          className="w-full p-2 border rounded-lg outline-none focus:border-gold-500 bg-white font-medium"
                        >
                          <option value="">Select Setting</option>
                          <option value="PRONG">Prong Setting</option>
                          <option value="BEZEL">Bezel Setting</option>
                          <option value="PAVE">Pavé Setting</option>
                          <option value="CHANNEL">Channel Setting</option>
                          <option value="TENSION">Tension Setting</option>
                          <option value="BAR">Bar Setting</option>
                          <option value="FLUSH">Flush / Gypsy Setting</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {(() => {
                  const weightInlineError = computeWeightValidationError(
                    formState.grossWeightGrams,
                    formState.netMetalWeightGrams
                  );
                  const weightBorderClass = weightInlineError
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                    : 'focus:border-gold-500';
                  return (
                    <div className="space-y-1.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-semibold uppercase text-stone-700 mb-1">
                            Gross Weight (g, Optional)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formState.grossWeightGrams}
                            onChange={(e) => {
                              setModalError(null);
                              setFormState({ ...formState, grossWeightGrams: e.target.value });
                            }}
                            placeholder="Optional"
                            className={`w-full p-2.5 border rounded-lg outline-none ${weightBorderClass}`}
                          />
                        </div>
                        <div>
                          <label className="block font-semibold uppercase text-stone-700 mb-1">
                            Net Metal Weight (g, Optional)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formState.netMetalWeightGrams}
                            onChange={(e) => {
                              setModalError(null);
                              setFormState({ ...formState, netMetalWeightGrams: e.target.value });
                            }}
                            placeholder="Optional"
                            className={`w-full p-2.5 border rounded-lg outline-none ${weightBorderClass}`}
                          />
                        </div>
                      </div>
                      {weightInlineError && (
                        <p className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                          <span>{weightInlineError}</span>
                        </p>
                      )}
                    </div>
                  );
                })()}

                {/* Wastage & Inventory Section */}
                <div className="bg-[#FAF7F0] border border-gold-300/70 rounded-xl p-4 space-y-3.5">
                  <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-burgundy-950 flex items-center gap-1.5">
                    <span>Wastage &amp; Stock Inventory</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Actual Wastage (%)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formState.actualWastagePercent}
                        onChange={(e) => setFormState({ ...formState, actualWastagePercent: e.target.value })}
                        placeholder="e.g. 8.5"
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Offer Wastage (%)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formState.offerWastagePercent}
                        onChange={(e) => setFormState({ ...formState, offerWastagePercent: e.target.value })}
                        placeholder="e.g. 5.0"
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Stock Quantity (Pieces) *
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        required
                        value={formState.stockQuantity}
                        onChange={(e) => setFormState({ ...formState, stockQuantity: e.target.value })}
                        placeholder="e.g. 1"
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Additional Jewellery Specifications */}
                <div className="bg-[#FAF7F0] border border-gold-300/70 rounded-xl p-4 space-y-3.5">
                  <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-burgundy-950 flex items-center gap-1.5">
                    <span>Jewellery Specifications (Public Website)</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Jewellery Type / Subtype
                      </label>
                      <input
                        type="text"
                        value={formState.jewelleryType}
                        onChange={(e) => setFormState({ ...formState, jewelleryType: e.target.value })}
                        placeholder="e.g. Traditional Ring, Choker"
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Stone Weight (g, Optional)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formState.stoneWeightGrams}
                        onChange={(e) => setFormState({ ...formState, stoneWeightGrams: e.target.value })}
                        placeholder="e.g. 0.45"
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        HUID Hallmark No.
                      </label>
                      <input
                        type="text"
                        value={formState.huid}
                        onChange={(e) => setFormState({ ...formState, huid: e.target.value.toUpperCase() })}
                        placeholder="e.g. AB1234"
                        className="w-full p-2 border rounded-lg bg-white font-mono uppercase outline-none focus:border-gold-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Stone Details &amp; Inlays
                      </label>
                      <input
                        type="text"
                        value={formState.stoneDetails}
                        onChange={(e) => setFormState({ ...formState, stoneDetails: e.target.value })}
                        placeholder="e.g. Natural Kemp Rubies &amp; Emerald Inlays"
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Gemstone / Diamond Details
                      </label>
                      <input
                        type="text"
                        value={formState.gemstone}
                        onChange={(e) => setFormState({ ...formState, gemstone: e.target.value })}
                        placeholder="e.g. Cabochon Rubies, Cultured Pearls"
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Design &amp; Style
                      </label>
                      <input
                        type="text"
                        value={formState.design}
                        onChange={(e) => setFormState({ ...formState, design: e.target.value })}
                        placeholder="e.g. Heritage Floral Temple Nakshi"
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase text-stone-700 mb-1">
                        Gender / Ideal For
                      </label>
                      <select
                        value={formState.gender}
                        onChange={(e) => setFormState({ ...formState, gender: e.target.value as any })}
                        className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                      >
                        <option value="WOMEN">Women</option>
                        <option value="MEN">Men</option>
                        <option value="UNISEX">Unisex</option>
                        <option value="KIDS">Kids</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">
                      Occasions (Comma Separated)
                    </label>
                    <input
                      type="text"
                      value={formState.occasion}
                      onChange={(e) => setFormState({ ...formState, occasion: e.target.value })}
                      placeholder="e.g. Bridal, Festive, Heirloom Gifting"
                      className="w-full p-2 border rounded-lg bg-white outline-none focus:border-gold-500"
                    />
                  </div>
                </div>

                {/* Multi-Media Gallery & Upload with Copy & Paste */}
                <div
                  onDragOver={handleMediaDragOver}
                  onDragLeave={handleMediaDragLeave}
                  onDrop={handleMediaDrop}
                  className={`space-y-3 bg-[#FAF7F0] border rounded-xl p-4 transition-all duration-200 ${
                    isDraggingMedia
                      ? 'border-gold-500 bg-gold-50/70 ring-2 ring-gold-400/40'
                      : 'border-gold-300/80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-serif font-bold text-xs uppercase tracking-wider text-burgundy-950">
                      Product Media (Multiple Images &amp; Videos)
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-stone-500">
                        {formState.mediaItems.length} item(s) attached
                      </span>
                      {formState.mediaItems.length > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setFormState((prev) => ({ ...prev, mediaItems: [] }));
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            className="text-[11px] text-red-600 hover:text-red-700 font-bold flex items-center gap-1 transition-colors"
                            title="Cancel and remove all media"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancel / Clear All</span>
                          </button>
                          <span className="text-stone-300 text-[10px]">|</span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={handlePasteProductMediaFromClipboard}
                        className="text-[11px] text-gold-700 hover:text-burgundy-900 font-bold flex items-center gap-1 transition-colors"
                        title="Paste copied image from clipboard (Ctrl+V)"
                      >
                        <ClipboardPaste className="w-3.5 h-3.5 text-gold-600" />
                        <span>Paste Image</span>
                      </button>
                    </div>
                  </div>

                  {/* Drop & Paste Banner */}
                  <div className="rounded-lg border border-dashed border-stone-300 bg-white/70 p-3 text-center text-xs text-stone-600">
                    <span className="font-semibold text-burgundy-950">Drag & drop photos/videos here</span>,{' '}
                    <span className="text-gold-700 underline font-semibold cursor-pointer" onClick={() => fileInputRef.current?.click()}>Browse</span>, or press{' '}
                    <kbd className="px-1.5 py-0.5 bg-stone-100 border border-stone-300 rounded text-[10px] font-mono">
                      Ctrl+V
                    </kbd>{' '}
                    to paste copied photos directly.
                  </div>

                  {/* Upload & Paste Controls */}
                  <div className="space-y-2.5">
                    {/* Action Buttons Row */}
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/png,image/jpeg,image/webp,image/avif,video/mp4,video/webm"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                      <button
                        type="button"
                        disabled={uploadingMedia}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-burgundy-900 text-gold-200 rounded-lg text-xs font-bold hover:bg-burgundy-800 disabled:opacity-50 shrink-0 shadow-sm transition-colors"
                      >
                        {uploadingMedia ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-gold-400" />
                            <span>Upload Files</span>
                          </>
                        )}
                      </button>

                      {uploadingMedia && (
                        <button
                          type="button"
                          onClick={() => {
                            setUploadingMedia(false);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-100 shrink-0 transition-colors"
                          title="Cancel upload in progress"
                        >
                          <X className="w-4 h-4 text-red-600" />
                          <span>Cancel Upload</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={uploadingMedia}
                        onClick={handlePasteProductMediaFromClipboard}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-white border border-gold-400 text-burgundy-950 rounded-lg text-xs font-bold hover:bg-gold-50 disabled:opacity-50 shrink-0 shadow-sm transition-colors"
                        title="Paste image directly from clipboard (Ctrl+V)"
                      >
                        <ClipboardPaste className="w-4 h-4 text-gold-600" />
                        <span>Paste Copied Image</span>
                      </button>
                    </div>

                    {/* Media URL Input Group: Full-width container with clean mobile stacking */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full">
                      <select
                        value={mediaTypeInput}
                        onChange={(e) => setMediaTypeInput(e.target.value as any)}
                        className="w-full sm:w-auto px-2.5 py-2 border border-stone-300 rounded-lg bg-white text-xs outline-none focus:border-gold-500 shrink-0 font-medium"
                      >
                        <option value="IMAGE">Image URL</option>
                        <option value="VIDEO">Video URL</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Or paste media URL..."
                        value={mediaUrlInput}
                        onChange={(e) => setMediaUrlInput(e.target.value)}
                        className="w-full sm:flex-1 min-w-0 p-2 border border-stone-300 rounded-lg text-xs bg-white outline-none focus:border-gold-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleAddMediaUrl}
                        className="w-full sm:w-auto px-4 py-2 bg-gold-600 text-white rounded-lg text-xs font-bold hover:bg-gold-700 shrink-0 shadow-sm whitespace-nowrap active:scale-95 transition-all"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>

                  {/* Media Preview Grid */}
                  {formState.mediaItems.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      {formState.mediaItems.map((item, idx) => (
                        <div
                          key={idx}
                          className={`relative rounded-xl border overflow-hidden bg-white shadow-sm group ${
                            item.isPrimary ? 'border-gold-500 ring-2 ring-gold-400/50' : 'border-stone-200'
                          }`}
                        >
                          <div className="aspect-square bg-stone-100 flex items-center justify-center relative">
                            {item.mediaType === 'VIDEO' ? (
                              <div className="w-full h-full relative">
                                <video
                                  src={item.url}
                                  className="w-full h-full object-contain bg-black"
                                  controls={false}
                                  muted
                                />
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                  <Film className="w-8 h-8 text-white drop-shadow" />
                                </div>
                              </div>
                            ) : (
                              <img
                                src={item.url}
                                alt={`Media ${idx + 1}`}
                                className="w-full h-full object-cover object-center bg-stone-100"
                              />
                            )}

                            {/* Badges */}
                            <div className="absolute top-1.5 left-1.5 flex gap-1">
                              {item.isPrimary && (
                                <span className="px-1.5 py-0.5 rounded bg-gold-500 text-burgundy-950 text-[9px] font-bold flex items-center gap-0.5 shadow-sm">
                                  <Star className="w-2.5 h-2.5 fill-current" />
                                  Primary
                                </span>
                              )}
                              <span className="px-1.5 py-0.5 rounded bg-black/60 text-white text-[9px] font-bold uppercase">
                                {item.mediaType}
                              </span>
                            </div>

                            {/* Actions overlay */}
                            <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1 bg-black/50 p-1 rounded-lg backdrop-blur-sm">
                              <button
                                type="button"
                                onClick={(e) => handleCopyProductMediaUrl(item.url, idx, e)}
                                className="p-1 rounded bg-white/90 text-stone-700 hover:bg-white text-[10px] font-bold shadow"
                                title="Copy Media URL to Clipboard"
                              >
                                {copiedMediaIndex === idx ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5 text-stone-600" />
                                )}
                              </button>
                              {item.mediaType === 'IMAGE' && !item.isPrimary && (
                                <button
                                  type="button"
                                  onClick={() => handleSetPrimaryMedia(idx)}
                                  className="px-1.5 py-1 rounded bg-white/90 text-gold-700 hover:bg-gold-50 text-[10px] font-bold shadow"
                                  title="Set as Primary Image"
                                >
                                  Primary
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveMedia(idx)}
                                className="px-1.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold shadow flex items-center gap-1 border border-red-200 transition-colors"
                                title="Cancel / Remove media"
                              >
                                <X className="w-3.5 h-3.5 text-red-600" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 border border-dashed border-stone-300 rounded-xl text-center text-stone-500 text-xs">
                      No images or videos uploaded yet. Upload files, paste URLs, or press Ctrl+V to paste copied photos.
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold uppercase text-stone-700 mb-1">
                    Product Description
                  </label>
                  <textarea
                    rows={3}
                    value={formState.description}
                    onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                    placeholder="Enter detailed description of the jewellery piece..."
                    className="w-full p-2.5 border rounded-lg outline-none focus:border-gold-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold uppercase text-stone-600">Visibility:</span>
                    <select
                      value={formState.visibility}
                      onChange={(e) => setFormState({ ...formState, visibility: e.target.value as any })}
                      className="p-2 border rounded-lg bg-white font-semibold"
                    >
                      <option value="PUBLISHED">Published</option>
                      <option value="DRAFT">Draft</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>
                </div>

                {modalError && (
                  <p className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{modalError}</span>
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError(null);
                      setIsModalOpen(false);
                    }}
                    className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || eligibleCategories.length === 0 || !formState.categoryId}
                    className="px-6 py-2 rounded-lg bg-burgundy-900 text-gold-200 font-bold hover:bg-burgundy-800 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                  </button>
                </div>
              </div>

              {/* Live Public Card Preview (4 cols) */}
              <div className="lg:col-span-4 bg-[#FCF7EC] rounded-2xl border border-[#DFC389] p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-gold-700 block">
                    Live Storefront Preview
                  </span>
                  <ProductCard product={livePreviewProduct} previewOnly />
                </div>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  Actual and offer wastage percentages and specifications will update dynamically on the storefront.
                </p>
              </div>
            </form>
          </div>
        </div>
      </AdminModalPortal>
      )}

      {/* Standalone Row Preview Modal */}
      {previewProduct && (
        <AdminModalPortal>
          <div
            className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewProduct(null);
            }}
          >
            <div className="bg-[#FCF7EC] rounded-2xl border border-gold-400 max-w-sm w-full p-5 space-y-4 shadow-2xl animate-modal-enter">
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-burgundy-950 text-sm">
                  Public Product Card Preview
                </span>
                <button type="button" onClick={() => setPreviewProduct(null)} className="text-stone-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ProductCard product={previewProduct} previewOnly />
            </div>
          </div>
        </AdminModalPortal>
      )}
    </div>
  );
};