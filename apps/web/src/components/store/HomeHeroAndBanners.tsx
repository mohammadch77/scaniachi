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
      {/* HERO GRID — Fully Editable in Admin CMS */}
      <section className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-hero bg-gradient-to-l from-scania-deep via-scania-navy to-scania-blue p-6 text-white shadow-card sm:p-8 lg:col-span-2">
          <div className="relative z-10 max-w-lg">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold">
              <AppIcon name="truck" size={14} />
              {isEn ? h.badgeEn : h.badgeFa}
            </span>
            <h1 className="mb-3 text-xl font-black leading-snug sm:text-3xl">
              {isEn ? h.titleEn : h.titleFa}
            </h1>
            <p className="mb-6 text-xs leading-7 text-blue-100 sm:text-sm">
              {isEn ? h.subtitleEn : h.subtitleFa}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={h.primaryBtnUrl || '/category/all'}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-black text-scania-navy shadow-soft transition hover:bg-scania-ice"
              >
                {isEn ? h.primaryBtnTextEn : h.primaryBtnTextFa}
                <AppIcon name="arrowLeft" size={15} />
              </Link>
              <Link
                href={h.secondaryBtnUrl || '/request-part'}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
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
                <AppIcon name="arrowLeft" size={14} />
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
      <section className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        <a
          href={tg.url || 'https://t.me/scaniachi'}
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-start justify-between gap-3 rounded-panel border border-blue-200 bg-gradient-to-l from-scania-ice to-white px-5 py-4 shadow-soft transition hover:border-scania-blue sm:flex-row sm:items-center"
        >
          <div className="min-w-0">
            <strong className="block text-sm font-black text-scania-navy">
              {isEn ? tg.titleEn : tg.titleFa}
            </strong>
            <span className="block text-xs leading-6 text-ink-soft">
              {isEn ? tg.subtitleEn : tg.subtitleFa}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-scania-blue px-4 py-2 text-xs font-extrabold text-white">
            <AppIcon name="send" size={13} />
            {isEn ? tg.btnTextEn : tg.btnTextFa}
          </span>
        </a>

        <a
          href={ig.url || 'https://instagram.com/scania.chi'}
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-start justify-between gap-3 rounded-panel border border-line bg-white px-5 py-4 shadow-soft transition hover:border-scania-navy sm:flex-row sm:items-center"
        >
          <div className="min-w-0">
            <strong className="block text-sm font-black text-scania-navy">
              {isEn ? ig.titleEn : ig.titleFa}
            </strong>
            <span className="block text-xs leading-6 text-ink-soft">
              {isEn ? ig.subtitleEn : ig.subtitleFa}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-scania-navy px-4 py-2 text-xs font-extrabold text-white">
            {isEn ? ig.btnTextEn : ig.btnTextFa}
            <AppIcon name="arrowLeft" size={13} />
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
            <AppIcon name="arrowLeft" size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex items-center justify-between gap-4 rounded-panel border border-line bg-gradient-to-l from-white to-scania-ice p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:bg-white hover:shadow-card"
            >
              <div className="min-w-0">
                <h3 className="mb-1 text-base font-black text-scania-navy group-hover:text-scania-blue">
                  {cat.nameFa}
                </h3>
                <p className="mb-3 line-clamp-1 text-xs text-ink-muted">{cat.descriptionFa}</p>
                <span className="inline-flex items-center gap-1 rounded-full bg-scania-navy px-3 py-1 text-[11px] font-bold text-white transition group-hover:bg-scania-blue">
                  {isEn ? 'Browse' : 'مشاهده'}
                  <AppIcon name="arrowLeft" size={12} />
                </span>
              </div>
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-line bg-white text-scania-blue shadow-soft">
                <AppIcon name={categoryIcon(cat.iconKey)} size={28} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
