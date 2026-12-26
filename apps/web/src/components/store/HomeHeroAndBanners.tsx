'use client';

import React from 'react';
import Link from 'next/link';
import {
  AppIcon,
  BrandInstagramIcon,
  BrandTelegramIcon,
  type IconName,
} from '@/components/icons';
import { useStore } from '@/context/store-context';
import type { CategoryDto } from '@/lib/api/types';

function categoryIcon(key?: string | null): IconName {
  if (
    key === 'cpu' ||
    key === 'sliders' ||
    key === 'compass' ||
    key === 'cog' ||
    key === 'wrench' ||
    key === 'truck' ||
    key === 'shield' ||
    key === 'sparkles'
  ) {
    return key;
  }
  return 'package';
}

export function HomeHeroBanner() {
  const { isEn, settings } = useStore();
  const h = settings.heroBanner;
  const bgOpacity = typeof h.bgOpacity === 'number' ? Math.min(0.85, Math.max(0, h.bgOpacity)) : 0.55;

  return (
    <section className="mb-6 sm:mb-8">
      <div className="relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-2xl bg-scania-deep p-5 text-white shadow-card sm:min-h-[310px] sm:rounded-hero sm:p-9">
        {/* Subtle Shadowy Scania Truck Background (Editable Image & Opacity in Admin CMS) */}
        {h.bgImageUrl && (
          <>
            <img
              src={h.bgImageUrl}
              alt=""
              aria-hidden="true"
              style={{ opacity: bgOpacity }}
              className={`pointer-events-none absolute inset-0 z-0 h-full w-full object-cover ${
                isEn ? 'scale-x-[-1] object-left' : 'object-left sm:object-center'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background: isEn
                  ? 'linear-gradient(90deg, rgba(6,24,62,0.92) 0%, rgba(11,43,107,0.72) 52%, rgba(11,43,107,0.18) 100%)'
                  : 'linear-gradient(270deg, rgba(6,24,62,0.92) 0%, rgba(11,43,107,0.72) 52%, rgba(11,43,107,0.18) 100%)',
              }}
            />
          </>
        )}

        <div className="relative z-10 max-w-2xl">
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold backdrop-blur-xs sm:mb-3 sm:px-3.5 sm:text-xs">
            <AppIcon name="truck" size={13} />
            {isEn ? h.badgeEn : h.badgeFa}
          </span>
          <h1 className="mb-2.5 text-lg font-black leading-snug drop-shadow-xs sm:mb-3.5 sm:text-3xl lg:text-4xl">
            {isEn ? h.titleEn : h.titleFa}
          </h1>
          <p className="mb-4 max-w-xl text-xs leading-6 text-blue-100/95 sm:mb-6 sm:text-sm sm:leading-7">
            {isEn ? h.subtitleEn : h.subtitleFa}
          </p>
          <div className="flex flex-wrap gap-2.5 sm:gap-3">
            <Link
              href={h.primaryBtnUrl || '/category/all'}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-black text-scania-navy shadow-soft transition hover:bg-scania-ice sm:flex-none sm:px-6 sm:py-3"
            >
              {isEn ? h.primaryBtnTextEn : h.primaryBtnTextFa}
              <AppIcon name="arrowLeft" size={14} className={isEn ? 'rotate-180' : ''} />
            </Link>
            <Link
              href={h.secondaryBtnUrl || '/request-part'}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/35 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/20 sm:flex-none sm:px-6 sm:py-3"
            >
              {isEn ? h.secondaryBtnTextEn : h.secondaryBtnTextFa}
            </Link>
          </div>
        </div>

        {/* Compact Brand Emblem Badge on Desktop (Tucked cleanly so Scania truck stays visible) */}
        {h.showEmblem !== false && h.imageUrl && (
          <div
            className={`pointer-events-none hidden h-20 w-20 items-center justify-center rounded-2xl border border-white/25 bg-white/95 p-1.5 shadow-float backdrop-blur-xs lg:absolute lg:bottom-5 lg:flex ${
              isEn ? 'lg:right-6' : 'lg:left-6'
            }`}
          >
            <img
              src={h.imageUrl}
              alt={isEn ? 'ScaniaChi Official Emblem' : 'نشان رسمی اسکانیاچی'}
              className="h-full w-full object-contain"
            />
          </div>
        )}
      </div>
    </section>
  );
}

export function HomeCategoriesAndPromos({ categories }: { categories: CategoryDto[] }) {
  const { isEn, settings } = useStore();
  const d = settings.discountCard;
  const c = settings.cooperationCard;
  const tg = settings.socialBanners.telegram;
  const ig = settings.socialBanners.instagram;
  const hs = settings.homeSections;

  return (
    <>
      {/* 1. CATEGORY BENTO GRID */}
      <section className="mb-8 sm:mb-10">
        <div className="mb-4 flex items-center justify-between sm:mb-5">
          <h2 className="text-lg font-black text-scania-navy sm:text-xl">
            {isEn ? (
              <>
                {hs.categoriesTitleEn}{' '}
                <span className="text-scania-blue">{hs.categoriesHighlightEn}</span>
              </>
            ) : (
              <>
                {hs.categoriesTitleFa}{' '}
                <span className="text-scania-blue">{hs.categoriesHighlightFa}</span>
              </>
            )}
          </h2>
          <Link
            href="/category/all"
            className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-4 py-1.5 text-xs font-bold text-scania-navy hover:border-scania-blue hover:text-scania-blue"
          >
            {isEn ? 'All Categories' : 'همه‌ی دسته‌ها'}
            <AppIcon name="arrowLeft" size={13} className={isEn ? 'rotate-180' : ''} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-line bg-gradient-to-l from-white to-scania-ice p-3.5 shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:bg-white hover:shadow-card sm:flex-row sm:items-center sm:gap-3 sm:rounded-panel sm:p-4"
            >
              <div className="min-w-0 order-2 sm:order-1">
                <h3 className="mb-1 text-xs font-black leading-5 text-scania-navy group-hover:text-scania-blue sm:text-sm">
                  {isEn && cat.nameEn ? cat.nameEn : cat.nameFa}
                </h3>
                <p className="mb-2 hidden line-clamp-1 text-[11px] text-ink-muted sm:mb-2.5 sm:block">
                  {isEn && cat.descriptionEn ? cat.descriptionEn : cat.descriptionFa}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-scania-navy px-2.5 py-0.5 text-[10px] font-bold text-white transition group-hover:bg-scania-blue sm:px-3 sm:py-1 sm:text-[11px]">
                  {isEn ? 'Browse' : 'مشاهده'}
                  <AppIcon name="arrowLeft" size={11} className={isEn ? 'rotate-180' : ''} />
                </span>
              </div>
              <div className="order-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-scania-blue shadow-soft sm:order-2 sm:h-12 sm:w-12 sm:rounded-2xl">
                <AppIcon name={categoryIcon(cat.iconKey)} size={20} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. DISCOUNTS & COOPERATION PROMO CARDS (Positioned Below Products & Categories) */}
      <section className={`mb-6 grid grid-cols-1 gap-4 sm:mb-8 ${d.enabled !== false ? 'md:grid-cols-2' : ''}`}>
        {d.enabled !== false && (
          <div className="flex flex-col justify-between rounded-panel border border-blue-200 border-t-4 border-t-scania-red bg-gradient-to-b from-white to-scania-ice p-5 shadow-soft sm:p-6">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-scania-red px-2.5 py-0.5 text-[11px] font-black text-white">
                <AppIcon name="flame" size={12} />
                {isEn ? d.badgeEn : d.badgeFa}
              </span>
              <h2 className="mt-2.5 text-base font-black text-scania-navy sm:text-lg">
                {isEn ? d.titleEn : d.titleFa}
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-ink-soft sm:text-sm">
                {isEn ? d.subtitleEn : d.subtitleFa}
              </p>
            </div>
            <Link
              href={d.btnUrl || '/category/all?sort=discount'}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-scania-blue py-2.5 text-xs font-extrabold text-white transition hover:bg-scania-blueHover"
            >
              {isEn ? d.btnTextEn : d.btnTextFa}
              <AppIcon name="arrowLeft" size={14} className={isEn ? 'rotate-180' : ''} />
            </Link>
          </div>
        )}

        <div className="flex flex-col justify-between rounded-panel border border-line bg-white p-5 shadow-soft sm:p-6">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
              <AppIcon name="user" size={12} />
              {isEn ? c.badgeEn : c.badgeFa}
            </span>
            <h2 className="mt-2.5 text-base font-black text-scania-navy sm:text-lg">
              {isEn ? c.titleEn : c.titleFa}
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-ink-muted sm:text-sm">
              {isEn ? c.subtitleEn : c.subtitleFa}
            </p>
          </div>
          <Link
            href={c.btnUrl || '/cooperation'}
            className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-line-strong py-2.5 text-xs font-bold text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice hover:text-scania-blue"
          >
            {isEn ? c.btnTextEn : c.btnTextFa}
          </Link>
        </div>
      </section>

      {/* 3. TELEGRAM & INSTAGRAM BANNERS WITH OFFICIAL BRAND LOGOS */}
      <section className="mb-8 grid grid-cols-1 gap-3 sm:mb-10 sm:gap-4 md:grid-cols-2">
        <a
          href={tg.url || 'https://t.me/scaniachi'}
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-gradient-to-l from-sky-50 to-white px-4 py-3.5 shadow-soft transition hover:border-[#229ED9] hover:shadow-card sm:rounded-panel sm:px-5 sm:py-4"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#229ED9] text-white shadow-soft transition group-hover:scale-105 sm:h-12 sm:w-12">
              <BrandTelegramIcon size={24} />
            </span>
            <div className="min-w-0">
              <strong className="block text-xs font-black text-scania-navy sm:text-sm">
                {isEn ? tg.titleEn : tg.titleFa}
              </strong>
              <span className="block truncate text-[11px] leading-5 text-ink-soft sm:whitespace-normal sm:text-xs sm:leading-6">
                {isEn ? tg.subtitleEn : tg.subtitleFa}
              </span>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#229ED9] px-3.5 py-2 text-[11px] font-extrabold text-white shadow-xs transition group-hover:bg-[#1a8bc2] sm:px-4 sm:text-xs">
            <BrandTelegramIcon size={14} />
            {isEn ? tg.btnTextEn : tg.btnTextFa}
          </span>
        </a>

        <a
          href={ig.url || 'https://instagram.com/scania.chi'}
          target="_blank"
          rel="noreferrer"
          className="group flex items-center justify-between gap-3 rounded-2xl border border-pink-200/80 bg-gradient-to-l from-pink-50/60 via-white to-white px-4 py-3.5 shadow-soft transition hover:border-pink-400 hover:shadow-card sm:rounded-panel sm:px-5 sm:py-4"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white shadow-soft transition group-hover:scale-105 sm:h-12 sm:w-12">
              <BrandInstagramIcon size={23} />
            </span>
            <div className="min-w-0">
              <strong className="block text-xs font-black text-scania-navy sm:text-sm">
                {isEn ? ig.titleEn : ig.titleFa}
              </strong>
              <span className="block truncate text-[11px] leading-5 text-ink-soft sm:whitespace-normal sm:text-xs sm:leading-6">
                {isEn ? ig.subtitleEn : ig.subtitleFa}
              </span>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ee2a7b] to-[#6228d7] px-3.5 py-2 text-[11px] font-extrabold text-white shadow-xs transition group-hover:opacity-95 sm:px-4 sm:text-xs">
            <BrandInstagramIcon size={14} />
            {isEn ? ig.btnTextEn : ig.btnTextFa}
          </span>
        </a>
      </section>
    </>
  );
}
