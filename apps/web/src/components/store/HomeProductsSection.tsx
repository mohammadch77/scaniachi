'use client';

import React, { useState } from 'react';
import { ProductCard } from './ProductCard';
import type { ProductDto } from '@/lib/api/types';

export function HomeProductsSection({ products }: { products: ProductDto[] }) {
  const [tab, setTab] = useState<'all' | 'ecu' | 'sale' | 'video'>('all');

  const filtered = products.filter((p) => {
    if (tab === 'ecu') return p.category?.slug === 'scania-ecu-board' || p.category?.slug === 'scania-steering-sensors';
    if (tab === 'sale') return Boolean(p.compareAtPriceToman && p.compareAtPriceToman > p.priceToman);
    if (tab === 'video') return p.hasVideo;
    return true;
  });

  return (
    <section className="mb-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black text-scania-navy">
          جدیدترین قطعات <span className="text-scania-blue">استوک اروپایی اسکانیا</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'همه‌ی قطعات' },
            { id: 'ecu', label: 'برد و برق' },
            { id: 'sale', label: 'تخفیف‌دار' },
            { id: 'video', label: 'دارای ویدیو' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
