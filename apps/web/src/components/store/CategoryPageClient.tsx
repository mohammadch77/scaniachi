'use client';

import React from 'react';
import Link from 'next/link';
import { ProductCard } from '@/components/store/ProductCard';
import { useStore } from '@/context/store-context';
import type { CategoryDto, ProductDto } from '@/lib/api/types';

export function CategoryPageClient({
  slug,
  category,
  items,
  total,
  q,
  sort,
}: {
  slug: string;
  category?: CategoryDto | null;
  items: ProductDto[];
  total: number;
  q?: string;
  sort?: string;
}) {
  const { isEn, categories } = useStore();
  const resolvedCat = category || categories.find((c) => c.slug === slug);

  const catTitle = resolvedCat
    ? isEn && resolvedCat.nameEn
      ? resolvedCat.nameEn
      : resolvedCat.nameFa
    : isEn
      ? 'All Genuine European Scania Parts'
      : 'همه‌ی قطعات استوک اصلی اسکانیا';

  const catDesc = resolvedCat
    ? isEn && resolvedCat.descriptionEn
      ? resolvedCat.descriptionEn
      : resolvedCat.descriptionFa
    : isEn
      ? 'Browse and filter Scania parts by OEM part number, truck series, and live availability'
      : 'جستجو و فیلتر تخصصی بر اساس شماره‌ی فنی OEM، مدل اسکانیا و وضعیت موجودی';

  return (
    <>
      <nav className="mb-4 flex items-center gap-2 text-xs text-ink-muted">
        <Link href="/" className="hover:text-scania-blue">{isEn ? 'Home' : 'خانه'}</Link>
        <span>/</span>
        <span className="font-bold text-scania-navy">{catTitle}</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 rounded-panel border border-line bg-white p-4 shadow-soft sm:p-5">
        <div>
          <h1 className="text-xl font-black text-scania-navy sm:text-2xl">
            {q
              ? isEn
                ? `Search results for "${q}"`
                : `نتایج جستجو برای «${q}»`
              : sort === 'discount'
                ? isEn
                  ? 'Special Discounted Scania Parts'
                  : 'قطعات تخفیف‌دار اسکانیا'
                : catTitle}
          </h1>
          <p className="mt-1 text-xs leading-6 text-ink-muted">
            {catDesc} ({isEn ? `${total} parts` : `${total} قطعه`})
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs sm:gap-2">
          {[
            { key: '', label: isEn ? 'Newest' : 'جدیدترین' },
            { key: 'discount', label: isEn ? 'Discounts' : 'تخفیف‌دار' },
            { key: 'price_asc', label: isEn ? 'Lowest Price' : 'ارزان‌ترین' },
            { key: 'price_desc', label: isEn ? 'Highest Price' : 'گران‌ترین' },
          ].map((s) => (
            <Link
              key={s.key}
              href={`/category/${slug}${s.key ? `?sort=${s.key}` : ''}`}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition sm:px-3.5 sm:text-xs ${
                (sort || '') === s.key
                  ? 'border-scania-blue bg-scania-blue text-white'
                  : 'border-line bg-surface-canvas text-ink-soft hover:border-scania-blue'
              }`}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-panel border border-line bg-white p-10 text-center">
          <p className="mb-4 text-sm font-bold text-scania-navy">
            {isEn ? 'No Scania parts matched this filter.' : 'قطعه‌ای با این فیلتر پیدا نشد.'}
          </p>
          <Link
            href="/request-part"
            className="inline-flex rounded-full bg-scania-blue px-5 py-2.5 text-xs font-extrabold text-white hover:bg-scania-blueHover"
          >
            {isEn ? 'Submit Missing Part Inquiry' : 'ثبت درخواست قطعه‌ی ناموجود'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}
