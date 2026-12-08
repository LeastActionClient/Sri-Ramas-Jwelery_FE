import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ArrowRight, Gem } from 'lucide-react';
import { Product } from '@/types';
import { formatWeight } from '@/utils/weight';

interface ProductCardProps {
  product: Product;
  previewOnly?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, previewOnly = false }) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const primaryImage = React.useMemo(() => {
    if (!product.images || product.images.length === 0) return '';
    const first: any = product.images[0];
    if (typeof first === 'string') return first;
    const primary = (product.images as any[]).find((img) => img?.isPrimary && img?.url);
    if (primary?.url) return primary.url;
    if (first?.url) return first.url;
    return '';
  }, [product.images]);

  const hasValidImage = Boolean(primaryImage) && failedImageUrl !== primaryImage;
  const grossWeight = product.metal?.grossWeightGrams ?? product.grossWeightGrams ?? null;
  const netWeight = product.metal?.netWeightGrams ?? product.netMetalWeightGrams ?? null;
  const hasGrossWeight = Boolean(grossWeight && grossWeight > 0);
  const hasNetWeight = Boolean(netWeight && netWeight > 0);
  const categoryName = product.category?.name;
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK' || product.stockQuantity === 0;

  const imageContent = hasValidImage ? (
    <div className="w-full h-full overflow-hidden p-2.5 sm:p-3 flex items-center justify-center bg-[#FAF6F0]">
      <img
        key={primaryImage}
        src={primaryImage}
        alt={product.title || product.name || 'Sri Ramas Jewellery'}
        loading="lazy"
        className={`w-full h-full block object-contain object-center transition-transform duration-500 ease-out group-hover:scale-105 select-none pointer-events-none ${
          isOutOfStock ? 'filter grayscale contrast-[0.85] opacity-75' : ''
        }`}
        onError={() => setFailedImageUrl(primaryImage)}
      />
    </div>
  ) : (
    <div className="w-full h-full bg-[#FAF5EC] flex flex-col items-center justify-center p-5 text-center relative transition-colors duration-[400ms]">
      <div className="absolute inset-3 rounded-lg border border-[#D4AF37]/30 group-hover:border-[#E6C56F]/55 transition-colors duration-[400ms] pointer-events-none" aria-hidden="true" />
      <div className="w-12 h-12 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 group-hover:scale-105 group-hover:border-[#E6C56F]/65 transition-all duration-[400ms] flex items-center justify-center mb-3">
        <Gem className="w-6 h-6 text-[#9A7B38]" />
      </div>
      <p className="font-serif text-xs uppercase tracking-[0.2em] text-[#8C6D2D] font-semibold">
        {categoryName || 'Sri Ramas Jewellery'}
      </p>
      <p className="text-[11px] text-stone-500 mt-1 max-w-[180px] leading-snug">
        Studio photograph awaiting admin upload
      </p>
    </div>
  );

  return (
    <>
      <div
        className={`group bg-white rounded-xl overflow-hidden border ${
          isOutOfStock
            ? 'border-stone-300 shadow-sm'
            : 'border-gold-300/60 hover:border-[#C99B3B] shadow-md hover:shadow-[0_16px_36px_-12px_rgba(69,10,19,0.28)]'
        } hover:-translate-y-1 transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col w-full`}
      >
        {/* Clean Product Image Area without decorative badges or weight overlays */}
        <div className="relative aspect-square w-full overflow-hidden bg-[#FAF6F0] flex items-center justify-center border-b border-stone-100">
          {previewOnly ? (
            <div className="w-full h-full block">{imageContent}</div>
          ) : (
            <Link to={`/products/${product.slug}`} className="w-full h-full block">
              {imageContent}
            </Link>
          )}
        </div>

        {/* Product Details Area */}
        <div className="p-4 flex flex-col flex-1 justify-between gap-3">
          <div className="space-y-2">
            {/* Product Code */}
            <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
              <span className="font-mono uppercase tracking-wider truncate">
                {product.sku}
              </span>
              {isOutOfStock && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-600 shrink-0">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Product Name */}
            {previewOnly ? (
              <h3 className="font-serif font-bold text-sm sm:text-base text-burgundy-900 line-clamp-2 min-h-[2.5rem]">
                {product.title || product.name || 'Untitled Jewellery Piece'}
              </h3>
            ) : (
              <Link
                to={`/products/${product.slug}`}
                className="block font-serif font-bold text-sm sm:text-base text-burgundy-900 group-hover:text-burgundy-700 transition-colors line-clamp-2 min-h-[2.5rem]"
              >
                {product.title || product.name}
              </Link>
            )}

            {/* Gross Weight & Net Weight cleanly positioned below Product Name */}
            {(hasGrossWeight || hasNetWeight) && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-stone-600 tabular-nums">
                {hasGrossWeight && (
                  <span>
                    <strong className="font-semibold text-stone-700">Gross:</strong>{' '}
                    {formatWeight(grossWeight!)}
                  </span>
                )}
                {hasNetWeight && (
                  <span>
                    <strong className="font-semibold text-burgundy-900">Net:</strong>{' '}
                    <span className="font-semibold text-burgundy-900">{formatWeight(netWeight!)}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="pt-2.5 border-t border-stone-200">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {previewOnly ? (
                <span className="flex-1 min-w-0 inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg border border-gold-600/80 text-burgundy-900 font-medium text-[11px] sm:text-xs opacity-80 whitespace-nowrap">
                  <span className="truncate">View Details</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </span>
              ) : (
                <Link
                  to={`/products/${product.slug}`}
                  className="group/spec flex-1 min-w-0 inline-flex items-center justify-center gap-1 px-2 py-2 rounded-lg border border-gold-600/80 text-burgundy-900 hover:bg-[#FAF0D6] hover:border-[#9E751E] font-medium text-[11px] sm:text-xs transition-all duration-200 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                >
                  <span className="truncate">View Details</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-300 group-hover/spec:translate-x-0.5" />
                </Link>
              )}

              {previewOnly ? (
                <span
                  className={`flex-1 min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-2 rounded-lg font-medium text-[11px] sm:text-xs opacity-80 whitespace-nowrap ${
                    isOutOfStock ? 'bg-stone-800 text-stone-200' : 'bg-burgundy-900 text-gold-200'
                  }`}
                >
                  <MessageCircle className={`w-3.5 h-3.5 shrink-0 ${isOutOfStock ? 'text-stone-300' : 'text-gold-400'}`} />
                  <span>{isOutOfStock ? 'Out of Stock' : 'Enquire'}</span>
                </span>
              ) : (
                <Link
                  to={{
                    pathname: '/contact',
                    search: `?enquiryType=PRODUCT&productSku=${encodeURIComponent(product.sku || '')}&productName=${encodeURIComponent(product.title || product.name || '')}&category=${encodeURIComponent(categoryName || '')}${isOutOfStock ? '&stockStatus=OUT_OF_STOCK' : ''}`,
                  }}
                  state={{
                    product: {
                      id: product._id,
                      name: product.title || product.name,
                      sku: product.sku,
                      category: categoryName,
                      metalType: product.metalType,
                      purity: product.purity,
                      slug: product.slug,
                      url: typeof window !== 'undefined' ? `${window.location.origin}/products/${product.slug}` : `/products/${product.slug}`,
                    },
                  }}
                  className={`flex-1 min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-2 rounded-lg font-medium text-[11px] sm:text-xs transition-all duration-200 shadow-sm active:scale-[0.97] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${
                    isOutOfStock
                      ? 'bg-stone-900 hover:bg-black text-stone-100 hover:text-white border border-stone-700 focus-visible:ring-stone-400'
                      : 'bg-burgundy-900 hover:bg-burgundy-800 hover:shadow-md text-gold-200 hover:text-gold-100 focus-visible:ring-gold-400'
                  }`}
                >
                  <MessageCircle className={`w-3.5 h-3.5 shrink-0 ${isOutOfStock ? 'text-stone-300' : 'text-gold-400'}`} />
                  <span>{isOutOfStock ? 'Enquire Restock' : 'Enquire'}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
