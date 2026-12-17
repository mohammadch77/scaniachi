'use client';

import React from 'react';
import Link from 'next/link';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon, type IconName } from '@/components/icons';
import { BrandedProductImage } from '@/components/store/BrandedProductImage';
import { useStore } from '@/context/store-context';
import type { ProductDto } from '@/lib/api/types';

function pickIcon(slug?: string): IconName {
  if (slug?.includes('ecu')) return 'cpu';
  if (slug?.includes('switch')) return 'sliders';
  if (slug?.includes('steering')) return 'compass';
  if (slug?.includes('engine')) return 'cog';
  if (slug?.includes('body')) return 'truck';
  return 'wrench';
}

export function ProductCard({ product }: { product: ProductDto }) {
  const { currency, locale, isEn, fx, addToCart } = useStore();
  const discountPct =
    product.compareAtPriceToman && product.compareAtPriceToman > product.priceToman
      ? Math.round(((product.compareAtPriceToman - product.priceToman) / product.compareAtPriceToman) * 100)
      : 0;

  const title = isEn && product.titleEn ? product.titleEn : product.titleFa;
  const primaryMedia = product.media?.find((m) => m.type === 'IMAGE' && m.isPrimary) || product.media?.find((m) => m.type === 'IMAGE');

  return (
    <article className="group flex flex-col justify-between rounded-card border border-line bg-white p-2 shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:shadow-card sm:p-3">
      <div>
        <Link href={`/product/${product.slug}`} className="relative mb-2 block sm:mb-3">
          <div className="absolute left-1.5 right-1.5 top-1.5 z-10 flex items-start justify-between sm:left-2 sm:right-2 sm:top-2">
            {discountPct > 0 ? (
              <span className="rounded-full bg-scania-red px-2 py-0.5 text-[10px] font-black text-white sm:px-2.5 sm:text-[11px]">
                {isEn ? `-${discountPct}%` : `٪${discountPct.toLocaleString('fa-IR')}`}
              </span>
            ) : (
              <span className="rounded-full border border-blue-200 bg-scania-ice px-2 py-0.5 text-[9px] font-extrabold text-scania-blue sm:px-2.5 sm:text-[10px]">
                {isEn ? 'Genuine EU' : 'استوک اروپایی'}
              </span>
            )}
            {product.stockQty === 0 && (
              <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-white sm:px-2 sm:text-[10px]">
                {isEn ? 'Out of Stock' : 'ناموجود'}
              </span>
            )}
          </div>

          <BrandedProductImage
            src={primaryMedia?.url}
            alt={isEn ? `${title} - OEM ${product.partNumber}` : primaryMedia?.altFa || `${product.titleFa} - کد فنی ${product.partNumber}`}
            partNumber={product.partNumber}
            fallbackIcon={pickIcon(product.category?.slug)}
            size="card"
          />

          {product.hasVideo && (
            <span className="absolute bottom-1.5 right-1.5 z-10 inline-flex items-center gap-1 rounded-md bg-scania-navy px-1.5 py-0.5 text-[9px] font-bold text-white shadow-soft sm:bottom-2 sm:right-2 sm:px-2 sm:text-[10px]">
              <AppIcon name="play" size={10} />
              <span className="hidden sm:inline">{isEn ? 'Has Video' : 'ویدیو دارد'}</span>
              <span className="sm:hidden">{isEn ? 'Video' : 'ویدیو'}</span>
            </span>
          )}
        </Link>

        <div className="mb-1 flex flex-wrap gap-1 sm:mb-1.5">
          {product.compatibleModels.slice(0, 2).map((m) => (
            <span key={m} className="rounded bg-scania-ice px-1.5 py-0.5 font-mono text-[9px] font-bold text-scania-blue sm:text-[10px]">
              {m}
            </span>
          ))}
        </div>

        <Link href={`/product/${product.slug}`}>
          <h3 className="mb-2 min-h-[34px] line-clamp-2 text-xs font-extrabold leading-5 text-ink transition group-hover:text-scania-blue sm:min-h-[42px] sm:text-sm sm:leading-6">
            {title}
          </h3>
        </Link>
      </div>

      <div className="flex items-end justify-between gap-1 border-t border-dashed border-line pt-2 sm:pt-2.5">
        <div className="min-w-0">
          {product.compareAtPriceToman && (
            <span className="block truncate text-[10px] text-ink-muted line-through tabular-nums sm:text-[11px]">
              {formatMoney(product.compareAtPriceToman, currency, fx, locale)}
            </span>
          )}
          <span className="block truncate text-xs font-black text-scania-navy tabular-nums sm:text-sm">
            {formatMoney(product.priceToman, currency, fx, locale)}
          </span>
        </div>

        <button
          type="button"
          disabled={product.stockQty === 0}
          onClick={() => addToCart(product, 1)}
          aria-label={isEn ? 'Add to cart' : 'افزودن به سبد خرید'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-scania-ice text-scania-blue transition hover:bg-scania-blue hover:text-white disabled:opacity-40 sm:h-9 sm:w-9"
        >
          <AppIcon name="plus" size={16} />
        </button>
      </div>
    </article>
  );
}
