'use client';

import React from 'react';
import Link from 'next/link';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon, type IconName } from '@/components/icons';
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
  const { currency, locale, fx, addToCart } = useStore();
  const discountPct =
    product.compareAtPriceToman && product.compareAtPriceToman > product.priceToman
      ? Math.round(((product.compareAtPriceToman - product.priceToman) / product.compareAtPriceToman) * 100)
      : 0;

  const title = locale === 'ar' && product.titleAr ? product.titleAr : product.titleFa;
  const primaryImg = product.media?.find((m) => m.type === 'IMAGE')?.url;

  return (
    <article className="group flex flex-col justify-between rounded-card border border-line bg-white p-3 shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:shadow-card">
      <div>
        <Link
          href={`/product/${product.slug}`}
          className="relative mb-3 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-surface-canvas"
        >
          <div className="absolute left-2 right-2 top-2 z-10 flex items-start justify-between">
            {discountPct > 0 ? (
              <span className="rounded-full bg-scania-red px-2.5 py-0.5 text-[11px] font-black text-white">
                ٪{discountPct.toLocaleString('fa-IR')}
              </span>
            ) : (
              <span className="rounded-full border border-blue-200 bg-scania-ice px-2.5 py-0.5 text-[10px] font-extrabold text-scania-blue">
                استوک اروپایی
              </span>
            )}
            {product.stockQty === 0 && (
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-white">ناموجود</span>
            )}
          </div>

          {primaryImg ? (
            <img
              src={primaryImg}
              alt={`${product.titleFa} - کد فنی ${product.partNumber}`}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-scania-navy">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-white shadow-soft">
                <AppIcon name={pickIcon(product.category?.slug)} size={30} className="text-scania-blue" />
              </div>
              <span className="rounded-md border border-line-strong bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-scania-navy">
                OEM {product.partNumber}
              </span>
            </div>
          )}

          {product.hasVideo && (
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-scania-navy px-2 py-0.5 text-[10px] font-bold text-white shadow-soft">
              <AppIcon name="play" size={11} />
              ویدیو دارد
            </span>
          )}
        </Link>

        <div className="mb-1.5 flex flex-wrap gap-1">
          {product.compatibleModels.slice(0, 3).map((m) => (
            <span key={m} className="rounded bg-scania-ice px-1.5 py-0.5 font-mono text-[10px] font-bold text-scania-blue">
              {m}
            </span>
          ))}
        </div>

        <Link href={`/product/${product.slug}`}>
          <h3 className="mb-2 min-h-[42px] text-sm font-extrabold leading-6 text-ink transition group-hover:text-scania-blue">
            {title}
          </h3>
        </Link>
      </div>

      <div className="flex items-end justify-between border-t border-dashed border-line pt-2.5">
        <div>
          {product.compareAtPriceToman && (
            <span className="block text-[11px] text-ink-muted line-through tabular-nums">
              {formatMoney(product.compareAtPriceToman, currency, fx, locale)}
            </span>
          )}
          <span className="text-sm font-black text-scania-navy tabular-nums">
            {formatMoney(product.priceToman, currency, fx, locale)}
          </span>
        </div>

        <button
          type="button"
          disabled={product.stockQty === 0}
          onClick={() => addToCart(product, 1)}
          aria-label="افزودن به سبد خرید"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-scania-ice text-scania-blue transition hover:bg-scania-blue hover:text-white disabled:opacity-40"
        >
          <AppIcon name="plus" size={18} />
        </button>
      </div>
    </article>
  );
}
