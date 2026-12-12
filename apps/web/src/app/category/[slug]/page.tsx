import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FALLBACK_CATEGORIES, fetchProducts } from '@/lib/api/client';
import { ProductCard } from '@/components/store/ProductCard';
import { buildBreadcrumbJsonLd, SITE_URL } from '@/lib/seo/structured-data';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; sort?: string; inStock?: string; hasVideo?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = FALLBACK_CATEGORIES.find((c) => c.slug === slug);
  const title = cat?.seoTitleFa || (slug === 'all' ? 'همه‌ی قطعات استوک اصلی اسکانیا' : 'دسته‌بندی قطعات اسکانیا');
  const description = cat?.descriptionFa || 'مشاهده و خرید آنلاین قطعات استوک اروپایی اسکانیا با شماره‌ی فنی OEM و ارسال فوری.';
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/category/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const currentCat = FALLBACK_CATEGORIES.find((c) => c.slug === slug);

  const { items, total } = await fetchProducts({
    category: slug,
    q: sp.q,
    inStock: sp.inStock === 'true',
    hasVideo: sp.hasVideo === 'true',
    sort: sp.sort,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'خانه', path: '/' },
    { name: currentCat?.nameFa || 'همه‌ی قطعات اسکانیا', path: `/category/${slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav className="mb-4 flex items-center gap-2 text-xs text-ink-muted">
        <Link href="/" className="hover:text-scania-blue">خانه</Link>
        <span>/</span>
        <span className="font-bold text-scania-navy">{currentCat?.nameFa || 'همه‌ی قطعات اسکانیا'}</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 rounded-panel border border-line bg-white p-4 shadow-soft sm:p-5">
        <div>
          <h1 className="text-xl font-black text-scania-navy sm:text-2xl">
            {sp.q ? `نتایج جستجو برای «${sp.q}»` : currentCat?.nameFa || 'همه‌ی قطعات استوک اصلی اسکانیا'}
          </h1>
          <p className="mt-1 text-xs leading-6 text-ink-muted">
            {currentCat?.descriptionFa || 'جستجو و فیلتر تخصصی بر اساس شماره‌ی فنی OEM، مدل اسکانیا و وضعیت موجودی'} ({total} قطعه)
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs sm:gap-2">
          {[
            { key: '', label: 'جدیدترین' },
            { key: 'discount', label: 'تخفیف‌دار' },
            { key: 'price_asc', label: 'ارزان‌ترین' },
            { key: 'price_desc', label: 'گران‌ترین' },
          ].map((s) => (
            <Link
              key={s.key}
              href={`/category/${slug}${s.key ? `?sort=${s.key}` : ''}`}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition sm:px-3.5 sm:text-xs ${
                (sp.sort || '') === s.key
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
          <p className="mb-4 text-sm font-bold text-scania-navy">قطعه‌ای با این فیلتر پیدا نشد.</p>
          <Link
            href="/request-part"
            className="inline-flex rounded-full bg-scania-blue px-5 py-2.5 text-xs font-extrabold text-white hover:bg-scania-blueHover"
          >
            ثبت درخواست قطعه‌ی ناموجود
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
