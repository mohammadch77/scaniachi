import React from 'react';
import type { Metadata } from 'next';
import { fetchBootstrap, fetchProducts } from '@/lib/api/client';
import { CategoryPageClient } from '@/components/store/CategoryPageClient';
import { buildBreadcrumbJsonLd, SITE_URL } from '@/lib/seo/structured-data';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; sort?: string; inStock?: string; hasVideo?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { categories } = await fetchBootstrap();
  const cat = categories.find((c) => c.slug === slug);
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
  const [{ categories }, { items, total }] = await Promise.all([
    fetchBootstrap(),
    fetchProducts({
      category: slug,
      q: sp.q,
      inStock: sp.inStock === 'true',
      hasVideo: sp.hasVideo === 'true',
      sort: sp.sort,
    }),
  ]);
  const currentCat = categories.find((c) => c.slug === slug) || null;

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
      <CategoryPageClient
        slug={slug}
        category={currentCat}
        items={items}
        total={total}
        q={sp.q}
        sort={sp.sort}
      />
    </div>
  );
}
