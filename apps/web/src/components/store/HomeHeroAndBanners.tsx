'use client';

import React from 'react';
import Link from 'next/link';
import { AppIcon, type IconName } from '@/components/icons';
import { useStore } from '@/context/store-context';
import type { CategoryDto } from '@/lib/api/types';

function categoryIcon(key?: string | null): IconName {
  if (key === 'cpu' || key === 'sliders' || key === 'compass' || key === 'cog' || key === 'wrench' || key === 'truck') {
    return key;
  }
  return 'package';
}

export function HomeHeroAndBanners({ categories }: { categories: CategoryDto[] }) {
  const { isEn, settings } = useStore();
  const h = settings.heroBanner;
  const d = settings.discountCard;
  const c = settings.cooperationCard;
  const tg = settings.socialBanners.telegram;
  const ig = settings.socialBanners.instagram;

  return (
    <>
      {/* HERO GRID — Fully Editable in Admin CMS & Compact on Mobile */}
      <section className="mb-4 grid grid-cols-1 gap-3 sm:mb-5 sm:gap-4 lg:grid-cols-3">
        <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-l from-scania-deep via-scania-navy to-scania-blue p-5 text-white shadow-card sm:min-h-[280px] sm:rounded-hero sm:p-8 lg:col-span-2">
          <div className="relative z-10 max-w-lg">
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold sm:mb-3 sm:px-3.5 sm:text-xs">
              <AppIcon name="truck" size={13} />
              {isEn ? h.badgeEn : h.badgeFa}
            </span>
            <h1 className="mb-2.5 text-lg font-black leading-snug sm:mb-3 sm:text-3xl">
              {isEn ? h.titleEn : h.titleFa}
            </h1>
            <p className="mb-4 text-xs leading-6 text-blue-100 sm:mb-6 sm:text-sm sm:leading-7">
              {isEn ? h.subtitleEn : h.subtitleFa}
            </p>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <Link
                href={h.primaryBtnUrl || '/category/all'}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-black text-scania-navy shadow-soft transition hover:bg-scania-ice sm:flex-none sm:px-5"
              >
                {isEn ? h.primaryBtnTextEn : h.primaryBtnTextFa}
                <AppIcon name="arrowLeft" size={14} className={isEn ? 'rotate-180' : ''} />
              </Link>
              <Link
                href={h.secondaryBtnUrl || '/request-part'}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 sm:flex-none sm:px-5"
              >
                {isEn ? h.secondaryBtnTextEn : h.secondaryBtnTextFa}
              </Link>
            </div>
          </div>

          <div
            className={`pointer-events-none hidden h-48 w-48 items-center justify-center rounded-3xl bg-white p-3 shadow-float md:absolute md:top-1/2 md:flex md:-translate-y-1/2 ${
              isEn ? 'md:right-6' : 'md:left-6'
            }`}
          >
            <img
              src={h.imageUrl || '/images/brand/logo-emblem.jpg'}
              alt={isEn ? 'ScaniaChi Official Emblem' : 'نشان رسمی اسکانیاچی'}
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {d.enabled !== false && (
            <div className="flex flex-1 flex-col justify-between rounded-panel border border-blue-200 border-t-4 border-t-scania-red bg-gradient-to-b from-white to-scania-ice p-5 shadow-soft">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-scania-red px-2.5 py-0.5 text-[11px] font-black text-white">
                  <AppIcon name="flame" size={12} />
                  {isEn ? d.badgeEn : d.badgeFa}
                </span>
                <h2 className="mt-2.5 text-base font-black text-scania-navy">
                  {isEn ? d.titleEn : d.titleFa}
                </h2>
                <p className="mt-1 text-xs leading-6 text-ink-soft">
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

          <div className="flex flex-1 flex-col justify-between rounded-panel border border-line bg-white p-5 shadow-soft">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                <AppIcon name="user" size={12} />
                {isEn ? c.badgeEn : c.badgeFa}
              </span>
              <h2 className="mt-2 text-sm font-black text-scania-navy">
                {isEn ? c.titleEn : c.titleFa}
              </h2>
              <p className="mt-1 text-xs leading-6 text-ink-muted">
                {isEn ? c.subtitleEn : c.subtitleFa}
              </p>
            </div>
            <Link
              href={c.btnUrl || '/cooperation'}
              className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-line-strong py-2 text-xs font-bold text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice hover:text-scania-blue"
            >
              {isEn ? c.btnTextEn : c.btnTextFa}
            </Link>
          </div>
        </div>
      </section>

      {/* RESPONSIVE TELEGRAM & INSTAGRAM BANNERS (Editable in Admin CMS) */}
      <section className="mb-8 grid grid-cols-1 gap-3 sm:mb-10 sm:gap-4 md:grid-cols-2">
        <a
          href={tg.url || 'https://t.me/scaniachi'}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-gradient-to-l from-scania-ice to-white px-4 py-3.5 shadow-soft transition hover:border-scania-blue sm:rounded-panel sm:px-5 sm:py-4"
        >
          <div className="min-w-0">
            <strong className="block text-xs font-black text-scania-navy sm:text-sm">
              {isEn ? tg.titleEn : tg.titleFa}
            </strong>
            <span className="block truncate text-[11px] leading-5 text-ink-soft sm:whitespace-normal sm:text-xs sm:leading-6">
              {isEn ? tg.subtitleEn : tg.subtitleFa}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-scania-blue px-3 py-1.5 text-[11px] font-extrabold text-white sm:px-4 sm:py-2 sm:text-xs">
            <AppIcon name="send" size={12} />
            {isEn ? tg.btnTextEn : tg.btnTextFa}
          </span>
        </a>

        <a
          href={ig.url || 'https://instagram.com/scania.chi'}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 shadow-soft transition hover:border-scania-navy sm:rounded-panel sm:px-5 sm:py-4"
        >
          <div className="min-w-0">
            <strong className="block text-xs font-black text-scania-navy sm:text-sm">
              {isEn ? ig.titleEn : ig.titleFa}
            </strong>
            <span className="block truncate text-[11px] leading-5 text-ink-soft sm:whitespace-normal sm:text-xs sm:leading-6">
              {isEn ? ig.subtitleEn : ig.subtitleFa}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-scania-navy px-3 py-1.5 text-[11px] font-extrabold text-white sm:px-4 sm:py-2 sm:text-xs">
            {isEn ? ig.btnTextEn : ig.btnTextFa}
            <AppIcon name="arrowLeft" size={12} className={isEn ? 'rotate-180' : ''} />
          </span>
        </a>
      </section>

      {/* CATEGORY BENTO GRID */}
      <section className="mb-12">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-black text-scania-navy sm:text-xl">
            {isEn ? (
              <>
                Scania <span className="text-scania-blue">Specialized Categories</span>
              </>
            ) : (
              <>
                دسته‌بندی‌های <span className="text-scania-blue">تخصصی قطعات اسکانیا</span>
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

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-line bg-gradient-to-l from-white to-scania-ice p-3.5 shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:bg-white hover:shadow-card sm:flex-row sm:items-center sm:gap-4 sm:rounded-panel sm:p-5"
            >
              <div className="min-w-0 order-2 sm:order-1">
                <h3 className="mb-1 text-xs font-black leading-5 text-scania-navy group-hover:text-scania-blue sm:text-base">
                  {isEn && cat.nameEn ? cat.nameEn : cat.nameFa}
                </h3>
                <p className="mb-2 hidden line-clamp-1 text-xs text-ink-muted sm:mb-3 sm:block">
                  {isEn && cat.descriptionEn ? cat.descriptionEn : cat.descriptionFa}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-scania-navy px-2.5 py-0.5 text-[10px] font-bold text-white transition group-hover:bg-scania-blue sm:px-3 sm:py-1 sm:text-[11px]">
                  {isEn ? 'Browse' : 'مشاهده'}
                  <AppIcon name="arrowLeft" size={11} />
                </span>
              </div>
              <div className="order-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-scania-blue shadow-soft sm:order-2 sm:h-16 sm:w-16 sm:rounded-2xl">
                <AppIcon name={categoryIcon(cat.iconKey)} size={22} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
