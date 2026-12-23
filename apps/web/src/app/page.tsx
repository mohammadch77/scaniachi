import React from 'react';
import { fetchBootstrap } from '@/lib/api/client';
import { HomeHeroBanner, HomeCategoriesAndPromos } from '@/components/store/HomeHeroAndBanners';
import { HomeProductsSection } from '@/components/store/HomeProductsSection';
import { HomeBottomSections } from '@/components/store/HomeBottomSections';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { categories, featuredProducts } = await fetchBootstrap();

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:py-6">
      {/* 1. Hero Banner with Subtle Shadowy Scania Truck Background */}
      <HomeHeroBanner />
      {/* 2. Latest Products Promoted Right Below Hero (Mobile & Desktop) */}
      <HomeProductsSection products={featuredProducts} />
      {/* 3. Specialized Categories, Discounts/Cooperation Promos & Telegram/Instagram Banners with Official Logos */}
      <HomeCategoriesAndPromos categories={categories} />
      {/* 4. Missing Part CTA & Trust Guarantees */}
      <HomeBottomSections />
    </div>
  );
}
