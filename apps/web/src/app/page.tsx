import React from 'react';
import { fetchBootstrap } from '@/lib/api/client';
import { HomeHeroAndBanners } from '@/components/store/HomeHeroAndBanners';
import { HomeProductsSection } from '@/components/store/HomeProductsSection';
import { HomeBottomSections } from '@/components/store/HomeBottomSections';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { categories, featuredProducts } = await fetchBootstrap();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <HomeHeroAndBanners categories={categories} />
      <HomeProductsSection products={featuredProducts} />
      <HomeBottomSections />
    </div>
  );
}
