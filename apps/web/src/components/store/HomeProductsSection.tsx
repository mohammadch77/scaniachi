'use client';

import React, { useState } from 'react';
import { ProductCard } from './ProductCard';
import type { ProductDto } from '@/lib/api/types';
import { useStore } from '@/context/store-context';

export function HomeProductsSection({ products }: { products: ProductDto[] }) {
  const { isEn, settings } = useStore();
  const [tab, setTab] = useState<'all' | 'ecu' | 'sale' | 'video'>('all');
  const hs = settings.homeSections;

  const filtered = products.filter((p) => {
    if (tab === 'ecu') return p.category?.slug === 'scania-ecu-board' || p.category?.slug === 'scania-sensors' || p.category?.slug === 'scania-steering-sensors';
    if (tab === 'sale') return Boolean(p.compareAtPriceToman && p.compareAtPriceToman > p.priceToman);
    if (tab === 'video') return p.hasVideo;
    return true;
  });

  return (
    <section className="mb-8 sm:mb-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:mb-5">
        <h2 className="text-lg font-black text-scania-navy sm:text-xl">
          {isEn ? (
            <>
              {hs.latestTitleEn}{' '}
              <span className="text-scania-blue">{hs.latestHighlightEn}</span>
            </>
          ) : (
            <>
              {hs.latestTitleFa}{' '}
              <span className="text-scania-blue">{hs.latestHighlightFa}</span>
            </>
          )}
        </h2>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {[
            { id: 'all', label: isEn ? 'All Parts' : 'همه‌ی قطعات' },
            { id: 'ecu', label: isEn ? 'ECU & Sensors' : 'برد و سنسور' },
            { id: 'sale', label: isEn ? 'Discounts' : 'تخفیف‌دار' },
            { id: 'video', label: isEn ? 'With Video' : 'دارای ویدیو' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-full border px-3 py-1 text-[11px] font-bold transition sm:px-4 sm:py-1.5 sm:text-xs ${
                tab === t.id
                  ? 'border-scania-blue bg-scania-blue text-white'
                  : 'border-line bg-white text-ink-soft hover:border-scania-blue hover:text-scania-blue'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
